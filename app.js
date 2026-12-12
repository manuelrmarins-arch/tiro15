{
const P={1:[176,415],2:[176,322],3:[270,335],4:[364,322],5:[364,415],6:[112,415],7:[128,262],8:[270,257],9:[412,262],10:[428,415],11:[26,415],12:[75,234],13:[270,143],14:[465,234],15:[514,415]};
const ALL=Array.from({length:15},(_,i)=>i+1);
const ZONES=[{n:'Corta',l:'Corta distancia',p:[1,2,3,4,5]},{n:'Media',l:'Media distancia',p:[6,7,8,9,10]},{n:'Triples',l:'Triples',p:[11,12,13,14,15]}];
const zoneOf=p=>ZONES[Math.floor((p-1)/5)];
const KEY='tiro15.v1';
const OPTS={rn:[5,10,15],rs:[5,8,12],rz:['all','0','1','2'],pt:['3-5','5-8','7-10'],pp:['azar','misma','floja'],pc:[0,60,90],voz:[true,false]};
const DEF={rn:10,rs:8,rz:'all',pt:'3-5',pp:'azar',pc:0,voz:true};
let S={profiles:[{id:'p1',name:''}],prof:'p1',pstate:{},sessions:[],games:[],days:[],rutina:null,opts:{...DEF},teams:[],teamSel:'',match:null,matches:[],retos:[],retoOld:{},current:{start:Date.now(),shots:{}}};

/* ---------- Datos ---------- */
const int=(v,a,b)=>{v=Number(v);return Number.isInteger(v)&&v>=a&&v<=b?v:null};
const shotsClean=o=>{const r={};for(let p=1;p<=15;p++){const v=int(o&&o[p],0,10);if(v!==null)r[p]=v}return r};
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);
function clean(d){d=d&&typeof d==='object'?d:{};
  const sessions=(Array.isArray(d.sessions)?d.sessions:[]).filter(s=>s&&typeof s==='object').map(s=>({id:String(Number(s.id)||Date.now()+Math.random()),date:Number(s.date)||Date.now(),shots:shotsClean(s.shots),...(s.type==='rutina'?{type:'rutina'}:{})})).filter(s=>Object.keys(s.shots).length);
  const games=(Array.isArray(d.games)?d.games:[]).filter(g=>g&&(g.type==='reloj'||g.type==='presion')).map(g=>{const shots=(Array.isArray(g.shots)?g.shots:[]).slice(0,50).filter(x=>Array.isArray(x)&&int(x[0],1,15)).map(x=>[Number(x[0]),!!x[1]]);
    return{id:String(Number(g.id)||Date.now()+Math.random()),date:Number(g.date)||Date.now(),type:g.type,shots,made:shots.filter(x=>x[1]).length,n:shots.length,target:int(g.target,1,10)||0,total:int(g.total,1,15)||0,secs:int(g.secs,0,600)||0,win:!!g.win,why:['tiempo','tiros',''].includes(g.why)?g.why:''}}).filter(g=>g.n);
  const days=[...new Set((Array.isArray(d.days)?d.days:[]).filter(dayOk))];
  let rutina=null;const r=d.rutina;
  if(r&&dayOk(r.day)&&Array.isArray(r.items)){const items=r.items.map(x=>({p:int(x&&x.p,1,15),goal:int(x&&x.goal,1,10)||5,res:int(x&&x.res,0,10)})).filter(x=>x.p);if(items.length)rutina={day:r.day,done:!!r.done,items}}
  const opts={...DEF};const o=d.opts||{};for(const k in OPTS)if(OPTS[k].includes(o[k]))opts[k]=o[k];
  const tin=Array.isArray(d.teams)?d.teams:(d.team&&(txt(d.team.name,30)||cleanPlayers(d.team.players).length)?[{id:'t1',name:d.team.name,players:d.team.players}]:[]);
  const teams=[];for(const t of tin.slice(0,10)){if(!t||typeof t!=='object')continue;let id=idOk(t.id)?t.id:uid();if(teams.some(x=>x.id===id))id=uid();teams.push({id,name:txt(t.name,30),players:cleanPlayers(t.players)})}
  const teamSel=teams.some(t=>t.id===d.teamSel)?d.teamSel:(teams[0]?teams[0].id:'');
  const match=cleanMatch(d.match);const matches=(Array.isArray(d.matches)?d.matches:[]).map(cleanMatch).filter(m=>m&&m.ev.length);
  for(const m of [match,...matches])if(m&&!m.tid){const t=teams.find(t=>t.name.toLowerCase()===m.team.toLowerCase());if(t)m.tid=t.id}
  const profiles=[];for(const p of (Array.isArray(d.profiles)?d.profiles:[]).slice(0,4)){if(p&&idOk(p.id)&&!profiles.some(x=>x.id===p.id))profiles.push({id:p.id,name:txt(p.name,20)})}
  if(!profiles.length)profiles.push({id:'p1',name:''});
  const prof=profiles.some(p=>p.id===d.prof)?d.prof:profiles[0].id;const fix=x=>{x.pid=profiles.some(p=>p.id===x.pid)?x.pid:profiles[0].id};
  sessions.forEach((x,i)=>{x.pid=(Array.isArray(d.sessions)?d.sessions:[]).find(o=>o&&String(o.id)===x.id)?.pid;fix(x)});
  games.forEach(x=>{x.pid=(Array.isArray(d.games)?d.games:[]).find(o=>o&&String(o.id)===x.id)?.pid;fix(x)});
  const retos=[],retoOld={};const cut=Date.now()-183*864e5;const pidOk=id=>profiles.some(p=>p.id===id)?id:profiles[0].id;
  const oldAdd=(pid,k,v)=>{const o=retoOld[pid]=retoOld[pid]||{};const a=o[k]=o[k]||[0,0,0,0];for(let i=0;i<4;i++)a[i]+=v[i]};
  if(d.retoOld&&typeof d.retoOld==='object')for(const pid in d.retoOld){const o=d.retoOld[pid];if(!profiles.some(p=>p.id===pid)||!o||typeof o!=='object')continue;for(let k=0;k<=15;k++){const v=o[k];if(Array.isArray(v)&&v.length===4&&v.every(x=>int(x,0,1e6)!==null))oldAdd(pid,k,v)}}
  for(const r of (Array.isArray(d.retos)?d.retos:[]).slice(-3000)){if(!r||typeof r!=='object')continue;const t=int(r.t,1,30),q=int(r.p,0,15),n=int(r.n,1,100),m=int(r.m,0,100),sc=int(r.s,0,999);if(!t||q===null||!n||m===null)continue;
    const x={id:String(r.id||uid()),pid:pidOk(r.pid),d:Number(r.d)||Date.now(),t,p:q,m,n,ok:!!r.ok,...(r.x?{x:1}:{}),...(sc!==null?{s:sc}:{})};
    if(x.d<cut)oldAdd(x.pid,x.p,[m,n,1,x.ok?1:0]);else retos.push(x)}
  const pstate={};if(d.pstate&&typeof d.pstate==='object'&&!d._inner)for(const p of profiles){const o=d.pstate[p.id];if(p.id!==prof&&o&&typeof o==='object'){const c=clean({current:o.current,rutina:o.rutina,days:o.days,_inner:1});pstate[p.id]={current:c.current,rutina:c.rutina,days:c.days}}}
  return{profiles,prof,pstate,sessions,games,days,rutina,opts,teams,teamSel,match,matches,retos,retoOld,current:{start:Number(d.current&&d.current.start)||Date.now(),shots:shotsClean(d.current&&d.current.shots)}}}
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n):'';
const idOk=v=>typeof v==='string'&&/^[a-z0-9]{1,12}$/.test(v);
const cleanPlayers=a=>(Array.isArray(a)?a:[]).slice(0,40).map(p=>({id:p&&typeof p.id==='string'&&/^[a-z0-9]{1,12}$/.test(p.id)?p.id:null,name:txt(p&&p.name,24),num:String((p&&p.num)??'').replace(/\D/g,'').slice(0,3),cat:txt(p&&p.cat,20),...(p&&p.off?{off:true}:{})})).filter(p=>p.id&&p.name);
function cleanMatch(m){if(!m||typeof m!=='object')return null;const players=cleanPlayers(m.players);
  const ev=(Array.isArray(m.ev)?m.ev:[]).slice(0,1500).map(e=>({q:int(e&&e.q,1,5)||1,s:e&&e.s==='b'?'b':'a',p:e&&e.s!=='b'&&players.some(x=>x.id===e.p)?e.p:'',v:int(e&&e.v,1,3),t:Number(e&&e.t)||0})).filter(e=>e.v&&(e.s==='b'||e.p));
  return{id:String(Number(m.id)||Date.now()),tid:idOk(m.tid)?m.tid:'',start:Number(m.start)||Date.now(),ended:Number(m.ended)||0,team:txt(m.team,30)||'Mi equipo',rival:txt(m.rival,30)||'Rival',q:int(m.q,1,5)||1,players,ev}}
const load=()=>{try{const t=localStorage.getItem(KEY);if(t)S=clean(JSON.parse(t))}catch(e){}};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('No se pudo guardar')}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

const $=id=>document.getElementById(id);
const MS=()=>S.sessions.filter(s=>s.pid===S.prof),MG=()=>S.games.filter(g=>g.pid===S.prof);
const profName=p=>p.name||'Jugador '+(S.profiles.indexOf(p)+1);
const curProf=()=>S.profiles.find(p=>p.id===S.prof)||S.profiles[0];
const pct=(m,a)=>a?Math.round(100*m/a):0;
const col=p=>p>=70?'var(--ok)':p>=40?'var(--mid)':'var(--low)';
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dkey(new Date());
function agg(list){const pos={};for(let p=1;p<=15;p++)pos[p]={m:0,a:0};for(const sh of list)for(const k in sh){pos[k].m+=sh[k];pos[k].a+=10}
  const z=ZONES.map(Z=>Z.p.reduce((r,p)=>({m:r.m+pos[p].m,a:r.a+pos[p].a}),{m:0,a:0}));
  const t=z.reduce((r,x)=>({m:r.m+x.m,a:r.a+x.a}),{m:0,a:0});return{pos,z,t}}
const shotRes=shots=>{const r={};for(const[p,ok]of shots){r[p]=r[p]||{m:0,a:0};r[p].a++;if(ok)r[p].m++}return r};

/* ---------- Cancha ---------- */
function court(res,mode,interactive,hl){
  let s=`<svg viewBox="-10 82 560 388" role="img" aria-label="Media cancha con 15 posiciones">
  <rect x="-10" y="82" width="560" height="388" fill="#0c131b"/>
  <rect x="20" y="82" width="500" height="368" fill="url(#t15-planks)"/>
  <rect x="20" y="82" width="500" height="368" fill="url(#t15-light)"/>
  <path d="M50 450V351A225 225 0 0 1 490 351V450Z" fill="#fff" fill-opacity=".05"/>
  <rect x="188.5" y="257" width="163" height="193" fill="url(#t15-paint)"/>
  <g fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="4" stroke-linecap="round">
   <rect x="188.5" y="257" width="163" height="193"/>
   <path d="M210 257A60 60 0 0 1 330 257"/>
   <path d="M210 257A60 60 0 0 0 330 257" stroke-dasharray="10 9"/>
   <path d="M50 450V351A225 225 0 0 1 490 351V450"/>
   <path d="M228 398A42 42 0 0 1 312 398"/>
   <path d="M20 450H520M20 82V450M520 82V450"/>
   ${[300,330,360].map(y=>`<path d="M188.5 ${y}h-10M351.5 ${y}h10"/>`).join('')}
  </g>
  <rect x="20" y="450" width="500" height="20" fill="#0c131b"/>
  <circle cx="270" cy="398" r="46" fill="url(#t15-glow)"/>
  <rect x="238" y="406" width="64" height="7" rx="2" fill="#f4f7fa" filter="url(#t15-sh)"/>
  <line x1="270" y1="406" x2="270" y2="399" stroke="#f4f7fa" stroke-width="3"/>
  <circle cx="270" cy="397" r="10" fill="none" stroke="#ff7a1a" stroke-width="4"/>
  <path d="M261 400l3 9M270 401v9M279 400l-3 9" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>`;
  const C=2*Math.PI*26;let pills='';
  for(let p=1;p<=15;p++){const[x,y]=P[p];const r=res[p];const has=r&&r.a>0;const v=has?pct(r.m,r.a):0;const on=hl===p;
    const c=on?'#ff7a1a':has?(v>=70?'#2fd27a':v>=40?'#ffa726':'#ff4d4d'):'';
    const lbl=has?(mode==='pct'?v+'%':r.m+'/'+r.a):'';
    s+=`<g class="pos" data-p="${p}" ${interactive?`tabindex="0" role="button" aria-label="Posición ${p}${has?', '+lbl:''}"`:''} ${hl&&!on?'opacity=".45"':''}>
     <circle cx="${x}" cy="${y}" r="34" fill="transparent"/>
     ${c?`<circle cx="${x}" cy="${y}" r="34" fill="${c}" opacity=".25"/>`:''}
     <circle class="dot" cx="${x}" cy="${y}" r="27" fill="url(#t15-btn)" stroke="#e9eef3" stroke-width="2.5" filter="url(#t15-sh)"/>
     <circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="6"/>
     ${c?`<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(on?2*Math.PI*22:Math.max(2*Math.PI*22*v/100,.01)).toFixed(1)} 200" transform="rotate(-90 ${x} ${y})"/>`:''}
     <text x="${x}" y="${y+(has&&mode==='pct'?6:9)}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${has&&mode==='pct'?18:25}" fill="#fff">${has&&mode==='pct'?v+'%':p}</text>
    </g>`;
    if(has&&!hl)pills+=`<g pointer-events="none"><rect x="${x+4}" y="${y-50}" width="${mode==='pct'?30:50}" height="22" rx="11" fill="${mode==='pct'?'#0e151d':c}" stroke="#fff" stroke-opacity=".25"/><text x="${x+4+(mode==='pct'?15:25)}" y="${y-33.5}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="17" fill="${mode==='pct'?'#f2f5f8':'#0e151d'}">${mode==='pct'?p:lbl}</text></g>`}
  return s+pills+'</svg>'}

function zones(a){return `<div class="big"><div class="num" style="color:${a.t.a?col(pct(a.t.m,a.t.a)):'var(--mute)'}">${a.t.a?pct(a.t.m,a.t.a)+'%':'–'}</div><span>${a.t.m} de ${a.t.a} canastas</span></div>`+
  ZONES.map((Z,i)=>{const z=a.z[i],v=pct(z.m,z.a);return `<div class="zrow"><b>${Z.n} <small style="color:var(--mute);font-weight:400">${Z.p[0]}–${Z.p[4]}</small></b><div class="bar"><i style="width:${v}%;background:${col(v)}"></i></div><div class="v">${z.a?v+'% · '+z.m+'/'+z.a:'sin tiros'}</div></div>`}).join('')}

const fmtDate=t=>{const d=new Date(t);return d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})+' · '+d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})};

/* ---------- Entrenar ---------- */
function renderTrain(){$('pbar-train').innerHTML=profBar();const sh=S.current.shots;const a=agg([sh]);const res={};for(const k in sh)res[k]={m:sh[k],a:10};
  $('c-train').innerHTML=court(res,'frac',true);const n=Object.keys(sh).length;
  if(cur==='train')$('hdr').textContent=n?`${n} de 15 posiciones`:'Sesión nueva';
  $('sum-train').innerHTML=`<h2 style="font-size:24px;margin-bottom:6px">Esta sesión</h2>`+zones(a);
  $('save').disabled=!n;$('reset').disabled=!n;
  $('hint').textContent=n===15?'¡Completaste las 15 posiciones! Toca Guardar sesión.':'Toca una posición en la cancha para anotar cuántas entraron de 10.'}

/* ---------- Perfiles ---------- */
function profBar(label){return `<div class="pbar"><div class="lab">${label||'¿Quién entrena?'}</div><div class="seg">${S.profiles.map(p=>`<button data-prof="${p.id}" class="${p.id===S.prof?'on':''}" aria-pressed="${p.id===S.prof}">${esc(profName(p))}</button>`).join('')}${S.profiles.length<4?'<button class="ghost" data-addprof>+ Agregar</button>':''}<button class="ghost edb" data-editprof aria-label="Editar perfil" title="Editar perfil">${PEN}</button></div></div>`}
function switchProf(id){if(id===S.prof||!S.profiles.some(p=>p.id===id))return;S.pstate[S.prof]={current:S.current,rutina:S.rutina,days:S.days};
  const o=S.pstate[id]||{};delete S.pstate[id];S.prof=id;S.current=o.current||{start:Date.now(),shots:{}};S.rutina=o.rutina||null;S.days=o.days||[];store();render();show(cur);toast(`Ahora entrena: ${profName(curProf())}`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-prof],[data-addprof],[data-editprof]');if(!b)return;
  if(b.dataset.prof)switchProf(b.dataset.prof);
  else if(b.hasAttribute('data-addprof')){if(S.profiles.length>=4){toast('Máximo 4 perfiles');return}
    form('Nuevo perfil',[{k:'name',l:'Nombre o apodo',max:20,ph:'Por ejemplo: Mateo'}],v=>{const p={id:uid(),name:txt(v.name,20)};S.profiles.push(p);switchProf(p.id)})}
  else{const p=curProf();form('Editar perfil',[{k:'name',l:'Nombre o apodo',v:p.name,max:20,ph:'Por ejemplo: Mateo'}],v=>{p.name=txt(v.name,20);store();render();show(cur)},
    S.profiles.length>1?'Borrar este perfil':'',()=>ask('¿Borrar perfil?',`Se borran ${esc(profName(p))} y todos sus tiros, retos y rutinas. Los partidos no se tocan.`,'Borrar perfil',()=>{
      const id=p.id;S.sessions=S.sessions.filter(x=>x.pid!==id);S.games=S.games.filter(x=>x.pid!==id);S.retos=S.retos.filter(x=>x.pid!==id);delete S.retoOld[id];delete S.pstate[id];S.profiles=S.profiles.filter(x=>x.id!==id);
      const n=S.profiles[0];const o=S.pstate[n.id]||{};delete S.pstate[n.id];S.prof=n.id;S.current=o.current||{start:Date.now(),shots:{}};S.rutina=o.rutina||null;S.days=o.days||[];store();render();show(cur);toast('Perfil borrado')}))}});

/* ---------- Inicio ---------- */
const ICO={ball:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/></svg>',
 timer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4M12 2v3"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16M6 16l4-5 3 3 5-7"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>'};
function renderHome(){const a=agg(MS().map(s=>s.shots)).t;const R=S.rutina&&S.rutina.day===today()?S.rutina:null;const st=streak();
  const n=MS().length+MG().length+S.matches.length;const live=S.match;
  const tile=(go,ic,t,sub,val)=>`<button class="tile" data-go="${go}"><span class="ic">${ICO[ic]}</span><span><b>${t}</b><small>${sub}</small></span><span class="val">${val||''}</span></button>`;
  $('home').innerHTML=`<img class="home-logo" src="logo.jpg" alt="Tiro 15" width="480" height="501">
  ${profBar()}
  <button class="pri go" data-go="match" style="margin-top:12px">${live?`Seguir partido · ${mscore(live).a}–${mscore(live).b}`:'Empezar partido'}</button>
  ${tile('train','ball','Práctica de tiros','15 posiciones · 10 tiros en cada una',Object.keys(S.current.shots).length?Object.keys(S.current.shots).length+'/15':'')}
  ${tile('play','timer','Retos de entrenamiento',R&&R.done?'Rutina de hoy completa':'Rutina del día, contra reloj y bajo presión',st?st+(st===1?' día':' días'):'')}
  ${tile('stats','chart','Estadísticas','Rendimiento por posición, zona y jugador',a.a?pct(a.m,a.a)+'%':'')}
  ${tile('hist','cal','Historial',n?`${n} ${n===1?'registro guardado':'registros guardados'}`:'Todavía no hay registros','')}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();show(b.dataset.go)}});

/* ---------- Retos ---------- */
function streak(){const set=new Set(S.days);const d=new Date();if(!set.has(dkey(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(dkey(d))){n++;d.setDate(d.getDate()-1)}return n}
function weakest(){const a=agg(MS().map(s=>s.shots)).pos;return ALL.filter(p=>a[p].a).sort((x,y)=>pct(a[x].m,a[x].a)-pct(a[y].m,a[y].a))}
function makeRutina(){const a=agg(MS().map(s=>s.shots)).pos;const pick=weakest().slice(0,3);
  const untried=ALL.filter(p=>!a[p].a).sort(()=>Math.random()-.5);
  while(pick.length<3&&untried.length)pick.push(untried.pop());
  const rest=ALL.filter(p=>!pick.includes(p));pick.push(rnd(rest));
  return pick.map(p=>({p,goal:a[p].a?Math.min(10,Math.floor(pct(a[p].m,a[p].a)/10)+1):5,res:null}))}
function getRutina(){if(!S.rutina||S.rutina.day!==today()){S.rutina={day:today(),done:false,items:makeRutina()};store()}return S.rutina}
function seg(k,vals,labels){return `<div class="seg" role="group">${vals.map((v,i)=>`<button data-k="${k}" data-v="${String(v)}" class="${S.opts[k]===v?'on':''}" aria-pressed="${S.opts[k]===v}">${labels[i]}</button>`).join('')}</div>`}
function renderPlay(){const R=getRutina();const st=streak();const hecho=R.items.filter(x=>x.res!==null).length;
  const rel=MG().filter(g=>g.type==='reloj');const best=rel.length?rel.reduce((b,g)=>pct(g.made,g.n)>pct(b.made,b.n)?g:b):null;
  const pre=MG().filter(g=>g.type==='presion');const wins=pre.filter(g=>g.win).length;
  let ws=0;for(const g of [...pre].sort((a,b)=>b.date-a.date)){if(g.win)ws++;else break}
  $('play').innerHTML=profBar()+diaCard()+`
  <div class="card mode"><h2>Rutina del día${st?`<span class="badge">Racha: ${st} ${st===1?'día':'días'}</span>`:''}</h2>
   <p>${R.done?'¡Rutina de hoy completa! Vuelve mañana para seguir la racha.':`4 posiciones elegidas según lo que más te cuesta. Tira 10 en cada una y supera la meta. Llevas ${hecho} de 4.`}</p>
   ${R.items.map((x,i)=>{const Z=zoneOf(x.p);const ok=x.res!==null&&x.res>=x.goal;return `<button class="ritem" data-ri="${i}" ${R.done?'disabled style="opacity:1"':''}><span class="num">${x.p}</span><span>${Z.l}<small>Meta: ${x.goal} de 10</small></span><span class="res" style="color:${x.res===null?'var(--mute)':ok?'var(--ok)':'var(--low)'}">${x.res===null?'Anotar':x.res+'/10'+(ok?' ✓':'')}</span></button>`}).join('')}
  </div>
  <div class="card mode"><h2>Reto contra reloj</h2>
   <p>La app dice una posición al azar. Corre hasta ahí y tira antes de que se acabe el tiempo. Después marca si entró.</p>
   <div class="lab">Tiros</div>${seg('rn',OPTS.rn,['5','10','15'])}
   <div class="lab">Segundos para llegar y tirar</div>${seg('rs',OPTS.rs,['5 s','8 s','12 s'])}
   <div class="lab">Zona</div>${seg('rz',OPTS.rz,['Todas','Corta','Media','Triples'])}
   <div class="btns"><button class="pri" data-start="reloj">Empezar reto</button></div>
   ${best?`<div class="rec">Mejor resultado: ${best.made} de ${best.n} (${pct(best.made,best.n)}%) · ${rel.length} ${rel.length===1?'reto jugado':'retos jugados'}</div>`:''}
  </div>
  <div class="card mode"><h2>Tiro bajo presión</h2>
   <p>Como el final de un partido: tienes que anotar la meta con pocos tiros. Si fallas demasiado, pierdes.</p>
   <div class="lab">Meta</div>${seg('pt',OPTS.pt,['3 de 5','5 de 8','7 de 10'])}
   <div class="lab">Posición</div>${seg('pp',OPTS.pp,['Al azar','Siempre la misma','Mi más floja'])}
   <div class="lab">Reloj de partido</div>${seg('pc',OPTS.pc,['Sin reloj','60 s','90 s'])}
   <div class="btns"><button class="pri" data-start="presion">Empezar partido</button></div>
   ${pre.length?`<div class="rec">Ganados: ${wins} de ${pre.length}${ws>1?` · ${ws} seguidos`:''}</div>`:''}
  </div>
  <div class="card"><div class="lab" style="margin-top:0">Voz que dice las posiciones</div>${seg('voz',OPTS.voz,['Con voz','Sin voz'])}</div>`}
$('play').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){const k=b.dataset.k;const v=OPTS[k].find(x=>String(x)===b.dataset.v);S.opts[k]=v;store();renderPlay()}
  else if(b.dataset.ri!==undefined){const R=getRutina(),x=R.items[Number(b.dataset.ri)];if(!x||R.done)return;
    openSheet({p:x.p,had:x.res===null?undefined:x.res,sub:`${zoneOf(x.p).l} · meta: ${x.goal} de 10`,
      onSet:n=>{x.res=n;checkRutina();store();renderPlay();toast(n>=x.goal?'¡Meta cumplida!':`Posición ${x.p}: ${n} de 10`)},
      onClear:()=>{x.res=null;store();renderPlay()}})}
  else if(b.dataset.dia){const k=b.dataset.dia;if(k==='hoy')startDia(retoHoy());else if(k==='otro'){otroReto();renderPlay()}else if(k==='extra'&&RX)startDia(RX);else if(k==='quitar'){RX=null;renderPlay()}}
  else if(b.dataset.start==='reloj')startReloj();
  else if(b.dataset.start==='presion')startPresion()});
function checkRutina(){const R=S.rutina;if(R.done||R.items.some(x=>x.res===null))return;R.done=true;
  S.sessions.push({id:String(Date.now()),pid:S.prof,date:Date.now(),type:'rutina',shots:Object.fromEntries(R.items.map(x=>[x.p,x.res]))});
  if(!S.days.includes(R.day))S.days.push(R.day);
  const ok=R.items.filter(x=>x.res>=x.goal).length;setTimeout(()=>toast(`¡Rutina completa! Metas cumplidas: ${ok} de 4`),1900);renderHist();renderStats()}

/* ---------- Reto del día ---------- */
const wrap=p=>((p-1)%15+15)%15+1;
function seedRng(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  let a=h>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const RATE=p=>[.6,.5,.35][Math.floor((p-1)/5)];
const goalOf=st=>Math.max(1,Math.round(st.reduce((s,x)=>s+x.n*RATE(x.p),0)));
const MRT=()=>S.retos.filter(r=>r.pid===S.prof);
const tirosTxt=n=>n+(n===1?' tiro':' tiros');
function posHist(){const a=agg(MS().map(s=>s.shots)).pos;const ok=ALL.filter(p=>a[p].a>=10);if(ok.length<3)return null;
  const s=ok.sort((x,y)=>a[x].m/a[x].a-a[y].m/a[y].a);const av=p=>a[p].m/a[p].a;return{worst:s[0],best:s[s.length-1],av,a}}
function yesterday(){const d=new Date();d.setDate(d.getDate()-1);const k=dkey(d);let m=0,a=0;
  for(const s of MS())if(dkey(new Date(s.date))===k)for(const p in s.shots){m+=s.shots[p];a+=10}
  for(const g of MG())if(dkey(new Date(g.date))===k){m+=g.made;a+=g.n}
  for(const r of MRT())if(dkey(new Date(r.d))===k){m+=r.m;a+=r.n}return{m,a}}
const plan=(st,o)=>({kind:'plan',st,p:st[0].p,M:goalOf(st),mode:'total',...o});
const one=(p,n,o)=>plan([{p,n}],o);
/* Cada plantilla recibe R (sorteo) y devuelve el reto ya armado */
const RETOS=[
 ['Puntería',R=>{const p=R.p(),n=R.of([5,10,15]);const x=one(p,n);x.desc=`${tirosTxt(n)} desde la posición ${p}. Mínimo ${x.M} ${x.M===1?'acierto':'aciertos'}.`;return x}],
 ['Dos en uno',R=>{const p=R.p();let q=R.p();while(q===p)q=R.p();const n=R.of([5,8,10]);const M=Math.max(1,Math.round(n*Math.min(RATE(p),RATE(q))));
   return{...plan([{p,n},{p:q,n}]),mode:'each',M,desc:`${tirosTxt(n)} desde la ${p} y ${tirosTxt(n)} desde la ${q}. Mínimo ${M} en cada una.`}}],
 ['Racha',R=>{const p=R.p(),need=p>10?R.i(3,4):R.i(3,6);return{kind:'streak',p,need,max:20,desc:`Acierta ${need} seguidos desde la posición ${p}. Tienes 20 intentos como máximo.`}}],
 ['Maratón corto',R=>{const p=R.p();const st=[0,1,2,3,4].map(k=>({p:wrap(p+k),n:5}));const x=plan(st);x.desc=`5 tiros en cada posición: ${st.map(s=>s.p).join(', ')}. Meta: ${x.M} de 25 en total.`;return x}],
 ['Tour completo',R=>{const x=plan(ALL.map(p=>({p,n:1})));x.desc=`1 tiro en cada una de las 15 posiciones, de la 1 a la 15. Meta: ${x.M} de 15.`;return x}],
 ['Doble tour',R=>{const x=plan(ALL.map(p=>({p,n:2})));x.desc=`2 tiros en cada una de las 15 posiciones. Meta: ${x.M} de 30.`;return x}],
 ['Escalera',R=>{const p=R.p();const st=[1,2,3,4,5].map(k=>({p:wrap(p+k-1),n:k}));const x=plan(st);x.desc=`1 tiro en la ${st[0].p}, 2 en la ${st[1].p}, 3 en la ${st[2].p}, 4 en la ${st[3].p} y 5 en la ${st[4].p}. Meta: ${x.M} de 15.`;return x}],
 ['Primer tiro',R=>{const seq=R.shuf(ALL);return{kind:'firsts',p:seq[0],seq,need:5,max:15,desc:'Un solo tiro por posición, cada vez en una distinta. Acierta 5 seguidos. Tienes 15 intentos.'}}],
 ['Mejor que ayer',R=>{const y=yesterday();const sts=n=>{const p=R.p(),st=[];for(let k=0;k*5<n;k++)st.push({p:wrap(p+3*k),n:Math.min(5,n-5*k)});return st};
   if(!y.a){const x=plan(sts(20));x.desc=`Ayer no anotaste tiros, así que la meta sale de la dificultad: ${x.M} de 20, 5 tiros en cada posición: ${x.st.map(s=>s.p).join(', ')}.`;return x}
   const n=Math.min(50,Math.ceil(y.a/5)*5);const M=Math.max(1,Math.min(n,Math.round(y.m*n/y.a)));const x={...plan(sts(n)),M};
   x.desc=`Ayer acertaste ${y.m} de ${y.a}. Hoy: ${n} tiros, 5 en cada posición (${x.st.map(s=>s.p).join(', ')}). Iguala o supera ${M} aciertos.`;return x}],
 ['Zona fría',R=>{const h=posHist(),n=R.of([10,15]);if(!h){const x=one(R.p(),n);x.desc=`Todavía no hay datos para saber tu posición más floja, así que salió la ${x.p}. ${n} tiros, meta ${x.M}.`;return x}
   const p=h.worst,v=h.av(p);const M=Math.min(n,Math.floor(v*n)+1);return{...one(p,n),M,desc:`Tu posición más floja es la ${p} (${Math.round(v*100)}%). ${n} tiros desde ahí: supera tu promedio con ${M} o más aciertos.`}}],
 ['Zona caliente',R=>{const h=posHist(),n=R.of([10,15]);if(!h){const x=one(R.p(),n);x.desc=`Todavía no hay datos para saber tu mejor posición, así que salió la ${x.p}. ${n} tiros, meta ${x.M}.`;return x}
   const p=h.best,v=h.av(p);const M=Math.max(1,Math.min(n,Math.round(Math.min(v,.8)*n)));return{...one(p,n),M,desc:`Tu mejor posición es la ${p} (${Math.round(v*100)}%). ${n} tiros desde ahí, meta ${M}.`}}],
 ['Pares',R=>{const x=plan([2,4,6,8,10,12,14].map(p=>({p,n:3})));x.desc=`3 tiros en cada posición par (2, 4, 6, 8, 10, 12 y 14). Meta: ${x.M} de 21.`;return x}],
 ['Impares',R=>{const x=plan([1,3,5,7,9,11,13,15].map(p=>({p,n:3})));x.desc=`3 tiros en cada posición impar (1, 3, 5, 7, 9, 11, 13 y 15). Meta: ${x.M} de 24.`;return x}],
 ['Extremos',R=>{const n=R.of([5,8,10]);const M=Math.max(1,Math.round(n*RATE(15)));return{...plan([{p:1,n},{p:15,n}]),mode:'each',M,desc:`${tirosTxt(n)} desde la 1 y ${tirosTxt(n)} desde la 15. Mínimo ${M} en cada una.`}}],
 ['Sorpresa',R=>{const ps=R.shuf(ALL).slice(0,3);const x=plan(ps.map(p=>({p,n:5})));x.desc=`La app sorteó 3 posiciones: ${ps.join(', ')}. 5 tiros en cada una. Meta: ${x.M} de 15.`;return x}],
 ['Vidas',R=>{const p=R.p(),r=RATE(p);const M=Math.max(2,Math.round(5*r/(1-r)));return{kind:'lives',p,lives:5,M,desc:`Desde la posición ${p} tienes 5 vidas y cada fallo resta una. Consigue ${M} aciertos antes de quedarte sin vidas.`}}],
 ['Sube la meta',R=>{const p=R.p();const M=p<=5?3:p<=10?2:1;return{kind:'rounds',p,M,desc:`Desde la posición ${p}. Ronda 1: 3 aciertos en 5 tiros. Cada ronda que cumples, la meta sube 1 (4 en 6, 5 en 7…) hasta que falles. Pasa ${M} ${M===1?'ronda':'rondas'}.`}}],
 ['Doble o nada',R=>{const p=R.p(),n=R.of([10,15]);const M=Math.max(2,Math.round(n*RATE(p)));return{kind:'double',p,n,M,desc:`${n} tiros desde la ${p}. Cada acierto vale 1, pero si aciertas dos seguidos el segundo vale 2. Dos fallos seguidos restan 1. Meta: ${M} puntos.`}}],
 ['Contra reloj',R=>{const p=R.p(),n=R.of([10,15]);const x=one(p,n,{clock:120});x.desc=`${n} tiros desde la ${p} en 2 minutos. Meta: ${x.M}.`;return x}],
 ['Ritmo',R=>{const p=R.p(),n=R.of([10,15]);const x=one(p,n,{rhythm:5});x.desc=`${n} tiros desde la ${p}, uno cada 5 segundos. La app marca el ritmo. Meta: ${x.M}.`;return x}],
 ['Rutina perfecta',R=>{const p=R.p(),n=R.of([5,10]);const x=one(p,n,{tip:'Antes de cada tiro: respira, flexiona las rodillas y termina el movimiento con la mano arriba.'});x.desc=`${n} tiros desde la ${p} con la rutina completa: respirar, flexionar y terminar el movimiento. Meta: ${x.M}.`;return x}],
 ['Cansado',R=>{const p=R.p(),n=R.of([5,10]);const x=one(p,n,{tip:'Haz 5 sentadillas antes de cada tiro.'});x.desc=`5 sentadillas antes de cada tiro. ${n} tiros desde la ${p}. Meta: ${x.M}.`;return x}],
 ['Tiro y vuelta',R=>{const p=R.p(),n=R.of([5,10]);const x=one(p,n,{tip:'Después de cada tiro, corre a tocar la línea y regresa.'});x.desc=`Después de cada tiro, corre a tocar la línea y regresa. ${n} tiros desde la ${p}. Meta: ${x.M}.`;return x}],
 ['Sin mirar',R=>{const p=R.p(),n=R.of([10,15]);const x=one(p,n,{hidden:true});x.desc=`${n} tiros desde la ${p} sin mirar el marcador. La app te muestra el resultado al final. Meta: ${x.M}.`;return x}],
 ['Duelo',R=>{const p=R.p(),n=R.of([5,10]);return{kind:'duel',p,n,desc:`Tú contra otra persona, alternando tiros desde la ${p}. ${n} tiros cada uno. Gana quien acierte más.`}}],
 ['Veinte aciertos',R=>{const p=R.p();const r=[0,1,2,3,4,5,6,7].reduce((s,k)=>s+RATE(wrap(p+k)),0)/8;const M=Math.min(60,Math.ceil(20/r));
   return{kind:'twenty',p,M,max:60,desc:`Llega a 20 aciertos con la menor cantidad de tiros. Empiezas en la ${p} y cambias de posición cada 5 tiros. Meta: 20 aciertos en ${M} tiros o menos.`}}],
 ['Remontada',R=>{const p=R.p(),n=R.of([10,15]);const x=one(p,n-3,{gift:3});x.desc=`Empiezas con 3 fallos de regalo ya contados. Logra ${x.M} aciertos de ${n} tiros desde la ${p} (te quedan ${n-3} tiros de verdad).`;x.N=n;return x}],
 ['Cierre',R=>{const h=posHist();const p=h?h.best:R.p();return{...one(p,1),M:1,tip:'Haz este tiro al final de tu sesión.',desc:h?`Al final de la sesión, 1 tiro desde tu mejor posición, la ${p}. Hay que acertarlo.`:`Al final de la sesión, 1 tiro desde la ${p} (todavía no hay datos para saber tu mejor posición). Hay que acertarlo.`}}],
 ['Mitad y mitad',R=>{const p=R.p(),n=R.of([10,14,20]);const q=wrap(p+7);const x=plan([{p,n:n/2},{p:q,n:n/2}]);x.desc=`${n/2} tiros desde la ${p} y ${n/2} desde la ${q}. Meta: ${x.M} de ${n} en total.`;return x}],
 ['Comodín',R=>({kind:'pick',p:0,desc:'Tú eliges la posición. La app pone la meta según tu promedio: 10 tiros.'})]];
function comodin(p){const a=agg(MS().map(s=>s.shots)).pos[p];const M=a.a>=10?Math.min(8,Math.round(10*a.m/a.a)+1):Math.max(1,Math.round(10*RATE(p)));
  return{...one(p,10),M,desc:`10 tiros desde la ${p}. ${a.a>=10?`Tu promedio ahí es ${pct(a.m,a.a)}%, así que la meta es`:'Meta'} ${M}.`}}
function buildReto(t,rng){const R={r:rng,i:(a,b)=>a+Math.floor(rng()*(b-a+1)),of:a=>a[Math.floor(rng()*a.length)],shuf:a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}};R.p=()=>R.i(1,15);
  const x=RETOS[t-1][1](R);x.t=t;x.name=RETOS[t-1][0];return x}
function retoHoy(){const rng=seedRng('tiro15-reto-'+today());const t=1+Math.floor(rng()*30);return buildReto(t,rng)}
let RX=null;
function otroReto(){const h=retoHoy().t;let t;do{t=1+Math.floor(Math.random()*30)}while(t===h||(RX&&t===RX.t));RX=buildReto(t,Math.random);RX.extra=true;return RX}

/* Estado del reto a partir de los tiros anotados (así "Deshacer" es fácil) */
function rstate(R,shots){const o={made:0,end:false,ok:false,p:R.p,line:'',score:null};const n=shots.length;
  const mine=shots.filter(x=>!x[2]);o.made=mine.filter(x=>x[1]).length;
  if(R.kind==='plan'){const T=R.st.reduce((s,x)=>s+x.n,0);let i=n,si=0;while(si<R.st.length&&i>=R.st[si].n){i-=R.st[si].n;si++}
    const per=R.st.map(()=>0);let c=0;R.st.forEach((s,k)=>{for(let j=0;j<s.n;j++){if(shots[c]&&shots[c][1])per[k]++;c++}});
    o.end=n>=T;o.ok=R.mode==='each'?per.every(v=>v>=R.M):o.made>=R.M;o.p=o.end?R.st[R.st.length-1].p:R.st[si].p;
    const g=R.gift||0;o.line=`Tiro ${Math.min(n+1,T)+g} de ${T+g}`+(R.st.length>1&&!o.end?` · posición ${si+1} de ${R.st.length}`:'');o.per=per;o.si=si}
  else if(R.kind==='streak'||R.kind==='firsts'){let run=0,best=0;for(const x of shots){run=x[1]?run+1:0;best=Math.max(best,run)}
    o.ok=best>=R.need;o.end=o.ok||n>=R.max||run+(R.max-n)<R.need;o.p=R.kind==='firsts'?R.seq[Math.min(n,R.seq.length-1)]:R.p;o.run=run;o.line=`Intento ${Math.min(n+1,R.max)} de ${R.max}`;o.score=best}
  else if(R.kind==='lives'){const lost=n-o.made;o.lives=R.lives-lost;o.end=o.lives<=0||n>=60;o.ok=o.made>=R.M;o.line=`Vidas: ${'♥'.repeat(Math.max(0,o.lives))}`}
  else if(R.kind==='rounds'){let g=3,rm=0,rs=0,done=0,end=false;for(const x of shots){rs++;if(x[1])rm++;if(rm>=g){done++;g++;rm=0;rs=0;if(g>9){end=true;break}}else if(rm+(g+2-rs)<g){end=true;break}}
    o.end=end;o.ok=done>=R.M;o.score=done;o.line=`Ronda ${done+1}: ${rm} de ${g} en ${g+2} tiros (llevas ${rs})`;o.rg=g}
  else if(R.kind==='double'){let pts=0;shots.forEach((x,i)=>{const pr=shots[i-1];if(x[1])pts+=pr&&pr[1]?2:1;else if(pr&&!pr[1])pts=Math.max(0,pts-1)});
    o.score=pts;o.end=n>=R.n;o.ok=pts>=R.M;o.line=`Tiro ${Math.min(n+1,R.n)} de ${R.n} · ${pts} ${pts===1?'punto':'puntos'}`}
  else if(R.kind==='duel'){const riv=shots.filter(x=>x[2]).filter(x=>x[1]).length;o.riv=riv;o.end=n>=2*R.n;o.ok=o.made>riv;o.who=n%2?'Rival':'Tú';o.line=`Tiro ${Math.min(Math.floor(n/2)+1,R.n)} de ${R.n} cada uno`}
  else if(R.kind==='twenty'){o.end=o.made>=20||n>=R.max;o.ok=o.made>=20&&n<=R.M;o.p=wrap(R.p+Math.floor(n/5));o.line=`${o.made} de 20 aciertos · ${n} ${n===1?'tiro':'tiros'}`}
  return o}
function scoreTxt(R,o,n){if(R.kind==='double')return `${o.score} ${o.score===1?'punto':'puntos'}`;if(R.kind==='rounds')return `${o.score} ${o.score===1?'ronda':'rondas'}`;
  if(R.kind==='duel')return `${o.made} a ${o.riv}`;if(R.kind==='twenty')return o.made>=20?`20 en ${n} tiros`:`${o.made} de 20`;if(R.kind==='streak'||R.kind==='firsts')return `Racha de ${o.score}`;
  return `${o.made} de ${n+(R.gift||0)}`}

function startDia(R){unlock();if(R.kind==='pick'){G={type:'dia',R,shots:[],phase:'pick'};$('stage').classList.add('on');draw();return}
  G={type:'dia',R,shots:[]};$('stage').classList.add('on');intro(()=>diaGo())}
function diaGo(){const R=G.R;G.phase='play';const o=rstate(R,G.shots);say((R.kind==='duel'?'Empiezas tú. ':'')+'Posición '+o.p);beep(990,.25);
  if(R.clock){G.clock=R.clock;tick(()=>{G.clock--;if(G.clock<=0){stopTimer();diaEnd()}else{if(G.clock<=5)beep(880,.08);draw()}})}
  if(R.rhythm)diaBeat();draw()}
function diaBeat(){G.t=G.R.rhythm;tick(()=>{G.t--;if(G.t>0){draw()}else{stopTimer();G.phase='ask';beep(440,.4);draw()}})}
function diaMark(ok){if(!G||(G.phase!=='play'&&G.phase!=='ask'))return;const R=G.R;const before=rstate(R,G.shots);
  G.shots.push([before.p,ok,...(R.kind==='duel'&&G.shots.length%2?[1]:[])]);const o=rstate(R,G.shots);
  if(!R.hidden)beep(ok?1200:300,.12);else beep(700,.08);
  if(o.end){stopTimer();diaEnd();return}
  if(o.p!==before.p)say('Posición '+o.p);else if(R.kind==='duel')say(o.who==='Tú'?'Tu turno':'Turno del rival');
  if(R.rhythm){G.phase='play';diaBeat()}draw()}
function diaUndo(){if(!G||!G.shots.length||G.phase==='end')return;G.shots.pop();if(G.phase==='ask'){G.phase='play';if(G.R.rhythm)diaBeat()}draw()}
function diaEnd(){const R=G.R,o=rstate(R,G.shots);const mine=G.shots.filter(x=>!x[2]);G.phase='end';G.res=o;try{WL&&WL.release();WL=null}catch(e){}
  if(G.shots.length){const r={id:String(Date.now()),pid:S.prof,d:Date.now(),t:R.t,p:R.p,m:o.made,n:mine.length,ok:!!o.ok,...(R.extra?{x:1}:{}),...(o.score!==null&&R.kind!=='twenty'?{s:o.score}:{})};S.retos.push(r);store();renderHist();renderStats()}
  if(o.ok){say('¡Reto cumplido!');beep(784,.15);setTimeout(()=>beep(1047,.4),180)}else{say('Esta vez no. ¡Otra vez!');beep(220,.6)}draw()}
function drawDia(){const g=G,R=g.R;let h=`<div class="stop"><h2>${esc(R.name)}</h2><span>${R.extra?'Reto extra':'Reto del día'}</span><button class="ghost" data-exit>Salir</button></div>`;
  if(g.phase==='pick'){h+=`<p class="hint" style="margin:14px 0">Elige la posición desde donde quieres tirar. Son 10 tiros y la meta sale de tu promedio.</p>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${ALL.map(p=>`<button data-pickp="${p}" style="min-height:64px;font-size:26px;font-family:'Barlow Condensed',sans-serif;font-weight:800">${p}</button>`).join('')}</div>`;$('stage').innerHTML=h;return}
  if(g.phase==='intro'){h+=`<div class="call" style="margin-top:6vh"><p class="hint" style="font-size:18px;margin:0 6px 20px">${esc(R.desc)}</p><div class="z">¡Prepárate!</div><div class="huge">${g.t}</div></div>`;$('stage').innerHTML=h;return}
  const o=rstate(R,g.shots),n=g.shots.filter(x=>!x[2]).length;
  if(g.phase==='end'){h+=`<div class="end"><h2 style="color:${o.ok?'var(--ok)':'var(--low)'}">${o.ok?'¡Reto cumplido!':'No se cumplió'}</h2><p style="font-size:30px;color:var(--ink);margin:6px 0"><b>${scoreTxt(R,o,n)}</b></p><p>${esc(R.desc)}</p></div>
    <div class="court">${court(shotRes(g.shots.filter(x=>!x[2])),'frac',false)}</div><div class="btns"><button class="pri" data-again>Otra vez</button><button data-exit style="flex:1">Volver</button></div>`;$('stage').innerHTML=h;return}
  let goal='';
  if(R.kind==='plan')goal=R.hidden?`Meta: ${R.M} · el marcador está oculto`:R.mode==='each'?`Meta: ${R.M} en cada posición · ${R.st.map((s,k)=>`la ${s.p}: ${o.per[k]}`).join(' · ')}`:`Meta: ${R.M} · llevas ${o.made}${R.gift?` (y ${R.gift} fallos de regalo)`:''}`;
  else if(R.kind==='streak'||R.kind==='firsts')goal=`Meta: ${R.need} seguidos · racha actual ${o.run}`;
  else if(R.kind==='lives')goal=`Meta: ${R.M} · llevas ${o.made}`;
  else if(R.kind==='rounds')goal=`Pasa ${R.M} ${R.M===1?'ronda':'rondas'} · llevas ${o.score}`;
  else if(R.kind==='double')goal=`Meta: ${R.M} puntos`;
  else if(R.kind==='duel')goal=`Tú ${o.made} · Rival ${o.riv}`;
  else if(R.kind==='twenty')goal=`Meta: 20 aciertos en ${R.M} tiros o menos`;
  h+=`<div class="rec" style="text-align:center;font-size:17px;margin:10px 0 0">${R.hidden?`Tiro ${Math.min(n+1,R.st[0].n)} de ${R.st[0].n}`:o.line}</div>
    <div class="rec" style="text-align:center;font-size:19px;color:var(--ink);margin:4px 0 8px">${goal}</div>`;
  if(R.clock)h+=`<div class="tnum" style="margin:0 0 6px"><span class="num">${Math.floor(g.clock/60)}:${String(g.clock%60).padStart(2,'0')}</span></div>`;
  h+=`<div class="call"><div class="z">${R.kind==='duel'?`Tira: <b style="color:${o.who==='Tú'?'var(--acc)':'var(--ink)'}">${o.who}</b> · `:''}Posición · ${zoneOf(o.p).l}</div><div class="huge">${o.p}</div></div>`;
  if(R.tip)h+=`<p class="hint" style="text-align:center;margin:4px 8px 8px">${esc(R.tip)}</p>`;
  h+=`<div class="court">${court({},'frac',false,o.p)}</div>`;
  if(R.rhythm)h+=g.phase==='ask'?`<div class="tnum"><span class="num">¡Tira!</span><br>¿Entró?</div>`:`<div class="tbar"><i style="width:${100*g.t/R.rhythm}%"></i></div><div class="tnum"><span class="num">${g.t}</span> s para el próximo tiro</div>`;
  h+=`<div class="tally"><button class="yes" data-mk="1">Entró</button><button class="no" data-mk="0">Falló</button></div>
    ${g.shots.length?`<div class="btns"><button class="ghost" data-undo style="flex:1">Deshacer el último tiro</button></div>`:''}`;
  $('stage').innerHTML=h}
function diaClick(b){if(b.hasAttribute('data-exit')){if(G.phase==='end'||G.phase==='intro'||G.phase==='pick'||!G.shots.length)exitGame();else ask('¿Salir del reto?','Los tiros de este reto no se guardan.','Salir',exitGame)}
  else if(b.hasAttribute('data-again')){const R=G.R.t===30?{...RETOS[29][1](),t:30,name:RETOS[29][0],extra:G.R.extra}:G.R;stopTimer();G=null;startDia(R)}
  else if(b.dataset.pickp){const R={...comodin(Number(b.dataset.pickp)),t:30,name:RETOS[29][0],extra:G.R.extra};G={type:'dia',R,shots:[]};intro(()=>diaGo())}
  else if(b.hasAttribute('data-undo'))diaUndo();
  else if(b.dataset.mk!==undefined)diaMark(b.dataset.mk==='1')}
function diaStreak(){const set=new Set(MRT().filter(r=>r.ok&&!r.x).map(r=>dkey(new Date(r.d))));const d=new Date();if(!set.has(dkey(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(dkey(d))){n++;d.setDate(d.getDate()-1)}return n}
function diaCard(){const H=retoHoy();const hoy=MRT().filter(r=>!r.x&&dkey(new Date(r.d))===today());const ok=hoy.some(r=>r.ok);const st=diaStreak();
  const blk=(R,lab,act)=>`<div class="rname" style="margin-top:6px"><span class="num" style="color:var(--acc);font-size:22px">#${R.t}</span> <b style="font-size:20px">${esc(R.name)}</b>${lab?` <small style="color:var(--mute)">· ${lab}</small>`:''}</div><p style="margin:4px 0 0">${esc(R.desc)}</p>${act}`;
  return `<div class="card mode" style="margin-top:0"><h2>Reto del día${st?`<span class="badge">Racha: ${st} ${st===1?'día':'días'}</span>`:''}</h2>
   ${blk(H,'',`${hoy.length?`<div class="rec" style="color:${ok?'var(--ok)':'var(--mute)'}">${ok?'✓ Cumplido hoy':'Intentado hoy, todavía sin cumplir'} · ${hoy.length} ${hoy.length===1?'intento':'intentos'}</div>`:''}
   <div class="btns"><button class="pri" data-dia="hoy">${ok?'Jugar de nuevo':'Empezar reto'}</button><button data-dia="otro" style="flex:1">Otro reto</button></div>`)}
   ${RX?`<div style="border-top:1px solid var(--rule);margin-top:14px;padding-top:6px">${blk(RX,'reto extra',`<div class="btns"><button class="pri" data-dia="extra">Empezar reto extra</button><button class="ghost" data-dia="quitar" style="flex:1">Quitar</button></div>`)}</div>`:''}
   <div class="rec">El reto del día es el mismo para todos los jugadores y cambia a medianoche.</div></div>`}

/* ---------- Sonido, voz y pantalla ---------- */
let AC=null,WL=null;
function unlock(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}
  try{if(S.opts.voz&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>WL=w).catch(()=>{})}catch(e){}}
function beep(f=880,d=.15){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function say(t){if(!S.opts.voz||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';const v=speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}

/* ---------- Juego en pantalla completa ---------- */
let G=null;
function stopTimer(){if(G&&G.timer){clearInterval(G.timer);G.timer=null}}
function tick(fn){stopTimer();G.timer=setInterval(fn,1000)}
function exitGame(){stopTimer();clearTimeout(G&&G.to);G=null;$('stage').classList.remove('on');try{WL&&WL.release();WL=null}catch(e){}try{speechSynthesis.cancel()}catch(e){}renderPlay()}
function newPos(pool,last){const c=pool.length>1?pool.filter(p=>p!==last):pool;return rnd(c)}
function intro(then){G.phase='intro';G.t=3;draw();beep(660);tick(()=>{G.t--;if(G.t>0){beep(660);draw()}else{stopTimer();then()}})}

function startReloj(){unlock();const o=S.opts;const pool=o.rz==='all'?ALL:ZONES[Number(o.rz)].p;const list=[];for(let i=0;i<o.rn;i++)list.push(newPos(pool,list[i-1]));
  G={type:'reloj',list,i:0,shots:[],secs:o.rs};$('stage').classList.add('on');intro(()=>relojShot())}
function relojShot(){G.phase='go';G.t=G.secs;const p=G.list[G.i];say('Posición '+p);beep(990,.2);draw();
  tick(()=>{G.t--;if(G.t>0){if(G.t<=3)beep(880,.08);draw()}else{stopTimer();G.phase='ask';beep(440,.5);say('¿Entró?');draw()}})}
function relojMark(ok){if(!G||(G.phase!=='go'&&G.phase!=='ask'))return;stopTimer();G.shots.push([G.list[G.i],ok]);G.phase='fb';G.last=ok;draw();
  G.to=setTimeout(()=>{if(!G)return;G.i++;if(G.i>=G.list.length)finish();else relojShot()},900)}

function startPresion(){unlock();const o=S.opts;const[t,n]=o.pt.split('-').map(Number);
  let fixed=null;if(o.pp==='misma')fixed=rnd(ALL);if(o.pp==='floja'){const w=weakest();fixed=w.length?w[0]:rnd(ALL)}
  G={type:'presion',target:t,total:n,shots:[],secs:o.pc,clock:o.pc,fixed,p:fixed||rnd(ALL)};$('stage').classList.add('on');
  intro(()=>{G.phase='play';say('Posición '+G.p);beep(990,.3);draw();if(G.clock)tick(()=>{G.clock--;if(G.clock<=0){stopTimer();G.why='tiempo';finish()}else{if(G.clock<=5)beep(880,.08);draw()}})})}
function presionMark(ok){if(!G||G.phase!=='play')return;G.shots.push([G.p,ok]);const made=G.shots.filter(x=>x[1]).length;
  if(made>=G.target){stopTimer();finish();return}
  if(made+(G.total-G.shots.length)<G.target){stopTimer();G.why='tiros';finish();return}
  beep(ok?1200:300,.15);const prev=G.p;if(!G.fixed)G.p=newPos(ALL,prev);if(G.p!==prev)say('Posición '+G.p);draw()}

function finish(){const made=G.shots.filter(x=>x[1]).length;const g={id:String(Date.now()),date:Date.now(),type:G.type,shots:G.shots,made,n:G.shots.length,secs:G.secs};
  if(G.type==='presion'){g.target=G.target;g.total=G.total;g.win=made>=G.target;g.why=g.win?'':G.why||''}
  G.phase='end';G.result=g;try{WL&&WL.release();WL=null}catch(e){}
  if(g.n){g.pid=S.prof;S.games.push(g);store();renderHist();renderStats()}
  if(G.type==='presion'){if(g.win){say('¡Ganaste!');beep(784,.15);setTimeout(()=>beep(1047,.4),180)}else{say('Perdiste. ¡Otra vez!');beep(200,.8)}}
  else{say(`Terminaste. ${made} de ${g.n}.`);beep(1047,.4)}
  draw()}

function draw(){if(!G)return;if(G.type==='dia'){drawDia();return}const g=G;let h='';
  const title=g.type==='reloj'?'Reto contra reloj':'Tiro bajo presión';
  const made=g.shots.filter(x=>x[1]).length;
  const info=g.type==='reloj'?`Tiro ${Math.min(g.i+1,g.list.length)} de ${g.list.length} · ${made} ${made===1?'anotado':'anotados'}`:`Meta: ${g.target} de ${g.total}`;
  h+=`<div class="stop"><h2>${title}</h2><span>${info}</span><button class="ghost" data-exit>Salir</button></div>`;
  if(g.phase==='intro'){h+=`<div class="call" style="margin-top:8vh"><div class="z">¡Prepárate!</div><div class="huge">${g.t}</div></div>`}
  else if(g.phase==='end'){const r=g.result;const v=pct(r.made,r.n);
    if(g.type==='presion')h+=`<div class="end"><h2 style="color:${r.win?'var(--ok)':'var(--low)'}">${r.win?'¡Ganaste!':'Perdiste'}</h2><p>${r.win?`Anotaste ${r.made} con ${r.n} tiros.`:r.why==='tiempo'?`Se acabó el tiempo. Anotaste ${r.made} de ${r.target}.`:`Anotaste ${r.made}; ya no alcanzaba para llegar a ${r.target}.`}</p></div>`;
    else h+=`<div class="end"><h2 style="color:${col(v)}">${r.made} de ${r.n}</h2><p>${v}% de acierto con ${r.secs} segundos por tiro.</p></div>`;
    h+=`<div class="court">${court(shotRes(r.shots),'frac',false)}</div><div class="btns"><button class="pri" data-again>Jugar otra vez</button><button data-exit style="flex:1">Volver</button></div>`}
  else{const p=g.type==='reloj'?g.list[g.i]:g.p;
    if(g.type==='presion'){const left=g.total-g.shots.length;h+=`<div class="board"><div>Anotados<span class="num">${made}/${g.target}</span></div><div>Quedan<span class="num">${left}</span>${left===1?'tiro':'tiros'}</div><div>Reloj<span class="num">${g.secs?Math.floor(g.clock/60)+':'+String(g.clock%60).padStart(2,'0'):'–'}</span></div></div>`}
    h+=`<div class="call"><div class="z">Posición · ${zoneOf(p).l}</div><div class="huge">${p}</div></div>`;
    h+=`<div class="court">${court({},'frac',false,p)}</div>`;
    if(g.type==='reloj'){h+=g.phase==='go'?`<div class="tbar"><i style="width:${100*g.t/g.secs}%"></i></div><div class="tnum"><span class="num">${g.t}</span> s para tirar</div>`:
      g.phase==='ask'?`<div class="tnum"><span class="num">¡Tiempo!</span><br>¿Entró?</div>`:`<div class="tnum"><span class="num" style="color:${g.last?'var(--ok)':'var(--low)'}">${g.last?'¡Bien!':'Falló'}</span></div>`}
    h+=`<div class="tally"><button class="yes" data-mk="1" ${g.phase==='fb'?'disabled':''}>Entró</button><button class="no" data-mk="0" ${g.phase==='fb'?'disabled':''}>Falló</button></div>`}
  $('stage').innerHTML=h}
$('stage').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.hasAttribute('data-scr-close')){closeScreen();return}if(!b||!G)return;if(G.type==='dia'){diaClick(b);return}
  if(b.hasAttribute('data-exit')){if(G.phase==='end'||G.phase==='intro'||!G.shots.length)exitGame();else{ask('¿Salir del reto?','Los tiros de este reto no se guardan.','Salir',exitGame)}}
  else if(b.hasAttribute('data-again')){const t=G.type;stopTimer();G=null;t==='reloj'?startReloj():startPresion()}
  else if(b.dataset.mk!==undefined){const ok=b.dataset.mk==='1';G.type==='reloj'?relojMark(ok):presionMark(ok)}});


/* ---------- Partido ---------- */
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const QL=['1.º cuarto','2.º cuarto','3.º cuarto','4.º cuarto','Prórroga'],QS=['1C','2C','3C','4C','PR'];
const VN={1:'tiro libre',2:'doble',3:'triple'};
let MV={done:null,last:0};
const uid=()=>Math.random().toString(36).slice(2,10);
const catSort=(a,b)=>a===b?0:!a?1:!b?-1:a.localeCompare(b,'es',{numeric:true,sensitivity:'base'});
function byCat(ps){const m=new Map();for(const p of [...ps].sort((x,y)=>catSort(x.cat,y.cat))){const k=p.cat||'';if(!m.has(k))m.set(k,[]);m.get(k).push(p)}return[...m]}
const catHdr=(groups,c,extra)=>groups.length>1||c?`<div class="cath"><span>${esc(c||'Sin categoría')}</span>${extra||''}</div>`:'';
function fitNames(){document.querySelectorAll('#match .nm').forEach(el=>{let f=17;el.style.fontSize='';while(el.scrollWidth>el.clientWidth+1&&f>13){f--;el.style.fontSize=f+'px'}})}
function form(title,fields,onSave,extra,onExtra){SH=null;const cats=[...new Set(curTeam().players.map(p=>p.cat).filter(Boolean))].sort(catSort);
  $('panel').innerHTML=`<h2>${title}</h2>${fields.map(f=>`<label class="lab" for="f-${f.k}">${f.l}</label><input class="in" id="f-${f.k}" maxlength="${f.max}" value="${esc(f.v||'')}" ${f.num?'inputmode="numeric"':''} ${f.list?'list="catlist"':''} placeholder="${esc(f.ph||'')}" autocomplete="off">`).join('')}
  <datalist id="catlist">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
  <div class="btns"><button class="pri" data-fsave>Guardar</button><button data-fno style="flex:1">Cancelar</button></div>${extra?`<div class="btns"><button class="ghost" data-fextra style="flex:1">${extra}</button></div>`:''}`;
  $('sheet').classList.add('on');const P=$('panel');
  P.querySelector('[data-fsave]').onclick=()=>{const v={};for(const f of fields)v[f.k]=$('f-'+f.k).value;$('sheet').classList.remove('on');onSave(v)};
  P.querySelector('[data-fno]').onclick=()=>$('sheet').classList.remove('on');
  if(extra)P.querySelector('[data-fextra]').onclick=()=>{$('sheet').classList.remove('on');onExtra()}}
function curTeam(){let T=S.teams.find(t=>t.id===S.teamSel);if(!T){if(!S.teams.length)S.teams.push({id:uid(),name:'',players:[]});T=S.teams[0];S.teamSel=T.id}return T}
const mscore=(m,n=m.ev.length)=>{let a=0,b=0;for(let i=0;i<n;i++){const e=m.ev[i];e.s==='a'?a+=e.v:b+=e.v}return{a,b}};
const pstat=m=>{const r={};for(const p of m.players)r[p.id]={1:0,2:0,3:0,pts:0};for(const e of m.ev)if(e.s==='a'&&r[e.p]){r[e.p][e.v]++;r[e.p].pts+=e.v}return r};
const pname=(m,id)=>{const p=m.players.find(x=>x.id===id);return p?p.name:'?'};
const PEN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" style="vertical-align:-2px"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>';
const pnum=p=>p.num!==''?'#'+p.num:'';
const av=p=>`<span class="av" aria-hidden="true">${esc(p.num!==''?p.num:p.name.split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase())}</span>`;
const mdate=t=>new Date(t).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
function feedHTML(m,limit,ctrl){const L=[];let a=0,b=0;
  m.ev.forEach((e,i)=>{e.s==='a'?a+=e.v:b+=e.v;L.push({e,i,a,b})});
  return `<ul class="feed">${L.reverse().slice(0,limit).map((x,k)=>`<li class="${k===0&&MV.last===m.ev.length?'new':''}"><span class="q">${QS[x.e.q-1]}</span><span class="w">${x.e.s==='a'?`<b>${esc(pname(m,x.e.p))}</b> +${x.e.v} <small style="color:var(--mute)">${VN[x.e.v]}</small>`:`<span class="r">${esc(m.rival)}</span> +${x.e.v}`}</span><span class="sc">${x.a}–${x.b}${ctrl?` <button class="ghost" data-delev="${x.i}" aria-label="Quitar esta canasta">Quitar</button>`:''}</span></li>`).join('')}</ul>`}
function shareText(m){const sc=mscore(m),st=pstat(m);const res=sc.a>sc.b?'Ganamos':sc.a<sc.b?'Perdimos':'Empate';
  const qs=[1,2,3,4,5].map(q=>{let a=0,b=0;for(const e of m.ev)if(e.q===q)e.s==='a'?a+=e.v:b+=e.v;return a||b||q<=4&&m.ev.some(e=>e.q>q)?`${QS[q-1]} ${a}-${b}`:''}).filter(Boolean).join(' · ');
  return `${m.team} ${sc.a} - ${sc.b} ${m.rival} (${res})\n${mdate(m.start)}\n${qs?'Por cuartos: '+qs+'\n':''}\nPuntos de ${m.team}:\n`+
    m.players.filter(p=>st[p.id].pts>0).sort((x,y)=>st[y.id].pts-st[x.id].pts).map(p=>{const s=st[p.id];return `${p.name}${p.num!==''?' (#'+p.num+')':''}: ${s.pts} pts${s.pts?` (libres ${s[1]}, dobles ${s[2]}, triples ${s[3]})`:''}`}).join('\n')+(m.players.some(p=>st[p.id].pts>0)?'':'Nadie anotó todavía.')+'\n\nAnotado con Tiro 15'}
function summaryHTML(m,actions){const sc=mscore(m),st=pstat(m);const w=sc.a>sc.b,l=sc.a<sc.b;
  const tot={1:0,2:0,3:0,pts:0};for(const p of m.players)for(const k of [1,2,3,'pts'])tot[k]+=st[p.id][k];
  const qrows=[1,2,3,4,5].map(q=>{let a=0,b=0;for(const e of m.ev)if(e.q===q)e.s==='a'?a+=e.v:b+=e.v;return{q,a,b}}).filter(x=>x.a||x.b||(x.q<=4&&m.ev.some(e=>e.q>x.q)));
  const txt=shareText(m);
  return `<div class="big-sb"><div class="qq">${mdate(m.start)}</div><div class="sbg"><div class="tn">${esc(m.team)}</div><div></div><div class="tn">${esc(m.rival)}</div><div class="num">${sc.a}</div><div class="dash">–</div><div class="num">${sc.b}</div></div><div class="qq" style="color:${w?'#7ddc9c':l?'#ff9b8f':'#cbbfb3'};font-weight:600">${w?'Ganamos':l?'Perdimos':'Empate'}</div></div>
  <div class="card"><h2 style="font-size:24px">Puntos por jugador</h2><div class="scroll"><table class="tbl"><thead><tr><th>Jugador</th><th>Libres</th><th>Dobles</th><th>Triples</th><th>Pts</th></tr></thead><tbody>
  ${m.players.filter(p=>st[p.id].pts>0).sort((x,y)=>st[y.id].pts-st[x.id].pts).map(p=>{const s=st[p.id];return `<tr><td>${esc(p.name)} <small style="color:var(--mute)">${esc(pnum(p))}</small></td><td>${s[1]}</td><td>${s[2]}</td><td>${s[3]}</td><td><b>${s.pts}</b></td></tr>`}).join('')}
  </tbody><tfoot><tr><td>Equipo</td><td>${tot[1]}</td><td>${tot[2]}</td><td>${tot[3]}</td><td>${tot.pts}</td></tr></tfoot></table></div></div>
  ${qrows.length?`<div class="card"><h2 style="font-size:24px">Por cuartos</h2><table class="tbl"><thead><tr><th>Cuarto</th><th>${esc(m.team)}</th><th>${esc(m.rival)}</th></tr></thead><tbody>${qrows.map(x=>`<tr><td>${QL[x.q-1]}</td><td>${x.a}</td><td>${x.b}</td></tr>`).join('')}</tbody></table></div>`:''}
  <div class="btns"><button class="pri" data-planilla="${esc(m.id)}">Planilla para WhatsApp</button></div>
  <div class="btns"><a class="btn" style="background:#243142" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Enviar como texto</a><button data-share="${esc(m.id)}" style="flex:1">Copiar texto</button></div>
  ${actions||''}`}
function renderMatch(){const M=S.match;let h='';
  if(M){const sc=mscore(M),st=pstat(M);
    h=`<div class="sb"><div class="sbg"><div class="tn">${esc(M.team)}</div><div></div><div class="tn">${esc(M.rival)}</div><div class="num">${sc.a}</div><div class="dash">–</div><div class="num">${sc.b}</div></div>
     <div class="seg">${QS.map((q,i)=>`<button data-q="${i+1}" class="${M.q===i+1?'on':''}" aria-pressed="${M.q===i+1}">${i<4?(i+1)+'.º':'Prór.'}</button>`).join('')}</div></div>
     <div class="card lvc" style="margin-top:0">${(()=>{const gr=byCat(M.players);return gr.map(([c,ps])=>catHdr(gr,c)+ps.map(p=>{const s=st[p.id];return `<div class="prow lv">${av(p)}<button class="pn pnb" data-editlive="${p.id}" aria-label="Editar a ${esc(p.name)}"><span class="nm">${esc(p.name)}</span><small><span style="color:var(--acc)">${PEN}</span> ${[s.pts+' pts',s[1]&&s[1]+(s[1]===1?' libre':' libres'),s[2]&&s[2]+(s[2]===1?' doble':' dobles'),s[3]&&s[3]+(s[3]===1?' triple':' triples')].filter(Boolean).join(' · ')}</small></button><div class="pb">${[1,2,3].map(v=>`<button data-pt="${v}" data-pid="${p.id}" aria-label="${esc(p.name)} más ${v}">+${v}</button>`).join('')}</div></div>`}).join('')).join('')})()}</div>
     <div class="card rival lvc"><div class="prow lv"><span class="av rv" aria-hidden="true">R</span><span class="pn"><span class="nm">${esc(M.rival)}</span><small>${sc.b} pts</small></span><div class="pb">${[1,2,3].map(v=>`<button data-pt="${v}" data-pid="" aria-label="Rival más ${v}">+${v}</button>`).join('')}</div></div></div>
     <div class="btns"><button data-undo ${M.ev.length?'':'disabled'}>Deshacer último</button><button class="pri" data-screen>Pantalla de puntos</button></div>
     <div class="card"><h2 style="font-size:24px">Canastas del partido</h2>${M.ev.length?feedHTML(M,12,true):'<p class="hint" style="margin:6px 0">Aquí van apareciendo las canastas.</p>'}</div>
     <div class="btns"><button class="ghost" data-names style="flex:1">Cambiar nombres</button><button class="ghost" data-end style="flex:1">Terminar partido</button></div>`}
  else if(MV.done&&S.matches.find(m=>m.id===MV.done)){const m=S.matches.find(m=>m.id===MV.done);
    h=summaryHTML(m,`<div class="btns"><button class="pri" data-new>Nuevo partido</button></div>`)}
  else{const T=curTeam();
    h=`<div class="card" style="margin-top:0"><h2 style="font-size:28px">Nuevo partido</h2><p class="hint" style="margin:4px 0 0">Anota los puntos de cada jugador de tu equipo y el total del rival.</p>
     <div class="lab">¿Qué equipo juega?</div><div class="seg">${S.teams.map(t=>`<button data-team="${t.id}" class="${t.id===T.id?'on':''}" aria-pressed="${t.id===T.id}">${esc(t.name||'Sin nombre')}</button>`).join('')}<button data-newteam class="ghost">+ Nuevo equipo</button></div>
     <label class="lab" for="m-team">Nombre del equipo</label><input class="in" id="m-team" maxlength="30" value="${esc(T.name)}" placeholder="Por ejemplo: Sanlo" autocomplete="off">
     <label class="lab" for="m-rival">Rival</label><input class="in" id="m-rival" maxlength="30" placeholder="Nombre del rival" autocomplete="off" value="${esc(MV.rival||'')}">
     <div class="lab">Jugadores (${T.players.length})${T.players.length?` · juegan hoy: ${T.players.filter(p=>!p.off).length}`:''}</div>
     ${T.players.length?'<p class="hint" style="font-size:14px;margin:2px 0 4px">Marca quién juega hoy. Con el lápiz '+PEN+' cambias nombre, número o categoría.</p>':''}
     ${(()=>{const gr=byCat(T.players);return gr.map(([c,ps])=>catHdr(gr,c,`<button class="ghost" data-catall="${esc(c)}">${ps.every(p=>!p.off)?'Ninguno':'Todos'}</button>`)+ps.map(p=>`<div class="prow st"><button class="conv ${p.off?'':'on'}" data-conv="${p.id}" aria-pressed="${!p.off}" aria-label="${esc(p.name)} juega hoy">${p.off?'':'✓'}</button><button class="pedit" data-editp="${p.id}">${av(p)}<span class="nm">${esc(p.name)}</span></button><button class="ghost edb" data-editp="${p.id}" aria-label="Editar a ${esc(p.name)}" title="Editar">${PEN}</button></div>`).join('')).join('')})()||'<p class="hint" style="margin:4px 0">Todavía no hay jugadores. Agrega uno abajo.</p>'}
     <div class="lab" style="margin-top:14px">Agregar jugador</div>
     <div class="addp"><input class="in" id="p-num" inputmode="numeric" maxlength="3" placeholder="N.º" aria-label="Número de camiseta" autocomplete="off"><input class="in" id="p-name" maxlength="24" placeholder="Nombre o apodo" aria-label="Nombre del jugador" autocomplete="off"></div>
     <div class="addp2"><input class="in" id="p-cat" maxlength="20" placeholder="Categoría (opcional)" aria-label="Categoría" list="catlist0" autocomplete="off" value="${esc(MV.lastCat||'')}"><datalist id="catlist0">${[...new Set(T.players.map(p=>p.cat).filter(Boolean))].sort(catSort).map(c=>`<option value="${esc(c)}">`).join('')}</datalist><button id="p-add">Agregar</button></div>
     <p class="hint" style="font-size:14px">Basta con el nombre o el apodo. Todo queda guardado solo en este teléfono.</p>
     <div class="btns"><button class="pri" data-mstart ${T.players.some(p=>!p.off)?'':'disabled'}>Empezar partido</button></div>
     ${S.teams.length>1?`<div class="btns"><button class="ghost" data-delteam style="flex:1">Borrar el equipo ${esc(T.name||'Sin nombre')}</button></div>`:''}</div>
     ${S.matches.length?`<p class="hint">Los partidos terminados están en Historial.</p>`:''}`}
  $('match').innerHTML=h;fitNames();
  if(SCR)drawScreen()}
function addPlayer(){const n=$('p-name'),u=$('p-num');const name=txt(n.value,24);if(!name){n.focus();return}
  if(curTeam().players.length>=40){toast('Máximo 40 jugadores');return}
  const cat=txt($('p-cat').value,20);MV.lastCat=cat;
  curTeam().players.push({id:uid(),name,num:u.value.replace(/\D/g,'').slice(0,3),cat});saveTeamName();store();renderMatch();$('p-name').focus()}
function saveTeamName(){const t=$('m-team');if(t)curTeam().name=txt(t.value,30);const r=$('m-rival');if(r)MV.rival=txt(r.value,30)}
$('match').addEventListener('change',e=>{if(e.target.id==='m-team'||e.target.id==='m-rival'){saveTeamName();store()}});
$('match').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='p-name'||e.target.id==='p-num'||e.target.id==='p-cat')){e.preventDefault();addPlayer()}});
$('match').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const M=S.match;
  if(b.id==='p-add')addPlayer();
  else if(b.dataset.team){saveTeamName();S.teamSel=b.dataset.team;store();renderMatch()}
  else if(b.hasAttribute('data-newteam')){saveTeamName();if(S.teams.length>=10){toast('Máximo 10 equipos');return}const t={id:uid(),name:'',players:[]};S.teams.push(t);S.teamSel=t.id;store();renderMatch();$('m-team').focus()}
  else if(b.hasAttribute('data-delteam')){const T=curTeam();ask('¿Borrar este equipo?',`Se borra ${esc(T.name||'el equipo')} y su lista de jugadores. Los partidos ya jugados quedan en el historial.`,'Borrar equipo',()=>{S.teams=S.teams.filter(t=>t.id!==T.id);S.teamSel=S.teams[0]?S.teams[0].id:'';store();renderMatch()})}
  else if(b.dataset.conv){const p=curTeam().players.find(p=>p.id===b.dataset.conv);if(p){if(p.off)delete p.off;else p.off=true;saveTeamName();store();renderMatch()}}
  else if(b.dataset.catall!==undefined){const ps=curTeam().players.filter(p=>(p.cat||'')===b.dataset.catall);const all=ps.every(p=>!p.off);for(const p of ps){if(all)p.off=true;else delete p.off}saveTeamName();store();renderMatch()}
  else if(b.dataset.editp){saveTeamName();const T=curTeam(),p=T.players.find(p=>p.id===b.dataset.editp);if(!p)return;
    form('Editar jugador',[{k:'name',l:'Nombre o apodo',v:p.name,max:24},{k:'num',l:'Número de camiseta',v:p.num,max:3,num:true},{k:'cat',l:'Categoría',v:p.cat,max:20,list:true,ph:'Por ejemplo: Sub-13'}],
      v=>{const n=txt(v.name,24);if(n)p.name=n;p.num=v.num.replace(/\D/g,'').slice(0,3);p.cat=txt(v.cat,20);store();renderMatch()},'Quitar a este jugador',
      ()=>{T.players=T.players.filter(x=>x.id!==p.id);store();renderMatch();toast('Jugador quitado')})}
  else if(b.dataset.editlive&&M){const p=M.players.find(p=>p.id===b.dataset.editlive);if(!p)return;
    form('Editar jugador',[{k:'name',l:'Nombre o apodo',v:p.name,max:24},{k:'num',l:'Número de camiseta',v:p.num,max:3,num:true}],v=>{
      const n=txt(v.name,24);if(n)p.name=n;p.num=v.num.replace(/\D/g,'').slice(0,3);
      const t=S.teams.find(t=>t.id===M.tid),q=t&&t.players.find(x=>x.id===p.id);if(q){q.name=p.name;q.num=p.num}
      store();renderMatch();toast('Jugador actualizado')})}
  else if(b.hasAttribute('data-names')&&M){form('Cambiar nombres',[{k:'team',l:'Tu equipo',v:M.team,max:30},{k:'rival',l:'Rival',v:M.rival,max:30}],v=>{M.team=txt(v.team,30)||M.team;M.rival=txt(v.rival,30)||M.rival;const t=S.teams.find(t=>t.id===M.tid);if(t)t.name=M.team;store();renderMatch()})}
  else if(b.hasAttribute('data-mstart')){saveTeamName();const T=curTeam();const on=T.players.filter(p=>!p.off);if(!on.length){toast('Marca al menos un jugador');return}
    S.match={id:String(Date.now()),tid:T.id,start:Date.now(),ended:0,team:T.name||'Mi equipo',rival:MV.rival||'Rival',q:1,players:on.map(({off,...p})=>p),ev:[]};
    MV.rival='';store();unlock();renderMatch();window.scrollTo(0,0)}
  else if(b.dataset.q&&M){M.q=Number(b.dataset.q);store();renderMatch()}
  else if(b.dataset.pt&&M){const v=Number(b.dataset.pt),pid=b.dataset.pid;M.ev.push({q:M.q,s:pid?'a':'b',p:pid,v,t:Date.now()});MV.last=M.ev.length;store();renderMatch();
    beep(pid?1100:500,.08);toast(`${pid?pname(M,pid):M.rival} +${v}`)}
  else if(b.hasAttribute('data-undo')&&M&&M.ev.length){const e=M.ev.pop();store();renderMatch();toast(`Deshecho: ${e.s==='a'?pname(M,e.p):M.rival} +${e.v}`)}
  else if(b.dataset.delev!==undefined&&M){const i=Number(b.dataset.delev),e=M.ev[i];if(!e)return;M.ev.splice(i,1);store();renderMatch();toast(`Quitado: ${e.s==='a'?pname(M,e.p):M.rival} +${e.v}`)}
  else if(b.hasAttribute('data-screen'))openScreen();
  else if(b.hasAttribute('data-end')&&M){const sc=mscore(M);ask('¿Terminar el partido?',`Resultado final: ${esc(M.team)} ${sc.a} – ${sc.b} ${esc(M.rival)}. Se guarda en el historial.`,'Terminar',()=>{
    M.ended=Date.now();if(M.ev.length)S.matches.push(M);MV.done=M.ev.length?M.id:null;S.match=null;store();render();window.scrollTo(0,0)})}
  else if(b.hasAttribute('data-new')){MV.done=null;renderMatch()}
  else if(b.dataset.share)shareMatch(b.dataset.share)});
async function shareMatch(id){const m=S.matches.find(x=>x.id===id)||S.match;if(!m)return;const t=shareText(m);
  try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);toast('Resumen copiado')}catch(e){ask('Resumen del partido',`<textarea readonly style="min-height:200px">${esc(t)}</textarea>`,'Listo',()=>{})}}
let SCR=false;
function openScreen(){SCR=true;$('stage').classList.add('on');drawScreen()}
function closeScreen(){SCR=false;$('stage').classList.remove('on')}
function drawScreen(){const M=S.match;if(!M){closeScreen();return}const sc=mscore(M);
  $('stage').innerHTML=`<div class="stop"><h2>Pantalla de puntos</h2><span></span><button class="ghost" data-scr-close>Volver a anotar</button></div>
  <div class="big-sb"><div class="sbg"><div class="tn">${esc(M.team)}</div><div></div><div class="tn">${esc(M.rival)}</div><div class="num">${sc.a}</div><div class="dash">–</div><div class="num">${sc.b}</div></div><div class="qq">${QL[M.q-1]}</div></div>
  <div class="card" style="margin-top:0">${M.ev.length?feedHTML(M,40,false):'<p class="hint">Todavía no hay canastas.</p>'}</div>`}


/* ---------- Estadísticas de partidos ---------- */
function matchGroups(){const g={};for(const m of S.matches){const k=m.tid||'n:'+m.team.toLowerCase();const x=g[k]||(g[k]={k,name:m.team,ms:[]});x.ms.push(m);x.name=m.team;const t=S.teams.find(t=>t.id===m.tid);if(t&&t.name)x.name=t.name}return Object.values(g)}
const sdate=t=>new Date(t).toLocaleDateString('es',{day:'numeric',month:'short'});
function matchStats(){const GR=matchGroups();let k=MV.sf||'';if(k!=='all'&&!GR.some(g=>g.k===k))k=GR.length>1?'all':GR[0].k;
  const ms=(k==='all'?S.matches:GR.find(g=>g.k===k).ms).slice().sort((a,b)=>a.start-b.start);const byName=k==='all';const tname=k==='all'?'Todos los equipos':GR.find(g=>g.k===k).name;
  let h=`<h2 style="font-size:28px;margin:6px 4px 8px">Partidos</h2>`;
  if(GR.length>1)h+=`<div class="seg">${[{k:'all',name:'Todos'},...GR].map(g=>`<button data-sf="${esc(g.k)}" class="${g.k===k?'on':''}" aria-pressed="${g.k===k}">${esc(g.name)}</button>`).join('')}</div>`;
  // Récords
  let w=0,l=0,e=0,pf=0,pa=0,top=null,bw=null,bl=null;
  for(const m of ms){const sc=mscore(m);pf+=sc.a;pa+=sc.b;sc.a>sc.b?w++:sc.a<sc.b?l++:e++;const d=sc.a-sc.b;
    if(!top||sc.a>top.sc.a)top={m,sc};if(d>0&&(!bw||d>bw.d))bw={m,sc,d};if(d<0&&(!bl||d<bl.d))bl={m,sc,d}}
  const line=x=>`${x.sc.a}–${x.sc.b} vs ${esc(x.m.rival)} · ${sdate(x.m.start)}`;
  h+=`<div class="card"><h2 style="font-size:24px">Récords · ${esc(tname)}</h2>
   <div class="stat3"><div><span class="num">${ms.length}</span>Jugados</div><div><span class="num" style="color:var(--ok)">${w}</span>Ganados</div><div><span class="num" style="color:var(--low)">${l}</span>Perdidos${e?` · ${e} emp.`:''}</div></div>
   <div class="rk"><span>Puntos por partido</span><b>${(pf/ms.length).toFixed(1)} a favor · ${(pa/ms.length).toFixed(1)} en contra</b></div>
   <div class="rk"><span>Más puntos anotados</span><b>${line(top)}</b></div>
   ${bw?`<div class="rk"><span>Mayor victoria (+${bw.d})</span><b>${line(bw)}</b></div>`:''}${bl?`<div class="rk"><span>Peor derrota (${bl.d})</span><b>${line(bl)}</b></div>`:''}</div>`;
  // Por cuarto
  const Q=[1,2,3,4,5].map(q=>{let a=0,b=0;for(const m of ms)for(const ev of m.ev)if(ev.q===q)ev.s==='a'?a+=ev.v:b+=ev.v;const n=q<=4?ms.length:ms.filter(m=>m.ev.some(ev=>ev.q===5)).length;return{q,a,b,n,pa:n?a/n:0,pb:n?b/n:0}}).filter(x=>x.n&&(x.q<=4||x.a||x.b));
  const qa=Q.filter(x=>x.q<=4).reduce((p,x)=>x.pa>p.pa?x:p,{pa:-1}),qb=Q.filter(x=>x.q<=4).reduce((p,x)=>x.pb>p.pb?x:p,{pb:-1});
  const mx=Math.max(1,...Q.map(x=>Math.max(x.pa,x.pb)));
  h+=`<div class="card"><h2 style="font-size:24px">Por cuarto</h2><p class="hint" style="margin:4px 0 10px">Promedio por partido. ${qa.a?`Anotan más en el <b style="color:var(--ink)">${QL[qa.q-1]}</b>`:''}${qb.b?`; reciben más en el <b style="color:var(--ink)">${QL[qb.q-1]}</b>`:''}.</p>
   ${Q.map(x=>`<div class="qrow"><b>${x.q<=4?x.q+'.º':'Prór.'}</b><div><div class="bar"><i style="width:${100*x.pa/mx}%;background:var(--acc)"></i></div><div class="bar" style="margin-top:4px"><i style="width:${100*x.pb/mx}%;background:#6b7a8a"></i></div></div><div class="v">${x.pa.toFixed(1)}<br><span style="color:var(--mute)">${x.pb.toFixed(1)}</span></div></div>`).join('')}
   <div class="legend"><span><i style="background:var(--acc)"></i>A favor</span><span><i style="background:#6b7a8a"></i>En contra</span></div></div>`;
  // Jugadores
  const tot={};for(const m of ms){const st=pstat(m);for(const p of m.players){const key=byName?p.name.toLowerCase():p.id;const t=tot[key]||(tot[key]={key,name:p.name,g:0,1:0,2:0,3:0,pts:0,best:0});t.name=p.name;t.g++;for(const x of [1,2,3,'pts'])t[x]+=st[p.id][x];t.best=Math.max(t.best,st[p.id].pts)}}
  const rows=Object.values(tot).sort((a,b)=>b.pts-a.pts||a.name.localeCompare(b.name));
  h+=`<div class="card"><h2 style="font-size:24px">Jugadores en la temporada</h2><div class="scroll"><table class="tbl"><thead><tr><th>Jugador</th><th>PJ</th><th>L</th><th>D</th><th>T</th><th>Pts</th><th>Prom.</th><th>Mejor</th></tr></thead><tbody>
   ${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.g}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td><b>${r.pts}</b></td><td>${(r.pts/r.g).toFixed(1)}</td><td>${r.best}</td></tr>`).join('')}</tbody></table></div>
   <p class="hint" style="font-size:14px">PJ: partidos jugados · L: tiros libres · D: dobles · T: triples · Prom.: puntos por partido · Mejor: más puntos en un partido</p></div>`;
  // Evolución
  if(rows.length){const sel=rows.find(r=>r.key===MV.evo)||rows[0];
    const ser=[];for(const m of ms){const p=m.players.find(p=>(byName?p.name.toLowerCase():p.id)===sel.key);if(p)ser.push({t:m.start,rival:m.rival,pts:pstat(m)[p.id].pts})}
    const max=Math.max(1,...ser.map(x=>x.pts)),avg=ser.reduce((a,x)=>a+x.pts,0)/ser.length;
    h+=`<div class="card"><h2 style="font-size:24px">Evolución partido a partido</h2>
     <label class="lab" for="evo">Jugador</label><select class="in" id="evo">${rows.map(r=>`<option value="${esc(r.key)}" ${r.key===sel.key?'selected':''}>${esc(r.name)}</option>`).join('')}</select>
     <p class="hint" style="margin:10px 0 4px">${esc(sel.name)}: ${ser.length} ${ser.length===1?'partido':'partidos'} · promedio <b style="color:var(--ink)">${avg.toFixed(1)}</b> puntos</p>
     <div class="scroll"><div class="bars">${ser.map(x=>`<div class="bcol"><span class="bv">${x.pts}</span><i style="height:${Math.round(120*x.pts/max)}px"></i><span class="bl">${sdate(x.t)}<br>${esc(x.rival)}</span></div>`).join('')}</div></div></div>`}
  return h}
$('stats').addEventListener('click',e=>{const b=e.target.closest('button[data-sf]');if(b){MV.sf=b.dataset.sf;renderStats()}});
$('stats').addEventListener('change',e=>{if(e.target.id==='evo'){MV.evo=e.target.value;renderStats()}});


/* ---------- Planilla como imagen ---------- */
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;setTimeout(()=>r(null),3000)});
async function planilla(m){try{await document.fonts.ready}catch(e){}
  const sc=mscore(m),st=pstat(m);const ps=m.players.filter(p=>st[p.id].pts>0).sort((x,y)=>st[y.id].pts-st[x.id].pts||x.name.localeCompare(y.name));
  const qs=[1,2,3,4,5].map(q=>{let a=0,b=0;for(const e of m.ev)if(e.q===q)e.s==='a'?a+=e.v:b+=e.v;return{q,a,b}}).filter(x=>x.a||x.b||(x.q<=4&&m.ev.some(e=>e.q>x.q)));
  const W=1080,P=48,RH=64,head=520,qh=qs.length?140:0,tab=110+Math.max(1,ps.length)*RH+76,riv=150,foot=110,H=head+qh+tab+riv+foot;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const F=(w,sz,cond=true)=>`${w} ${sz}px ${cond?'"Barlow Condensed","Arial Narrow"':'Barlow,Arial'},sans-serif`;
  const T=(t,x,y,o={})=>{g.font=F(o.w||700,o.s||30,o.c!==false);g.fillStyle=o.col||'#f2f5f8';g.textAlign=o.al||'left';g.textBaseline='alphabetic';let s=String(t);
    if(o.max){while(g.measureText(s).width>o.max&&s.length>1)s=s.slice(0,-1);if(s!==String(t))s=s.slice(0,-1)+'…'}g.fillText(s,x,y)};
  const R=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
  g.fillStyle='#131c25';g.fillRect(0,0,W,H);
  const gr=g.createLinearGradient(0,0,0,head);gr.addColorStop(0,'#0b1118');gr.addColorStop(1,'#131c25');g.fillStyle=gr;g.fillRect(0,0,W,head);
  g.fillStyle='#ff7a1a';g.fillRect(0,0,W,8);
  const logo=await loadImg('icon-192.png');if(logo)g.drawImage(logo,P,36,104,104);
  T('PLANILLA OFICIAL DE JUEGO',W/2+50,100,{s:60,w:800,al:'center'});
  const cats=[...new Set(m.players.map(p=>p.cat).filter(Boolean))];
  T([m.team,cats.length===1?cats[0]:'',QL[Math.max(...m.ev.map(e=>e.q),1)-1]?'Finalizado':''].filter(Boolean).join('  ·  '),W/2+50,146,{s:30,w:600,col:'#93a3b4',c:false,al:'center',max:820});
  g.fillStyle='#243142';g.fillRect(P,176,W-2*P,2);
  T('Jugado el '+new Date(m.start).toLocaleDateString('es',{day:'2-digit',month:'2-digit',year:'numeric'}),W/2,226,{s:28,w:400,col:'#93a3b4',c:false,al:'center'});
  const w=sc.a>sc.b,l=sc.a<sc.b;
  T(m.team,W/2-210,284,{s:44,w:800,al:'center',max:380});
  T(m.rival,W/2+210,284,{s:44,w:800,al:'center',max:380,col:'#c9d3de'});
  T(sc.a,W/2-210,404,{s:120,w:800,al:'center',col:w?'#ffb347':'#f2f5f8'});
  T('–',W/2,384,{s:70,w:800,al:'center',col:'#6b7a8a'});
  T(sc.b,W/2+210,404,{s:120,w:800,al:'center',col:l?'#ffb347':'#9fb0c2'});
  T(w?`Ganó ${m.team} por ${sc.a-sc.b} ${sc.a-sc.b===1?'punto':'puntos'}`:l?`Ganó ${m.rival} por ${sc.b-sc.a} ${sc.b-sc.a===1?'punto':'puntos'}`:'Empate',W/2,468,{s:38,w:700,al:'center',col:'#ff7a1a',max:W-2*P});
  let y=head;
  if(qs.length){const bw=(W-2*P-(qs.length-1)*14)/qs.length;qs.forEach((x,i)=>{const bx=P+i*(bw+14);R(bx,y,bw,108,16,'#1b2633');T(x.q<=4?x.q+'.º cuarto':'Prórroga',bx+bw/2,y+38,{s:26,w:600,col:'#93a3b4',al:'center'});T(`${x.a} – ${x.b}`,bx+bw/2,y+88,{s:44,w:800,al:'center'})});y+=qh}
  // tabla del equipo
  g.fillStyle='#ff7a1a';g.fillRect(P,y+8,8,44);T(m.team,P+24,y+46,{s:44,w:800,max:600});T('Puntos por jugador',W-P,y+46,{s:26,w:600,col:'#93a3b4',al:'right'});
  y+=76;const cx={n:P+46,name:P+110,pts:W-P-330,tl:W-P-220,t2:W-P-110,t3:W-P};
  g.fillStyle='#243142';g.fillRect(P,y+34,W-2*P,2);
  T('#',cx.n,y+24,{s:24,w:700,col:'#93a3b4',al:'center'});T('JUGADOR',cx.name,y+24,{s:24,w:700,col:'#93a3b4'});
  [['PTS','pts'],['LIBRES','tl'],['DOBLES','t2'],['TRIPLES','t3']].forEach(([h,k])=>T(h,cx[k],y+24,{s:24,w:700,col:'#93a3b4',al:'right'}));
  y+=40;const top=ps[0]&&st[ps[0].id].pts;
  if(!ps.length){T('Nadie anotó en este partido.',P+20,y+42,{s:30,w:400,c:false,col:'#93a3b4'});y+=RH}
  ps.forEach((p,i)=>{const s=st[p.id];if(i%2===0)R(P,y,W-2*P,RH,10,'#18222d');
    T(p.num||'–',cx.n,y+43,{s:30,w:700,col:'#93a3b4',al:'center'});
    const star=s.pts===top;T((star?'★ ':'')+p.name,cx.name,y+43,{s:34,w:700,col:star?'#ffb347':'#f2f5f8',max:cx.pts-cx.name-80});
    T(s.pts,cx.pts,y+45,{s:40,w:800,al:'right',col:'#ff7a1a'});T(s[1],cx.tl,y+43,{s:32,w:600,al:'right'});T(s[2],cx.t2,y+43,{s:32,w:600,al:'right'});T(s[3],cx.t3,y+43,{s:32,w:600,al:'right'});y+=RH});
  const tot={1:0,2:0,3:0,pts:0};for(const p of m.players)for(const k of [1,2,3,'pts'])tot[k]+=st[p.id][k];
  g.fillStyle='#ff7a1a';g.fillRect(P,y+6,W-2*P,2);
  T('TOTALES',cx.name,y+52,{s:32,w:800});T(tot.pts,cx.pts,y+54,{s:42,w:800,al:'right',col:'#ff7a1a'});T(tot[1],cx.tl,y+52,{s:32,w:700,al:'right'});T(tot[2],cx.t2,y+52,{s:32,w:700,al:'right'});T(tot[3],cx.t3,y+52,{s:32,w:700,al:'right'});
  y+=76+24;
  // rival
  R(P,y,W-2*P,112,16,'#1b2633');g.fillStyle='#6b7a8a';g.fillRect(P,y,8,112);
  T(m.rival,P+28,y+50,{s:40,w:800,max:600});T('Rival · solo total',P+28,y+88,{s:24,w:400,c:false,col:'#93a3b4'});
  T(sc.b+' pts',W-P-24,y+72,{s:52,w:800,al:'right',col:'#9fb0c2'});
  y+=112+38;
  T('★ máximo anotador   ·   Libres = 1 punto, dobles = 2, triples = 3 (canastas anotadas)',W/2,y,{s:22,w:400,c:false,col:'#6b7a8a',al:'center'});
  T('Anotado con Tiro 15',W/2,y+44,{s:28,w:700,col:'#ff7a1a',al:'center'});
  return c}
async function openPlanilla(id){const m=S.matches.find(x=>x.id===id)||(S.match&&S.match.id===id?S.match:null);if(!m)return;toast('Preparando planilla…');
  const c=await planilla(m);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob){toast('No se pudo crear la imagen');return}
  const sc=mscore(m);const fname=`planilla-${m.team}-vs-${m.rival}.png`.toLowerCase().replace(/[^a-z0-9.-]+/g,'-');
  const file=new File([blob],fname,{type:'image/png'});const url=URL.createObjectURL(blob);SH=null;
  const canFile=!!(navigator.canShare&&(()=>{try{return navigator.canShare({files:[file]})}catch(e){return false}})());
  $('panel').innerHTML=`<h2>Planilla del partido</h2><p>${canFile?'Toca Compartir y elige WhatsApp.':'Descarga la imagen y envíala por WhatsApp. También puedes mantener el dedo sobre la imagen para guardarla.'}</p>
   <img src="${url}" alt="Planilla del partido" style="width:100%;border-radius:12px;border:1px solid #243142;display:block">
   <div class="btns">${canFile?'<button class="pri" data-pshare>Compartir</button>':''}<a class="btn" style="background:#243142" href="${url}" download="${fname}">Descargar imagen</a></div>
   <div class="btns"><button data-pclose style="flex:1">Cerrar</button></div>`;
  $('sheet').classList.add('on');const P=$('panel');
  P.querySelector('[data-pclose]').onclick=()=>{$('sheet').classList.remove('on');setTimeout(()=>URL.revokeObjectURL(url),1000)};
  const sb=P.querySelector('[data-pshare]');if(sb)sb.onclick=async()=>{try{await navigator.share({files:[file],title:'Planilla del partido',text:`${m.team} ${sc.a} - ${sc.b} ${m.rival}`})}catch(e){if(e&&e.name!=='AbortError')toast('No se pudo compartir; usa Descargar')}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-planilla]');if(b){e.preventDefault();e.stopPropagation();openPlanilla(b.dataset.planilla)}},true);

/* ---------- Historial y estadísticas ---------- */
function renderHist(){const L=[...MS().map(s=>({k:'s',d:s.date,s})),...MG().map(g=>({k:'g',d:g.date,g})),...S.matches.map(m=>({k:'m',d:m.start,m})),...MRT().map(r=>({k:'r',d:r.d,r}))].sort((a,b)=>b.d-a.d);
  if(!L.length){$('hist').innerHTML=`<li class="empty" style="border:0;background:none"><div class="num">Todavía no hay sesiones</div>Cuando guardes un entrenamiento o juegues un reto, aparece aquí.</li>`;return}
  $('hist').innerHTML=L.map(x=>{
    if(x.k==='m'){const m=x.m,sc=mscore(m);const w=sc.a>sc.b,l=sc.a<sc.b;const top=Object.entries(pstat(m)).sort((a,b)=>b[1].pts-a[1].pts)[0];
      return `<li data-id="${esc(m.id)}"><button class="head" aria-expanded="false"><span><b>Partido</b> · ${esc(m.team)} vs ${esc(m.rival)} · ${mdate(m.start)}</span><span class="num" style="color:${w?'var(--ok)':l?'var(--low)':'var(--mid)'}">${sc.a}–${sc.b}</span><small>${w?'Ganado':l?'Perdido':'Empate'}${top&&top[1].pts?` · Máximo anotador: ${esc(pname(m,top[0]))} (${top[1].pts})`:''}</small></button>
      <div class="body">${summaryHTML(m,'<div class="btns"><button class="ghost del">Borrar</button></div>')}</div></li>`}
    if(x.k==='s'){const s=x.s,a=agg([s.shots]);const v=pct(a.t.m,a.t.a);const n=Object.keys(s.shots).length;
      return `<li data-id="${s.id}"><button class="head" aria-expanded="false"><span>${s.type==='rutina'?'<b>Rutina del día</b> · ':''}${fmtDate(s.date)}</span><span class="num" style="color:${col(v)}">${v}%</span><small>${a.t.m}/${a.t.a} canastas · ${n} ${n===1?'posición':'posiciones'} · ${ZONES.map((Z,i)=>Z.n+' '+(a.z[i].a?pct(a.z[i].m,a.z[i].a)+'%':'–')).join(' · ')}</small></button>
      <div class="body"><div class="court">${court(Object.fromEntries(Object.entries(s.shots).map(([k,m])=>[k,{m,a:10}])),'frac',false)}</div><div class="btns"><button class="ghost del">Borrar</button></div></div></li>`}
    if(x.k==='r'){const r=x.r,nm=RETOS[r.t-1][0];const big=r.s!==undefined&&(r.t===17||r.t===18)?r.s+(r.t===17?(r.s===1?' ronda':' rondas'):' pts'):r.m+'/'+r.n;
      return `<li data-id="${esc(r.id)}"><button class="head" aria-expanded="false"><span><b>${r.x?'Reto extra':'Reto del día'}</b> · ${esc(nm)} · ${fmtDate(r.d)}</span><span class="num" style="color:${r.ok?'var(--ok)':'var(--low)'}">${big}</span><small>${r.ok?'✓ Cumplido':'No cumplido'} · reto #${r.t}${r.p?' · posición '+r.p:''}</small></button>
      <div class="body"><div class="btns"><button class="ghost del">Borrar</button></div></div></li>`}
    const g=x.g,v=pct(g.made,g.n);
    const big=g.type==='presion'?`<span class="num" style="color:${g.win?'var(--ok)':'var(--low)'}">${g.win?'Ganó':'Perdió'}</span>`:`<span class="num" style="color:${col(v)}">${g.made}/${g.n}</span>`;
    const sub=g.type==='presion'?`Meta ${g.target} de ${g.total} · anotó ${g.made} en ${g.n} ${g.n===1?'tiro':'tiros'}${g.secs?' · reloj '+g.secs+' s':''}`:`${v}% · ${g.secs} s por tiro`;
    return `<li data-id="${g.id}"><button class="head" aria-expanded="false"><span><b>${g.type==='presion'?'Tiro bajo presión':'Reto contra reloj'}</b> · ${fmtDate(g.date)}</span>${big}<small>${sub}</small></button>
      <div class="body"><div class="court">${court(shotRes(g.shots),'frac',false)}</div><div class="btns"><button class="ghost del">Borrar</button></div></div></li>`}).join('')}

function renderStats(){const L=MS(),GM=MG(),RT=MRT(),RO=S.retoOld[S.prof]||{};
  if(!L.length&&!GM.length&&!RT.length&&!Object.keys(RO).length&&!S.matches.length&&S.profiles.length<2){$('stats').innerHTML=`<div class="empty"><div class="num">Sin datos todavía</div>Guarda tu primera sesión para ver tus porcentajes.</div>`;return}
  let h='';
  if(L.length){const a=agg(L.map(s=>s.shots));const res=a.pos;
    const ranked=ALL.filter(p=>res[p].a).sort((x,y)=>pct(res[y].m,res[y].a)-pct(res[x].m,res[x].a));
    const best=L.map(s=>{const t=agg([s.shots]).t;return{v:pct(t.m,t.a),a:t.a}}).filter(x=>x.a>=50).sort((x,y)=>y.v-x.v)[0];
    const lo=ranked[ranked.length-1];
    h+=`<div class="court">${court(res,'pct',false)}</div>
    <div class="legend"><span><i style="background:var(--ok)"></i>70% o más</span><span><i style="background:var(--mid)"></i>40 a 69%</span><span><i style="background:var(--low)"></i>menos de 40%</span></div>
    <div class="card"><h2 style="font-size:24px;margin-bottom:6px">Todas las sesiones de 10 tiros</h2>${zones(a)}</div>
    <div class="card"><div class="kv"><span>Sesiones guardadas</span><b>${L.length}</b>
    <span>Mejor posición</span><b>${ranked[0]} · ${pct(res[ranked[0]].m,res[ranked[0]].a)}%</b>
    <span>Para practicar más</span><b>${lo} · ${pct(res[lo].m,res[lo].a)}%</b>
    ${best?`<span>Mejor sesión (5+ posiciones)</span><b>${best.v}%</b>`:''}
    ${S.days.length?`<span>Rutinas completas</span><b>${S.days.length}</b><span>Racha actual</span><b>${streak()} ${streak()===1?'día':'días'}</b>`:''}</div></div>`}
  const rel=GM.filter(g=>g.type==='reloj'),pre=GM.filter(g=>g.type==='presion');
  if(GM.length){const rm=rel.reduce((s,g)=>s+g.made,0),rn=rel.reduce((s,g)=>s+g.n,0);
    h+=`<div class="card"><h2 style="font-size:24px">Retos</h2><div class="kv">
    ${rel.length?`<span>Contra reloj: retos jugados</span><b>${rel.length}</b><span>Contra reloj: acierto</span><b>${pct(rm,rn)}% · ${rm}/${rn}</b>`:''}
    ${pre.length?`<span>Bajo presión: partidos</span><b>${pre.length}</b><span>Bajo presión: ganados</span><b>${pre.filter(g=>g.win).length} (${pct(pre.filter(g=>g.win).length,pre.length)}%)</b>`:''}</div></div>`}
  {let c=RT.length,ok=RT.filter(r=>r.ok).length,m=RT.reduce((s,r)=>s+r.m,0),n=RT.reduce((s,r)=>s+r.n,0);const pos={};
   for(const r of RT)if(r.p){const a=pos[r.p]=pos[r.p]||[0,0];a[0]+=r.m;a[1]+=r.n}
   for(const k in RO){const v=RO[k];c+=v[2];ok+=v[3];m+=v[0];n+=v[1];if(Number(k)){const a=pos[k]=pos[k]||[0,0];a[0]+=v[0];a[1]+=v[1]}}
   if(c){const st=diaStreak();h+=`<div class="card"><h2 style="font-size:24px">Reto del día</h2><div class="kv"><span>Retos jugados</span><b>${c}</b><span>Cumplidos</span><b>${ok} (${pct(ok,c)}%)</b><span>Aciertos en retos</span><b>${pct(m,n)}% · ${m}/${n}</b>${st?`<span>Racha de retos del día</span><b>${st} ${st===1?'día':'días'}</b>`:''}</div>
     ${Object.keys(pos).length?`<div class="court" style="margin-top:10px">${court(Object.fromEntries(Object.entries(pos).map(([k,a])=>[k,{m:a[0],a:a[1]}])),'pct',false)}</div><p class="hint" style="margin:4px 0 0">Acierto por la posición principal de cada reto.</p>`:''}</div>`}}
  h=`<h2 style="font-size:28px;margin:${S.matches.length?22:6}px 4px 8px">Tiros de práctica</h2>${profBar('¿De quién?')}`+(L.length||GM.length||RT.length||Object.keys(RO).length?h:`<p class="hint">${esc(profName(curProf()))} todavía no tiene tiros guardados.</p>`);
  if(S.matches.length)h=matchStats()+h;
  $('stats').innerHTML=h}

function render(){renderHome();renderTrain();renderPlay();renderMatch();renderHist();renderStats()}

/* ---------- Hoja para anotar una posición ---------- */
let SH=null,mode='pick',tally=[];
function openSheet(ctx){SH=ctx;tally=[];try{mode=localStorage.getItem('tiro15.mode')==='tally'?'tally':'pick'}catch(e){mode='pick'}drawSheet();$('sheet').classList.add('on')}
function openPos(p){openSheet({p,had:S.current.shots[p],sub:zoneOf(p).l,
  onSet:n=>{S.current.shots[p]=n;store();renderTrain();toast(`Posición ${p}: ${n} de 10`)},
  onClear:()=>{delete S.current.shots[p];store();renderTrain()}})}
function closeSheet(){$('sheet').classList.remove('on');SH=null}
function drawSheet(){const{p,had,sub}=SH;
  let h=`<h2>Posición ${p}</h2><p>${sub}${had!==undefined?' · ahora: '+had+' de 10':''}</p>
  <div class="tabs"><button data-m="pick" class="${mode==='pick'?'on':''}">Elegir número</button><button data-m="tally" class="${mode==='tally'?'on':''}">Tiro a tiro</button></div>`;
  if(mode==='pick'){h+=`<p style="color:var(--ink);font-weight:600">¿Cuántas entraron de 10?</p><div class="grid">${Array.from({length:11},(_,i)=>`<button data-n="${i}" class="${had===i?'sel':''}">${i}</button>`).join('')}</div>`}
  else{const m=tally.filter(Boolean).length;h+=`<div class="count"><span class="num">${m}</span> de ${tally.length} tiros</div>
   <div class="dots">${Array.from({length:10},(_,i)=>`<i class="${i<tally.length?(tally[i]?'y':'n'):''}"></i>`).join('')}</div>
   <div class="tally"><button class="yes" data-t="1">Entró</button><button class="no" data-t="0">Falló</button></div>
   <div class="btns"><button class="ghost" data-undo ${tally.length?'':'disabled'}>Deshacer último</button></div>`}
  h+=`<div class="btns">${had!==undefined?'<button class="ghost" data-clear>Quitar resultado</button>':''}<button data-close style="flex:1">Cancelar</button></div>`;
  $('panel').innerHTML=h}
function setN(n){const f=SH.onSet;closeSheet();f(n)}
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!SH)return;
  if(b.dataset.m){mode=b.dataset.m;try{localStorage.setItem('tiro15.mode',mode)}catch(_){}drawSheet()}
  else if(b.dataset.n!==undefined)setN(Number(b.dataset.n));
  else if(b.dataset.t!==undefined){tally.push(b.dataset.t==='1');if(tally.length>=10)setN(tally.filter(Boolean).length);else drawSheet()}
  else if(b.hasAttribute('data-undo')){tally.pop();drawSheet()}
  else if(b.hasAttribute('data-clear')){const f=SH.onClear;closeSheet();f()}
  else if(b.hasAttribute('data-close'))closeSheet()});
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')&&SH)closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH)closeSheet()});

$('c-train').addEventListener('click',e=>{const g=e.target.closest('.pos');if(g)openPos(Number(g.dataset.p))});
$('c-train').addEventListener('keydown',e=>{const g=e.target.closest('.pos');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPos(Number(g.dataset.p))}});

function ask(title,text,yes,fn){SH=null;$('panel').innerHTML=`<h2>${title}</h2><p>${text}</p><div class="btns"><button class="pri" data-yes>${yes}</button><button data-no style="flex:1">Cancelar</button></div>`;
  $('sheet').classList.add('on');$('panel').querySelector('[data-yes]').onclick=()=>{$('sheet').classList.remove('on');fn()};$('panel').querySelector('[data-no]').onclick=()=>$('sheet').classList.remove('on')}

$('save').onclick=()=>{const n=Object.keys(S.current.shots).length;if(!n)return;
  const go=()=>{S.sessions.push({id:String(Date.now()),pid:S.prof,date:Date.now(),shots:{...S.current.shots}});S.current={start:Date.now(),shots:{}};store();render();show('hist');toast('Sesión guardada')};
  n<15?ask('¿Guardar ahora?',`Anotaste ${n} de 15 posiciones. Puedes guardar igual.`,'Guardar',go):go()};
$('reset').onclick=()=>ask('¿Empezar de nuevo?','Se borran los tiros de esta sesión que todavía no guardaste.','Borrar y empezar',()=>{S.current={start:Date.now(),shots:{}};store();renderTrain()});

$('hist').addEventListener('click',e=>{const sb=e.target.closest('button[data-share]');if(sb){shareMatch(sb.dataset.share);return}const li=e.target.closest('li[data-id]');if(!li)return;
  if(e.target.closest('.head')){li.classList.toggle('open');li.querySelector('.head').setAttribute('aria-expanded',li.classList.contains('open'))}
  else if(e.target.closest('.del'))ask('¿Borrar?','No se puede deshacer.','Borrar',()=>{const id=li.dataset.id;S.sessions=S.sessions.filter(s=>s.id!==id);S.games=S.games.filter(g=>g.id!==id);S.matches=S.matches.filter(m=>m.id!==id);S.retos=S.retos.filter(r=>r.id!==id);store();render();toast('Borrado')})});

$('exp').onclick=async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);toast('Datos copiados')}catch(e){$('impBox').hidden=false;$('impTxt').value=t;$('impTxt').select();toast('Copia el texto de abajo')}};
$('clr').addEventListener('click',e=>{const b=e.target.closest('button[data-clr]');if(!b)return;const k=b.dataset.clr;
  const nm=S.matches.length,nt=MS().length+MG().length+MRT().length;
  const what=k==='m'?`${nm} ${nm===1?'partido':'partidos'}`:k==='t'?`${nt} ${nt===1?'entrenamiento o reto':'entrenamientos y retos'} de ${esc(profName(curProf()))}, su racha y su rutina de hoy`:`${nm} ${nm===1?'partido':'partidos'} y ${nt} ${nt===1?'entrenamiento o reto':'entrenamientos y retos'} de ${esc(profName(curProf()))}`;
  if((k==='m'&&!nm)||(k==='t'&&!nt&&!S.days.length)||(k==='all'&&!nm&&!nt&&!S.days.length)){toast('No hay nada que borrar');return}
  ask('¿Borrar historial?',`Se van a borrar ${what}. Los equipos y jugadores se mantienen. Esto no se puede deshacer: si quieres guardar algo, antes toca "Copiar mis datos".`,'Borrar',()=>{
    if(k!=='t'){S.matches=[];MV.done=null}
    if(k!=='m'){S.sessions=S.sessions.filter(x=>x.pid!==S.prof);S.games=S.games.filter(x=>x.pid!==S.prof);S.retos=S.retos.filter(x=>x.pid!==S.prof);delete S.retoOld[S.prof];S.days=[];S.rutina=null}
    store();render();toast('Historial borrado')})});
$('impShow').onclick=()=>{$('impBox').hidden=!$('impBox').hidden};
$('imp').onclick=()=>{let d;try{d=clean(JSON.parse($('impTxt').value))}catch(e){toast('Ese texto no es una copia válida');return}
  ask('¿Restaurar?',`Se van a reemplazar los datos actuales por ${d.sessions.length} sesiones, ${d.games.length} retos y ${d.matches.length} partidos de la copia.`,'Restaurar',()=>{S=d;store();render();$('impBox').hidden=true;toast('Datos restaurados')})};

let cur='home';
const HDR={home:'Inicio',play:'Retos',match:'Partido',stats:'Tus porcentajes'};
function show(v){cur=v;document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===(v==='hist'?'stats':v)));
  if(v==='train')renderTrain();else if(v==='hist'){const n=MS().length+MG().length+S.matches.length;$('hdr').textContent=n+(n===1?' registro':' registros')}else{if(v==='home')renderHome();if(v==='play')renderPlay();if(v==='match')renderMatch();$('hdr').textContent=HDR[v]}window.scrollTo(0,0)}
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)});

let tt;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1800)}

/* ---------- Código de acceso ---------- */
const CODE_H='2db33af713d2b4f70f9a72108011c35b92320517598138d4280dc2741aa305a0';
const hashCode=async t=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('tiro15:'+t.toUpperCase().replace(/[^A-Z0-9]/g,'')));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
(()=>{let ok=false;try{ok=localStorage.getItem('tiro15.ok')===CODE_H}catch(e){}
  if(ok||!(window.crypto&&crypto.subtle))return;
  $('gate').hidden=false;setTimeout(()=>{try{$('gateC').focus()}catch(e){}},100);
  $('gateF').addEventListener('submit',async e=>{e.preventDefault();const v=$('gateC').value;if(!v.trim())return;
    if(await hashCode(v)===CODE_H){try{localStorage.setItem('tiro15.ok',CODE_H)}catch(_){}$('gate').hidden=true;toast('¡Bienvenido!')}
    else{$('gateE').textContent='Ese código no es correcto. Prueba otra vez.';$('gateC').select()}})})();

load();render();
try{window.speechSynthesis&&speechSynthesis.getVoices()}catch(e){}
if('serviceWorker' in navigator&&location.protocol==='https:'){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
}
