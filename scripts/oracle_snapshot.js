// Append one dated research-priority snapshot per day. Never overwrite earlier model results.
const fs=require('node:fs'),vm=require('node:vm')
const elements={}
const ctx=vm.createContext({URL,document:{getElementById:id=>elements[id]??={value:''}},window:{scrollTo(){}},localStorage:new Map()})
for(const m of fs.readFileSync('Omni.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
const file='database/oracleHistory.json',history=JSON.parse(fs.readFileSync(file,'utf8'))
const date=new Date().toISOString().slice(0,10)
if(!history.snapshots.some(s=>s.date===date)){
 const rows=vm.runInContext('oracleRows("review","").map(x=>({id:x.r.id,name:x.r.name,fit:x.passed,coverage:x.coverage,seller:x.weight}))',ctx)
 history.snapshots.push({date,model:'Evidence separated v1',rows})
 fs.writeFileSync(file,JSON.stringify(history,null,2)+'\n')
}
