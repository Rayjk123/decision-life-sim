import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { kevDecider } from '../packages/worker/src/kev.ts';
import { monthFile } from './build-town-replay.mjs';

const [source, output, limit = '100'] = process.argv.slice(2);
const perMonth = Number(limit);
assert(source && output && Number.isSafeInteger(perMonth) && perMonth > 0,
  'Usage: node --import tsx scripts/town-export-e07-what-ifs.mjs <recording> <new-directory> [probes-per-month]');
const url = process.env.DECISION_URL?.replace(/\/$/, '');
assert(url, 'Set DECISION_URL to the E07m decision server');
const model = 'e07m';
const listing = await fetch(url + '/v1/models', {signal:AbortSignal.timeout(5000)});
assert(listing.ok, 'Model server did not list its model');
const {models} = await listing.json();
assert(models.some(entry => String(entry.run).split(/[/\\]+/).includes('e07m-deals-4b-medieval')),
  'Expected the E07m medieval checkpoint');

const manifest = JSON.parse(await readFile(join(source,'manifest.json'),'utf8'));
const {state,published,decisions} = JSON.parse(gunzipSync(await readFile(join(source,'private-checkpoint.json.gz'))));
assert.equal(manifest.model,model);
assert.equal(manifest.published,published);
assert.equal(manifest.decisions,decisions);
assert.equal(state.current.month,manifest.firstMonth+published-1);
const town = kevDecider({url,model,timeoutMs:30_000,retries:1,cacheResults:false});
await mkdir(output);
const samples = {};
let count = 0;
for (const {month,residents} of [...state.history, {
  month:state.current.month,residents:Object.fromEntries(state.current.sims.map(row=>[row.id,row])),
}]) {
  const groups = new Map();
  for (const [id,row] of Object.entries(residents)) {
    if (!row.probe?.modelRequest || row.decision?.model !== model || row.decision.provider !== 'kev') continue;
    if (!groups.has(row.arch)) groups.set(row.arch, []);
    groups.get(row.arch).push([id,row]);
  }
  const entries = [];
  // Give each personality a turn before selecting another resident of the same type.
  const groupList = [...groups.values()];
  for (let rank=0; entries.length<perMonth && groupList.some(group=>group.length>rank); rank++) {
    for (const group of groupList) {
      if (!group[rank] || entries.length>=perMonth) continue;
      entries.push(group[rank]);
    }
  }
  if (!entries.length) continue;
  const results = samples[month] = {};
  for (const [id,row] of entries) {
    const {beforeCoin,afterCoin,offered,modelRequest} = row.probe;
    const {answers} = await town.decide(modelRequest);
    assert(Object.values(answers.main).every(Number.isFinite) && Object.values(answers.main).some(p=>p>0),
      'E07m returned invalid variant odds for '+month+'/'+id);
    const recordedOffers = row.decision.offered ?? Object.keys(row.probabilities);
    results[id] = {beforeCoin,afterCoin,variant:answers.main,
      movesAdded:offered.filter(move=>!recordedOffers.includes(move)),
      movesRemoved:recordedOffers.filter(move=>!offered.includes(move))};
    count++;
    if (count%25===0) console.log('Calculated',count,'E07m what-ifs');
  }
}
assert(count > 0,'No retained E07m probe requests');
await mkdir(join(output,'months'));
for (let i=1;i<=published;i++) {
  const path=monthFile(i);
  await copyFile(join(source,path),join(output,path));
}
await writeFile(join(output,'manifest.json'),JSON.stringify({...manifest,months:published})+'\n');
await writeFile(join(output,'lifetime.json.gz'),gzipSync(JSON.stringify({
  lifetimes:state.lifetimes,pastResidents:state.world.hallOfFame,
})));
await writeFile(join(output,'what-ifs.json.gz'),gzipSync(JSON.stringify({model,samples})));
console.log('Saved',count,'E07m what-ifs across',Object.keys(samples).length,'months.');
