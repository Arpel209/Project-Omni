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
const sourceLink=(url,label)=>'<a target="_blank" rel="noopener" href="'+cleanHTML(url)+'">'+cleanHTML(label)+' ↗</a>'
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
const tenantSets=new Map(shopAssets.map(a=>[a,new Set(census.filter(g=>g.sites.has(a)).map(g=>g.key))]))
function similarity(a,b){
 const x=tenantSets.get(a),y=tenantSets.get(b)
 let both=0
 for(const key of x)if(y.has(key))both++
 return both/(x.size+y.size-both)
}
function exposure(){
 const g=census.find(r=>r.key===focusBrand)||census[0],hits=[...g.sites.keys()]
 const gaps=shopAssets.filter(a=>!g.sites.has(a)).map(a=>{
  const closest=hits.map(b=>[b,similarity(a,b)]).sort((x,y)=>y[1]-x[1])[0]
  return [a,...closest]
 }).sort((a,b)=>b[2]-a[2])
 const weakest=hits.slice().sort((a,b)=>a.occ-b.occ)
 const alerts=changes.filter(([,k,t,v])=>t!=='Baseline'&&shopAssets.some(a=>mallKey(a)===k)&&brandKey(JSON.parse(v)[2]).endsWith(g.key))
 return '<h2>Tenant stress test</h2><select aria-label="Brand exposure" onchange="focusBrand=this.value;inspect(1)">'+census.map(r=>'<option value="'+r.key+'" '+(r===g?'selected':'')+'>'+cleanHTML(r.name)+' · '+r.sites.size+'</option>').join('')+'</select><p>'+hits.length+' of 26 malls · '+hits.filter(a=>a.occ<90).length+' below 90% occupancy. One hypothetical vacancy per matched mall.</p><div class="grid"><section><h2>Lost NOI</h2>'+controls('stress',stress,[['Annual NOI per site ($000)',0,1000,5],['Vacancy in months',0,24,1]],'lossView')+'<div id="lossView">'+lossView()+'</div><small>Assumes simultaneous closures and each mall’s ownership share. Rent, lease expiry, recovery and re-leasing costs unknown. This is a sensitivity, not a default forecast.</small></section><section><h2>Lowest occupancy</h2><small>Matched malls</small>'+weakest.slice(0,5).map(a=>line(assetButton(a),a.occ+'%')).join('')+'<button onclick="goBrands(focusBrand)">Inspect all listings →</button></section></div>'+caseScreen(g)+'<section><h2>Possible leasing gaps</h2><p>Unmatched malls ranked by shared brand names with their closest matched mall. Similarity equals common names divided by unique names across both lists.</p>'+gaps.map(([a,b,s])=>line(assetButton(a)+'<small>Similar to '+b.name+'</small>',Math.round(s*100)+'%')).join('')+'</section><details><summary>Directory changes · '+alerts.length+' possible matches</summary><p>Last 150 feed events only. Name suffix matches need verification. A page change alone cannot confirm a store opening or closure.</p>'+alerts.map(([d,k,t,v])=>line(d+' · '+cleanHTML(k),t+' · '+cleanHTML(JSON.parse(v)[2]))).join('')+'</details>'
}
const stress=[100,12],pricing=[22.2,25,50,25,9,11,13,9],purchase=[25,7,60,5,22.2,0]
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
 return '<h2>What does the price require?</h2><div class="grid"><section id="thesisView">'+thesisView()+'</section><section><h2>Model inputs</h2>'+controls('pricing',pricing,[['Entry price ($)',.01,500,.01],...Object.keys(cases).map(n=>[n+' weight',0,100,1]),...Object.keys(cases).map(n=>[n+' exit P/FFO',1,40,.1]),['Required return (%)',0,50,.1]],'thesisView')+'</section></div><p>Starts at the September close. Five years from the start of 2027. Fixed Forecast presets × exit multiples, plus $0.93 distributions at each year end. Value discounts each payment separately. Return holds payouts as cash. Weights are illustrative and normalized. Forecast slider edits are separate.</p><button onclick="show(10)">Forecast assumptions →</button><section><h2>What could change the conclusion?</h2>'+valuationContext()+''+line('Earnings test','2027 FFO below $1.93 breaks the guidance floor')+line('Leasing test','Committed occupancy is '+pp(series[3437][7]-series[3436][7])+' above in-place. Check conversions next quarter.')+line('Interest-rate test','A 1 pp increase on $346.756M of 2027 maturities costs about $3.47M annually before offsets.')+sourceLink(sources[2][0],'Guidance')+' · '+sourceLink(sources[0][0],'Maturity schedule')+'</section>'
}
const targets=[
 ['CF Fairview Park','Kitchener',645877,739,'May 2024','pmz-conestoga-mall'],
 ['CF Polo Park','Winnipeg',1094230,1149,'May 2025','pmz-kildonan-place'],
 ['CF Market Mall','Calgary',919430,1048,'Sep 2024','pmz-sunridge-mall']
]
function dealMath(index,p,area=targets[index][2]){
 const [rent,cap,debt,cost,issue,premium]=p
 const noi=area*rent/1e6,value=noi*100/cap,price=value*(1+premium/100)
 const loan=price*debt/100,units=(price-loan)/issue
 const ffo=(1.96*base.units+noi-loan*cost/100)/(base.units+units)
 return {noi,value,price,loan,units,ffo,nav:(base.net+value-loan)/(base.units+units),ltv:(2165+loan)/(base.properties+value)*100}
}
function dealView(area){
 const d=dealMath(dealIndex,purchase,area)
 return '<em>Illustrative price</em><b>'+moneyM(d.price)+'</b>'+line('Annual NOI',moneyM(d.noi))+line('Implied asset value',moneyM(d.value))+line('New debt',moneyM(d.loan))+line('New units',d.units.toFixed(2)+'M')+line('FFO / unit',dollars(d.ffo)+' · '+diff(d.ffo,1.96))+line('NAV / unit',dollars(d.nav)+' · '+diff(d.nav,base.net/base.units))+line('Debt / investment property', (2165/base.properties*100).toFixed(1)+'% → '+d.ltv.toFixed(1)+'%')+'<p>'+(d.ffo>1.96?'Accretive':'Flat or dilutive')+' to annual FFO under these assumptions.</p>'
}
function deals(){
 const [name,city,area,sales,date,id]=targets[dealIndex],a=assets.find(a=>a.id===id)
 return '<h2>Acquisition screen</h2><div class="chips">'+targets.map(([n],i)=>'<button class="'+(i===dealIndex?'chosen':'')+'" onclick="dealIndex='+i+';inspect(3)">'+n+'</button>').join('')+'</div><p>'+city+' · '+fmt(area)+' ft² · '+price(sales)+' sales / ft² · '+sourceLink(researchLinks[4+dealIndex],'Cadillac Fairview · '+date)+'</p><p>Market overlap with '+assetButton(a)+' · '+price(a.sales[1])+' / ft² in Aug 2026. Different measurement dates and definitions. Historical examples only. Current ownership, encumbrances and willingness to sell are unverified.</p><div class="grid"><section>'+controls('purchase',purchase,[['NOI / ft² ($)',1,150,.5],['Valuation cap (%)',2,15,.1],['Debt funding (%)',0,100,1],['Borrowing rate (%)',0,20,.1],['Unit issue price ($)',1,100,.01],['Bid premium (%)',-50,50,1]],'dealView')+'</section><section id="dealView">'+dealView()+'</section></div><details><summary>Deal mechanics and limits</summary><p>Buy 100%. Area × assumed NOI per foot ÷ cap rate gives value. Bid premium affects financing. Issue units for remaining consideration. Add NOI less interest to 2027 midpoint FFO on 150.285M units. NAV adds fair value less new debt to September net assets. Leverage is gross principal over investment property, separate from covenant ratios. Excludes transaction costs, development, taxes and synergies.</p>'+sourceLink(sources[0][0],'PMZ base figures')+'</details>'
}
const peerRows=[
 ['Primaris',series[3437][7],delta(series[3450][7],series[3450][3]),'Committed · diluted FFO',sources[0][0]],
 ['RioCan',98.9,5.1,'Retail committed · core FFO',researchLinks[0]],
 ['First Capital',96.9,9.2,'Total portfolio · operating FFO',researchLinks[1]],
 ['Choice Properties',97.8,2.2,'Total portfolio · diluted FFO',researchLinks[2]],
 ['SmartCentres',98.2,delta(.54,.59),'In-place and committed · FFO from rounded units',researchLinks[3]]
]
let peerMetric=1
function peers(){
 const k=peerMetric,sorted=peerRows.slice().sort((a,b)=>b[k]-a[k]),others=sorted.filter(r=>r!==peerRows[0]),mid=(others[1][k]+others[2][k])/2
 return '<h2>Q3 2026 peer comparison</h2><div class="chips">'+['Occupancy','FFO / unit growth'].map((s,i)=>'<button class="'+(k===i+1?'chosen':'')+'" onclick="peerMetric='+(i+1)+';inspect(4)">'+s+'</button>').join('')+'</div><b>'+pp(peerRows[0][k]-mid)+'</b><p>Primaris versus the four-peer median of '+mid.toFixed(1)+'%. '+(k===1?'Retail-only and mixed portfolios have different vacancy profiles.':'Year over year. Core, operating and reported FFO have different adjustments.')+'</p>'+sorted.map(r=>line(sourceLink(r[4],r[0])+'<small>'+r[3]+'</small><i class="intelBar" style="width:'+Math.abs(r[k])*(k===1?1:10)+'%;background:'+(r===peerRows[0]?'#ff532b':'#202833')+'"></i>',k===1?r[k]+'%':pct(r[k]))).join('')+'<small>Bars show magnitude. Use signed values for direction. Peer figures are reviewed snapshots. No inference about relative valuation without aligned prices and earnings.</small>'
}
function briefing(){
 const rows=ranked('growth'),leaders=rows[0],lag=rows.at(-1),latest=feeds.Primaris[2][0]
 
 return '<section class="brief"><div class="row"><h2>Research desk</h2><button onclick="inspect(2)">Model returns →</button></div><button class="line" onclick="watch(\'Primaris\')"><div><small>Latest captured release · '+cleanHTML(latest?.[1]||'unavailable')+'</small>'+cleanHTML(latest?.[2]||'Check source health')+'</div>↗</button>'+dailyContext()+'<button class="line" onclick="scoreBy=\'growth\';inspect(0)"><div><small>Sales / ft² · year to Aug 2026</small>'+leaders[0].name+' '+pct(leaders[1])+'　/　'+lag[0].name+' '+pct(lag[1])+'</div>→</button><div class="chips">'+sections.map((s,i)=>'<button onclick="inspect('+i+')">'+s+'</button>').join('')+'</div></section>'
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
