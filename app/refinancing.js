// September 2026 MD&A section 10.3, debt maturity table. CAD millions, weighted effective rates.
const maturitySchedule=[
 {year:'2026 remainder',debentures:0,mortgages:.967,rate:4.32},
 {year:'2027',debentures:250,mortgages:96.756,rate:4.69},
 {year:'2028',debentures:250,mortgages:32.587,rate:5.79},
 {year:'2029',debentures:300,mortgages:0,rate:6.37},
 {year:'2030',debentures:550,mortgages:0,rate:4.47},
 {year:'Thereafter',debentures:600,mortgages:85,rate:4.96}
]
const companyMaturities=maturitySchedule.slice(1,-1).map(row=>[row.year,row.debentures+row.mortgages])

function refinancingExposure(benchmark,rows=maturitySchedule.slice(1,-1)){
 let balance=0,existingAnnual=0
 return rows.map(row=>{
  const principal=row.debentures+row.mortgages
  balance+=principal
  existingAnnual+=principal*row.rate/100
  return {...row,principal,balance,breakEven:100*existingAnnual/balance,
   breakEvenSpread:Number.isFinite(benchmark)?Math.round(100*(100*existingAnnual/balance-benchmark)):null,
   shock:balance/100}
 })
}

function refinancingLadder(){
 const observation=publicData.bonds.rows.at(-1)
 const [date,five]=observation??[]
 const rows=refinancingExposure(five)
 const max=Math.max(...rows.map(row=>row.principal))
 return `<section class="materialDesk" aria-labelledby="refinancingHeading">
 <h2 id="refinancingHeading">Refinancing ladder</h2>
 <p>C${moneyM(rows[2].balance)} falls due in 2027–29 on the September 2026 schedule. The 2030 bucket adds C${moneyM(rows[3].principal)} at a ${rows[3].rate.toFixed(2)}% weighted rate.</p>
 <div class="refiRows">${rows.map(row=>`<div class="refiRow"><strong>${row.year}</strong>
 <div><span>${moneyM(row.principal)} due · ${row.rate.toFixed(2)}% existing rate</span>
 <i class="intelBar" style="width:${100*row.principal/max}%"></i>
 <small>${moneyM(row.debentures)} debentures · ${moneyM(row.mortgages)} mortgages</small></div>
 <div><strong>${row.breakEven.toFixed(2)}%</strong><small>Cumulative break-even${row.breakEvenSpread===null?'':' · '+row.breakEvenSpread+' bp over GoC'}</small></div>
 <div><strong>${moneyM(row.shock)}</strong><small>Added annual interest per +100 bp</small></div></div>`).join('')}</div>
 <p><small>${Number.isFinite(five)?'Five-year Government of Canada yield '+five.toFixed(2)+'% on '+date+'. ':'Five-year benchmark unavailable. '}
 Break-even equals the weighted existing rate across buckets refinanced through that year. Sensitivities assume full refinancing and full-year run rates, before fees, hedges or repayment. They use only disclosed debentures and mortgages.</small></p>
 <div class="materialSources">${publicLink(reports['2026Q3']+'#page=75','Primaris Q3 MD&A · debt maturity table')}
 ${publicLink(publicData.sources.bond,'Bank of Canada benchmark series')}</div></section>`
}
