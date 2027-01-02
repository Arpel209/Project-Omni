// Freeze changed rankings immediately and unchanged rankings weekly.
const fs=require('node:fs'),vm=require('node:vm')
const elements={}
const ctx=vm.createContext({URL,document:{getElementById:id=>elements[id]??={value:''}},window:{scrollTo(){}},localStorage:new Map()})
for(const m of fs.readFileSync('Omni.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
const file='database/oracleHistory.json',history=JSON.parse(fs.readFileSync(file,'utf8'))
const {validateOracleHistory}=require('./validate-oracle.js')
validateOracleHistory(history)
const date=new Date().toISOString().slice(0,10)
const model='Evidence tiers v2'
if(!history.snapshots.some(s=>s.date===date&&s.model===model)){
 const {rows,baseline}=vm.runInContext(`(() => {
  const ranked=oracleRows('shortlist','')
  return {
   rows:ranked.map(x=>({id:x.r.id,name:x.r.name,fit:x.passed,coverage:x.coverage,seller:x.seller.stage})),
   baseline:[...ranked].sort(compareMandate).map(x=>x.r.id)
  }
 })()`,ctx)
 const last=history.snapshots.filter(s=>s.model===model).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)
 const unchanged=last&&JSON.stringify(last.rows)===JSON.stringify(rows)&&JSON.stringify(last.baseline)===JSON.stringify(baseline)
 if(unchanged&&Date.parse(date)-Date.parse(last.date)<7*864e5)process.exit(0)
 history.snapshots.push({date,model,rows,baseline})
 validateOracleHistory(history)
 fs.writeFileSync(file+'.tmp',JSON.stringify(history,null,2)+'\n')
 fs.renameSync(file+'.tmp',file)
}
