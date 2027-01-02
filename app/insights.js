// StatsCan CMA/CA population 2024–25 and median individual income 2022–23
const markets={"205": ["Halifax (CMA)", 536372, 544834, 44610, 47320], "320": ["Fredericton (CMA)", 123308, 125303, 44480, 46260], "408": ["Saguenay (CMA)", 169247, 170192, 45600, 46940], "421": ["Québec (CMA)", 894691, 903607, 50390, 51500], "462": ["Montréal (CMA)", 4572813, 4597837, 44480, 45640], "505": ["Ottawa - Gatineau (CMA)", 1661966, 1700014, 53550, 56040], "521": ["Kingston (CMA)", 192395, 193466, 46280, 48720], "522": ["Belleville - Quinte West (CMA)", 123720, 124978, 41040, 43140], "529": ["Peterborough (CMA)", 148630, 149938, 41800, 43910], "532": ["Oshawa (CMA)", 482076, 493441, 47150, 49390], "535": ["Toronto (CMA)", 7109866, 7108874, 40210, 41900], "537": ["Hamilton (CMA)", 862679, 871143, 45140, 47310], "541": ["Kitchener - Cambridge - Waterloo (CMA)", 699402, 701568, 44150, 45570], "550": ["Guelph (CMA)", 182615, 183134, 48910, 51190], "559": ["Windsor (CMA)", 484698, 488738, 39890, 41790], "580": ["Greater Sudbury (CMA)", 192688, 194278, 47400, 49900], "602": ["Winnipeg (CMA)", 940010, 951758, 41440, 43430], "810": ["Lethbridge (CMA)", 140181, 143143, 43290, 45370], "825": ["Calgary (CMA)", 1783661, 1836012, 46890, 48810], "835": ["Edmonton (CMA)", 1641668, 1692385, 47120, 48730], "915": ["Kelowna (CMA)", 251648, 254605, 44690, 47300], "932": ["Abbotsford - Mission (CMA)", 220638, 223828, 39740, 41850], "805": ["Medicine Hat (CA)", 82024, 82880, 41950, 44310], "860": ["Wood Buffalo (CA)", 82425, 83376, 76130, 76460]}
const regionFor={"pmz-conestoga-mall": 541, "pmz-devonshire-mall": 559, "pmz-dufferin-mall": 535, "pmz-halifax-shopping": 205, "pmz-highstreet-shopping": 932, "pmz-kildonan-place": 602, "pmz-lansdowne-place": 529, "pmz-les-galeries": 421, "pmz-lime-ridge": 537, "pmz-medicine-hat": 805, "pmz-new-sudbury": 580, "pmz-orchard-park": 915, "pmz-oshawa-centre": 532, "pmz-park-place": 810, "pmz-peter-pond": 860, "pmz-place-dorleans": 505, "pmz-place-du": 408, "pmz-promenades-st-bruno": 462, "pmz-quinte-mall": 522, "pmz-regent-mall": 320, "pmz-southgate-shopping": 835, "pmz-stone-road": 550, "pmz-sunridge-mall": 825, "pmz-upper-canada": 535, "pmz-halifax-annex": 205, "pmz-lime-office": 537, "pmz-mumford-professional": 205, "pmz-scotia-plaza": 805, "pmz-cataraqui": 521, "pmz-grant": 602}
const researchLinks=["https://retail-insider.com/retail-insider/2026/11/riocan-raises-2026-earnings-outlook-as-retail-occupancy-reaches-record-98-9/", "https://fcr.ca/wp-content/uploads/2026/11/2026-Q3-Press-Release-FINAL.pdf", "https://www.choicereit.ca/wp-content/uploads/2026/11/CHP-Q3-2026-Investor-Fact-Sheet_AODA.pdf", "https://smartcentres.com/2026/11/04/smartcentres-real-estate-investment-trust-releases-third-quarter-results-for-2026/", "https://assets.cadillacfairview.com/m/392d84a3c157fb88/original/CF_1P_FairviewPark_June24.pdf", "https://assets.cadillacfairview.com/m/27d878fafbecc70d/original/CF_1P_PoloPark_May25.pdf", "https://assets.cadillacfairview.com/m/6ac44f53b85b2063/original/CF_1P_MarketMall_Sept24.pdf"]

const sections=['Malls','Exposure','Thesis','Deals','Peers']
let insightTab=0,scoreBy='growth',focusBrand='sephora',dealIndex=0
function inspect(i){insightTab=i;show(13)}
function insights(){
 return '<h1>Research desk</h1><div class="chips">'+sections.map((s,i)=>'<button class="'+(i===insightTab?'chosen':'')+'" onclick="inspect('+i+')">'+s+'</button>').join('')+'</div>'+[scoreboard,exposure,thesis,deals,peers][insightTab]()
}
const sourceLink=(url,label)=>'<a class="sourceLink" target="_blank" rel="noopener" href="'+cleanHTML(url)+'">'+cleanHTML(label)+'</a>'
const pct=n=>Number.isFinite(n)?(n>0?'+':'')+n.toFixed(1)+'%':'—'
const pp=n=>Number.isFinite(n)?(n>0?'+':'')+n.toFixed(1)+' pp':'—'
const delta=(x,y)=>y&&Number.isFinite(x)?100*(x/y-1):null
const metricsBy={growth:'Sales / ft² growth',sales:'Sales / ft²',occ:'In-place occupancy',movement:'Occupancy change',value:'Value at share',population:'Population growth',income:'Income growth',land:'Low site coverage'}
function indicators(a){
 const [market,p0,p1,m0,m1]=markets[regionFor[a.id]]
 const occ=timeline[a.id]?.occupancy||[],march=occ.find(r=>r[0]==='2026-03-31'),sept=occ.find(r=>r[0]==='2026-09-30')
 const capRate=overrides[a.id]??rate
 return {market,p1,m1,population:delta(p1,p0),income:delta(m1,m0),sales:a.sales?.[1],growth:delta(a.sales?.[1],a.sales?.[3]),occ:a.occ,movement:march&&sept?sept[1]-march[1]:null,value:a.noi?contribution(a)*100/capRate:null,capRate,land:a.cover!=null?100-a.cover:null}
}
const renderMetric=(k,n)=>!Number.isFinite(n)?'—':k==='value'?moneyM(n):k==='sales'?price(n):k==='occ'?n+'%':k==='land'?(100-n)+'% covered':k==='movement'?pp(n):pct(n)
function scorecard(a){
 const d=indicators(a)
 return '<details><summary>Property signals · '+a.city+'</summary>'+line('Productivity change · Aug 2025–26',pct(d.growth))+line('Occupancy · Mar–Sep 2026',pp(d.movement))+line('At-share value · '+d.capRate+'% cap',renderMetric('value',d.value))+line('Site coverage',a.cover==null?'—':a.cover+'%')+'<p>'+d.market+'</p>'+line('July 2025 population',fmt(d.p1)+' · '+pct(d.population))+line('2023 median individual income',price(d.m1)+' · '+pct(d.income))+marketNotes()+'<button onclick="inspect(0)">Rank malls →</button></details>'
}
function marketNotes(){
 return '<small>Regional context only. '+sourceLink('https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710014801','Population')+' uses 2021 boundaries. '+sourceLink('https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1110000801','Tax filer and dependent income')+' uses earlier boundaries. Annual changes, nominal dollars.</small>'
}
function ranked(k){
 return shopAssets.map(a=>[a,indicators(a)[k]]).filter(r=>Number.isFinite(r[1])).sort((a,b)=>b[1]-a[1])
}
function scoreboard(){
 const rows=ranked(scoreBy),max=Math.max(...rows.map(r=>Math.abs(r[1])),.01)
 return '<h2>Where performance diverges</h2><select aria-label="Rank malls by" onchange="scoreBy=this.value;inspect(0)">'+options(metricsBy,scoreBy)+'</select><p>'+rows.length+' of '+shopAssets.length+' tracked malls with comparable inputs. Tap a mall for its underlying figures.</p><details><summary>Basis and missing data</summary><p>Sales productivity compares trailing years to August 2026 and 2025. Occupancy change compares March with September 2026. Upper Canada uses its separate acquisition snapshot. Value uses gross annual NOI × interest ÷ the NAV desk cap rate, including modeled St-Bruno NOI. Site coverage ranks lowest first. Zoning, buildable area and required capital remain unverified.</p>'+marketNotes()+'<p>Excluded · '+(shopAssets.filter(a=>!rows.some(r=>r[0]===a)).map(a=>a.name).join(', ')||'None')+'</p></details>'+rows.map(([a,n],i)=>'<button class="line" onclick="openAsset(\''+a.id+'\')"><div><small>'+(i+1)+'　'+a.city+'</small>'+a.name+'<i class="intelBar" style="background:'+(n<0?'#ee522e':'#202833')+';width:'+100*Math.abs(n)/max+'%"></i></div><span>'+renderMetric(scoreBy,n)+'</span></button>').join('')
}
const census=countBrands(shopAssets)
const tenantSets=new Map(shopAssets.map(a=>[a,new Set()]))
for(const group of census)for(const a of group.sites.keys())tenantSets.get(a).add(group.key)
function similarity(a,b){
 const x=tenantSets.get(a),y=tenantSets.get(b)
 let both=0
 for(const key of x)if(y.has(key))both++
 return both/(x.size+y.size-both)
}
function closestTenantMix(candidates,score){
 let closest
 for(const candidate of candidates){
  const value=score(candidate)
  if(!closest||value>closest[1])closest=[candidate,value]
 }
 return closest
}
function exposure(){
 const g=census.find(r=>r.key===focusBrand)||census[0],hits=[...g.sites.keys()]
 const gaps=shopAssets.filter(a=>!g.sites.has(a)).map(a=>{
  const closest=closestTenantMix(hits,b=>similarity(a,b))
  return [a,...closest]
 }).sort((a,b)=>b[2]-a[2])
 const weakest=hits.slice().sort((a,b)=>a.occ-b.occ)
 const alerts=changes.filter(([,k,t,v])=>t!=='Baseline'&&shopAssets.some(a=>mallKey(a)===k)&&brandKey(JSON.parse(v)[2]).endsWith(g.key))
 return '<h2>Tenant stress test</h2><select aria-label="Brand exposure" onchange="focusBrand=this.value;inspect(1)">'+census.map(r=>'<option value="'+r.key+'" '+(r===g?'selected':'')+'>'+cleanHTML(r.name)+' · '+r.sites.size+'</option>').join('')+'</select><p>'+hits.length+' of 26 malls · '+hits.filter(a=>a.occ<90).length+' below 90% occupancy. One hypothetical vacancy per matched mall.</p><div class="grid"><section><h2>Lost NOI</h2><details class="editModel"><summary>Adjust vacancy assumptions</summary>'+controls('stress',stress,[['Annual NOI per site ($000)',0,1000,5],['Vacancy in months',0,24,1]],'lossView')+'</details><div id="lossView">'+lossView()+'</div><small>Assumes simultaneous closures and each mall’s ownership share. Rent, lease expiry, recovery and re-leasing costs unknown. This is a sensitivity, not a default forecast.</small></section><section><h2>Lowest occupancy</h2><small>Matched malls</small>'+weakest.slice(0,5).map(a=>line(assetButton(a),a.occ+'%')).join('')+'<button onclick="goBrands(focusBrand)">Inspect all listings →</button></section></div>'+caseScreen(g)+'<section><h2>Possible leasing gaps</h2><p>Unmatched malls ranked by shared brand names with their closest matched mall. Similarity equals common names divided by unique names across both lists.</p>'+gaps.map(([a,b,s])=>line(assetButton(a)+'<small>Similar to '+b.name+'</small>',Math.round(s*100)+'%')).join('')+'</section><details><summary>Directory changes · '+alerts.length+' possible matches</summary><p>Last 150 feed events only. Name suffix matches need verification. A page change alone cannot confirm a store opening or closure.</p>'+alerts.map(([d,k,t,v])=>line(d+' · '+cleanHTML(k),t+' · '+cleanHTML(JSON.parse(v)[2]))).join('')+'</details>'
}
const stress=[100,12],pricing=[savedCompanyClose.price,25,50,25,9,11,13,9],purchase=[25,7,60,5,savedCompanyClose.price,0]
function controls(id,state,fields,fn){
 return fields.map(([title,min,max,step],i)=>'<label class="line">'+title+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[i]+'" oninput="if(!this.value||!this.validity.valid||Array.from(this.closest(\'section\').querySelectorAll(\'input\')).some(e=>!e.value||!e.validity.valid)){document.getElementById(\''+fn+'\').textContent=\'Check the highlighted inputs and their permitted ranges.\';return} '+id+'['+i+']=+this.value;document.getElementById(\''+fn+'\').innerHTML='+fn+'()"></label>').join('')
}
function lossView(){
 const g=census.find(r=>r.key===focusBrand)||census[0]
 const loss=[...g.sites.keys()].reduce((v,a)=>v+a.share/100,0)*stress[0]*stress[1]/12000
 return line('Cumulative NOI lost',moneyM(loss))+line('Per proxy unit',dollars(loss/base.units))
}

function scenarioValues(p){
 const total=p[1]+p[2]+p[3]
 if(!total)return []
 return Object.entries(cases).map(([name,inputs],i)=>{
  const ffo=projection(inputs)[4].ffo,exit=ffo*p[i+4],present=exit/(1+p[7]/100)**5+[1,2,3,4,5].reduce((v,y)=>v+.93/(1+p[7]/100)**y,0)
  return {name,ffo,exit,present,weight:p[i+1]/total,annual:100*(((exit+4.65)/p[0])**.2-1)}
 })
}
function thesisView(){
 const rows=scenarioValues(pricing)
 if(!rows.length)return 'Set at least one positive scenario weight.'
 const weighted=k=>rows.reduce((s,r)=>s+r[k]*r.weight,0)
 const pv=weighted('present'),wealth=weighted('exit')+4.65
 return '<em>Weighted present value</em><b>'+dollars(pv)+'</b>'+line('Versus entry price',diff(pv,pricing[0]))+line('Five-year total return',diff(wealth,pricing[0]))+line('Annualized ending wealth',pct(100*((wealth/pricing[0])**.2-1)))+
 '<p>'+(pv>=pricing[0]?'The weighted cash flows clear the selected return hurdle.':'The selected entry price exceeds discounted scenario value.')+' '+(rows[0].present<pricing[0]?'Bear value is below entry.':'Bear value also clears entry.')+'</p>'+
 rows.map(r=>'<details><summary>'+r.name+' · '+(100*r.weight).toFixed(1)+'% weight · '+dollars(r.present)+'</summary>'+line('2031 FFO proxy',dollars(r.ffo))+line('Exit price',dollars(r.exit))+line('Annualized wealth return',pct(r.annual))+'</details>').join('')
}
function thesis(){
 return '<h2>What does the price require?</h2><div class="grid"><section id="thesisView">'+thesisView()+'</section><section><details class="editModel"><summary>Adjust model inputs</summary>'+controls('pricing',pricing,[['Entry price ($)',.01,500,.01],...Object.keys(cases).map(n=>[n+' weight',0,100,1]),...Object.keys(cases).map(n=>[n+' exit P/FFO',1,40,.1]),['Required return (%)',0,50,.1]],'thesisView')+'</details></section></div><p>Default entry uses the same saved or entered price as Company; independently editable. Five years from the start of 2027. Fixed Forecast presets × exit multiples, plus $0.93 distributions at each year end. Value discounts each payment separately. Return holds payouts as cash. Weights are illustrative and normalized. Forecast slider edits are separate.</p><button onclick="show(10)">Forecast assumptions →</button><section><h2>What could change the conclusion?</h2>'+valuationContext()+''+line('Earnings test','2027 FFO below $1.93 breaks the guidance floor')+line('Leasing test','Committed occupancy is '+pp(series[3437][7]-series[3436][7])+' above in-place. Check conversions next quarter.')+line('Interest-rate test','A 1 pp increase on $346.756M of 2027 maturities costs about $3.47M annually before offsets.')+sourceLink(sources[2][0],'Guidance')+' · '+sourceLink(sources[0][0],'Maturity schedule')+'</section>'
}
const targets=[
 ['CF Fairview Park','Kitchener',645877,739,'May 2024','pmz-conestoga-mall'],
 ['CF Polo Park','Winnipeg',1094230,1149,'May 2025','pmz-kildonan-place'],
 ['CF Market Mall','Calgary',919430,1048,'Sep 2024','pmz-sunridge-mall']
]
const dealBaseFfo=1.96
function dealMath(index,p,area=targets[index][2]){
 const [rent,cap,debt,cost,issue,premium]=p
 const noi=area*rent/1e6,value=noi*100/cap,price=value*(1+premium/100)
 const loan=price*debt/100,units=(price-loan)/issue
 const ffo=(dealBaseFfo*base.units+noi-loan*cost/100)/(base.units+units)
 return {noi,value,price,loan,units,ffo,nav:(base.net+value-loan)/(base.units+units),ltv:(2165+loan)/(base.properties+value)*100}
}
function dealView(area,terms=purchase){
 const d=dealMath(dealIndex,terms,area)
 return '<em>Illustrative price</em><b>'+moneyM(d.price)+'</b>'+line('Annual NOI',moneyM(d.noi))+line('Implied asset value',moneyM(d.value))+line('New debt',moneyM(d.loan))+line('New units',d.units.toFixed(2)+'M')+line('FFO / unit',dollars(d.ffo)+' · '+diff(d.ffo,dealBaseFfo))+line('NAV / unit',dollars(d.nav)+' · '+diff(d.nav,base.net/base.units))+line('Debt / investment property', (2165/base.properties*100).toFixed(1)+'% → '+d.ltv.toFixed(1)+'%')+'<p>'+(d.ffo>dealBaseFfo?'Accretive':'Flat or dilutive')+' to annual FFO under these assumptions.</p>'
}
function deals(){
 const [name,city,area,sales,date,id]=targets[dealIndex],a=assets.find(a=>a.id===id)
 return '<h2>Acquisition screen</h2><button class="jump" onclick="launch(0)">Compare Primaris acquisition criteria →</button><div class="chips">'+targets.map(([n],i)=>'<button class="'+(i===dealIndex?'chosen':'')+'" onclick="dealIndex='+i+';inspect(3)">'+n+'</button>').join('')+'</div><p>'+city+' · '+fmt(area)+' ft² · '+price(sales)+' sales / ft² · '+sourceLink(researchLinks[4+dealIndex],'Cadillac Fairview · '+date)+'</p><p>Market overlap with '+assetButton(a)+' · '+price(a.sales[1])+' / ft² in Aug 2026. Different measurement dates and definitions. Historical examples only. Current ownership, encumbrances and willingness to sell are unverified.</p><div class="grid"><section><details class="editModel"><summary>Adjust deal assumptions</summary>'+controls('purchase',purchase,[['NOI / ft² ($)',1,150,.5],['Valuation cap (%)',2,15,.1],['Debt funding (%)',0,100,1],['Borrowing rate (%)',0,20,.1],['Unit issue price ($)',1,100,.01],['Bid premium (%)',-50,50,1]],'dealView')+'</details></section><section id="dealView">'+dealView()+'</section></div><details><summary>Deal mechanics and limits</summary><p>Buy 100%. Area × assumed NOI per foot ÷ cap rate gives value. Bid premium affects financing. Issue units for remaining consideration. Add NOI less interest to 2027 midpoint FFO on 150.285M units. NAV adds fair value less new debt to September net assets. Leverage is gross principal over investment property, separate from covenant ratios. Excludes transaction costs, development, taxes and synergies.</p>'+sourceLink(sources[0][0],'PMZ base figures')+'</details>'
}
// One reporting quarter. Each peer observation carries its own definition.
const peerRows=[
 ['Primaris',series[3437][7],delta(series[3450][7],series[3450][3]),'Committed · total portfolio','Diluted FFO',sources[0][0]],
 ['RioCan',98.9,5.1,'Committed · retail only','Core FFO',researchLinks[0]],
 ['First Capital',96.9,9.2,'Total portfolio','Operating FFO',researchLinks[1]],
 ['Choice Properties',97.8,2.2,'Total portfolio','Diluted FFO',researchLinks[2]],
 ['SmartCentres',98.2,delta(.54,.59),'In-place and committed · total portfolio','FFO growth from rounded per-unit figures',researchLinks[3]]
]
const usMallPeers=[
 ['Simon Property Group','https://investors.simon.com/financials/quarterly-results'],
 ['Macerich','https://investing.macerich.com/financial-information/quarterly-results']
]
let peerChartMetric='occupancy',peerFocus=0
function signedBar(value,extent,diverging=true){
 const width=(diverging?50:100)*Math.abs(value)/extent
 const start=diverging?(value<0?50-width:50):0
 return `<span class="metricTrack ${diverging?'signedTrack':''}" aria-hidden="true"><i class="${value<0?'negative':''}" style="left:${start}%;width:${width}%"></i></span>`
}
function peerChart(){
 const occupancy=peerChartMetric==='occupancy'
 const index=occupancy?1:2
 const extent=occupancy?100:Math.max(...peerRows.map(row=>Math.abs(row[index])),1)
 const valueText=value=>occupancy?value.toFixed(1)+'%':pct(value)
 return `<div class="metricBars" role="group" aria-label="${occupancy?'Reported occupancy by REIT':'Annual FFO per unit growth by REIT'}">
 ${peerRows.map((row,i)=>`<button type="button" class="metricBar ${i===0?'referenceBar':''}"
 aria-pressed="${i===peerFocus}" onclick="pickPeer(${i},this)">
 <span>${row[0]}</span>${signedBar(row[index],extent,!occupancy)}<strong>${valueText(row[index])}</strong></button>`).join('')}
 </div>`
}
function peerChartDetail(){
 const [name,occupancy,growth,occBasis,ffoBasis,url]=peerRows[peerFocus]
 const occupied=peerChartMetric==='occupancy'
 const value=occupied?occupancy.toFixed(1)+'%':pct(growth)
 const basis=occupied?occBasis:ffoBasis
 const gap=occupied?occupancy-peerRows[0][1]:growth-peerRows[0][2]
 return `<div class="row"><h3>${name} · ${value}</h3>${sourceLink(url,'Source')}</div>
 <p>${basis}${peerFocus?' · '+pp(gap)+' vs. the published Primaris figure':''}</p>`
}
function changePeerMetric(metric){
 peerChartMetric=metric
 $('peerBars').innerHTML=peerChart()
 $('peerReadout').innerHTML=peerChartDetail()
}
function pickPeer(index,button){
 peerFocus=index
 $('peerBars').querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false')
 button.setAttribute('aria-pressed','true')
 $('peerReadout').innerHTML=peerChartDetail()
}
function peerSnapshot(){
 const [pmz,...others]=peerRows
 const lo=Math.min(...others.map(row=>row[1])),hi=Math.max(...others.map(row=>row[1]))
 const comparison=pmz[1]<lo?'below all four':pmz[1]>hi?'above all four':'within the range of the four'
 const rio=peerRows[1],choice=peerRows[3]
 const growthGap=pp(pmz[2]-choice[2])
 return `<p>Primaris reported ${pmz[1]}% committed occupancy, ${comparison} Canadian reference figures.
 RioCan’s retail-only committed occupancy gives a retail comparison (${pp(pmz[1]-rio[1])} for PMZ).
 Grocery-anchored, mixed and enclosed-mall portfolios have different vacancy profiles.</p>
 <p>Primaris grew diluted FFO per unit ${pct(pmz[2])} year over year. The growth gap to Choice’s reported diluted FFO per unit was ${growthGap}. Check FFO adjustments, financing and new units before attributing the gap to property operations.</p>
 <label>Metric <select aria-label="REIT comparison metric" onchange="changePeerMetric(this.value)">
 ${options({occupancy:'Reported occupancy',growth:'FFO per unit growth'},peerChartMetric)}</select></label>
 <div id="peerBars">${peerChart()}</div><div id="peerReadout" class="drillReadout" aria-live="polite">${peerChartDetail()}</div>
 <details><summary>All peer figures and reporting definitions</summary>
 <div class="comparisonScroll" role="region" aria-label="Canadian REIT metrics" tabindex="0"><table class="comparisonTable">
 <thead><tr><th scope="col">REIT and source</th><th scope="col">Occupancy</th><th scope="col">FFO per unit growth</th></tr></thead>
 <tbody>${peerRows.map(([name,occ,growth,occBasis,ffoBasis,url])=>`<tr><th scope="row">${sourceLink(url,name)}</th><td>${occ}%<small>${occBasis}</small></td><td>${pct(growth)}<small>${ffoBasis}</small></td></tr>`).join('')}</tbody></table></div></details>`
}
function pmzPeerTrend(){
 const keys=[3437,3450,3455,3451]
 const comparablePeriods=['2024Q3','2025Q3','2026Q3']
 const observed=(key,quarter)=>{
  const i=quarters.indexOf(quarter)
  return i<0?'—':display(key,early[key].concat(series[key])[i])
 }
 return `<h3>Primaris · three September quarters</h3><div class="comparisonScroll" role="region" aria-label="Primaris historical metrics" tabindex="0">
 <table class="comparisonTable"><thead><tr><th scope="col">Metric</th>${comparablePeriods.map(q=>'<th scope="col">'+q.slice(0,4)+'</th>').join('')}</tr></thead>
 <tbody>${keys.map(key=>`<tr><th scope="row">${metrics[key][0]}</th>${comparablePeriods.map(q=>'<td>'+observed(key,q)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 <p>Figures are as reported. Portfolio purchases, sales and new units can affect the trend. ${sourceLink(sources[0][0],'Primaris MD&A · operating and financing history')}</p>`
}
function peers(){
 const pmzSource=sourceLink(sources[0][0],'Primaris Q3 MD&A')
 const priceToFfo=series[3460][7]/((1.83+1.88)/2)
 return `<section id="peerScorecard"><h2>Primaris vs. other REITs</h2><small>Canadian retail references · Q3 2026</small>
 ${peerSnapshot()}
 <details><summary>Three-year trends and financing capacity</summary>${pmzPeerTrend()}
 <h3>Underwriting reference · September 2026</h3>
 ${line('PMZ liquidity / next calendar year maturities','$873.2M / $346.8M')}
 ${line('PMZ renewal rent spread','+12.7%')}
 ${line('PMZ same-property cash NOI growth','+3.1%')}
 <p>Liquidity includes available borrowing capacity and can change. Compare peer liquidity, debt schedules, renewal spreads, sales per ft² and same-property NOI only after checking periods, portfolio scope and covenant definitions. No aligned peer series is in this review. ${pmzSource}</p></details>
 <details><summary>Valuation and distribution coverage</summary>
 ${line('PMZ price / FY2026 FFO guidance midpoint',priceToFfo.toFixed(1)+'×')}
 ${line('September 30, 2026 close',dollars(series[3460][7])+' CAD')}
 ${line('PMZ reported Q3 FFO payout',display(3451,series[3451][7]))}
 <p>Quarter-end price uses full-year 2026 guidance of $1.83–$1.88. The payout ratio is quarterly. Peer multiples require aligned closing prices and guidance on the same date. Enterprise value and comparable cash NOI are needed before comparing implied cap rates. ${pmzSource}</p></details>
 <details><summary>U.S. mall operating benchmarks</summary>
 <p>Use these issuers for enclosed-mall operating comparisons. Match sales reporting cutoffs, tenant size exclusions and occupancy scope. Keep U.S. dollars and reporting definitions separate from Canadian valuation comparisons.</p>
 ${usMallPeers.map(([name,url])=>line(sourceLink(url,name),'Aligned figures pending review')).join('')}</details></section>`
}
function valuationContext(){
 const seriesNAV=early[3459].concat(series[3459]),history=early[3460].concat(series[3460]).map((v,i)=>delta(v,seriesNAV[i]))
 const latest=history.at(-1),median=history.slice().sort((a,b)=>a-b)[9]
 return '<details><summary>Price vs NAV · '+pct(latest)+' at Q3 close</summary>'+line('19-quarter median',pct(median))+line('Quarters with a richer premium',history.filter(n=>n>latest).length)+'<p>Quarter-end close divided by reported NAV less one. Historical premiums reflect changing portfolios and rates.</p><button onclick="show(9)">Inspect periods →</button></details>'
}
function caseScreen(g){
 const hits=g.key.length>=5?feeds.CCAA[2].filter(r=>brandKey(r[2]).includes(g.key)):[]
 return '<details><summary>Restructuring records · '+(g.key.length<5?'manual review':hits.length+' name matches')+'</summary><p>Canadian CCAA titles through '+cleanHTML(feeds.CCAA[1]||'unknown')+'. A trading name may differ from the legal entity. Neither a match nor its absence establishes credit quality.</p>'+hits.map(r=>line(cleanHTML(r[1]),cleanHTML(r[2]))).join('')+'<button onclick="watch(\'CCAA\')">Search legal entities →</button></details>'
}
function dailyContext(){
 const cutoff=new Date(Date.now()-86400000).toISOString().slice(0,10)
 const daily=changes.filter(r=>r[2]!=='Baseline'&&r[0]>=cutoff)
 const pending=Object.values(feeds).filter(f=>!f[1]||f[1]!==f[0]||Date.now()-Date.parse(f[1])>3*864e5).length
 return '<details><summary>Since '+cutoff+' · '+daily.length+' recorded changes</summary><p>'+pending+' feeds stale or unavailable. Only the latest 150 logged events are visible. Check sources before drawing conclusions.</p>'+daily.map(([d,k,t,r])=>line(cleanHTML(k)+' · '+d,cleanHTML(t)+' · '+cleanHTML(JSON.parse(r)[2]))).join('')+'<button onclick="show(11)">Check coverage →</button></details>'
}
