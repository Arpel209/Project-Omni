const dealSources = ["https://www.oxfordproperties.com/lease/retail/southcentre-retail", "https://www.oxfordproperties.com/lease/retail/hillcrest-mall", "https://www.oxfordproperties.com/lease/retail/scarborough-town-centre", "https://cw-prod-amrgws-a-cd.cushwake.com/en/canada/properties/for-lease/retail/on/ottawa/100-bayshore-drive/bayshore-shopping-centre-l", "https://assets.cadillacfairview.com/m/5553641c15d80ac7/original/CF_1P_PoloPark_Sept25.pdf", "https://www.visitcalgary.com/things-to-do/shopping/malls/southcentre-mall", "https://www.connectcre.ca/stories/shindico-cadillac-fairview-to-sell-16-acre-polo-park-land-parcel/", "https://resource.oxfordproperties.com/LoImages/fly/57661_FLY.pdf#page=2", "https://resource.oxfordproperties.com/LoImages/fly/27110_FLY.pdf#page=2", "https://hillcrestmall.ca/", "https://bayshoreshoppingcentre.com/fr/about/", "https://dam.oxfordproperties.com/asset/2279b9d7-9d9c-4802-a4ff-12448cefd34e/OP_STC-Brochure_RET_EN_DIG_V1.pdf#page=2", "https://resource.oxfordproperties.com/LoImages/fly/57151_FLY.pdf#page=2", "https://resource.oxfordproperties.com/LoImages/fly/29810_FLY.pdf#page=2", "https://resource.oxfordproperties.com/LoImages/fly/29590_FLY.pdf#page=2"]
const dealMarkets = {"205": ["Halifax (CMA)", 536372, 544834, 304.8, 46.4, 44.4, 30.8], "462": ["Montréal (CMA)", 4572813, 4597837, 2383.8, 346.9, 321.8, 275.8], "505": ["Ottawa - Gatineau (CMA)", 1661966, 1700014, 855.9, 674.1, 181.8, 178.4], "529": ["Peterborough (CMA)", 148630, 149938, 77.2, 17.4, 17.1, 5.8], "532": ["Oshawa (CMA)", 482076, 493441, 256.0, 37.5, 32.4, 24.9], "535": ["Toronto (CMA)", 7109866, 7108874, 3770.7, 521.9, 472.1, 469.3], "537": ["Hamilton (CMA)", 862679, 871143, 444.9, 69.4, 58.3, 50.3], "539": ["St. Catharines - Niagara (CMA)", 493608, 503670, 238.8, 37.4, 29.7, 22.7], "541": ["Kitchener - Cambridge - Waterloo (CMA)", 699402, 701568, 395.1, 69.9, 48.5, 46.0], "543": ["Brantford (CMA)", 173380, 176307, 91.8, 16.4, 13.8, 10.9], "555": ["London (CMA)", 626875, 633002, 315.2, 54.3, 47.2, 40.4], "559": ["Windsor (CMA)", 484698, 488738, 241.9, 55.9, 36.2, 28.7], "595": ["Thunder Bay (CMA)", 133305, 133765, 67.0, 14.6, 9.8, 6.2], "602": ["Winnipeg (CMA)", 940010, 951758, 523.0, 92.3, 66.8, 46.6], "705": ["Regina (CMA)", 285039, 291187, 159.1, 26.2, 22.2, 15.4], "825": ["Calgary (CMA)", 1783661, 1836012, 1046.2, 147.9, 142.5, 137.4], "830": ["Red Deer (CMA)", 112959, 115273, 64.7, 12.9, 10.0, 6.5], "835": ["Edmonton (CMA)", 1641668, 1692385, 879.5, 127.9, 127.3, 98.4], "933": ["Vancouver (CMA)", 3081713, 3088036, 1700.8, 231.6, 223.7, 205.2], "935": ["Victoria (CMA)", 441961, 445090, 237.3, 43.4, 30.9, 27.9], "515": ["Pembroke (CA)", 24677, 24465], "562": ["Sarnia (CA)", 108798, 108986], "575": ["North Bay (CA)", 84475, 84834], "590": ["Sault Ste. Marie (CA)", 88334, 88307], "805": ["Medicine Hat (CA)", 82024, 82880], "850": ["Grande Prairie (CA)", 70308, 72120], "934": ["Squamish (CA)", 29381, 29752], "977": ["Fort St. John (CA)", 30613, 30862]}
const dealRegions = {"west-edmonton-mall-edmonton-ab": 835, "metropolis-at-metrotown-burnaby-bc": 933, "square-one-shopping-centre-mississauga-on": 535, "bramalea-city-centre-brampton-on": 535, "yorkdale-shopping-centre-toronto-on": 535, "vaughan-mills-vaughan-on": 535, "cf-chinook-centre-calgary-ab": 825, "cf-market-mall-calgary-ab": 825, "quartier-dix30-brossard-qc": 462, "cf-carrefour-laval-laval-qc": 462, "cf-toronto-eaton-centre-toronto-on": 535, "crossiron-mills-rocky-view-county-ab": 825, "scarborough-town-centre-scarborough-on": 535, "heartland-town-centre-mississauga-on": 535, "cf-polo-park-winnipeg-mb": 602, "cf-sherway-gardens-etobicoke-on": 535, "kingsway-mall-edmonton-ab": 835, "cf-fairview-mall-toronto-on": 535, "erin-mills-town-centre-mississauga-on": 535, "bayshore-shopping-centre-ottawa-on": 505, "coquitlam-centre-coquitlam-bc": 933, "cf-rideau-centre-ottawa-on": 505, "cf-markville-markham-on": 535, "southcentre-mall-calgary-ab": 825, "place-rosemere-rosemere-qc": 462, "cf-fairview-pointe-claire-pointe-claire-qc": 462, "cf-richmond-centre-richmond-bc": 933, "niagara-pen-centre-st-catharines-on": 539, "st-laurent-shopping-centre-ottawa-on": 505, "cf-masonville-place-london-on": 555, "st-vital-centre-winnipeg-mb": 602, "edmonton-city-centre-edmonton-ab": 835, "the-shops-at-pickering-city-centre-pickering-on": 535, "central-city-surrey-bc": 933, "promenade-shopping-centre-thornhill-on": 535, "londonderry-mall-edmonton-ab": 835, "hillcrest-mall-richmond-hill-on": 535, "toronto-premium-outlets-halton-hills-on": 535, "fairview-park-kitchener-on": 541, "core-shopping-centre-calgary-ab": 825, "marlborough-mall-calgary-ab": 825, "mic-mac-mall-dartmouth-ns": 205, "currents-of-windermere-edmonton-ab": 835, "cambridge-centre-cambridge-on": 541, "dixie-outlet-mall-mississauga-on": 535, "outlet-collection-at-niagara-niagara-on-the-lake-on": 539, "carrefour-du-nord-saint-jerome-qc": 462, "bower-place-red-deer-ab": 830, "place-vertu-saint-laurent-qc": 462, "cf-pacific-centre-vancouver-bc": 933, "oakville-place-oakville-on": 535, "cf-shops-at-don-mills-toronto-on": 535, "kildonan-village-shopping-centre-winnipeg-mb": 602, "carlingwood-shopping-centre-ottawa-on": 505, "lynden-park-mall-brantford-on": 543, "intercity-shopping-centre-thunder-bay-on": 595, "grasslands-regina-sk": 705, "north-hill-centre-calgary-ab": 825, "sherwood-park-mall-sherwood-park-ab": 835, "bonnie-doon-shopping-centre-edmonton-ab": 835, "northgate-shopping-centre-north-bay-on": 575, "prairie-mall-shopping-centre-grande-prairie-ab": 850, "parkland-mall-red-deer-ab": 830, "medicine-hat-plaza-medicine-hat-ab": 805, "st-albert-centre-st-albert-ab": 835, "lambton-mall-sarnia-on": 562, "cornwall-centre-regina-sk": 705, "billings-bridge-shopping-centre-ottawa-on": 505, "eglinton-square-shopping-centre-toronto-on": 535, "georgetown-market-place-georgetown-on": 535, "jane-finch-mall-toronto-on": 535, "the-bay-centre-victoria-bc": 935, "southland-mall-regina-sk": 705, "cloverdale-mall-toronto-on": 535, "station-mall-sault-ste-marie-on": 590, "westbrook-mall-calgary-ab": 825, "westmount-shopping-centre-london-on": 555, "royal-city-centre-new-westminster-bc": 933, "sheridan-centre-mississauga-on": 535, "gerrard-square-shopping-centre-toronto-on": 535, "tecumseh-mall-windsor-on": 559, "milton-mall-milton-on": 535, "elgin-centre-st-thomas-on": 555, "sierra-springs-airdrie-ab": 825, "cherryhill-village-mall-london-on": 555, "millstream-village-shopping-centre-victoria-bc": 935, "champlain-square-vancouver-bc": 933, "unity-square-centre-edmonton-ab": 835, "westgate-shopping-centre-maple-ridge-bc": 933, "dalhousie-station-shopping-centre-calgary-ab": 825, "terra-losa-shopping-centre-edmonton-ab": 835, "totem-mall-fort-st-john-bc": 977, "willowbrook-shopping-centre-langley-bc": 933, "dorval-crossing-oakville-on": 535, "merivale-mall-nepean-on": 505, "pembroke-mall-pembroke-on": 515, "south-oakville-centre-oakville-on": 535, "manulife-centre-toronto-on": 535, "shepard-regional-centre-calgary-ab": 825, "country-hills-village-shopping-centre-calgary-ab": 825, "hazeldean-mall-kanata-on": 505, "london-plaza-richmond-bc": 933, "brantford-commons-south-brantford-on": 543, "fleetwood-park-village-surrey-bc": 933, "holt-renfrew-centre-toronto-on": 535, "meadow-vale-shopping-centre-pitt-meadows-bc": 933, "parkway-centre-peterborough-on": 529, "laurentian-hills-plaza-kitchener-on": 541, "northland-calgary-ab": 825, "hylands-centre-london-on": 555, "alpine-centre-kitchener-on": 541, "squamish-station-squamish-bc": 934, "westside-marketplace-waterloo-on": 541, "galeries-le-gardeur-1981-repentigny-qc": 462, "kingfisher-square-hamilton-on": 537, "queens-common-shopping-centre-whitby-on": 532}

// [total trade area, annual CRU $M, period, thesis, transit, land, sources]
const dealFacts={
 'southcentre-mall-calgary-ab':[818000,210,'2024','Calgary gives Primaris a second leasing base alongside Sunridge. Sales clear the minimum by $110M, yet trail even the smallest recent comparator by $47M. Check what rent the planned 2028 Walmart backfill adds after landlord costs.','Anderson LRT is walkable. Verify direct station access.','4,193 stalls. Map parking obligations before assuming any pads can be sold.',[0,8,5]],
 'hillcrest-mall-richmond-hill-on':[1330000,110,'2025','The catchment exceeds every reference deal, yet annual sales clear the hurdle by just $10M. Compare shopper origins with Upper Canada before paying for new reach in York Region.','YRT, Viva and GO service. Confirm terminal access independently of future subway plans.','2,640 stalls. Establish which parcels and approvals would transfer with a stake.',[1,7,9]],
 'scarborough-town-centre-scarborough-on':[2580000,322,'period unconfirmed','Sales exceed four of the five reference deals. The hub and 18M reported visits support a regional draw. Price the retail interest separately and establish who controls expansion rights.','Existing transit hub. Oxford reports 26,000 daily riders. Future subway service excluded.','Adjacent residential development makes parcel boundaries and retained rights critical.',[2,11]],
 'cf-polo-park-winnipeg-mb':[875391,null,'','Winnipeg offers a catchment between St-Bruno and Upper Canada. CF reports $1,200 per ft² in its September 2025 sheet. Obtain actual annual sales for the reporting tenants before comparing with Oshawa.','Bus connections reported. Verify terminal location and rapid service.','A reported 16-acre land offering nearby could split redevelopment rights from mall ownership. Check title separately.',[4,6]],
 'bayshore-shopping-centre-ottawa-on':[null,null,'','A west Ottawa anchor could complement Place d’Orléans in the east. Map overlap by postal code. The primary market alone suggests scale, while annual sales remain the key missing financial test.','The centre identifies a bus terminal. Exclude future rail until service is verified.','Check parking structure costs and transit easements before valuing additional density.',[3,10]],
 'yorkdale-shopping-centre-toronto-on':[null,1400,'period unconfirmed','Sales dwarf the reference deals. Test whether even a minority stake could offer control at a manageable price.',null,null,[12]],
 'square-one-shopping-centre-mississauga-on':[null,635,'2024','The sales base exceeds the largest comparator by $304M. Separate the mall cash flow from the mixed-use project before sizing a stake.',null,'Confirm what portion of the 130-acre plan would transfer.',[13]],
 'kingsway-mall-edmonton-ab':[null,168,'2024','Historical sales clear the hurdle. Use this Edmonton transaction as a lower-volume precedent and check current ownership before reopening the file.',null,null,[14]]
}
const dealBench=[['Upper Canada',1013300,14.4,271,23],['St-Bruno',860000,6.4,294,15],['Lime Ridge',806200,14.8,257,19],['Southgate',1020300,29,331,48],['Oshawa',638800,21,263,27]]
const mandateURL='https://s205.q4cdn.com/303814843/files/doc_financials/2026/q3/Primaris-REIT-Investor-Presentation-Q3-2026-FINAL.pdf#page=9'
function dealSummary(r){
 const [trade,sales]=dealFacts[r.id]||[]
 return (sales?'$'+fmt(sales)+'M CRU':'Sales open')+' · '+(trade?fmt(trade)+' trade area':cleanHTML(dealMarkets[dealRegions[r.id]]?.[0]||'Market open'))
}
function dealChart(){
 const bar=(name,value,click='')=>'<button class="dealBar" '+(click?'onclick="'+click+'"':'disabled')+'><span>'+cleanHTML(name)+'</span><i><b style="width:'+100*(value||0)/350+'%"></b></i><strong>'+(value?'$'+value+'M':'Open')+'</strong></button>'
 return '<section class="dealChart"><em>Strategy / Annual CRU sales</em><h2>Which malls match recent purchases?</h2><p>Primaris looks for more than $100M in annual commercial retail unit sales. The five purchases below ranged from $257M to $331M. Select a mall to inspect its evidence.</p>'+
 [...leadSet].sort((a,b)=>(dealFacts[b.id]?.[1]||0)-(dealFacts[a.id]?.[1]||0)).map(r=>bar(r.name,dealFacts[r.id]?.[1],'openRival('+rivals.indexOf(r)+')')).join('')+
 '<small>Vertical mark · $100M threshold. Open means no comparable annual figure. Leasing sheets cover different periods.</small><details><summary>Five Primaris purchases · $271M median</summary>'+dealBench.map(([name,pop,g,s,c])=>bar(name,s)+'<small>'+fmt(pop)+' people · +'+g+'% forecast growth · '+c+'% site coverage</small>').join('')+'<p>Growth covers 2024–35. Site coverage is the building footprint share. Southgate figures describe the whole centre, acquired at 50%.</p>'+sourceLink(mandateURL,'Primaris Q3 2026 · p. 9')+'</details></section>'
}
const rivalsByRegion=new Map()
for(const r of rivals){
 if(!r.area)continue
 const region=dealRegions[r.id]
 if(!rivalsByRegion.has(region))rivalsByRegion.set(region,[])
 rivalsByRegion.get(region).push(r)
}
for(const group of rivalsByRegion.values())group.sort((a,b)=>b.area-a.area)
const shopAssetsWithMix=shopAssets.filter(a=>tenantSets.get(a)?.size)
function strategyProfile(r){
 const [trade,sales,year,thesis,rail,land,links=[]]=dealFacts[r.id]||[]
 const [region,base,pop,jobs,...top]=dealMarkets[dealRegions[r.id]]||[]
 const peer=closestTenantMix(shopAssetsWithMix,a=>comparable(a,r))?.[0]
 const shared=peer?census.filter(g=>g.sites.has(peer)&&r.brands.has(g.key)):[]
 const local=rivalsByRegion.get(dealRegions[r.id])||[]
 const rival=local.find(a=>a!==r)
 const position=r.area&&local.length>1?'Ranked '+(1+local.indexOf(r))+' of '+local.length+' by reported area among tracked external centres in '+cleanHTML(region)+'. '+(r===local[0]?'Check whether its size advantage over ':'Compare sales and shopper draw with ')+cleanHTML(rival.name)+' ('+fmt(rival.area)+' ft²).':'Local size ranking unavailable. Confirm regional draw with shopper origins.'
 const row=(title,body,state='Open')=>'<div class="dealTest"><strong>'+title+'</strong><b>'+state+'</b><p>'+body+'</p></div>'
 const regionText=pop?cleanHTML(region)+' · '+fmt(pop)+' residents, '+(pop>=base?'+':'')+((pop/base-1)*100).toFixed(2)+'% from July 2024 to July 2025. ':''
 
 return '<em>Strategic fit · Dec 2026 review</em><p>'+(thesis||(r.format?'Potential format mismatch. Verify enclosed retail share before pursuing a dominant enclosed mall thesis. ':r===local[0]&&local.length>1?'A local scale candidate. Test whether sales leadership supports that position. ':'Regional dominance remains unproven. ')+position)+'</p>'+
 '<h3>Primaris acquisition criteria</h3>'+
 row('Annual CRU sales > $100M',sales?'$'+fmt(sales)+'M · '+year+' · $'+Math.abs(sales-271)+'M '+(sales>271?'above':'below')+' the five-deal median.':'Request trailing annual sales by reporting unit. Floor area and sales per foot alone cannot establish this.',sales?(sales>100?'Above':'Below'): 'Open')+
 row('Trade area > 200,000',trade?fmt(trade)+' people. '+(r.name==='Southcentre Mall'?'Oxford’s brochure lists 941,784. Boundaries or dates may differ.':r.name==='Hillcrest Mall'?'Brochure lists 1,379,218. Use the lower web figure.':''):r.name==='Bayshore Shopping Centre'?'1.015M in the primary area. Confirm the total catchment definition.':'Obtain a mapped total trade area. Metro boundaries can miss out-of-town shoppers.',trade?(trade>200000?'Above':'Below'):r.name==='Bayshore Shopping Centre'?'Partial':'Open')+
 row('Growing catchment',regionText+'Check the 2024–35 forecast for the actual trade area.',pop?'Regional':'Open')+
 row('Diversified economy',jobs?'Three largest reported industries account for '+(top.reduce((a,b)=>a+b,0)*100/jobs).toFixed(1)+'% of regional jobs. Higher concentration can expose shoppers to common shocks.':'Check dependence on major local employers and industries.',jobs?'Regional':'Open')+
 row('Rapid transit',rail||'Verify an on-site bus terminal or adjacent rail station.',rail?'Context':'Open')+
 row('Excess land',land||'Check site coverage, parcel ownership and parking covenants.',land?'Context':'Open')+
 '<p>'+links.map((n,i)=>sourceLink(dealSources[n],['Property','Supporting evidence','Transit'][i])).join(' · ')+'</p><small>'+sourceLink(mandateURL,'Mandate')+' · '+sourceLink('https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710014801','Regional population')+' · '+sourceLink('https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410046702','Jobs · 3 months to Nov 2026')+'</small>'+
 '<h3>Portfolio overlap</h3>'+(thesis?'<p>'+position+'</p>':'')+'<p>'+(shared.length?cleanHTML(peer.name)+' has the closest directory mix among '+shopAssetsWithMix.length+' tracked Primaris properties. '+shared.length+' of '+r.brands.size+' labels match, including '+shared.slice(0,4).map(g=>cleanHTML(g.name)).join(', ')+'. Existing leasing relationships may help. Check rent concentration before counting synergies.':'Insufficient shared directory evidence to identify a leasing advantage.')+'</p>'
}

// Append reviewed entries with their source and review date. Preserve earlier observations.
const acquisitionReviews={
 'southcentre-mall-calgary-ab':{
  scope:'Test a full mall purchase. Check the legal owner and confirm which retail parcels, parking rights and Walmart obligations would transfer.',
  economics:'Request trailing NOI, occupancy, tenant sales concentration, landlord work and pre-opening cash costs. Underwrite the 2028 anchor separately until rent commencement and capital commitments are known.',
  buyers:[
   ['KingSett Capital','Its reported half-interest purchase at CF Market Mall provides a Calgary enclosed-mall precedent. Check investment mandate and appetite for a controlling interest.',refs.e3],
   ['Westcliff','Its Kingsway purchase provides an Alberta enclosed-mall precedent. Verify transaction capacity and any interest in Calgary.',refs.b2]
  ],
  reviews:[['2026-12-31','Baseline','Walmart announced a 2028 opening. Verify lease economics and landlord commitments before adding income to the model. The review has no verified sale mandate.',refs.d1]],
  up:'A property-specific sale mandate and a funded anchor plan with verified stabilized NOI.',
  down:'Landlord costs or weak rent economics erode the post-opening yield, or the sale perimeter excludes key operating rights.'
 },
 'hillcrest-mall-richmond-hill-on':{
  scope:'Test both owners selling together and a single-owner stake sale. Verify exact interests, consent rights, any right of first refusal, management fees and capital-call terms.',
  economics:'Verify CRU sales definitions, occupancy, anchor lease expiries and NOI at share. Compare shopper origins and tenant overlap with Upper Canada before assuming a broader footprint.',
  buyers:[
   ['Montez','The existing co-owner is a candidate for consolidation. Verify its stake and rights. Ownership alone does not establish willingness to buy.',refs.c1],
   ['KingSett Capital','The Cadillac Fairview half-interest deals provide a precedent for buying institutional stakes in Canadian malls. Confirm compatibility with governing rights at Hillcrest.',refs.e3]
  ],
  reviews:[['2026-12-31','Baseline','Public owner context names Oxford and Montez. The review has no verified transfer rights, seller mandate or stake for sale.',refs.c1]],
  up:'A defined stake with governance and operating rights that justify the purchase price.',
  down:'A partner purchase right or capital-call exposure leaves PMZ paying for cash flow with limited influence or exit options.'
 },
 'cf-polo-park-winnipeg-mb':{
  scope:'Price the existing retail interest separately from the nearby redevelopment land. Verify legal parcel boundaries, easements and who controls future work.',
  economics:'Reconcile the September 2025 productivity disclosure to the reporting tenant set. Obtain trailing annual CRU sales and NOI, occupancy, anchor expiries and standalone capital needs.',
  buyers:[
   ['KingSett Capital','Its other CF partnership transactions show a precedent for a non-controlling stake. Confirm whether CF would offer similar rights in Winnipeg.',refs.e3],
   ['Leyad','The reported St. Vital acquisition is evidence of local operating exposure. Test purchase capacity and competitive overlap for a second major mall.',refs.c4]
  ],
  reviews:[['2026-12-31','Baseline','Reporting on a nearby 16-acre land offering warrants checking the mall perimeter and access rights. The review has no verified sale mandate for the mall.',dealSources[6]]],
  up:'A defined mall perimeter with operating control, verified annual sales above the PMZ hurdle and a workable standalone capital plan.',
  down:'Land or access rights are tied to another transaction, or a passive stake offers little control over material capital work.'
 },
 'scarborough-town-centre-scarborough-on':{
  scope:'Test a co-investment or partial stake. Confirm seller identity, management rights and separation of the retail interest from surrounding expansion rights.',
  economics:'The leasing evidence gives annual CRU sales of $322M with the period unconfirmed. Verify the reporting period, leased occupancy, anchor exposure and retail-only NOI before estimating value.',
  buyers:[
   ['KingSett Capital','Prior half-interest deals with Cadillac Fairview establish a Canadian mall stake precedent. Verify availability of a comparable structure.',refs.e3],
   ['Existing co-owner','Check whether a co-owner can consolidate ownership and whether transfer rights constrain outside buyers.',refs.e4]
  ],
  reviews:[['2026-12-31','Baseline','Reported Oxford and AIMCo ownership provides two parties to research. The retail perimeter and willingness to sell remain open.',refs.e4]],
  up:'A clearly defined retail interest with rights to operate or jointly govern the mall.',
  down:'An oversized equity requirement or material transit and development obligations outside the underwriting.'
 },
 'bayshore-shopping-centre-ottawa-on':{
  scope:'Check the current legal owner, stake available, parking structure obligations and transit easements. Verify whether redevelopment rights would transfer.',
  economics:'Prior stake pricing offers a historical transaction reference. Obtain current NOI, occupancy, anchor lease exposure and annual CRU sales before using it as a valuation anchor.',
  buyers:[
   ['Westcliff','The Kingsway transaction establishes an enclosed-mall precedent. Confirm whether it would consider the Ottawa market and this ticket size.',refs.b2]
  ],
  reviews:[['2026-12-31','Baseline','An earlier stake transaction provides pricing context. The review has no confirmed new mandate or current appraisal.',refs.c2]],
  up:'A new seller mandate supported by current mall-level income and a funded capital plan.',
  down:'Current income or structural capital needs imply a materially lower value than the historical transaction context.'
 }
}
function diligenceBrief(r){
 const review=acquisitionReviews[r.id]
 if(!review)return ''
 const refsForOwner=r.record?.[4]||[]
 return `<div class="diligenceBrief"><h3>Due diligence brief</h3>
 ${line('Reported ownership context',cleanHTML(r.record[0]))}
 <p>${refsForOwner.map((id,index)=>sourceLink(refs[id],index?'Supporting source '+index:'Ownership context')).join(' · ')}</p>
 <h4>Deal structure</h4><p>${review.scope}</p>
 <h4>Income, tenants and capital</h4><p>${review.economics}</p>
 <details><summary>Who else could buy?</summary><p>These are buyer hypotheses based on ownership or past transactions. Bid interest is unverified.</p>
 ${review.buyers.map(([name,reason,url])=>`<p><strong>${name}</strong> · ${reason} ${sourceLink(url,'Evidence')}</p>`).join('')}
 <button type="button" onclick="inspect(4)">Compare PMZ with listed REITs →</button></details>
 <details><summary>Thesis tracker · ${review.reviews.at(-1)[0]}</summary>
 <p><strong>Move up</strong> · ${review.up}</p><p><strong>Move down</strong> · ${review.down}</p>
 ${review.reviews.slice().reverse().map(([date,status,observation,url])=>`<p><small>${date} · ${status}</small><br>${observation} ${sourceLink(url,'Source')}</p>`).join('')}</details></div>`
}
