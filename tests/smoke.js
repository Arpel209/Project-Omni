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
