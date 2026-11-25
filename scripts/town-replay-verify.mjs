import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { gzipSync, gunzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import { heuristicDecider } from '../packages/sim-core/src/index.ts';
import { DAY, sharedWorld } from '../packages/town/src/world.ts';
import { buildReplay, monthFile } from './build-town-replay.mjs';

const {values} = parseArgs({options: {
  source:{type:'string'}, evidence:{type:'string'}, site:{type:'string'}, epoch:{type:'string'}, expect:{type:'string'},
}});
const temp = await mkdtemp(join(tmpdir(), 'maple-hollow-release-'));
const evidence = resolve(values.evidence ?? join(temp, 'evidence'));
await mkdir(dirname(evidence), {recursive:true});
await mkdir(evidence);
const report = {result: 'FAIL', createdAt: new Date().toISOString(), node: process.version, commit: execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim(),
  workingTree: execFileSync('git', ['status','--porcelain'], {encoding:'utf8'}).trim() ? 'modified' : 'clean',
  source: values.source ? 'recorded run' : 'deterministic test fixture', expectedRelease: values.expect, checks: []};
const start = performance.now();
const epoch = values.epoch === undefined ? Date.now() : Number(values.epoch);
let server, browser, context, page;
const journey = {
  districts:'Open the replay and inspect four districts through the published UI',
  evidence:'Match the final month’s resident, outcome, odds and balances to the recording',
  whatIf:'Switch between saved same-model what-ifs and check their inputs and odds',
  cachedUpgrade:'Open the new replay in a browser that cached the previous replay module',
  recovery:'Roll over to the first month after a failed download, retaining the last good frame',
  phone:'Use the phone layout and confirm static-only requests with private data excluded',
};
let openingBrowser = false;

async function check(name, run, screenshot) {
  const step = {name, result:'FAIL'};
  report.checks.push(step);
  const before = performance.now();
  try {
    await run();
    if (screenshot) {
      await page.screenshot({path:join(evidence,screenshot), animations:'disabled'});
      step.screenshot = screenshot;
    }
    step.result = 'PASS';
    console.log('PASS',name);
  } finally {
    step.seconds = Number(((performance.now() - before) / 1000).toFixed(2));
  }
}

async function fixture(directory) {
  const model = 'fixture-model';
  const decider = {name:'kev', model, async decide(request) {
    const {answers}=await heuristicDecider.decide(request);
    const moves=Object.entries(answers.main);
    const main=Object.fromEntries(moves.map(([move,odds])=>[move,.5*odds+.5/moves.length]));
    return {answers:{...answers,main},provider:'kev',model};
  }};
  const population = 32, months = 3;
  const samples={};
  let saved, firstMonth, decisions = 0;
  const town = sharedWorld({
    async load() { return saved ? {value:saved, version:'fixture'} : null; },
    async save(value) { saved = value; return true; },
  }, {pop:population,decider});
  await mkdir(join(directory,'months'),{recursive:true});
  for (let i = 0; i < months; i++) {
    if (saved) await town(saved.startedAt + 1);
    const {startedAt, serverTime, ...frame} = await town(i * DAY);
    for (const resident of frame.sims) resident.hasProbe = false;
    firstMonth ??= frame.month;
    decisions += frame.sims.filter(sim => sim.decision?.provider === 'kev').length;
    const rows = saved.current.sims.map(({probe,...row}) => row);
    await writeFile(join(directory,monthFile(i+1)),gzipSync(JSON.stringify({frame,rows})));
    const example = saved.current.sims.find(sim=>sim.probe?.modelRequest && sim.decision && Object.keys(sim.probabilities).length>1);
    assert(example,'Fixture is missing a saved probe');
    const {heuristicOdds,beforeCoin,afterCoin,offered}=example.probe;
    const base=example.decision.offered;
    const best=Object.entries(example.probabilities).sort((a,b)=>b[1]-a[1])[0][0];
    const different=base.find(move=>move!==best);
    const changedOdds=Object.fromEntries(base.map(move=>[move,Number(move===different)]));
    samples[frame.month]={[example.id]:[
      {id:'double_coin',facts:[{label:'Cash on hand',before:beforeCoin,after:afterCoin,format:'money'}],
        variant:heuristicOdds,movesAdded:offered.filter(move=>!base.includes(move)),
        movesRemoved:base.filter(move=>!offered.includes(move))},
      {id:'raise',facts:[{label:'Annual pay',before:100_000,after:120_000,format:'money'}],
        variant:changedOdds,movesAdded:[],movesRemoved:[]},
      {id:'crash',facts:[{label:'Guild Fund change',before:frame.change,after:-.12,format:'percent'},
        {label:'Jobs outlook',before:'steady',after:'weak',format:'text'}],
        variant:example.probabilities,movesAdded:[],movesRemoved:[]},
    ]};
  }
  await writeFile(join(directory,'what-ifs.json.gz'),gzipSync(JSON.stringify({model,samples})));
  // Give the fixture a completed life so the browser can exercise the archive.
  const resident = saved.current.sims[0];
  const pastResidents = [{simId:resident.id, name:resident.name, ageAtDeath:resident.age,
    diedMonth:saved.current.month, finalNetWorth:resident.nw}];
  await writeFile(join(directory,'lifetime.json.gz'),gzipSync(JSON.stringify({lifetimes:saved.lifetimes,pastResidents})));
  await writeFile(join(directory,'manifest.json'),JSON.stringify({version:1, model, population, months,
    published:months, firstMonth, decisions, whatIfs:months*3, latest:monthFile(months)}));
}

let primeLegacyCache = false;
let legacyModuleRequests = 0;
async function serve(site) {
  const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
    '.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.gz':'application/gzip'};
  server=createServer(async (request,response) => {
    const path = new URL(request.url,'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (file === 'cache-probe.html') {
      response.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(
        '<body><script type="module">import "/replay.js"; document.body.textContent = "Old module cached";</script>');
      return;
    }
    if (file === 'replay.js') legacyModuleRequests++;
    if (file === 'replay.js' && primeLegacyCache) {
      response.writeHead(200,{'content-type':mime['.js'],'cache-control':'public, max-age=3600'}).end(
        'export function replayFetch() { throw Error("Stale replay module"); }');
      return;
    }
    try {
      if (!/^[\w./-]+$/.test(file) || file.split('/').includes('..')) throw Error('Unknown file');
      const bytes=await readFile(join(site,file));
      const type=mime[extname(file)];
      const headers={'content-type':type,'x-content-type-options':'nosniff'};
      // Cover both origin configurations. Browsers decode this file automatically.
      if (file === 'replay/lifetime.json.gz') {
        headers['content-type']='application/json';
        headers['content-encoding']='gzip';
      }
      response.writeHead(200,headers).end(bytes);
    } catch { response.writeHead(404).end('Not found'); }
  });
  await new Promise((ok,fail) => { server.once('error',fail); server.listen(0,'127.0.0.1',ok); });
  return 'http://127.0.0.1:'+server.address().port;
}

try {
  const fixtureSource=join(temp,'fixture');
  await fixture(fixtureSource);
  const source = values.source ? resolve(values.source) : fixtureSource;
  const site=values.site ? resolve(values.site) : join(temp,'site');
  await check('Package every month and verify chronological coverage, decision provenance and lifetime history',async () => {
    const identity = await readFile(join(source,'manifest.json'),'utf8').then(JSON.parse);
    if (values.expect) {
      assert.equal([identity.model,identity.population,identity.months].join('/'),values.expect,
        'Expected release identity as model/population/months');
    }
    report.bundle=await buildReplay(source,site,epoch);
  });
  await check('Reject a replay with a corrupt month before exposing a site entry point',async () => {
    const path=join(fixtureSource,monthFile(2));
    const original=await readFile(path);
    const payload=JSON.parse(gunzipSync(original));
    payload.frame.month++;
    const invalid=join(temp,'invalid');
    await writeFile(path,gzipSync(JSON.stringify(payload)));
    try {
      await assert.rejects(buildReplay(fixtureSource,invalid,epoch),/month out of sequence/);
      await assert.rejects(access(join(invalid,'index.html')),{code:'ENOENT'});
    } finally {
      await writeFile(path,original);
    }
  });
  await check('Reject a timeline that disagrees with the recorded frame',async () => {
    const path=join(fixtureSource,monthFile(2));
    const payload=JSON.parse(gunzipSync(await readFile(path)));
    const original = payload.rows.find(row => row.probabilities && Object.keys(row.probabilities).length);
    assert(original,'Missing a fixture decision');
    const oldWorth=original.nw;
    original.nw+=100;
    await writeFile(path,gzipSync(JSON.stringify(payload)));
    await assert.rejects(buildReplay(fixtureSource,join(temp,'bad-balance'),epoch),/disagree on nw/);
    original.nw=oldWorth;
    const option=Object.keys(original.probabilities)[0];
    original.probabilities[option]=original.probabilities[option] === 0 ? 1 : 0;
    await writeFile(path,gzipSync(JSON.stringify(payload)));
    await assert.rejects(buildReplay(fixtureSource,join(temp,'bad-odds'),epoch),/disagree on probabilities/);
  });
  await check('Reject a required what-if that is missing from a month',async () => {
    const clean=join(temp,'missing-variant');
    await fixture(clean);
    const path=join(clean,'what-ifs.json.gz');
    const payload=JSON.parse(gunzipSync(await readFile(path)));
    Object.values(Object.values(payload.samples)[0])[0].pop();
    await writeFile(path,gzipSync(JSON.stringify(payload)));
    await assert.rejects(buildReplay(clean,join(temp,'missing-variant-site'),epoch),/required what-if types are missing/);
  });
  openingBrowser=true;
  const base=await serve(site);
  const manifest=JSON.parse(await readFile(join(site,'replay','manifest.json'),'utf8'));
  const firstMonth=manifest.firstMonth, lastMonth=firstMonth+manifest.published-1;
  const date=month => ({year:String(Math.ceil(month/12)), part:String((month-1)%12+1)});
  const firstLabel=JSON.parse(gunzipSync(await readFile(join(site,'replay',monthFile(1))))).frame.label;
  browser=await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {channel:'chrome'});
  report.browser='Chromium '+browser.version();
  openingBrowser=false;
  context=await browser.newContext({viewport:{width:1440,height:900}});
  await context.tracing.start({screenshots:true,snapshots:true});
  page=await context.newPage();
  page.setDefaultTimeout(8000);
  const errors=[], dataRequests=[];
  context.on('request',request => dataRequests.push(new URL(request.url())));
  context.on('page',tab => tab.on('pageerror',error => errors.push(error.message)));
  page.on('pageerror',error => errors.push(error.message));
  let decisionHref, lastLabel;
  const {frame:lastFrame,rows:lastRows}=JSON.parse(gunzipSync(await readFile(join(site,'replay',monthFile(manifest.published)))));
  const term=(container,key) => container.locator('dt').getByText(key,{exact:true}).first().locator('xpath=following-sibling::dd[1]');
  const visibleValue=async (locator,expected) => {
    await locator.waitFor();
    assert.equal(await locator.textContent(),expected);
  };
  const crowns=cents => {
    const amount=new Intl.NumberFormat('en-US',{maximumFractionDigits:Math.abs(cents)<100?2:0}).format(cents/100);
    const currency=lastFrame.presentation.currency;
    return amount+' '+(currency==='crowns' && Math.abs(Number(amount))===1 ? 'crown' : currency);
  };
  const moveLabel=move => lastFrame.presentation.moves[move] ?? move.replaceAll('_',' ').replace(/\b\w/g,letter=>letter.toUpperCase());

  await check(journey.cachedUpgrade, async () => {
    const warm=await context.newPage();
    try {
      primeLegacyCache=true;
      await warm.goto(base+'/cache-probe.html');
      await warm.getByText('Old module cached',{exact:true}).waitFor({timeout:8000});
      primeLegacyCache=false;
      await warm.goto(base+'/cache-probe.html?check=cache');
      await warm.getByText('Old module cached',{exact:true}).waitFor({timeout:8000});
      assert.equal(legacyModuleRequests,1,'Expected the old module to be served from browser cache');

      await warm.clock.setFixedTime(new Date(epoch+20_000));
      await warm.goto(base);
      await warm.locator('#date').getByText(new RegExp('^'+firstLabel)).waitFor({timeout:8000});
      await warm.locator('#toggle').click();
      if(report.bundle.whatIfCount) {
        const panel=warm.locator('#world');
        await panel.getByText(/^Advanced decision details · /).click();
        await panel.getByText('What if their situation changed?',{exact:true}).click();
        await panel.getByRole('heading',{name:'Raw odds: original → what-if'}).waitFor({timeout:8000});
      }
    } finally {
      primeLegacyCache=false;
      await warm.close();
    }
  });

  await check(journey.districts, async () => {
    await page.clock.setFixedTime(new Date(epoch+20_000));
    await page.goto(base);
    await page.locator('#market').getByText(/residents/).waitFor();
    await page.locator('#overview').click();
    const streets=page.locator('#district-pins button');
    await streets.first().waitFor();
    assert.equal(await streets.count(),4);
    await streets.first().click();
    await page.getByRole('heading',{name:'Who’s here'}).waitFor();
  }, 'overview.png');

  await check(journey.evidence, async () => {
    const target=date(lastMonth);
    await page.getByLabel('Simulation year').selectOption(target.year);
    const months = page.getByLabel('Simulation month');
    assert.equal(await months.locator('option').last().getAttribute('value'),target.part);
    await months.selectOption(target.part);
    await page.getByRole('button',{name:'Go',exact:true}).click();
    await page.locator('#replay-position').getByText('Month '+manifest.published+' of '+manifest.published.toLocaleString(),{exact:true}).waitFor();
    await page.getByRole('button',{name:'Technical view',exact:true}).click();
    const world=page.locator('#world');
    await world.getByText(manifest.model,{exact:true}).first().waitFor();
    const link=world.getByRole('link',{name:'View decision'}).first();
    decisionHref=await link.getAttribute('href');
    assert(decisionHref?.endsWith('/'+lastMonth),'Decision link should point to the viewed month');
    lastLabel=(await world.getByText(/^Viewed month/).textContent()).replace('Viewed month · ','');
    const residentId=decisionHref.split('/')[1];
    const expected=lastFrame.sims.find(sim=>sim.id===residentId);
    const inputs=lastRows.find(row=>row.id===residentId).decision.context;
    assert(expected?.decision?.sampling,'Missing saved sampling evidence');
    const dialog=page.getByRole('dialog');
    async function verifyDecision() {
      await dialog.getByText(lastLabel,{exact:true}).waitFor();
      await dialog.getByRole('heading',{name:expected.name+'’s decision'}).waitFor();
      await visibleValue(term(dialog,'Recorded outcome'),moveLabel(expected.move));
      await visibleValue(term(dialog,'Decision source'),manifest.model);
      const comparison=dialog.locator('.decision-comparison');
      await comparison.waitFor();
      assert.equal(await dialog.locator('.draw-details').getAttribute('open'),null);
      const model=expected.decision.sampling, rules=expected.decision.heuristicReplay;
      const delta=move=>model.odds[move]-rules.odds[move];
      const comparisonOrder=Object.keys(model.odds).sort((a,b)=>Math.abs(delta(b))-Math.abs(delta(a)));
      assert.deepEqual(await comparison.locator('tbody th').allTextContents(),comparisonOrder.map(moveLabel));
      for(const [index,move] of comparisonOrder.entries()){
        const cells=comparison.locator('tbody tr').nth(index).locator('td');
        assert.equal(await cells.nth(0).getAttribute('title'),String(model.odds[move]));
        assert.equal(await cells.nth(1).getAttribute('title'),String(rules.odds[move]));
        assert.equal(await cells.nth(2).getAttribute('title'),String(delta(move)*100));
      }
      await visibleValue(term(dialog,'Decision model pick'),moveLabel(model.move));
      await visibleValue(term(dialog,'Rules baseline pick'),moveLabel(rules.move));
      await visibleValue(term(dialog,'Shared draw'),Number((expected.draw*100).toFixed(4))+'%');
      const situation=dialog.locator('.outcome-summary + .decision-situation');
      await situation.getByRole('heading',{name:'Situation before the decision'}).waitFor();
      await visibleValue(term(situation,'Cash, reserves and investments'),inputs.money);
      await visibleValue(term(situation,'Monthly finances'),inputs.monthly);
      await visibleValue(term(situation,'Market and jobs'),inputs.market);
      await situation.getByRole('heading',{name:'Available moves'}).waitFor();
      await dialog.getByText('Raw odds and draw details',{exact:true}).click();
      const odds=dialog.locator('h3').getByText('Raw model odds',{exact:true}).locator('xpath=following-sibling::dl[1]');
      for (const [move, probability] of Object.entries(expected.probabilities)) {
        const value=term(odds,moveLabel(move));
        await visibleValue(value,(probability*100).toFixed(1)+'%');
        assert.equal(await value.getAttribute('title'),String(probability));
      }
      await dialog.getByText('Raw odds and draw details',{exact:true}).click();
    }
    await link.click();
    await verifyDecision();
    const baseline=dialog.locator('.decision-replay');
    await baseline.getByRole('heading',{name:'Decision model vs. rules baseline'}).waitFor();
    await baseline.getByText('Rules baseline pick',{exact:true}).waitFor();
    await baseline.getByRole('columnheader',{name:'Hand-written rules'}).waitFor();
    await page.screenshot({path:join(evidence,'decision.png'),animations:'disabled'});
    await page.keyboard.press('Escape');
    await world.getByText('Decision mix by personality',{exact:true}).click();
    await world.getByLabel('Personality and decision source').waitFor();
    await world.getByText('Past residents',{exact:true}).click();
    await world.locator('.past-residents .list button').first().click();
    await world.locator('.past-residents').getByRole('img',{name:/Net worth from/}).waitFor();
    await world.locator('[data-focus-key="'+decisionHref.split('/')[1]+'"]').first().click();
    const profile=page.locator('#resident');
    await profile.getByRole('heading',{name:'Monthly status'}).waitFor();
    assert.equal(await profile.locator('details[data-resident-id]').getAttribute('open'),null);
    await visibleValue(term(profile.locator('.decision-situation'),'Cash, reserves and investments'),inputs.money);
    assert.equal(await profile.locator('.decision-situation + details[data-resident-id]').count(),1);
    await profile.getByText('Monthly timeline',{exact:true}).click();
    const timeline=profile.locator('.timeline > li').filter({hasText:lastLabel});
    await timeline.getByText(lastLabel,{exact:true}).click();
    for (const [key, cents] of [['Net worth',expected.nw],['Cash',expected.cash],['Debt',expected.debt]]) {
      await visibleValue(term(timeline,key),crowns(cents));
    }
    await timeline.getByText('Decision evidence',{exact:true}).click();
    await visibleValue(term(timeline.locator('.outcome-summary + .decision-situation'),'Market and jobs'),inputs.market);
    const beginning=new URLSearchParams(date(firstMonth));
    await page.goto(base+'/?'+beginning+decisionHref);
    await verifyDecision();
  }, 'deep-link.png');

  if (report.bundle.whatIfCount) await check(journey.whatIf, async () => {
    await page.keyboard.press('Escape');
    const {id,month,caseId}=manifest.featuredByMonth[firstMonth]??manifest.featuredWhatIf;
    const archive=JSON.parse(gunzipSync(await readFile(join(site,'replay','what-ifs.json.gz'))));
    const cases=archive[month][id];
    const frame=JSON.parse(gunzipSync(await readFile(join(site,'replay',monthFile(month-firstMonth+1))))).frame;
    const recorded=frame.sims.find(sim=>sim.id===id);
    assert.equal(await page.locator('.replay-nav').getByRole('link',{name:'Try a saved what-if'}).count(),0);
    if (!(await page.locator('#world').isVisible())) await page.locator('#toggle').click();
    const sidebar=page.locator('#world');
    const advanced=sidebar.getByText('Advanced decision details · '+recorded.name,{exact:true});
    await advanced.click();
    const panel=sidebar.locator('.counterfactual');
    await panel.getByText('What if their situation changed?',{exact:true}).click();
    await panel.getByRole('heading',{name:'Raw odds: original → what-if'}).waitFor();
    assert.equal(await page.getByRole('dialog').count(),0);
    await panel.getByText(new RegExp('^Saved what-if .*'+manifest.model+'$')).waitFor();
    const picker=panel.getByLabel('What-if scenario');
    const probability=value=>(100*value).toFixed(1)+'%';
    const fmt=value=>value===undefined?'Not offered':probability(value);
    if(cases.length>1){
      assert.equal(await picker.locator('option').count(),cases.length);
      assert.equal(await picker.inputValue(),caseId);
    }
    for(const sample of cases){
      if(cases.length>1) await picker.selectOption(sample.id);
      const changed=panel.locator('.what-if-inputs');
      for(const {label,before,after,format} of sample.facts){
        const show=value=>format==='money'?crowns(value):format==='percent'
          ?probability(value):value.replace(/\b\w/g,letter=>letter.toUpperCase());
        await visibleValue(term(changed,label),show(before)+' → '+show(after));
      }
      const top=odds=>Object.entries(odds).sort((a,b)=>b[1]-a[1])[0][0];
      const beforeTop=top(recorded.probabilities), afterTop=top(sample.variant);
      await visibleValue(panel.locator('.what-if-impact'),beforeTop===afterTop
        ?'Top option stayed on '+moveLabel(beforeTop)+'.'
        :'Top option changed from '+moveLabel(beforeTop)+' to '+moveLabel(afterTop)+'.');
      if(beforeTop===afterTop && manifest.featuredWhatIf.topChanged){
        await panel.getByRole('link',{name:'See a what-if that changed the top option'}).waitFor();
      }
      const odds=panel.locator('.what-if-odds');
      for(const move of new Set([...Object.keys(recorded.probabilities),...Object.keys(sample.variant)])){
        await visibleValue(term(odds,moveLabel(move)),fmt(recorded.probabilities[move])+' → '+fmt(sample.variant[move]));
      }
    }
    assert(dataRequests.some(url=>url.pathname==='/replay/what-ifs.json.gz'));
  }, 'saved-what-if.png');

  await check(journey.recovery, async () => {
    const replay=await context.newPage();
    await replay.clock.setFixedTime(new Date(epoch+(manifest.published-1)*DAY+20_000));
    await replay.goto(base);
    await replay.locator('#date').getByText(new RegExp('^'+lastLabel)).waitFor();
    const firstPath='**/replay/'+monthFile(1);
    let failed=0;
    await replay.route(firstPath,async route => { failed++; await route.fulfill({status:503}); });
    await replay.clock.setFixedTime(new Date(epoch+manifest.published*DAY+10));
    const poll=() => replay.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await poll();
    await replay.locator('#phase').getByText('Reconnecting…',{exact:true}).waitFor();
    assert(failed>=1,'Expected failed static month download');
    await replay.locator('#date').getByText(new RegExp('^'+lastLabel)).waitFor();
    await replay.screenshot({path:join(evidence,'recovery-503.png'),animations:'disabled'});
    await replay.unroute(firstPath);
    await poll();
    await replay.locator('#replay-position').getByText('Month 1 of '+manifest.published.toLocaleString(),{exact:true}).waitFor();
    await replay.locator('#date').getByText(new RegExp('^'+firstLabel)).waitFor();
    await replay.screenshot({path:join(evidence,'recovery-restored.png'),animations:'disabled'});
    await replay.close();
  });

  await check(journey.phone, async () => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(base);
    await page.locator('#market').getByText(/residents/).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),390);
    await page.evaluate(hash=>{location.hash=hash;},decisionHref);
    const phoneDialog=page.getByRole('dialog');
    await phoneDialog.getByRole('table',{name:'Odds used for the same draw'}).waitFor();
    assert(await phoneDialog.evaluate(node=>node.scrollWidth<=node.clientWidth),'Decision comparison should fit on a phone');
    assert(dataRequests.some(url => url.pathname === '/replay/'+monthFile(manifest.published)));
    assert(dataRequests.some(url => url.pathname === '/replay/lifetime.json.gz'));
    assert(dataRequests.every(url => url.origin === base && !url.pathname.startsWith('/api/')));
    for (const path of ['private-checkpoint.json.gz','generation.log','/api/town']) {
      assert.equal((await page.request.get(new URL(path,base).href)).status(),404);
    }
    assert.deepEqual(errors,[]);
  }, 'phone.png');

  await context.tracing.stop();
  report.result='PASS';
} catch (error) {
  report.error=error.message;
  if (openingBrowser) report.result='BLOCKED';
  for (const name of Object.values(journey)) {
    if (name===journey.whatIf && !report.bundle?.whatIfCount) continue;
    if (!report.checks.some(step=>step.name===name)) report.checks.push({name,result:'BLOCKED'});
  }
  if (page && !page.isClosed()) await page.screenshot({path:join(evidence,'failure.png')}).catch(()=>{});
  if (context) await context.tracing.stop({path:join(evidence,'failure-trace.zip')}).catch(()=>{});
  throw error;
} finally {
  await browser?.close();
  if (server) await new Promise(done=>server.close(done));
  report.seconds=Number(((performance.now()-start)/1000).toFixed(2));
  await writeFile(join(evidence,'report.json'),JSON.stringify(report,null,2)+'\n');
  const {bundle} = report;
  const rows=report.checks.map(step=> '| '+step.result+' | '+step.name+' | '+(step.seconds===undefined?'—':step.seconds+' s')+' | '+
    (step.screenshot?'['+step.screenshot+'](./'+step.screenshot+')':'')+' |');
  await writeFile(join(evidence,'report.md'),[
    '# Maple Hollow replay verification', '', '**'+report.result+'** · '+report.source+' · '+report.seconds+' s',
    '', 'Source revision `'+report.commit+'` ('+report.workingTree+' working tree).', report.browser ?? '',
    ...(bundle?['','Bundle SHA-256 `'+bundle.bundleSha256+'`.','',
      bundle.months.toLocaleString()+' months · population '+bundle.minimumPopulation+'–'+bundle.population+' · '+
      bundle.decisions.toLocaleString()+' decisions from '+bundle.model+' · '+bundle.fallbacks+' fallbacks · '+
      bundle.lifetimeHistories.toLocaleString()+' lifetime histories.',
      'Rules check rejected '+bundle.invalidDecisions.toLocaleString()+' sampled moves. '+bundle.whatIfCount+' saved what-ifs across '+bundle.whatIfMonths+' months.',
      'Recording SHA-256 `'+bundle.recordingSha256+'`. Replay epoch `'+bundle.epoch+'`.']:[]),
    '', '| Result | Check | Time | Evidence |','|---|---|---:|---|',...rows,
    '', ...(report.error?[report.error.split('\n')[0], '', 'Full diagnostics are in [report.json](./report.json).']:[]),
    ...(report.result === 'PASS' ? ['', '[Decision details](./decision.png) · [Failed download](./recovery-503.png) · [Recovered first month](./recovery-restored.png)', ''] : []),
    'Scope covers loopback static delivery in Chromium. Model quality and deployed CDN behavior are separate checks.', '',
  ].join('\n'));
  if (values.evidence) await rm(temp,{recursive:true,force:true});
  else await Promise.all(['site','fixture','invalid','bad-balance','bad-odds','missing-variant','missing-variant-site'].map(name=>rm(join(temp,name),{recursive:true,force:true})));
  console.log('Evidence: '+evidence);
}
