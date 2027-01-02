const assert=require('node:assert/strict')
const {oracleDay,oracleEvidenceUrl}=require('../app/oracle-evaluation.js')

function validateMaterialEvents(ledger,assets,today=new Date().toISOString().slice(0,10)){
 assert(oracleDay(ledger.reviewed)&&ledger.reviewed<=today,'Invalid review date')
 assert(Array.isArray(ledger.events),'Missing material events')
 const ids=new Set()
 const properties=new Set(assets.map(a=>a.id))
 for(const event of ledger.events){
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(event.id)&&!ids.has(event.id),'Invalid or duplicate event identifier')
  ids.add(event.id)
  assert(oracleDay(event.published)&&event.published<=ledger.reviewed,'Invalid event publication date')
  if(event.property)assert(properties.has(event.property),'Unknown property')
  if(event.watchDate)assert(oracleDay(event.watchDate)&&event.watchDate>=event.published,'Invalid milestone date')
  for(const field of ['category','status','headline','detail'])assert(typeof event[field]==='string'&&event[field].trim(),'Missing '+field)
  assert(Array.isArray(event.sources)&&event.sources.length&&event.sources.every(([label,url])=>label&&oracleEvidenceUrl(url)),'Invalid event sources')
  assert(new Set(event.sources.map(([,url])=>url)).size===event.sources.length,'Duplicate event sources')
  if(event.monthlyCad!==undefined){
   assert(event.status==='Declared'&&Number.isFinite(event.monthlyCad)&&event.monthlyCad>0,'Invalid monthly declaration')
  }
 }
 assert(ledger.events.some(event=>event.monthlyCad!==undefined),'Missing distribution declaration')
}

module.exports={validateMaterialEvents}
