{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inr=n=>Math.round(n).toLocaleString('en-IN'), pc=n=>n==null?'not listed':(+n).toFixed(1)+'%', lakh=n=>'₹'+n.toFixed(2)+' lakh';
const D=Object.fromEntries(DISTRICTS.map(d=>[d.id,d])), LAST_YEAR=0;
const state={sel:'hazaribagh',layer:'st',mode:'d',zoom:false,blk:null,view:'map',sch:'medp'}; let B=[],BY={};
const S=Object.fromEntries(SCHEMES.map(x=>[x.id,x])), CODE={TDF:'TDF',LEDP:'LEDP',MEDP:'MEDP',SDP:'SDP',FPO:'FPO',WDF:'Watershed',JIVA:'JIVA',OFPO:'OFPO',HAAT:'Rural Haat',MART:'Mart or shop',GI:'GI',FSPF:'FSPF',CLIMATE:'Climate',RBIC:'RBIC',CDF:'Cooperative',RIDF:'RIDF',RIPF:'RIPF',Other:'Other'};
const tag=c=>`<span class="tag ${esc(c)}">${esc(CODE[c]||c)}</span>`, src=k=>`<a href="${SOURCES[k][1]}">${SOURCES[k][0]}</a>`; let plans=[], extra=[];
const allP=()=>PROJECTS.concat(extra), inD=id=>allP().filter(p=>p.d===id).sort((a,b)=>(b.y||0)-(a.y||0)), inB=b=>allP().filter(p=>p.d===b.d&&(p.b||'').split(', ').some(x=>x.trim().toLowerCase()===b.n.toLowerCase())).sort((a,b)=>(b.y||0)-(a.y||0));
const named=id=>PROJECTS.filter(p=>p.d===id&&p.s==='TDF'&&p.p).reduce((a,p)=>a+p.p,0), tdfRate=d=>named(d.id)/(d.pop*d.st/100000);
const near=d=>d.home===2?[4,'the foundation already works here']:d.home===1?[2,'next to a district where the foundation works']:[0,'far from the foundation’s present area'];

// Planning score, 0 to 8. Change the thresholds here.
function fit(d,s){const w=[],n=near(d);let t=0;const add=(p,x)=>{t+=p;w.push(x)};
 if(s==='TDF'){const r=tdfRate(d);
  add(d.st>=50?4:d.st>=25?3:d.st>=10?1:0, d.st>=25?`${pc(d.st)} ST`:`only ${pc(d.st)} ST, so look for tribal blocks`);
  add(r<2?2:r<5?1:0,`${inr(named(d.id))} families in named TDF projects, ${r.toFixed(1)} per 1,000 ST people`); add(n[0]/2,n[1]);
 }else if(s==='SDP'){const u=100-d.rural;
  add(n[0],n[1]);add(d.pop>=2e6?2:d.pop>=1e6?1:0,`${(d.pop/1e5).toFixed(1)} lakh people`);add(u>=25?2:u>=12?1:0,`${pc(u)} urban, a rough guide to nearby jobs`);
 }else{const m=d.sc+d.st+d.mus;
  add(n[0],n[1]);add(m>=50?2:m>=35?1:0,`about ${Math.round(m)}% SC, ST or Muslim`);add(d.asp,d.asp?'Aspirational, so MEDP batches can be 20 people':'not Aspirational, so MEDP batches are 30');add(d.rural>=85?1:0,`${pc(d.rural)} rural`);}
 return{t,w}}

// Map layers: d = district value, b = block value; dc / bc = colour steps.
const p0=v=>v.toFixed(0)+'%', L={
 st:{n:'Scheduled Tribes, %',d:d=>d.st,dc:[5,15,35,55],b:b=>b.st,f:p0}, sc:{n:'Scheduled Castes, %',d:d=>d.sc,dc:[5,10,15,22],b:b=>b.sc,f:p0},
 proj:{n:'NABARD projects found',d:d=>inD(d.id).length,dc:[3,5,7,9],b:b=>inB(b).length,bc:[1,2,3,4],f:v=>v,int:1},
 lit:{n:'Literacy, %',d:d=>d.lit,dc:[58,62,66,71],b:b=>b.lit,f:p0},
 pop:{n:'People',d:d=>d.pop/1e5,dc:[8,12,16,22],b:b=>b.pop/1e3,bc:[50,80,120,180],f:v=>v.toFixed(1)+' lakh',fb:v=>v.toFixed(0)+'k',u:' lakh',ub:' thousand'},
 vst:{n:'Villages mostly tribal (blocks)',b:b=>b.vst,bc:[10,30,60,90],f:v=>v,int:1}, vsc:{n:'Villages mostly SC (blocks)',b:b=>b.vsc,bc:[3,8,15,25],f:v=>v,int:1},
 flit:{n:'Women who can read, % (blocks)',b:b=>b.flit,bc:[40,45,50,58],f:p0}, farm:{n:'Workers in farming, % (blocks)',b:b=>b.farm,bc:[50,70,80,88],f:p0}, craft:{n:'Home-industry workers (blocks)',b:b=>b.craft,bc:[500,1000,2000,3500],f:v=>inr(v),int:1},
 mus:{n:'Muslim population, % (districts)',d:d=>d.mus,dc:[5,10,15,22],f:p0}, rural:{n:'Rural population, % (districts)',d:d=>d.rural,dc:[55,75,87,92],f:p0},
 fT:{n:'TDF planning score, of 8 (districts)',d:d=>fit(d,'TDF').t,dc:[2,3,4,6],f:v=>v,int:1}, fL:{n:'MEDP and LEDP score, of 8 (districts)',d:d=>fit(d,'LEDP').t,dc:[2,3,5,7],f:v=>v,int:1}, fS:{n:'SDP score, of 8 (districts)',d:d=>fit(d,'SDP').t,dc:[2,3,5,6],f:v=>v,int:1}};
$('layer').innerHTML=Object.entries(L).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
const opts=DISTRICTS.map(d=>`<option value="${d.id}">${d.map}</option>`).join('');for(const i of['p-d','n-d'])$(i).innerHTML=opts;$('goto').innerHTML='<option value="">All Jharkhand</option>'+opts;
$('fd').innerHTML='<option value="">All districts</option>'+opts;
const codeOpts=Object.entries(CODE).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('n-s').innerHTML=codeOpts;$('fs').innerHTML='<option value="">All schemes</option>'+codeOpts;

const box=(pts,k=1)=>{const x=[],y=[];pts.forEach((v,i)=>(i%2?y:x).push(v*k));const a=Math.min(...x),b=Math.min(...y);return[a,b,Math.max(...x)-a,Math.max(...y)-b]};
for(const d of DISTRICTS)d.bb=box(SHAPES[d.map].d.match(/-?[\d.]+/g).map(Number));
const FULL=[-6,-6,1012,808];let vb=[...FULL],raf;
function aim(){if(!state.zoom)return FULL;const [x,y,w,h]=D[state.sel].bb,r=808/1012,W=Math.max(w*1.1,h*1.1/r),H=W*r;return[x+w/2-W/2,y+h/2-H/2,W,H]}
function move(){const to=aim(),from=[...vb],t0=performance.now();cancelAnimationFrame(raf);const setv=()=>$('map').setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));
 if(document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches||from.every((v,i)=>Math.abs(v-to[i])<1)){vb=[...to];setv();return}
 const step=t=>{const k=Math.min(1,(t-t0)/320),e=1-(1-k)**3;vb=from.map((v,i)=>v+(to[i]-v)*e);setv();if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const blocksOn=()=>B.length&&(state.zoom||state.mode==='b');
function drawMap(){const on=blocksOn(),l=(on?L[state.layer].b:L[state.layer].d)?L[state.layer]:L.st,cut=on?(l.bc||l.dc):l.dc,V=aim(),w=$('map').clientWidth||700,px=V[2]/w,fmt=on&&l.fb||l.f;
 const bin=v=>cut.filter(c=>v>=c).length,foc=document.activeElement?.closest?.('#map path')?.dataset,ink=b=>b>=3?'light-dark(#fff,#241011)':'var(--ink)';let h='';
 const dp=(d,cls,fill,lab)=>`<path data-id="${d.id}" d="${SHAPES[d.map].d}" ${fill?`fill="${fill}"`:''} class="${cls}" tabindex="0" role="button" aria-label="${d.map}${lab}"></path>`;
 if(on){const bs=state.zoom?B.filter(b=>b.d===state.sel):B;
  if(state.zoom)h+=DISTRICTS.filter(d=>d.id!==state.sel).map(d=>dp(d,'far','',', go to this district')).join('');
  h+='<g transform="scale(.1)">'+[...bs].sort((a,b)=>(a.id===state.blk)-(b.id===state.blk)).map(b=>{const nd=b.pop==null&&state.layer!=='proj';return `<path data-b="${b.id}" d="${b.p}" ${nd?'':`fill="var(--c${bin(l.b(b))})"`} class="${nd?'none ':''}${b.id===state.blk?'on':''}" tabindex="${state.zoom?0:-1}" role="button" aria-label="${b.n} block, ${l.n}: ${nd?'no figure':fmt(l.b(b))}"></path>`}).join('')+'</g>';
  if(!state.zoom){h+=DISTRICTS.map(d=>`<path class="line" d="${SHAPES[d.map].d}"></path>`).join('');
   const z=Math.max(12,13*px);h+=DISTRICTS.map(d=>{const [x,y]=SHAPES[d.map].c;return `<text class="halo" fill="var(--ink)" font-size="${w<620?24:z}" x="${x}" y="${y}">${w<620?d.short:d.label}</text>`}).join('')}
  else{const z=13*px;h+=DISTRICTS.filter(d=>d.id!==state.sel).map(d=>{const [x,y]=SHAPES[d.map].c;return x>V[0]&&x<V[0]+V[2]&&y>V[1]&&y<V[1]+V[3]?`<text fill="var(--mute)" font-size="${z}" x="${x}" y="${y}">${d.label}</text>`:''}).join('');
   const put=[],clash=r=>put.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);h+=[...bs].sort((p,q)=>(q.id===state.blk)-(p.id===state.blk)||q.bb[2]*q.bb[3]-p.bb[2]*p.bb[3]).map(b=>{const [x,y]=[b.c[0]/10,b.c[1]/10],nd=b.pop==null&&state.layer!=='proj',k=nd?0:bin(l.b(b)),parts=b.n.replace(/-cum-/,' ').split(/[ ]|(?<=-)/),wide=t=>t.length*z*.53,one=wide(b.n)<b.bb[2]*1.05,ls=one?[b.n]:parts,ok=Math.max(...ls.map(wide))<b.bb[2]*1.1&&(ls.length+1)*z<b.bb[3]*1.15,R=t=>{const W=Math.max(z,...t.map(wide))/2,H=(t.length+1)*z*.52;return[x-W,y-H,x+W,y+H]},t=ok&&!clash(R(ls))?ls:[],_=put.push(R(t)),all=[...t,nd?'':String(fmt(l.b(b)))];
    return `<text fill="${ink(k)}" font-size="${z}" x="${x}">${all.map((q,i)=>`<tspan ${i===t.length?'class="v"':''} x="${x}" y="${y+(i-(all.length-1)/2)*z*1.05+z*.33}">${q}</tspan>`).join('')}</text>`}).join('')}
 }else{const fs=Math.max(13,Math.min(23,13*px)),small=w<620;
  h=[...DISTRICTS].sort((a,b)=>(a.id===state.sel)-(b.id===state.sel)).map(d=>dp(d,d.id===state.sel?'on':'',`var(--c${bin(l.d(d))})`,`, ${l.n}: ${fmt(l.d(d))}`)).join('')+
  DISTRICTS.map(d=>{const [x,y]=SHAPES[d.map].c,z=small?26:fs,parts=small?[d.short]:d.label.split(' '),y0=y-(parts.length-1)*z*.5;return `<text fill="${ink(bin(l.d(d)))}" font-size="${z}" x="${x}">${parts.map((t,i)=>`<tspan x="${x}" y="${y0+i*z}">${t}</tspan>`).join('')}<tspan class="v" x="${x}" y="${y0+parts.length*z*1.02}">${String(fmt(l.d(d))).replace(' lakh','')}</tspan></text>`}).join('')}
 $('map').innerHTML=h;if(foc)$('map').querySelector(foc.b?`[data-b="${foc.b}"]`:`[data-id="${foc.id}"]`)?.focus({preventScroll:true});
 const u=(on?l.ub:l.u)||(l.f===p0?'%':'');$('key').innerHTML=cut.concat(null).map((c,i)=>`<span><i style="background:var(--c${i})"></i>${i===0?(cut[0]===1?'none':'under '+cut[0]+u):i===4?cut[3]+u+' or more':l.int?(cut[i]-1===cut[i-1]?cut[i-1]:cut[i-1]+' to '+(cut[i]-1)):cut[i-1]+' to '+cut[i]+u}</span>`).join('');
 $('crumb').innerHTML=state.zoom?`<button data-home>← All Jharkhand</button><b>${D[state.sel].map}</b><span class="sub">${B.filter(b=>b.d===state.sel).length} blocks. Tap one.</span>`:`<div class="seg" role="group" aria-label="Show"><button data-mode="d" aria-pressed="${state.mode==='d'}">Districts</button><button data-mode="b" aria-pressed="${state.mode==='b'}">All 260 blocks</button></div><span class="sub">${state.mode==='d'?'Tap a district to open its blocks.':'Tap any block.'}</span>`;
 $('hov').textContent='';move()}

const pli=p=>`<li>${tag(p.s)}<b>${esc(p.o)}</b>, ${p.y||'year not given'}<br>${esc(p.a)}${p.b?' · '+esc(p.b):''}<small>${[p.p?inr(p.p)+' '+p.u:'',p.g?lakh(p.g):''].filter(Boolean).join(', ')} ${p.src?`<a href="${SOURCES[p.src][1]}">Source</a>`:'Added by your team'} ${p.id?`<button data-delp="${esc(p.id)}">Remove</button>`:''}</small></li>`;
const nums=a=>`<div class="nums">${a.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`, bars=a=>`<div>${a.map(([k,v])=>`<div class="bar"><span>${k}</span><u><i style="width:${v||0}%"></i></u><b>${v==null?'n/a':pc(v)}</b></div>`).join('')}</div>`;
const contact=d=>d.mail?`District Development Manager (DDM), NABARD: <a href="mailto:${d.mail}">${d.mail}</a>${d.office?' ('+d.office+')':''}`:d.office;
// Block hints: simple planning rules, not NABARD criteria.
function hints(b){const d=D[b.d],ps=inB(b),has=c=>ps.filter(p=>p.s===c),h=[],fpo=has('FPO'),tdf=has('TDF');
 h.push(['TDF',b.vst>=15||b.st>=50?'Strong place to look':b.vst>=4?'Possible in a cluster':'Unlikely',`${b.vst} of ${b.v} villages are mostly tribal.${tdf.length?' A tribal project ran here before ('+tdf.map(p=>p.o+', '+p.y).join('; ')+'), so look for villages it missed.':''}`,'tdf']);
 h.push(['MEDP and LEDP',d.home===2?'Good, you work in this district':b.sc+b.st>=40?'Good need, new area for you':'Possible',`${Math.round(b.sc+b.st)}% are SC or ST. ${b.flit<45?'Only '+Math.round(b.flit)+'% of women can read, so plan picture-based training. ':''}${d.asp?'Groups of 20 are allowed, as the district is Aspirational.':''}`,'medp']);
 h.push(['FPO',fpo.length?'One is already here':'Worth asking',fpo.length?fpo.map(p=>p.a.replace('Farmer company: ','')).join('; ')+'. Offer to work with it.':`No NABARD farmer company was found in this block. ${Math.round(b.farm)}% of workers are in farming.`,'fpo']);
 if(b.craft>=1000)h.push(['Craft (OFPO)',b.craft>=2500?'Strong place to look':'Possible',`${inr(b.craft)} people work in home industry.`,'ofpo']);
 if(b.farm>=75)h.push(['Watershed',has('WDF').length||has('RIDF').length?'Work was done here before':'Possible',`${Math.round(b.farm)}% of workers depend on farming. Check slope and water on a visit.`,'wdf']);return h}
const askBtn=q=>$('v-ask')?`<button data-ask="${esc(q)}" style="justify-self:start">Ask AI about this</button>`:'';
document.addEventListener('click',e=>{if(e.target.dataset?.ask)askAI(e.target.dataset.ask)});
function drawBlock(b){const d=D[b.d],ps=inB(b),rest=inD(b.d).filter(p=>!p.b);const list=(t,a)=>a.length?`<p style="margin-top:6px">${t} ${a.map(x=>`${esc(x[0])} (${inr(x[1])})`).join(', ')}.</p>`:'';
 $('info').innerHTML=`<div><button data-dist="${d.id}">← ${d.map} district</button><h2 style="margin-top:12px">${b.n} block</h2><p class="sub">${d.home===2?'In a district where the foundation works. ':''}${d.asp?'Aspirational District. ':''}Census 2011 figures.</p></div>`+(b.pop==null?'<p>The census block file has no figures for this block, which is almost fully urban.</p>':
 nums([[inr(b.pop),'people'],[inr(b.hh),'households'],[b.sex,'women per 1,000 men'],[inr(b.pop*b.sc/100),'SC people'],[inr(b.pop*b.st/100),'ST people'],[inr(b.craft),'home-industry workers']])+
 bars([['Scheduled Castes',b.sc],['Scheduled Tribes',b.st],['Can read, all',b.lit],['Can read, women',b.flit],['Workers in farming',b.farm]])+
 `<div><h3>What this block suggests</h3><div class="hint">${hints(b).map(x=>`<b><a href="#scheme-${x[3]}">${x[0]}</a></b><p><b>${x[1]}.</b> ${esc(x[2])}</p>`).join('')}</div><p class="sub">Simple planning rules made for this page, not NABARD criteria.</p></div>
 <div><h3>Villages</h3><p style="margin-top:6px">${b.v} villages with people: ${b.vst} mostly tribal, ${b.vsc} mostly SC.</p>${list('Largest tribal villages, with ST people:',b.tst)}${list('Largest SC villages, with SC people:',b.tsc)}</div>`)+
 `<div><h3>NABARD projects in this block: ${ps.length}</h3><ul class="pl">${ps.map(pli).join('')||'<li>None found in public sources. Ask the DDM.</li>'}</ul></div>
 ${rest.length?`<details><summary>${rest.length} more in ${d.map} with no block named</summary><ul class="pl">${rest.map(pli).join('')}</ul></details>`:''}
 <div><h3>Who to contact</h3><p>${contact(d)}</p></div>
 <div class="row"><button class="go" id="planhere">Plan a proposal here</button><button id="copyd">Copy block brief</button>${askBtn(`Which NABARD scheme fits ${b.n} block in ${d.map} district best, and how should we start?`)}</div>`}
function drawInfo(){const d=D[state.sel],b=BY[state.blk];if(b)return drawBlock(b);const ps=inD(d.id),bs=B.filter(b=>b.d===d.id);
 $('info').innerHTML=`<div><h2>${d.map}</h2><p class="sub">${d.home===2?'The foundation works here. ':d.home===1?'Next to your present area. ':''}${d.asp?'Aspirational District. ':''}${inr(d.area)} sq km. Census 2011 figures.</p></div>`+
 nums([[inr(d.pop),'people'],[pc(d.lit),'literate'],[pc(d.rural),'rural'],[d.sex,'women per 1,000 men'],[inr(d.pop*d.sc/100),'SC people'],[inr(d.pop*d.st/100),'ST people']])+
 bars([['Scheduled Castes',d.sc],['Scheduled Tribes',d.st],['Hindu',d.hin],['Muslim',d.mus],['Christian',d.chr],['Sarna and similar',d.sar]])+
 `<div><h3>Blocks</h3>${bs.length?`<table class="bt"><thead><tr><th>Block</th><th class="r">People</th><th class="r">SC</th><th class="r">ST</th><th class="r">Projects</th></tr></thead><tbody>${bs.map(b=>`<tr><td><button data-b="${b.id}">${b.n}</button></td>${b.pop==null?'<td class="r" colspan="3">no figures</td>':`<td class="r">${inr(b.pop)}</td><td class="r">${b.sc.toFixed(0)}%</td><td class="r">${b.st.toFixed(0)}%</td>`}<td class="r">${inB(b).length||''}</td></tr>`).join('')}</tbody></table>`:'<p>Loading blocks…</p>'}</div>
 <div><h3>How each scheme fits</h3><div class="fit" style="margin-top:8px">${[['MEDP / LEDP','LEDP'],['TDF','TDF'],['SDP','SDP']].map(([n,s])=>{const f=fit(d,s);return `<div><b>${n}</b><div class="dots" role="img" aria-label="Score ${f.t} of 8">${[...Array(8)].map((_,i)=>`<i class="${i<f.t?'y':''}"></i>`).join('')}</div><p>${f.t} of 8: ${f.w.join('; ')}.</p></div>`}).join('')}</div><p class="sub" style="margin-top:8px">This score is a planning rule made for this page, not a NABARD rating.</p></div>
 <div><h3>NABARD projects found: ${ps.length}</h3><ul class="pl">${ps.map(pli).join('')||'<li>None found in public sources.</li>'}</ul></div>
 <div><h3>Activity ideas</h3><p style="margin-top:6px">${ideas(d.id).map(esc).join('; ')}. District product: ${d.odop}.</p></div>
 <div><h3>Who to contact</h3><p>${contact(d)}</p></div>
 <div class="row"><button class="go" id="planhere">Plan a proposal here</button><button id="copyd">Copy district brief</button>${askBtn(`Which NABARD schemes fit ${d.map} district best, and how should we start?`)}</div>`}
const ideas=id=>LEADS[id]||[D[id].odop+' processing'];

const top=()=>{$('info').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
function show(){if(state.zoom||state.mode==='b'){if(!L[state.layer].b)state.layer='st'}else if(!L[state.layer].d)state.layer='st';
 $('layer').value=state.layer;$('goto').value=state.zoom?state.sel:'';drawMap();drawInfo()}
const setHash=h=>{if(location.hash!=='#'+h)location.hash=h};
function select(id){if(!D[id])return;state.sel=id;state.blk=null;state.zoom=true;show();setHash(id)}
function pick(id){const b=BY[id];if(!b)return;state.sel=b.d;state.blk=id;state.zoom=true;show();setHash('block-'+id)}
function home(mode){state.zoom=false;state.blk=null;if(mode)state.mode=mode;show();setHash('map-view')}

// Pages
// Phone tables: give each cell its column name.
const label=()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}};label();new MutationObserver(label).observe(document.querySelector('main'),{childList:true,subtree:true});
const TITLE={map:'Map',schemes:'Schemes',projects:'Projects',plan:'Plan',apply:'How to apply',...($('v-ask')?{ask:'Ask AI'}:{})}; // Ask AI exists only in the Netlify version
function view(v){const ch=state.view!==v;state.view=v;for(const k in TITLE)$('v-'+k).hidden=k!==v;document.querySelectorAll('nav a').forEach(a=>a.dataset.v===v?(a.setAttribute('aria-current','page'),a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.clientWidth/2+a.offsetWidth/2})):a.removeAttribute('aria-current'));document.title=(v==='map'?'':(v==='schemes'?S[state.sch].n:TITLE[v])+' | ')+'NABARD schemes in Jharkhand';if(v==='map')drawMap();return ch}
function route(){const h=location.hash.slice(1);let v=state.view,t=false;
 if(h.startsWith('scheme-')&&S[h.slice(7)]){t=state.sch!==h.slice(7);state.sch=h.slice(7);v='schemes';drawScheme()}
 else if(h==='schemes')v='schemes';else if(h==='projects')v='projects';else if(h==='my-plan')v='plan';else if(h==='how-to-apply')v='apply';else if(h==='ask-ai'&&$('v-ask'))v='ask';
 else if(h.startsWith('block-')&&(BY[h.slice(6)]||!B.length)){v='map';if(state.blk!==h.slice(6)&&BY[h.slice(6)])pick(h.slice(6))}
 else if(D[h]){v='map';if(state.sel!==h||state.blk||!state.zoom)select(h)}
 else if(h==='map-view'){v='map';if(state.zoom)home()}
 if(view(v)||t)scrollTo(0,0)}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};

const ST={apply:'An NGO can lead this',join:'Join through a partner, or ask the DDM',no:'Not for NGOs directly',stop:'Paused or closed'},SH={apply:'NGO can lead',join:'with partner',no:'not for NGOs',stop:'closed'};
function drawScheme(){const x=S[state.sch],ps=allP().filter(p=>x.p?.includes(p.s)).sort((a,b)=>(b.y||0)-(a.y||0)),ul=a=>`<ul>${a.map(t=>`<li>${t}</li>`).join('')}</ul>`;
 $('slist').innerHTML=GROUPS.map((g,i)=>`<h3>${g}</h3>`+SCHEMES.filter(s=>s.g===i).map(s=>`<a href="#scheme-${s.id}" ${s===x?'aria-current="true"':''}>${s.n}<small>${SH[s.st]}</small></a>`).join('')).join('');
 $('ss').innerHTML=GROUPS.map((g,i)=>`<optgroup label="${g}">${SCHEMES.filter(s=>s.g===i).map(s=>`<option value="${s.id}" ${s===x?'selected':''}>${s.n} (${SH[s.st]})</option>`).join('')}</optgroup>`).join('');
 const where=p=>{const b=B.find(b=>b.d===p.d&&(p.b||'').split(', ')[0]===b.n);return `<a href="#${b?'block-'+b.id:p.d}">${esc(D[p.d]?.map)}${p.b?', '+esc(p.b):''}</a>`};
 $('sd').innerHTML=`<div><span class="st ${x.st}">${ST[x.st]}</span><h2 style="margin-top:12px">${x.n}<small>${x.f}</small></h2></div>
 <p class="big">${x.w}</p>
 <dl class="facts"><dt>Who can apply</dt><dd>${x.who}</dd><dt>Money</dt><dd>${x.m}</dd><dt>Time</dt><dd>${x.t}</dd><dt>Scale so far</dt><dd>${x.r}</dd></dl>
 <div><h3>What activities can be done</h3>${ul(x.a)}</div>
 <div><h3>Who has done it before</h3>${x.eg.length?ul(x.eg.map(e=>`${e[0]} <a href="${SOURCES[e[1]][1]}">Source</a>`)):'<p style="margin-top:8px">No example was found in public sources. Ask the DDM.</p>'}</div>
 <div class="idea"><h3>What you could do</h3>${ul(x.i)}<p class="sub" style="margin-top:8px">Ideas for discussion, written for your foundation. Not NABARD advice.</p>${['MEDP','LEDP','TDF','SDP','FPO'].includes(x.p?.[0])&&x.id!=='css-fpo'?`<button class="go" data-plan="${x.p[0]}" style="margin-top:12px">Plan a ${x.p[0]} proposal</button>`:''}</div>
 ${ps.length?`<div><h3>Projects found in Jharkhand: ${ps.length}</h3><ul class="pl">${ps.slice(0,12).map(p=>`<li><b>${esc(p.o)}</b>, ${p.y||'year not given'}<br>${esc(p.a)}<small>${where(p)}${p.p?' · '+inr(p.p)+' '+p.u:''}${p.g?' · '+lakh(p.g):''}</small></li>`).join('')}</ul>${ps.length>12?`<button data-all="${x.p[0]}" style="margin-top:10px">See all ${ps.length} in the project list</button>`:''}</div>`:''}
 ${askBtn(`Explain ${x.n} (${x.f}) in simple words. Can our NGO apply, and what are the first steps?`)}<p class="note">Read from: ${x.s.map(src).join('; ')}.</p>`}

function estimate(s,n,sec){n=Math.max(1,+n||1);
 if(s==='MEDP')return[n*.05,'at ₹5,000 a person'];
 if(s==='LEDP'){const big=n>60,m=sec==='farm'?(big?9.6:4.86):(big?10.8:7),max=sec==='farm'?120:90,k=Math.ceil(n/max);return k>1?[(sec==='farm'?9.6:10.8)*k,`as ${k} separate LEDPs of up to ${max} people`,1]:[m,`the ceiling for ${big?'60 to '+max:'30 to 60'} people${n<30?'. The smallest group is 30':''}`,1]}
 if(s==='FPO')return[16.6,'for one FPO over five years. It needs 350 members in difficult areas, 700 elsewhere',1];
 if(s==='TDF')return[n*.75,'over about 7 years, at ₹75,000 a family, the general rate since 2023-24'];
 return[n*69.91/450,'at the 2021-22 Jharkhand average']}
function drawEst(){const s=$('p-s').value,d=D[$('p-d').value],n=+$('p-n').value;$('secwrap').hidden=s!=='LEDP';$('secwrap').style.display=s==='LEDP'?'':'none';$('p-nl').textContent=s==='TDF'?'Families':s==='SDP'?'Trainees':s==='FPO'?'Farmer members':'People';
 $('acts').innerHTML=ideas(d.id).concat(d.odop+' products').map(x=>`<option value="${esc(x)}">`).join('');
 const [a,why,upto]=estimate(s,n,$('p-f').value);let t='';
 if(s==='MEDP'){const b=d.asp?20:30;t=` That is ${Math.ceil(n/b)} batch${n>b?'es':''} of up to ${b} in ${d.map}.`}
 if(s==='TDF'){const y=a/7;t=` About ${lakh(y)} a year, ${LAST_YEAR?`or ${Math.round(y/LAST_YEAR*100)}% of the foundation's 2025-26 total of ₹${LAST_YEAR} lakh`:'on average'}.`}
 $('est').innerHTML=`<b>${upto?'Up to ':'About '}${lakh(a)}</b> ${why}.${t}`}

const STAGES=['Idea','Talk to DDM','Drafting','Submitted','Sanctioned','Not taken up'];
function drawPlan(){const b=$('pt');if(b.contains(document.activeElement)&&document.activeElement.matches('input'))return;
 b.innerHTML=plans.map(p=>{const [a]=estimate(p.s,p.n,p.f);return `<tr><td>${esc(D[p.d]?.map)}${p.b?`<small>${esc(p.b)}</small>`:''}</td><td>${tag(p.s)}${esc(p.a||'Activity to be decided')}</td><td class="r">${inr(p.n)}</td><td class="r">${lakh(a)}</td><td><select id="st-${esc(p.id)}" data-st="${esc(p.id)}" aria-label="Stage">${STAGES.map(x=>`<option${x===p.st?' selected':''}>${x}</option>`).join('')}</select></td><td><input id="nt-${esc(p.id)}" data-nt="${esc(p.id)}" aria-label="Notes" maxlength="300" value="${esc(p.nt||'')}"></td><td><button data-del="${esc(p.id)}">Remove</button></td></tr>`}).join('')||'<tr><td colspan="7">Nothing planned yet. Add a proposal above, or pick one of the suggestions below.</td></tr>';
 const live=plans.filter(p=>p.st!=='Not taken up'),t=live.reduce((a,p)=>a+estimate(p.s,p.n,p.f)[0],0);$('tot').innerHTML=live.length?`<b>${lakh(t)}</b> across ${live.length} proposal${live.length>1?'s':''}`:''}

const FIRST=[
 {d:'chatra',s:'MEDP',f:'farm',n:40,a:'Tomato processing',h:'MEDP in Chatra',t:'Two batches of 20 women in tomato products. Chatra is a third SC, tomato is its district product, and the only MEDP found there is your own mushroom training. It is quick to run and renews your record with NABARD.'},
 {d:'hazaribagh',s:'LEDP',f:'off',n:60,a:'Coir and bamboo craft enterprise',h:'LEDP in Hazaribagh',t:'Take your 2023 coir MEDP trainees to the next step: a shared unit, buyers and bank loans. Other groups already run block printing and sanitary napkin LEDPs, so keep to craft and avoid Padma and Kajri.'},
 {d:'giridih',s:'SDP',f:'off',n:30,a:'Tailoring or masonry with a placement partner',h:'SDP in Giridih',t:'One batch of 30 rural youth. Giridih has the most people of your three districts. Sign up an employer or training partner first, since NABARD funds these programmes on outcomes.'},
 {d:'latehar',s:'TDF',f:'farm',n:300,a:'Lac, mahua and mixed orchard',h:'TDF in Latehar',t:'Latehar borders Chatra and is 45.5% ST, the highest of your neighbours. Start at 300 families: Jamtara and Dumka projects of 200 to 300 families were sanctioned. At the present rate it is a large grant for your size, so begin with a feasibility study and an experienced partner.'}];
$('first').innerHTML=FIRST.map((x,i)=>{const [a,,u]=estimate(x.s,x.n,x.f);return `<article><h3>${x.h}</h3><div class="m">${u?'Up to ':'About '}${lakh(a)}<small>${x.n} ${x.s==='TDF'?'families, over about 7 years':x.s==='SDP'?'trainees':'women'}</small></div><p>${x.t}</p><div><button data-first="${i}">Add to plan</button></div></article>`}).join('');

let all=false;
function drawAll(){const q=$('q').value.trim().toLowerCase(),c=$('fs').value,dd=$('fd').value,r=allP().filter(p=>(!c||p.s===c)&&(!dd||p.d===dd)&&(!q||[p.o,p.a,p.b,CODE[p.s],D[p.d]?.map].join(' ').toLowerCase().includes(q))).sort((a,b)=>(D[a.d]?.map||'').localeCompare(D[b.d]?.map||'')||(b.y||0)-(a.y||0));
 $('cnt').textContent=`${r.length} of ${allP().length} projects match`;
 $('more').hidden=all||r.length<=25;$('more').textContent=`Show all ${r.length} projects`;$('at').innerHTML=(all?r:r.slice(0,25)).map(p=>`<tr><td><a href="#${esc(p.d)}">${esc(D[p.d]?.map)}</a></td><td>${tag(p.s)}</td><td>${esc(p.y||'not given')}</td><td>${esc(p.o)}</td><td>${esc(p.a)}${p.b?`<small>${esc(p.b)}</small>`:''}</td><td class="r">${p.p?inr(p.p)+' '+p.u:''}</td><td class="r">${p.g?p.g.toFixed(2):''}</td></tr>`).join('')}
$('tots').innerHTML=[['61','tribal (TDF) projects, over 40,000 families, April 2025','psu'],['51','watershed projects, over 50,000 families, April 2025','psu'],['258','farmer producer organisations, 1,32,720 members, October 2026','farm'],['959','MEDP trainings for 28,770 people, March 2022','nij22'],['102','LEDP projects for 13,707 people, March 2022','nij22'],['₹5,703.74 crore','NABARD business in the state, 2025-26, mostly loans','nn']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}. <a href="${SOURCES[x[2]][1]}">Source</a></span></div>`).join('');
$('srcs').innerHTML=Object.values(SOURCES).map(s=>`<li><a href="${s[1]}">${s[0]}</a></li>`).join('');

// Saving: plans always live in this browser's localStorage. Added projects use the page's shared database on claude.ai, this browser otherwise.
let db=null;const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}},lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const set=(c,v)=>{if(c==='plans'){plans=v;drawPlan()}else{extra=v;drawMap();drawInfo();drawAll();drawScheme()}}, get=c=>c==='plans'?plans:extra;
async function put(c,o){const old=get(c),i=old.findIndex(x=>x.id===o.id);set(c,i<0?[...old,o]:old.map(x=>x.id===o.id?o:x));
 if(c==='plans')return savePlans();
 if(!db){lsSet('nabard-'+c,get(c));return}
 try{const{id,...v}=o;await db.doc(c+'/'+id).set(v)}catch{set(c,old);toast('Could not save. You may only have viewing access.')}}
async function del(c,id){const old=get(c),o=old.find(x=>x.id===id);if(!o)return;set(c,old.filter(x=>x.id!==id));
 if(c==='plans'){if(!savePlans())return}else if(!db)lsSet('nabard-'+c,get(c));else try{await db.doc(c+'/'+id).delete()}catch{set(c,old);return toast('Could not remove it.')}
 toast('Removed.',()=>put(c,o))}
function savePlans(){const ok=lsSet('nabard-plans',plans);$('where').textContent=ok?'Saved in this browser. It will not show on another device or browser.':'This browser is blocking storage, so the plan will be lost when you close the page. Copy it for Excel.';if(!ok)toast('Could not save in this browser.');return ok}
addEventListener('storage',e=>{if(e.key==='nabard-plans'||e.key===null)set('plans',lsGet('nabard-plans'))});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let tt;function toast(m,undo){const t=$('toast');t.firstChild.textContent=m;t.lastChild.hidden=!undo;t.lastChild.onclick=()=>{undo?.();t.hidden=true};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,6000)}
async function connect(){set('plans',lsGet('nabard-plans'));set('projects',lsGet('nabard-projects'));savePlans();
 let d=null;try{d=await window.claude?.use?.('db')}catch{}
 if(!d)return;db=d;
 db.collection('projects').onSnapshot(s=>set('projects',s.docs.map(x=>({...x.data(),id:x.id})).sort((a,b)=>(a.at||0)-(b.at||0))),()=>toast('Projects you added could not be loaded. Reload to try again.'));
 // Once per browser: bring over plans saved in the database by the earlier version. The database copy is left alone.
 let moved=true;try{moved=!!localStorage.getItem('nabard-plans-moved')}catch{}
 if(!moved){let stop;stop=db.collection('plans').onSnapshot(s=>{if(moved)return;moved=true;
  const old=s.docs.map(x=>({...x.data(),id:x.id})).filter(o=>!plans.some(p=>p.id===o.id));
  if(old.length)set('plans',[...plans,...old].sort((a,b)=>(a.at||0)-(b.at||0)));
  if(savePlans())lsSet('nabard-plans-moved',1);setTimeout(()=>typeof stop==='function'&&stop())},()=>toast('Plans from the earlier version could not be loaded. Reload to try again.'))}}

const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('Copying was blocked by the browser.')}};
function brief(d){return [`${d.map} district: NABARD proposal brief`,`Population (Census 2011): ${inr(d.pop)}; rural ${pc(d.rural)}; literacy ${pc(d.lit)}; ${d.sex} women per 1,000 men`,`SC ${pc(d.sc)}; ST ${pc(d.st)}; Hindu ${pc(d.hin)}; Muslim ${pc(d.mus)}; Christian ${pc(d.chr)}; Sarna and similar ${pc(d.sar)}`,`Aspirational District: ${d.asp?'yes':'no'}. District product: ${d.odop}`,`Blocks: ${(B.filter(b=>b.d===d.id).map(b=>`${b.n} (ST ${b.st==null?'n/a':b.st+'%'}, SC ${b.sc==null?'n/a':b.sc+'%'})`).join(', '))||d.blocks.join(', ')}`,`Activity ideas: ${ideas(d.id).join('; ')}`,...['LEDP','TDF','SDP'].map(s=>{const f=fit(d,s);return `${s==='LEDP'?'MEDP / LEDP':s} planning score ${f.t} of 8: ${f.w.join('; ')}`}),'NABARD projects found:',...inD(d.id).map(p=>`- ${CODE[p.s]||p.s}, ${p.y||'year not given'}, ${p.o}: ${p.a}${p.b?' ('+p.b+')':''}${p.p?', '+inr(p.p)+' '+p.u:''}${p.g?', '+lakh(p.g):''}`),`Contact: ${d.mail||d.office}`].join('\n')}
const briefB=b=>{const d=D[b.d];return [`${b.n} block, ${d.map} district: NABARD proposal brief`,...(b.pop==null?['No census block figures.']:[`Population (Census 2011): ${inr(b.pop)} in ${inr(b.hh)} households; ${b.sex} women per 1,000 men`,`SC ${pc(b.sc)}; ST ${pc(b.st)}; literacy ${pc(b.lit)}, women ${pc(b.flit)}`,`Workers in farming ${pc(b.farm)}; home-industry workers ${inr(b.craft)}`,`Villages: ${b.v}; mostly tribal ${b.vst}; mostly SC ${b.vsc}`,`Largest tribal villages (ST people): ${b.tst.map(x=>x[0]+' '+x[1]).join(', ')||'none'}`,...hints(b).map(x=>`${x[0]}: ${x[1]}. ${x[2]}`)]),'NABARD projects found in the block:',...(inB(b).map(p=>`- ${CODE[p.s]||p.s}, ${p.y||'year not given'}, ${p.o}: ${p.a}`)),`Contact: ${d.mail||d.office}`].join('\n')};
const addPlan=async o=>{if(await put('plans',{id:uid(),at:Date.now(),st:'Idea',nt:'',...o}))toast('Added to your plan.')};

const act=t=>{const p=t.closest('path');if(!p)return false;if(p.dataset.b)pick(p.dataset.b);else if(p.dataset.id)select(p.dataset.id);else return false;return true};
$('map').addEventListener('click',e=>{if(act(e.target)&&innerWidth<861&&state.blk)top()});
$('map').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act(e.target)}});
$('map').addEventListener('pointermove',e=>{const p=e.target.closest('path'),l=L[state.layer];if(!p)return;const b=BY[p.dataset.b],d=D[p.dataset.id];$('hov').textContent=b?`${b.n}, ${D[b.d].map}: ${b.pop==null&&state.layer!=='proj'?'no figure':(l.fb||l.f)(l.b(b))}`:d&&l.d?`${d.map}: ${l.f(l.d(d))}`:d?d.map:''});
$('map').addEventListener('pointerleave',()=>$('hov').textContent='');
$('crumb').addEventListener('click',e=>{const t=e.target;if('home' in t.dataset)home();if(t.dataset.mode)home(t.dataset.mode)});
$('layer').onchange=e=>{state.layer=e.target.value;const l=L[state.layer];if(!l.b&&(state.zoom||state.mode==='b'))return home('d');if(!l.d&&!state.zoom)state.mode='b';show()};
$('goto').onchange=e=>e.target.value?select(e.target.value):home();
const findB=()=>{const q=$('fb').value.trim().toLowerCase();const b=B.find(b=>`${b.n}, ${D[b.d].map}`.toLowerCase()===q)||(B.filter(b=>b.n.toLowerCase()===q).length===1&&B.find(b=>b.n.toLowerCase()===q));if(b){pick(b.id);$('fb').value=''}return b};
$('fb').addEventListener('input',findB);$('fb').addEventListener('keydown',e=>{if(e.key==='Enter'&&!findB()){const q=e.target.value.trim().toLowerCase(),b=q&&B.find(b=>b.n.toLowerCase().includes(q));if(b){pick(b.id);e.target.value=''}else toast('No block with that name.')}});
$('info').addEventListener('click',e=>{const t=e.target;if(t.id==='planhere'){$('p-d').value=state.sel;fillB(BY[state.blk]?.n);drawEst();go('my-plan')}if(t.id==='copyd')state.blk?copy(briefB(BY[state.blk]),'Block brief copied.'):copy(brief(D[state.sel]),'District brief copied.');if(t.dataset.delp)del('projects',t.dataset.delp);if(t.dataset.b){pick(t.dataset.b);top()}if(t.dataset.dist)select(t.dataset.dist)});
$('ss').onchange=e=>go('scheme-'+e.target.value);
$('sd').addEventListener('click',e=>{const t=e.target;if(t.dataset.plan){$('p-s').value=t.dataset.plan;$('p-s').dispatchEvent(new Event('change'));go('my-plan')}if(t.dataset.all){$('fs').value=t.dataset.all;$('fd').value='';$('q').value='';drawAll();go('projects')}});
const fillB=v=>{$('p-b').innerHTML='<option value="">Any block</option>'+B.filter(b=>b.d===$('p-d').value).map(b=>`<option>${b.n}</option>`).join('');$('p-b').value=v||''};
$('p-d').addEventListener('change',()=>fillB());
const fillN=()=>$('nbl').innerHTML=B.filter(b=>b.d===$('n-d').value).map(b=>`<option value="${b.n}">`).join('');$('n-d').onchange=fillN;
$('first').addEventListener('click',e=>{const i=e.target.dataset.first;if(i){const{d,s,f,n,a}=FIRST[i];addPlan({d,s,f,n,a})}});
$('pf').addEventListener('input',drawEst);$('p-s').addEventListener('change',e=>{$('p-n').value={MEDP:40,LEDP:60,TDF:300,SDP:30,FPO:350}[e.target.value];drawEst()});
$('pf').onsubmit=e=>{e.preventDefault();addPlan({d:$('p-d').value,b:$('p-b').value,s:$('p-s').value,f:$('p-f').value,n:Math.max(1,+$('p-n').value||1),a:$('p-a').value.trim()});$('p-a').value=''};
$('pt').addEventListener('change',e=>{const id=e.target.dataset.st||e.target.dataset.nt,p=plans.find(x=>x.id===id);if(p)put('plans',{...p,...(e.target.dataset.st?{st:e.target.value}:{nt:e.target.value})})});
$('pt').addEventListener('click',e=>{if(e.target.dataset.del)del('plans',e.target.dataset.del)});
$('copyplan').onclick=()=>copy([['District','Block','Scheme','Activity','People','Estimate (Rs lakh)','Stage','Notes'],...plans.map(p=>[D[p.d]?.map,p.b||'',p.s,p.a,p.n,estimate(p.s,p.n,p.f)[0].toFixed(2),p.st,p.nt])].map(r=>r.map(x=>String(x??'').replace(/[\t\n]/g,' ').replace(/^[=+@-]/,"'$&")).join('\t')).join('\n'),'Plan copied. Paste it into Excel or Sheets.');
$('ff').onsubmit=e=>e.preventDefault();$('q').oninput=drawAll;$('more').onclick=()=>{all=true;drawAll()};$('fs').onchange=drawAll;$('fd').onchange=drawAll;
$('addp').onclick=()=>{$('n-d').value=$('fd').value||state.sel;fillN();$('n-y').value=new Date().getFullYear();$('dlg').showModal()};$('ncancel').onclick=()=>$('dlg').close();
$('nf').onsubmit=()=>{put('projects',{id:uid(),at:Date.now(),d:$('n-d').value,s:$('n-s').value,y:+$('n-y').value,b:$('n-b').value.trim(),o:$('n-o').value.trim(),a:$('n-a').value.trim()});for(const i of['n-b','n-o','n-a'])$(i).value='';toast('Project saved.')};
addEventListener('hashchange',route);

const FIELDS=['p-d','p-s','p-f','p-n','p-a','q','fs','fd','n-d','n-s','n-y','n-b','n-o','n-a'];
async function boot(saved){for(const k of['layer','mode','sch','view'])if(saved?.[k])state[k]=saved[k];if(!L[state.layer])state.layer='st';if(!S[state.sch])state.sch='medp';if(D[saved?.sel])state.sel=saved.sel;state.zoom=!!saved?.zoom;$('p-d').value='chatra';
 for(const i of FIELDS)if(saved?.v?.[i]!=null)$(i).value=saved.v[i];show0();drawEst();drawAll();drawScheme();route();connect();
 let w0=$('map').clientWidth;new ResizeObserver(()=>{const w=$('map').clientWidth;if(w&&Math.abs(w-w0)>8){w0=w;drawMap()}}).observe($('mapbox'));
 try{B=BLOCKS;
  for(const b of B){BY[b.id]=b;let x=0,y=0,X=[1e9,-1e9],Y=[1e9,-1e9];for(const s of b.p.split('M').slice(1)){const n=s.match(/-?\d+/g).map(Number);x=n[0];y=n[1];for(let i=2;i<=n.length;i+=2){X=[Math.min(X[0],x),Math.max(X[1],x)];Y=[Math.min(Y[0],y),Math.max(Y[1],y)];x+=n[i]||0;y+=n[i+1]||0}}b.bb=[X[0]/10,Y[0]/10,(X[1]-X[0])/10,(Y[1]-Y[0])/10]}
  $('fbl').innerHTML=B.map(b=>`<option value="${b.n}, ${D[b.d].map}">`).join('');if(BY[saved?.blk])state.blk=saved.blk;fillB(saved?.v?.['p-b']);
  const h=location.hash.slice(1);if(BY[h.slice(6)]&&h.startsWith('block-')){state.blk=h.slice(6);state.sel=BY[state.blk].d;state.zoom=true}show();drawScheme()
 }catch{toast('Block details could not be loaded. Reload to try again.')}}
const show0=()=>{const l=state.layer;show();if(!B.length){state.layer=l;$('layer').value=l}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...state,v:Object.fromEntries([...FIELDS,'p-b'].map(i=>[i,$(i).value]))}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data??{});
}
