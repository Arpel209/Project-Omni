const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-CA')
const price=n=>'$'+fmt(n)
const diff=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b!==0?((a/b-1)*100).toFixed(2)+'%':'Unavailable'
const line=(key,v)=>`<div class="line"><div>${key}</div><span>${v}</span></div>`
const card=(key,v,note)=>`<section><small>${key}</small><b>${v}</b><small>${note}</small></section>`
const events={
 'pmz-upper-canada':'Closed October 15, 2026 · $411M before costs. Outside the Q3 balance sheet.',
 'pmz-cataraqui':'$41.8M sale of 50% expected by January 6, 2027. Closing unverified.',
 'pmz-grant':'$44.4M sale of 50% expected by December 15, 2026. Closing unverified.'
}
const notes={
 'pmz-promenades-st-bruno':'Primaris used a forecast for cash NOI because a full year of operating history was unavailable.',
 'pmz-southgate-shopping':'NOI and implied value use 100% of the property. Primaris owns 50%. Area reflects its share.',
 'pmz-les-galeries':'NOI includes Méga Parc and two adjacent retail outparcels.'
}
let selected='pmz-dufferin-mall',cap=6,search='',scope='all',metric='area',province=''
const current=()=>assets.find(a=>a.id===selected)
function openAsset(id){selected=id;show(2)}
const navNames=['Company','Portfolio','Asset','Sources','Notes','Map','NAV','Watch','People','Filings','Forecast','Health','Tenants','Insights','Radar','News','Floor plans','Executive']
const mainTabs=[0,17,14,13]
const navGroups=[['Properties',[1,2,16,12,5]],['Research',[15,7,9,8,3]],['Analysis',[6,10,4,11]]]
function renderNavigation(tab){
 const item=i=>`<button ${i===tab?'class="active" aria-current="page"':''} onclick="show(${i})">${navNames[i]}</button>`
 const secondary=!mainTabs.includes(tab)
 $('tabs').innerHTML=mainTabs.map(item).join('')+
 `<button id="moreTabs" class="${secondary?'active':''}" aria-label="More pages${secondary?', current page '+navNames[tab]:''}" aria-controls="extraTabs" aria-expanded="false" onclick="togglePages()">${secondary?navNames[tab]:'More'}<svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8"><path d="M1 1.5 6 6.5 11 1.5" stroke="currentColor" stroke-width="1.7" fill="none"/></svg></button>
 <div id="extraTabs">${navGroups.map(([name,ids])=>`<div role="group" aria-label="${name}"><small>${name}</small>${ids.map(item).join('')}</div>`).join('')}</div>`
}
function togglePages(open=$('moreTabs').getAttribute('aria-expanded')!=='true'){
 $('moreTabs').setAttribute('aria-expanded',String(open))
}
document.addEventListener?.('keydown',e=>{
 if(e.key==='Escape'&&$('moreTabs')?.getAttribute('aria-expanded')==='true'){
  togglePages(false)
  $('moreTabs').focus()
 }
})
for(const type of ['pointerdown','focusin'])document.addEventListener?.(type,e=>{
 if(!$('tabs').contains(e.target)&&$('moreTabs')?.getAttribute('aria-expanded')==='true')togglePages(false)
})
function show(tab=0){
 const fromNav=document.activeElement&&$('tabs').contains(document.activeElement)
 renderNavigation(tab)
 let viewContent=[company,compare,profile,documents,research,atlas,valuationDesk,monitor,peoplePage,filings,forecast,health,tenants,insights,radar,newsPage,floorPlansPage,executivePage][tab]()
 if(tab===9)viewContent=viewContent.replace('<h1>Filing comparison</h1>','<h1>Filing comparison</h1>'+marketFilings())
 if(tab===11)viewContent=viewContent.replace('<h2>Automated sitemap coverage</h2>',line('TMX market feed',marketStatus())+'<h2>Automated sitemap coverage</h2>')
 $('view').innerHTML=(tab===0||tab===15||tab===17?'':'<em>PMZ.UN　/　Q3 2026 + transaction updates</em>')+viewContent
 $("tabs").setAttribute?.("aria-label","Research navigation")
 if(tab===6)updateNAV()
 if(tab===7)feedRows()
 if(tab===9)positionFilingTrend()
 if(tab===1){$('search').value=search;rank()}
 if(tab===4)loadNotes()
 if(tab===15)renderNews()
 if(fromNav){
  const currentTab=$('tabs').querySelector('[aria-current]')
  ;(currentTab.offsetWidth?currentTab:$('moreTabs')).focus({preventScroll:true})
 }
 window.scrollTo(0,0)
}
const fields={
 area:['GLA at share',a=>a.area,v=>fmt(v)+' ft²'],
 occ:['In-place occupancy',a=>a.occ,v=>v+'%'],
 noi:['Cash NOI · gross',a=>a.noi,v=>'$'+v.toFixed(1)+'M'],
 sales:['CRU sales',a=>a.sales[0],v=>'$'+(v/1000).toFixed(2)+'M'],
 psf:['Productivity',a=>a.sales[1],v=>price(v)+'/ft²'],
 stores:['Store count',a=>a.stores,v=>fmt(v)]
}
function options(obj,value){return Object.entries(obj).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('')}
function compare(){
 const provinces=[...new Set(assets.map(a=>a.city.slice(-2)))].sort()
 return `<h1>Property explorer</h1><p>29 properties reported in September, plus Upper Canada Mall. The 28-property pro forma view assumes both planned sales close.</p>
 <div class="filters"><input id="search" type="search" placeholder="Mall, city or tenant" aria-label="Search" oninput="search=this.value;rank()">
 <select aria-label="Portfolio basis" onchange="scope=this.value;rank()">${options({all:'All tracked',q3:'Quarter-end',pf:'Pro forma'},scope)}</select>
 <select aria-label="Province" onchange="province=this.value;rank()">${options({'':'All provinces',...Object.fromEntries(provinces.map(p=>[p,p]))},province)}</select>
 <select aria-label="Rank by" onchange="metric=this.value;rank()">${options(Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v[0]])),metric)}</select></div>
 <p id="count"></p><section id="list"></section><p>Missing figures appear last. Search includes selected major tenants. September financials and August sales are shown alongside the Upper Canada acquisition snapshot.</p>`
}
function filtered(){
 return assets.filter(a=>(scope==='all'||(scope==='pf'?!a.exit:a.id!=='pmz-upper-canada'))&&a.city.endsWith(province)&&[a.name,a.city,a.type,...a.tenants].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
}
function rank(){
 const [label,get,render]=fields[metric]
 const rows=filtered().sort((a,b)=>(get(b)??-1)-(get(a)??-1))
 const max=get(rows[0]||assets[0])||1
 $('count').textContent=rows.length+' properties · '+label+' available for '+rows.filter(a=>get(a)!=null).length
 $('list').innerHTML=rows.map(a=>{
 const n=get(a)
 return `<button class="line" onclick="openAsset('${a.id}')"><div>${a.name}<small>${a.city} · ${a.share}% interest${a.exit?' · sale announced':a.id==='pmz-upper-canada'?' · acquired Oct':''}</small>${n==null?'':`<div class="bar"><div style="width:${100*n/max}%"></div></div>`}</div><span>${n==null?'—':render(n)}${metric==='noi'&&a.name.startsWith('Promenades')?' est.':''} ›</span></button>`
 }).join('')||'No matches. Try another search or filter.'
}
function profile(){
 const a=current(),[sales,psf,prior,old]=a.sales
 return `<div class="row"><h1>${a.name}</h1><select aria-label="Choose property" onchange="openAsset(this.value)">${options(Object.fromEntries(assets.map(p=>[p.id,p.name])),selected)}</select></div>
 <p>${a.city} · ${a.type} · ${a.share}% interest</p>
 ${[notes[selected],events[selected]].filter(Boolean).map(n=>'<p class="notice">'+n+'</p>').join('')}
 <div class="stats">${card('In-place occupancy',a.occ+'%',a.id==='pmz-upper-canada'?'Presentation snapshot':'Sep 30, 2026')+card('GLA at share',a.area?fmt(a.area):'—','Square feet')+card('Cash NOI',a.noi?'$'+a.noi.toFixed(1)+'M':'—',a.name.startsWith('Promenades')?'Forecast':'Trailing year · gross')+card('CRU sales',sales?'$'+(sales/1000).toFixed(2)+'M':'—',prior?diff(sales,prior)+' YoY':'No comparison')}</div>
 <div class="grid"><section><h2>Site details</h2>${line('Store count',a.stores??'—')+line('Acres at share',a.acres??'—')+line('Site coverage',a.cover?a.cover+'%':'—')}
 ${a.loan?line('Mortgage',price(a.loan*1000))+line('Rate · maturity',a.rate+' · '+a.due):''}
 <p>Selected major tenants</p>${a.tenants.join(' · ')||'Not captured for this property.'}</section>
 ${a.noi?`<section class="dark"><small>SCENARIO　/　FULL PROPERTY</small><h2>Implied value</h2><b id="value">${valuation()}</b>
 <details class="editModel"><summary>Adjust cap rate</summary><div class="row">Cap rate <output id="rate">${cap.toFixed(2)}%</output></div>
 <input aria-label="Cap rate" type="range" min="4" max="10" step=".05" value="${cap}" oninput="cap=+this.value;$('rate').textContent=cap.toFixed(2)+'%';$('value').textContent=valuation()">
 <small>Cash NOI ÷ cap rate. Excludes separate land, debt and ownership adjustments.</small></details></section>`:'<section><h2>Valuation coverage</h2>Property NOI is unavailable in the selected tables. No estimate has been substituted.</section>'}</div>
 ${psf?`<section><h2>Same-store productivity</h2>${[[2026,psf],[2025,old]].filter(r=>r[1]!=null).map(([y,v])=>line(y,price(v)+'/ft²')+`<div class="bar"><div style="width:${100*v/Math.max(psf,old)}%"></div></div>`).join('')}
 <small>${old?diff(psf,old)+' YoY':'No prior comparison'} · twelve months to August 31 · CRU means commercial retail unit</small></section>`:''}
 ${floorPlanButton(a.id)}
 ${propertyEvidence(a.id)}
 ${retailContext(a.city.slice(-2),{462:"Montréal",535:"Toronto",825:"Calgary"}[regionFor[a.id]],a.id==="pmz-upper-canada"?null:[sales,prior])}
 ${dossier()}
 ${selected==='pmz-dufferin-mall'?lease():''}
 ${scorecard(current())}${rosters[selected]?'<button onclick="launchProperty(selected)">Find leasing prospects →</button>':''}${mallRoster(current())}${assetIntel(current())}<p>— indicates unavailable data. <button onclick="show(3)">Inspect filings</button> <button onclick="show(4)">Research notes</button></p>`
}
function valuation(){return '$'+(current().noi*100/cap).toFixed(1)+'M'}
function documents(){
 return '<h1>Source register</h1><p>Manually curated · reviewed December 30, 2026</p><section>'+sources.map(([url,title,sub])=>`<a class="line" target="_blank" rel="noopener" href="${url}"><div>${title}<small>${sub}</small></div>↗</a>`).join('')+'</section>'+propertySources()+'<p>Titles, lien status and permit histories require verification. A missing entry does not imply a clean title.</p>'
}
function lease(){
 return `<section><em>Municipal records　/　Toronto</em><h2>900 Dufferin Street · Suite 219</h2>
 Toronto Employment and Social Services · approximately 27,894 ft²
 <p>Scheduled base rent from the 2020 council report, using the area in the 2021 report. Actual payments and later amendments are unverified.</p>
 ${[21.75,24,24.25].map((r,i)=>`<div class="line"><div>Dec ${2021+i*5} – Nov ${2026+i*5}</div><span>$${r.toFixed(2)}/ft²<br>${price(Math.round(r*27894))}/yr</span></div>`).join('')}
 <p>The December 2026 step implies an extra <strong>$62,762</strong> in annual base rent, rounded.</p>
 <button onclick="show(3)">Inspect sources ↗</button></section>
 <p>Development land · Primaris reported $66M separately for Dufferin Grove and described development as on hold in Q3.</p>`
}
function research(){
 return `<h1>Research notes</h1><p>${current().name} · Change the mall under Asset.</p><section>
 <textarea id="memo" aria-label="Property notes" rows="8" placeholder="Record questions or evidence to verify…"></textarea>
 <div class="row"><button onclick="saveNotes()">Save on this device</button><small id="status">Browser only · clearing site data removes notes</small></div></section>`
}
function memoKey(){return 'omni:'+current().name}
function loadNotes(){try{$('memo').value=localStorage.getItem(memoKey())||''}catch{$('status').textContent='Local storage unavailable'}}
function saveNotes(){try{localStorage.setItem(memoKey(),$('memo').value);$('status').textContent='Saved in this browser'}catch{$('status').textContent='Unable to save in this browser'}}
$('themeChoice').value=activeTheme
show()
