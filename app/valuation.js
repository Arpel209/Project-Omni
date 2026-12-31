// September only. All money values CAD millions and units in millions.
const base={net:3234.074,properties:5236.2,units:150.285,quarter:98.57,land:66,rate:7.13}
const universe=assets.filter(a=>a.id!=='pmz-upper-canada')
const contribution=a=>a.noi*a.share/100
const reportedIncome=universe.filter(a=>a.noi).reduce((s,a)=>s+contribution(a),0)
const initialPool=base.quarter*4-reportedIncome
let rate=base.rate,residual=initialPool,land=base.land,overrides={}
function navCalc(shift=0){

 const propertyRows=universe.filter(a=>a.noi).map(a=>{
   const income=contribution(a)
   const cap=(overrides[a.id]??rate)+shift
   return {a,income,cap,value:income*100/cap}
 })
 const realty=propertyRows.reduce((sum,p)=>sum+p.value,land+residual*100/(rate+shift))
 const net=realty+base.net-base.properties
 return {propertyRows,realty,net,unit:net/base.units}
}
const moneyM=v=>'$'+fmt(Math.round(v*10)/10)+'M'
function updateNAV(){
 const m=navCalc()
 $('summary').innerHTML=`<small>MODELLED NAV / UNIT　 ·　 SEP 2026</small><b>$${m.unit.toFixed(2)}</b>${diff(m.unit,base.net/base.units)} versus $21.52 reported
 ${line('Real estate incl. land',moneyM(m.realty))+line('Other net assets less claims',moneyM(base.net-base.properties))+line('Adjusted net assets',moneyM(m.net))}
 <small>150.285M units including exchangeables</small>`
 $('sensitivity').innerHTML=[-.5,0,.5].map(s=>line((s>0?'+':'')+(s*100)+' bp across properties','$'+navCalc(s).unit.toFixed(2))).join('')
 for(const {a,value} of m.propertyRows) $('mark-'+a.id).textContent=moneyM(value)
 $('rateval').textContent=rate.toFixed(2)+'%'
 $('poolval').textContent=moneyM(residual)
 $('landval').textContent=moneyM(land)
}
function resetNAV(){rate=base.rate;residual=initialPool;land=base.land;overrides={};show(6)}
function valuationDesk(){
 const m=navCalc()
 return `<div class="row"><h1>Shadow NAV</h1><button onclick="resetNAV()">Reset assumptions</button></div>
 <p>Q3 sensitivity model · 29 September properties. Excludes Upper Canada. Uses reported net claims and estimated rental income where disclosures are incomplete.</p>
 <div class="grid"><section class="dark" id="summary"></section><section><details class="editModel"><summary>Adjust valuation assumptions</summary>
 ${[['Default cap rate','rate',4,11,.01,rate],['Undisclosed NOI pool · $M','pool',0,320,.01,residual],['Development land · $M','land',0,200,1,land]].map(([name,k,min,max,step,v])=>`<div class="row">${name}<output id="${k}val"></output></div><input aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${v}" oninput="${k==='pool'?'residual':k}=+this.value;updateNAV()">`).join('')}
 <small>Scenario only. Edits last until reload. Asset overrides replace the default.</small></details></section></div>
 <div class="grid"><section><h2>Income coverage</h2>${line('10 property figures at share',moneyM(reportedIncome))+line('Q3 cash NOI × 4',moneyM(base.quarter*4))}
 <small>The remaining 19 assets share a single estimated income pool. Seasonal effects, turnover and different reporting windows can distort it. No individual income allocation is shown for those assets.</small></section>
 <section><h2>Cap rate sensitivity</h2><div id="sensitivity"></div></section></div>
 <section><details><summary>Individual assumptions</summary><p>Set a cap rate for each disclosed asset. Values reflect ownership. St-Bruno uses forecast NOI.</p>
 ${m.propertyRows.filter(p=>p.a.noi).map(({a,income})=>`<div class="line"><div>${a.name}<small>${moneyM(income)} NOI · <span id="mark-${a.id}"></span></small></div><select aria-label="${a.name} rate" onchange="if(this.value)overrides['${a.id}']=+this.value;else delete overrides['${a.id}'];updateNAV()"><option value="">Default</option>${Array.from({length:29},(_,i)=>4+i*.25).map(v=>'<option '+(overrides[a.id]===v?'selected':'')+' value="'+v+'">'+v.toFixed(2)+'%</option>').join('')}</select></div>`).join('')}
 ${m.propertyRows.filter(p=>!p.a.noi).map(({a})=>'<span hidden id="mark-'+a.id+'"></span>').join('')}
 </details><details><summary>Reconcile to the filing</summary>Replace $5,236.2M of property value in $3,234.074M reported NAV with income divided by cap rates plus the land assumption. This preserves other assets and liabilities exactly once. The initial 7.13% rate is Primaris’s weighted year-one cap rate, not an independent appraisal. The undisclosed pool starts at four times quarterly cash NOI less attributable trailing property figures. See <a href="${sources[0][0]}" target="_blank" rel="noopener">MD&A pp. 19–21 and 68–69 ↗</a>.</details></section>`
}
