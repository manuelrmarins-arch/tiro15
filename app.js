{
const P={1:[176,415],2:[176,322],3:[270,335],4:[364,322],5:[364,415],6:[112,415],7:[128,262],8:[270,257],9:[412,262],10:[428,415],11:[26,415],12:[75,234],13:[270,143],14:[465,234],15:[514,415]};
const ALL=Array.from({length:15},(_,i)=>i+1);
const ZONES=[{n:'Corta',l:'Corta distancia',p:[1,2,3,4,5]},{n:'Media',l:'Media distancia',p:[6,7,8,9,10]},{n:'Triples',l:'Triples',p:[11,12,13,14,15]}];
const zoneOf=p=>ZONES[Math.floor((p-1)/5)];
const KEY='tiro15.v1';
const OPTS={rn:[5,10,15],rs:[5,8,12],rz:['all','0','1','2'],pt:['3-5','5-8','7-10'],pp:['azar','misma','floja'],pc:[0,60,90],voz:[true,false]};
const DEF={rn:10,rs:8,rz:'all',pt:'3-5',pp:'azar',pc:0,voz:true};
let S={profiles:[{id:'p1',name:''}],prof:'p1',pstate:{},sessions:[],games:[],days:[],rutina:null,opts:{...DEF},teams:[],teamSel:'',match:null,matches:[],current:{start:Date.now(),shots:{}}};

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
  const pstate={};if(d.pstate&&typeof d.pstate==='object'&&!d._inner)for(const p of profiles){const o=d.pstate[p.id];if(p.id!==prof&&o&&typeof o==='object'){const c=clean({current:o.current,rutina:o.rutina,days:o.days,_inner:1});pstate[p.id]={current:c.current,rutina:c.rutina,days:c.days}}}
  return{profiles,prof,pstate,sessions,games,days,rutina,opts,teams,teamSel,match,matches,current:{start:Number(d.current&&d.current.start)||Date.now(),shots:shotsClean(d.current&&d.current.shots)}}}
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
      const id=p.id;S.sessions=S.sessions.filter(x=>x.pid!==id);S.games=S.games.filter(x=>x.pid!==id);delete S.pstate[id];S.profiles=S.profiles.filter(x=>x.id!==id);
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
  $('play').innerHTML=profBar()+`
  <div class="card mode" style="margin-top:0"><h2>Rutina del día${st?`<span class="badge">Racha: ${st} ${st===1?'día':'días'}</span>`:''}</h2>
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
  else if(b.dataset.start==='reloj')startReloj();
  else if(b.dataset.start==='presion')startPresion()});
function checkRutina(){const R=S.rutina;if(R.done||R.items.some(x=>x.res===null))return;R.done=true;
  S.sessions.push({id:String(Date.now()),pid:S.prof,date:Date.now(),type:'rutina',shots:Object.fromEntries(R.items.map(x=>[x.p,x.res]))});
  if(!S.days.includes(R.day))S.days.push(R.day);
  const ok=R.items.filter(x=>x.res>=x.goal).length;setTimeout(()=>toast(`¡Rutina completa! Metas cumplidas: ${ok} de 4`),1900);renderHist();renderStats()}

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

function draw(){if(!G)return;const g=G;let h='';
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
$('stage').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.hasAttribute('data-scr-close')){closeScreen();return}if(!b||!G)return;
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
function renderHist(){const L=[...MS().map(s=>({k:'s',d:s.date,s})),...MG().map(g=>({k:'g',d:g.date,g})),...S.matches.map(m=>({k:'m',d:m.start,m}))].sort((a,b)=>b.d-a.d);
  if(!L.length){$('hist').innerHTML=`<li class="empty" style="border:0;background:none"><div class="num">Todavía no hay sesiones</div>Cuando guardes un entrenamiento o juegues un reto, aparece aquí.</li>`;return}
  $('hist').innerHTML=L.map(x=>{
    if(x.k==='m'){const m=x.m,sc=mscore(m);const w=sc.a>sc.b,l=sc.a<sc.b;const top=Object.entries(pstat(m)).sort((a,b)=>b[1].pts-a[1].pts)[0];
      return `<li data-id="${esc(m.id)}"><button class="head" aria-expanded="false"><span><b>Partido</b> · ${esc(m.team)} vs ${esc(m.rival)} · ${mdate(m.start)}</span><span class="num" style="color:${w?'var(--ok)':l?'var(--low)':'var(--mid)'}">${sc.a}–${sc.b}</span><small>${w?'Ganado':l?'Perdido':'Empate'}${top&&top[1].pts?` · Máximo anotador: ${esc(pname(m,top[0]))} (${top[1].pts})`:''}</small></button>
      <div class="body">${summaryHTML(m,'<div class="btns"><button class="ghost del">Borrar</button></div>')}</div></li>`}
    if(x.k==='s'){const s=x.s,a=agg([s.shots]);const v=pct(a.t.m,a.t.a);const n=Object.keys(s.shots).length;
      return `<li data-id="${s.id}"><button class="head" aria-expanded="false"><span>${s.type==='rutina'?'<b>Rutina del día</b> · ':''}${fmtDate(s.date)}</span><span class="num" style="color:${col(v)}">${v}%</span><small>${a.t.m}/${a.t.a} canastas · ${n} ${n===1?'posición':'posiciones'} · ${ZONES.map((Z,i)=>Z.n+' '+(a.z[i].a?pct(a.z[i].m,a.z[i].a)+'%':'–')).join(' · ')}</small></button>
      <div class="body"><div class="court">${court(Object.fromEntries(Object.entries(s.shots).map(([k,m])=>[k,{m,a:10}])),'frac',false)}</div><div class="btns"><button class="ghost del">Borrar</button></div></div></li>`}
    const g=x.g,v=pct(g.made,g.n);
    const big=g.type==='presion'?`<span class="num" style="color:${g.win?'var(--ok)':'var(--low)'}">${g.win?'Ganó':'Perdió'}</span>`:`<span class="num" style="color:${col(v)}">${g.made}/${g.n}</span>`;
    const sub=g.type==='presion'?`Meta ${g.target} de ${g.total} · anotó ${g.made} en ${g.n} ${g.n===1?'tiro':'tiros'}${g.secs?' · reloj '+g.secs+' s':''}`:`${v}% · ${g.secs} s por tiro`;
    return `<li data-id="${g.id}"><button class="head" aria-expanded="false"><span><b>${g.type==='presion'?'Tiro bajo presión':'Reto contra reloj'}</b> · ${fmtDate(g.date)}</span>${big}<small>${sub}</small></button>
      <div class="body"><div class="court">${court(shotRes(g.shots),'frac',false)}</div><div class="btns"><button class="ghost del">Borrar</button></div></div></li>`}).join('')}

function renderStats(){const L=MS(),GM=MG();
  if(!L.length&&!GM.length&&!S.matches.length&&S.profiles.length<2){$('stats').innerHTML=`<div class="empty"><div class="num">Sin datos todavía</div>Guarda tu primera sesión para ver tus porcentajes.</div>`;return}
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
  h=`<h2 style="font-size:28px;margin:${S.matches.length?22:6}px 4px 8px">Tiros de práctica</h2>${profBar('¿De quién?')}`+(L.length||GM.length?h:`<p class="hint">${esc(profName(curProf()))} todavía no tiene tiros guardados.</p>`);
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
  else if(e.target.closest('.del'))ask('¿Borrar?','No se puede deshacer.','Borrar',()=>{const id=li.dataset.id;S.sessions=S.sessions.filter(s=>s.id!==id);S.games=S.games.filter(g=>g.id!==id);S.matches=S.matches.filter(m=>m.id!==id);store();render();toast('Borrado')})});

$('exp').onclick=async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);toast('Datos copiados')}catch(e){$('impBox').hidden=false;$('impTxt').value=t;$('impTxt').select();toast('Copia el texto de abajo')}};
$('clr').addEventListener('click',e=>{const b=e.target.closest('button[data-clr]');if(!b)return;const k=b.dataset.clr;
  const nm=S.matches.length,nt=MS().length+MG().length;
  const what=k==='m'?`${nm} ${nm===1?'partido':'partidos'}`:k==='t'?`${nt} ${nt===1?'entrenamiento o reto':'entrenamientos y retos'} de ${esc(profName(curProf()))}, su racha y su rutina de hoy`:`${nm} ${nm===1?'partido':'partidos'} y ${nt} ${nt===1?'entrenamiento o reto':'entrenamientos y retos'} de ${esc(profName(curProf()))}`;
  if((k==='m'&&!nm)||(k==='t'&&!nt&&!S.days.length)||(k==='all'&&!nm&&!nt&&!S.days.length)){toast('No hay nada que borrar');return}
  ask('¿Borrar historial?',`Se van a borrar ${what}. Los equipos y jugadores se mantienen. Esto no se puede deshacer: si quieres guardar algo, antes toca "Copiar mis datos".`,'Borrar',()=>{
    if(k!=='t'){S.matches=[];MV.done=null}
    if(k!=='m'){S.sessions=S.sessions.filter(x=>x.pid!==S.prof);S.games=S.games.filter(x=>x.pid!==S.prof);S.days=[];S.rutina=null}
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
