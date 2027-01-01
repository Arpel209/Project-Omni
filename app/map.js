let layer='occ',region='Canada',focusId=''
const bounds={Canada:'98 12 1140 355',West:'138 50 490 230',Ontario:'801 235 190 121',East:'948 124 275 156'}
function zone(a){const x=locations[a.id][0];return x<700?'West':a.city.endsWith('ON')?'Ontario':'East'}
function mapFocus(id){focusId=id;region=zone(current());show(5)}
const layers={occ:'Occupancy',psf:'Productivity',area:'GLA at share',noi:'Gross NOI',share:'Ownership'}
function layerItem(a){
 const value=layer==='share'?a.share:fields[layer][1](a)
 const [lo,hi]={occ:[85,95],psf:[650,900],area:[400000,750000],noi:[20,28],share:[51,100]}[layer]
 return [value==null?'—':layer==='share'?value+'%':fields[layer][2](value),value==null?'var(--map-missing)':value<lo?'var(--map-low)':value<hi?'var(--map-mid)':'var(--map-high)',lo,hi]
}
function atlas(){
 const all=assets.filter(a=>region==='Canada'||zone(a)===region)
 const on=assets.find(a=>a.id===focusId)
 const [, ,lo,hi]=layerItem(all[0])
 const groups=[]
 for(const a of all){
  const [x,y]=locations[a.id],near=groups.find(g=>Math.hypot(g.x-x,g.y-y)<(region==='Canada'?35:12))
  if(near)near.items.push(a);else groups.push({x,y,items:[a]})
 }
 const focus=groups.find(g=>g.items.includes(on))
 const rows=focus?focus.items:all
 return `<h1>Portfolio atlas</h1><div class="chips">${Object.keys(bounds).map(z=>`<button class="${region===z?'chosen':''}" onclick="region='${z}';focusId='';show(5)">${z}</button>`).join('')}
 <select aria-label="Map layer" onchange="layer=this.value;show(5)">${options(layers,layer)}</select></div>
 <p>Approximate locations · all tracked sites including announced sales. Select a marker to filter the list.</p>
 <div class="map"><svg width="100%" viewBox="${bounds[region]}" aria-label="Canadian property locations">
 <path d="${outline}" fill="var(--map-land)" stroke="var(--map-edge)" stroke-width="1" vector-effect="non-scaling-stroke"/>
 ${groups.map(g=>{
 const r=region==='Canada'?20:region==='West'?11:6
 const a=g.items[0],multi=g.items.length>1
 return `<g role="button" tabindex="0" aria-label="${a.city} · ${g.items.length} properties" onclick="focusId='${a.id}';show(5)" onkeydown="if(event.key==='Enter')this.onclick()" style="cursor:pointer"><circle fill="transparent" r="${r*1.5}" cx="${g.x}" cy="${g.y}"/><circle cx="${g.x}" cy="${g.y}" r="${r}" fill="${multi?'#193639':layerItem(a)[1]}" stroke="${focus===g?'#fbb336':'white'}" stroke-width="${r*.18}"/>${multi?`<text x="${g.x}" y="${g.y+r*.36}" text-anchor="middle" font-size="${r*1.1}" fill="white">${g.items.length}</text>`:''}</g>`
 }).join('')}</svg></div>
 <p class="legend"> <span style="color:var(--map-low)">● Below ${fmt(lo)}</span>　<span style="color:var(--map-mid)">● ${fmt(lo)} to &lt;${fmt(hi)}</span>　<span style="color:var(--map-high)">● ${fmt(hi)}+</span>　● Group　<span style="color:var(--map-missing)">○ Missing</span></p>
 <div class="row"><h2>${rows.length} locations</h2>${focus?'<button onclick="focusId=\'\';show(5)">Clear selection</button>':''}</div>
 <section>${rows.map(a=>`<button class="line" onclick="openAsset('${a.id}')"><div>${a.name}<small>${a.city}</small></div><span style="color:${layerItem(a)[1]}">${layerItem(a)[0]} ›</span></button>`).join('')}</section>
 ${on&&publicData.properties[on.id]?.map?`<section><h2>${on.name} site layout</h2>${siteMap(publicData.properties[on.id].map)}</section>`:''}
 <small>Natural Earth · southern Canada, simplified. Regional buttons enlarge clusters. Markers are not legal parcels.</small>`
}
