function publicLink(url, label){
 return /^https:\/\/[^\s]+$/i.test(url||'') ? sourceLink(url,label) : ''
}

function propertySources(){
 const labels={
  bond:'Bank of Canada benchmark yields', retail:'Statistics Canada retail sales',
  census:'2021 Census Profile downloads', censusPoints:'2021 Geographic Attribute File layout',
  torontoPlanning:'Toronto development applications', calgaryPlanning:'Calgary development permits',
  torontoParcels:'Toronto property boundaries', calgaryParcels:'Calgary parcel layer',
  buildings:'Statistics Canada Open Database of Buildings'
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
 return `<section><h2>Refinancing benchmark</h2><p>Government of Canada closing yields · ${date}</p>
 <div class="stats">${card('5-year',five.toFixed(2)+'%','Government of Canada')}${card('10-year',ten.toFixed(2)+'%','Government of Canada')}</div>
 <div class="filters"><label>Benchmark <select aria-label="Refinancing benchmark term" onchange="refinanceTerm=+this.value;updateRefinanceSpreads()"><option value="1" ${refinanceTerm===1?'selected':''}>5-year</option><option value="2" ${refinanceTerm===2?'selected':''}>10-year</option></select></label></div>
 <div id="refinanceSpreads">${refinanceSpreads()}</div>
 <small>The model uses the scenario’s borrowing rate. Spreads are measured against the selected benchmark on ${date}.</small>
 <p>${publicLink(publicData.sources.bond,'Bank of Canada benchmark series')}</p></section>`
}
function refinanceSpreads(){
 const benchmark=publicData.bonds.rows.at(-1)[refinanceTerm]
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
 if(!p&&!demographics)return ''
 return `<section class="site-evidence"><h2>Local property evidence</h2>${p?.planning?planningTimeline(p):''}
 ${demographics}${p?.map?`<details class="public-evidence"><summary>Site and parcel map</summary>${siteMap(p.map)}</details>`:''}
 ${p?.leases?leasingPlans(p.leases):''}</section>`
}
