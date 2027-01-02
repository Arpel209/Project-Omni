function publicLink(url, label){
 return /^https:\/\/[^\s]+$/i.test(url||'') ? sourceLink(url,label) : ''
}

function propertySources(){
 const labels={
  bond:'Bank of Canada benchmark yields', retail:'Statistics Canada retail sales',
  census:'2021 Census Profile downloads', censusPoints:'2021 Geographic Attribute File layout',
  torontoPlanning:'Toronto development applications', calgaryPlanning:'Calgary development permits',
  torontoParcels:'Toronto property boundaries', calgaryParcels:'Calgary parcel layer',
  buildings:'Statistics Canada Open Database of Buildings', censusGaf:'Statistics Canada Geographic Attribute File', calgaryAssessments:'Calgary property assessments'
 }
 return '<section><h2>Public market and property datasets</h2>'+
  Object.entries(labels).map(([key,label])=>line(publicLink(publicData.sources[key],label),'')).join('')+'</section>'
}

function publicDataHealth(){
 const {bonds,retail,sources}=publicData
 const yieldDate=bonds.rows.at(-1)?.[0]||'Unavailable'
 const feedState=(checked,date,maxAge)=>!checked?'Reviewed snapshot · '+date:
  checked.date!==checked.ok?'Last refresh failed · observations through '+date:
  (Date.now()-Date.parse(checked.ok)>maxAge*864e5?'Stale':'Imported')+' · '+checked.ok
 return '<h2>Market data</h2>'+
  line(publicLink(sources.bond,'Bank of Canada yields'),feedState(bonds.checked,yieldDate,3))+
  line(publicLink(sources.retail,'Statistics Canada retail sales'),feedState(retail.checked,retail.end,35))
}

let refinanceTerm=1
function refinanceBenchmark(){
 const row=publicData.bonds.rows.at(-1)
 if(!row)return '<section><h2>Refinancing benchmark</h2><p>No benchmark observation is available.</p></section>'
 const [date,five,ten]=row
 const two=publicData.bonds.twoYear?.find(r=>r[0]===date)?.[1]
 return `<section><h2>Refinancing benchmark</h2><p>Government of Canada closing yields · ${date}</p>
 <div class="stats">${Number.isFinite(two)?card('2-year',two.toFixed(2)+'%','Government of Canada'):''}${card('5-year',five.toFixed(2)+'%','Government of Canada')}${card('10-year',ten.toFixed(2)+'%','Government of Canada')}</div>
 <div class="filters"><label>Benchmark <select aria-label="Refinancing benchmark term" onchange="refinanceTerm=+this.value;updateRefinanceSpreads()"><option value="1" ${refinanceTerm===1?'selected':''}>5-year</option><option value="2" ${refinanceTerm===2?'selected':''}>10-year</option></select></label></div>
 <div id="refinanceSpreads">${refinanceSpreads()}</div>
 <small>Source: Bank of Canada. ${Number.isFinite(two)?'2–10 year spread: '+Math.round((ten-two)*100)+' bps. ':''}The model uses the scenario’s borrowing rate. Spreads are measured against the selected benchmark on ${date}.</small>
 <p>${publicLink(publicData.sources.bond,'Bank of Canada benchmark series')}</p></section>`
}
function refinanceSpreads(){
 const benchmark=publicData.bonds.rows.at(-1)?.[refinanceTerm]
 if(!Number.isFinite(benchmark))return '<p>Benchmark unavailable.</p>'
 const spread=rate=>{
  const bp=Math.round((rate-benchmark)*100)
  return rate.toFixed(2)+'% · '+(bp>0?'+':'')+bp+' bps'
 }
 return line(scenario+' assumptions',spread(assumptions[3]))+
  Object.entries(cases).map(([name,preset])=>line(name+' preset',spread(preset[3]))).join('')
}

function updateRefinanceSpreads(){
 const container=$('refinanceSpreads')
 if(container)container.innerHTML=refinanceSpreads()
}

function retailContext(province,metro,sales){
 const {retail,sources}=publicData
 const choices=[metro,province].filter(Boolean)
 const show=(data)=>choices.filter(k=>Number.isFinite(data[k]))
   .map(k=>line(k,pct(data[k]))).join('')
 const monthly=show(retail.monthly),annual=show(retail.annual)
 const propertyGrowth=retail.end==='2026-08'&&sales?.[1]>0?delta(...sales):null
 if(!monthly&&!annual&&propertyGrowth===null)return ''
 return `<details class="public-evidence"><summary>Retail sales benchmark</summary>
 <p>Nominal, seasonally adjusted total retail trade. CRU totals follow the issuer’s reporting basis.</p>
 ${propertyGrowth!==null?line('Mall CRU sales · 12 months to August 2026',pct(propertyGrowth)):''}
 ${annual?`<h3>12-month retail sales change · ending ${retail.end}</h3>${annual}`:'<p>Matched 12-month regional series pending.</p>'}
 ${monthly?`<h3>Single-month retail sales change · ${retail.end} year over year</h3>${monthly}`:''}
 <p>${publicLink(sources.retail,'Statistics Canada table 20-10-0056-01')}</p>
 ${retail.releaseDates?`<details><summary>Release dates for the 12-month benchmark</summary><p>Calculated from the rounded monthly values in each release. Later revisions can change the comparison.</p><ul>${retail.releaseDates.map(d=>
  '<li>'+publicLink('https://www150.statcan.gc.ca/n1/daily-quotidien/'+d+'/t001a-eng.htm','20'+d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4))+'</li>'
 ).join('')}</ul></details>`:''}
 </details>`
}

function localPopulation(id,local){
 const radius=publicData.radius[id]
 if(!local&&!radius)return ''
 return `<details class="public-evidence"><summary>Local demographics</summary>
 ${radius?`<h3>2021 Census · straight-line proximity</h3>
 <p>Whole dissemination areas selected by representative point. Income is the household-weighted average of area medians for 2020. Each circle includes its inner area.</p>
 ${radius.map(({km,population,ageUnder15,age65,income,householdCoverage})=>
  `<h3>${km} km</h3>`+line('Population',fmt(population))+
  line('Age 0–14 / 65+',ageUnder15===null||age65===null?'Unavailable':ageUnder15.toFixed(1)+'% / '+age65.toFixed(1)+'%')+
  line('Household income indicator',income===null?'Unavailable':price(Math.round(income))+' · '+Math.round(householdCoverage*100)+'% household coverage')
 ).join('')}
 <p>${publicLink(publicData.sources.census,'Statistics Canada Census Profile')} · ${publicLink(publicData.sources.censusPoints,'Representative points')}</p>`:
 '<p>3 km and 5 km census estimates are pending.</p>'}
 ${local?`<h3>${cleanHTML(local.name)}</h3>
 ${local.facts.map(([label,value])=>line(cleanHTML(label),cleanHTML(value))).join('')}
 <p>${cleanHTML(local.note)} ${publicLink(local.source,'Profile source')}</p>`:''}
 </details>`
}

function planningTimeline(property){
 return `<details class="public-evidence" open><summary>Planning timeline</summary>
 <p>Selected documented milestones. Dates and statuses refer to the cited event.</p>
 <ol class="planning-timeline">${property.planning.slice().sort((a,b)=>b[0].localeCompare(a[0])).map(([date,id,address,type,status,note,url])=>
  `<li><strong>${cleanHTML(status)}</strong><small>${date} · ${cleanHTML(id)}</small>
   <div>${cleanHTML(type)} · ${cleanHTML(address)}</div>
   <p>${cleanHTML(note)} ${publicLink(url,'Record')}</p></li>`
 ).join('')}</ol>
 <p>${publicLink(publicData.sources[property.planningFeed],'Municipal application dataset')}</p></details>`
}

const siteColours={site:'#c8d8d0',adjacent:'#e3e6d4',proposal:'#f0c07d',building:'#27826c'}
function siteMap(map){
 const keys=Object.keys(siteColours).filter(key=>map.shapes.some(([k])=>k===key))
 const labels={site:'Mall grounds',adjacent:'Nearby redevelopment',proposal:'Application area',building:'Mall footprint'}
 return `<div class="map site-evidence-map"><svg width="100%" viewBox="0 0 440 360" role="img" aria-label="Approximate site and building layout">
 ${map.shapes.map(([kind,label,path])=>
  `<path d="${cleanHTML(path)}" fill="${siteColours[kind]}" stroke="#26423c" stroke-width="1.5"><title>${cleanHTML(label)}</title></path>`
 ).join('')}
 ${map.roads.map(([label,x,y])=>`<text x="${x}" y="${y}" font-size="13" fill="#25423c">${cleanHTML(label)}</text>`).join('')}
 </svg></div><p class="site-legend">${keys.map(key=>
  `<span><i style="background:${siteColours[key]}"></i>${labels[key]}</span>`
 ).join('')}</p>
 <p>${cleanHTML(map.caption)} Use parcel records and a survey for legal boundaries.</p>
 <p>${publicLink(map.source,'Source plan')} · ${publicLink(publicData.sources[map.parcels],'Municipal parcel layer')} · ${publicLink(publicData.sources.buildings,'Open Database of Buildings')}</p>`
}

function leasingPlans(plans){
 const units=new Map(), changes=[]
 for(const plan of plans){
  for(const [suite,name,floor] of plan.rows){
   const key=suite+' / '+floor
   const prior=units.get(key)
   if(prior&&prior.name!==name)changes.push([key,prior.name,prior.date,name,plan.date])
   units.set(key,{name,date:plan.date})
  }
 }
 return `<details class="public-evidence"><summary>Dated leasing plans</summary><p>Selected units as drawn. Areas are approximate and are shown by floor where the plan separates them.</p>
 ${changes.length?`<h3>Changes in plan labels</h3>${changes.map(([unit,oldName,oldDate,newName,newDate])=>
  '<p><strong>'+cleanHTML(unit)+'</strong> · '+cleanHTML(oldName)+' ('+cleanHTML(oldDate)+') → '+cleanHTML(newName)+' ('+cleanHTML(newDate)+')</p>'
 ).join('')}`:''}
 ${plans.map(({date,source,rows})=>`<details open><summary>${cleanHTML(date)} · ${rows.length} plan entries</summary>
 <div class="lease-plan-table"><table><thead><tr><th scope="col">Suite</th><th scope="col">Tenant and location</th><th scope="col">ft²</th></tr></thead><tbody>
 ${rows.map(([suite,name,floor,area])=>
  `<tr><th scope="row">${cleanHTML(suite)}</th><td>${cleanHTML(name)}<small>${cleanHTML(floor)}</small></td><td>${area==null?'—':fmt(area)}</td></tr>`
 ).join('')}</tbody></table></div><p>${publicLink(source,'Original leasing plan')}</p></details>`).join('')}</details>`
}

function propertyEvidence(id){
 const p=publicData.properties[id]
 const demographics=localPopulation(id,p?.local)
 const extra=populationEvidence(id)+marketProfileEvidence(id)+cityEvidence(id)
 if(!p&&!demographics&&!extra)return ''
 return `<section class="site-evidence"><h2>Local property evidence</h2>${p?.planning?planningTimeline(p):''}
 ${demographics}${p?.map?`<details class="public-evidence"><summary>Site and parcel map</summary>${siteMap(p.map)}</details>`:''}
 ${p?.leases?leasingPlans(p.leases):''}${extra}</section>`
}

const evidenceMetrics={
 gla:['Reported GLA','ft²'],glaMinimum:['Reported minimum GLA','ft²'],totalSpace:['Reported total space','ft²'],cruArea:['CRU area','ft²'],
 productivity:['Reported retail sales productivity','CAD/ft²'],foodProductivity:['Food sales productivity','CAD/ft²'],
 visits:['Reported annual visits',''],visitsMinimum:['Reported minimum annual visits',''],stores:['Reported stores',''],storesMinimum:['Reported minimum stores',''],
 commercialTenants:['Commercial tenants',''],parking:['Parking spaces',''],tradePopulation:['Operator trade-area population',''],tradePopulationMinimum:['Minimum trade-area population',''],
 tradeIncome:['Trade-area household income','CAD'],shopperIncome:['Shopper household income','CAD'],primaryPopulation:['Primary trade-area population',''],primaryIncome:['Primary trade-area income','CAD'],
 secondaryPopulation:['Secondary trade-area population',''],secondaryIncome:['Secondary trade-area income','CAD'],dwell:['Shopper dwell time','min'],dwellMinimum:['Minimum dwell time','min'],spend:['Shopper spend','CAD'],
 siteAcres:['Site size','acres'],radius10Population:['Operator 10 km population',''],occupancy:['Reported occupancy','%'],debtCAD:['Applicant-reported obligations','CAD'],
 interestCAD:['Applicant-reported interest','CAD'],cashAfterInterestCAD:['Applicant hypothetical cash after interest','CAD']
}
function evidenceFormat(key,value){
 const unit=evidenceMetrics[key]?.[1]||''
 return (unit.startsWith('CAD')?price(value):fmt(value))+(unit==='CAD'?' CAD':unit==='CAD/ft²'?' / ft²':unit==='%'?'%':unit?' '+unit:'')
}
function marketProfileEvidence(id){
 const rows=publicData.marketProfiles?.[id]||[], ownership=publicData.ownershipEvidence?.[id]||[]
 if(!rows.length&&!ownership.length)return ''
 return '<details class="public-evidence" open><summary>Landlord and transaction evidence</summary><p>Reported figures: scope and periods can differ. Ownership and management roles are distinct; this is not a title search.</p>'+
 ownership.map(r=>line(cleanHTML(r.role)+' · '+cleanHTML(r.date||'Undated'),cleanHTML(r.entity)+' · '+publicLink(r.source,'Source'))).join('')+
 rows.map(r=>'<h3>'+cleanHTML(r.provider)+'</h3><p>'+cleanHTML(r.period||'Reporting period not stated')+' · reviewed '+cleanHTML(r.reviewed)+'</p>'+
 Object.entries(r.metrics).map(([k,v])=>line(cleanHTML(evidenceMetrics[k]?.[0]||k),evidenceFormat(k,v))).join('')+
 '<p>'+cleanHTML(r.note)+' '+publicLink(r.source,'Original source')+'</p>').join('')+'</details>'
}
function populationEvidence(id){
 const s=publicData.populationRadius?.sites?.[id]
 if(!s)return ''
 return '<details class="public-evidence" open><summary>Comparable census catchment · 2021</summary><p>Estimated cumulative populations and occupied private dwellings within straight-line circles using dissemination-area representative points. Not drive-time, current population or shoppers.</p>'+
 s.rings.map(r=>line(r.km+' km · '+fmt(r.dwellings)+' dwellings',fmt(r.population)+' people'+(r.missingBlocks?' · incomplete':''))).join('')+
 (s.rings.some(r=>r.missingBlocks)?'<p>Some census blocks lacked counts. Treat affected circles as partial totals.</p>':'')+
 '<p>'+publicLink(publicData.populationRadius.source,'Statistics Canada Geographic Attribute File')+' · '+publicLink(publicData.populationRadius.download,'Source archive')+'</p></details>'
}
function cityEvidence(id){
 const m=publicData.municipal||{},a=m.assessments?.sites?.[id]||[],p=m.permits?.sites?.[id]||[]
 if(!a.length&&!p.length)return ''
 return '<details class="public-evidence" open><summary>Calgary municipal records</summary><p>Exact-address records only. Other parcels, addresses and permits may exist.</p>'+
 a.map(r=>line(cleanHTML(r.year+' assessment · roll '+r.roll),price(r.value)+' CAD')+line('Land size',fmt(r.landM2)+' m²')+'<p>'+cleanHTML(r.address)+' · '+cleanHTML(r.class)+' · '+cleanHTML(r.type)+'</p>').join('')+
 (a.length?'<p>Tax assessment, not a sale price, appraisal or ownership-share value. '+publicLink(publicData.sources.calgaryAssessments,'Assessment dataset')+' · checked '+cleanHTML(m.assessments.checked.ok)+'</p>':'')+
 (p.length?'<h3>'+p.length+' permit records since 2020</h3><p>Statuses as of '+cleanHTML(m.permits.checked.ok)+'; application does not prove construction.</p><ol class="planning-timeline">'+p.map(r=>'<li><strong>'+cleanHTML(r.status)+'</strong><small>'+cleanHTML(r.permit+' · applied '+r.applied+(r.decision?' · decided '+r.decision:''))+'</small><p>'+cleanHTML(r.category+' · '+r.description)+'</p></li>').join('')+'</ol><p>'+publicLink(publicData.sources.calgaryPlanning,'Permit dataset')+'</p>':'')+'</details>'
}
let evidenceRadius=5,evidenceSearch=''
function marketEvidenceDesk(){
 const rows=Object.entries(publicData.populationRadius?.sites||{}).map(([id,s])=>{
  const a=assets.find(x=>x.id===id),r=rivals.find(x=>x.id===id)
  return {id,a,r,name:a?.name||r?.name||id,ring:s.rings.find(x=>x.km===evidenceRadius)}
 }).filter(x=>x.ring&&x.name.toLowerCase().includes(evidenceSearch.toLowerCase())).sort((a,b)=>b.ring.population-a.ring.population)
 const max=Math.max(1,...rows.map(x=>x.ring.population))
 return '<section><h2>Comparable catchments</h2><p>2021 Census · estimated population within a straight-line radius. Incomplete totals flagged; selection covers located centres only.</p><div class="filters"><label>Radius <select aria-label="Census radius" onchange="evidenceRadius=+this.value;launch(5)">'+[3,5,10].map(k=>'<option value="'+k+'" '+(k===evidenceRadius?'selected':'')+'>'+k+' km</option>').join('')+'</select></label><label>Centre <input aria-label="Evidence centre filter" value="'+cleanHTML(evidenceSearch)+'" onchange="evidenceSearch=this.value;launch(5)"></label></div>'+
 rows.map(x=>'<div class="line"><div>'+(x.a?'<button onclick="openAsset(\''+x.id+'\')">'+cleanHTML(x.name)+'</button>':x.r?linkRival(x.r):cleanHTML(x.name))+'<small>'+fmt(x.ring.dwellings)+' dwellings'+(x.ring.missingBlocks?' · partial coverage':'')+'</small><i class="intelBar" style="width:'+100*x.ring.population/max+'%"></i></div><span>'+fmt(x.ring.population)+'</span></div>').join('')+(rows.length?'':'<p>No matching centres.</p>')+'<p>'+publicLink(publicData.populationRadius.source,'Census source and methodology')+'</p></section>'+
 '<section><h2>Reviewed market dossiers</h2><p>Source-dated leasing, sales, visitor and ownership evidence. Open a property to see its observations and limitations.</p>'+
 rivals.filter(r=>publicData.marketProfiles?.[r.id]||publicData.ownershipEvidence?.[r.id]).sort((a,b)=>a.name.localeCompare(b.name)).map(r=>line(linkRival(r),(publicData.marketProfiles?.[r.id]?.length||0)+' profiles · '+(publicData.ownershipEvidence?.[r.id]?.length||0)+' ownership records')).join('')+'</section>'
}
function dataAuditPanel(){
 const profiles=publicData.marketProfiles||{},rings=publicData.populationRadius?.sites||{},owners=publicData.ownershipEvidence||{},m=publicData.municipal||{}
 return '<section><h2>Evidence coverage audit</h2>'+
 line('Comparable census catchments',Object.keys(rings).length+' centres')+
 line('Reviewed market profiles',Object.keys(profiles).length+' / '+rivals.length+' external centres')+
 line('Reviewed ownership / management evidence',Object.keys(owners).length+' external centres')+
 line('Municipal assessed parcels',Object.values(m.assessments?.sites||{}).flat().length)+
 line('Municipal permit records',Object.values(m.permits?.sites||{}).flat().length)+
 line('External centre coordinates',rivals.filter(r=>r.geo).length+' / '+rivals.length)+
 '<h3>Highest-priority missing data</h3><p>Verified asset locations, detailed census age and income, dated leasing brochures, ownership interests and parcel-specific applications. Public-source coverage is not exhaustive; missing entries are not zero.</p><p>See the repository data audit for acquisition priorities and import methods.</p></section>'
}
