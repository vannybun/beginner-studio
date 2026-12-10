// =====================================================================
//  honor.js — 🏆 តារាងកិត្តិយស (Honor Roll poster: weekly or monthly)
//  • ប្រភព៖ 📝 ពិន្ទុប្រចាំខែ • 💪 រៀនច្រើនម៉ោង • 💰 រកលុយពីការរៀន (សប្តាហ៍/ខែ) • ✋ ជ្រើសដោយដៃ
//  • ម៉ូត ១១ (ក្បាច់ខ្មែរ មាស • ក្រណាត់ខៀវ • ផ្កាឈូក • បារ៉ូក…) × ប្លង់ ៣ (វេទិកា • ក្រឡា • បញ្ជី) × បញ្ឈរ/ផ្តេក
//  • រូបក្បាច់៖ honor-art/*.webp • ការកំណត់រក្សាទុកក្នុង c.honorCfg • ទាញយក PNG / បោះពុម្ព A4
// =====================================================================
(function(){
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const MK=['មករា','កុម្ភៈ','មីនា','មេសា','ឧសភា','មិថុនា','កក្កដា','សីហា','កញ្ញា','តុលា','វិច្ឆិកា','ធ្នូ'];
const MEN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const KD = n => String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
const dk = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D = k => new Date(k+'T12:00:00');
const mon = d => { d=new Date(d); d.setDate(d.getDate()-(d.getDay()+6)%7); return dk(d); };
const addD = (k,n) => { const d=D(k); d.setDate(d.getDate()+n); return dk(d); };
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'')+'honor-art/';
const KH='"Kantumruy Pro","Battambang",sans-serif', TT='"Moul","Koulen","Kantumruy Pro",serif', SER='Georgia,"Times New Roman",serif';

/* ---------- 🎨 ម៉ូត (styles) ---------- */
// bg: image | [gradient colors]  • co: corner art (drawn top-left, mirrored to the others) • ct: tint (null = original colour)
// mand: watermark mandala • dv: divider art • dark: light text on dark background • ink: [title, text, accent, soft]
const STY=[
  {id:'royal', n:'👑 រាជមាស', bg:'bg1', co:'c4', dv:'d1', dark:1, ink:['#f8d77a','#ffffff','#e0b44c','rgba(255,255,255,.08)'], line:'#d4a73f', mand:'m2', ma:.06, mt:'#f8d77a'},
  {id:'damask', n:'💙 ក្រណាត់ខៀវ', bg:'bg2', co:'c2', dv:'d1', dark:1, ink:['#ffe08a','#ffffff','#f1c453','rgba(255,255,255,.1)'], line:'#f1c453'},
  {id:'naga', n:'🐉 ក្បាច់នាគ', bg:['#fffaf0','#f8ecd2'], co:'c3', dv:'d1', ink:['#7a1f12','#3b2412','#c2902f','rgba(194,144,47,.1)'], line:'#c2902f', mand:'m2', ma:.07},
  {id:'gold', n:'✨ មាសបុរាណ', bg:['#ffffff','#fbf6ea'], co:'c1', dv:'d1', ink:['#8a5a12','#2b2115','#c79a3a','rgba(199,154,58,.1)'], line:'#c79a3a'},
  {id:'kbach', n:'🏯 ក្បាច់ភ្ញី', bg:['#fdf8ee','#f3e6c8'], co:'c7', dv:'d1', ink:['#5c3a0a','#2d1f0e','#b8862b','rgba(184,134,43,.1)'], line:'#b8862b', mand:'m5', ma:.05, mt:'#b8862b'},
  {id:'lotus', n:'🪷 ឈូកខៀវខ្ចី', bg:['#f0fbfb','#d9f2f2'], co:'c5', ct:'#0e8f98', dv:'d1', dt:'#0e8f98', ink:['#065f66','#123236','#0e9aa4','rgba(14,154,164,.1)'], line:'#0e9aa4', mand:'m1', ma:.1},
  {id:'pink', n:'🌸 ឈូកផ្កាឈូក', bg:['#fff5fb','#fde3f2'], co:'c6', ct:'#c04ec9', dv:'d1', dt:'#c04ec9', ink:['#8e1f8f','#3d1640','#d35ed8','rgba(211,94,216,.1)'], line:'#d35ed8', mand:'m4', ma:.12},
  {id:'green', n:'🌿 បៃតងក្បាច់', bg:['#f4fbf4','#e0f2e1'], co:'c7', ct:'#0b8a33', dv:'d1', dt:'#0b8a33', ink:['#075a22','#14301c','#109a3f','rgba(16,154,63,.1)'], line:'#109a3f', mand:'m5', ma:.09},
  {id:'indigo', n:'🔷 ស្វាយខៀវ', bg:['#f5f5ff','#e3e3ff'], co:'c2', ct:'#5058e8', dv:'d1', dt:'#5058e8', ink:['#2d2f9e','#1c1d4a','#5a5cf2','rgba(90,92,242,.1)'], line:'#5a5cf2', mand:'m3', ma:.1},
  {id:'baroque', n:'🏛 បារ៉ូកខៀវ', bg:['#ffffff','#eef3ff'], co:'b2', dv:'d2', ink:['#0b2a8f','#14213d','#1d3fb3','rgba(29,63,179,.08)'], line:'#1d3fb3', cosz:.34},
  {id:'rose', n:'🌹 កុលាបខៀវ', bg:['#fbfcff','#e9effd'], co:null, dv:'d2', top:'b3', ink:['#0b2a8f','#14213d','#2348c4','rgba(35,72,196,.08)'], line:'#2348c4', frame2:1},
  {id:'navygold', n:'🌙 ខៀវបារ៉ូកមាស', bg:'bg1', co:'b2', ct:'#e6bd5c', dv:'d2', dt:'#e6bd5c', dark:1, ink:['#f6d27a','#ffffff','#e6bd5c','rgba(255,255,255,.08)'], line:'#e6bd5c', cosz:.34},
];
const LAY=[['podium','🏆 វេទិកា','លេខ ១–៣ ធំ + បញ្ជី'],['grid','🔲 ក្រឡា','កាតរូបថតស្មើគ្នា'],['list','📜 បញ្ជី','ជួរៗ ច្រើននាក់']];
const SRC=[['score','📝 ពិន្ទុប្រចាំខែ'],['busy','💪 រៀនច្រើនម៉ោង'],['rich','💰 រកលុយពីការរៀន'],['manual','✋ ជ្រើសដោយដៃ']];
const DEF={sty:'royal', lay:'podium', src:'score', per:'m', key:'', n:10, ori:'p', title:'តារាងកិត្តិយស', titleEn:'Honor Roll', head:'', sub:'', note:'សូមអបអរសាទរ! ខិតខំរៀនបន្តទៀត 👏', showV:1, sig:1, man:[]};

/* ---------- 🖼 images (cached) + tint ---------- */
const IMG={};
const img = src => IMG[src] || (IMG[src]=new Promise(r=>{ if(!src) return r(null); const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=src; }));
const art = k => k ? img(BASE+k+'.webp') : Promise.resolve(null);
const TC={};
function tint(im, col){ if(!im||!col) return im; const k=im.src+col; if(TC[k]) return TC[k];
  const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation='source-in'; x.fillStyle=col; x.fillRect(0,0,c.width,c.height); return TC[k]=c; }

/* ---------- 📊 data ---------- */
const me = () => (window.Auth&&Auth.user())||{};
function cfgOf(c){ return {...DEF, ...((c&&c.honorCfg)||{})}; }
function periodsOf(per){ const now=new Date();
  if(per==='w'){ const cw=mon(now); return [...Array(12)].map((_,i)=>addD(cw,-7*i)); }
  return [...Array(12)].map((_,i)=>{ const d=new Date(now.getFullYear(), now.getMonth()-i, 15); return dk(d).slice(0,7); }); }
function perLabel(per, key){ if(!key) return ''; if(per==='w'){ const a=D(key), b=D(addD(key,6)); return `សប្តាហ៍ទី ${a.getDate()}/${a.getMonth()+1} – ${b.getDate()}/${b.getMonth()+1}/${b.getFullYear()}`; }
  const [y,m]=key.split('-'); return `ខែ${MK[+m-1]} ឆ្នាំ${y}`; }
function perEn(per, key){ if(!key) return ''; if(per==='w') return 'Week of '+D(key).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); const [y,m]=key.split('-'); return MEN[+m-1]+' '+y; }
function keyOf(c, K){ if(K.src==='score'){ const ms=(Class._months&&Class._months(c))||[]; return K.key&&ms.includes(K.key)?K.key:(ms[ms.length-1]||dk(new Date()).slice(0,7)); }
  const L=periodsOf(K.per); return L.includes(K.key)?K.key:(K.per==='w'?L[1]:L[0]); }
const fmtT = s => window.Cert&&Cert._fmtT ? Cert._fmtT(s) : Math.round((s||0)/3600)+' ម៉ោង';
const riel = n => Math.round(n||0).toLocaleString('en-US')+'៛';
function rows(c, K){ const key=keyOf(c,K), N=K.n; let R=[];
  if(K.src==='score'){ const res=(Class._results?Class._results(c,key):[]).filter(r=>r.t!=null); R=res.map(r=>({s:r.s, rk:r.rank, v:`${+r.t.toFixed(2)} ពិន្ទុ • ${Math.round(r.p)}%`})); }
  else if(K.src==='manual'){ R=(K.man||[]).map(id=>c.students.find(s=>s.id===id)).filter(Boolean).map((s,i)=>({s, rk:i+1, v:''})); }
  else if(window.Cert&&Cert._vals){ const p={y:K.per, key}; const L=Cert._vals(c, K.src, p); L.forEach((x,i)=>{ x.rk = i&&L[i-1].v===x.v ? L[i-1].rk : i+1; }); R=L.map(x=>({s:x.s, rk:x.rk, v:K.src==='busy'?'រៀនបាន '+fmtT(x.v):'រកបាន '+riel(x.v)})); }
  return {key, R:R.slice(0,N)}; }
function autoSub(c, K, key){ const P=K.src==='score'?'m':K.per; const lbl=perLabel(P,key);
  return {score:'លទ្ធផលសិក្សាប្រចាំ'+lbl, busy:'សិស្សឧស្សាហ៍រៀនច្រើនម៉ោងជាងគេ • '+lbl, rich:'សិស្សប្រឹងរៀនរកលុយបានច្រើនជាងគេ • '+lbl, manual:lbl}[K.src]; }

/* ---------- ✏️ canvas helpers ---------- */
function fit(x, t, max, font, size){ let s=size; do{ x.font=font.replace('#',s); if(x.measureText(t).width<=max) break; s-=2; }while(s>10); return s; }
function txt(x, t, X, Y, max, font, size, col, al){ if(!t) return; fit(x,t,max,font,size); x.fillStyle=col; x.textAlign=al||'center'; x.fillText(t,X,Y); }
function rr(x, X, Y, w, h, r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
const MED=[null,['#fde68a','#d97706','#92400e'],['#f1f5f9','#94a3b8','#475569'],['#fed7aa','#c2410c','#7c2d12']];
async function face(x, s, X, Y, r, st, rk){ const im=s.photo?await img(s.photo):null, m=MED[rk];
  x.save(); x.beginPath(); x.arc(X,Y,r+r*.09,0,Math.PI*2); const g=x.createLinearGradient(X-r,Y-r,X+r,Y+r); g.addColorStop(0,m?m[0]:st.ink[2]); g.addColorStop(1,m?m[1]:st.line); x.fillStyle=g; x.shadowColor='rgba(0,0,0,.28)'; x.shadowBlur=r*.25; x.shadowOffsetY=r*.06; x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(X,Y,r,0,Math.PI*2); x.clip();
  if(im){ const k=Math.max(2*r/im.width, 2*r/im.height); x.drawImage(im, X-im.width*k/2, Y-im.height*k/2, im.width*k, im.height*k); }
  else { const g2=x.createLinearGradient(X-r,Y-r,X+r,Y+r); g2.addColorStop(0, s.g==='F'?'#db2777':'#2563eb'); g2.addColorStop(1, s.g==='F'?'#f9a8d4':'#38bdf8'); x.fillStyle=g2; x.fillRect(X-r,Y-r,2*r,2*r);
    const ini=(s.name||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(''); x.fillStyle='#fff'; x.font=`700 ${Math.round(r*.72)}px ${KH}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(ini,X,Y+r*.04); x.textBaseline='alphabetic'; }
  x.restore(); }
function badge(x, rk, X, Y, r, st){ const m=MED[rk]; x.save(); x.beginPath(); x.arc(X,Y,r,0,Math.PI*2); const g=x.createLinearGradient(X,Y-r,X,Y+r); g.addColorStop(0,m?m[0]:st.ink[2]); g.addColorStop(1,m?m[1]:st.line); x.fillStyle=g; x.shadowColor='rgba(0,0,0,.3)'; x.shadowBlur=6; x.fill(); x.restore();
  x.lineWidth=Math.max(2,r*.12); x.strokeStyle='#fff'; x.beginPath(); x.arc(X,Y,r*.84,0,Math.PI*2); x.stroke();
  x.fillStyle=m?m[2]:'#fff'; x.font=`800 ${Math.round(r*1.05)}px ${SER}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(rk,X,Y+r*.06); x.textBaseline='alphabetic'; }

/* ---------- 🖌 draw the poster ---------- */
async function draw(c, K, scale){ const st=STY.find(s=>s.id===K.sty)||STY[0], P=K.ori!=='l', W=P?1240:1754, H=P?1754:1240, S=scale||1;
  const cv=document.createElement('canvas'); cv.width=Math.round(W*S); cv.height=Math.round(H*S); const x=cv.getContext('2d'); x.scale(S,S);
  try{ await Promise.all([document.fonts.load(`40px "Moul"`,'តារាង'), ...['400','600','700'].map(w=>document.fonts.load(`${w} 40px "Kantumruy Pro"`,'កិត្តិយស'))]); }catch(e){}
  const [bg, co, dv, md, bt, tp, bd] = await Promise.all([typeof st.bg==='string'?art(st.bg):null, art(st.co), art(st.dv), art(st.mand), art(st.bot), art(st.top), art(st.band)]);
  // background
  if(bg){ const k=Math.max(W/bg.width,H/bg.height); x.drawImage(bg,(W-bg.width*k)/2,(H-bg.height*k)/2,bg.width*k,bg.height*k); }
  else { const g=x.createLinearGradient(0,0,W*.3,H); g.addColorStop(0,st.bg[0]); g.addColorStop(1,st.bg[1]); x.fillStyle=g; x.fillRect(0,0,W,H); }
  if(st.dark){ const g=x.createRadialGradient(W/2,H*.18,50,W/2,H*.4,H*.8); g.addColorStop(0,'rgba(255,255,255,.10)'); g.addColorStop(1,'rgba(0,0,0,.18)'); x.fillStyle=g; x.fillRect(0,0,W,H); }
  if(md){ x.save(); x.globalAlpha=st.ma||.08; const m=st.mt?tint(md,st.mt):md, z=Math.min(W,H)*.92; x.drawImage(m,(W-z)/2,H*.56-z/2,z,z); x.restore(); }
  // frame lines
  x.strokeStyle=st.line; x.lineWidth=5; x.strokeRect(34,34,W-68,H-68); x.lineWidth=1.6; x.strokeRect(48,48,W-96,H-96);
  if(st.frame2){ x.lineWidth=1; x.strokeRect(56,56,W-112,H-112); }
  // corners
  if(co){ const im=st.ct?tint(co,st.ct):co, z=Math.min(W,H)*(st.cosz||.27), h=z*(co.height/co.width);
    [[1,1,0,0],[-1,1,W,0],[1,-1,0,H],[-1,-1,W,H]].forEach(([sx,sy,tx,ty])=>{ x.save(); x.translate(tx,ty); x.scale(sx,sy); x.drawImage(im,22,22,z,h); x.restore(); }); }
  if(tp){ const z=P?W*.74:W*.5, h=z*tp.height/tp.width; x.save(); x.globalAlpha=.22; x.drawImage(tp,(W-z)/2,(P?120:90)-h*.18,z,h); x.restore(); }
  if(bd){ const z=W*.78, h=z*bd.height/bd.width; x.save(); x.globalAlpha=.9; x.drawImage(bd,(W-z)/2,64,z,h); x.translate(W/2,H-64); x.scale(1,-1); x.drawImage(bd,-z/2,0,z,h); x.restore(); }
  if(bt){ const im=st.bt?tint(bt,st.bt):bt, z=W*.5, h=z*bt.height/bt.width; x.save(); x.globalAlpha=.85; x.drawImage(im,(W-z)/2,H-58-h,z,h); x.restore(); }
  // header
  const cn=c?c.name:'', head=K.head||('កម្មវិធីគ្រប់គ្រងថ្នាក់រៀន • ថ្នាក់ '+cn), key=keyOf(c,K), sub=K.sub||autoSub(c,K,key), top=P?150:118, cw=W-360;
  txt(x, head, W/2, top, cw, `600 #px ${KH}`, 30, st.ink[1]);
  x.save(); x.shadowColor=st.dark?'rgba(0,0,0,.45)':'rgba(0,0,0,.12)'; x.shadowBlur=10; x.shadowOffsetY=4; txt(x, K.title, W/2, top+(P?118:100), cw, `#px ${TT}`, P?92:80, st.ink[0]); x.restore();
  txt(x, K.titleEn, W/2, top+(P?184:156), cw, `italic 600 #px ${SER}`, P?40:34, st.ink[2]);
  let y=top+(P?206:176); if(dv){ const im=st.dt?tint(dv,st.dt):dv, z=P?440:400, h=z*dv.height/dv.width; x.drawImage(im,(W-z)/2,y,z,h); y+=h+14; } else y+=24;
  if(sub){ x.font=`600 30px ${KH}`; const tw=Math.min(cw, x.measureText(sub).width+70); rr(x,(W-tw)/2,y,tw,54,27); x.fillStyle=st.ink[2]; x.fill(); txt(x, sub, W/2, y+37, tw-40, `600 #px ${KH}`, 28, st.dark?'#1c1206':'#fff'); y+=54; }
  // body
  const {R}=rows(c,K), bx=P?90:130, bw=W-2*bx, by=y+(P?40:28), foot=P?320:255, bh=H-foot-by;
  if(!R.length){ txt(x,'មិនទាន់មានទិន្នន័យសម្រាប់រយៈពេលនេះ',W/2,by+bh/2,bw,`600 #px ${KH}`,36,st.ink[1]); }
  else if(K.lay==='podium') await lPodium(x,R,bx,by,bw,bh,st,K,P);
  else if(K.lay==='grid') await lGrid(x,R,bx,by,bw,bh,st,K);
  else await lList(x,R,bx,by,bw,bh,st,K,P);
  // footer — kept inside the area the corner ornaments leave free
  const d=new Date(), fy=H-foot, lineY=H-(P?215:190), X1=P?W/2-300:W/2-430, X2=P?W/2+300:W/2+430, bwid=P?330:360;
  txt(x, K.note, W/2, P?fy+30:lineY+6, P?W-600:470, `600 #px ${KH}`, 28, st.ink[2]);
  const ln=X=>{ x.save(); x.strokeStyle=st.ink[2]; x.globalAlpha=.7; x.lineWidth=1.5; x.beginPath(); x.moveTo(X-bwid/2+20,lineY); x.lineTo(X+bwid/2-20,lineY); x.stroke();
    x.fillStyle=st.ink[2]; [X-bwid/2+20,X+bwid/2-20].forEach(px=>{ x.beginPath(); x.arc(px,lineY,3.5,0,Math.PI*2); x.fill(); }); x.restore(); };
  txt(x, `ថ្ងៃទី ${KD(d.getDate())} ខែ${MK[d.getMonth()]} ឆ្នាំ ${KD(d.getFullYear())}`, X1, lineY-14, bwid, `600 #px ${KH}`, 24, st.ink[1]); ln(X1);
  txt(x, d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}), X1, lineY+32, bwid, `italic #px ${SER}`, 20, st.ink[2]);
  if(K.sig&&window.Auth&&Auth.sigOf){ const su=Auth.sigOf(me().id); const si=su&&await img(su); if(si){ const h=P?70:62, w=Math.min(bwid-40,h*si.width/si.height); x.save(); if(st.dark) x.filter='invert(1) brightness(1.6)'; x.drawImage(si,X2-w/2,lineY-h-2,w,h); x.restore(); } }
  ln(X2); txt(x, me().name||'គ្រូបង្រៀន', X2, lineY+32, bwid, `700 #px ${KH}`, 24, st.ink[1]); txt(x, 'គ្រូបង្រៀន • Teacher', X2, lineY+58, bwid, `#px ${KH}`, 18, st.ink[2]);
  return cv; }

function nameLines(x, r, X, Y, w, st, K, big, sm){ txt(x, r.s.name, X, Y, w, `700 #px ${KH}`, big, st.ink[1]);
  let y=Y; if(r.s.latin){ y+=sm*1.15; txt(x, r.s.latin, X, y, w, `600 #px ${SER}`, sm*.8, st.ink[2]); }
  if(K.showV&&r.v){ y+=sm*1.3; txt(x, r.v, X, y, w, `600 #px ${KH}`, sm*.82, st.ink[1]); } }
function card(x, X, Y, w, h, st, hi){ x.save(); rr(x,X,Y,w,h,Math.min(26,h*.18)); x.fillStyle=st.dark?'rgba(255,255,255,.10)':'rgba(255,255,255,.78)'; x.shadowColor='rgba(0,0,0,.16)'; x.shadowBlur=14; x.shadowOffsetY=5; x.fill(); x.restore();
  rr(x,X,Y,w,h,Math.min(26,h*.18)); x.lineWidth=hi?3:1.4; x.strokeStyle=hi?st.ink[2]:(st.dark?'rgba(255,255,255,.25)':st.ink[3].replace(/[\d.]+\)$/,'.45)')); x.stroke(); }
async function lPodium(x,R,bx,by,bw,bh,st,K,P){ const T=R.slice(0,3), rest=R.slice(3), ph=rest.length?Math.min(P?600:500, bh*.6):Math.min(bh, P?760:620), base=by+ph, k=ph/600;
  const pos=[[0,.5,.30],[1,.18,.22],[2,.82,.16]].filter(p=>T[p[0]]);
  for(const [i,fx,hh] of pos){ const r=T[i], X=bx+bw*fx, big=i===0, rad=(big?116:94)*Math.min(1.15,k)*(P?1:.9), pw=bw*.28, pt=base-ph*hh, nameH=(r.s.latin?34:0)+(K.showV&&r.v?34:0)+40;
    x.save(); const g=x.createLinearGradient(0,pt,0,base); g.addColorStop(0,st.ink[3].replace(/[\d.]+\)$/,'.55)')); g.addColorStop(1,st.ink[3]); x.fillStyle=g; rr(x,X-pw/2,pt,pw,base-pt,16); x.fill();
    x.lineWidth=2; x.strokeStyle=st.ink[3].replace(/[\d.]+\)$/,'.8)'); x.stroke(); x.restore();
    txt(x, KD(r.rk), X, pt+(base-pt)*.5+24, pw, `#px ${TT}`, Math.min(64,(base-pt)*.55), st.ink[2]);
    const Y=pt-nameH-22-rad; await face(x, r.s, X, Y, rad, st, Math.min(r.rk,3));
    x.font=`${Math.round(rad*.5)}px serif`; x.textAlign='center'; x.fillText(['🥇','🥈','🥉'][Math.min(2,r.rk-1)]||'🏅', X+rad*.8, Y-rad*.6);
    nameLines(x, r, X, Y+rad+46, pw+40, st, K, big?36:31, big?28:26); }
  if(!rest.length) return;
  const y0=base+22, h=by+bh-y0, cols=rest.length>4||(!P&&rest.length>1)?2:1, rowsN=Math.ceil(rest.length/cols), rh=Math.min(92,(h-(rowsN-1)*10)/rowsN), cw=(bw-(cols-1)*20)/cols;
  for(let i=0;i<rest.length;i++){ const r=rest[i], c=Math.floor(i/rowsN), ro=i%rowsN, X=bx+c*(cw+20), Y=y0+ro*(rh+10); await row(x,r,X,Y,cw,rh,st,K); } }
async function row(x,r,X,Y,w,h,st,K){ card(x,X,Y,w,h,st,r.rk<=3); const br=h*.26, fr=h*.36; badge(x,r.rk,X+br+14,Y+h/2,br,st); await face(x,r.s,X+2*br+24+fr,Y+h/2,fr,st,0);
  const tx=X+2*br+34+2*fr+14, tw=w-(tx-X)-16, two=K.showV&&r.v&&w>520;
  txt(x, r.s.name, tx, Y+h/2+(r.s.latin&&!two?-2:h*.12), two?tw*.58:tw, `700 #px ${KH}`, Math.min(32,h*.38), st.ink[1], 'left');
  if(r.s.latin&&!two) txt(x, r.s.latin, tx, Y+h/2+h*.3, tw, `600 #px ${SER}`, Math.min(20,h*.22), st.ink[2], 'left');
  if(two) txt(x, r.v, X+w-20, Y+h/2+h*.1, tw*.42, `600 #px ${KH}`, Math.min(24,h*.27), st.ink[2], 'right');
  else if(K.showV&&r.v&&!r.s.latin) txt(x, r.v, tx, Y+h/2+h*.32, tw, `600 #px ${KH}`, Math.min(20,h*.22), st.ink[2], 'left'); }
async function lGrid(x,R,bx,by,bw,bh,st,K){ const n=R.length, cols=n<=2?n:n<=4?2:n<=9?3:n<=16?4:5, rowsN=Math.ceil(n/cols), gap=22, cw=(bw-(cols-1)*gap)/cols, ch=Math.min(cw*1.3,(bh-(rowsN-1)*gap)/rowsN);
  const y0=by+(bh-(rowsN*ch+(rowsN-1)*gap))/2;
  for(let i=0;i<n;i++){ const r=R[i], ro=Math.floor(i/cols), inRow=Math.min(cols,n-ro*cols), off=(bw-(inRow*cw+(inRow-1)*gap))/2, X=bx+off+(i%cols)*(cw+gap), Y=y0+ro*(ch+gap);
    card(x,X,Y,cw,ch,st,r.rk<=3); const rad=Math.min(cw*.3,ch*.27); await face(x,r.s,X+cw/2,Y+ch*.1+rad,rad,st,Math.min(r.rk,4)>3?0:r.rk); badge(x,r.rk,X+cw/2+rad*.78,Y+ch*.1+rad*.25,Math.max(16,rad*.3),st);
    nameLines(x,r,X+cw/2,Y+ch*.1+2*rad+ch*.13,cw-24,st,K,Math.min(32,ch*.1),Math.min(26,ch*.085)); } }
async function lList(x,R,bx,by,bw,bh,st,K,P){ const n=R.length, cols=n>(P?10:5)?2:1, rowsN=Math.ceil(n/cols), gap=n>8?8:12, rh=Math.min(120,(bh-(rowsN-1)*gap)/rowsN), cw=(bw-(cols-1)*20)/cols, y0=by+(bh-(rowsN*rh+(rowsN-1)*gap))/2;
  for(let i=0;i<n;i++){ const c=Math.floor(i/rowsN), ro=i%rowsN; await row(x,R[i],bx+c*(cw+20),y0+ro*(rh+gap),cw,rh,st,K); } }

/* ---------- 👩‍🏫 teacher tab ---------- */
let TAB=null, HT=null;
function tab(el, c){ TAB={el,c}; const K=cfgOf(c), key=keyOf(c,K), ms=(Class._months&&Class._months(c))||[];
  const pers=K.src==='score'?ms.slice().reverse():periodsOf(K.per);
  el.innerHTML=`<div class="panel hn"><div class="hn-h"><h3 class="sec" style="margin:0">🏆 តារាងកិត្តិយស</h3><span class="note">បង្កើតផ្ទាំងកិត្តិយសប្រចាំសប្តាហ៍ ឬប្រចាំខែ — ជ្រើសម៉ូត ប្លង់ និងចំនួនសិស្ស តាមចិត្ត • ទាញយក ឬបោះពុម្ពបិទផ្សាយក្នុងថ្នាក់</span></div>
    <div class="hn-g"><div class="hn-set">
      <div class="hn-l">① ប្រភពចំណាត់ថ្នាក់</div><div class="hn-seg">${SRC.map(([k,l])=>`<button class="${K.src===k?'on':''}" onclick="Honor.set('src','${k}')">${l}</button>`).join('')}</div>
      ${K.src==='score'||K.src==='manual'?'':`<div class="hn-l">② រយៈពេល</div><div class="hn-seg">${[['w','📅 ប្រចាំសប្តាហ៍'],['m','🗓 ប្រចាំខែ']].map(([k,l])=>`<button class="${K.per===k?'on':''}" onclick="Honor.set('per','${k}')">${l}</button>`).join('')}</div>`}
      ${K.src==='manual'?`<div class="hn-l">② ជ្រើសសិស្ស <small>(ចុចតាមលំដាប់ ១, ២, ៣…)</small> <a href="#" onclick="Honor.set('man',[]);return false">✕ សម្អាត</a></div><div class="hn-man">${c.students.map(s=>{ const i=(K.man||[]).indexOf(s.id); return `<button class="${i>=0?'on':''}" onclick="Honor.man('${s.id}')">${i>=0?`<b>${i+1}</b>`:''}${esc(s.name)}</button>`; }).join('')||'<span class="note">គ្មានសិស្ស</span>'}</div>
        <div class="hn-l">📅 រយៈពេល (សម្រាប់ចំណងជើងរង)</div><div class="hn-seg">${[['w','សប្តាហ៍'],['m','ខែ']].map(([k,l])=>`<button class="${K.per===k?'on':''}" onclick="Honor.set('per','${k}')">${l}</button>`).join('')}</div>`:''}
      ${pers.length?`<select class="cl-in hn-sel" onchange="Honor.set('key',this.value)">${pers.map(k=>`<option value="${k}" ${k===key?'selected':''}>${esc(perLabel(K.src==='score'?'m':K.per,k))}</option>`).join('')}</select>`:(K.src==='score'?'<p class="note">⚠️ មិនទាន់មានពិន្ទុប្រចាំខែ — ដាក់ពិន្ទុក្នុង ✏️ ដាក់ពិន្ទុ ជាមុនសិន</p>':'')}
      <div class="hn-l">③ ចំនួនសិស្ស</div><div class="hn-seg">${[3,5,6,8,10,12,15,20].map(n=>`<button class="${K.n===n?'on':''}" onclick="Honor.set('n',${n})">${n}</button>`).join('')}</div>
      <div class="hn-l">④ ម៉ូត</div><div class="hn-sty">${STY.map(s=>{ const b=typeof s.bg==='string'?`url(${BASE+s.bg}.webp) center/cover`:`linear-gradient(135deg,${s.bg[0]},${s.bg[1]})`; return `<button class="${K.sty===s.id?'on':''}" onclick="Honor.set('sty','${s.id}')"><i style="background:${b}"><em style="${!s.co?'display:none':s.ct?`background:${s.ct};-webkit-mask:url(${BASE+s.co}.webp) left top/contain no-repeat;mask:url(${BASE+s.co}.webp) left top/contain no-repeat`:`background:url(${BASE+s.co}.webp) left top/contain no-repeat`}"></em><u style="background:${s.ink[0]}"></u></i><span>${s.n}</span></button>`; }).join('')}</div>
      <div class="hn-l">⑤ ប្លង់ • ទិស</div><div class="hn-seg">${LAY.map(([k,l,d])=>`<button title="${d}" class="${K.lay===k?'on':''}" onclick="Honor.set('lay','${k}')">${l}</button>`).join('')}</div>
      <div class="hn-seg">${[['p','▯ បញ្ឈរ A4'],['l','▭ ផ្តេក A4']].map(([k,l])=>`<button class="${K.ori===k?'on':''}" onclick="Honor.set('ori','${k}')">${l}</button>`).join('')}</div>
      <details class="hn-tx"><summary>⑥ ✏️ កែអត្ថបទ</summary>
        ${[['title','ចំណងជើង'],['titleEn','ចំណងជើង (English)'],['head','បន្ទាត់ខាងលើ (ទទេ = ឈ្មោះថ្នាក់)'],['sub','ចំណងជើងរង (ទទេ = ស្វ័យប្រវត្តិ)'],['note','ពាក្យលើកទឹកចិត្ត (ខាងក្រោម)']].map(([k,l])=>`<label class="me-f"><span>${l}</span><input class="cl-in" value="${esc(K[k])}" oninput="Honor.txt('${k}',this.value)"></label>`).join('')}
        <label class="row" style="gap:6px"><input type="checkbox" ${K.showV?'checked':''} onchange="Honor.set('showV',this.checked?1:0)"> បង្ហាញពិន្ទុ / ម៉ោង / លុយ</label>
        <label class="row" style="gap:6px"><input type="checkbox" ${K.sig?'checked':''} onchange="Honor.set('sig',this.checked?1:0)"> ✍️ ហត្ថលេខាគ្រូ</label>
        <button class="btn ghost sm" onclick="Honor.reset()">↺ អត្ថបទលំនាំដើម</button></details>
    </div><div class="hn-pv"><div class="hn-img ${K.ori==='l'?'l':''}" id="hnBox"><p class="note">⏳ កំពុងរៀបចំ…</p></div>
      <div class="row hn-act"><button class="btn teal" onclick="Honor.png()">⬇ ទាញយក PNG</button><button class="btn sun" onclick="Honor.print()">🖨 បោះពុម្ព A4</button><button class="btn ghost" onclick="Honor.big()">🔍 មើលធំ</button></div></div></div></div>`;
  prev(); }
function prev(){ clearTimeout(prev.t); prev.t=setTimeout(async()=>{ if(!TAB) return; const cv=await draw(TAB.c, cfgOf(TAB.c), .5), b=document.getElementById('hnBox'); if(b) b.innerHTML=`<img src="${cv.toDataURL('image/jpeg',.85)}" alt="honor roll">`; },120); }
function save(){ if(window.Class&&Class._save) Class._save(); }
function set(k, v){ const c=TAB.c; c.honorCfg={...cfgOf(c), [k]:v}; if(k==='src'||k==='per') c.honorCfg.key=''; if(k==='src'&&v==='manual'&&!(c.honorCfg.man||[]).length) c.honorCfg.n=Math.max(c.honorCfg.n,3); save(); tab(TAB.el, c); }
function txtSet(k, v){ const c=TAB.c; c.honorCfg={...cfgOf(c), [k]:v}; clearTimeout(txtSet.t); txtSet.t=setTimeout(save,600); prev(); }
function man(id){ const c=TAB.c, K=cfgOf(c), L=(K.man||[]).slice(), i=L.indexOf(id); i>=0?L.splice(i,1):L.push(id); c.honorCfg={...K, man:L, n:Math.max(K.n, L.length>20?20:K.n)}; if(L.length>K.n) c.honorCfg.n=[3,5,6,8,10,12,15,20].find(n=>n>=L.length)||20; save(); tab(TAB.el,c); }
function fname(){ const K=cfgOf(TAB.c); return `តារាងកិត្តិយស_${(TAB.c.name||'').replace(/\s+/g,'_')}_${keyOf(TAB.c,K)}.png`; }
async function png(){ const cv=await draw(TAB.c, cfgOf(TAB.c), 1.5); const a=document.createElement('a'); a.href=cv.toDataURL('image/png'); a.download=fname(); document.body.appendChild(a); a.click(); a.remove(); }
async function print(){ const K=cfgOf(TAB.c), cv=await draw(TAB.c, K, 1.5); $('#printArea').innerHTML=`<style>@page{size:A4 ${K.ori==='l'?'landscape':'portrait'};margin:0}</style><img src="${cv.toDataURL('image/jpeg',.92)}" style="width:100%;display:block">`; setTimeout(()=>window.print(),300); }
async function big(){ const cv=await draw(TAB.c, cfgOf(TAB.c), 1); modal(`<div class="hn-big"><img src="${cv.toDataURL('image/jpeg',.9)}" alt=""><div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn teal" onclick="Honor.png()">⬇ PNG</button><button class="btn sun" onclick="Honor.print()">🖨 បោះពុម្ព</button></div></div>`); document.getElementById('modal').classList.add('xwide'); }
function reset(){ const c=TAB.c; c.honorCfg={...cfgOf(c)}; ['title','titleEn','head','sub','note'].forEach(k=>c.honorCfg[k]=DEF[k]); save(); tab(TAB.el,c); }

window.Honor = { tab, draw, set, txt:txtSet, man, png, print, big, reset, STY, LAY };
})();
