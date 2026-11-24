import assert from 'node:assert/strict';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { gzipSync, gunzipSync } from 'node:zlib';
import { PROBE_CHANGES, buildRequest } from '../packages/sim-core/src/index.ts';
import { DAY, sharedWorld } from '../packages/town/src/world.ts';
import { kevDecider } from '../packages/worker/src/kev.ts';
import { monthFile } from './build-town-replay.mjs';

const {values,positionals:[output]} = parseArgs({allowPositionals:true, options:{months:{type:'string',default:'1200'}}});
const months=Number(values.months), population=200, model='e07m', seed=42;
const url=process.env.DECISION_URL?.replace(/\/$/,'');
assert(output && url && Number.isSafeInteger(months) && months>0,
  'Usage: DECISION_URL=… node --import tsx scripts/town-record-e07m.mjs <new-run-dir> [--months N]');
const listing=await fetch(url+'/v1/models',{signal:AbortSignal.timeout(5000)});
assert(listing.ok,'E07m model listing unavailable');
assert((await listing.json()).models.some(entry=>String(entry.run).split(/[/\\]+/).includes('e07m-deals-4b-medieval')),
  'Expected the E07m medieval checkpoint');
const changeIds=['double_coin','raise','crash'];
const changes=changeIds.map(id=>{
  const change=PROBE_CHANGES.find(option=>option.id===id);
  assert(change,'Missing probe '+id);
  return change;
});
const rotation=['saver','index','picker','re','biz','spender','status','fire','balanced'];
const checkpoint=join(output,'private-checkpoint.json.gz');
const manifest=join(output,'manifest.json');
const caseDir=join(output,'what-if-months');
await mkdir(join(output,'months'),{recursive:true});
await mkdir(caseDir,{recursive:true});

const gateway=kevDecider({url,model,retries:1,timeoutMs:90_000,cacheResults:false});
let state, first, desired;
const decider={...gateway, decide(request) {
  if (!desired) {
    const {world,sim}=request;
    if (changes.every(change=>change.applies(sim,world))) {
      const preferred=rotation[(world.month-1)%rotation.length];
      if (!first || sim.archetype===preferred) {
        const candidate={id:sim.id, variants:changes.map(change=>capture(change,sim,world))};
        first??=candidate;
        if (sim.archetype===preferred) desired=candidate;
      }
    }
  }
  return gateway.decide(request);
}};
const town=sharedWorld({
  async load(){ return state ? {value:state,version:'offline'} : null; },
  async save(value){ state=value; return true; },
},{pop:population,decider});

function capture(change, original, world) {
  const sim=structuredClone(original);
  const variantWorld={...world,market:{...world.market},sims:world.sims.map(resident=>resident===original?sim:resident)};
  change.apply(sim,variantWorld);
  const request=buildRequest(sim,variantWorld);
  const money=(label,before,after)=>({label,before,after,format:'money'});
  const facts=change.id==='double_coin' ? [money('Cash on hand',original.cash,sim.cash)]
    : change.id==='raise' ? [money('Annual pay',original.salary,sim.salary)]
    : [{label:'Guild Fund change',before:world.market.lastIndexReturn,after:variantWorld.market.lastIndexReturn,format:'percent'},
      {label:'Jobs outlook',before:world.market.jobsSignal,after:variantWorld.market.jobsSignal,format:'text'}];
  return {id:change.id, request, facts};
}

async function atomic(file, body) {
  const temp=file+'.next';
  await writeFile(temp,body);
  await rename(temp,file);
}
const packed=value=>gzipSync(JSON.stringify(value),{level:4});
const unpack=async file=>JSON.parse(gunzipSync(await readFile(file)));
let saved={state:null,published:0,decisions:0,firstMonth:null};
try {
  saved=await unpack(checkpoint);
  assert(saved.state.world.seed===seed && saved.state.world.targetPopulation===population,
    'Checkpoint must match the seed and population');
  assert(saved.model===model && saved.months===months,'Checkpoint must match model and run length');
} catch(error) { if (error.code!=='ENOENT') throw error; }

console.log('Recording',months,'E07m months, target',population,'seed',seed,'from month',saved.published);
let failures=0;
while (saved.published<months) {
  try {
    const started=performance.now();
    state=saved.state?structuredClone(saved.state):null;
    first=desired=undefined;
    if (state) await town(state.startedAt+1);
    const frame=await town(state?state.startedAt+DAY:0);
    const selected=desired??first;
    const row=frame.sims.find(sim=>sim.id===selected?.id);
    assert(row?.decision?.model===model && row.probabilities, 'No eligible decision for all three what-ifs');
    assert(frame.sims.length>0 && frame.sims.length<=population,'Unexpected population');
    const decided=frame.sims.filter(sim=>sim.decision);
    assert(decided.length && decided.every(sim=>sim.decision.provider==='kev' && sim.decision.model===model),
      'A decision fell back or reported a different model');
    const firstMonth=saved.firstMonth??frame.month;
    const sequence=saved.published+1;
    assert.equal(frame.month,firstMonth+sequence-1);
    const base=Object.keys(row.probabilities);
    const cases=[];
    for (const {id,request,facts} of selected.variants) {
      const result=await gateway.decide(request);
      const variant=result.answers.main;
      const moves=Object.keys(variant);
      const total=Object.values(variant).reduce((sum,p)=>sum+p,0);
      assert(Object.values(variant).every(p=>Number.isFinite(p)&&p>=0&&p<=1) && Math.abs(total-1)<1e-6,
        'Invalid E07m probabilities for '+id);
      cases.push({id,facts,variant,movesAdded:moves.filter(move=>!base.includes(move)),
        movesRemoved:base.filter(move=>!moves.includes(move))});
    }
    const path=monthFile(sequence);
    const {startedAt,serverTime,...recorded}=frame;
    for (const resident of recorded.sims) resident.hasProbe=false;
    const rows=state.current.sims.map(({id,age,nw,cash,debt,move,arch,probabilities,draw,decision,cashFlow,events})=>
      ({id,age,nw,cash,debt,move,arch,probabilities,draw,decision,cashFlow,events}));
    await atomic(join(output,path),packed({frame:recorded,rows}));
    await atomic(join(caseDir,path.slice('months/'.length)),packed({month:frame.month,id:row.id,cases}));
    const committed={model,months,state,published:sequence,decisions:saved.decisions+decided.length,firstMonth};
    await atomic(checkpoint,packed(committed));
    saved=committed;
    await atomic(manifest,JSON.stringify({version:1,model,population,seed,months,published:sequence,firstMonth,
      decisions:saved.decisions,whatIfs:sequence*changeIds.length,latest:path},null,2)+'\n');
    console.log(new Date().toISOString(),sequence+'/'+months,frame.label,'model decisions',decided.length,
      'saved what-ifs',cases.length,'elapsed ms',Math.round(performance.now()-started));
    failures=0;
  } catch(error) {
    console.error(error.message);
    if (++failures>=5) throw error;
    await new Promise(resolve=>setTimeout(resolve,30_000));
  }
}

const samples={};
for (let i=1;i<=months;i++) {
  const {month,id,cases}=await unpack(join(caseDir,monthFile(i).slice('months/'.length)));
  assert.equal(month,saved.firstMonth+i-1);
  assert.deepEqual(cases.map(option=>option.id),changeIds);
  samples[month]={[id]:cases};
}
await atomic(join(output,'what-ifs.json.gz'),packed({model,samples}));
await atomic(join(output,'lifetime.json.gz'),packed({
  lifetimes:saved.state.lifetimes,pastResidents:saved.state.world.hallOfFame,
}));
console.log('Completed',months,'months with',saved.decisions,'decisions and',months*changeIds.length,'saved what-ifs.');
