// Offline contract for snapshots and manually reviewed, publicly cited outcomes.
const assert=require('node:assert/strict')
const {oracleDay,oracleEvidenceUrl}=require('../app/oracle-evaluation.js')
function validateOracleHistory(h, today=new Date().toISOString().slice(0,10)){
 assert(Array.isArray(h.snapshots)&&Array.isArray(h.outcomes),'Invalid oracle history')
 const days=new Set(),ids=new Set()
 for(const s of h.snapshots){
  assert(oracleDay(s.date)&&s.date<=today&&!days.has(s.date),'Invalid/duplicate snapshot date')
  days.add(s.date)
  assert(['Evidence separated v1','Legacy research priority'].includes(s.model)&&Array.isArray(s.rows),'Unknown snapshot model')
  const candidates=new Set()
  for(const r of s.rows){
   assert(typeof r.name==='string'&&r.name.trim(),'Missing candidate name')
   if(s.model==='Legacy research priority')continue
   assert(typeof r.id==='string'&&r.id.trim()&&!candidates.has(r.id),'Missing/duplicate candidate ID')
   candidates.add(r.id)
   assert(Number.isInteger(r.fit)&&Number.isInteger(r.coverage)&&r.fit>=0&&r.fit<=r.coverage&&r.coverage<=4&&Number.isFinite(r.seller),'Invalid mandate or seller score')
  }
 }
 for(const o of h.outcomes){
  assert(typeof o.id==='string'&&o.id.trim()&&!ids.has(o.id),'Missing/duplicate outcome ID')
  ids.add(o.id)
  assert(oracleDay(o.announced)&&o.announced<=today&&oracleEvidenceUrl(o.source),'Invalid outcome date or source')
 }
}
module.exports={validateOracleHistory}
if(require.main===module){validateOracleHistory(require('../database/oracleHistory.json'));console.log('PASS oracle history contract')}
