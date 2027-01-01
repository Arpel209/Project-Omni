// Geometry and unit facts are scoped to a cited floor and plan date.
const floorMalls=[
 ...shopAssets.map(a=>({id:a.id,name:a.name,city:a.city,asset:a})),
 ...rivals.filter(r=>Object.hasOwn(floorPlans,r.id)).map(r=>({id:r.id,name:r.name,city:r.province,rival:r}))
].sort((a,b)=>a.name.localeCompare(b.name))
let floorMallId='pmz-dufferin-mall', floorLevelId='', floorStoreIndex=-1, floorQuery='', floorZoom=1
let floorView='auto',floorFilter='all',floorExpanded=false

function openFloorPlans(id){
 if(id!==floorMallId){
  floorMallId=id
  floorLevelId=''
  floorStoreIndex=-1
  floorQuery=''
  floorFilter='all'
  floorZoom=1
  floorView='auto'
 }
 show(16)
}

function floorMall(){
 return floorMalls.find(m=>m.id===floorMallId)||floorMalls[0]
}

function floorEntry(){
 return floorPlans[floorMall().id]||{}
}

// Recover separately dated suites from the existing leasing-plan register.
function historicalLevels(id){
 const levels=floorPlans[id]?.levels||[]
 return (publicData.properties[id]?.leases||[]).flatMap((plan,i)=>levels.flatMap(level=>{
  const recorded=new Set((level.units||[]).map(unit=>unit[0]))
  const extra=plan.rows.filter(([suite,,description])=>
   description.split(' · ')[0]===level.label&&!recorded.has(suite))
  if(!extra.length)return []
  return [{id:'archive-'+i+'-'+level.id,label:level.label+' · '+plan.date,source:plan.source,
   date:plan.date,historical:true,units:extra.map(([suite,name,,area])=>[suite,name,area,'Historical lease plan',null])}]
 }))
}
const floorHistory=new Map(floorMalls.map(mall=>[mall.id,historicalLevels(mall.id)]))
function mallLevels(){
 return [...(floorEntry().levels||[]),...(floorHistory.get(floorMall().id)||[])]
}
function selectedFloor(){
 const levels=mallLevels()
 return levels.find(level=>level.id===floorLevelId)||levels[0]
}

function setFloor(id){
 floorLevelId=id
 floorStoreIndex=-1
 floorZoom=1
 if(floorView==='operator')floorView='auto'
 refreshFloorPlans('floor-level-'+id)
}

function setFloorView(view){
 floorView=view
 refreshFloorPlans('floor-view-'+view)
}

function floorPlanButton(id){
 return Object.hasOwn(floorPlans,id)?`<button type="button" onclick="openFloorPlans('${id}')">Explore floor plans →</button>`:''
}

function directoryForFloorMall(mall){
 if(mall.asset)return rosters[mall.id][0]
 return dirURL(mall.rival)
}

const floorDirectories=new Map(competition.rows.filter(([id])=>Object.hasOwn(floorPlans,id))
 .map(([id,,,,,,indices])=>[id,indices.map(i=>competition.names[i].replace(/-/g,' '))]))
const floorStoreCache=new Map()

// Operator-generated slugs sometimes repeat the mall name before the tenant name.
const sitemapMallPrefixes={
 'pmz-dufferin-mall':'dufferinmall dufferin mall',
 'pmz-devonshire-mall':'devonshire devonshire mall',
 'pmz-kildonan-place':'kildonan kildonan place',
 'pmz-lansdowne-place':'lansdowne lansdowne place',
 'pmz-medicine-hat':'medicinehat medicine hat mall',
 'pmz-new-sudbury':'sudburycentre new sudbury centre',
 'pmz-orchard-park':'orchardpark orchard park',
 'pmz-park-place':'parkplace park place',
 'pmz-peter-pond':'peterpond peter pond mall',
 'pmz-place-dorleans':'pdo place d orleans',
 'pmz-place-du':'pdr place du royaume',
 'pmz-quinte-mall':'quinte quinte mall',
 'pmz-regent-mall':'regentmall regent mall',
 'pmz-stone-road':'stoneroadmall stone road mall',
 'pmz-sunridge-mall':'sunridgemall sunridge mall',
 'pmz-cataraqui':'cataraquicentre cataraqui centre',
 'pmz-grant':'grantpark grant park shopping centre'
}
function directoryStoreKey(name){
 const base=name.replace(/\s+(?:new location|coming soon|opening soon|now open|revised hours)$/i,'')
 const key=brandKey(base)
 const canonical=aliases[key]||base
 return /^(?:aw|andw|aandw)$/.test(key)?'aw':brandKey(canonical.replace(/&|\band\b/gi,''))
}
function sitemapTenantName(id,name){
 const prefix=sitemapMallPrefixes[id]
 return prefix&&name.toLowerCase().startsWith(prefix+' ')?name.slice(prefix.length+1):name
}
function sitemapListings(mall){
 if(!mall.asset||!directories[mall.id])return []
 const [,,rows=[]]=feeds[mallKey(mall.asset)]||[]
 return rows.flatMap(([url,,name])=>{
  try{
   const link=new URL(url)
   if(link.protocol==='https:'&&link.hostname.replace(/^www\./,'')===directories[mall.id]&&
    !link.username&&!link.password&&/\/(?:stores|store|boutiques|boutique|shops)\/[^/]+/i.test(link.pathname)){
    return [{name:sitemapTenantName(mall.id,name),listing:link.href,origin:'Operator sitemap'}]
   }
  }catch{/* Skip unrecognized links. */}
  return []
 })
}
function floorStores(){
 if(floorStoreCache.has(floorMallId))return floorStoreCache.get(floorMallId)
 const mall=floorMall()
 const fromPlan=mallLevels().flatMap(floor=>(floor.units||[]).map(unit=>{
  const [suite,name,area,kind,shape]=unit
  return {floor,suite,name,area,kind,shape,key:brandKey(name)}
 }))
 const directory=mall.asset?rosters[mall.id][1]:floorDirectories.get(mall.id)||[]
 const sitemap=sitemapListings(mall)
 const recorded=new Set()
 const fromDirectory=[]
 const add=(name,origin,listing)=>{
  const key=directoryStoreKey(name)
  if(!key||recorded.has(key))return
  recorded.add(key)
  fromDirectory.push({name,key,origin,listing})
 }
 for(const name of directory)add(name,'Reviewed directory')
 for(const {name,origin,listing} of sitemap)add(name,origin,listing)
 // Retain a directory observation even when an archived suite uses the same tenant label.
 // Where an active indexed plan already has the tenant, expose directory evidence on that plan row.
 const currentPlanKeys=new Set(fromPlan.filter(store=>!store.floor.historical).map(store=>directoryStoreKey(store.name)))
 const indexed=[...fromPlan,...fromDirectory.filter(store=>!currentPlanKeys.has(store.key))].map((store,i)=>({...store,i}))
 floorStoreCache.set(floorMallId,indexed)
 return indexed
}

function floorListing(store,mall){
 if(store.listing)return publicLink(store.listing,'Operator sitemap listing')
 if(!mall.asset)return ''
 const rows=feeds[mallKey(mall.asset)]?.[2]||[]
 const name=brandKey(mall.name)
 const short=mall.id.slice(4).replace(/[^a-z0-9]/g,'')
 const accepted=new Set([store.key,name+store.key,short+store.key,short+name+store.key])
 const matches=rows.filter(row=>accepted.has(brandKey(row[2])))
 if(matches.length!==1)return ''
 const url=matches[0][0]
 // Reuse the already collected mall listing only when the operator host matches.
 try{
  const host=new URL(url).hostname.replace(/^www\./,'')
  return host===directories[mall.id]?publicLink(url,'Store profile · hours and contact'):''
 }catch{return ''}
}

function floorBrandKey(store){
 const key=brandKey(store.name)
 return brandKey(aliases[key]||store.name)
}

function floorStoreDetails(store,all){
 if(!store)return '<p>Select a store or a suite to see its details.</p>'
 const mall=floorMall(),brand=floorBrandKey(store)
 const listed=mall.asset&&reviewedByMall.get(mall.asset)?.some(item=>item.key===brand)
 const match=countBrands(shopAssets).find(group=>group.key===brand)
 const contact=floorEntry().contacts?.[store.key]
 const others=all.filter(unit=>unit.floor&&unit.floor!==store.floor&&unit.suite===store.suite&&unit.key===store.key)
 return `<h3>${cleanHTML(store.name)}</h3>
 ${store.floor?line('Suite',cleanHTML(store.suite))+line('Floor',cleanHTML(store.floor.label))+
  line('Published area',store.area==null?'Unavailable':fmt(store.area)+' ft²')+
  line('Use on plan',cleanHTML(store.kind))+
  `<p>${store.floor.historical?'Historical plan · ':''}${store.floor.date?'Plan dated '+store.floor.date+' · ':''}${publicLink(store.floor.source,'Original floor sheet')}</p>`
  :`<p>${cleanHTML(store.origin||'Directory listing')}. Suite, floor and area are unverified.</p>`}
 ${listed?'<p>Also listed in Omni’s reviewed mall directory.</p>':''}
 ${others.map(unit=>`<button type="button" onclick="chooseFloorStore(${unit.i})">Same suite on ${cleanHTML(unit.floor.label)} →</button>`).join('')}
 ${match?`<p>${match.sites.size} of ${shopAssets.length} tracked malls list this brand.
  <button type="button" onclick="goBrands('${brand}')">View footprint →</button></p>`:''}
 ${contact?.[1]?line('Directory phone',cleanHTML(contact[1])):''}
 <p>${contact?publicLink(contact[0],'Store profile · hours and contact'):floorListing(store,mall)} ${publicLink(directoryForFloorMall(mall),'Mall directory')}</p>`
}

function chooseFloorStore(index){
 const all=floorStores(),store=all[index]
 if(!store)return
 floorStoreIndex=index
 if(store.floor&&(selectedFloor()!==store.floor||(hasFloorOutline(store)&&activeFloorView()!=='outline'))){
  floorLevelId=store.floor.id
  floorZoom=1
  floorView=hasFloorOutline(store)?'outline':'auto'
  refreshFloorPlans('floor-store-name')
  return
 }
 const detail=$('floor-store-name')
 detail.innerHTML=floorStoreDetails(store,all)
 $('floorWorkspace').querySelectorAll('[data-store-index]').forEach(target=>
  target.setAttribute('aria-pressed',String(Number(target.dataset.storeIndex)===index)))
 detail.focus()
}

const floorFilters={all:'Whole mall',level:'Selected floor',mapped:'Clickable units',directory:'Floor unknown'}
function floorResults(all){
 const query=brandKey(floorQuery),active=selectedFloor()
 const matching=all.filter(unit=>
  (floorFilter==='all'||(floorFilter==='level'&&unit.floor&&unit.floor===active)||
   (floorFilter==='mapped'&&hasFloorOutline(unit))||(floorFilter==='directory'&&!unit.floor))&&
  (!query||brandKey([unit.name,unit.suite||'',unit.kind||''].join(' ')).includes(query)))
 const groups=[
  ['Selected floor',matching.filter(unit=>unit.floor&&unit.floor===active)],
  ['Other indexed floors',matching.filter(unit=>unit.floor&&unit.floor!==active&&!unit.floor.historical)],
  ['Historical suites',matching.filter(unit=>unit.floor&&unit.floor!==active&&unit.floor.historical)],
  ['Directory · floor unknown',matching.filter(unit=>!unit.floor).sort((a,b)=>a.name.localeCompare(b.name,'en-CA'))]
 ]
 const list=groups.filter(([,rows])=>rows.length).map(([heading,rows])=>`<div class="floorResultGroup">
 <h3>${heading} <span>${fmt(rows.length)}</span></h3>
 ${rows.map(store=>`<button class="line" type="button" data-store-index="${store.i}"
 aria-pressed="${store.i===floorStoreIndex}" onclick="chooseFloorStore(${store.i})"><div>
 ${cleanHTML(store.name)}<small>${store.floor?cleanHTML((store.floor.historical?'Historical · ':'')+store.floor.label+' · '+store.suite):cleanHTML(store.origin)+' · floor unverified'}</small></div>
 ${store.area!=null?'<span>'+fmt(store.area)+' ft²</span>':'<span aria-hidden="true">›</span>'}</button>`).join('')}</div>`).join('')
 return `<p class="floor-results-count" role="status">${fmt(matching.length)} ${query?'matching stores and suites':'stores and suites'} · ${floorFilters[floorFilter]}</p>
 <div class="floor-store-list">${list||'<p>No matching stores or suites.</p>'}</div>`
}

function searchFloorStores(value){
 floorQuery=value
 $('floorResults').innerHTML=floorResults(floorStores())
}
function filterFloorStores(value){
 floorFilter=value
 searchFloorStores(floorQuery)
}
function toggleFloorExpanded(){
 floorExpanded=!floorExpanded
 $('floorWorkspace').classList.toggle('floorExpanded',floorExpanded)
 $('floorExpand').setAttribute('aria-expanded',String(floorExpanded))
 $('floorExpand').textContent=floorExpanded?'Side-by-side view':'Expand map'
}

const floorPointList=/^\d+(?:\.\d+)?,\d+(?:\.\d+)?(?: \d+(?:\.\d+)?,\d+(?:\.\d+)?){2,}$/
const hasFloorOutline=store=>floorPointList.test(store.shape||'')
function floorUnitCategory(store){
 if(/vacant|unknown|historical/i.test(store.kind)||store.name==='Unknown on plan')return 'Unconfirmed use'
 if(/anchor/i.test(store.kind))return 'Anchor'
 if(/food/i.test(store.kind))return 'Food'
 if(/kiosk/i.test(store.kind))return 'Kiosk'
 if(/office|service/i.test(store.kind))return 'Office or service'
 return 'Retail'
}
function floorGeometry(floor,stores){
 if(!floor.extent)return ''
 const [width,height]=floor.extent
 const drawn=stores.filter(store=>store.floor===floor&&hasFloorOutline(store))
 const categories=[...new Set(drawn.map(floorUnitCategory))]
 return `<div class="floor-map-tools" role="group" aria-label="Map zoom">
 <button type="button" aria-label="Zoom out" onclick="zoomFloor(-1)">−</button>
 <output id="floorZoomLevel">${Math.round(floorZoom*100)}%</output>
 <button type="button" aria-label="Zoom in" onclick="zoomFloor(1)">+</button>
 <button type="button" onclick="zoomFloor(0)">Fit floor</button></div>
 <div class="floor-map-scroll" tabindex="0" aria-label="Scrollable floor plan">
 <svg id="nativeFloor" width="${floorZoom*100}%" viewBox="0 0 ${width} ${height}" aria-label="${cleanHTML(floor.label)} plan">
 <defs><pattern id="floorHatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 6 0" stroke="var(--muted)" stroke-opacity=".4"/></pattern></defs>
 ${floor.base.filter(([,shape])=>floorPointList.test(shape)).map(([kind,shape])=>
  `<polygon class="${kind==='hall'?'floor-hall':'floor-outline'}" points="${shape}"></polygon>`
 ).join('')}
 ${drawn.map(store=>{
  const points=store.shape.split(' ').map(point=>point.split(',').map(Number))
  const cx=points.reduce((sum,p)=>sum+p[0],0)/points.length
  const cy=points.reduce((sum,p)=>sum+p[1],0)/points.length
  const wide=Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))
  const tall=Math.max(...points.map(p=>p[1]))-Math.min(...points.map(p=>p[1]))
  const showName=wide>=Math.max(58,store.name.length*5.5)&&tall>=32
  const showSuite=wide>=Math.max(26,store.suite.length*5.5)&&tall>=19
  const category=floorUnitCategory(store)
  return `<g class="floor-unit" data-category="${category}" tabindex="0" role="button"
   data-store-index="${store.i}" aria-pressed="${store.i===floorStoreIndex}"
   aria-label="${cleanHTML(store.name+' · suite '+store.suite)}" onclick="chooseFloorStore(${store.i})"
   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();chooseFloorStore(${store.i})}">
   <title>${cleanHTML(store.name+' · Suite '+store.suite+(store.area!=null?' · '+fmt(store.area)+' ft²':''))}</title><polygon points="${store.shape}"></polygon>
   ${showName?`<text x="${cx}" y="${cy-4}" class="floor-tenant-label">${cleanHTML(store.name)}</text>`:''}
   ${showSuite?`<text x="${cx}" y="${cy+(showName?8:0)}" class="floor-suite-label">${cleanHTML(store.suite)}</text>`:''}</g>`
 }).join('')}</svg></div>
 ${categories.length?`<ul class="floorLegend" aria-label="Plan legend">${categories.map(category=>`<li data-category="${category}"><i aria-hidden="true"></i>${category}</li>`).join('')}</ul>`:''}
 <p class="floor-caption">${drawn.length} clickable outlines from the dated sheet. Untraced space has no store assignment here.</p>`
}

function zoomFloor(direction){
 floorZoom=direction?Math.min(4,Math.max(1,floorZoom+direction*.5)):1
 $('nativeFloor').setAttribute('width',floorZoom*100+'%')
 $('floorZoomLevel').textContent=Math.round(floorZoom*100)+'%'
}

function canShowFloorFrame(url){
 return /^https:\/\/[^\s]+$/i.test(url||'')&&
  /^https?:$/.test(window.location?.protocol||'')&&window.navigator?.onLine!==false
}

function floorFrame(url,title){
 return `<iframe src="${cleanHTML(url)}" title="${cleanHTML(title)}" loading="lazy"
  referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>`
}

function operatorFloorMap(url){
 if(!url)return ''
 const operator=publicLink(url,'Open the operator map in a new tab')
 return `<div class="operator-map"><p>${operator}</p>
 ${canShowFloorFrame(url)?floorFrame(url,'Operator’s interactive mall map'):
  '<p>The operator map needs an internet connection. The store list and saved outlines are available here.</p>'}
 </div>`
}

function publishedFloor(floor){
 return canShowFloorFrame(floor.source)?`<div class="operator-map">${floorFrame(floor.source,'Published plan for '+floor.label)}</div>`:
  '<p>The published sheet needs an internet connection.</p>'
}

function activeFloorView(){
 const floor=selectedFloor(),operator=floorEntry().operator
 if(floorView==='operator'&&operator)return 'operator'
 if(floorView==='outline'&&floor?.extent)return 'outline'
 if(!floor)return operator?'operator':'unavailable'
 if(floorView==='published')return 'published'
 if(floor.extent)return 'outline'
 if(canShowFloorFrame(floor.source))return 'published'
 return floor.extent?'outline':'published'
}

function floorCanvas(floor,all){
 const operator=floorEntry().operator,view=activeFloorView()
 const levelButtons=mallLevels().map(level=>
  `<button id="floor-level-${cleanHTML(level.id)}" type="button" aria-pressed="${level===floor&&view!=='operator'}"
    onclick="setFloor('${cleanHTML(level.id)}')">${cleanHTML(level.label)}</button>`
 ).join('')
 const mode=(key,label)=>`<button id="floor-view-${key}" type="button" aria-pressed="${view===key}" onclick="setFloorView('${key}')">${label}</button>`
 return `<div class="floor-canvas">
 ${levelButtons?`<div class="chips floor-levels" role="group" aria-label="Select a floor">${levelButtons}</div>`:''}
 <div class="chips floor-levels" role="group" aria-label="Map view">
 ${floor?mode('published','Original plan'):''}${operator?mode('operator','Operator map'):''}
 ${floor?.extent?mode('outline','Clickable outlines'):''}
 <button id="floorExpand" type="button" onclick="toggleFloorExpanded()" aria-expanded="${floorExpanded}">${floorExpanded?'Side-by-side view':'Expand map'}</button></div>
 ${view==='operator'?operatorFloorMap(operator):floor?`<p class="floor-source">${floor.date?'Plan dated '+floor.date+' · ':''}
 ${publicLink(floor.source,'Open original plan in a new tab')}${operator?' · '+publicLink(operator,'Operator map'):''}</p>
 ${view==='outline'?floorGeometry(floor,all):publishedFloor(floor)}`:''}
 ${view==='unavailable'?`<p>A floor plan is unavailable. ${publicLink(directoryForFloorMall(floorMall()),'View the directory')}</p>`:''}</div>`
}

function floorWorkspace(){
 const floor=selectedFloor(),all=floorStores()
 const store=all[floorStoreIndex],located=all.filter(item=>item.floor&&!item.floor.historical).length
 const dated=all.filter(item=>item.floor?.historical).length,clickable=all.filter(hasFloorOutline).length
 return `${floorCanvas(floor,all)}
 <div class="floor-inspector">
 <div id="floor-store-name" class="floor-store-detail" tabindex="-1" aria-live="polite">${floorStoreDetails(store,all)}</div>
 <div class="floorCoverage" aria-label="Store coverage"><span><b>${located}</b> indexed suites</span>
 <span><b>${clickable}</b> clickable outlines</span><span><b>${all.length-located-dated}</b> directory entries</span>${dated?`<span><b>${dated}</b> historical suites</span>`:''}</div>
 <div class="floorSearchTools"><label for="floorSearch">Find a store or suite</label>
 <input id="floorSearch" type="search" value="${cleanHTML(floorQuery)}" oninput="searchFloorStores(this.value)">
 <label for="floorFilter">Show</label><select id="floorFilter" onchange="filterFloorStores(this.value)">${options(floorFilters,floorFilter)}</select></div>
 <div id="floorResults">${floorResults(all)}</div></div>`
}

function refreshFloorPlans(focus){
 const panel=$('floorWorkspace')
 if(!panel?.isConnected)return
 panel.innerHTML=floorWorkspace()
 $(focus)?.focus({preventScroll:focus!=='floor-store-name'})
}

function floorPlansPage(){
 const mall=floorMall()
 return `<div class="row floor-heading"><div><h1>Floor plans</h1><p>${cleanHTML(mall.name)} · ${cleanHTML(mall.city)}</p></div>
 <label>Mall <select aria-label="Choose a mall for floor plans" onchange="openFloorPlans(this.value)">
 ${options(Object.fromEntries(floorMalls.map(m=>[m.id,m.name])),mall.id)}</select></label></div>
 <div class="floor-workspace${floorExpanded?' floorExpanded':''}" id="floorWorkspace">${floorWorkspace()}</div>`
}

window.addEventListener?.('online',()=>refreshFloorPlans())
window.addEventListener?.('offline',()=>refreshFloorPlans())
