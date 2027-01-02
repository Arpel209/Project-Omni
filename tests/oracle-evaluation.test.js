const test=require('node:test'),assert=require('node:assert/strict')
const {evaluateOracle}=require('../app/oracle-evaluation')
const {validateOracleHistory}=require('../scripts/validate-oracle')
const rows=['a','b','c','d','e','f'].map(id=>({id,name:id,fit:1,coverage:4,seller:1}))
const snap=(date,rs=rows)=>({date,model:'Evidence separated v1',rows:rs})
const event=(id,announced)=>({id,announced,source:'https://example.org/issuer'})
const fixture={snapshots:[snap('2026-01-01'),snap('2026-02-01'),snap('2026-03-25')],outcomes:[event('a','2026-03-31'),event('f','2026-03-31'),event('miss','2026-03-31'),event('early','2026-01-02')]}
test('out-of-sample recall uses 30–90 day window, includes misses and unknown',()=>{
 validateOracleHistory(fixture,'2026-04-01')
 const r=evaluateOracle(fixture,'2026-04-01')
 assert.equal(r.covered,3);assert.equal(r.hits,1);assert.equal(r.misses,2)
 assert.equal(r.events[0].snapshot,'2026-02-01');assert.equal(r.events[0].lead,58)
 assert.equal(r.events[2].rank,0);assert.equal(r.events[3].rank,null)
})
test('invalid dates, credentials, duplicate IDs and bad evidence fail',()=>{
 for(const outcomes of [[event('a','2026-02-30')],[event('a','2026-03-31'),event('a','2026-03-31')],[{...event('a','2026-03-31'),source:'https://secret@example.org'}]])
  assert.throws(()=>validateOracleHistory({...fixture,outcomes},'2026-04-01'))
 assert.throws(()=>validateOracleHistory({...fixture,snapshots:[snap('2026-01-01',[rows[0],rows[0]])]},'2026-04-01'))
})
test('bundled history has evidence contract and no invented outcomes',()=>validateOracleHistory(require('../database/oracleHistory.json')))

test('an evidence ranking and frozen mandate baseline share the evaluation window',()=>{
 const staged=rows.map(row=>({...row,seller:'Owner context'}))
 const v2={...snap('2026-02-01',staged),model:'Evidence tiers v2',baseline:['b','c','d','e','f','a']}
 const history={snapshots:[...fixture.snapshots,v2],outcomes:fixture.outcomes}
 validateOracleHistory(history,'2026-04-01')
 const result=evaluateOracle(history,'2026-04-01','Evidence tiers v2')
 assert.equal(result.covered,3)
 assert.equal(result.hits,1)
 assert.equal(result.baselineHits,1)
 assert.equal(result.events[0].baselineRank,6)
 assert.equal(result.events[1].baselineRank,5)
 assert.equal(result.events[2].baselineRank,0)
 assert.throws(()=>validateOracleHistory({...history,snapshots:[{...v2,baseline:['a','b']}]},'2026-04-01'),/same candidates/)
})
