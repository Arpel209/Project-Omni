// A retrospective event-recall check, not a probability or a prospective forecast.
function oracleDay(value) {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
 const ms=Date.parse(value)
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value
}
function oracleEvidenceUrl(value) {
 try { const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password }catch{return false}
}
function evaluateOracle(history,asOf=new Date().toISOString().slice(0,10),model='Evidence separated v1') {
 const snapshots=history.snapshots.filter(s=>s.model===model&&oracleDay(s.date)&&s.date<=asOf).sort((a,b)=>b.date.localeCompare(a.date))
 const seen=new Set(),events=[]
 for(const o of history.outcomes){
  if(!o||typeof o.id!=='string'||!oracleDay(o.announced)||o.announced>asOf||!oracleEvidenceUrl(o.source)||seen.has(o.id))continue
  seen.add(o.id)
  // Latest eligible frozen ranking 30–90 days before an announcement.
  const eligible=snapshots.find(s=>{const lead=(Date.parse(o.announced)-Date.parse(s.date))/864e5;return lead>=30&&lead<=90})
  const rank=eligible?eligible.rows.findIndex(r=>r.id===o.id)+1:null
  const baselineRank=eligible?.baseline?eligible.baseline.indexOf(o.id)+1:null
  events.push({...o,rank,baselineRank,snapshot:eligible?.date??null, lead:eligible?(Date.parse(o.announced)-Date.parse(eligible.date))/864e5:null})
 }
 const covered=events.filter(e=>e.snapshot!==null)
 return {events,covered:covered.length,baselineHits:covered.filter(e=>e.baselineRank>0&&e.baselineRank<=5).length,hits:covered.filter(e=>e.rank>0&&e.rank<=5).length,misses:covered.filter(e=>e.rank===0||e.rank>5).length}
}
if(typeof module!=='undefined')module.exports={oracleDay,oracleEvidenceUrl,evaluateOracle}
