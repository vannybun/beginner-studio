/* ===================== 🎲 ជ្រើសសិស្ស — Student picker (many modes) =====================
   Modes: 🎡 កង់វិល • 💡 ភ្លើងរត់ • 🎰 ម៉ាស៊ីនស្លត់ • 🃏 បើកកាត • 🚀 ប្រណាំងរ៉ុក្កែត • 🎈 ផ្ទុះប៉េងប៉ោង
   Options: ចំនួន 1–4 (👫 គូ) • ប្រុស/ស្រី • មិនជ្រើសម្នាក់ដដែល • ដកសិស្សអវត្តមាន • អេក្រង់ពេញ • សំឡេង
   Keys: Space / Enter = ជ្រើស • 1–6 = ប្តូររបៀប • F = អេក្រង់ពេញ
   Replaces openPicker()/pick() from app.js (loaded after it). */
(function(){
const $ = s => document.querySelector(s);
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random()*n);
const shuf = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const KH = '"Kantumruy Pro","Battambang",system-ui,sans-serif';

const MODES = [
  ['wheel','🎡','កង់វិល'],
  ['spot','💡','ភ្លើងរត់'],
  ['slot','🎰','ស្លត់'],
  ['cards','🃏','បើកកាត'],
  ['race','🚀','ប្រណាំង'],
  ['balloon','🎈','ប៉េងប៉ោង'],
];
const COLS = ['#f43f5e','#f59e0b','#10b981','#3b82f6','#a855f7','#ec4899','#14b8a6','#f97316','#6366f1','#84cc16','#06b6d4','#eab308'];
const CHEERS = ['🌟 អស្ចារ្យ!','🎉 ជាប់ហើយ!','👏 វេនអ្នកហើយ!','⭐ ត្រៀមខ្លួន!','🔥 ល្អណាស់!','🙌 ឡើងមក!'];

/* ---------- settings + session state ---------- */
function cfg(){ const S=gS(); S.pk2=S.pk2||{}; const c=S.pk2; c.mode=MODES.some(m=>m[0]===c.mode)?c.mode:'wheel'; c.n=[1,2,3,4].includes(c.n)?c.n:1; c.sex=['all','M','F'].includes(c.sex)?c.sex:'all'; if(c.mute==null) c.mute=false; return c; }
function persist(){ try{ window.save&&save(); }catch(e){} }
const PX = { busy:false, off:new Set(), hist:[], showOff:false, wheelRot:0, run:0 };
const done = () => (typeof PK!=='undefined' && PK.done) || (PX._done = PX._done || new Set());
function gS(){ return (typeof S!=='undefined' && S) || (PX._S = PX._S || {}); }

/* ---------- roster ---------- */
function roster(){
  let st=[]; try{ st=(window.Class&&Class.studentsForPicker())||[]; }catch(e){}
  if(st.length) return {list:st, cls:true};
  const S=gS(); return {list:String(S.names||'').split('\n').map(s=>s.trim()).filter(Boolean).map(n=>({id:'n:'+n,name:n})), cls:false};
}
function className(){ try{ const C=Class.data(); return ((C.classes||[]).find(c=>c.id===C.cur)||{}).name||''; }catch(e){ return ''; } }
function eligible(){ const c=cfg(); return roster().list.filter(s=>!PX.off.has(s.id) && (c.sex==='all' || s.g===c.sex)); }
function pool(){ const c=cfg(), el=eligible(); if(!(gS()).pkRm) return el; const left=el.filter(s=>!done().has(s.id)); return left; }
const av = (s,size) => { try{ return Class.avatar(s,size); }catch(e){ return `<span class="cl-av ini" style="width:${size}px;height:${size}px;font-size:${size*.38}px;background:#64748b">${esc((s.name||'?')[0])}</span>`; } };
const short = (n,max) => { n=String(n||''); return n.length>max ? n.slice(0,max-1)+'…' : n; };

/* ---------- sound ---------- */
let AC=null;
function tone(f, d, type, vol, when){ if(cfg().mute) return; try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); const t=AC.currentTime+(when||0), o=AC.createOscillator(), g=AC.createGain(); o.type=type||'triangle'; o.frequency.setValueAtTime(f,t); g.gain.setValueAtTime(vol||.12,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+d+.02); }catch(e){} }
const tick = (p) => tone(p||900+rnd(200), .05, 'square', .05);
const whoosh = () => { tone(300,.25,'sawtooth',.04); tone(500,.2,'sine',.05,.05); };
const pop = () => { tone(180,.12,'square',.12); tone(90,.18,'sine',.15,.02); };
const fanfare = () => [523,659,784,1047].forEach((f,i)=>tone(f, i===3?.5:.16, 'triangle', .13, i*.12));
const drum = () => { for(let i=0;i<10;i++) tone(140+rnd(30),.06,'square',.06,i*.07); };

/* ---------- UI ---------- */
function openPicker(){
  if(!document.getElementById('pxCss')) css();
  const c=cfg(), R=roster(), S=gS();
  if(typeof modal!=='function') return;
  modal(`<div class="px" id="pxRoot">
    <div class="px-top"><h3>🎲 ជ្រើសសិស្ស</h3><span class="px-cls">${R.cls?`👥 ${esc(className())} • ${R.list.length} នាក់`:'✍️ បញ្ជីឈ្មោះផ្ទាល់ខ្លួន'}</span>
      <span class="px-sp"></span>
      <button class="px-ic" title="សំឡេង" onclick="Picker.mute()">${c.mute?'🔇':'🔊'}</button>
      <button class="px-ic" title="អេក្រង់ពេញ (F)" onclick="Picker.full()">⛶</button></div>
    <div class="px-modes">${MODES.map((m,i)=>`<button class="px-m ${c.mode===m[0]?'on':''}" onclick="Picker.mode('${m[0]}')" title="${i+1}"><i>${m[1]}</i><b>${m[2]}</b></button>`).join('')}</div>
    <div class="px-opts">
      <div class="px-seg" title="ចំនួនសិស្ស">${[[1,'1 នាក់'],[2,'👫 គូ'],[3,'3 នាក់'],[4,'4 នាក់']].map(o=>`<button class="${c.n===o[0]?'on':''}" onclick="Picker.set('n',${o[0]})">${o[1]}</button>`).join('')}</div>
      ${R.cls?`<div class="px-seg">${[['all','ទាំងអស់'],['M','👦 ប្រុស'],['F','👧 ស្រី']].map(o=>`<button class="${c.sex===o[0]?'on':''}" onclick="Picker.set('sex','${o[0]}')">${o[1]}</button>`).join('')}</div>`:''}
      <label class="px-chk"><input type="checkbox" ${S.pkRm?'checked':''} onchange="Picker.norep(this.checked)"> 🔁 មិនជ្រើសម្នាក់ដដែល</label>
      ${R.list.length?`<button class="px-chip ${PX.showOff?'on':''}" onclick="Picker.offPanel()">🙋 អវត្តមាន${PX.off.size?` (${PX.off.size})`:''}</button>`:''}
    </div>
    <div class="px-off" id="pxOff" ${PX.showOff&&R.list.length?'':'hidden'}></div>
    ${R.list.length?'':`<div class="px-names"><p class="note">បញ្ចូលឈ្មោះសិស្ស (មួយបន្ទាត់មួយឈ្មោះ) ឬបង្កើតថ្នាក់ក្នុង 👥 ថ្នាក់រៀន ដើម្បីបង្ហាញរូបថត</p><textarea class="names" id="pkN" oninput="S.names=this.value;save();Picker.soft()">${esc(S.names||'')}</textarea></div>`}
    <div class="px-stage" id="pxStage"></div>
    <div class="px-go-row"><button class="px-go" id="pxGo" onclick="Picker.go()">🎲 ជ្រើស!<small>Space</small></button></div>
    <div class="px-win" id="pxWin"></div>
    <div class="px-foot" id="pxFoot"></div>
  </div>`);
  const m=$('#modal'); m.classList.add('xwide'); m.classList.add('px-modal');
  PX.busy=false; PX.run++; drawOff(); stage(); foot();
}
function soft(){ stage(); foot(); }
function foot(){
  const f=$('#pxFoot'); if(!f) return; const el=eligible(), S=gS(), d=el.filter(s=>done().has(s.id)).length, left=pool().length;
  f.innerHTML = `<span>🎯 អាចជ្រើសបាន <b>${S.pkRm?left:el.length}</b>${S.pkRm?` / ${el.length}`:''} នាក់</span>`
    + (S.pkRm&&d?`<span>✅ បានហៅរួច ${d} <a href="#" onclick="Picker.reset();return false">↺ ចាប់ផ្តើមជុំថ្មី</a></span>`:'')
    + (PX.hist.length?`<span class="px-hist">🕘 ${PX.hist.slice(-8).reverse().map(s=>esc(short(s.name,14))).join(' • ')}</span>`:'');
}
function drawOff(){
  const o=$('#pxOff'); if(!o) return; const L=roster().list;
  o.innerHTML = `<div class="px-off-h">ចុចលើសិស្សដែលអវត្តមាន ដើម្បីដកចេញពីការជ្រើស ${PX.off.size?`<a href="#" onclick="Picker.offAll(0);return false">✓ មកទាំងអស់</a>`:''}</div>`
    + L.map(s=>`<button class="px-o ${PX.off.has(s.id)?'x':''}" onclick="Picker.off('${esc(s.id)}')">${av(s,30)}<span>${esc(short(s.name,16))}</span></button>`).join('');
}

/* ---------- stage builders (idle state) ---------- */
function stage(){
  const st=$('#pxStage'); if(!st) return; const c=cfg(); st.className='px-stage pxm-'+c.mode; PX.run++;
  const P=pool();
  if(!eligible().length){ st.innerHTML=`<div class="px-empty"><div>🙈</div><p>${roster().list.length?'គ្មានសិស្សត្រូវនឹងជម្រើសនេះទេ':'សូមបញ្ចូលឈ្មោះសិស្សជាមុនសិន'}</p></div>`; return; }
  const list = P.length ? P : eligible();
  ({wheel:idleWheel, spot:idleSpot, slot:idleSlot, cards:idleCards, race:idleRace, balloon:idleBalloon})[c.mode](st, list);
}

/* 🎡 wheel */
function idleWheel(st, list){
  const size = Math.max(260, Math.min(st.clientWidth-30, (document.fullscreenElement?innerHeight-260:430)));
  st.innerHTML=`<div class="px-wh" style="width:${size}px;height:${size}px"><canvas id="pxWh" width="${size*2}" height="${size*2}" style="width:${size}px;height:${size}px"></canvas><div class="px-wh-pin"></div><button class="px-wh-hub" onclick="Picker.go()">GO</button></div>`;
  PX.wList=list; drawWheel(PX.wheelRot);
}
function drawWheel(rot){
  const cv=$('#pxWh'); if(!cv) return; const g=cv.getContext('2d'), W=cv.width, R=W/2-8, L=PX.wList, n=L.length, a=2*Math.PI/n;
  g.clearRect(0,0,W,W); g.save(); g.translate(W/2,W/2); g.rotate(rot);
  for(let i=0;i<n;i++){
    g.beginPath(); g.moveTo(0,0); g.arc(0,0,R,i*a,(i+1)*a); g.closePath();
    g.fillStyle=COLS[(n%COLS.length===1&&i===n-1)?2:i%COLS.length]; g.fill(); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=3; g.stroke();
    g.save(); g.rotate(i*a+a/2); g.textAlign='right'; g.textBaseline='middle'; g.fillStyle='#fff';
    const fs=Math.max(14, Math.min(34, R*a*.55, 520/Math.max(6,n)+14)); g.font=`700 ${fs}px ${KH}`; g.shadowColor='rgba(0,0,0,.35)'; g.shadowBlur=4;
    g.fillText(short(L[i].name, n>24?10:16), R-18, 0); g.restore();
  }
  g.restore();
  g.beginPath(); g.arc(W/2,W/2,R,0,2*Math.PI); g.lineWidth=10; g.strokeStyle='#fde68a'; g.stroke();
  for(let i=0;i<24;i++){ const t=i/24*2*Math.PI; g.beginPath(); g.arc(W/2+Math.cos(t)*(R+1),W/2+Math.sin(t)*(R+1),5,0,2*Math.PI); g.fillStyle=i%2?'#fff':'#f59e0b'; g.fill(); }
}
async function runWheel(st, list, w, run){
  if(!$('#pxWh') || PX.wList!==list){ idleWheel(st,list); }
  const n=list.length, a=2*Math.PI/n, i=list.indexOf(w);
  // pointer is at the top (-90°): want segment i centre there
  const target = -Math.PI/2 - (i*a + a/2) + (Math.random()-.5)*a*.6;
  const start=PX.wheelRot, base=start - (start%(2*Math.PI));
  let end = base + 2*Math.PI*(6+rnd(3)) + ((target%(2*Math.PI))+2*Math.PI)%(2*Math.PI); if(end<start+2*Math.PI*5) end+=2*Math.PI;
  const T=4200+rnd(900), t0=performance.now(); let lastSeg=-1;
  whoosh();
  await new Promise(res=>{ (function fr(now){ if(run!==PX.run) return res();
    const p=Math.min(1,(now-t0)/T), e=1-Math.pow(1-p,4); PX.wheelRot=start+(end-start)*e; drawWheel(PX.wheelRot);
    const seg=Math.floor((((-Math.PI/2-PX.wheelRot)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/a); if(seg!==lastSeg){ lastSeg=seg; tick(700+seg%5*60); const pin=$('.px-wh-pin'); if(pin){ pin.classList.remove('k'); void pin.offsetWidth; pin.classList.add('k'); } }
    if(p<1) requestAnimationFrame(fr); else res(); })(t0); });
  PX.wheelRot%=2*Math.PI;
}

/* 💡 spotlight grid */
function idleSpot(st, list){
  const n=list.length, sz = n<=8?92:n<=15?74:n<=24?62:n<=35?52:44;
  st.innerHTML=`<div class="px-grid" style="--sz:${sz}px">${list.map((s,i)=>`<div class="px-cell" data-i="${i}">${av(s,sz)}<span>${esc(short(s.name,14))}</span></div>`).join('')}</div>`;
  PX.sList=list;
}
async function runSpot(st, list, w, run){
  if(PX.sList!==list || !st.querySelector('.px-grid')) idleSpot(st,list);
  const cells=[...st.querySelectorAll('.px-cell')]; cells.forEach(c=>c.classList.remove('lit','win'));
  const wi=list.indexOf(w), steps=26+rnd(8); let prev=-1;
  for(let k=0;k<steps;k++){ if(run!==PX.run) return;
    let j = k===steps-1 ? wi : rnd(cells.length); if(cells.length>1) while(j===prev && k!==steps-1) j=rnd(cells.length);
    if(prev>=0) cells[prev].classList.remove('lit'); cells[j].classList.add('lit'); prev=j; tick(1000+rnd(300));
    await sleep(45 + Math.pow(k/steps,3)*380);
  }
  cells[wi].classList.add('win');
}

/* 🎰 slot reel */
function idleSlot(st, list){
  st.innerHTML=`<div class="px-slot"><div class="px-slot-lights">${'<i></i>'.repeat(14)}</div><div class="px-slot-win"><div class="px-reel" id="pxReel"><div class="px-ri">${av(list[0],96)}<b>${esc(short(list[0].name,22))}</b></div></div><div class="px-slot-line"></div></div><div class="px-slot-lights">${'<i></i>'.repeat(14)}</div></div>`;
}
async function runSlot(st, list, w, run){
  if(!$('#pxReel')) idleSlot(st,list);
  const reel=$('#pxReel'), H=reel.firstElementChild.offsetHeight||130, items=[];
  const N=Math.max(34, list.length*2); for(let i=0;i<N;i++) items.push(list[rnd(list.length)]); items.push(w);
  reel.style.transition='none'; reel.style.transform='translateY(0)';
  reel.innerHTML=items.map(s=>`<div class="px-ri">${av(s,96)}<b>${esc(short(s.name,22))}</b></div>`).join('');
  void reel.offsetWidth; st.querySelector('.px-slot').classList.add('spin');
  const T=3600+rnd(700); reel.style.transition=`transform ${T}ms cubic-bezier(.12,.62,.08,1)`; reel.style.transform=`translateY(-${(items.length-1)*H}px)`;
  const t0=performance.now(); let last=-1;
  await new Promise(res=>{ (function fr(now){ if(run!==PX.run) return res(); const y=-new DOMMatrix(getComputedStyle(reel).transform).m42, k=Math.floor(y/H+.5); if(k!==last){ last=k; tick(800+rnd(400)); } if(now-t0<T+50) requestAnimationFrame(fr); else res(); })(t0); });
  const sl=st.querySelector('.px-slot'); if(sl) sl.classList.remove('spin');
}

/* 🃏 cards */
function idleCards(st, list){
  const n=list.length, w = n<=6?120:n<=12?100:n<=24?80:n<=36?66:56;
  PX.cMap = shuf(list);
  st.innerHTML=`<p class="px-hint">👆 ឱ្យសិស្សចុចជ្រើសកាតមួយ ឬចុច «🎲 ជ្រើស!»</p><div class="px-cards" style="--w:${w}px">${PX.cMap.map((s,i)=>`<button class="px-card" data-i="${i}" onclick="Picker.card(${i})" style="--d:${i*25}ms"><div class="in"><div class="bk" style="--c:${COLS[i%COLS.length]}"><span>${i+1}</span></div><div class="fr">${av(s,Math.round(w*.55))}<b>${esc(short(s.name,12))}</b></div></div></button>`).join('')}</div>`;
}
async function runCards(st, list, w, run, forced){
  if(!st.querySelector('.px-cards')) idleCards(st,list);
  const cards=[...st.querySelectorAll('.px-card')];
  if(forced==null){ // shuffle dance, then flip the winner's card
    st.querySelector('.px-cards').classList.add('shuffle'); drum(); await sleep(900); if(run!==PX.run) return;
    st.querySelector('.px-cards').classList.remove('shuffle');
    let open=cards.filter(c=>!c.classList.contains('open')); if(!open.length){ idleCards(st,list); await sleep(500); return runCards(st,list,w,run); } const pickC=open[rnd(open.length)]||cards[0]; forced=+pickC.dataset.i;
    pickC.classList.add('lit'); await sleep(500);
  }
  // put the chosen student on that card (fair: winner was drawn at random)
  const c=cards[forced]; const sz=Math.round(parseInt(getComputedStyle(st.querySelector('.px-cards')).getPropertyValue('--w'))*.55)||50;
  c.querySelector('.fr').innerHTML=`${av(w,sz)}<b>${esc(short(w.name,12))}</b>`; c.classList.remove('lit'); c.classList.add('open','win'); whoosh(); await sleep(650);
}

/* 🚀 race */
function idleRace(st, list){
  const n=list.length, h = n<=6?58:n<=10?44:n<=16?34:n<=24?26:20;
  PX.rList=list;
  st.innerHTML=`<div class="px-race" style="--h:${h}px"><div class="px-fin"></div>${list.map((s,i)=>`<div class="px-lane" style="--c:${COLS[i%COLS.length]}"><span class="px-ln">${esc(short(s.name,14))}</span><div class="px-rk" data-i="${i}">${av(s,h-6)}<i>🚀</i></div></div>`).join('')}</div>`;
}
async function runRace(st, list, w, run){
  if(PX.rList!==list || !st.querySelector('.px-race')) idleRace(st,list);
  const rk=[...st.querySelectorAll('.px-rk')], wi=list.indexOf(w), n=list.length;
  const f=list.map((_,i)=> i===wi?1:.55+Math.random()*.4), ex=list.map(()=>.6+Math.random()*1.1), ph=list.map(()=>Math.random()*6);
  rk.forEach(r=>{ r.classList.remove('win'); r.style.left='0%'; });
  for(let k=3;k>0;k--){ if(run!==PX.run) return; showCount(st,k); tone(440,.15,'square',.08); await sleep(600); }
  showCount(st,'GO!'); tone(880,.3,'square',.1);
  const T=4200+rnd(800), t0=performance.now(); let lt=0;
  await new Promise(res=>{ (function fr(now){ if(run!==PX.run) return res(); const p=Math.min(1,(now-t0)/T);
    rk.forEach((r,i)=>{ const x=f[i]*Math.pow(p,ex[i]) + Math.sin(now/180+ph[i])*.015*(1-p); r.style.left=`calc((100% - var(--rw)) * ${Math.max(0,Math.min(1,x)).toFixed(4)})`; });
    if(now-lt>120){ lt=now; tick(300+rnd(100)); }
    if(p<1) requestAnimationFrame(fr); else res(); })(t0); });
  rk[wi].classList.add('win');
}
function showCount(st,k){ let c=st.querySelector('.px-count'); if(!c){ c=document.createElement('div'); c.className='px-count'; st.appendChild(c); } c.textContent=k; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); }

/* 🎈 balloons */
function idleBalloon(st, list){
  const n=list.length, k=Math.min(n, 14);
  st.innerHTML=`<p class="px-hint">🎈 ប៉េងប៉ោងមួយមានឈ្មោះអ្នកឈ្នះលាក់នៅខាងក្នុង…</p><div class="px-sky">${Array.from({length:k},(_,i)=>`<div class="px-bl" style="--c:${COLS[i%COLS.length]};--x:${(i+.5)/k*100}%;--dl:${-Math.random()*4}s;--du:${3+Math.random()*2}s"><div class="b"></div><div class="s"></div></div>`).join('')}</div>`;
}
async function runBalloon(st, list, w, run){
  if(st.querySelector('.px-bl.gone,.px-bl.big')){ idleBalloon(st,list); await sleep(450); }
  const bl=shuf([...st.querySelectorAll('.px-bl')]);
  const keep=bl.pop();
  for(const b of bl){ if(run!==PX.run) return; b.classList.add('pop'); pop(); await sleep(Math.max(110, 520-bl.length*25)); b.classList.add('gone'); }
  keep.classList.add('big'); drum(); await sleep(1100); if(run!==PX.run) return;
  keep.classList.add('pop'); pop(); await sleep(250);
}

/* ---------- reveal ---------- */
function reveal(st, w, idx, total){
  const o=document.createElement('div'); o.className='px-rev'; const S=gS();
  o.innerHTML=`<div class="px-rev-c"><div class="px-rays"></div>${total>1?`<em>${total===2&&cfg().n===2?(idx===0?'👫 គូទី ១':'👫 គូទី ២'):`#${idx+1}`}</em>`:''}${av(w,170)}<h2>${esc(w.name)}</h2>${w.latin?`<p>${esc(w.latin)}</p>`:''}<span class="px-cheer">${CHEERS[rnd(CHEERS.length)]}</span></div>`;
  o.onclick=()=>o.remove(); st.appendChild(o); fanfare(); burst(st);
  return o;
}
function burst(st){ const c=document.createElement('canvas'); c.className='px-conf'; st.appendChild(c); const r=st.getBoundingClientRect(); c.width=r.width; c.height=r.height; const g=c.getContext('2d');
  const ps=Array.from({length:120},()=>({x:r.width/2,y:r.height*.45,vx:(Math.random()-.5)*16,vy:-Math.random()*14-3,s:Math.random()*8+4,c:COLS[rnd(COLS.length)],a:Math.random()*6}));
  let f=0; (function fr(){ g.clearRect(0,0,c.width,c.height); ps.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=.42; p.vx*=.99; p.a+=.2; g.save(); g.translate(p.x,p.y); g.rotate(p.a); g.fillStyle=p.c; g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); g.restore(); }); if(++f<120) requestAnimationFrame(fr); else c.remove(); })(); }
function winChips(ws){
  const b=$('#pxWin'); if(!b) return; const c=cfg();
  b.innerHTML = ws.length ? `<div class="px-wl">${ws.map((s,i)=>`${c.n===2&&i===1?'<span class="px-amp">🤝</span>':''}<div class="px-wc" style="--d:${i*80}ms">${av(s,54)}<b>${esc(s.name)}</b></div>`).join('')}</div>` : '';
}

/* ---------- go ---------- */
async function go(forcedCard){
  if(PX.busy) return; const st=$('#pxStage'); if(!st) return; const c=cfg(), S=gS();
  if(!eligible().length) return window.toast&&toast(roster().list.length?'គ្មានសិស្សត្រូវនឹងជម្រើសនេះទេ':'សូមបញ្ចូលឈ្មោះសិស្សជាមុនសិន');
  if(S.pkRm && !pool().length){ eligible().forEach(s=>done().delete(s.id)); window.toast&&toast('↺ គ្រប់គ្នាត្រូវបានហៅហើយ — ចាប់ផ្តើមជុំថ្មី'); stage(); }
  PX.busy=true; const run=++PX.run; const btn=$('#pxGo'); if(btn) btn.disabled=true;
  st.querySelectorAll('.px-rev').forEach(x=>x.remove());
  const want = forcedCard!=null ? 1 : c.n; const winners=[]; winChips([]);
  for(let k=0;k<want;k++){
    let P=(S.pkRm?pool():eligible()).filter(s=>!winners.includes(s)); if(!P.length) break;
    const w=P[rnd(P.length)];
    const list = (c.mode==='wheel'||c.mode==='spot'||c.mode==='race') ? currentList(c.mode, P) : P;
    if(c.mode==='wheel'||c.mode==='race'||c.mode==='spot'){ if(!list.includes(w)) { /* list out of date */ } }
    const L = list.includes(w) ? list : P;
    await ({wheel:runWheel, spot:runSpot, slot:runSlot, cards:runCards, race:runRace, balloon:runBalloon})[c.mode](st, L, w, run, forcedCard);
    if(run!==PX.run){ PX.busy=false; return; }
    winners.push(w); done().add(w.id); PX.hist.push(w); winChips(winners);
    const o=reveal(st, w, k, want); await sleep(want>1&&k<want-1?2000:400);
    if(run!==PX.run){ PX.busy=false; return; }
    if(k<want-1){ o.remove(); if(c.mode!=='cards'){ stageKeep(); } }
  }
  PX.busy=false; if(btn) btn.disabled=false; foot();
  if(S.pkRm && c.mode!=='cards') { /* rebuild idle stage without winners next time */ PX.stale=true; }
}
// lists for modes that show everyone: rebuild when the pool changed
function currentList(mode, P){
  const cur = mode==='wheel'?PX.wList : mode==='spot'?PX.sList : PX.rList;
  if(!PX.stale && cur && cur.length===P.length && P.every(s=>cur.includes(s))) return cur;
  PX.stale=false; const st=$('#pxStage'); st.querySelectorAll('.px-rev').forEach(x=>x.remove());
  (mode==='wheel'?idleWheel:mode==='spot'?idleSpot:idleRace)(st, P);
  return mode==='wheel'?PX.wList : mode==='spot'?PX.sList : PX.rList;
}
function stageKeep(){ PX.stale=true; }

/* ---------- actions ---------- */
function setMode(m){ if(PX.busy) return; cfg().mode=m; persist(); document.querySelectorAll('.px-m').forEach(b=>b.classList.toggle('on', b.getAttribute('onclick').includes(`'${m}'`))); winChips([]); stage(); }
function set(k,v){ if(PX.busy) return; cfg()[k]=v; persist(); openPicker(); }
function card(i){ if(PX.busy) return; const st=$('#pxStage'), el=st&&st.querySelector(`.px-card[data-i="${i}"]`); if(!el||el.classList.contains('open')) return; go(i); }
window.Picker = {
  go:()=>go(), mode:setMode, set, card, soft,
  norep:v=>{ gS().pkRm=v; persist(); PX.stale=true; stage(); foot(); },
  reset:()=>{ done().clear(); PX.stale=true; stage(); foot(); },
  mute:()=>{ const c=cfg(); c.mute=!c.mute; persist(); const b=document.querySelector('.px-top .px-ic'); if(b) b.textContent=c.mute?'🔇':'🔊'; },
  full:()=>{ const r=$('#modal'); if(!r) return; if(document.fullscreenElement) document.exitFullscreen(); else if(r.requestFullscreen) r.requestFullscreen().catch(()=>{}); },
  offPanel:()=>{ PX.showOff=!PX.showOff; const o=$('#pxOff'); if(o) o.hidden=!PX.showOff; document.querySelectorAll('.px-opts .px-chip').forEach(b=>b.classList.toggle('on',PX.showOff)); },
  off:id=>{ if(PX.busy) return; PX.off.has(id)?PX.off.delete(id):PX.off.add(id); drawOff(); PX.stale=true; stage(); foot(); const b=document.querySelector('.px-opts .px-chip'); if(b) b.textContent='🙋 អវត្តមាន'+(PX.off.size?` (${PX.off.size})`:''); },
  offAll:()=>{ PX.off.clear(); drawOff(); PX.stale=true; stage(); foot(); const b=document.querySelector('.px-opts .px-chip'); if(b) b.textContent='🙋 អវត្តមាន'; },
};
window.openPicker = openPicker;
window.pick = () => go();

/* keyboard: Space/Enter pick • 1–6 modes • F fullscreen */
addEventListener('keydown', e=>{
  if(!document.getElementById('pxRoot') || !document.getElementById('ov') || !$('#ov').classList.contains('show')) return;
  const t=e.target; if(t && (t.tagName==='TEXTAREA' || t.tagName==='INPUT' && t.type!=='checkbox')) return;
  if(e.key===' '||e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); go(); }
  else if(/^[1-6]$/.test(e.key)){ setMode(MODES[+e.key-1][0]); }
  else if(e.key==='f'||e.key==='F'){ Picker.full(); }
}, true);
document.addEventListener('fullscreenchange', ()=>{ if(document.getElementById('pxRoot') && !PX.busy) stage(); });
// closing the modal stops any running animation and clears the picker class
const _close = window.closeModal;
if(typeof _close==='function') window.closeModal = function(){ PX.run++; PX.busy=false; const m=document.getElementById('modal'); if(m) m.classList.remove('px-modal'); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); return _close.apply(this, arguments); };

/* ---------- styles ---------- */
function css(){ const s=document.createElement('style'); s.id='pxCss'; s.textContent=`
.modal.px-modal{padding:18px 20px 16px}
.modal.px-modal:fullscreen{width:100vw;max-width:none;height:100vh;max-height:none;border-radius:0;padding:18px 28px;background:linear-gradient(160deg,#1e1b4b,#312e81 55%,#4c1d95)}
.modal.px-modal:fullscreen .px-top h3,.modal.px-modal:fullscreen .px-cls,.modal.px-modal:fullscreen .px-chk,.modal.px-modal:fullscreen .px-foot{color:#fff}
.modal.px-modal:fullscreen .px-stage{min-height:calc(100vh - 330px)}
.px{display:flex;flex-direction:column;gap:10px}
.px-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-right:34px}
.px-top h3{margin:0!important}
.px-cls{font-family:var(--kh);font-size:13px;color:var(--mute)}
.px-sp{flex:1}
.px-ic{width:36px;height:36px;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);font-size:17px;cursor:pointer}
.px-modes{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.px-m{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px 8px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--line);cursor:pointer;transition:transform .2s var(--spring),box-shadow .2s,background .2s}
.px-m i{font-style:normal;font-size:28px;line-height:1.1;transition:transform .35s var(--spring)}
.px-m b{font-family:var(--kh);font-size:13px;font-weight:600;color:var(--ink2)}
.px-m:hover{transform:translateY(-2px)}.px-m:hover i{transform:scale(1.18) rotate(-8deg)}
.px-m.on{background:linear-gradient(135deg,#6366f1,#a855f7);box-shadow:0 10px 22px -10px rgba(99,102,241,.8)}.px-m.on b{color:#fff}
.px-opts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.px-seg{display:inline-flex;background:#f1ede3;border-radius:12px;padding:3px}
.px-seg button{padding:6px 11px;border-radius:9px;font-family:var(--kh);font-size:13px;color:var(--ink2);cursor:pointer;background:none}
.px-seg button.on{background:#fff;color:var(--ink);font-weight:700;box-shadow:0 2px 6px -2px rgba(0,0,0,.25)}
.px-chk{font-family:var(--kh);font-size:13px;color:var(--ink2);display:inline-flex;gap:5px;align-items:center;cursor:pointer}
.px-chip{padding:6px 12px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);font-family:var(--kh);font-size:13px;cursor:pointer}
.px-chip.on{background:var(--rosebg);box-shadow:inset 0 0 0 1px #fda4af}
.px-off[hidden]{display:none}
.px-off{display:flex;flex-wrap:wrap;gap:6px;max-height:150px;overflow:auto;padding:10px;border-radius:14px;background:#faf7f0;box-shadow:inset 0 0 0 1px var(--line)}
.px-off-h{width:100%;font-family:var(--kh);font-size:12px;color:var(--mute)}.px-off-h a{margin-left:8px}
.px-o{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);font-family:var(--kh);font-size:12px;cursor:pointer}
.px-o.x{opacity:.45;text-decoration:line-through;filter:grayscale(1)}
.px-names textarea{width:100%;min-height:90px}
.px-stage{position:relative;min-height:440px;border-radius:22px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;
  background:radial-gradient(circle at 50% 0%,rgba(255,255,255,.14),transparent 55%),linear-gradient(160deg,#1e1b4b,#3730a3 60%,#6d28d9);color:#fff}
.px-stage::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) 1px,transparent 1.5px);background-size:46px 46px;opacity:.18;pointer-events:none}
.px-empty{text-align:center;font-family:var(--kh)}.px-empty div{font-size:70px}
.px-hint{position:relative;font-family:var(--kh);font-size:14px;margin:0 0 10px;opacity:.85}
.px-go-row{display:flex;justify-content:center}
.px-go{position:relative;display:inline-flex;align-items:center;gap:10px;padding:14px 38px;border-radius:999px;font-family:var(--kh);font-size:22px;font-weight:700;color:#1c1206;cursor:pointer;
  background:linear-gradient(135deg,#fde047,#f59e0b 55%,#fb923c);box-shadow:0 6px 0 #b45309,0 14px 28px -10px rgba(245,158,11,.9);transition:transform .12s,box-shadow .12s}
.px-go small{font-size:11px;font-weight:600;opacity:.6;font-family:var(--en)}
.px-go:hover{transform:translateY(-2px)}.px-go:active{transform:translateY(4px);box-shadow:0 2px 0 #b45309}
.px-go:disabled{filter:saturate(.4) brightness(.95);cursor:wait;transform:translateY(4px);box-shadow:0 2px 0 #b45309}
.px-go:not(:disabled){animation:pxPulse 2.2s infinite}
@keyframes pxPulse{0%,100%{box-shadow:0 6px 0 #b45309,0 0 0 0 rgba(245,158,11,.55)}50%{box-shadow:0 6px 0 #b45309,0 0 0 14px rgba(245,158,11,0)}}
.px-win:empty{display:none}
.px-wl{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;align-items:center}
.px-wc{display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border-radius:999px;background:linear-gradient(135deg,#fef3c7,#fde68a);box-shadow:0 6px 16px -8px rgba(180,83,9,.6);animation:pop .5s var(--spring) both;animation-delay:var(--d)}
.px-wc b{font-family:var(--kh);font-size:18px;color:#78350f}
.px-amp{font-size:26px}
.px-foot{display:flex;flex-wrap:wrap;gap:6px 16px;font-family:var(--kh);font-size:13px;color:var(--mute)}
.px-hist{flex-basis:100%;opacity:.85}
/* wheel */
.px-wh{position:relative;filter:drop-shadow(0 18px 30px rgba(0,0,0,.45))}
.px-wh canvas{display:block;border-radius:50%}
.px-wh-pin{position:absolute;left:50%;top:-14px;width:0;height:0;margin-left:-17px;border-left:17px solid transparent;border-right:17px solid transparent;border-top:40px solid #fff;filter:drop-shadow(0 4px 4px rgba(0,0,0,.4));transform-origin:50% 0}
.px-wh-pin.k{animation:pxPin .18s}
@keyframes pxPin{40%{transform:rotate(-14deg)}}
.px-wh-hub{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#fde68a 40%,#f59e0b);font:800 20px var(--en);color:#78350f;box-shadow:0 0 0 6px rgba(255,255,255,.9),0 8px 18px rgba(0,0,0,.35);cursor:pointer}
/* spotlight */
.px-grid{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:100%}
.px-cell{display:flex;flex-direction:column;align-items:center;gap:4px;width:calc(var(--sz) + 26px);padding:7px 2px;border-radius:16px;transition:transform .12s,background .12s;opacity:.72}
.px-cell span{font-family:var(--kh);font-size:12px;text-align:center;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.px-cell.lit{opacity:1;background:rgba(253,224,71,.28);transform:scale(1.12);box-shadow:0 0 0 3px #fde047,0 0 26px 6px rgba(253,224,71,.55)}
.px-cell.win{opacity:1;background:#fde047;color:#422006;transform:scale(1.22);animation:pxGlow 1s infinite alternate}
@keyframes pxGlow{to{box-shadow:0 0 0 4px #fff,0 0 40px 14px rgba(253,224,71,.8)}}
/* slot */
.px-slot{position:relative;width:min(520px,100%);padding:16px;border-radius:30px;background:linear-gradient(180deg,#dc2626,#991b1b);box-shadow:0 0 0 6px #fbbf24,0 20px 40px rgba(0,0,0,.45)}
.px-slot-lights{display:flex;justify-content:space-between;padding:0 6px}
.px-slot-lights i{width:10px;height:10px;border-radius:50%;background:#fde68a;box-shadow:0 0 8px #fde68a;margin:4px 0}
.px-slot.spin .px-slot-lights i{animation:pxBlink .3s infinite alternate}.px-slot.spin .px-slot-lights i:nth-child(2n){animation-delay:.15s}
@keyframes pxBlink{to{background:#fff;box-shadow:0 0 14px #fff;opacity:.4}}
.px-slot-win{position:relative;height:130px;overflow:hidden;border-radius:18px;background:#fff;box-shadow:inset 0 10px 18px -8px rgba(0,0,0,.5),inset 0 -10px 18px -8px rgba(0,0,0,.5)}
.px-reel{will-change:transform}
.px-ri{height:130px;display:flex;align-items:center;justify-content:center;gap:16px;color:#1e1b4b}
.px-ri b{font-family:var(--kh);font-size:30px}
.px-slot.spin .px-reel{filter:blur(1.2px)}
.px-slot-line{position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(220,38,38,.35)}
/* cards */
.px-cards{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;perspective:900px}
.px-card{width:var(--w);height:calc(var(--w)*1.35);background:none;padding:0;cursor:pointer;animation:pxDeal .45s var(--spring) both;animation-delay:var(--d)}
@keyframes pxDeal{from{opacity:0;transform:translateY(-40px) rotate(-12deg) scale(.6)}}
.px-card .in{position:relative;width:100%;height:100%;transition:transform .6s var(--spring);transform-style:preserve-3d}
.px-card .bk,.px-card .fr{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.px-card .bk{background:repeating-linear-gradient(45deg,var(--c),var(--c) 8px,rgba(255,255,255,.18) 8px,rgba(255,255,255,.18) 16px);box-shadow:0 0 0 3px #fff,0 8px 16px -6px rgba(0,0,0,.5)}
.px-card .bk span{width:56%;aspect-ratio:1;border-radius:50%;background:#fff;color:var(--c);display:grid;place-items:center;font:800 calc(var(--w)*.24) var(--en)}
.px-card .fr{transform:rotateY(180deg);background:#fffbeb;color:#422006;box-shadow:0 0 0 3px #fde047,0 8px 18px -6px rgba(0,0,0,.5);padding:4px}
.px-card .fr b{font-family:var(--kh);font-size:calc(var(--w)*.14);line-height:1.15;text-align:center}
.px-card:hover:not(.open) .in{transform:translateY(-6px) rotate(-3deg)}
.px-card.lit .in{transform:translateY(-12px) scale(1.12);filter:drop-shadow(0 0 16px #fde047)}
.px-card.open .in{transform:rotateY(180deg)}
.px-card.open:not(.win){opacity:.5}
.px-card.win .in{transform:rotateY(180deg) scale(1.15)}
.px-cards.shuffle .px-card{animation:pxShuf .3s ease-in-out 3 alternate}.px-cards.shuffle .px-card:nth-child(odd){animation-direction:alternate-reverse}
@keyframes pxShuf{to{transform:translate(8px,-6px) rotate(6deg)}}
/* race */
.px-race{--rw:calc(var(--h)*1.75 + 8px);position:relative;width:100%;display:flex;flex-direction:column;gap:3px;max-height:420px;overflow:auto;padding:4px 0}
.px-fin{position:absolute;right:4px;top:0;bottom:0;width:6px;background:repeating-linear-gradient(0deg,#fff 0 8px,#111 8px 16px);z-index:1}
.px-lane{position:relative;height:var(--h);border-radius:999px;background:linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.14));box-shadow:inset 3px 0 0 var(--c)}
.px-ln{position:absolute;right:18px;top:50%;transform:translateY(-50%);font-family:var(--kh);font-size:max(11px,calc(var(--h)*.38));opacity:.45;white-space:nowrap}
.px-rk{position:absolute;top:3px;left:0;display:flex;align-items:center;gap:2px;transition:none;z-index:2}
.px-rk i{font-style:normal;font-size:calc(var(--h)*.7);transform:rotate(45deg);filter:drop-shadow(-6px 0 4px rgba(251,146,60,.8))}
.px-rk .cl-av{box-shadow:0 0 0 2px var(--c,#fff)}
.px-rk.win{filter:drop-shadow(0 0 12px #fde047)}.px-rk.win .cl-av{box-shadow:0 0 0 3px #fde047}
.px-count{position:absolute;inset:0;display:grid;place-items:center;font:900 120px var(--en);color:#fde047;text-shadow:0 6px 0 #b45309,0 0 40px rgba(0,0,0,.4);pointer-events:none;opacity:0;z-index:5}
.px-count.go{animation:pxCnt .6s ease-out}
@keyframes pxCnt{0%{opacity:0;transform:scale(2.2)}30%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.7)}}
/* balloons */
.px-sky{position:relative;width:100%;height:380px}
.px-bl{position:absolute;left:var(--x);bottom:12%;transform:translateX(-50%);animation:pxFloat var(--du) ease-in-out infinite alternate;animation-delay:var(--dl);transition:opacity .3s}
.px-bl .b{width:58px;height:72px;border-radius:50% 50% 48% 48%/58% 58% 42% 42%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75),transparent 22%),var(--c);box-shadow:inset -8px -10px 0 rgba(0,0,0,.12)}
.px-bl .b::after{content:"";position:absolute;left:50%;top:70px;margin-left:-5px;border:5px solid transparent;border-bottom:7px solid var(--c)}
.px-bl .s{width:2px;height:70px;margin:0 auto;background:rgba(255,255,255,.5)}
@keyframes pxFloat{from{transform:translate(-50%,0) rotate(-4deg)}to{transform:translate(-50%,-60px) rotate(5deg)}}
.px-bl.pop .b{animation:pxPop .25s forwards}.px-bl.gone{opacity:0}
@keyframes pxPop{to{transform:scale(1.6);opacity:0}}
.px-bl.big{left:50%!important;bottom:22%;z-index:3;transition:left .8s var(--spring),bottom .8s}
.px-bl.big .b{transform:scale(2.1);animation:pxWob .18s infinite alternate}
@keyframes pxWob{to{transform:scale(2.2) rotate(4deg)}}
/* reveal */
.px-rev{position:absolute;inset:0;display:grid;place-items:center;background:rgba(15,10,40,.55);backdrop-filter:blur(3px);z-index:10;animation:pxFade .3s;cursor:pointer}
@keyframes pxFade{from{opacity:0}}
.px-rev-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 40px;border-radius:28px;background:linear-gradient(160deg,#fffbeb,#fde68a);color:#422006;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);animation:pop .6s var(--spring)}
.px-rev-c .cl-av{box-shadow:0 0 0 6px #fff,0 0 0 10px #f59e0b,0 16px 30px -10px rgba(0,0,0,.5);position:relative}
.px-rev-c h2{margin:6px 0 0;font-family:var(--kh);font-size:clamp(28px,5vw,46px);line-height:1.25;text-align:center}
.px-rev-c p{margin:0;font-family:var(--en);font-size:18px;letter-spacing:.06em;opacity:.7}
.px-rev-c em{font-style:normal;font-family:var(--kh);font-weight:700;background:#7c3aed;color:#fff;padding:3px 14px;border-radius:999px}
.px-cheer{font-family:var(--kh);font-size:18px;font-weight:700;color:#b45309}
.px-rays{position:absolute;left:50%;top:110px;width:520px;height:520px;margin:-260px 0 0 -260px;background:repeating-conic-gradient(rgba(253,224,71,.55) 0 10deg,transparent 10deg 20deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:pxSpin 9s linear infinite;pointer-events:none;z-index:-1}
@keyframes pxSpin{to{transform:rotate(360deg)}}
.px-conf{position:absolute;inset:0;pointer-events:none;z-index:11}
@media(max-width:640px){
  .px-modes{grid-template-columns:repeat(3,1fr)}
  .px-stage{min-height:360px;padding:10px}
  .px-go{font-size:19px;padding:12px 30px}
  .px-ri b{font-size:22px}
  .px-sky{height:300px}
}
@media(prefers-reduced-motion:reduce){.px-go:not(:disabled){animation:none}.px-rays{animation:none}}
`; document.head.appendChild(s); }
})();
