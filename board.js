// =====================================================================
//  board.js — 🖊 ក្ដារខៀន (Whiteboard) សម្រាប់គ្រូ និងសិស្ស
//  • ✏️ ប៊ិច • 🖍 ហាយឡាយ • 🔤 វាយអក្សរ • 🧽 ជ័រលុប • ↶ ↷ • 🗑 • ⬇ PNG
//  • Font អង់គ្លេស "Andika" (SIL) — រាងអក្សរសម្រាប់អ្នកចាប់ផ្ដើមរៀន៖ a g ជាអក្សរដៃ, I l 1 មិនច្រលំគ្នា
//  • ផ្ទៃ៖ ស • ក្ដារខៀន • បន្ទាត់សរសេរ ៤ (អក្សរចូលបន្ទាត់ដោយស្វ័យប្រវត្តិ) • ក្រឡា
//  • ◌ អក្សរចំណុចសម្រាប់សិស្សគូសតាម • ច្រើនទំព័រ • Remote/PageDown ប្ដូរទំព័រ
//  • ផ្លូវកាត់៖ P ប៊ិច  H ហាយឡាយ  T អក្សរ  E ជ័រលុប  Ctrl+Z / Ctrl+Y  Esc បិទ  (D បើកពេលបញ្ចាំងស្លាយ)
// =====================================================================
(function(){
const FONT = '"Andika","Kantumruy Pro","Noto Sans Khmer","Khmer UI",sans-serif';
const BGS = [['white','⬜','ក្ដារស'],['black','🟩','ក្ដារខៀន'],['lines','📝','បន្ទាត់សរសេរ'],['grid','▦','ក្រឡា']];
const COLS = {light:['#111827','#dc2626','#2563eb','#16a34a','#ea580c','#7c3aed'], dark:['#ffffff','#fde047','#f9a8d4','#7dd3fc','#86efac','#fdba74']};
const SIZES = [[40,'S'],[64,'M'],[96,'L'],[140,'XL']];
const WIDTHS = [3,6,12];
const TOOLS = [['pen','✏️','ប៊ិច (P)'],['hl','🖍','ហាយឡាយ (H)'],['text','🔤','វាយអក្សរ (T)'],['eraser','🧽','ជ័រលុប (E)']];
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dark = bg => bg==='black';

// pages stay in memory while the website is open (close ✕ → open again = same board)
const pages = [newPage('white')];
let pi = 0;
const st = {tool:'pen', color:'#111827', wi:1, size:64, trace:false, bold:false};
let el=null, area, cBg, cInk, cLive, xBg, xInk, xLive, ro=null, dpr=1, Wd=0, Ht=0;
let draw=null, drag=null, ed=null;
const scratch = document.createElement('canvas').getContext('2d');

function newPage(bg){ return {bg:bg||'white', ops:[], redo:[], line:96}; }
const pg = () => pages[pi];
// ink follows the board: black ↔ white, red ↔ yellow … so writing stays visible when the background changes
function col(c){ const d=dark(pg().bg), from=COLS[d?'light':'dark'], i=from.indexOf(c); return i<0 ? c : COLS[d?'dark':'light'][i]; }

/* ---------- font metrics (so text sits exactly on the 4 writing lines) ---------- */
const MC = {};
function met(size, bold){
  const k=size+'|'+(bold?1:0); if(MC[k]) return MC[k];
  scratch.font = fontOf(size,bold);
  const H=scratch.measureText('H'), x=scratch.measureText('x'), g=scratch.measureText('gjpqy');
  const m = {asc:H.actualBoundingBoxAscent||size*.7, xh:x.actualBoundingBoxAscent||size*.5, de:g.actualBoundingBoxDescent||size*.25,
             fA:H.fontBoundingBoxAscent||size*.95, fD:H.fontBoundingBoxDescent||size*.3};
  if(document.fonts && document.fonts.check(fontOf(size,bold))) MC[k]=m;
  return m;
}
const fontOf = (s,b) => `${b?700:400} ${s}px ${FONT}`;
function rows(L){ const m=met(L), gap=Math.round(L*.55), P=Math.round(m.asc+m.de+gap); return {m, gap, P, b0:Math.round(gap/2+m.asc)}; }
const snapY = (y, L) => { const r=rows(L); return r.b0 + Math.max(0, Math.floor(y/r.P))*r.P; };
const snapB = (y, L) => { const r=rows(L); return r.b0 + Math.max(0, Math.round((y-r.b0)/r.P))*r.P; };
const lineH = (o) => pg().bg==='lines' && o.s===pg().line ? rows(o.s).P : Math.round(o.s*1.3);

/* ---------- shell ---------- */
function open(){
  if(el) return;
  el=document.createElement('div'); el.id='wb'; document.body.appendChild(el);
  document.body.classList.add('wb-open');
  el.innerHTML = `
  <div class="wb-top">
    <b class="wb-ttl">🖊 ក្ដារខៀន</b>
    <div class="wb-pages"><button onclick="Board.page(-1)" title="ទំព័រមុន (PageUp)">◀</button><span id="wbPg"></span><button onclick="Board.page(1)" title="ទំព័របន្ទាប់ (PageDown)">▶</button><button onclick="Board.addPage()" title="បន្ថែមទំព័រ">➕</button></div>
    <div class="wb-sp"></div>
    <div class="wb-bgs">${BGS.map(b=>`<button data-bg="${b[0]}" onclick="Board.bg('${b[0]}')" title="${b[2]}">${b[1]}<span>${b[2]}</span></button>`).join('')}</div>
    <button class="wb-ic" onclick="Board.png()" title="រក្សាទុកជារូបភាព PNG">⬇<span>PNG</span></button>
    <button class="wb-ic" onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})" title="ពេញអេក្រង់">⛶</button>
    <button class="wb-ic wb-x" onclick="Board.close()" title="បិទ (Esc)">✕</button>
  </div>
  <div class="wb-area" id="wbArea"><canvas id="wbBg"></canvas><canvas id="wbInk"></canvas><canvas id="wbLive"></canvas></div>
  <div class="wb-bar" id="wbBar"></div>`;
  area=el.querySelector('#wbArea'); cBg=el.querySelector('#wbBg'); cInk=el.querySelector('#wbInk'); cLive=el.querySelector('#wbLive');
  xBg=cBg.getContext('2d'); xInk=cInk.getContext('2d'); xLive=cLive.getContext('2d');
  cLive.addEventListener('pointerdown', down); cLive.addEventListener('pointermove', move);
  cLive.addEventListener('pointerup', up); cLive.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e=>e.stopPropagation());
  const keepFocus = e=>{ if(ed && !e.target.closest('.wb-pick')) e.preventDefault(); };   // toolbar clicks don't steal focus from the text box
  el.querySelector('#wbBar').addEventListener('pointerdown', keepFocus); el.querySelector('#wbBar').addEventListener('mousedown', keepFocus);   // typing in the board never reaches slides / games shortcuts
  ro = new ResizeObserver(size); ro.observe(area);
  bar(); size();
  const f = document.fonts ? Promise.all(['400','700'].map(w=>document.fonts.load(`${w} 64px Andika`,'Aa'))) : Promise.resolve();
  f.catch(()=>{}).then(()=>{ for(const k in MC) delete MC[k]; renderBg(); render(); });
}
function close(){ commitEdit(); if(!el) return; ro&&ro.disconnect(); el.remove(); el=null; draw=drag=null; document.body.classList.remove('wb-open'); }
const isOpen = () => !!el;

function size(){
  if(!el) return; const r=area.getBoundingClientRect(); dpr=window.devicePixelRatio||1;
  Wd=Math.max(1,Math.round(r.width)); Ht=Math.max(1,Math.round(r.height));
  [cBg,cInk,cLive].forEach(c=>{ c.width=Wd*dpr; c.height=Ht*dpr; c.style.width=Wd+'px'; c.style.height=Ht+'px'; c.getContext('2d').setTransform(dpr,0,0,dpr,0,0); });
  renderBg(); render();
}

/* ---------- toolbar ---------- */
function bar(){
  if(!el) return; const p=pg(), cols=COLS[dark(p.bg)?'dark':'light'];
  el.className = 't-'+st.tool+' bg-'+p.bg;
  el.querySelector('#wbPg').textContent = `ទំព័រ ${pi+1} / ${pages.length}`;
  el.querySelectorAll('.wb-bgs button').forEach(b=>b.classList.toggle('on', b.dataset.bg===p.bg));
  el.querySelector('#wbBar').innerHTML = `
    <div class="wb-g">${TOOLS.map(t=>`<button class="wb-b${st.tool===t[0]?' on':''}" onclick="Board.tool('${t[0]}')" title="${t[2]}">${t[1]}<span>${t[2].replace(/ \(.\)/,'')}</span></button>`).join('')}</div>
    <div class="wb-g wb-cols">${cols.map(c=>`<button class="wb-c${st.color===c?' on':''}" style="--c:${c}" onclick="Board.color('${c}')" title="${c}"></button>`).join('')}
      <label class="wb-c wb-pick${cols.includes(st.color)?'':' on'}" title="ពណ៌ផ្សេងទៀត" style="--c:${st.color}"><input type="color" value="${st.color}" oninput="Board.color(this.value,1)"></label></div>
    <div class="wb-g wb-ws">${WIDTHS.map((w,i)=>`<button class="wb-w${st.wi===i?' on':''}" onclick="Board.width(${i})" title="កម្រាស់"><i style="width:${w+3}px;height:${w+3}px"></i></button>`).join('')}</div>
    <div class="wb-g wb-txt">${SIZES.map(s=>`<button class="wb-s${st.size===s[0]?' on':''}" onclick="Board.tsize(${s[0]})" title="ទំហំអក្សរ ${s[0]}px">${s[1]}</button>`).join('')}
      <button class="wb-s wb-bold${st.bold?' on':''}" onclick="Board.bold()" title="អក្សរដិត">B</button>
      <button class="wb-s wb-trace${st.trace?' on':''}" onclick="Board.trace()" title="អក្សរចំណុច សម្រាប់សិស្សគូសតាម">◌Aa</button></div>
    <div class="wb-g"><button class="wb-b" onclick="Board.undo()" title="ថយក្រោយ (Ctrl+Z)" ${p.ops.length?'':'disabled'}>↶</button><button class="wb-b" onclick="Board.redo()" title="ធ្វើវិញ (Ctrl+Y)" ${p.redo.length?'':'disabled'}>↷</button><button class="wb-b" onclick="Board.clear()" title="លុបទាំងអស់ (ថយក្រោយវិញបាន)">🗑</button></div>`;
}
function setTool(t){ commitEdit(); st.tool=t; bar(); }
function setColor(c, fromPicker){ st.color=c; if(ed){ ed.ta.style.color=c; ed.o.c=c; } if(fromPicker){ const l=el&&el.querySelector('.wb-pick'); l&&l.style.setProperty('--c',c); el.querySelectorAll('.wb-c').forEach(b=>b.classList.toggle('on', b.classList.contains('wb-pick'))); } else bar(); }
function setWidth(i){ st.wi=i; if(st.tool==='text') st.tool='pen'; bar(); }
function setSize(s){ st.size=s; const p=pg(); if(p.bg==='lines'){ p.line=s; renderBg(); }
  if(ed){ ed.o.s=s; if(p.bg==='lines') ed.o.y=snapB(ed.o.y,s); place(); } if(st.tool!=='text') st.tool='text'; bar(); }
function setBold(){ st.bold=!st.bold; if(ed){ ed.o.b=st.bold; place(); } if(st.tool!=='text') st.tool='text'; bar(); }
function setTrace(){ st.trace=!st.trace; if(ed) ed.o.tr=st.trace; if(st.tool!=='text') st.tool='text'; bar(); }
function setBg(b){
  commitEdit(); const p=pg(), was=dark(p.bg); p.bg=b; if(b==='lines') p.line=st.size;
  if(was!==dark(b)){ const from=COLS[was?'dark':'light'], to=COLS[dark(b)?'dark':'light'], i=from.indexOf(st.color); st.color=to[Math.max(0,i)]; }
  renderBg(); render(); bar();
}

/* ---------- pages ---------- */
function page(d){ commitEdit(); const n=pi+d; if(n<0||n>=pages.length) return; pi=n; afterPage(); }
function addPage(){ commitEdit(); pages.splice(pi+1,0,newPage(pg().bg)); pages[pi+1].line=pg().line; pi++; afterPage(); }
function afterPage(){ const p=pg(); if(dark(p.bg)!==COLS.dark.includes(st.color)) st.color=COLS[dark(p.bg)?'dark':'light'][0]; renderBg(); render(); bar(); }

/* ---------- background ---------- */
function renderBg(){
  if(!el) return; const p=pg(), x=xBg; x.clearRect(0,0,Wd,Ht);
  if(p.bg==='black'){ const g=x.createRadialGradient(Wd*.4,Ht*.3,50,Wd*.5,Ht*.5,Math.max(Wd,Ht)); g.addColorStop(0,'#2c5446'); g.addColorStop(1,'#1b3a30'); x.fillStyle=g; x.fillRect(0,0,Wd,Ht); return; }
  x.fillStyle='#ffffff'; x.fillRect(0,0,Wd,Ht);
  if(p.bg==='grid'){ x.strokeStyle='#e2e8f0'; x.lineWidth=1; x.beginPath(); for(let i=40;i<Wd;i+=40){ x.moveTo(i+.5,0); x.lineTo(i+.5,Ht); } for(let j=40;j<Ht;j+=40){ x.moveTo(0,j+.5); x.lineTo(Wd,j+.5); } x.stroke(); }
  if(p.bg==='lines'){ const r=rows(p.line), m=r.m;
    for(let b=r.b0; b-m.asc<Ht; b+=r.P){
      const ln=(y,c,w,dash)=>{ x.beginPath(); x.setLineDash(dash||[]); x.strokeStyle=c; x.lineWidth=w; x.moveTo(0,Math.round(y)+.5); x.lineTo(Wd,Math.round(y)+.5); x.stroke(); };
      ln(b-m.asc,'#93c5fd',1.5); ln(b-m.xh,'#93c5fd',1.5,[10,8]); ln(b,'#ef4444',2); ln(b+m.de,'#93c5fd',1.5);
    }
    x.setLineDash([]);
  }
}

/* ---------- ink ---------- */
function path(x,p){
  if(p.length<3){ x.beginPath(); x.moveTo(p[0][0],p[0][1]); const l=p[p.length-1]; x.lineTo(l[0]+.01,l[1]+.01); x.stroke(); return; }
  x.beginPath(); x.moveTo(p[0][0],p[0][1]);
  for(let i=1;i<p.length-1;i++){ const mx=(p[i][0]+p[i+1][0])/2, my=(p[i][1]+p[i+1][1])/2; x.quadraticCurveTo(p[i][0],p[i][1],mx,my); }
  const l=p[p.length-1]; x.lineTo(l[0],l[1]); x.stroke();
}
function drawStroke(x,o){
  x.save(); x.lineCap=x.lineJoin='round'; x.lineWidth=o.w; x.strokeStyle=col(o.c);
  if(o.k==='eraser'){ x.globalCompositeOperation='destination-out'; x.strokeStyle='#000'; }
  if(o.k==='hl'){ x.globalAlpha=.38; x.lineCap='square'; }
  path(x,o.p); x.restore();
}
function drawText(x,o){
  const L=o.txt.split('\n'), lh=lineH(o), dx=o._dx||0, dy=o._dy||0;
  x.save(); x.font=fontOf(o.s,o.b); x.textBaseline='alphabetic'; x.fillStyle=x.strokeStyle=col(o.c);
  let w=0;
  L.forEach((t,i)=>{ const X=o.x+dx, Y=o.y+dy+i*lh; w=Math.max(w,x.measureText(t).width);
    if(o.tr){ x.globalAlpha=.13; x.fillText(t,X,Y); x.globalAlpha=1; x.setLineDash([Math.max(2,o.s*.05),Math.max(3,o.s*.07)]); x.lineCap='round'; x.lineWidth=Math.max(1.5,o.s*.028); x.strokeText(t,X,Y); x.setLineDash([]); }
    else x.fillText(t,X,Y); });
  x.restore();
  const m=met(o.s,o.b); o._bb=[o.x-6, o.y-m.asc-8, o.x+w+6, o.y+(L.length-1)*lh+m.de+8];
}
function render(){
  if(!el) return; xInk.clearRect(0,0,Wd,Ht);
  for(const o of pg().ops){ if(o.t==='clear') xInk.clearRect(0,0,Wd,Ht); else if(o.t==='s') drawStroke(xInk,o); else if(o.t==='x' && !(ed && (ed.o===o || ed.old===o))) drawText(xInk,o); }
}
function push(o){ const p=pg(); p.ops.push(o); p.redo=[]; render(); bar(); }
function undo(){ commitEdit(); const p=pg(), o=p.ops.pop(); if(!o) return; if(o.rep) p.ops.splice(o.at,0,o.rep); p.redo.push(o); render(); bar(); }
function redo(){ commitEdit(); const p=pg(), o=p.redo.pop(); if(!o) return; if(o.rep) p.ops.splice(o.at,1); p.ops.push(o); render(); bar(); }
function clear(){ commitEdit(); const p=pg(); if(!p.ops.length || p.ops[p.ops.length-1].t==='clear') return; push({t:'clear'}); typeof toast==='function'&&toast('🗑 បានលុប — ចុច ↶ ដើម្បីយកមកវិញ'); }

/* ---------- pointer ---------- */
const pos = e => { const r=cLive.getBoundingClientRect(); return [Math.round((e.clientX-r.left)*10)/10, Math.round((e.clientY-r.top)*10)/10]; };
function hitText(x,y){ const ops=pg().ops; for(let i=ops.length-1;i>=0;i--){ const o=ops[i]; if(o.t==='clear') return null; if(o.t==='x'&&o._bb&&x>=o._bb[0]&&x<=o._bb[2]&&y>=o._bb[1]&&y<=o._bb[3]) return o; } return null; }
function down(e){
  if(draw||drag) return; e.preventDefault(); const [x,y]=pos(e);
  if(st.tool==='text'){
    const was=!!ed; commitEdit(); const h=hitText(x,y);
    if(h){ drag={id:e.pointerId, o:h, sx:x, sy:y, moved:false}; cLive.setPointerCapture(e.pointerId); return; }
    if(!was) startEdit(null,x,y); return;
  }
  commitEdit();
  const w = st.tool==='eraser' ? WIDTHS[st.wi]*5+10 : st.tool==='hl' ? WIDTHS[st.wi]*3+12 : WIDTHS[st.wi];
  draw={id:e.pointerId, o:{t:'s', k:st.tool, c:st.color, w, p:[[x,y]]}}; cLive.setPointerCapture(e.pointerId); live();
}
function move(e){
  if(drag && e.pointerId===drag.id){ const [x,y]=pos(e), dx=x-drag.sx, dy=y-drag.sy; if(!drag.moved && Math.hypot(dx,dy)<6) return; drag.moved=true; drag.o._dx=dx; drag.o._dy=dy; render(); return; }
  if(!draw || e.pointerId!==draw.id) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  (evs.length?evs:[e]).forEach(ev=>{ const q=pos(ev), l=draw.o.p[draw.o.p.length-1]; if(Math.hypot(q[0]-l[0],q[1]-l[1])>=1) draw.o.p.push(q); });
  live();
}
function live(){
  const o=draw.o;
  if(o.k==='eraser'){ render(); drawStroke(xInk,o); return; }   // erase straight onto the ink so you see it disappear
  xLive.clearRect(0,0,Wd,Ht); drawStroke(xLive,o);
}
function up(e){
  if(drag && e.pointerId===drag.id){ const d=drag; drag=null; const o=d.o, p=pg();
    if(!d.moved){ delete o._dx; delete o._dy; startEdit(o); return; }
    let ny=o.y+(o._dy||0); if(p.bg==='lines' && o.s===p.line) ny=snapB(ny,o.s);
    const n={t:'x', x:Math.round(o.x+(o._dx||0)), y:Math.round(ny), s:o.s, c:o.c, b:o.b, tr:o.tr, txt:o.txt};
    delete o._dx; delete o._dy; const at=p.ops.indexOf(o); p.ops.splice(at,1); n.rep=o; n.at=at; push(n); return; }
  if(!draw || e.pointerId!==draw.id) return; const o=draw.o; draw=null; xLive.clearRect(0,0,Wd,Ht); push(o);
}

/* ---------- typing ---------- */
function startEdit(old, x, y){
  const p=pg(); let o;
  if(old){ o={t:'x', x:old.x, y:old.y, s:old.s, c:old.c, b:old.b, tr:old.tr, txt:old.txt}; st.color=old.c; st.size=old.s; st.bold=!!old.b; st.trace=!!old.tr; }
  else { const s = p.bg==='lines' ? p.line : st.size, m=met(s,st.bold);
    o={t:'x', x:Math.round(x), y:Math.round(p.bg==='lines' ? snapY(y,s) : y+m.asc*.5), s, c:st.color, b:st.bold, tr:st.trace, txt:''}; }
  const ta=document.createElement('textarea'); ta.className='wb-ta'; ta.spellcheck=false; ta.setAttribute('autocapitalize','off'); ta.setAttribute('autocomplete','off');
  ta.value=o.txt; area.appendChild(ta);
  ed={o, old, ta}; place(); bar(); render();
  ta.addEventListener('input', ()=>{ o.txt=ta.value; place(); });
  ta.addEventListener('keydown', e=>{ if(e.key==='Escape' || (e.key==='Enter'&&(e.ctrlKey||e.metaKey))){ e.preventDefault(); commitEdit(); } });
  ta.addEventListener('blur', ()=>setTimeout(()=>{ if(ed&&ed.ta===ta&&document.activeElement!==ta) commitEdit(); },150));
  const fo=()=>{ ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length); }; fo(); setTimeout(fo,0);
}
function place(){
  if(!ed) return; const o=ed.o, ta=ed.ta, m=met(o.s,o.b), lh=lineH(o), L=(o.txt||' ').split('\n');
  scratch.font=fontOf(o.s,o.b); const w=Math.max(o.s*.6, ...L.map(t=>scratch.measureText(t).width));
  const off=(lh-(m.fA+m.fD))/2+m.fA;   // where the browser puts the baseline inside one line box
  Object.assign(ta.style,{font:fontOf(o.s,o.b), lineHeight:lh+'px', color:o.c, left:(o.x-4)+'px', top:(o.y-off-4)+'px', width:(w+o.s*.7+8)+'px', height:(L.length*lh+8)+'px'});
}
function commitEdit(){
  if(!ed) return; const {o,old,ta}=ed; ed=null; ta.remove(); const p=pg();
  o.txt=o.txt.replace(/\s+$/,'');
  if(old){ const at=p.ops.indexOf(old);
    if(at<0 || o.txt===old.txt && o.c===old.c && o.s===old.s && !!o.b===!!old.b && !!o.tr===!!old.tr){ render(); bar(); return; }
    p.ops.splice(at,1); if(o.txt){ o.rep=old; o.at=at; push(o); } else { const del={t:'x',x:0,y:-9999,s:1,c:'#000',txt:'',rep:old,at}; push(del); } return; }
  if(o.txt) push(o); else { render(); bar(); }
}

/* ---------- save ---------- */
function png(){
  commitEdit(); const c=document.createElement('canvas'); c.width=Wd*dpr; c.height=Ht*dpr; const x=c.getContext('2d');
  x.drawImage(cBg,0,0); x.drawImage(cInk,0,0);
  const a=document.createElement('a'); const d=new Date(), z=n=>String(n).padStart(2,'0');
  a.download=`whiteboard-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}-p${pi+1}.png`;
  a.href=c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- keyboard (also works with a presenter remote) ---------- */
addEventListener('keydown', e=>{
  const t=e.target, typing = t && (t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
  if(!el){
    if(!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key==='d'||e.key==='D') && document.body.classList.contains('deck-open')){ e.preventDefault(); e.stopImmediatePropagation(); open(); }
    return;
  }
  if(el.contains(t) && typing) return;              // the board's own text box handles its keys
  if(document.getElementById('ov') && document.getElementById('ov').classList.contains('show')) return;
  e.stopImmediatePropagation();
  const k=e.key, mod=e.ctrlKey||e.metaKey;
  if(mod && (k==='z'||k==='Z')){ e.preventDefault(); e.shiftKey?redo():undo(); return; }
  if(mod && (k==='y'||k==='Y')){ e.preventDefault(); redo(); return; }
  if(mod||e.altKey) return;
  const map={p:'pen',h:'hl',t:'text',e:'eraser'};
  if(map[k.toLowerCase()]){ e.preventDefault(); setTool(map[k.toLowerCase()]); return; }
  if(k==='Escape'){ e.preventDefault(); close(); return; }
  if(k==='PageDown'||k==='ArrowRight'||k==='ArrowDown'){ e.preventDefault(); page(1); return; }
  if(k==='PageUp'||k==='ArrowLeft'||k==='ArrowUp'){ e.preventDefault(); page(-1); return; }
}, true);

window.Board = { open, close, isOpen, tool:setTool, color:setColor, width:setWidth, tsize:setSize, bold:setBold, trace:setTrace, bg:setBg, page, addPage, undo, redo, clear, png };
})();
