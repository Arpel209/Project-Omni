// Validate the exact artifact Vercel serves. No dependencies or remote requests.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const read = path => fs.readFileSync(path,'utf8')
const assetTag = /<link rel=stylesheet href="style\.css">|<script src=([\w-]+\.js)><\/script>/g
const html = read('app/index.html').replace(assetTag, (_, name) =>
  name ? '<script>' + read('app/'+name) + '</script>' : '<style>' + read('app/style.css') + '</style>'
)
assert.equal(html,read('Omni.html'),'Offline file stale. Run python build.py')
require('./validate-oracle.js').validateOracleHistory(require('../database/oracleHistory.json'))
require('./validate-material-events.js').validateMaterialEvents(
  require('../database/materialEvents.json'),require('../database/snapshots/2026-Q3.json').assets
)
require('../tests/smoke.js')
fs.mkdirSync('public',{recursive:true})
assert.ok(fs.readdirSync('public').every(name=>name==='index.html'),'Unexpected public files')
if (!fs.existsSync('public/index.html') || read('public/index.html') !== html) {
  fs.writeFileSync('public/index.html',html)
}
console.log('Ready: public/index.html')
