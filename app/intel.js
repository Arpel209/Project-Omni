// December 2026 public profiles. M management, L leasing, T trustees.
// Property references reflect the issuer's descriptions, including overlaps.
const teams={M:'management_team',L:'leasing_team',T:'trustees'}
const people=[
['Alex Avery','MT','CEO • Trustee','Worked on the Primaris spin-off at H&R, where he served as trustee from 2017 to 2021 and led asset management and strategic initiatives. His background spans more than two decades in real estate capital markets.'],
['Julian Schonfeldt','M','Chief Investment Officer','Served as CAPREIT’s CIO from 2022 to 2026, with over $6 billion in transactions. Previously spent more than 11 years at RBC Capital Markets.'],
['Patrick Sullivan','M','President & COO','Worked at Oxford from 2003 on assets managed for Primaris. Has over 30 years in real estate, including 25 in enclosed shopping centres.'],
['Rags Davloor','M','Chief Financial Officer','His 35-plus years in real estate include finance, operations, development and mergers and acquisitions.'],
['Mordecai Bobrowsky','M','SVP, General Counsel & Corporate Strategy','Joined in 2013 after practising real estate law at Minden Gross, with experience in leasing and acquisitions.'],
['Leslie Buist','M','SVP, Finance','Worked in Primaris finance from 2010 to 2013 before joining Choice Properties. Holds a Waterloo Master of Accounting and a CPA designation.'],
['Graham Procter','M','SVP, Asset Management','Joined in 2017 from Brookfield, where he was VP of Operations. His background covers property accounting and lease administration.'],
['Leigh Murray','ML','Head of National Leasing','An Ontario broker with national leasing, design and construction experience. The management bio names Devonshire and Dufferin. Other leasing profiles also name both malls.','devonshire-mall dufferin-mall'],
['Lauren Robbers','ML','VP, Leasing','Previously at JLL. Her eastern portfolio includes direct leasing responsibilities at Quinte and Conestoga. Regional descriptions overlap with Craig McLellan’s.','quinte-mall conestoga-mall'],
['Wilson Chung','M','VP, Appraisal & Investments','Joined in 2010. His work covers valuations, investment analysis and due diligence on property purchases and sales.'],
['Craig McLellan','ML','VP, Leasing','Started as a coordinator in 2012 and progressed into western leasing leadership. The leasing directory also mentions Atlantic Canada.'],
['Stephen Roy','M','Head of Construction & Development','His development career includes roles at TD, Oxford, Freed and Sienna.'],
['Joseph Martino','M','VP, Information Technology','Worked in enterprise software consulting and later led global IT as a vice president in the connected vehicle sector.'],
['Claire Mahaney','M','VP, Investor Relations & Sustainability','Founded Real Asset Strategies. Earlier work includes investor relations at Crombie REIT and roles at Cadillac Fairview and Sentry.'],
['Kathleen Girardeau','M','VP, National Operations','Joined in 2010 following shopping centre management work with Oxford and Cadillac Fairview.'],
['Olivia Allen','L','Director, Leasing','Over 18 years in retail and restaurant development, including experience at Cadillac Fairview.','lansdowne-place oshawa-centre devonshire-mall'],
['Gino Ranno','L','Director, Leasing','The issuer names two centres in his leasing portfolio. Earlier roles were unavailable in the reviewed profile.','place-dorleans place-du'],
['Pamela dela Paz-Granum','L','Director, Leasing','Brings more than 25 years of experience, including the perspective of a retail business owner.','highstreet-shopping southgate-shopping'],
['Jason Wyn','L','Director, Leasing','More than 16 years in the industry with experience in market analysis across western Canadian centres.','medicine-hat orchard-park sunridge-mall'],
['Katherine Bucci','L','Director, Leasing','Works on tenant mix and leasing strategy with over 15 years of experience.','cataraqui les-galeries'],
['Eric Fortier','L','Director, Leasing','Over 24 years of experience including roles with Cadillac Fairview and Cominar.','promenades-st-bruno'],
['Neasha Schlamp','L','Senior Manager, Leasing','Her background includes merchandising and over 11 years of industry experience.','devonshire-mall dufferin-mall'],
['Eva Bosnjak','L','Senior Manager, Leasing','Previously at Ivanhoé Cambridge, with over 15 years of experience.','lime-ridge stone-road'],
['Nico Scarcello','L','Senior Manager, Leasing','Has over four years of experience and covers four centres across the Prairies.','grant kildonan-place park-place peter-pond'],
['Blake Sanderson','L','Manager, Leasing','Over nine years of experience. Covers New Sudbury and Dufferin and supports the Lansdowne and Oshawa teams.','new-sudbury dufferin-mall lansdowne-place oshawa-centre'],
['Avtar Bains','T','Trustee','Founded Vancouver’s Premise Properties after more than three decades at Colliers.'],
['Louis Forbes','T','Trustee','CFO of the former Primaris Retail REIT from 2003 to 2013. Later served as CT REIT’s CFO through 2018.'],
['Tim Pire','T','Board Chair','Spent 25 years in portfolio management at Heitman and began lecturing at the University of Wisconsin in 2016.'],
['Deborah Weinswig','T','Trustee','Founded Coresight Research in 2018 after retail research roles at Fung Global and Citi.'],
['Anne Fitzgerald','T','Trustee','Spent 18 years as Cineplex’s chief legal officer and corporate secretary through 2022, working on acquisitions and governance.'],
['Sarah Senisterra','M','VP, People and Culture','Listed in the Q3 2026 issuer management roster; professional history not verified.'],
['Shelley Ochoa','M','VP, Finance','Listed in the Q3 2026 issuer management roster; professional history not verified.']
]
const assignments=p=>(p[4]||'').split(' ').filter(Boolean).map(s=>assets.find(a=>a.id==='pmz-'+s))
const assetButton=a=>'<button onclick="openAsset(\''+a.id+'\')">'+a.name+' ↗</button>'
function personRows(group='',term='',asset=null){
 return people.map((p,i)=>p[1].includes(group)&&(!asset||assignments(p).includes(asset))&&careerSearch([...p,...careerBook[p[0]],...assignments(p).map(a=>a.name)].join(' ')).includes(careerSearch(term))?
 '<button class="line" onclick="person('+i+')"><div>'+p[0]+'<small>'+p[2]+'</small></div>›</button>':'').join('')
}
let personIndex=-1,group='',needle=''
function person(i){personIndex=i;show(8)}
function peoplePage(){
 const p=people[personIndex]
 if(!p)return '<h1>People</h1><p>December 2026 · 32 unique people across three public directories. Roles overlap. Includes two members from the Q3 issuer management roster.</p>'+firmChart()+'<div class="chips">'+Object.entries({'':'All 32',M:'Management 17',L:'Leasing 13',T:'Trustees 6'}).map(([k,n])=>'<button class="'+(group===k?'active':'')+'" onclick="group=\''+k+'\';person(-1)">'+n+'</button>').join('')+'</div><section class="directory"><input aria-label="Search people" placeholder="Name, employer, school, credential or mall" value="'+cleanHTML(needle)+'" oninput="needle=this.value;document.getElementById(\'roster\').innerHTML=personRows(group,needle)||\'No matches\'"><div id="roster">'+(personRows(group,needle)||'No matches')+'</div></section>'
 const matches=feeds.Insiders[2].filter(r=>r[2].toLowerCase().startsWith(p[0].split(' ').pop().toLowerCase()+','))
 return careerView(p)+'<details><summary>Original directory summary</summary><p>'+cleanHTML(p[3])+'</p></details><details><summary>Possible insider matches</summary><p>Surname only · verify identity and transaction type.</p>'+(matches.map(r=>line(cleanHTML(r[1]),cleanHTML(r[2]))).join('')||'No surname match in the captured sample.')+'<p><button onclick="watch(\'Insiders\')">Review filings</button></p></details>'
}

// Assumptions in CAD millions. Debt buckets reprice at the start of each year.
const cases={Bear:[1.93,1,0,6.5,1],Base:[1.96,2.5,6,5,0],Bull:[1.99,4,12,4,0]}
let scenario='Base', assumptions=cases.Base.slice()
function projection([start,growth,bay,rate,dilution]){
 let units=150.285,noi=430,earn=start*units
 return Array.from({length:9},(_,i)=>{
  const old=earn/units
  const maturity=i>=1&&i<=3?maturitySchedule[i+1]:null
  const debt=maturity?maturity.debentures+maturity.mortgages:0
  const coupon=maturity?.rate??0
  const rent=i?noi*growth/100:0, recovery=i&&i<=4?bay/4:0, financing=debt*(coupon-rate)/100
  const effects=[rent/units,recovery/units,financing/units]
  noi+=rent
  earn+=rent+recovery+financing
  const before=earn/units
  if(i)units*=1+dilution/100
  effects.push(earn/units-before)
  return {year:2027+i,old,effects,units,earn,ffo:earn/units,debt,coupon}
 })
}
const dollars=v=>'$'+v.toFixed(3)
function forecastRows(){
 const rows=projection(assumptions),hit=rows.find(r=>r.ffo>=3),end=rows[8]
 return '<div class="grid">'+card('2035 diluted FFO proxy',dollars(end.ffo),'Annual per unit')+card('First year at $3',hit?hit.year:'Not reached','Through 2035 only')+card('2035 shortfall','$'+Math.max(0,3*end.units-end.earn).toFixed(1)+'M','Additional annual FFO required')+'</div><section><h2>Annual bridge · tap a year</h2>'+rows.map(r=>'<details><summary>'+r.year+'　'+dollars(r.ffo)+'<span class="intelBar" style="width:'+Math.min(100,r.ffo/3*100)+'%"></span></summary>'+line(r.year===2027?'Guidance scenario':'Starting FFO / unit',dollars(r.old))+r.effects.map((x,i)=>line(['Core NOI growth','Incremental former Bay space','Debt repricing','Unit count effect'][i],dollars(x))).join('')+line('FFO','$'+r.earn.toFixed(2)+'M')+line('Model units',r.units.toFixed(3)+'M')+(r.debt?line('Debt reset','$'+r.debt+'M from '+r.coupon+'%'):'')+'</details>').join('')+'</section>'
}
function forecast(){
 return '<h1>Path to $3</h1><p>Illustrative annual FFO per unit · Q3 2026 guidance anchors 2027. Later years are scenarios.</p><div class="chips">'+Object.keys(cases).map(k=>'<button class="'+(scenario===k?'active':'')+'" onclick="scenario=\''+k+'\';assumptions=cases[scenario].slice();show(10)">'+k+' · '+dollars(projection(cases[k])[8].ffo)+'</button>').join('')+'</div><details class="editModel"><summary>Adjust '+scenario+' assumptions</summary>'+['2027 FFO / unit ($)','Annual core NOI growth (%)','Extra Bay NOI by 2031 ($M)','Refinance rate (%)','Annual unit growth (%)'].map((label,i)=>'<label>'+line(label,'<output id="out'+i+'">'+assumptions[i]+'</output>')+'<input type="range" style="width:100%" min="'+[1.93,-4,0,2,0][i]+'" max="'+[1.99,7,23,10,5][i]+'" step="'+[.01,.25,1,.01,.25][i]+'" value="'+assumptions[i]+'" oninput="assumptions['+i+']=+this.value;document.getElementById(\'out'+i+'\').textContent=this.value;document.getElementById(\'bridge\').innerHTML=forecastRows();updateRefinanceSpreads()"></label>').join('')+'</details><div id="bridge">'+forecastRows()+'</div>'+refinanceBenchmark()+'<details><summary>Sources and limits</summary><p>2027 starts at $1.93–1.99 on 150.285M proxy units. The $430M cash NOI midpoint already includes rent steps and 2027 leasing. From 2028, core growth flows to FFO dollar for dollar. Add only former Bay NOI beyond the starting run rate, in four equal steps. The $23M target includes recoveries. Negotiated rent overlaps.</p><p>Full-year resets for 2028–30 maturities only. Later debt held flat. No acquisitions, reinvestment returns, new capex funding or overhead changes. Unit growth models dilution alone. Bars fill at $3.</p><a href="'+sources[0][0]+'">Quarterly report ↗</a> · <a href="'+sources[2][0]+'">Outlook ↗</a></details>'
}
const early={
 "3434": [35,35,35,35,35,35,36,39,39,38,37],
 "3436": [85.9,86.5,90.7,91.1,90.6,89.8,91,92.4,92,93,93.4],
 "3437": [87.5,87.4,91.7,91.5,91.3,91,92.8,94.2,94.1,94.4,94.8],
 "3438": [3258,3220,3181,3202,3277,3299,3508,3900,3929,3960,4139],
 "3439": [1004,1006,1025,1114,1181,1195,1411,1796,1801,1820,2053],
 "3440": [91772,94337,94151,99804,96369,95965,104826,113810,119218,120010,119536],
 "3441": [46898,52463,53103,53593,51187,54163,58263,63509,62871,67379,70024],
 "3442": [30031,4157,-20498,-25770,35586,32602,20230,13853,45881,42246,-30818],
 "3446": [0.2,0.2,0.2,0.202,0.205,0.205,0.205,0.207,0.21,0.21,0.21],
 "3449": [38924,40488,41217,38308,36097,38443,42557,41235,41478,45068,44558],
 "3450": [0.381,0.399,0.411,0.387,0.369,0.395,0.421,0.402,0.388,0.422,0.419],
 "3451": [52.5,50.1,48.6,52.1,55.5,51.9,49.4,52.1,56.7,52.2,52.5],
 "3452": [30918,33691,31956,26782,31216,25852,29884,25579,30143,29482,32284],
 "3453": [0.303,0.332,0.319,0.271,0.319,0.266,0.296,0.249,0.282,0.276,0.304],
 "3454": [28.4,28.8,29.6,31.5,33.5,33.3,35,38.3,38.9,38.6,42.1],
 "3455": [5.2,5.1,5,5,5.1,5.2,5.3,5.6,5.7,5.7,5.8],
 "3457": [2.7,2.8,2.9,3.2,3.9,3.6,3.6,3.6,3.4,3.2,4.2],
 "3458": [3.68,3.87,4.07,4.87,4.76,4.77,4.96,5.11,5.21,5.19,5.3],
 "3459": [22.44,22.16,21.86,21.49,21.74,21.9,21.76,21.54,21.86,22.04,21.82],
 "3460": [15.49,12.23,12.79,14.64,13.51,13.47,13.49,13.8,13.95,13.27,16.35]
}

const quarters=Object.keys(reports)
let fromQ=14,toQ=18
function evidence(q,key){
 const doc=pages[q],hits=doc?.hits[key]
 if(!hits?.length)return doc?'No indexed match':'Index pending'
 return hits.map(n=>'<a target="_blank" rel="noopener" href="'+reports[q]+'#page='+n+'">'+n+'</a>').join(' · ')
}
function quarterLink(q){return '<a target="_blank" rel="noopener" href="'+reports[q]+'">'+q+' ↗</a>'}
function comparison(){
 const a=quarters[fromQ],b=quarters[toQ]
 return '<p>'+quarterLink(a)+' → '+quarterLink(b)+'</p>'+Object.entries(metrics).map(([k,[name]])=>{
  const v=early[k].concat(series[k]),x=v[fromQ],y=v[toQ],delta=+(y-x).toFixed(4)
  return '<details><summary>'+name+'　'+(delta>0?'+':'')+(metrics[k][1]==='%'?delta+' pp':display(k,delta))+'</summary>'+line(a,display(k,x))+line(b,display(k,y))+'<button onclick="trend='+k+';show(0)">Recent chart</button></details>'
 }).join('')+'<h2>Locate disclosures</h2><p>PDF page links by keyword. Document length and type vary. Partial indexes can miss mentions.</p>'+['Bay space','Outlook','Transactions','Refinancing','Legal','Development'].map(t=>'<details><summary>'+t+'</summary>'+line(a,evidence(a,t))+line(b,evidence(b,t))+'</details>').join('')
}
let filingMetric=3450,filingPoint=quarters.length-1

function filingSeries(){
 return early[filingMetric].concat(series[filingMetric])
}
function filingPointDetail(values=filingSeries()){
 const quarter=quarters[filingPoint],value=values[filingPoint],previous=values[filingPoint-1]
 const change=Number.isFinite(previous)?+(value-previous).toFixed(4):null
 const changeText=change===null?'Earlier quarter unavailable':
  (change>0?'+':'')+(metrics[filingMetric][1]==='%'?change+' pp':display(filingMetric,change))
 return `<div class="row"><h3>${quarter} · ${display(filingMetric,value)}</h3>${quarterLink(quarter)}</div>
 <p>${metrics[filingMetric][0]} · Change from prior quarter: ${changeText}</p>
 <div class="chips"><button onclick="setFilingEndpoint('from')">Use as From quarter</button>
 <button onclick="setFilingEndpoint('to')">Use as To quarter</button></div>`
}
function filingMarks(){
 const values=filingSeries()
 const low=Math.min(0,...values),high=Math.max(0,...values),span=high-low||1
 const zero=100*high/span
 return `<div class="quarterMarks" style="--zero:${1.26*zero}px">
 ${values.map((v,i)=>`<button type="button" aria-pressed="${i===filingPoint}" aria-label="${quarters[i]} · ${display(filingMetric,v)}"
 onclick="selectFilingPoint(${i},this)"><i style="--bar-top:${100*(high-Math.max(v,0))/span}%;--bar-height:${100*Math.abs(v)/span}%" class="${v<0?'negative':''}"></i>
 <small>${quarters[i].slice(2,4)}<br>${quarters[i].slice(4)}</small></button>`).join('')}
 </div>`
}
function filingTrend(){
 const labels=Object.fromEntries(Object.entries(metrics).map(([key,[label]])=>[key,label]))
 return `<section id="filingTrend"><h2>19-quarter trend</h2>
 <label>Metric <select aria-label="Filing chart metric" onchange="changeFilingMetric(+this.value)">${options(labels,String(filingMetric))}</select></label>
 <p>Select a quarter to see its filing and use it in the comparison below. Swipe across earlier years on small screens.</p>
 <div id="filingPlot" class="quarterScroll" role="region" aria-label="Quarterly metric chart" tabindex="0">${filingMarks()}</div>
 <div id="filingPick" class="drillReadout" aria-live="polite">${filingPointDetail()}</div></section>`
}
function changeFilingMetric(metric){
 filingMetric=metric
 const plot=$('filingPlot'),left=plot.scrollLeft
 plot.innerHTML=filingMarks()
 plot.scrollLeft=left
 $('filingPick').innerHTML=filingPointDetail()
}
function positionFilingTrend(){
 const plot=$('filingPlot'),button=plot.querySelector?.('[aria-pressed="true"]')
 if(button)plot.scrollLeft=button.offsetLeft-plot.clientWidth/2
}
function selectFilingPoint(index,button){
 filingPoint=index
 $('filingPlot').querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false')
 button.setAttribute('aria-pressed','true')
 $('filingPick').innerHTML=filingPointDetail()
}
function openFilingTrend(metric,index=quarters.length-1){
 filingMetric=metric
 filingPoint=index
 show(9)
 $('filingTrend').scrollIntoView({block:'start'})
 $('filingTrend').querySelector('select').focus({preventScroll:true})
}
function setFilingEndpoint(endpoint){
 if(endpoint==='from')fromQ=filingPoint
 else toQ=filingPoint
 refreshFilingComparison()
 $('filingComparison').scrollIntoView({block:'start'})
 $(endpoint==='from'?'filingFrom':'filingTo').focus({preventScroll:true})
}
function refreshFilingComparison(){
 $('filingFrom').value=String(fromQ)
 $('filingTo').value=String(toQ)
 $('filingComparisonBody').innerHTML=comparison()
}
function filings(){
 const choices=Object.fromEntries(quarters.map((q,i)=>[i,q]))
 const ytd=series[3450].slice(5,8).reduce((s,v)=>s+v,0)
 return '<h1>Filing comparison</h1><p>19 quarters · 20 measures · CAD. Reviewed tables from '+quarterLink('2023Q4')+' (PDF 83), '+quarterLink('2024Q4')+' (96) and '+quarterLink('2026Q3')+' (§11). Historical definitions can change.</p>'+filingTrend()+'<section><h2>2026 guidance check</h2>'+line('Annual FFO / unit','$1.83–1.88')+line('Q1–Q3 sum',dollars(ytd))+line('Implied Q4',dollars(1.83-ytd)+' – '+dollars(1.88-ytd))+'<p>Full-year results pending. Approximation using rounded quarters with different unit counts.</p><button onclick="show(10)">Model 2027–35</button></section><section id="filingComparison"><h2>Compare two quarters</h2><label>From <select id="filingFrom" onchange="fromQ=+this.value;refreshFilingComparison()">'+options(choices,String(fromQ))+'</select></label> <label>To <select id="filingTo" onchange="toQ=+this.value;refreshFilingComparison()">'+options(choices,String(toQ))+'</select></label><div id="filingComparisonBody">'+comparison()+'</div></section><details><summary>Historical unit price vs NAV · Q1 2022 – Q3 2026</summary>'+marketStrip()+'</details><section><h2>Document archive</h2>'+quarters.slice().reverse().map(q=>line(quarterLink(q),!pages[q]?'Index pending':pages[q].partial?'Partial index':'Indexed')).join('')+'<p>Quarterly or annual reports and earnings releases. New issuer announcements require review.</p><button onclick="watch(\'Primaris\')">Check latest announcements</button></section>'+marketFilings()
}
function mallKey(a){return ['Dufferin','Devonshire','Conestoga'].find(k=>a.name.startsWith(k))||a.id}
function statusText(f){
 if(!f)return 'Pending'
 if(!f[1])return 'No successful import'
 return (f[1]!==f[0]?'Failed · last good ':Date.now()-Date.parse(f[1])>3*864e5?'Stale · ':'Imported · ')+f[1]+' · '+f[2].length+' rows'
}
function assetIntel(a){
 const k=mallKey(a),f=feeds[k],names=personRows('','',a)
 const queries=['building permit','planning committee redevelopment','site:canlii.org','construction lien','leasing opening']
 return '<section><h2>Property research</h2><p>'+locations[a.id][4]+'</p>'+ (names?'<h3>Named in public bios</h3>'+names:'<p>No explicit assignment indexed.</p>')+'<details><summary>Report mentions</summary>'+quarters.filter(q=>pages[q]?.hits[a.id]?.length).map(q=>line(q,evidence(q,a.id))).join('')+'<p>Exact name matches only. Indexes may be partial.</p></details><details><summary>Sitemap · '+(directories[a.id]?statusText(f):'Unmonitored')+'</summary>'+(f?.[2]||[]).map(([url,,name])=>/^https:\/\//.test(url)&&new URL(url).hostname.replace(/^www\./,'')===directories[a.id]?'<a class="line" rel="noopener" target="_blank" href="'+cleanHTML(url)+'">'+cleanHTML(name)+' ↗</a>':'').join('')+'<p>Page listings can change without a lease event.</p></details><details><summary>Manual public record searches</summary>'+queries.map(t=>'<a class="line" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q='+encodeURIComponent('"'+a.name+'" '+a.city+' '+t)+'">'+t+' ↗</a>').join('')+'<p>Search leads only. Title and lien status require registry verification.</p></details></section>'
}
function health(){
 const malls=assets.filter(a=>feeds[mallKey(a)]?.[1])
 return '<h1>Source health</h1><p>Stale after 72 hours. A successful import confirms data receipt only.</p><div class="grid">'+card('Sitemap imports',malls.length+' / '+Object.keys(directories).length,'Last successful snapshots')+card('Permit addresses','1','900 Dufferin St · Toronto')+card('Report indexes',Object.keys(pages).length+' / '+quarters.length,'Includes partial text')+'</div><section><h2>Public feeds</h2>'+Object.entries(channels).map(([k,v])=>'<button class="line" onclick="watch(\''+k+'\')">'+v[0]+'<small>'+statusText(feeds[k])+'</small></button>').join('')+publicDataHealth()+'<h2>Automated sitemap coverage</h2>'+assets.map(a=>'<button class="line" onclick="openAsset(\''+a.id+'\')">'+a.name+'<small>'+(directories[a.id]?statusText(feeds[mallKey(a)]):'Unmonitored')+'</small></button>').join('')+'</section>'+dataAuditPanel()
}

function tenantMatches(term){
 const key=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
 const q=key(term)
 if(!q)return 'Enter a store name.'
 return assets.map(a=>{
  const matches=feeds[mallKey(a)]?.[2].filter(row=>key(row[2]).includes(q))||[]
  const disclosed=a.tenants?.filter(t=>key(t).includes(q))||[]
  if(!matches.length&&!disclosed.length)return ''
  return '<div class="line"><div>'+assetButton(a)+(matches.length?'<small>Directory · '+cleanHTML(matches.map(r=>r[2]).join(', '))+'</small>':'')+(disclosed.length?'<small>Issuer · '+cleanHTML(disclosed.join(', '))+'</small>':'')+'</div></div>'
 }).join('')||'No match in available listings.'
}
function tenantPanel(){
 return '<section><h2>Tenant search</h2><p>Search mall directories and issuer highlights across all properties. Names are approximate and listings do not establish lease terms.</p><input placeholder="Try Sephora or Sport Chek" aria-label="Tenant across malls" oninput="document.getElementById(\'brands\').innerHTML=tenantMatches(this.value)"><div id="brands"></div></section>'
}
