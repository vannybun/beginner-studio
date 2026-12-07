// =====================================================================
//  board.js — 🖊 ក្ដារខៀន (Whiteboard) សម្រាប់គ្រូ និងសិស្ស
//  • ✏️ ប៊ិច • 🖍 ហាយឡាយ • 🔤 វាយអក្សរ • 🧽 ជ័រលុប • ↶ ↷ • 🗑 • ⬇ PNG
//  • Font អង់គ្លេស "Andika" (SIL) — រាងអក្សរសម្រាប់អ្នកចាប់ផ្ដើមរៀន៖ a g ជាអក្សរដៃ, I l 1 មិនច្រលំគ្នា
//  • ផ្ទៃ៖ ស • ក្ដារខៀន • បន្ទាត់សរសេរ ៤ (អក្សរចូលបន្ទាត់ដោយស្វ័យប្រវត្តិ) • ក្រឡា
//  • ◌ អក្សរចំណុចសម្រាប់សិស្សគូសតាម • ច្រើនទំព័រ • Remote/PageDown ប្ដូរទំព័រ
//  • ✋ ជ្រើសអក្សរ ឬការសរសេរ → អូសដើម្បីផ្លាស់ទី • អូសចំណុចជ្រុង ឬច្បិចម្រាមដៃពីរ ដើម្បីពង្រីក/បង្រួម
//  • 💾 រក្សាទុកដោយស្វ័យប្រវត្តិ (IndexedDB ក្នុងម៉ាស៊ីននេះ) • 📂 បើកក្ដារចាស់ៗវិញ • ⬇⬆ ឯកសារ .board.json
//  • 🖼 ដាក់រូបភាព (ប៊ូតុង • Ctrl+V • អូសទម្លាក់) → ផ្លាស់ទី/ពង្រីកបាន
//  • 📏 គូសបន្ទាត់ត្រង់ (ដាច់ៗ • ព្រួញ) — ត្រង់ផ្ដេក/បញ្ឈរដោយខ្លួនឯង • Shift = រាល់ 15°
//  • ផ្លូវកាត់៖ V ជ្រើស  L បន្ទាត់  P ប៊ិច  H ហាយឡាយ  T អក្សរ  E ជ័រលុប  Ctrl+Z / Ctrl+Y  Esc បិទ  (D បើកពេលបញ្ចាំងស្លាយ)
// =====================================================================
(function(){
const KH = '"Kantumruy Pro","Noto Sans Khmer","Khmer UI"', EN = '"Andika"';
// [id, font-family, ឈ្មោះ, កំណត់ចំណាំ]  — Font អង់គ្លេសប្រើ Kantumruy សម្រាប់អក្សរខ្មែរ • Font ខ្មែរមានអក្សរឡាតាំងរបស់ខ្លួន
const FONTS = [
  ['andika',  `"Andika",${KH},sans-serif`,            'Andika',           'សិស្សមើលមិនច្រលំ (a g I l 1)'],
  ['playpen', `"Playpen Sans",${KH},sans-serif`,      'Playpen Sans',     'សរសេរដៃ'],
  ['edu',     `"Edu SA Beginner",${KH},cursive`,      'Edu SA Beginner',  'សរសេរដៃបែបសាលា'],
  ['patrick', `"Patrick Hand",${KH},cursive`,         'Patrick Hand',     'សរសេរដៃ ដីស'],
  ['comic',   `"Comic Neue",${KH},sans-serif`,        'Comic Neue',       'កុមារ រីករាយ'],
  ['lexend',  `"Lexend",${KH},sans-serif`,            'Lexend',           'ច្បាស់ ងាយអាន'],
  ['kantum',  `${KH},${EN},sans-serif`,               'Kantumruy Pro',    'ខ្មែរ ស្អាតទំនើប'],
  ['btb',     `"Battambang",${EN},sans-serif`,        'Battambang',       'ខ្មែរ ដូចសៀវភៅ'],
  ['nserif',  `"Noto Serif Khmer",${EN},serif`,       'Noto Serif Khmer', 'ខ្មែរ មានក្បាច់'],
  ['fhand',   `"Fasthand",${EN},cursive`,             'Fasthand',         'ខ្មែរ សរសេរដៃ'],
  ['moul',    `"Moul",${EN},serif`,                   'Moul',             'ខ្មែរ ចំណងជើង'],
  ['koulen',  `"Koulen",${EN},sans-serif`,            'Koulen',           'ខ្មែរ ក្រាស់'],
];
const FMAP = Object.fromEntries(FONTS.map(f=>[f[0],f]));
const famOf = f => (FMAP[f]||FONTS[0])[1];
const FONT = FONTS[0][1];
const BGS = [['white','⬜','ក្ដារស'],['black','🟩','ក្ដារខៀន'],['lines','📝','បន្ទាត់សរសេរ'],['grid','▦','ក្រឡា']];
const COLS = {light:['#111827','#dc2626','#2563eb','#16a34a','#ea580c','#7c3aed'], dark:['#ffffff','#fde047','#f9a8d4','#7dd3fc','#86efac','#fdba74']};
const SIZES = [[40,'S'],[64,'M'],[96,'L'],[140,'XL']];
const WIDTHS = [3,6,12];
const TOOLS = [['sel','✋','ជ្រើស (V)'],['pen','✏️','ប៊ិច (P)'],['hl','🖍','ហាយឡាយ (H)'],['line','📏','បន្ទាត់ (L)'],['text','🔤','វាយអក្សរ (T)'],['eraser','🧽','ជ័រលុប (E)']];
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dark = bg => bg==='black';

// the board is saved by itself on this device and opens again next time (see 💾 below)
const pages = [newPage('white')];
let pi = 0;
const st = {tool:'pen', color:'#111827', wi:1, size:64, trace:false, bold:false, font:'andika', dash:false, arrow:false};
let el=null, area, cBg, cImg, cInk, cLive, xBg, xImg, xInk, xLive, ro=null, dpr=1, Wd=0, Ht=0;
let draw=null, drag=null, ed=null;
const scratch = document.createElement('canvas').getContext('2d');

function newPage(bg){ return {bg:bg||'white', ops:[], redo:[], line:96}; }
const pg = () => pages[pi];
// ink follows the board: black ↔ white, red ↔ yellow … so writing stays visible when the background changes
function col(c){ const d=dark(pg().bg), from=COLS[d?'light':'dark'], i=from.indexOf(c); return i<0 ? c : COLS[d?'dark':'light'][i]; }

/* ---------- font metrics (so text sits exactly on the 4 writing lines) ---------- */
const MC = {};
function met(size, bold, f){
  const k=size+'|'+(bold?1:0)+'|'+(f||''); if(MC[k]) return MC[k];
  scratch.font = fontOf(size,bold,f);
  const H=scratch.measureText('H'), x=scratch.measureText('x'), g=scratch.measureText('gjpqy');
  const m = {asc:H.actualBoundingBoxAscent||size*.7, xh:x.actualBoundingBoxAscent||size*.5, de:g.actualBoundingBoxDescent||size*.25,
             fA:H.fontBoundingBoxAscent||size*.95, fD:H.fontBoundingBoxDescent||size*.3};
  if(document.fonts && document.fonts.check(fontOf(size,bold,f),'Aក')) MC[k]=m; else need(fontOf(size,bold,f));
  return m;
}
const fontOf = (s,b,f) => `${b?700:400} ${s}px ${famOf(f)}`;
// a font is downloaded only when it is first used → draw again when it arrives
const NEED = new Set();
function need(font){ if(!document.fonts || NEED.has(font)) return; NEED.add(font); document.fonts.load(font,'Aaក').then(()=>{ for(const k in MC) delete MC[k]; render(); place(); }).catch(()=>{}); }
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
    <b class="wb-ttl">🖊</b><button class="wb-name" onclick="Board.rename()" title="ប្ដូរឈ្មោះក្ដារ"><span id="wbName">ក្ដារថ្មី</span> ✏️</button><span class="wb-save" id="wbSave"></span>
    <button class="wb-ic" onclick="Board.panel()" title="ក្ដារដែលបានរក្សាទុក • ក្ដារថ្មី">📂<span>ក្ដាររបស់ខ្ញុំ</span></button>
    <div class="wb-pages"><button onclick="Board.page(-1)" title="ទំព័រមុន (PageUp)">◀</button><span id="wbPg"></span><button onclick="Board.page(1)" title="ទំព័របន្ទាប់ (PageDown)">▶</button><button onclick="Board.addPage()" title="បន្ថែមទំព័រ">➕</button></div>
    <div class="wb-sp"></div>
    <div class="wb-bgs">${BGS.map(b=>`<button data-bg="${b[0]}" onclick="Board.bg('${b[0]}')" title="${b[2]}">${b[1]}<span>${b[2]}</span></button>`).join('')}</div>
    <button class="wb-ic" onclick="Board.png()" title="រក្សាទុកជារូបភាព PNG">⬇<span>PNG</span></button>
    <button class="wb-ic" onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})" title="ពេញអេក្រង់">⛶</button>
    <button class="wb-ic wb-x" onclick="Board.close()" title="បិទ (Esc)">✕</button>
  </div>
  <div class="wb-area" id="wbArea"><canvas id="wbBg"></canvas><canvas id="wbImg"></canvas><canvas id="wbInk"></canvas><canvas id="wbLive"></canvas><div class="wb-selbar" id="wbSel"><button onclick="Board.editSel()" class="wb-sel-ed" title="កែអក្សរ">✏️ កែ</button><button onclick="Board.scaleSel(1.25)" title="ពង្រីក (+)">➕</button><button onclick="Board.scaleSel(0.8)" title="បង្រួម (−)">➖</button><button onclick="Board.delSel()" title="លុប (Delete)">🗑</button></div></div>
  <div class="wb-bar" id="wbBar"></div>`;
  area=el.querySelector('#wbArea'); cBg=el.querySelector('#wbBg'); cImg=el.querySelector('#wbImg'); cInk=el.querySelector('#wbInk'); cLive=el.querySelector('#wbLive');
  xBg=cBg.getContext('2d'); xImg=cImg.getContext('2d'); xInk=cInk.getContext('2d'); xLive=cLive.getContext('2d');
  cLive.addEventListener('pointerdown', down); cLive.addEventListener('pointermove', move);
  cLive.addEventListener('pointerup', up); cLive.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e=>e.stopPropagation());
  const keepFocus = e=>{ if(ed && !e.target.closest('.wb-pick')) e.preventDefault(); };   // toolbar clicks don't steal focus from the text box
  el.querySelector('#wbBar').addEventListener('pointerdown', keepFocus); el.querySelector('#wbBar').addEventListener('mousedown', keepFocus);   // typing in the board never reaches slides / games shortcuts
  area.addEventListener('dragover', e=>{ if([...(e.dataTransfer.types||[])].includes('Files')){ e.preventDefault(); area.classList.add('drop'); } });
  area.addEventListener('dragleave', ()=>area.classList.remove('drop'));
  area.addEventListener('drop', e=>{ e.preventDefault(); area.classList.remove('drop'); addImages(e.dataTransfer.files); });
  ro = new ResizeObserver(size); ro.observe(area);
  bar(); size();
  const f = document.fonts ? Promise.all(['400','700'].map(w=>document.fonts.load(`${w} 64px Andika`,'Aa'))) : Promise.resolve();
  f.catch(()=>{}).then(()=>{ for(const k in MC) delete MC[k]; renderBg(); render(); });
  loadLast(); setStatus('');
}
function close(){ commitEdit(); if(!el) return; deselect(); saveNow(); panelClose(); ro&&ro.disconnect(); el.remove(); el=null; draw=drag=null; sel=null; act=null; T=null; ptrs.clear(); document.body.classList.remove('wb-open'); }
const isOpen = () => !!el;

function size(){
  if(!el) return; const r=area.getBoundingClientRect(); dpr=window.devicePixelRatio||1;
  Wd=Math.max(1,Math.round(r.width)); Ht=Math.max(1,Math.round(r.height));
  [cBg,cImg,cInk,cLive].forEach(c=>{ c.width=Wd*dpr; c.height=Ht*dpr; c.style.width=Wd+'px'; c.style.height=Ht+'px'; c.getContext('2d').setTransform(dpr,0,0,dpr,0,0); });
  renderBg(); render();
}

/* ---------- toolbar ---------- */
function bar(){
  if(!el) return; const p=pg(), cols=COLS[dark(p.bg)?'dark':'light'];
  el.className = 't-'+st.tool+' bg-'+p.bg+(sel&&sel.ops.some(o=>o.t==='x')?' has-tsel':'')+(sel&&sel.ops.some(o=>o.k==='line')?' has-lsel':'');
  el.querySelector('#wbPg').textContent = `ទំព័រ ${pi+1} / ${pages.length}`;
  el.querySelectorAll('.wb-bgs button').forEach(b=>b.classList.toggle('on', b.dataset.bg===p.bg));
  el.querySelector('#wbBar').innerHTML = `
    <div class="wb-g">${TOOLS.map(t=>`<button class="wb-b${st.tool===t[0]?' on':''}" onclick="Board.tool('${t[0]}')" title="${t[2]}">${t[1]}<span>${t[2].replace(/ \(.\)/,'')}</span></button>`).join('')}<button class="wb-b" onclick="Board.image()" title="ដាក់រូបភាព (ឬ Ctrl+V / អូសរូបមកទម្លាក់)">🖼<span>រូបភាព</span></button></div>
    <div class="wb-g wb-cols">${cols.map(c=>`<button class="wb-c${st.color===c?' on':''}" style="--c:${c}" onclick="Board.color('${c}')" title="${c}"></button>`).join('')}
      <label class="wb-c wb-pick${cols.includes(st.color)?'':' on'}" title="ពណ៌ផ្សេងទៀត" style="--c:${st.color}"><input type="color" value="${st.color}" oninput="Board.color(this.value,1)"></label></div>
    <div class="wb-g wb-lopt"><button class="wb-s${lineOn('dash')?' on':''}" onclick="Board.lineOpt('dash')" title="បន្ទាត់ដាច់ៗ">┄┄</button><button class="wb-s${lineOn('arrow')?' on':''}" onclick="Board.lineOpt('arrow')" title="ព្រួញ">⟶</button></div>
    <div class="wb-g wb-ws">${WIDTHS.map((w,i)=>`<button class="wb-w${st.wi===i?' on':''}" onclick="Board.width(${i})" title="កម្រាស់"><i style="width:${w+3}px;height:${w+3}px"></i></button>`).join('')}</div>
    <div class="wb-g wb-txt"><button class="wb-s wb-fbtn${fontOpen?' on':''}" onclick="Board.fontMenu()" title="ប្ដូរ Font" style="font-family:${esc(famOf(curFont()))}">Aa<small>${esc(FMAP[curFont()][2])}</small>▾</button>${fontOpen?`<div class="wb-fmenu">${FONTS.map(f=>`<button class="${f[0]===curFont()?'on':''}" onclick="Board.font('${f[0]}')"><b style="font-family:${esc(f[1])}">Apple ក្ដារខៀន</b><small>${esc(f[2])} • ${esc(f[3])}</small></button>`).join('')}</div>`:''}${SIZES.map(s=>`<button class="wb-s${st.size===s[0]?' on':''}" onclick="Board.tsize(${s[0]})" title="ទំហំអក្សរ ${s[0]}px">${s[1]}</button>`).join('')}
      <button class="wb-s wb-bold${st.bold?' on':''}" onclick="Board.bold()" title="អក្សរដិត">B</button>
      <button class="wb-s wb-trace${st.trace?' on':''}" onclick="Board.trace()" title="អក្សរចំណុច សម្រាប់សិស្សគូសតាម">◌Aa</button></div>
    <div class="wb-g"><button class="wb-b" onclick="Board.undo()" title="ថយក្រោយ (Ctrl+Z)" ${p.ops.length?'':'disabled'}>↶</button><button class="wb-b" onclick="Board.redo()" title="ធ្វើវិញ (Ctrl+Y)" ${p.redo.length?'':'disabled'}>↷</button><button class="wb-b" onclick="Board.clear()" title="លុបទាំងអស់ (ថយក្រោយវិញបាន)">🗑</button></div>`;
  changed();
}
function setTool(t){ commitEdit(); deselect(); st.tool=t; bar(); }
function setColor(c, fromPicker){ st.color=c; if(sel){ modSel(o=>{ o.c=c; }); } if(ed){ ed.ta.style.color=c; ed.o.c=c; } if(fromPicker){ const l=el&&el.querySelector('.wb-pick'); l&&l.style.setProperty('--c',c); el.querySelectorAll('.wb-c').forEach(b=>b.classList.toggle('on', b.classList.contains('wb-pick'))); } else bar(); }
function setWidth(i){ st.wi=i; if(sel && sel.ops.some(o=>o.k==='line'||o.k==='pen')){ modSel(o=>{ if(o.k==='line'||o.k==='pen') o.w=WIDTHS[i]; }); bar(); return; } if(st.tool==='text'||st.tool==='sel') st.tool= st.tool==='sel'?'sel':'pen'; bar(); }
function setSize(s){ st.size=s; const p=pg(); if(sel && sel.ops.some(o=>o.t==='x')){ modSel(o=>{ if(o.t==='x') o.s=s; }); bar(); return; } if(p.bg==='lines'){ p.line=s; renderBg(); }
  if(ed){ ed.o.s=s; if(p.bg==='lines') ed.o.y=snapB(ed.o.y,s); place(); } if(st.tool!=='text') st.tool='text'; bar(); }
let fontOpen=false;
function curFont(){ const t=sel && sel.ops.filter(o=>o.t==='x'); return (t&&t.length ? t[0].f : ed ? ed.o.f : st.font) || 'andika'; }
function fontMenu(v){ fontOpen = v==null ? !fontOpen : v; if(fontOpen && st.tool!=='text' && !(sel&&sel.ops.some(o=>o.t==='x'))) st.tool='text'; bar(); }
function setFont(id){ st.font=id; fontOpen=false; need(fontOf(64,0,id)); need(fontOf(64,1,id));
  if(sel && sel.ops.some(o=>o.t==='x')){ modSel(o=>{ if(o.t==='x') o.f=id; }); bar(); return; }
  if(ed){ ed.o.f=id; place(); } if(st.tool!=='text') st.tool='text'; bar(); }
const selLine = () => sel && sel.ops.find(o=>o.k==='line');
const lineOn = k => { const l=selLine(); return l ? !!l[k[0]] : st[k]; };
function lineOpt(k){ st[k]=!lineOn(k); if(selLine()){ modSel(o=>{ if(o.k==='line'){ if(st[k]) o[k[0]]=1; else delete o[k[0]]; } }); } else if(st.tool!=='line') st.tool='line'; bar(); }
function setBold(){ st.bold=!st.bold; if(sel && sel.ops.some(o=>o.t==='x')){ modSel(o=>{ if(o.t==='x') o.b=st.bold; }); bar(); return; } if(ed){ ed.o.b=st.bold; place(); } if(st.tool!=='text') st.tool='text'; bar(); }
function setTrace(){ st.trace=!st.trace; if(ed) ed.o.tr=st.trace; if(st.tool!=='text') st.tool='text'; bar(); }
function setBg(b){
  commitEdit(); deselect(); const p=pg(), was=dark(p.bg); p.bg=b; if(b==='lines') p.line=st.size;
  if(was!==dark(b)){ const from=COLS[was?'dark':'light'], to=COLS[dark(b)?'dark':'light'], i=from.indexOf(st.color); st.color=to[Math.max(0,i)]; }
  renderBg(); render(); bar();
}

/* ---------- pages ---------- */
function page(d){ commitEdit(); deselect(); const n=pi+d; if(n<0||n>=pages.length) return; pi=n; afterPage(); }
function addPage(){ commitEdit(); deselect(); pages.splice(pi+1,0,newPage(pg().bg)); pages[pi+1].line=pg().line; pi++; afterPage(); }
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
  let ah=0;
  if(o.k==='line'){ const [p0,p1]=[o.p[0],o.p[o.p.length-1]], ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]), L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
    ah = o.a ? Math.min(L*.6, Math.max(14, o.w*4)) : 0; const cut=ah*.8;
    if(o.d) x.setLineDash([Math.max(6,o.w*3), Math.max(6,o.w*2.4)]);
    x.beginPath(); x.moveTo(p0[0],p0[1]); x.lineTo(p1[0]-Math.cos(ang)*cut, p1[1]-Math.sin(ang)*cut); x.stroke(); x.setLineDash([]);
    if(o.a){ x.fillStyle=x.strokeStyle; x.beginPath(); x.moveTo(p1[0],p1[1]);
      x.lineTo(p1[0]-Math.cos(ang-.42)*ah, p1[1]-Math.sin(ang-.42)*ah); x.lineTo(p1[0]-Math.cos(ang+.42)*ah, p1[1]-Math.sin(ang+.42)*ah); x.closePath(); x.fill(); x.lineWidth=Math.max(1,o.w*.5); x.stroke(); } }
  else path(x,o.p);
  x.restore();
  let a=1e9,b=1e9,c=-1e9,d=-1e9; for(const q of o.p){ if(q[0]<a)a=q[0]; if(q[1]<b)b=q[1]; if(q[0]>c)c=q[0]; if(q[1]>d)d=q[1]; } const h=o.w/2+6+ah*.5; o._bb=[a-h,b-h,c+h,d+h];
}
function drawText(x,o){
  const L=o.txt.split('\n'), lh=lineH(o), dx=o._dx||0, dy=o._dy||0;
  x.save(); x.font=fontOf(o.s,o.b,o.f); if(document.fonts && !document.fonts.check(x.font,'Aក')) need(x.font); x.textBaseline='alphabetic'; x.fillStyle=x.strokeStyle=col(o.c);
  let w=0;
  L.forEach((t,i)=>{ const X=o.x+dx, Y=o.y+dy+i*lh; w=Math.max(w,x.measureText(t).width);
    if(o.tr){ x.globalAlpha=.13; x.fillText(t,X,Y); x.globalAlpha=1; x.setLineDash([Math.max(2,o.s*.05),Math.max(3,o.s*.07)]); x.lineCap='round'; x.lineWidth=Math.max(1.5,o.s*.028); x.strokeText(t,X,Y); x.setLineDash([]); }
    else x.fillText(t,X,Y); });
  x.restore();
  const m=met(o.s,o.b,o.f); o._bb=[o.x-6, o.y-m.asc-8, o.x+w+6, o.y+(L.length-1)*lh+m.de+8];
}
function render(){
  if(!el) return; xInk.clearRect(0,0,Wd,Ht); xImg.clearRect(0,0,Wd,Ht);
  for(const o of pg().ops){ if(o.t==='clear'){ xInk.clearRect(0,0,Wd,Ht); xImg.clearRect(0,0,Wd,Ht); continue; }
    const d = (T && sel && sel.set.has(o)) ? xf(o) : o;
    if(d.t==='img') drawImg(xImg,d); else if(d.t==='s') drawStroke(xInk,d); else if(d.t==='x' && !(ed && (ed.o===o || ed.old===o))) drawText(xInk,d); }
  drawSel();
}
function push(o){ const p=pg(); p.ops.push(o); p.redo=[]; render(); bar(); }
function undo(){ commitEdit(); deselect(); const p=pg(), o=p.ops.pop(); if(!o) return; if(o.t==='mod') o.ch.forEach(c=>p.ops[c[0]]=c[1]); else if(o.rep) p.ops.splice(o.at,0,o.rep); p.redo.push(o); render(); bar(); }
function redo(){ commitEdit(); deselect(); const p=pg(), o=p.redo.pop(); if(!o) return; if(o.t==='mod') o.ch.forEach(c=>p.ops[c[0]]=c[2]); else if(o.rep) p.ops.splice(o.at,1); p.ops.push(o); render(); bar(); }
function clear(){ commitEdit(); deselect(); const p=pg(); if(!p.ops.length || p.ops[p.ops.length-1].t==='clear') return; push({t:'clear'}); typeof toast==='function'&&toast('🗑 បានលុប — ចុច ↶ ដើម្បីយកមកវិញ'); }

/* ---------- pointer: draw • type • ✋ select → move / resize (handle or two-finger pinch) ---------- */
const pos = e => { const r=cLive.getBoundingClientRect(); return [Math.round((e.clientX-r.left)*10)/10, Math.round((e.clientY-r.top)*10)/10]; };
let sel=null, T=null, act=null; const ptrs=new Map();
const clampK = k => Math.min(20, Math.max(.15, k));
const xfP = (x,y) => [T.ax+(x-T.ax)*T.k+T.dx, T.ay+(y-T.ay)*T.k+T.dy];
const r1 = v => Math.round(v*10)/10;
function xf(o){ const n=Object.assign({},o); delete n._bb; delete n.rep; delete n.at;
  if(o.t==='s'){ n.p=o.p.map(q=>xfP(q[0],q[1]).map(r1)); n.w=Math.max(1,r1(o.w*T.k)); }
  else if(o.t==='x'){ const q=xfP(o.x,o.y); n.x=Math.round(q[0]); n.y=Math.round(q[1]); n.s=Math.max(8,r1(o.s*T.k)); }
  else if(o.t==='img'){ const q=xfP(o.x,o.y); n.x=Math.round(q[0]); n.y=Math.round(q[1]); n.w=Math.max(8,Math.round(o.w*T.k)); n.h=Math.max(8,Math.round(o.h*T.k)); }
  return n; }
const live = () => { const ops=pg().ops; let i=ops.length; while(i>0 && ops[i-1].t!=='clear') i--; return ops.slice(i); };
const pickable = o => (o.t==='x' && o.txt) || (o.t==='s' && o.k!=='eraser') || o.t==='img';
function hitText(x,y){ const L=live(); for(let i=L.length-1;i>=0;i--){ const o=L[i]; if(o.t==='x'&&o.txt&&o._bb&&x>=o._bb[0]&&x<=o._bb[2]&&y>=o._bb[1]&&y<=o._bb[3]) return o; } return null; }
function segD(px,py,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], l=dx*dx+dy*dy; let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-a[0]-t*dx, py-a[1]-t*dy); }
function hitAny(x,y){ const L=live();
  for(let i=L.length-1;i>=0;i--){ const o=L[i]; if(!pickable(o)||!o._bb) continue; const b=o._bb; if(x<b[0]||x>b[2]||y<b[1]||y>b[3]) continue;
    if(o.t==='x') return o; if(o.t==='img') continue; const r=o.w/2+10; if(o.p.length===1 && Math.hypot(x-o.p[0][0],y-o.p[0][1])<=r) return o;
    if(o.t==='img') continue; for(let j=1;j<o.p.length;j++) if(segD(x,y,o.p[j-1],o.p[j])<=r) return o; }
  for(let i=L.length-1;i>=0;i--){ const o=L[i]; if(o.t==='img'&&o._bb&&x>=o._bb[0]&&x<=o._bb[2]&&y>=o._bb[1]&&y<=o._bb[3]) return o; }   // pictures lie under the ink
  return null; }
function select(list){ const t1=list.find&&list.find(o=>o.t==='x'); if(t1&&t1.f) st.font=t1.f; sel = list.length ? {ops:list, set:new Set(list)} : null; bar(); drawSel(); }
function deselect(){ if(!sel && !act) return; sel=null; T=null; if(act && act.m!=='band') act=null; if(el){ render(); bar(); } }
function box(){ let b=[1e9,1e9,-1e9,-1e9]; sel.ops.forEach(o=>{ const q=o._bb; if(!q) return; b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]; });
  if(T){ const a=xfP(b[0],b[1]), c=xfP(b[2],b[3]); b=[a[0],a[1],c[0],c[1]]; } return b; }
function drawSel(){
  if(!el || draw) return; xLive.clearRect(0,0,Wd,Ht); const bar_=el.querySelector('#wbSel');
  if(act && act.m==='band'){ const x0=Math.min(act.sx,act.x), y0=Math.min(act.sy,act.y); xLive.save(); xLive.fillStyle='rgba(20,184,166,.08)'; xLive.strokeStyle='#14b8a6'; xLive.setLineDash([6,5]); xLive.lineWidth=1.5; xLive.fillRect(x0,y0,Math.abs(act.x-act.sx),Math.abs(act.y-act.sy)); xLive.strokeRect(x0+.5,y0+.5,Math.abs(act.x-act.sx),Math.abs(act.y-act.sy)); xLive.restore(); }
  if(!sel){ bar_.style.display='none'; return; }
  const b=box(); xLive.save(); xLive.strokeStyle='#14b8a6'; xLive.lineWidth=2; xLive.setLineDash([8,6]); xLive.strokeRect(b[0],b[1],b[2]-b[0],b[3]-b[1]); xLive.setLineDash([]);
  xLive.beginPath(); xLive.arc(b[2],b[3],13,0,7); xLive.fillStyle='#fff'; xLive.fill(); xLive.lineWidth=3; xLive.stroke();
  xLive.beginPath(); xLive.lineWidth=2.5; xLive.moveTo(b[2]-5,b[3]-5); xLive.lineTo(b[2]+5,b[3]+5); xLive.moveTo(b[2]+5,b[3]); xLive.lineTo(b[2]+5,b[3]+5); xLive.lineTo(b[2],b[3]+5); xLive.moveTo(b[2]-5,b[3]); xLive.lineTo(b[2]-5,b[3]-5); xLive.lineTo(b[2],b[3]-5); xLive.stroke(); xLive.restore();
  bar_.classList.toggle('one-text', sel.ops.length===1 && sel.ops[0].t==='x');
  bar_.style.display = act ? 'none' : 'flex'; if(act) return;
  bar_.style.left = Math.max(4, Math.min(Wd-bar_.offsetWidth-4, b[0]))+'px';
  bar_.style.top = (b[1]-48>4 ? b[1]-48 : Math.min(Ht-44, b[3]+18))+'px';
}
// replace the selected items in place, as one undo step
function commitMod(make){
  const p=pg(), ch=[]; sel.ops.forEach(o=>{ const i=p.ops.indexOf(o); if(i<0) return; const n=make(o); p.ops[i]=n; ch.push([i,o,n]); });
  T=null; if(!ch.length) return; p.ops.push({t:'mod', ch}); p.redo=[];
  const keep=ch.map(c=>c[2]).filter(o=>o.t!=='nop'); sel=null; render(); select(keep);
}
function commitT(){ const p=pg(), one=sel.ops.length===1 && sel.ops[0];
  commitMod(o=>{ const n=xf(o); if(one && one.t==='x' && p.bg==='lines' && T.k===1 && o.s===p.line) n.y=snapB(n.y,n.s); return n; }); }
function modSel(fn){ if(!sel) return; T=null; commitMod(o=>{ const n=Object.assign({},o); delete n._bb; delete n.rep; delete n.at; fn(n); return n; }); }
function delSel(){ if(!sel) return; commitMod(()=>({t:'nop'})); sel=null; render(); bar(); }
function scaleSel(k){ if(!sel) return; const b=box(); T={k, dx:0, dy:0, ax:(b[0]+b[2])/2, ay:(b[1]+b[3])/2}; commitT(); }
function nudge(dx,dy){ if(!sel) return; T={k:1, dx, dy, ax:0, ay:0}; commitT(); }
function editSel(){ if(sel && sel.ops.length===1 && sel.ops[0].t==='x'){ const o=sel.ops[0]; sel=null; startEdit(o); } }

function down(e){
  e.preventDefault(); if(fontOpen) fontMenu(false); const P=pos(e), [x,y]=P; ptrs.set(e.pointerId,P);
  if(ptrs.size===2 && sel && (!act || act.m==='move' || act.m==='scale')){   // ✌️ two fingers → pinch to resize
    const [A,B]=[...ptrs.values()]; T={k:1,dx:0,dy:0,ax:(A[0]+B[0])/2,ay:(A[1]+B[1])/2};
    act={m:'pinch', d0:Math.max(10,Math.hypot(A[0]-B[0],A[1]-B[1])), c0:[T.ax,T.ay]}; try{ cLive.setPointerCapture(e.pointerId); }catch(_){} render(); return; }
  if(act || draw || ptrs.size>1) return;
  if(st.tool==='sel' || st.tool==='text'){
    const wasEd=!!ed; commitEdit(); cLive.setPointerCapture(e.pointerId);
    if(sel){ const b=box();
      if(Math.hypot(x-b[2],y-b[3])<=24){ act={m:'scale', id:e.pointerId, ax:b[0], ay:b[1], cx:b[2], cy:b[3]}; T={k:1,dx:0,dy:0,ax:b[0],ay:b[1]}; drawSel(); return; }
      if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]){ act={m:'move', id:e.pointerId, sx:x, sy:y, again:true}; T={k:1,dx:0,dy:0,ax:0,ay:0}; return; } }
    const h = st.tool==='text' ? hitText(x,y) : hitAny(x,y);
    if(h){ select([h]); act={m:'move', id:e.pointerId, sx:x, sy:y, again:false}; T={k:1,dx:0,dy:0,ax:0,ay:0}; return; }
    if(sel){ deselect(); if(st.tool==='text') return; }
    if(st.tool==='text'){ if(!wasEd) startEdit(null,x,y); return; }
    act={m:'band', id:e.pointerId, sx:x, sy:y, x, y}; return;
  }
  commitEdit();
  const w = st.tool==='eraser' ? WIDTHS[st.wi]*5+10 : st.tool==='hl' ? WIDTHS[st.wi]*3+12 : WIDTHS[st.wi];
  draw={id:e.pointerId, o:{t:'s', k:st.tool, c:st.color, w, p:[[x,y]]}};
  if(st.tool==='line'){ draw.o.p.push([x,y]); if(st.dash) draw.o.d=1; if(st.arrow) draw.o.a=1; }
  cLive.setPointerCapture(e.pointerId); liveStroke();
}
function move(e){
  if(ptrs.has(e.pointerId)) ptrs.set(e.pointerId,pos(e));
  if(act){ const [x,y]=pos(e);
    if(act.m==='pinch'){ if(ptrs.size<2) return; const [A,B]=[...ptrs.values()]; T.k=clampK(Math.hypot(A[0]-B[0],A[1]-B[1])/act.d0); T.dx=(A[0]+B[0])/2-act.c0[0]; T.dy=(A[1]+B[1])/2-act.c0[1]; render(); return; }
    if(e.pointerId!==act.id) return;
    if(act.m==='band'){ act.x=x; act.y=y; drawSel(); return; }
    if(act.m==='move'){ const dx=x-act.sx, dy=y-act.sy; if(!act.moved && Math.hypot(dx,dy)<6) return; act.moved=true; T.dx=dx; T.dy=dy; render(); return; }
    if(act.m==='scale'){ const d0=(act.cx-act.ax)+(act.cy-act.ay); T.k=clampK(((x-act.ax)+(y-act.ay))/Math.max(10,d0)); act.moved=true; render(); return; }
  }
  if(!draw || e.pointerId!==draw.id) return;
  if(draw.o.k==='line'){ let [x,y]=pos(e); const p0=draw.o.p[0], dx=x-p0[0], dy=y-p0[1], L=Math.hypot(dx,dy); let ang=Math.atan2(dy,dx);
    const step = e.shiftKey ? Math.PI/12 : Math.PI/4, sn=Math.round(ang/step)*step;
    if(e.shiftKey || Math.abs(ang-sn) < (sn%(Math.PI/2)===0 ? .07 : .04)) ang=sn;      // straight across / up-down / 45° by itself
    draw.o.p[1]=[r1(p0[0]+Math.cos(ang)*L), r1(p0[1]+Math.sin(ang)*L)]; liveStroke(); return; }
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  (evs.length?evs:[e]).forEach(ev=>{ const q=pos(ev), l=draw.o.p[draw.o.p.length-1]; if(Math.hypot(q[0]-l[0],q[1]-l[1])>=1) draw.o.p.push(q); });
  liveStroke();
}
function liveStroke(){
  const o=draw.o;
  if(o.k==='eraser'){ render(); drawStroke(xInk,o); return; }   // erase straight onto the ink so you see it disappear
  xLive.clearRect(0,0,Wd,Ht); drawStroke(xLive,o);
}
function up(e){
  ptrs.delete(e.pointerId);
  if(act){
    if(act.m==='pinch'){ act=null; if(T && sel && (T.k!==1||T.dx||T.dy)) commitT(); else { T=null; render(); } return; }
    if(e.pointerId!==act.id) return; const a=act; act=null;
    if(a.m==='band'){ const x0=Math.min(a.sx,a.x), x1=Math.max(a.sx,a.x), y0=Math.min(a.sy,a.y), y1=Math.max(a.sy,a.y);
      const got = (x1-x0<4 && y1-y0<4) ? [] : live().filter(o=>{ if(!pickable(o)||!o._bb) return false; const cx=(o._bb[0]+o._bb[2])/2, cy=(o._bb[1]+o._bb[3])/2; return cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1; });
      select(got); return; }
    if(a.moved){ commitT(); return; }
    T=null; if(a.again && sel && sel.ops.length===1 && sel.ops[0].t==='x') editSel(); else drawSel();   // tap the chosen text again → edit it
    return;
  }
  if(!draw || e.pointerId!==draw.id) return; const o=draw.o; draw=null; xLive.clearRect(0,0,Wd,Ht);
  if(o.k==='line' && Math.hypot(o.p[1][0]-o.p[0][0],o.p[1][1]-o.p[0][1])<4){ drawSel(); return; } push(o);
}

/* ---------- typing ---------- */
function startEdit(old, x, y){
  deselect(); const p=pg(); let o;
  if(old){ o={t:'x', x:old.x, y:old.y, s:old.s, c:old.c, b:old.b, tr:old.tr, f:old.f, txt:old.txt}; st.font=old.f||'andika'; st.color=old.c; st.size=old.s; st.bold=!!old.b; st.trace=!!old.tr; }
  else { const s = p.bg==='lines' ? p.line : st.size, m=met(s,st.bold,st.font);
    o={t:'x', x:Math.round(x), y:Math.round(p.bg==='lines' ? snapY(y,s) : y+m.asc*.5), s, c:st.color, b:st.bold, tr:st.trace, f:st.font, txt:''}; }
  const ta=document.createElement('textarea'); ta.className='wb-ta'; ta.spellcheck=false; ta.setAttribute('autocapitalize','off'); ta.setAttribute('autocomplete','off');
  ta.value=o.txt; area.appendChild(ta);
  ed={o, old, ta}; place(); bar(); render();
  ta.addEventListener('input', ()=>{ o.txt=ta.value; place(); });
  ta.addEventListener('keydown', e=>{ if(e.key==='Escape' || (e.key==='Enter'&&(e.ctrlKey||e.metaKey))){ e.preventDefault(); commitEdit(); } });
  ta.addEventListener('blur', ()=>setTimeout(()=>{ if(ed&&ed.ta===ta&&document.activeElement!==ta) commitEdit(); },150));
  const fo=()=>{ ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length); }; fo(); setTimeout(fo,0);
}
function place(){
  if(!ed) return; const o=ed.o, ta=ed.ta, m=met(o.s,o.b,o.f), lh=lineH(o), L=(o.txt||' ').split('\n');
  scratch.font=fontOf(o.s,o.b,o.f); const w=Math.max(o.s*.6, ...L.map(t=>scratch.measureText(t).width));
  const off=(lh-(m.fA+m.fD))/2+m.fA;   // where the browser puts the baseline inside one line box
  Object.assign(ta.style,{font:fontOf(o.s,o.b,o.f), lineHeight:lh+'px', color:o.c, left:(o.x-4)+'px', top:(o.y-off-4)+'px', width:(w+o.s*.7+8)+'px', height:(L.length*lh+8)+'px'});
}
function commitEdit(){
  if(!ed) return; const {o,old,ta}=ed; ed=null; ta.remove(); const p=pg();
  o.txt=o.txt.replace(/\s+$/,'');
  if(old){ const at=p.ops.indexOf(old);
    if(at<0 || o.txt===old.txt && o.c===old.c && o.s===old.s && !!o.b===!!old.b && !!o.tr===!!old.tr && (o.f||'andika')===(old.f||'andika')){ render(); bar(); return; }
    p.ops.splice(at,1); if(o.txt){ o.rep=old; o.at=at; push(o); } else { const del={t:'x',x:0,y:-9999,s:1,c:'#000',txt:'',rep:old,at}; push(del); } return; }
  if(o.txt) push(o); else { render(); bar(); }
}

/* ---------- save ---------- */
function png(){
  commitEdit(); const c=document.createElement('canvas'); c.width=Wd*dpr; c.height=Ht*dpr; const x=c.getContext('2d');
  x.drawImage(cBg,0,0); x.drawImage(cImg,0,0); x.drawImage(cInk,0,0);
  const a=document.createElement('a'); const d=new Date(), z=n=>String(n).padStart(2,'0');
  a.download=`whiteboard-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}-p${pi+1}.png`;
  a.href=c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- 🖼 pictures ---------- */
const IMGS = new Map();   // src → <img>
function drawImg(x,o){
  let im=IMGS.get(o.src);
  if(!im){ im=new Image(); im.onload=()=>render(); im.src=o.src; IMGS.set(o.src,im); }
  if(im.complete && im.naturalWidth) x.drawImage(im,o.x,o.y,o.w,o.h);
  else { x.save(); x.fillStyle='rgba(148,163,184,.25)'; x.fillRect(o.x,o.y,o.w,o.h); x.restore(); }
  o._bb=[o.x,o.y,o.x+o.w,o.y+o.h];
}
function readImage(file){
  return new Promise(res=>{
    const fr=new FileReader(); fr.onerror=()=>res(null);
    fr.onload=()=>{ const im=new Image(); im.onerror=()=>res(null);
      im.onload=()=>{ const M=1600, k=Math.min(1, M/Math.max(im.naturalWidth,im.naturalHeight));
        const w=Math.max(1,Math.round(im.naturalWidth*k)), h=Math.max(1,Math.round(im.naturalHeight*k));
        if(k===1 && fr.result.length<600000) return res({src:fr.result, w, h});
        const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(im,0,0,w,h);
        const png=/png|gif|svg|webp/.test(file.type); res({src:c.toDataURL(png?'image/png':'image/jpeg', .88), w, h}); };
      im.src=fr.result; };
    fr.readAsDataURL(file);
  });
}
async function addImages(files){
  files=[...(files||[])].filter(f=>/^image\//.test(f.type)); if(!files.length||!el) return;
  commitEdit(); deselect(); const added=[];
  for(let i=0;i<files.length;i++){
    const r=await readImage(files[i]); if(!r) continue;
    const k=Math.min(1, Wd*.6/r.w, Ht*.6/r.h), w=Math.round(r.w*k), h=Math.round(r.h*k);
    const o={t:'img', src:r.src, x:Math.round((Wd-w)/2+i*24), y:Math.round((Ht-h)/2+i*24), w, h};
    const p=pg(); p.ops.push(o); p.redo=[]; added.push(o);
  }
  if(!added.length){ typeof toast==='function'&&toast('⚠️ មិនអាចបើករូបភាពនេះបានទេ'); return; }
  st.tool='sel'; render(); select(added);
  typeof toast==='function'&&toast('🖼 បានបន្ថែមរូបភាព — អូសដើម្បីផ្លាស់ទី • អូសជ្រុង ⤡ ដើម្បីពង្រីក/បង្រួម');
}
function pickImages(){ const i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.multiple=true; i.onchange=()=>addImages(i.files); i.click(); }

/* ---------- 💾 saved boards (IndexedDB on this device — kept for another day) ---------- */
let boardId=null, boardName='', lastSig='', saveT=null, loaded=false;
const DBN='beginner-board', ST='boards';
function idb(){ return new Promise((res,rej)=>{ const r=indexedDB.open(DBN,1); r.onupgradeneeded=()=>{ const d=r.result; if(!d.objectStoreNames.contains(ST)) d.createObjectStore(ST,{keyPath:'id'}); if(!d.objectStoreNames.contains('meta')) d.createObjectStore('meta'); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function tx(store, mode, fn){ const d=await idb(); return new Promise((res,rej)=>{ const t=d.transaction(store,mode), s=t.objectStore(store); let out; const r=fn(s); if(r) r.onsuccess=()=>{ out=r.result; }; t.oncomplete=()=>{ d.close(); res(out); }; t.onerror=()=>{ d.close(); rej(t.error); }; }); }
const dbGet = id => tx(ST,'readonly',s=>s.get(id));
const dbAll = () => tx(ST,'readonly',s=>s.getAll());
const dbPut = v => tx(ST,'readwrite',s=>s.put(v));
const dbDel = id => tx(ST,'readwrite',s=>s.delete(id));
const metaGet = k => tx('meta','readonly',s=>s.get(k));
const metaSet = (k,v) => tx('meta','readwrite',s=>s.put(v,k));
const today = () => { const d=new Date(); return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const clean = o => { const n={}; for(const k in o) if(k[0]!=='_' && k!=='rep' && k!=='at') n[k]=o[k]; return n; };
// only what is visible is kept: everything after the last 🗑, without undo history
function compact(p){ let i=p.ops.length; while(i>0 && p.ops[i-1].t!=='clear') i--; return {bg:p.bg, line:p.line, ops:p.ops.slice(i).filter(o=>o.t==='s'||o.t==='img'||(o.t==='x'&&o.txt)).map(clean)}; }
const sig = () => boardName+'|'+pages.map(p=>p.bg+p.line+':'+p.ops.length+':'+p.redo.length).join(',');
const empty = () => pages.every(p=>!compact(p).ops.length);
function thumb(){
  try{ const c=document.createElement('canvas'), k=260/Wd; c.width=260; c.height=Math.max(1,Math.round(Ht*k)); const x=c.getContext('2d');
    [cBg,cImg,cInk].forEach(s=>x.drawImage(s,0,0,c.width,c.height)); return c.toDataURL('image/jpeg',.7); }catch(e){ return ''; }
}
function changed(){ if(!loaded) return; const s=sig(); if(s===lastSig) return; clearTimeout(saveT); saveT=setTimeout(saveNow,1200); }
async function saveNow(){
  clearTimeout(saveT); saveT=null; if(!loaded) return; const s=sig(); if(s===lastSig && boardId) return;
  if(!boardId && empty()) return;                                   // nothing written yet → nothing to keep
  if(!boardId){ boardId='b'+Date.now().toString(36); if(!boardName) boardName='ក្ដារ '+today(); }
  const rec={id:boardId, name:boardName, updated:Date.now(), pi, pages:pages.map(compact), thumb: el ? thumb() : ((await dbGet(boardId).catch(()=>null))||{}).thumb||''};
  try{ await dbPut(rec); await metaSet('last',boardId); lastSig=s; setStatus('✓ បានរក្សាទុក'); }
  catch(e){ setStatus('⚠️ រក្សាទុកមិនបាន'); }
}
function setStatus(t){ const s=el&&el.querySelector('#wbSave'); if(s){ s.textContent=t; s.classList.add('show'); clearTimeout(s._t); s._t=setTimeout(()=>s.classList.remove('show'),1800); } const n=el&&el.querySelector('#wbName'); if(n) n.textContent=boardName||'ក្ដារថ្មី'; }
function useRecord(r){
  deselect(); commitEdit();
  const ps=(r&&r.pages&&r.pages.length?r.pages:[newPage('white')]).map(p=>({bg:p.bg||'white', line:p.line||96, ops:(p.ops||[]).slice(), redo:[]}));
  pages.splice(0,pages.length,...ps); pi=Math.min(r&&r.pi||0, pages.length-1);
  boardId=r?r.id:null; boardName=r?r.name:''; lastSig=sig();
  if(el){ afterPage(); setStatus(''); }
}
async function loadLast(){
  if(loaded) return; try{ const id=await metaGet('last'); const r=id && await dbGet(id); if(r && empty() && !boardId) useRecord(r); }catch(e){}
  loaded=true; lastSig= boardId ? sig() : ''; if(el) setStatus('');
  if(!boardId && !empty()) changed();
}
async function newBoard(){ await saveNow(); useRecord(null); metaSet('last','').catch(()=>{}); panelClose(); typeof toast==='function'&&toast('🆕 ក្ដារថ្មី — អ្វីដែលសរសេរនឹងរក្សាទុកដោយស្វ័យប្រវត្តិ'); }
async function rename(){ const n=prompt('ឈ្មោះក្ដារ៖', boardName||('ក្ដារ '+today())); if(n==null) return; boardName=n.trim()||boardName; if(!boardId && empty()){ setStatus(''); return; } lastSig=''; await saveNow(); if(document.getElementById('wbPanel')) panel(); }

/* list of saved boards */
async function panel(){
  if(!el) return; await saveNow(); let list=[]; try{ list=(await dbAll()).sort((a,b)=>b.updated-a.updated); }catch(e){}
  let p=el.querySelector('#wbPanel'); if(!p){ p=document.createElement('div'); p.id='wbPanel'; p.className='wb-panel'; p.onclick=e=>{ if(e.target===p) panelClose(); }; el.appendChild(p); }
  const d = t => { const x=new Date(t), z=n=>String(n).padStart(2,'0'); return `${x.getDate()}/${x.getMonth()+1}/${x.getFullYear()} ${z(x.getHours())}:${z(x.getMinutes())}`; };
  p.innerHTML = `<div class="wb-pbox"><div class="wb-ph"><b>📂 ក្ដារដែលបានរក្សាទុក</b><button onclick="Board.panelClose()">✕</button></div>
    <p class="wb-pnote">អ្វីដែលសរសេរ ឬរូបភាពដែលដាក់ រក្សាទុកដោយស្វ័យប្រវត្តិ នៅក្នុងកុំព្យូទ័រ/ទូរស័ព្ទនេះ។ ចង់យកទៅម៉ាស៊ីនផ្សេង → ⬇ ទាញយកឯកសារ ហើយ ⬆ បើកឯកសារ នៅម៉ាស៊ីននោះ។</p>
    <div class="wb-pact"><button class="pri" onclick="Board.newBoard()">➕ ក្ដារថ្មី</button><button onclick="Board.exportFile()">⬇ ទាញយកឯកសារ</button><button onclick="Board.importFile()">⬆ បើកឯកសារ</button></div>
    <div class="wb-plist">${list.length ? list.map(r=>`<div class="wb-pi${r.id===boardId?' cur':''}">
      <div class="wb-th" onclick="Board.openBoard('${r.id}')">${r.thumb?`<img src="${r.thumb}" alt="">`:'🖊'}</div>
      <div class="wb-pm" onclick="Board.openBoard('${r.id}')"><b>${esc(r.name)}</b><small>${d(r.updated)} • ${r.pages.length} ទំព័រ${r.id===boardId?' • <span>កំពុងបើក</span>':''}</small></div>
      <button title="ប្ដូរឈ្មោះ" onclick="Board.renameId('${r.id}')">✏️</button><button title="លុប" onclick="Board.delBoard('${r.id}')">🗑</button></div>`).join('') : '<div class="wb-pempty">មិនទាន់មានក្ដារដែលបានរក្សាទុកទេ — សរសេរអ្វីមួយ វានឹងរក្សាទុកដោយខ្លួនឯង ✍️</div>'}</div></div>`;
}
function panelClose(){ const p=el&&el.querySelector('#wbPanel'); if(p) p.remove(); }
async function openBoard(id){ await saveNow(); const r=await dbGet(id).catch(()=>null); if(!r) return; useRecord(r); metaSet('last',id).catch(()=>{}); panelClose(); typeof toast==='function'&&toast('📂 '+r.name); }
async function renameId(id){ if(id===boardId) return rename(); const r=await dbGet(id).catch(()=>null); if(!r) return; const n=prompt('ឈ្មោះក្ដារ៖', r.name); if(n==null||!n.trim()) return; r.name=n.trim(); await dbPut(r); panel(); }
async function delBoard(id){ const r=await dbGet(id).catch(()=>null); if(!r || !confirm('លុបក្ដារ «'+r.name+'» ចោល? (យកមកវិញមិនបានទេ)')) return; await dbDel(id);
  if(id===boardId){ useRecord(null); metaSet('last','').catch(()=>{}); } panel(); }
async function exportFile(){
  await saveNow(); const rec = boardId ? await dbGet(boardId) : {name:boardName||'ក្ដារ', pages:pages.map(compact)}; if(!rec) return;
  const blob=new Blob([JSON.stringify({type:'beginner-board', v:1, name:rec.name, pages:rec.pages})],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(rec.name||'whiteboard').replace(/[\\/:*?"<>|]+/g,'-').trim()+'.board.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function importFile(){ const i=document.createElement('input'); i.type='file'; i.accept='.json,application/json';
  i.onchange=async()=>{ const f=i.files[0]; if(!f) return; try{ const j=JSON.parse(await f.text()); if(j.type!=='beginner-board'||!Array.isArray(j.pages)) throw 0;
      await saveNow(); useRecord({id:'b'+Date.now().toString(36), name:j.name||f.name, pages:j.pages, pi:0}); lastSig=''; await saveNow(); panel(); typeof toast==='function'&&toast('⬆ បានបើក «'+boardName+'»'); }
    catch(e){ typeof toast==='function'&&toast('⚠️ ឯកសារនេះមិនមែនជាក្ដារខៀនទេ'); } };
  i.click(); }
addEventListener('pagehide', ()=>{ if(saveT) saveNow(); });
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden' && saveT) saveNow(); });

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
  if(mod && (k==='s'||k==='S')){ e.preventDefault(); lastSig=''; saveNow(); return; }
  if(mod && (k==='o'||k==='O')){ e.preventDefault(); panel(); return; }
  if(mod||e.altKey) return;
  if(sel && (k==='Delete'||k==='Backspace')){ e.preventDefault(); delSel(); return; }
  if(sel && /^Arrow/.test(k)){ e.preventDefault(); const n=e.shiftKey?20:4; nudge(k==='ArrowLeft'?-n:k==='ArrowRight'?n:0, k==='ArrowUp'?-n:k==='ArrowDown'?n:0); return; }
  if(sel && (k==='+'||k==='=')){ e.preventDefault(); scaleSel(1.1); return; }
  if(sel && (k==='-'||k==='_')){ e.preventDefault(); scaleSel(1/1.1); return; }
  const map={l:'line',v:'sel',p:'pen',h:'hl',t:'text',e:'eraser'};
  if(map[k.toLowerCase()]){ e.preventDefault(); setTool(map[k.toLowerCase()]); return; }
  if(k==='Escape'){ e.preventDefault(); if(fontOpen){ fontMenu(false); return; } if(el.querySelector('#wbPanel')){ panelClose(); return; } if(sel){ deselect(); return; } close(); return; }
  if(k==='PageDown'||k==='ArrowRight'||k==='ArrowDown'){ e.preventDefault(); page(1); return; }
  if(k==='PageUp'||k==='ArrowLeft'||k==='ArrowUp'){ e.preventDefault(); page(-1); return; }
}, true);

addEventListener('paste', e=>{ if(!el) return; const t=e.target; if(t && t.tagName==='TEXTAREA' && el.contains(t)) return;
  const fs=[...(e.clipboardData&&e.clipboardData.files||[])]; if(fs.length){ e.preventDefault(); addImages(fs); } });

window.Board = { lineOpt, font:setFont, fontMenu:()=>fontMenu(), image:pickImages, panel, panelClose, newBoard, openBoard, renameId, delBoard, rename, exportFile, importFile, save:()=>{ lastSig=''; return saveNow(); }, editSel, delSel, scaleSel, open, close, isOpen, tool:setTool, color:setColor, width:setWidth, tsize:setSize, bold:setBold, trace:setTrace, bg:setBg, page, addPage, undo, redo, clear, png };
})();
