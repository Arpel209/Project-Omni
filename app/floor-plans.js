// Geometry and unit facts are scoped to a cited floor and plan date.
const floorMalls=[
 ...shopAssets.map(a=>({id:a.id,name:a.name,city:a.city,asset:a})),
 ...rivals.filter(r=>Object.hasOwn(floorPlans,r.id)).map(r=>({id:r.id,name:r.name,city:r.province,rival:r}))
].sort((a,b)=>a.name.localeCompare(b.name))
let floorMallId='pmz-dufferin-mall', floorLevelId='', floorStoreIndex=-1, floorQuery='', floorZoom=1
let floorView='auto'

function openFloorPlans(id){
 if(id!==floorMallId){
  floorMallId=id
  floorLevelId=''
  floorStoreIndex=-1
  floorQuery=''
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

function selectedFloor(){
 const levels=floorEntry().levels||[]
 return levels.find(level=>level.id===floorLevelId)||levels[0]
}

function setFloor(id){
 floorLevelId=id
 floorStoreIndex=-1
 floorZoom=1
 floorView='plan'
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

function floorStores(){
 if(floorStoreCache.has(floorMallId))return floorStoreCache.get(floorMallId)
 const mall=floorMall()
 const fromPlan=(floorEntry().levels||[]).flatMap(floor=>(floor.units||[]).map(unit=>{
  const [suite,name,area,kind,shape]=unit
  return {floor,suite,name,area,kind,shape,key:brandKey(name)}
 }))
 const directory=mall.asset?rosters[mall.id][1]:floorDirectories.get(mall.id)||[]
 const matched=new Set(fromPlan.map(store=>store.key))
 const seen=new Set()
 for(const name of directory){
  const key=brandKey(name)
  if(!key||matched.has(key)||seen.has(key))continue
  seen.add(key)
  fromPlan.push({name,key})
 }
 const indexed=fromPlan.map((store,i)=>({...store,i}))
 floorStoreCache.set(floorMallId,indexed)
 return indexed
}

function floorListing(store,mall){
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
 return brandKey(aliases[store.key]||store.name)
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
  `<p>${store.floor.date?'Plan dated '+store.floor.date+' · ':''}${publicLink(store.floor.source,'Original floor sheet')}</p>`
  :'<p>Directory listing. Suite, floor and area are unverified.</p>'}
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
 if(store.floor&&(selectedFloor()!==store.floor||activeFloorView()==='operator')){
  floorLevelId=store.floor.id
  floorZoom=1
  floorView='plan'
  refreshFloorPlans('floor-store-name')
  return
 }
 const detail=$('floor-store-name')
 detail.innerHTML=floorStoreDetails(store,all)
 $('floorWorkspace').querySelectorAll('[data-store-index]').forEach(target=>
  target.setAttribute('aria-pressed',String(Number(target.dataset.storeIndex)===index)))
 detail.focus()
}

function floorResults(all){
 const query=brandKey(floorQuery)
 const active=selectedFloor()
 const results=query?all.filter(unit=>brandKey([unit.name,unit.suite||'',unit.kind||''].join(' ')).includes(query)):
  active?[...all.filter(unit=>unit.floor===active),...all.filter(unit=>!unit.floor)]:all
 return `<p class="floor-results-count">${fmt(results.length)} ${query?'matches across the mall':'units and directory listings'}</p>
 <div class="floor-store-list">${results.map(store=>`<button class="line" type="button" data-store-index="${store.i}"
  aria-pressed="${store.i===floorStoreIndex}" onclick="chooseFloorStore(${store.i})"><div>
  ${cleanHTML(store.name)}<small>${store.floor?cleanHTML(store.floor.label+' · '+store.suite):'Floor unverified'}</small></div>›</button>`
 ).join('')||'<p>No matching stores or suites.</p>'}</div>`
}

function searchFloorStores(value){
 floorQuery=value
 $('floorResults').innerHTML=floorResults(floorStores())
}

const floorPointList=/^\d+(?:\.\d+)?,\d+(?:\.\d+)?(?: \d+(?:\.\d+)?,\d+(?:\.\d+)?){2,}$/
function floorGeometry(floor,stores){
 if(!floor.extent)return ''
 const [width,height]=floor.extent
 const drawn=stores.filter(store=>store.floor===floor&&floorPointList.test(store.shape||''))
 return `<div class="floor-map-tools" role="group" aria-label="Map zoom">
 <button type="button" aria-label="Zoom out" onclick="zoomFloor(-1)">−</button>
 <output id="floorZoomLevel">${Math.round(floorZoom*100)}%</output>
 <button type="button" aria-label="Zoom in" onclick="zoomFloor(1)">+</button>
 <button type="button" onclick="zoomFloor(0)">Fit floor</button></div>
 <div class="floor-map-scroll" tabindex="0" aria-label="Scrollable floor plan">
 <svg id="nativeFloor" width="${floorZoom*100}%" viewBox="0 0 ${width} ${height}" aria-label="${cleanHTML(floor.label)} plan">
 ${floor.base.filter(([,shape])=>floorPointList.test(shape)).map(([kind,shape])=>
  `<polygon class="${kind==='hall'?'floor-hall':'floor-outline'}" points="${shape}"></polygon>`
 ).join('')}
 ${drawn.map(store=>{
  const points=store.shape.split(' ').map(point=>point.split(',').map(Number))
  const cx=points.reduce((sum,p)=>sum+p[0],0)/points.length
  const cy=points.reduce((sum,p)=>sum+p[1],0)/points.length
  const wide=Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))>64
  return `<g class="floor-unit" tabindex="0" role="button" data-store-index="${store.i}" aria-pressed="${store.i===floorStoreIndex}"
   aria-label="${cleanHTML(store.name+' · suite '+store.suite)}" onclick="chooseFloorStore(${store.i})"
   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();chooseFloorStore(${store.i})}">
   <title>${cleanHTML(store.name+' · '+store.suite)}</title><polygon points="${store.shape}"></polygon>
   <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central">${cleanHTML(wide?store.name:store.suite)}</text></g>`
 }).join('')}</svg></div>
 <p class="floor-caption">Simplified outlines from the dated floor sheet. ${drawn.length?drawn.length+' traced spaces on this floor.':'No store outlines traced on this level.'}</p>`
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
 const floor=selectedFloor()
 return floorEntry().operator&&(floorView==='operator'||!floor||(floorView==='auto'&&!floor.extent))?'operator':'plan'
}

function floorCanvas(mall,floor,all){
 const entry=floorEntry(),operator=entry.operator
 const view=activeFloorView()
 const levelButtons=(entry.levels||[]).map(level=>
  `<button id="floor-level-${cleanHTML(level.id)}" type="button" aria-pressed="${level===floor&&view==='plan'}"
    onclick="setFloor('${cleanHTML(level.id)}')">${cleanHTML(level.label)}</button>`
 ).join('')
 return `<div class="floor-canvas"><div class="chips floor-levels" role="group" aria-label="Select a floor">
 ${levelButtons}${operator?`<button id="floor-view-operator" type="button" aria-pressed="${view==='operator'}" onclick="setFloorView('operator')">Operator map</button>`:''}</div>
 ${view==='operator'?operatorFloorMap(operator):floor?`<p class="floor-source">${floor.date?'Plan dated '+floor.date+' · ':''}
 ${publicLink(floor.source,'Open original plan for '+floor.label)}${operator?' · '+publicLink(operator,'Operator map'):''}</p>
 ${floor.extent?floorGeometry(floor,all):publishedFloor(floor)}`:''}
 ${!operator&&!floor?`<p>A floor plan is unavailable. ${publicLink(directoryForFloorMall(mall),'View the directory')}</p>`:''}</div>`
}

function floorWorkspace(){
 const mall=floorMall(),floor=selectedFloor(),all=floorStores()
 const store=all[floorStoreIndex]
 return `${floorCanvas(mall,floor,all)}
 <div class="floor-inspector">
 <div id="floor-store-name" class="floor-store-detail" tabindex="-1" aria-live="polite">${floorStoreDetails(store,all)}</div>
 <label for="floorSearch">Find a store or suite</label>
 <input id="floorSearch" type="search" value="${cleanHTML(floorQuery)}" oninput="searchFloorStores(this.value)">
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
 <div class="floor-workspace" id="floorWorkspace">${floorWorkspace()}</div>`
}

window.addEventListener?.('online',()=>refreshFloorPlans())
window.addEventListener?.('offline',()=>refreshFloorPlans())
