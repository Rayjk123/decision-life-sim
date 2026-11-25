import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';

const assets = new URL('../packages/town/', import.meta.url);
export const monthFile = sequence => 'months/' + String(sequence).padStart(4, '0') + '.json.gz';

export async function buildReplay(source, output, epoch = Date.now()) {
  const manifest = JSON.parse(await readFile(join(source, 'manifest.json'), 'utf8'));
  const {version, model, population, months, published, firstMonth, decisions, latest, whatIfs} = manifest;
  assert.equal(version, 1, 'Unsupported replay version');
  assert(typeof model === 'string' && model.trim(), 'Replay needs a model name');
  assert(Number.isSafeInteger(epoch) && epoch >= 0, 'Invalid replay epoch');
  for (const [name, value] of Object.entries({population, months, firstMonth, decisions})) {
    assert(Number.isSafeInteger(value) && value > 0, 'Invalid replay ' + name);
  }
  assert.equal(published, months, 'Replay is incomplete');
  assert.equal(latest, monthFile(months), 'Latest frame does not match the manifest');
  const probeInput = await readFile(join(source, 'what-ifs.json.gz')).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  const probes = probeInput && JSON.parse(gunzipSync(probeInput));
  const samples = probes?.samples ?? {};
  if (probes) assert.equal(probes.model, model, 'What-if model must match the recording');
  for (const month of Object.keys(samples)) {
    assert(/^[1-9]\d*$/.test(month) && Number(month) >= firstMonth && Number(month) < firstMonth+months,
      'What-if month is outside the recording');
  }
  const whatIfIds = {};
  const featuredByMonth = {};
  const publicSamples = {};
  let featuredWhatIf;
  const topMove = odds => Object.keys(odds).reduce((top,move)=>odds[move]>(odds[top]??-1)?move:top,undefined);
  const outranks = (candidate,current) => !current
    || Number(candidate.topChanged)>Number(current.topChanged)
    || (candidate.topChanged===current.topChanged && candidate.shift>current.shift);
  let whatIfCount = 0;
  const expected = Array.from({length: months}, (_, index) => monthFile(index + 1));
  const files = new Set(await readdir(join(source, 'months')));
  assert.equal(files.size, months, 'Unexpected files or missing files in months/');
  const digest = createHash('sha256');
  const recording = createHash('sha256');
  recording.update(JSON.stringify([version, model, population, months, firstMonth, decisions]));
  const write = async (path, content) => {
    await writeFile(join(output, path), content);
    const fileHash = createHash('sha256').update(content).digest('hex');
    digest.update(JSON.stringify([path, fileHash]));
    if (path.startsWith('replay/months/') || path === 'replay/lifetime.json.gz') {
      recording.update(JSON.stringify([path, fileHash]));
    }
  };

  // The output directory must be new. A failed build has no entry point.
  await mkdir(output);
  await mkdir(join(output, 'replay', 'months'), {recursive:true});
  let recorded = 0, invalidDecisions = 0;
  const observedResidents = new Set();
  let minimumPopulation = population;
  for (const [index, path] of expected.entries()) {
    assert(files.has(path.slice('months/'.length)), 'Missing ' + path);
    const content = await readFile(join(source, path));
    const {frame, rows} = JSON.parse(gunzipSync(content));
    assert.equal(frame.month, firstMonth + index, path + ': month out of sequence');
    assert.equal(frame.deciderModel, model, path + ': wrong configured model');
    const residents = new Map(frame.sims.map(sim => [sim.id, sim]));
    assert(residents.size > 0 && residents.size <= population, path + ': population out of range');
    assert.equal(residents.size, frame.sims.length, path + ': duplicate resident');
    assert.equal(rows.length, residents.size, path + ': incomplete timeline rows');
    const seen = new Set();
    for (const row of rows) {
      const sim = residents.get(row.id);
      assert(sim && !seen.has(row.id), path + ': bad timeline resident ' + row.id);
      seen.add(row.id);
      observedResidents.add(row.id);
      assert(!row.probe && !sim.probe && !sim.hasProbe, path + ': private probe or live probe reference');
      const location = path + ' · ' + row.id;
      for (const field of ['age','nw','cash','debt','move','arch','probabilities','draw']) {
        assert.deepEqual(row[field], sim[field], location + ': frame and timeline disagree on ' + field);
      }
      for (const field of ['model','provider','valid','sampling','heuristicReplay']) {
        assert.deepEqual(row.decision?.[field], sim.decision?.[field], location + ': frame and timeline disagree on ' + field);
      }
      if (sim.decision) {
        assert(sim.decision.provider === 'kev' && sim.decision.model === model, path + ': unexpected decision source or fallback');
        recorded++;
        if (sim.decision.valid === false) invalidDecisions++;
      }
    }
    const monthSamples = samples[frame.month];
    if (monthSamples) {
      const exported = {};
      for (const [id, probe] of Object.entries(monthSamples)) {
        const recorded = residents.get(id);
        const location = path+' · '+id;
        assert(recorded?.decision?.model === model && recorded.probabilities, location+': missing matching decision');
        const cases = Array.isArray(probe) ? probe : [{
          id:'double_coin',facts:[{label:'Cash on hand',before:probe.beforeCoin,after:probe.afterCoin,format:'money'}],
          variant:probe.variant,movesAdded:probe.movesAdded,movesRemoved:probe.movesRemoved,
        }];
        const kinds = cases.map(choice=>choice.id);
        assert(cases.length && new Set(kinds).size === cases.length, location+': missing or repeated what-if types');
        const base = recorded.probabilities;
        exported[id] = cases.map(choice=>{
          const {id:kind,facts,variant,movesAdded,movesRemoved} = choice;
          assert(['double_coin','raise','crash'].includes(kind), location+': unknown what-if type');
          const valid = format => facts.every(fact=>fact.format===format);
          if (kind==='crash') {
            assert(facts.length===2 && facts[0].format==='percent' && facts[1].format==='text'
              && Number.isFinite(facts[0].before) && facts[0].after===-.12
              && typeof facts[1].before==='string' && facts[1].after==='weak', location+': invalid crash inputs');
          } else {
            const input=facts[0];
            assert(facts.length===1 && valid('money') && Number.isSafeInteger(input.before) && input.before>0
              && input.after===Math.round(input.before*(kind==='raise'?1.2:2)), location+': invalid what-if balances');
          }
          assert(facts.every(fact=>typeof fact.label==='string' && fact.label.length>0),location+': missing input labels');
          const weights = Object.values(variant);
          assert(weights.every(p=>Number.isFinite(p) && p>=0 && p<=1)
            && Math.abs(weights.reduce((sum,p)=>sum+p,0)-1)<1e-6, location+': invalid what-if odds');
          assert.deepEqual([...movesAdded].sort(),Object.keys(variant).filter(move=>!Object.hasOwn(base,move)).sort(),
            location+': mismatched new options');
          assert.deepEqual([...movesRemoved].sort(),Object.keys(base).filter(move=>!Object.hasOwn(variant,move)).sort(),
            location+': mismatched removed options');
          whatIfCount++;
          const shift = [...new Set([...Object.keys(base),...Object.keys(variant)])]
            .reduce((sum,move)=>sum+Math.abs((base[move]??0)-(variant[move]??0)),0);
          const feature = {month:frame.month,id,caseId:kind,shift,topChanged:topMove(base)!==topMove(variant)};
          if (outranks(feature,featuredWhatIf)) featuredWhatIf=feature;
          if (outranks(feature,featuredByMonth[frame.month])) featuredByMonth[frame.month]=feature;
          return {id:kind,facts:facts.map(({label,before,after,format})=>({label,before,after,format})),
            variant,movesAdded,movesRemoved};
        });
        if (whatIfs!==undefined) assert.deepEqual([...kinds].sort(),['crash','double_coin','raise'],
          location+': required what-if types are missing');
      }
      publicSamples[frame.month] = exported;
      whatIfIds[frame.month] = Object.keys(exported);
    }
    if (whatIfs!==undefined) assert.equal(whatIfIds[frame.month]?.length,1,
      path+': expected all three what-ifs for one featured decision');
    minimumPopulation = Math.min(minimumPopulation, residents.size);
    await write('replay/' + path, content);
  }
  if (whatIfs!==undefined) assert.equal(whatIfCount,whatIfs,'What-if count differs from the manifest');
  assert.equal(recorded, decisions, 'Decision count differs from the manifest');
  const lifetime = await readFile(join(source, 'lifetime.json.gz'));
  const archive = JSON.parse(gunzipSync(lifetime));
  assert(archive.lifetimes && Object.keys(archive.lifetimes).length > 0 && Array.isArray(archive.pastResidents), 'Missing lifetime history');
  for (const {simId} of archive.pastResidents) observedResidents.add(simId);
  for (const id of observedResidents) assert(Object.hasOwn(archive.lifetimes, id), 'Missing life for ' + id);
  await write('replay/lifetime.json.gz', lifetime);
  if (whatIfCount) await write('replay/what-ifs.json.gz', gzipSync(JSON.stringify(publicSamples)));
  await write('replay/manifest.json', JSON.stringify({version, model, population, months, published, firstMonth,
    decisions, latest, epoch, ...(whatIfCount ? {whatIfIds, featuredWhatIf, featuredByMonth} : {})}));

  await mkdir(join(output, 'art'));
  for (const name of (await readdir(new URL('art/', assets))).sort()) {
    if (/\.(png|jpg)$/.test(name)) await write('art/' + name, await readFile(new URL('art/' + name, assets)));
  }
  const writeAsset = async (name, content) => {
    const hash = createHash('sha256').update(content).digest('hex').slice(0, 16);
    const versioned = name.replace(/\.(\w+)$/, '.' + hash + '.$1');
    await write(versioned, content);
    return versioned;
  };
  const replay = await writeAsset('replay.js', await readFile(new URL('replay.js', assets)));
  const town = await readFile(new URL('town.js', assets), 'utf8');
  assert(town.includes("import('./replay.js')"), 'Missing replay module import');
  let html = (await readFile(new URL('index.html', assets), 'utf8')).replace('<html lang="en">', '<html lang="en" data-replay>');
  for (const [name, content] of [
    ['town.js', town.replace("import('./replay.js')", "import('./" + replay + "')")],
    ['audio.js', await readFile(new URL('audio.js', assets))],
    ['town.css', await readFile(new URL('town.css', assets))],
  ]) {
    assert(html.includes('"/' + name + '"'), 'Missing asset in replay entry point: ' + name);
    html = html.replace('"/' + name + '"', '"/' + await writeAsset(name, content) + '"');
  }
  assert(html.includes('data-replay'), 'Missing replay entry point');
  await write('index.html', html);
  return {model, epoch, months, population, minimumPopulation, decisions:recorded, fallbacks:0, invalidDecisions,
    lifetimeHistories:Object.keys(archive.lifetimes).length, whatIfCount, whatIfMonths:Object.keys(whatIfIds).length, recordingSha256:recording.digest('hex'), bundleSha256:digest.digest('hex')};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [source, output, epoch] = process.argv.slice(2);
  if (!source || !output) throw Error('Usage: npm run town:replay:build -- <run-dir> <new-site-dir> [epoch-milliseconds]');
  console.log(JSON.stringify(await buildReplay(source, output, epoch === undefined ? undefined : Number(epoch)), null, 2));
}
