// Validate the exact artifact Vercel serves. No dependencies or remote requests.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const read = path => fs.readFileSync(path,'utf8')
let html = read('app/index.html').replace('<link rel=stylesheet href="style.css">',()=>'<style>'+read('app/style.css')+'</style>')
for (const name of ['data.js','geography.js','research.js','valuation.js','map.js','company.js','intel.js','careers.js','tenants.js','insights.js','radar.js','strategy.js','public-data.js','app.js']) {
  html = html.replace('<script src='+name+'></script>',()=>'<script>'+read('app/'+name)+'</script>')
}
assert.equal(html,read('Omni.html'),'Offline file stale. Run python build.py')
require('../tests/smoke.js')
fs.mkdirSync('public',{recursive:true})
assert.ok(fs.readdirSync('public').every(name=>name==='index.html'),'Unexpected public files')
fs.writeFileSync('public/index.html',html)
console.log('Ready: public/index.html')
