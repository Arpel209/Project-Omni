// Reviewed directory snapshots remain independent of live sitemap change alerts.
const brandKey=s=>s.normalize('NFD').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]/g,'')
const synonyms={
 americanEagleOutfitters:'American Eagle',softmocshoes:'SoftMoc',tipTopTailors:'Tip Top',
 thechildrensplace:"Children’s Place",childrensplacethe:"Children’s Place",purdyschocolatier:'Purdys',
 sportchek:'Sport Chek',aandw:'A&W',aw:'A&W',tboothwireless:'Tbooth',bathandbodyworks:'Bath & Body Works',
 specsavers:'Specsavers',sephora:'Sephora',telus:'TELUS',hm:'H&M',hmcanada:'H&M',hAndM:'H&M',
 wirelesswave:'WIRELESSWAVE',freedommobile:'Freedom Mobile',thebodyshop:'The Body Shop',
 bellmobility:'Bell',koodomobile:'Koodo',lids:'Lids',ardene:'Ardene',virginmobile:'Virgin Plus'
}
const aliases=Object.fromEntries(Object.entries(synonyms).map(([k,v])=>[k.toLowerCase(),v]))
const shopAssets=assets.filter(a=>rosters[a.id])
function reviewedListings(a){
 const listings=[]
 for(const raw of rosters[a.id][1]){
  if(/coming soon|opening soon|bientôt|à venir|closed|fermé|guest services|administration|drop box|washrooms|parking lot|security office|mall management/i.test(raw))continue
  const rawKey=brandKey(raw),name=aliases[rawKey]||raw.trim(),key=brandKey(name)
  if(key)listings.push({key,name,raw,rawKey})
 }
 return listings
}
const reviewedByMall=new Map(shopAssets.map(a=>[a,reviewedListings(a)]))
const brandScopeCache=new Map()
function countBrands(malls){
 const scope=malls.map(a=>a.id).join(',')
 if(brandScopeCache.has(scope))return brandScopeCache.get(scope)
 const groups=new Map()
 for(const a of malls)for(const {key,name,raw,rawKey} of reviewedByMall.get(a)){
  if(!groups.has(key))groups.set(key,{key,name,sites:new Map(),searchKeys:new Set()})
  const row=groups.get(key)
  if(!row.sites.has(a))row.sites.set(a,[])
  row.sites.get(a).push(raw)
  row.searchKeys.add(rawKey)
 }
 const rows=[...groups.values()].sort((a,b)=>b.sites.size-a.sites.size||a.name.localeCompare(b.name))
 brandScopeCache.set(scope,rows)
 return rows
}
function matchesBrand(group,term){
 if(group.key.includes(term))return true
 for(const key of group.searchKeys)if(key.includes(term))return true
 return false
}
let brandScope='all',brandQuery='',brandProvince='',brandLimit=30
const brandScopes={all:'All tracked',pf:'After announced sales',q3:'Q3 property set'}
function chosenMalls(){
 return shopAssets.filter(a=>(!brandProvince||a.city.endsWith(brandProvince))&&(brandScope==='all'||(brandScope==='pf'?!a.exit:a.id!=='pmz-upper-canada')))
}
function tenantLink(a){
 const url=rosters[a.id][0]
 return '<a rel="noopener" target="_blank" href="'+cleanHTML(url)+'">'+(url.includes('mallfinder.ca')?'MallFinder':'Mall directory')+' ↗</a>'
}
function brandRank(){
 const malls=chosenMalls(),all=countBrands(malls),term=brandKey(brandQuery)
 const rows=all.filter(g=>matchesBrand(g,term))
 return '<div class="rankhead"><span>'+fmt(rows.length)+' matching names</span><span>'+malls.length+' malls in scope</span></div>'+
 (rows.slice(0,brandLimit).map(g=>{
 const n=g.sites.size
 return '<details class="brand"><summary><span>'+cleanHTML(g.name)+'</span><i><i style="width:'+100*n/malls.length+'%"></i></i><strong>'+n+'</strong></summary><button onclick="focusBrand=\''+g.key+'\';inspect(1)">Stress test this brand →</button><p>'+n+' of '+malls.length+' malls · '+Math.round(n*100/malls.length)+'% coverage</p>'+
 [...g.sites].map(([a,raw])=>'<div class="line"><div>'+assetButton(a)+'<small>'+cleanHTML(a.city)+' · '+cleanHTML(raw.join(' / '))+(a.exit?' · sale announced':'')+'</small></div>'+tenantLink(a)+'</div>').join('')+
 '<small>Other malls in scope without a match</small><p>'+ (malls.filter(a=>!g.sites.has(a)).map(a=>a.name).join(' · ')||'None')+'</p></details>'
 }).join('')||'<p>No matching names. Try a shorter spelling or another region.</p>')+
 (rows.length>brandLimit?'<button onclick="brandLimit+=50;refreshBrands()">Show 50 more ↓</button>':'')
}
function refreshBrands(){$('rankings').innerHTML=brandRank()}
function goBrands(q=''){brandQuery=q;brandLimit=30;brandScope='all';brandProvince='';show(12)}
function tenants(){
 const regions=[...new Set(shopAssets.map(a=>a.city.slice(-2)))].sort()
 return '<h1>Tenant footprint</h1><p>December 2026 directory review · one count per brand per mall, regardless of ownership share.</p><div class="row brandtools"><input type="search" aria-label="Search brands" placeholder="Search a retailer" value="'+cleanHTML(brandQuery)+'" oninput="brandQuery=this.value;brandLimit=30;refreshBrands()"><select aria-label="Mall group" onchange="brandScope=this.value;refreshBrands()">'+options(brandScopes,brandScope)+'</select><select aria-label="Province" onchange="brandProvince=this.value;refreshBrands()">'+options({'':'All provinces',...Object.fromEntries(regions.map(r=>[r,r]))},brandProvince)+'</select></div><div class="chips">'+['Sephora','Sport Chek','A&W','All brands'].map((s,i)=>'<button onclick="brandQuery=\''+(i===3?'':s)+'\';show(12)">'+s+'</button>').join('')+'</div><details><summary>Coverage and counting rules</summary><p>24 official directories plus MallFinder for Medicine Hat and Lansdowne. Counts include services. Duplicate names within a mall count once. Selected aliases are merged, while sub-brands and combined stores may appear separately. Explicit coming-soon and closed listings are filtered. Listings can be stale or incomplete. They do not establish operating status, leases or revenue.</p><p>Property filters apply today’s reviewed lists to different property sets. Automatic sitemap alerts appear separately in Watch.</p></details><section id="rankings">'+brandRank()+'</section>'
}
function footprint(){
 const rows=countBrands(shopAssets),top=rows.slice(0,4)
 return '<section class="ticker"><button onclick="goBrands()">Tenants →<small>'+shopAssets.length+' malls</small></button>'+top.concat(rows.filter(g=>g.key==='sephora'&&!top.includes(g))).map(g=>'<button onclick="goBrands(\''+g.key+'\')">'+cleanHTML(g.name)+'<b>'+g.sites.size+'</b></button>').join('')+'</section>'
}
function mallRoster(a){
 if(!rosters[a.id])return ''
 return '<details><summary>Reviewed directory · '+rosters[a.id][1].length+' listings</summary>'+tenantLink(a)+floorPlanButton(a.id)+'<div class="chips">'+rosters[a.id][1].map(name=>'<button onclick="goBrands(\''+brandKey(name)+'\')">'+cleanHTML(name)+'</button>').join('')+'</div></details>'
}
