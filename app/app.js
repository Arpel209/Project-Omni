const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-CA')
const price=n=>'$'+fmt(n)
const diff=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b!==0?((a/b-1)*100).toFixed(2)+'%':'Unavailable'
const notes={
 'Promenades St-Bruno':'Primaris estimated cash NOI using forecasts because a full year of results was unavailable.',
 'Southgate Centre':'Figures shown at 100% of the property. Primaris holds 50%.',
 'Les Galeries de la Capitale':'Cash NOI includes Méga Parc and two adjacent retail outparcels.'
}
let selected=8, cap=6, metric=2
const headings={2:'Cash NOI',3:'Occupancy',4:'Leasable area',6:'CRU sales',7:'Sales per ft²'}
function show(tab=0){
 $('tabs').innerHTML=['Property','Compare','Sources','Research'].map((s,i)=>`<button class="${i===tab?'active':''}" onclick="show(${i})">${s}</button>`).join('')
 $('view').innerHTML='<em>Primaris REIT　/　Q3 2026 snapshot</em>'+[profile,compare,documents,research][tab]()
 if(tab===1)rank()
 if(tab===3)loadNotes()
 window.scrollTo(0,0)
}
function card(label,value,sub){
 return `<section><small>${label}</small><b>${value}</b><small>${sub}</small></section>`
}
function valuation(){
 return price((malls[selected][2]*100/cap).toFixed(1))+'M'
}
function profile(){
 const [name,city,noi,occ,gla,coverage,sales,psf,prior,old]=malls[selected]
 const bars=[[2026,psf,sales],[2025,old,prior]].map(([y,v,s])=>v!=null?`
 <div class="row">${y} <strong>${price(v)}/ft²</strong></div>
 <div class="bar ${y===2025?'old':''}"><div style="width:${100*v/Math.max(psf,old)}%"></div></div>`:'<small>2025 comparison unavailable</small>').join('')
 return `<div class="row"><div><h1>${name}</h1>${city}</div>
 <select aria-label="Choose mall" onchange="selected=+this.value;show()">${malls.map(([n],i)=>`<option value="${i}" ${i===selected?'selected':''}>${n}</option>`).join('')}</select></div>
 ${notes[name]?'<p>'+notes[name]+'</p>':''}
 <div class="stats">${card('Cash NOI','$'+noi.toFixed(1)+'M','Trailing year¹')+card('In-place occupancy',occ.toFixed(1)+'%','30 Sep 2026')+card('Leasable area',fmt(gla*1000),'ft² · '+coverage+'% site coverage')+card('CRU sales','$'+(sales/1000).toFixed(2)+'M',diff(sales,prior)+' YoY')}</div>
 <div class="grid"><section><h2>Same-store productivity</h2>${bars}
 <div class="row"><small>Year over year</small><strong class="${psf<old?'down':'up'}">${diff(psf,old)}</strong></div>
 <small>Retail sales periods end August 31. CRU means commercial retail unit.</small></section>
 <section class="dark"><h2>Implied property value</h2><small>Scenario · full property</small><b id="value">${valuation()}</b>
 <div class="row">Cap rate <output id="rate">${cap.toFixed(2)}%</output></div>
 <input aria-label="Cap rate" type="range" min="4" max="10" step=".05" value="${cap}" oninput="cap=+this.value;$('rate').textContent=cap.toFixed(2)+'%';$('value').textContent=valuation()">
 <small>Cash NOI ÷ cap rate. Excludes separate land, debt and ownership adjustments. This is a sensitivity estimate.</small></section></div>
 ${name==='Dufferin Mall'?lease():''}
 <p>¹ Year to September 30, 2026, subject to property notes. <a href="${sources[0][0]}" target="_blank" rel="noopener">View report ↗</a></p>`
}
function lease(){
 return `<section><em>Municipal records　/　Toronto</em><h2>900 Dufferin Street · Suite 219</h2>
 Toronto Employment and Social Services · approximately 27,894 ft²
 <p>Scheduled base rent from the 2020 council report, using the area in the 2021 report. Actual payments and later amendments are unverified.</p>
 ${[21.75,24,24.25].map((r,i)=>`<div class="line"><div>Dec ${2021+i*5} – Nov ${2026+i*5}</div><span>$${r.toFixed(2)}/ft²<br>${price(Math.round(r*27894))}/yr</span></div>`).join('')}
 <p>The December 2026 step implies an extra <strong>$62,762</strong> in annual base rent, rounded.</p>
 <button onclick="show(2)">Inspect sources ↗</button></section>
 <p>Development land · Primaris reported $66M separately for Dufferin Grove and described development as on hold in Q3.</p>`
}
function compare(){
 return `<h1>Compare properties</h1><p>Ten selected malls, shown at property level. Select a row to inspect the underlying figures.</p>
 <div class="row"><input id="search" placeholder="Search mall or city" aria-label="Search" oninput="rank()"><select aria-label="Rank by" onchange="metric=+this.value;rank()">${Object.entries(headings).map(([k,v])=>`<option value="${k}" ${+k===metric?'selected':''}>${v}</option>`).join('')}</select></div>
 <br><section id="list"></section><p>St-Bruno NOI is forecast-based. Southgate shows the whole property, including the partner’s share.</p>`
}
function rank(){
 const sorted=[...malls].sort((a,b)=>b[metric]-a[metric])
 $('list').innerHTML=sorted.filter(a=>a.slice(0,2).join(' ').toLowerCase().includes($('search').value.trim().toLowerCase())).map(a=>{
 const v=a[metric],display={2:'$'+v+'M',3:v+'%',4:fmt(v*1000)+' ft²',6:'$'+(v/1000).toFixed(2)+'M',7:price(v)}
 return `<button class="line" onclick="selected=${malls.indexOf(a)};show()"><div>${a[0]}<small>${a[1]}</small><div class="bar"><div style="width:${100*v/sorted[0][metric]}%"></div></div></div><span>${display[metric]} ›</span></button>`
 }).join('')||'No matching properties'
}
function documents(){
 return '<h1>Source register</h1><p>Manually curated snapshot. Open each source to verify the figures.</p><section>'+sources.map(([url,title,sub])=>`<a class="line" target="_blank" rel="noopener" href="${url}"><div>${title}<small>${sub}</small></div>↗</a>`).join('')+'</section><p>Title, liens, transaction history and permit records have not been checked. Missing records do not imply a clean title.</p>'
}
function research(){
 return `<h1>Research notes</h1><p>${malls[selected][0]} · Change the mall under Property.</p><section>
 <textarea id="memo" aria-label="Property notes" rows="8" placeholder="Record questions or evidence to verify…"></textarea>
 <div class="row"><button onclick="saveNotes()">Save on this device</button><small id="status">Browser only · clearing site data removes notes</small></div></section>`
}
function memoKey(){return 'omni:'+malls[selected][0]}
function loadNotes(){try{$('memo').value=localStorage.getItem(memoKey())||''}catch{$('status').textContent='Local storage unavailable'}}
function saveNotes(){try{localStorage.setItem(memoKey(),$('memo').value);$('status').textContent='Saved in this browser'}catch{$('status').textContent='Unable to save in this browser'}}
show()
