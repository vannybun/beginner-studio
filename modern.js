// =====================================================================
//  modern.js — ✨ ម៉ូតទំនើប ២០ សម្រាប់ប័ណ្ណសរសើរ (គ្រប់កន្លែង)
//  CertModern.L = [{id, n, pal:[ចំណងជើង, ពណ៌រង]}] • CertModern.paint(ctx, id, W, H) គូរផ្ទៃ/ស៊ុម (គ្មានអក្សរ)
//  CertModern.url(id, W, H) → dataURL (cache) សម្រាប់ប័ណ្ណ HTML • កណ្តាលប័ណ្ណរក្សាពណ៌ភ្លឺ ដើម្បីអក្សរងាយអាន
// =====================================================================
(function(){
const L=[
  {id:'m01', n:'អូរ៉ូរ៉ា', pal:['#6d28d9','#0d9488']},
  {id:'m02', n:'ក្រុមហ៊ុនខៀវ', pal:['#1e3a8a','#2563eb']},
  {id:'m03', n:'ខ្មៅមាសប្រណីត', pal:['#8a6412','#b8860b']},
  {id:'m04', n:'ត្រីកោណបៃតងខៀវ', pal:['#0f766e','#0891b2']},
  {id:'m05', n:'រង្វង់ចម្រុះ', pal:['#c2410c','#e11d48']},
  {id:'m06', n:'ឆ្នូតទ្រេត', pal:['#1e293b','#b45309']},
  {id:'m07', n:'រលកខៀវ', pal:['#0369a1','#0891b2']},
  {id:'m08', n:'ឆកោណបច្ចេកវិទ្យា', pal:['#0e3a6b','#0284c7']},
  {id:'m09', n:'កុមារពណ៌ស្រាល', pal:['#db2777','#7c3aed']},
  {id:'m10', n:'ខ្សែបូត្បូងបៃតង', pal:['#065f46','#b7791f']},
  {id:'m11', n:'បន្ទាត់សាមញ្ញ', pal:['#111827','#e11d48']},
  {id:'m12', n:'ស៊ុមថ្ងៃលិច', pal:['#be185d','#ea580c']},
  {id:'m13', n:'ថ្មម៉ាប', pal:['#44403c','#a16207']},
  {id:'m14', n:'ណេអុង', pal:['#7e22ce','#0891b2']},
  {id:'m15', n:'បូហាវស៍', pal:['#1d4ed8','#dc2626']},
  {id:'m16', n:'ស្លឹកឈើ', pal:['#166534','#4d7c0f']},
  {id:'m17', n:'ក្រដាសកាត់ស្វាយ', pal:['#5b21b6','#7c3aed']},
  {id:'m18', n:'ឆ្នូតព្រួញ', pal:['#115e59','#0f766e']},
  {id:'m19', n:'ចំណុចហាហ្វតូន', pal:['#9d174d','#c026d3']},
  {id:'m20', n:'រាជក្រហមមាស', pal:['#7f1d1d','#b8860b']},
];
let seed=1; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
const lg=(x,x0,y0,x1,y1,st)=>{ const g=x.createLinearGradient(x0,y0,x1,y1); st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c)); return g; };
function rr(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
function poly(x,pts,col){ x.fillStyle=col; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); }
function circ(x,X,Y,r,col){ x.fillStyle=col; x.beginPath(); x.arc(X,Y,r,0,Math.PI*2); x.fill(); }
function card(x,W,H,m,r,a){ x.save(); x.shadowColor='rgba(0,0,0,.18)'; x.shadowBlur=W*.02; x.shadowOffsetY=W*.004; rr(x,m,m,W-2*m,H-2*m,r); x.fillStyle=`rgba(255,255,255,${a==null?.94:a})`; x.fill(); x.restore(); }
// draw for corners in all four orientations
function four(x,W,H,fn){ [[1,1,0,0],[-1,1,W,0],[1,-1,0,H],[-1,-1,W,H]].forEach(([sx,sy,tx,ty],i)=>{ x.save(); x.translate(tx,ty); x.scale(sx,sy); fn(i); x.restore(); }); }

function paint(x, id, W, H){ const u=Math.min(W,H)/100; seed=7+(+String(id).slice(1)||1)*131;
  x.save(); x.fillStyle='#ffffff'; x.fillRect(0,0,W,H);
  switch(id){
  case 'm01': { x.fillStyle=lg(x,0,0,W,H,['#ede9fe','#ccfbf1']); x.fillRect(0,0,W,H);
    [[0,0,'rgba(124,58,237,.55)'],[W,0,'rgba(13,148,136,.5)'],[0,H,'rgba(14,165,233,.45)'],[W,H,'rgba(236,72,153,.45)']].forEach(([a,b,c])=>{ const g=x.createRadialGradient(a,b,0,a,b,W*.42); g.addColorStop(0,c); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,W,H); });
    card(x,W,H,5*u,4*u,.9); break; }
  case 'm02': { x.fillStyle='#f8fafc'; x.fillRect(0,0,W,H); x.fillStyle=lg(x,0,0,0,H,['#1e3a8a','#2563eb']); x.fillRect(0,0,6*u,H);
    poly(x,[[W*.62,0],[W,0],[W,H*.34]],'#1e3a8a'); poly(x,[[W*.72,0],[W,0],[W,H*.22]],'#3b82f6'); poly(x,[[W*.82,0],[W,0],[W,H*.12]],'#93c5fd');
    poly(x,[[W,H],[W*.8,H],[W,H*.7]],'rgba(37,99,235,.15)');
    x.strokeStyle='#1e3a8a'; x.lineWidth=.35*u; x.strokeRect(10*u,5*u,W-15*u,H-10*u); break; }
  case 'm03': { x.fillStyle='#111111'; x.fillRect(0,0,W,H); const g=lg(x,0,0,W,H,['#fffaf0','#f6ecd4']); x.fillStyle=g; x.fillRect(5*u,5*u,W-10*u,H-10*u);
    x.strokeStyle=lg(x,0,0,W,0,['#b8860b','#f7d774','#b8860b']); x.lineWidth=.9*u; x.strokeRect(7*u,7*u,W-14*u,H-14*u); x.lineWidth=.25*u; x.strokeRect(8.6*u,8.6*u,W-17.2*u,H-17.2*u);
    four(x,W,H,()=>{ x.fillStyle='#c9a227'; x.beginPath(); x.moveTo(5*u,5*u); x.lineTo(16*u,5*u); x.lineTo(5*u,16*u); x.fill(); }); break; }
  case 'm04': { x.fillStyle='#f0fdfa'; x.fillRect(0,0,W,H); const cs=['#0f766e','#14b8a6','#0891b2','#5eead4','#134e4a','#22d3ee'];
    four(x,W,H,(i)=>{ if(i===1||i===2) return; const s=34*u; for(let a=0;a<4;a++) for(let b=0;b<4-a;b++){ const X=a*s/4, Y=b*s/4, d=s/4; poly(x,[[X,Y],[X+d,Y],[X,Y+d]],cs[(a*3+b)%6]); if(a+b<3) poly(x,[[X+d,Y],[X+d,Y+d],[X,Y+d]],cs[(a+b*2+1)%6]); } });
    x.strokeStyle='#0f766e'; x.lineWidth=.3*u; x.strokeRect(6*u,6*u,W-12*u,H-12*u); break; }
  case 'm05': { x.fillStyle='#fffbf5'; x.fillRect(0,0,W,H); x.globalAlpha=.85;
    circ(x,0,0,26*u,'#fb923c'); circ(x,14*u,-4*u,16*u,'#f43f5e'); circ(x,-2*u,18*u,12*u,'#fde047');
    circ(x,W,H,28*u,'#f43f5e'); circ(x,W-18*u,H+2*u,14*u,'#fb923c'); circ(x,W+2*u,H-20*u,12*u,'#a855f7');
    circ(x,W-6*u,6*u,6*u,'#fde047'); circ(x,8*u,H-7*u,5*u,'#38bdf8'); x.globalAlpha=1; break; }
  case 'm06': { x.fillStyle='#fffdf7'; x.fillRect(0,0,W,H); const band=(y0,h)=>{ x.save(); x.beginPath(); x.rect(0,y0,W,h); x.clip(); x.fillStyle='#1e293b'; x.fillRect(0,y0,W,h); x.fillStyle='#d4a017'; for(let a=-H;a<W+H;a+=5*u){ x.beginPath(); x.moveTo(a,y0); x.lineTo(a+2*u,y0); x.lineTo(a+2*u-h,y0+h); x.lineTo(a-h,y0+h); x.fill(); } x.restore(); };
    band(0,6*u); band(H-6*u,6*u); x.strokeStyle='#1e293b'; x.lineWidth=.3*u; x.strokeRect(5*u,9*u,W-10*u,H-18*u); break; }
  case 'm07': { x.fillStyle='#f0f9ff'; x.fillRect(0,0,W,H); const wave=(y0,amp,f,col,dir)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(0,dir<0?0:H); for(let a=0;a<=W;a+=W/80) x.lineTo(a,y0+amp*Math.sin(a/W*Math.PI*f)); x.lineTo(W,dir<0?0:H); x.closePath(); x.fill(); };
    wave(10*u,3*u,2.2,'#bae6fd',-1); wave(7*u,2.5*u,3,'#38bdf8',-1); wave(4*u,2*u,2.6,'#0369a1',-1);
    wave(H-10*u,3*u,2.4,'#bae6fd',1); wave(H-7*u,2.5*u,3.2,'#38bdf8',1); wave(H-4*u,2*u,2,'#0369a1',1); break; }
  case 'm08': { x.fillStyle=lg(x,0,0,W,H,['#0b1f3a','#0e3a6b']); x.fillRect(0,0,W,H); const s=4*u, hh=s*Math.sqrt(3);
    x.strokeStyle='rgba(56,189,248,.5)'; x.lineWidth=.18*u; for(let r=0;r*hh/2<H+hh;r++) for(let c=0;c*s*3<W+s*3;c++){ const X=c*s*3+(r%2)*s*1.5, Y=r*hh/2; x.beginPath(); for(let k=0;k<6;k++){ const a=Math.PI/3*k; x.lineTo(X+s*Math.cos(a),Y+s*Math.sin(a)); } x.closePath(); x.stroke(); }
    card(x,W,H,4.5*u,2*u,.96); x.strokeStyle='#0284c7'; x.lineWidth=.3*u; rr(x,6*u,6*u,W-12*u,H-12*u,1.5*u); x.stroke(); break; }
  case 'm09': { x.fillStyle='#fff7fb'; x.fillRect(0,0,W,H); const cs=['#f9a8d4','#c4b5fd','#93c5fd','#86efac','#fde68a','#fdba74'];
    for(let i=0;i<120;i++){ const X=rnd()*W, Y=rnd()*H; if(X>12*u&&X<W-12*u&&Y>12*u&&Y<H-12*u) continue; x.fillStyle=cs[i%6]; if(i%3) circ(x,X,Y,(.6+rnd()*1.2)*u,cs[i%6]); else { x.save(); x.translate(X,Y); x.rotate(rnd()*3); x.fillRect(-1.2*u,-.4*u,2.4*u,.8*u); x.restore(); } }
    x.strokeStyle='#f472b6'; x.lineWidth=.6*u; x.setLineDash([2*u,1.4*u]); rr(x,6*u,6*u,W-12*u,H-12*u,4*u); x.stroke(); x.setLineDash([]); break; }
  case 'm10': { x.fillStyle='#fbfdf9'; x.fillRect(0,0,W,H); const rib=(c1,c2,o)=>{ poly(x,[[0,o],[o,0],[o+8*u,0],[0,o+8*u]],c1); poly(x,[[0,o+9.5*u],[o+9.5*u,0],[o+11*u,0],[0,o+11*u]],c2); };
    x.save(); rib('#065f46','#d4a017',16*u); x.restore(); x.save(); x.translate(W,H); x.rotate(Math.PI); rib('#065f46','#d4a017',16*u); x.restore();
    x.strokeStyle='#065f46'; x.lineWidth=.3*u; x.strokeRect(5*u,5*u,W-10*u,H-10*u); x.strokeStyle='#d4a017'; x.lineWidth=.15*u; x.strokeRect(6.2*u,6.2*u,W-12.4*u,H-12.4*u); break; }
  case 'm11': { x.fillStyle='#ffffff'; x.fillRect(0,0,W,H); x.fillStyle='#e11d48'; x.fillRect(5*u,5*u,1*u,H-10*u);
    x.strokeStyle='#111827'; x.lineWidth=.15*u; x.strokeRect(5*u,5*u,W-10*u,H-10*u); x.strokeRect(6.4*u,6.4*u,W-12.8*u,H-12.8*u);
    x.fillStyle='#111827'; [[W-5*u,5*u],[W-5*u,H-5*u]].forEach(([a,b])=>x.fillRect(a-1*u,b-1*u,2*u,2*u)); break; }
  case 'm12': { const g=lg(x,0,0,W,H,['#f97316','#ec4899','#8b5cf6']); x.fillStyle=g; x.fillRect(0,0,W,H); x.fillStyle='#fffaf5'; rr(x,4*u,4*u,W-8*u,H-8*u,4*u); x.fill();
    x.strokeStyle=g; x.lineWidth=.3*u; rr(x,6.2*u,6.2*u,W-12.4*u,H-12.4*u,2.6*u); x.stroke(); break; }
  case 'm13': { x.fillStyle='#fbfaf8'; x.fillRect(0,0,W,H); x.lineCap='round';
    for(let i=0;i<26;i++){ x.strokeStyle=`rgba(120,113,108,${.06+rnd()*.12})`; x.lineWidth=(.1+rnd()*.35)*u; x.beginPath(); let X=rnd()*W, Y=rnd()*H; x.moveTo(X,Y); for(let k=0;k<4;k++){ X+=(rnd()-.5)*W*.5; Y+=(rnd()-.3)*H*.35; x.quadraticCurveTo(X+(rnd()-.5)*30*u,Y+(rnd()-.5)*30*u,X,Y); } x.stroke(); }
    x.strokeStyle=lg(x,0,0,W,0,['#a16207','#facc15','#a16207']); x.lineWidth=.6*u; x.strokeRect(4.5*u,4.5*u,W-9*u,H-9*u); x.lineWidth=.15*u; x.strokeRect(6*u,6*u,W-12*u,H-12*u); break; }
  case 'm14': { x.fillStyle='#0f0a1f'; x.fillRect(0,0,W,H); x.save(); x.shadowBlur=2*u;
    [['#ec4899',3*u],['#22d3ee',4.6*u]].forEach(([c,m])=>{ x.shadowColor=c; x.strokeStyle=c; x.lineWidth=.45*u; rr(x,m,m,W-2*m,H-2*m,3*u); x.stroke(); }); x.restore();
    card(x,W,H,6.6*u,2.4*u,.97); break; }
  case 'm15': { x.fillStyle='#fbf7ee'; x.fillRect(0,0,W,H); circ(x,8*u,8*u,9*u,'#dc2626'); x.fillStyle='#1d4ed8'; x.fillRect(W-17*u,0,17*u,12*u);
    x.fillStyle='#facc15'; x.beginPath(); x.moveTo(0,H); x.arc(0,H,16*u,-Math.PI/2,0); x.closePath(); x.fill(); x.fillStyle='#111827'; x.fillRect(W-14*u,H-3*u,14*u,3*u); circ(x,W-8*u,H-12*u,4*u,'#1d4ed8');
    x.fillStyle='#111827'; x.fillRect(19*u,3*u,.6*u,8*u); x.strokeStyle='#111827'; x.lineWidth=.25*u; x.strokeRect(4*u,4*u,W-8*u,H-8*u); break; }
  case 'm16': { x.fillStyle='#f7fbf3'; x.fillRect(0,0,W,H); const leaf=(X,Y,l,a,c)=>{ x.save(); x.translate(X,Y); x.rotate(a); x.fillStyle=c; x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(l*.5,-l*.32,l,0); x.quadraticCurveTo(l*.5,l*.32,0,0); x.fill(); x.strokeStyle='rgba(255,255,255,.6)'; x.lineWidth=.15*u; x.beginPath(); x.moveTo(0,0); x.lineTo(l*.9,0); x.stroke(); x.restore(); };
    four(x,W,H,(i)=>{ if(i===1||i===2) return; const cs=['#166534','#4d7c0f','#65a30d','#15803d','#84cc16']; for(let k=0;k<9;k++) leaf(2*u,2*u,(11+rnd()*9)*u,(k/8)*Math.PI/2*.92+.05,cs[k%5]); });
    x.strokeStyle='#4d7c0f'; x.lineWidth=.25*u; x.strokeRect(5*u,5*u,W-10*u,H-10*u); break; }
  case 'm17': { x.fillStyle='#faf5ff'; x.fillRect(0,0,W,H); const cs=['#ddd6fe','#a78bfa','#7c3aed','#5b21b6'];
    four(x,W,H,(i)=>{ if(i===1||i===2) return; cs.forEach((c,k)=>{ const r=(34-k*7)*u; x.save(); x.shadowColor='rgba(76,29,149,.3)'; x.shadowBlur=1.2*u; x.shadowOffsetY=.4*u; x.fillStyle=c; x.beginPath(); x.moveTo(0,0); x.lineTo(r,0); x.bezierCurveTo(r*.7,r*.25,r*.25,r*.7,0,r); x.closePath(); x.fill(); x.restore(); }); });
    x.strokeStyle='#7c3aed'; x.lineWidth=.2*u; rr(x,5*u,5*u,W-10*u,H-10*u,2*u); x.stroke(); break; }
  case 'm18': { x.fillStyle='#f5fbfa'; x.fillRect(0,0,W,H); const chev=(y0,h,cs)=>{ const s=h; for(let a=-s;a<W+s;a+=s){ cs.forEach((c,k)=>{ const yy=y0+k*h/cs.length; poly(x,[[a,yy],[a+s/2,yy+h/cs.length*.9],[a+s,yy],[a+s,yy+h/cs.length*.5],[a+s/2,yy+h/cs.length*1.4],[a,yy+h/cs.length*.5]],c); }); } };
    chev(0,6*u,['#115e59','#14b8a6']); chev(H-6*u,6*u,['#14b8a6','#115e59']); x.strokeStyle='#115e59'; x.lineWidth=.25*u; x.strokeRect(5*u,9*u,W-10*u,H-18*u); break; }
  case 'm19': { x.fillStyle='#fff7fb'; x.fillRect(0,0,W,H); const s=1.8*u;
    for(let Y=0;Y<H;Y+=s) for(let X=0;X<W;X+=s){ const d=Math.min(Math.hypot(X,Y),Math.hypot(W-X,H-Y))/(W*.42); const r=s*.48*(1-d); if(r>.05*u) circ(x,X,Y,r,d<.5?'#c026d3':'#f0abfc'); }
    x.strokeStyle='#9d174d'; x.lineWidth=.3*u; x.strokeRect(5*u,5*u,W-10*u,H-10*u); break; }
  case 'm20': { x.fillStyle=lg(x,0,0,W,H,['#7f1d1d','#991b1b','#7f1d1d']); x.fillRect(0,0,W,H); x.fillStyle='#fffaf0'; x.fillRect(4.5*u,4.5*u,W-9*u,H-9*u);
    x.strokeStyle='#d4a017'; x.lineWidth=.5*u; x.strokeRect(6*u,6*u,W-12*u,H-12*u);
    four(x,W,H,()=>{ x.strokeStyle='#d4a017'; x.lineWidth=.45*u; x.beginPath(); x.moveTo(6*u,18*u); x.lineTo(6*u,6*u); x.lineTo(18*u,6*u); x.stroke(); x.lineWidth=.25*u; x.beginPath(); x.arc(6*u,6*u,6*u,0,Math.PI/2); x.stroke(); x.beginPath(); x.arc(6*u,6*u,3.6*u,0,Math.PI/2); x.stroke(); circ(x,6*u,6*u,1.2*u,'#d4a017'); }); break; }
  }
  x.restore(); }
const C={};
function url(id, W, H){ const k=id+W+'x'+H; if(C[k]) return C[k]; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; paint(cv.getContext('2d'), id, W, H); return C[k]=cv.toDataURL('image/jpeg',.86); }
window.CertModern = { L, paint, url, has:id=>L.some(m=>m.id===id), get:id=>L.find(m=>m.id===id) };
})();
