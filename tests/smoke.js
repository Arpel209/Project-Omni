const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const elements={}
const ctx=vm.createContext({
 document:{getElementById:id=>elements[id]??={value:''}},
 window:{scrollTo(){}},localStorage:new Map()
})
const run=code=>vm.runInContext(code,ctx)
for(const m of fs.readFileSync('Omni.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))run(m[1])
assert.match(elements.view.innerHTML,/-3.33%/)
assert.equal(run('valuation()'),'$318.3M')
assert.equal(run('cap=5;valuation()'),'$382.0M')
for(let i=0;i<10;i++){
 run('selected='+i+';show()')
 assert.doesNotMatch(elements.view.innerHTML,/undefined|NaN/)
}
run('show(1)')
assert.equal(elements.list.innerHTML.match(/<button/g).length,10)
elements.search.value='Toronto'
run('rank()')
assert.equal(elements.list.innerHTML.match(/<button/g).length,1)
assert.match(elements.list.innerHTML,/Dufferin/)
run('show(2)')
assert.equal(elements.view.innerHTML.match(/href/g).length,3)
console.log('PASS')
assert.equal(run('diff(null,100)'),'Unavailable')
assert.equal(run('diff(1,0)'),'Unavailable')
assert.equal(run('diff(0,100)'),'-100.00%')
assert.equal(run('new Set(malls.map(m=>m[0])).size'),10)
for (const row of run('malls')) {
  assert.equal(row.length,10)
  for (const i of [2,3,4,5,6,7]) assert.ok(Number.isFinite(row[i]) && row[i]>=0)
  assert.ok(row[3]<=100 && row[5]<=100)
  assert.equal(row[8]===null,row[9]===null)
}
run('selected=0;show()')
assert.match(elements.view.innerHTML,/forecast/)
run('selected=1;show()')
assert.match(elements.view.innerHTML,/50%/)
run('show(1)')
elements.search.value='no matches'
run('rank()')
assert.equal(elements.list.innerHTML,'No matching properties')
console.log('PASS missing values, bounds, ownership and forecast flags')
