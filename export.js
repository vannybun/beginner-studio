// =====================================================================
//  export.js — ⬇ ទាញយករូបភាពកម្រិតច្បាស់ និង 📄 PDF សម្រាប់ប័ណ្ណសរសើរទាំងអស់
//  CertExport.pdf([{url:jpegDataURL, w, h}], name) — PDF A4 ផ្តេក (រូបមួយទំព័រ) គ្មាន Library ខាងក្រៅ
//  CertExport.htmlCanvas(html, W, H, k) — បម្លែងប័ណ្ណ HTML → canvas (htmlimg.js)
//  CertExport.save(url|blob, name)
// =====================================================================
(function(){
const enc=new TextEncoder();
function b64bytes(u){ const b=atob(u.split(',')[1]); const a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }
function pdf(pages, name, land){
  const PW=land===false?595.28:841.89, PH=land===false?841.89:595.28, parts=[], offs=[]; let len=0;
  const push=x=>{ const b=typeof x==='string'?enc.encode(x):x; parts.push(b); len+=b.length; };
  const obj=(n,body)=>{ offs[n]=len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[\u0080-ÿ]/g,'')); // header
  const N=pages.length, kids=pages.map((_,i)=>`${3+i*3} 0 R`).join(' ');
  obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>push(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>`));
  pages.forEach((p,i)=>{ const pg=3+i*3, ct=pg+1, im=pg+2, img=b64bytes(p.url);
    const k=Math.min(PW/p.w, PH/p.h), w=p.w*k, h=p.h*k, x=(PW-w)/2, y=(PH-h)/2, cs=`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${i} Do Q`;
    obj(pg,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(ct,()=>{ push(`<< /Length ${cs.length} >>\nstream\n`); push(cs); push('\nendstream'); });
    obj(im,()=>{ push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); push(img); push('\nendstream'); }); });
  const n=3+N*3, x0=len; let xr=`xref\n0 ${n}\n0000000000 65535 f \n`; for(let i=1;i<n;i++) xr+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
  push(xr+`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${x0}\n%%EOF`);
  const blob=new Blob(parts,{type:'application/pdf'}); if(name) save(blob,name); return blob; }
function save(x, name){ const a=document.createElement('a'), u=typeof x==='string'?x:URL.createObjectURL(x); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); if(typeof x!=='string') setTimeout(()=>URL.revokeObjectURL(u),60000); }
const cv2jpeg=(cv,q)=>({url:cv.toDataURL('image/jpeg',q||.92), w:cv.width, h:cv.height});
let FONT=null;
async function htmlCanvas(html, W, H, k){
  if(!window.htmlToImage) throw new Error('htmlToImage missing');
  const box=document.createElement('div'); box.style.cssText=`position:fixed;left:-20000px;top:0;width:${W}px;height:${H}px;overflow:hidden;z-index:-1`; box.innerHTML=html; document.body.appendChild(box);
  const node=box.firstElementChild;
  try{ await Promise.all([...box.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{ im.onload=im.onerror=r; })));
    try{ await document.fonts.ready; }catch(e){}
    if(FONT==null){ try{ FONT=await htmlToImage.getFontEmbedCSS(node); }catch(e){ FONT=''; } }
    return await htmlToImage.toCanvas(node,{pixelRatio:k||3, width:W, height:H, canvasWidth:W, canvasHeight:H, fontEmbedCSS:FONT, cacheBust:false, skipAutoScale:true, style:{margin:'0',transform:'none'}});
  } finally { box.remove(); } }
function busy(on, msg){ let b=document.getElementById('cxBusy'); if(on){ if(!b){ b=document.createElement('div'); b.id='cxBusy'; b.style.cssText='position:fixed;inset:0;z-index:5000;display:grid;place-items:center;background:rgba(15,23,42,.35);font-family:var(--kh);color:#fff;font-size:18px'; document.body.appendChild(b); } b.innerHTML=`<div style="background:#0f766e;padding:16px 24px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3)">⏳ ${msg||'កំពុងរៀបចំ…'}</div>`; } else if(b) b.remove(); }
window.CertExport = { pdf, save, htmlCanvas, cv2jpeg, busy };
})();
