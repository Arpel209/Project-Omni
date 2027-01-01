const cleanHTML=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const channels={
 Primaris:['Investor releases','https://investors.primarisreit.com/rss/pressrelease.aspx','Issuer announcements. Financial tables require review before incorporation.'],
 Toronto:['Dufferin permits','https://open.toronto.ca/dataset/building-permits-active-permits/','City of Toronto Open Data · active permits matching 900 Dufferin St. Application dates, not proof of current work. Multiple permits may describe one project.'],
 CCAA:['Canadian restructurings','https://ised-isde.canada.ca/site/office-superintendent-bankruptcy/en/ccaa-records-2021-to-present','Federal CCAA directory. These companies have not been matched to PMZ leases.'],
 Insiders:['Insider filings','https://pro.ceo.ca/api/sedi?symbol=pmz','Recent CEO.ca summaries of SEDI filings. Filing dates may differ from transactions. Awards are not market purchases.'],
 ...Object.fromEntries(['Dufferin','Conestoga','Devonshire'].map(n=>[n,[n+' stores','https://www.'+n.toLowerCase()+'mall.com/sitemap.xml','Directory page slugs. Additions and removals can reflect site edits, not store openings or closures.']]))
}
channels.Dufferin[1]='https://www.dufferinmall.ca/sitemap.xml'
let channel='Primaris'
function watch(k){channel=k;show(7)}
function feedRows(){
 const term=$('find').value.trim().toLowerCase()
 const visible=feeds[channel][2].filter(r=>r.join(' ').toLowerCase().includes(term))
 $('hits').textContent=visible.length+' records'
 $('matches').innerHTML=visible.map(([id,day,title])=>{
  const label='<div><small>'+cleanHTML(day)+' '+(channel==='Toronto'?cleanHTML(id):'')+'</small>'+cleanHTML(title)+'</div>'
  if(/^https:\/\//.test(id)&&['investors.primarisreit.com','ised-isde.canada.ca','dufferinmall.ca','conestogamall.com','devonshiremall.com'].includes(new URL(id).hostname.replace(/^www\./,'')))return '<a class="line" target="_blank" rel="noopener" href="'+cleanHTML(id)+'">'+label+'↗</a>'
  return '<div class="line">'+label+'</div>'
 }).join('')||'No matches in the captured records.'
}
function monitor(){
 const [date,ok,items]=feeds[channel], [label,url,hint]=channels[channel]
 const stale=!ok||Date.now()-Date.parse(ok)>3*864e5||ok!==date
 return `<h1>Watch desk</h1><button onclick="goBrands()">Tenant counts across 26 malls ↗</button>${tenantPanel()}<p>Daily collection targets · latest successful import shown per feed. Results are research leads.</p>
 <div class="chips">${Object.keys(channels).map(k=>`<button class="${k===channel?'chosen':''}" onclick="watch('${k}')">${channels[k][0]} · ${feeds[k][2].length}</button>`).join('')}</div>
 <details><summary>Change log · last 150 events</summary>${changes.map(([d,k,kind,v])=>line(cleanHTML(k)+' · '+d+' · '+kind,kind==='Baseline'?v+' initial records':cleanHTML(JSON.parse(v)[2]))).join('')}</details>
 <section><div class="row"><h2>${label}</h2><a href="${url}" target="_blank" rel="noopener">Original source ↗</a></div>
 <small class="${stale?'notice':''}">Last success · ${ok||'none'} ${stale?' · Check freshness':''}</small><p>${hint}</p>
 <div class="row"><input type="search" aria-label="Search this feed" id="find" oninput="feedRows()" placeholder="Filter this feed"><small id="hits"></small></div><div id="matches"></div></section>`
}
function dossier(){
 const a=current(), dir=['Dufferin','Conestoga','Devonshire'].find(k=>a.name.startsWith(k))
 const history=timeline[a.id]
 const rows=Object.entries({occupancy:'In-place occupancy',cash_noi:'Gross cash NOI',productivity:'Productivity',sales:'Retail sales'}).map(([k,title])=>{
 const h=history[k]
 if(!h)return line(title,'Unavailable')
 const max=Math.max(...h.map(([,value])=>Math.abs(value)),.001)
 return `<details><summary>${title} · ${h.length} observations</summary>
 <div class="metricBars">
 ${[...h].reverse().map(([date,value,source,grade])=>{
  const label={occupancy:value+'%',cash_noi:'$'+value+'M',productivity:price(value)+'/ft²',sales:'$'+(value/1000).toFixed(3)+'M'}[k]
  return `<div class="metricBar ${grade==='forecast'?'estimatedBar':''}">${sourceLink(sources[source][0],date)}
  ${h.length>1?signedBar(value,max,false):'<span></span>'}
  <strong>${grade==='forecast'?'Est. ':''}${label}</strong></div>`
 }).join('')}</div></details>`
 }).join('')
 return `<div class="grid"><section><em>Document history</em><h2>Reported metrics</h2>${rows}<small>Sales and NOI use rolling years. Nearby periods overlap. Select a metric to inspect dates and evidence.</small></section>
 <section><em>Site file</em><h2>${locations[a.id][4]}</h2>
 <div class="chips"><button onclick="mapFocus('${a.id}')">Locate</button>${dir?'<button onclick="watch(\''+dir+'\')">'+feeds[dir][2].length+' directory pages</button>':''}
 ${dir==='Dufferin'?'<button onclick="watch(\'Toronto\')">Municipal permits</button>':''}</div>
 ${line('Directory monitoring',dir?'Connected':'Unverified')+line('Title and liens','Unchecked')+line('Lease evidence',dir==='Dufferin'?'Suite 219 only':'Unchecked')+line('Disclosed income',a.noi?'Available':'Missing')}
 <small>Next check · ${a.exit?'Find a completion notice for the sale.':!a.noi?'Locate attributable income in primary filings.':'Confirm ownership and legal interests in title records.'}</small></section></div>`
}
