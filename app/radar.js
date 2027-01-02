const refs={"c0":"https://southcentremall.com/about","c1":"https://hillcrestmall.ca/about","c2":"https://obj.ca/bayshore-stake-sold-in-deal-that-values-shopping-centre-at-387-million/","c4":"https://wrenews.com/winnipeg-shopping-center-sells-for-160-5-million/","d1":"https://www.walmartcanada.ca/news/2026/10/20/a-new-walmart-supercentre-is-coming-to-calgary","d3":"https://retail-insider.com/retail-insider/2026/12/nations-experience-reimagines-former-hudsons-bay-store-in-oakville/","d4":"https://investors.primarisreit.com/English/news/news-details/2026/Primaris-REIT-Announces-Closing-of-Upper-Canada-Mall-41-8-Million-Disposition/default.aspx","b2":"https://retail-insider.com/retail-insider/2026/08/westcliff-open-to-further-acquisitions-following-kingsway-mall-deal/","a1":"https://retail-insider.com/retail-insider/2026/11/cadillac-fairview-sells-stakes-in-two-major-malls-to-kingsett-amid-portfolio-shift/","e3":"https://www.kingsettcapital.com/post/kingsett-capital-expands-relationship-with-cf","e4":"https://scarboroughtowncentre.com/about","e0":"https://www.connectcre.ca/stories/erin-mills-mall-owners-clear-olt-hurdle-for-3162-unit-redevelopment/","a3":"https://s205.q4cdn.com/303814843/files/content_files/Primaris-REIT-Q32026-Transcript-FINAL.pdf"}

// Evidence ledger. No automatic score changes from unverified news.
Object.assign(refs,{dixie:'https://www.alvarezandmarsal.com/DixieOutletMall',west:'https://westrichpacific.com/project/edmonton-city-centre',gym:'https://retail-insider.com/retail-insider/2026/12/goodlife-fitness-plans-40000-square-foot-club-in-former-bay-at-londons-cf-masonville-place/',size:'https://en.wikipedia.org/wiki/List_of_largest_shopping_centres_in_Canada'})
const records={
 'Southcentre Mall':['Oxford Properties',25,'Oxford sold Kingsway and co-sold Upper Canada to Primaris. A single named owner simplifies outreach.','Walmart’s planned 2028 opening points to an active investment program. Check whether Oxford retains the stabilized income.',['c0','b2','d4','d1']],
 'Hillcrest Mall':['Oxford / Montez',19,'Oxford has sold to PMZ. A partial interest could reduce the capital required.','Montez is a co-owner. Verify transfer rights and management control before assuming a deal.',['c1','d4','b2']],
 'Scarborough Town Centre':['Oxford / AIMCo',18,'Same institutional seller network as Upper Canada. Test a partial purchase.','AIMCo participation and large transaction size complicate a full purchase.',['e4','d4','b2']],
 'Bayshore Shopping Centre':['KingSett',6,'Prior consolidation of interests offers a single owner to research.','KingSett recently bought other mall stakes. A new sale mandate would change this view.',['c2','e3']],
 'CF Polo Park':['Cadillac Fairview portfolio',12,'CF has recycled capital at several malls. Shindico is a redevelopment partner. An earlier 2025 sheet reported $1,149 per ft² versus $1,200 in September.','Recent CF transactions favour non-managing stakes. Verify whether PMZ could get control.',['a1','e3','plan']],
 'Dixie Outlet Mall':['Receiver appointed',35,'March 2026 court appointment warrants a file check. Confirm the current order and any sale timetable.','Outlet format, potential redevelopment and unknown capital needs weaken PMZ fit. No bid verified.',['dixie']],
 'CF Shops At Don Mills':['June 2026 marketing report',24,'A marketing process was reported. Recheck disposition status before assuming availability.','Open-air retail falls outside the core enclosed strategy.',['don']],
 'Erin Mills Town Centre':['Development consortium',0,'The Ontario Pension Board sold in 2023.','Residential plans complicate a retail-only deal.',['e0']],
 'CF Market Mall':['CF / KingSett',-50,'KingSett acquired 50% in December 2026.','Recent ownership change.',['e3']],
 'CF Masonville Place':['CF / KingSett',-50,'KingSett took a stake in late 2025.','New gym plans in former Bay space.',['a1','gym']],
 'Edmonton City Centre':['Westrich Pacific',-50,'New sponsor and redevelopment plans.','Verify scope and ownership.',['west']],
 'St Vital Centre':['Leyad',-50,'Reported $160.5M purchase.','Recent ownership change.',['c4']]
}
refs.plan='https://assets.cadillacfairview.com/m/6e8cb6d6193ddf9c/original/CF-2023-ESG-Report.pdf#page=25'
refs.don='https://retail-insider.com/retail-insider/2026/06/why-cadillac-fairview-is-selling-cf-shops-at-don-mills/'
for(const n of ['CF Markville','CF Fairview Pointe Claire'])records[n]=['CF / KingSett',-50,'50% interest transferred in October 2026.','Check co-owner rights.',['a1']]
for(const n of ['Fairview Park','Kingsway Mall'])records[n]=['Westcliff',-50,'Westcliff acquired this asset.','Older portfolio lists may lag.',['b2']]
const externalKey=s=>brandKey(aliases[brandKey(s)]||s)
const externalBrandKeys=competition.names.map(externalKey)
const rivals=competition.rows.map(([id,name,area,owner,geo,url,ids])=>{
 if(name==='CF Polo Park'){geo=[49.8838,-97.199];url='https://en.wikipedia.org/wiki/Polo_Park'}
 if(name==='Hillcrest Mall'){geo=[43.85443,-79.43463];url='https://en.wikipedia.org/wiki/Hillcrest_Mall'}
 if(name==='CF Sherway Gardens'){geo=[43.611294,-79.558067];url='https://www.latlong.net/place/cf-sherway-gardens-on-canada-33371.html'}
 const brands=new Set(ids.map(i=>externalBrandKeys[i]))
 const record=records[name],signal=record?.[1]??0
 const format=/outlet|mills$|plaza|common|heartland|dix30|crossiron|village/i.test(name)
 const scale=area>=600000&&area<=1250000?20:area>=400000&&area<=1800000?10:0
 const depth=brands.size>=150?15:brands.size>=100?10:brands.size>=70?5:0
 const fit=(area&&!format?15:0)+scale+depth
 return {id,name,area,owner,geo,url,brands,record,signal,format,scale,depth,fit,score:fit+signal,province:id.slice(-2).toUpperCase()}
}).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))
const leadSet=rivals.filter(r=>r.record&&r.signal>0&&!r.format)
let desk=0,selectedRival=leadSet[0].id,filterRadar='',radarMode='review',mallId='pmz-dufferin-mall',radius=30
const rival=()=>rivals.find(r=>r.id===selectedRival)
const focusMall=()=>shopAssets.find(a=>a.id===mallId)
const dirURL=r=>'https://mallfinder.ca/malls/'+r.id+'/stores'
const linkRival=r=>'<button onclick="openRival('+rivals.indexOf(r)+')">'+cleanHTML(r.name)+' ↗</button>'
function openRival(i){selectedRival=rivals[i].id;launch(0);$('dossier').scrollIntoView?.({block:'start'})}
function launch(i){desk=i;show(14)}
function radar(){
 const tabs=['Acquisitions','Leasing','Radius','Bay sites','Filings','Evidence']
 return '<h1>Market radar</h1><div class="chips">'+tabs.map((n,i)=>'<button class="'+(desk===i?'chosen':'')+'" onclick="launch('+i+')">'+n+'</button>').join('')+'</div>'+[screenDeals,leasingDesk,nearby,bayDesk,filingDesk,marketEvidenceDesk][desk]()
}
function rivalList(){
 const matches=rivals.filter(r=>(radarMode==='all'||(radarMode==='review'?leadSet.includes(r):radarMode==='closed'?r.signal<0:signals[r.id]?.[2].length))&&[r.name,r.province,r.record?.[0]||r.owner,r.id].join(' ').toLowerCase().includes(filterRadar.toLowerCase()))
 return matches.map(r=>'<button class="line" onclick="openRival('+rivals.indexOf(r)+')"><div>'+cleanHTML(r.name)+' · '+r.province+'<small>'+cleanHTML(r.record?.[0]||'Ownership review pending')+'</small><small>'+dealSummary(r)+'</small><i class="intelBar" style="width:'+Math.max(0,r.score)+'%"></i></div><span>'+(r.signal<0?'Parked':r.score+' pts')+'</span></button>').join('')||'No results in this filter.'
}
function news(r){
 const f=signals[r.id]
 if(!f)return '<small>Outside the automated news screen.</small>'
 return '<details><summary>'+f[2].length+' unverified news leads · '+(f[0]===f[1]?'checked '+f[0]:'failed '+f[0])+'</summary><p>Match names, geography and transaction type before relying on a headline. Last successful request '+(f[1]||'unknown')+'.</p>'+f[2].map(([date,found,type,title,url])=>'<p><small>'+date+' · '+type+' · first seen '+found+'</small>'+sourceLink(url,title)+'</p>').join('')+'</details>'
}
// Scenario inputs persist across Radar candidates for side-by-side research.
const radarPurchase=[...purchase,100]
const radarFundingFields=[
 ['Annual NOI / ft² ($)',1,150,.5],['Valuation cap (%)',2,15,.1],
 ['Debt funding (%)',0,100,1],['Borrowing rate (%)',0,20,.1],
 ['Unit issue price ($)',1,100,.01],['Bid premium (%)',-50,50,1],['Interest acquired (%)',1,100,1]
]
function updateRadarUnderwriting(form){
 const inputs=Array.from(form.querySelectorAll('input'))
 if(inputs.some(input=>!input.value||!input.validity.valid)){
  $('underwriting').textContent='Check the scenario inputs and permitted ranges.'
  return
 }
 radarPurchase.splice(0,radarPurchase.length,...inputs.map(input=>input.valueAsNumber))
 $('underwriting').innerHTML=underwriting()
}
function borrowingScenarios(area,terms){
 const current=terms[3]
 const candidates=[Math.max(0,current-1),current,Math.min(20,current+1)]
 return [...new Set(candidates.map(value=>+value.toFixed(2)))].map(rate=>{
  const adjusted=[...terms]
  adjusted[3]=rate
  const {ffo}=dealMath(dealIndex,adjusted,area)
  return {rate,ffo,change:ffo-dealBaseFfo}
 })
}
function borrowingSensitivity(area,terms){
 const cases=borrowingScenarios(area,terms)
 const extent=Math.max(...cases.map(row=>Math.abs(row.change)),.001)
 return `<div class="rateSensitivity"><h3>Borrowing rate sensitivity</h3>
 <p>Changes to annual FFO per unit versus the ${dollars(dealBaseFfo)} no-deal midpoint. Other inputs stay fixed.</p>
 <div class="metricBars" role="group" aria-label="Illustrative FFO change by borrowing rate">
 ${cases.map(({rate,ffo,change})=>`<div class="metricBar ${rate===terms[3]?'referenceBar':''}">
 <span>${rate.toFixed(1)}%${rate===terms[3]?'<small>Current rate</small>':''}</span>
 ${signedBar(change,extent)}<strong>${change>=0?'+':'−'}$${Math.abs(change).toFixed(3)}<small> $${ffo.toFixed(3)} FFO</small></strong></div>`).join('')}
 </div></div>`
}
function underwriting(){
 const area=rival().area*radarPurchase[6]/100
 return dealView(area,radarPurchase)+borrowingSensitivity(area,radarPurchase)
}
function radarDealControls(r){
 if(!r.area)return ''
 return `<details><summary>Underwrite a full or partial interest</summary>
 <p>Illustrative scenario. Uses a pro rata share of ${fmt(r.area)} ft² and assumes cash flow and value scale with that share. A stake may carry different governance, accounting, debt and capital obligations. The model assumes all remaining funding comes from issuing units. Excludes deal costs, capital work and synergies.</p>
 <form onsubmit="return false" oninput="updateRadarUnderwriting(this)">
 ${radarFundingFields.map(([label,min,max,step],i)=>`<label class="line">${label}<input required type="number" min="${min}" max="${max}" step="${step}" value="${radarPurchase[i]}"></label>`).join('')}</form>
 <div id="underwriting" aria-live="polite">${underwriting()}</div>
 <p>${sourceLink(sources[0][0],'PMZ balance sheet and base units')} · ${sourceLink(sources[2][0],'FY2027 FFO guidance')}</p></details>`
}
function screenDeals(){
 const r=rival(),record=r.record,links=record?.[4]||[]
 const sizeSource={'CF Polo Park':researchLinks[5],'CF Market Mall':researchLinks[6],'Fairview Park':researchLinks[4],'CF Shops At Don Mills':refs.don}[r.name]||refs.size
 const hits=Object.values(signals).flatMap(f=>f[2]).length
 return '<em>31 DEC 2026　/　6–12 month watch</em><p>'+rivals.length+' external retail centres · '+Object.keys(signals).length+' monitored for news · '+hits+' leads. No verified Primaris bid in this review.</p>'+dealChart()+signalInbox()+'<div class="grid"><section><h2>Research priority</h2><select aria-label="Radar filter" onchange="radarMode=this.value;refreshScreen()">'+options({review:'Seller watch',all:'All external centres',alerts:'News matches',closed:'Recent ownership changes'},radarMode)+'</select> <input type="search" style="width:100%;margin-top:8px" aria-label="Search all centres" placeholder="Find any property or owner" value="'+cleanHTML(filterRadar)+'" oninput="filterRadar=this.value;radarMode=filterRadar?\'all\':\'review\';this.previousElementSibling.value=radarMode;refreshScreen()"><div id="shortlist">'+rivalList()+'</div></section><section id="dossier"><em>'+r.province+' · '+(r.signal<0?'Parked':r.score+' priority points')+'</em><h2>'+cleanHTML(r.name)+'</h2>'+diligenceBrief(r)+strategyProfile(r)+floorPlanButton(r.id)+propertyEvidence(r.id)+retailContext(r.province,r.id==='cf-market-mall-calgary-ab'?'Calgary':null)+'<details><summary>Research priority breakdown</summary>'+line('Size screen / evidence overlay',r.fit+' / '+r.signal)+line('Scale · directory · format',r.scale+' + '+r.depth+' + '+(r.fit-r.scale-r.depth))+'</details><h3>Seller and asset record</h3>'+line('Reported area',r.area?fmt(r.area)+' ft²':'Unverified')+line('Directory labels',r.brands.size)+line('Owner or process',cleanHTML(record?.[0]||'Unverified'))+'<p>'+(record?.[2]||'No reviewed seller evidence. Confirm title, ownership structure, mortgage dates and marketing mandate.')+'</p><strong>What could block it</strong><p>'+(record?.[3]||'Missing sale evidence and unverified capital needs.')+'</p>'+links.map((k,i)=>sourceLink(refs[k],'Evidence '+(i+1))).join(' · ')+'<p>'+sourceLink(dirURL(r),'Directory')+' · '+sourceLink('https://www.google.com/search?q='+encodeURIComponent('"'+r.name+'" sale broker refinancing mortgage Canada'),'Check news')+(r.area?' · '+sourceLink(sizeSource,'Area source'):'')+'</p>'+news(r)+catalysts(r)+radarDealControls(r)+'</section></div>'+methodology()
}
function refreshScreen(){$('shortlist').innerHTML=rivalList()}
function methodology(){
 return '<details><summary>Scoring and forecast record</summary><p>Points measure research priority. No probabilities or backtested accuracy. Focus on malls with reviewed owner context. No sale process required for the watchlist. The size screen awards 15 for known area without a non-core format keyword, 20 for 600k–1.25M ft² or 10 for other 400k–1.8M, and 5 / 10 / 15 at 70 / 100 / 150 directory names. Missing inputs earn zero.</p><p>Judgment overlay: 25 for the single-owner Oxford precedent, 18–19 for co-owned Oxford examples, 12 for CF recycling at Polo Park, 6 for Bayshore ownership consolidation. A reported offering or receiver appointment gets 24 or 35 but format exclusions stay off the shortlist. Recent transfers lose 50. News never changes scores without review.</p><p>Dec 31, 2026 baseline through Dec 31, 2027. Test the first three against public PMZ acquisition announcements and record days of lead time, misses and false positives. '+sourceLink(refs.a3,'Q3 acquisition comments')+' · '+sourceLink(refs.size,'Historical size screen, Wikipedia contributors, CC BY-SA')+'</p>'+baselinePicks.map((name,i)=>line((i+1)+' · '+name,[75,64,62][i]+' pts')).join('')+'</details>'
}

function mallPicker(){
 return '<select aria-label="Research property" onchange="mallId=this.value;launch(desk)">'+options(Object.fromEntries(shopAssets.map(a=>[a.id,a.name])),mallId)+'</select>'
}
function distanceTo(a,r){
 const [,,lng,lat]=locations[a.id],[y,x]=r.geo,rad=Math.PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((y-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(y*rad)*Math.sin((x-lng)*rad/2)**2))
}
function comparable(a,r){
 const keys=tenantSets.get(a)
 let same=0
 for(const k of keys)if(r.brands.has(k))same++
 return same/(keys.size+r.brands.size-same)
}
const leasingPeers=rivals.filter(r=>r.brands.size>=60)
function leads(a){
 const peers=leasingPeers.map(r=>[r,comparable(a,r)]).sort((x,y)=>y[1]-x[1]).slice(0,12)
 const total=peers.reduce((sum,[,overlap])=>sum+overlap,0)
 const known=new Set(tenantSets.get(a)),hits=[]
 for(const row of feeds[mallKey(a)]?.[2]||[])known.add(externalKey(row[2]))
 if(a.id==='pmz-dufferin-mall')known.add('thaiexpress') // Legacy operator page https://dufferinmall.ca/stores/dufferinmall-dufferinmall-thai-express/
 const knownKeys=[...known],pmzScores=new Map()
 for(const g of census){
  if(g.sites.size<2||g.key.length<3||g.sites.has(a))continue
  const matches=peers.filter(([r])=>r.brands.has(g.key))
  if(matches.length<2||knownKeys.some(k=>k.includes(g.key)||(k.length>3&&g.key.includes(k))))continue
  const similar=closestTenantMix(g.sites.keys(),b=>{
   if(!pmzScores.has(b))pmzScores.set(b,similarity(a,b))
   return pmzScores.get(b)
  })
  const score=Math.round(70*matches.reduce((s,t)=>s+t[1],0)/total+30*similar[1])
  hits.push({g,matches,similar,score})
 }
 return hits.sort((a,b)=>b.score-a.score).slice(0,25)
}
function leasingDesk(){
 const a=focusMall(),rows=leads(a)
 return '<h2>Who is missing?</h2>'+mallPicker()+'<p>'+rows.length+' leads from comparable directories. Verify each name with '+tenantLink(a)+' before outreach. A missing listing does not prove absence or an available unit.</p><details><summary>How candidates qualify</summary><p>Start with brands listed at two or more PMZ malls and at least two of the 12 closest external tenant mixes. Similarity is common brands divided by all distinct brands in both directories. Up to 70 points for similarity-weighted external presence and 30 for the closest PMZ match. MallFinder URL labels are a Dec 2026 snapshot. Brand aliases, services and old listings can distort results.</p></details>'+rows.map(({g,matches,similar,score},i)=>'<details class="brand"><summary><span>'+cleanHTML(g.name)+'</span><i><i style="width:'+score+'%"></i></i><strong>'+score+'</strong></summary><p>'+matches.length+' of 12 external peers · '+g.sites.size+' tracked malls. Closest PMZ match '+assetButton(similar[0])+' ('+Math.round(similar[1]*100)+'% shared mix).</p>'+matches.map(([r,s])=>line(sourceLink(dirURL(r),r.name),Math.round(s*100)+'% shared')).join('')+'<button onclick="goBrands(\''+g.key+'\')">See PMZ footprint →</button></details>').join('')
}
function nearby(){
 const a=focusMall(),[,,lng,lat]=locations[a.id],mapped=rivals.filter(r=>r.geo)
 const rows=mapped.map(r=>[r,distanceTo(a,r)]).filter(x=>x[1]<=radius).sort((a,b)=>a[1]-b[1])
 const markers=rows.map(([r,d],i)=>{
  const [y,x]=r.geo
  const dx=(x-lng)*111*Math.cos(lat*Math.PI/180),dy=(lat-y)*111
  return '<g tabindex="0" role="button" aria-label="'+cleanHTML(r.name)+'" onclick="openRival('+rivals.indexOf(r)+')" onkeydown="if(event.key===\'Enter\')this.dispatchEvent(new MouseEvent(\'click\'))" transform="translate('+(180+dx*145/radius)+' '+(180+dy*145/radius)+')"><title>'+cleanHTML(r.name)+'</title><circle r="10" fill="#ff6139"/><text y="4">'+(i+1)+'</text></g>'
 }).join('')
 return '<h2>Competitive radius</h2>'+mallPicker()+'<div class="chips">'+[10,30,75,200].map(d=>'<button class="'+(radius===d?'chosen':'')+'" onclick="radius='+d+';launch(2)">'+d+' km</button>').join('')+'</div><div class="grid"><section><svg viewBox="0 0 360 360" style="display:block;width:100%;background:#17202a;text-anchor:middle;font:bold 11px monospace;cursor:pointer"><g fill="none" stroke="#56616a"><circle cx="180" cy="180" r="145"/><circle cx="180" cy="180" r="72.5"/><path d="M180 25v310M35 180h290"/></g><text x="180" y="18" fill="white">N ↑</text><text x="180" y="351" fill="white">'+radius+' km</text><circle cx="180" cy="180" r="6" fill="white"/>'+markers+'</svg>'+sourceLink('https://www.google.com/maps/@'+lat+','+lng+',15z/data=!3m1!1e3','Open satellite view')+' · '+sourceLink('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('transit near '+a.name+' '+a.city),'Transit nearby')+'</section><section><h2>'+rows.length+' mapped competitors</h2>'+rows.map(([r,d],i)=>line((i+1)+' '+linkRival(r)+'<small>'+sourceLink(r.url,'Location')+' · '+Math.round(comparable(a,r)*100)+'% shared mix</small>',d.toFixed(1)+' km')).join('')+'<p>White dot is the selected centre. Approximate straight-line distances. Coordinates available for '+mapped.length+' of '+rivals.length+' external centres. Missing locations excluded.</p>'+scorecard(a)+'</section></div>'
}
function bayDesk(){
 const sites=[
 ['Devonshire Mall','Demolition planned','No completion assumed.',reports['2026Q3']],
 ['Promenades St-Bruno','Partial temporary leasing','130,600 ft² in future leasing while food hall work takes priority.',reports['2026Q3']],
 ['Cataraqui Centre','Outside the program','Sale condition outstanding at Q3.',reports['2026Q3']],
 ['Upper Canada Mall','Separate acquisition','October closing postdates the original portfolio.',refs.d4],
 ['Southcentre · Calgary','Walmart announced','About 165,000 ft². Target opening 2028.',refs.d1],
 ['Oakville Place','Nations Experience open','December 2026 opening.',refs.d3],
 ['Masonville Place','GoodLife planned','Approximately 40,000 ft². Check approvals.',refs.gym]]
 return '<h2>Former Bay space</h2><p>Primaris · October 28, 2026 · ten-site plan before Upper Canada. Areas in thousands of ft².</p><section><b>728,000 ft²</b><p>Committed or conditional, up about 128,000 ft² from the rounded June figure. Scope and lease conditions may differ.</p>'+[['Committed or conditional',728,12.223],['Advanced discussions',154,2.92],['Future leasing',178.2,4.307]].map(([n,v,m])=>line(n+'<i class="intelBar" style="width:'+100*v/1060.2+'%"></i>',v+'k · $'+m+'M')).join('')+'<p>$19.45M targeted annual rent. $7.227M still depends on negotiations or future leasing. The roughly $23M cash NOI goal includes cost recoveries. Excludes 77,800 ft² common area and 92,000 ft² demolition from leasable space.</p>'+sourceLink(reports['2026Q2'],'June')+' · '+sourceLink(reports['2026Q3'],'Q3 MD&A pp. 26–27')+'</section><h2>Selected milestones</h2>'+sites.map(([n,t,s,u])=>line(sourceLink(u,n)+'<small>'+s+'</small>',t)).join('')
}
let oldDoc='2026Q1',newDoc='2026Q3'
function filingDesk(){
 const opts=Object.fromEntries(Object.keys(language).map(k=>[k,k]))
 const [u,n,d]=language[oldDoc],[v,m,e]=language[newDoc]
 const pagesFor=(url,row)=>row[1].map(i=>sourceLink(url+'#page='+i,'p'+i)).join(' · ')||'No match'
 return '<h2>Disclosure shifts</h2><div class="row"><select aria-label="Earlier filing" onchange="oldDoc=this.value;launch(4)">'+options(opts,oldDoc)+'</select><select aria-label="Later filing" onchange="newDoc=this.value;launch(4)">'+options(opts,newDoc)+'</select></div><p>Keyword hits per 10,000 words. '+fmt(n)+' vs '+fmt(m)+' extracted words. Compare like documents. Releases and annual reports differ substantially.</p>'+Object.keys(d).map(k=>{
  const x=d[k][0]*10000/n,y=e[k][0]*10000/m
  return '<details><summary>'+k+'　'+x.toFixed(1)+' → '+y.toFixed(1)+(x&&!y?' · check omission':'')+'</summary>'+line(oldDoc+' · '+d[k][0]+' hits',pagesFor(u,d[k]))+line(newDoc+' · '+e[k][0]+' hits',pagesFor(v,e[k]))+'</details>'
 }).join('')+'<p>First six matching pages per theme. Keyword changes can reflect formatting, boilerplate or terminology. Review the source before drawing conclusions.</p><button onclick="fromQ=quarters.indexOf(oldDoc);toQ=quarters.indexOf(newDoc);show(9)">Compare financial results →</button>'
}

const baselinePicks=['Southcentre Mall','Hillcrest Mall','CF Polo Park']
function catalysts(r){
 const f=signals[r.id],recent=(f?.[2]||[]).filter(x=>Date.now()-Date.parse(x[0])<90*864e5)
 const pings=feeds.Primaris[2].filter(x=>brandKey(x[2]).includes(brandKey(r.name.replace(/^CF /,''))))
 const watch={
 'Southcentre Mall':'Look for a broker mandate, an Oxford fund disposal notice, or a partner search ahead of Walmart’s opening. A construction update alone is weak evidence.',
 'Hillcrest Mall':'Check whether both owners are selling or only a passive interest is available. A right of first refusal could favour the existing partner.',
 'CF Polo Park':'Watch for a separate retail parcel and control rights. A joint venture for the surrounding land would be a different transaction.',
 'Scarborough Town Centre':'Watch both owners for a stake sale. A capital partner could be a more plausible buyer than a sole operator.'
 }
 return '<section><em>Next evidence to seek</em><p>'+(watch[r.name]||'Confirm the legal owner, refinancing window, appraisal and marketing mandate. Require a property-specific source before promoting this name.')+'</p>'+line('Recent headline matches · 90 days',f?.[1]?recent.length:'No coverage')+line('PMZ release title matches',pings.length)+pings.map(x=>sourceLink(x[0],x[2])).join(' ')+'<small>Title matching uses the latest issuer feed only. Verify the transaction type and seller before drawing conclusions.</small></section>'
}
function signalInbox(){
 const all=rivals.flatMap(r=>(signals[r.id]?.[2]||[]).map(row=>[r,...row]))
 const failed=Object.entries(signals).filter(([,s])=>s[0]!==s[1]).map(([id])=>rivals.find(r=>r.id===id)?.name)
 const newest=all.sort((a,b)=>b[2].localeCompare(a[2])||b[1].localeCompare(a[1]))
 const scan=Object.values(signals).map(s=>s[0]).sort().at(-1)
 return '<details><summary>Signal inbox · '+all.length+' items · '+scan+'</summary><p>Google News RSS · up to eight retained matches per monitored name. First seen tracks collection, not event date. '+(failed.length?'Failed requests · '+cleanHTML(failed.join(', ')):'No failed requests in this run.')+'</p>'+newest.map(([r,date,seen,type,title,url])=>'<div class="line"><div><small>'+type+' · published '+date+' · seen '+seen+'</small>'+sourceLink(url,title)+'<br>'+linkRival(r)+'</div></div>').join('')+'</details>'
}
function launchProperty(id){mallId=id;launch(1)}

