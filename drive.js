// =====================================================================
//  drive.js — ☁️ Backup ទិន្នន័យសាលាទៅ Google Drive របស់ Admin
//  • ប្រើ Google Identity Services (GIS) + Drive API (scope: drive.file)
//    → កម្មវិធីឃើញតែឯកសារដែលខ្លួនបង្កើតប៉ុណ្ណោះ មិនឃើញឯកសារផ្សេងក្នុង Drive ទេ
//  • ឯកសារ Backup ទៅក្នុង Folder «Beginner Class Backup» • ទុក ៣០ ចុងក្រោយ
//  • ត្រូវការ OAuth Client ID ក្នុង config.js → window.BS_DRIVE_CLIENT_ID
// =====================================================================
(function(){
const SCOPE='https://www.googleapis.com/auth/drive.file';
const FOLDER='Beginner Class Backup', KEEP=30, DAY=864e5;
const MK='beginner-studio-drive-v1';          // shared (synced): last backup info + auto setting
const API='https://www.googleapis.com/drive/v3', UP='https://www.googleapis.com/upload/drive/v3';
let tok=null, tokExp=0, tc=null, busy=false;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cid = () => (window.BS_DRIVE_CLIENT_ID||'').trim();
const meta = () => { try{ return JSON.parse(localStorage.getItem(MK)||'{}'); }catch(e){ return {}; } };
const setMeta = o => localStorage.setItem(MK, JSON.stringify(Object.assign(meta(), o)));
const say = m => (window.toast ? toast(m) : alert(m));
const isAdmin = () => !!(window.Auth && Auth.role && Auth.role()==='admin');
const when = ts => ts ? new Date(ts).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'}) : '—';

function loadGIS(){
  if(window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
  return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true;
    s.onload=()=>res(); s.onerror=()=>rej(new Error('មិនអាចទាញ Google Sign-in បាន — សូមពិនិត្យអ៊ីនធឺណិត')); document.head.appendChild(s); });
}
// must be called from a click (Google opens a popup)
async function token(){
  if(tok && Date.now()<tokExp-60000) return tok;
  if(!cid()) throw new Error('មិនទាន់កំណត់ Google Client ID ក្នុង config.js');
  await loadGIS();
  return new Promise((res,rej)=>{
    tc = google.accounts.oauth2.initTokenClient({ client_id:cid(), scope:SCOPE,
      callback:r=>{ if(r.error) return rej(new Error(r.error_description||r.error)); tok=r.access_token; tokExp=Date.now()+(+r.expires_in||3600)*1000; res(tok); },
      error_callback:e=>rej(new Error(e && e.type==='popup_closed' ? 'បានបិទផ្ទាំង Google' : (e && e.message) || 'Google sign-in failed')) });
    tc.requestAccessToken({prompt: meta().ok ? '' : 'consent'});
  });
}
async function api(url, opt){
  opt=opt||{}; opt.headers=Object.assign({Authorization:'Bearer '+tok}, opt.headers||{});
  const r=await fetch(url, opt);
  if(r.status===401){ tok=null; throw new Error('សិទ្ធិ Google ផុតកំណត់ — សូមចុចម្តងទៀត'); }
  if(!r.ok){ let m=''; try{ m=(await r.json()).error.message; }catch(e){} throw new Error('Drive '+r.status+(m?': '+m:'')); }
  return r;
}
async function folder(){
  const q=encodeURIComponent(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  const j=await (await api(`${API}/files?q=${q}&fields=files(id)&spaces=drive`)).json();
  if(j.files && j.files[0]) return j.files[0].id;
  const c=await (await api(`${API}/files?fields=id`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:FOLDER, mimeType:'application/vnd.google-apps.folder'})})).json();
  return c.id;
}
async function list(fid){
  const q=encodeURIComponent(`'${fid}' in parents and trashed=false`);
  const j=await (await api(`${API}/files?q=${q}&orderBy=createdTime desc&pageSize=100&fields=files(id,name,size,createdTime)`)).json();
  return j.files||[];
}
function snapshot(){
  const o={}; Object.keys(localStorage).filter(k=>k.startsWith('beginner-studio') && k!==MK && !k.endsWith('-session')).forEach(k=>o[k]=localStorage.getItem(k));
  return JSON.stringify({app:'beginner-studio', v:1, ts:Date.now(), data:o});
}

/* ---------- ⬆ backup now ---------- */
async function backup(){
  if(!isAdmin()) return say('⛔ សម្រាប់ Admin តែប៉ុណ្ណោះ');
  if(busy) return; busy=true; status('⏳ កំពុងភ្ជាប់ Google Drive…');
  try{
    await token(); setMeta({ok:1});
    // full school backup straight from Firebase (same as «☁️ Backup ពី Cloud»); offline/local → this device's data
    let body=null;
    if(window.Cloud && Cloud.has && Cloud.has() && Cloud.backup){ status('⏳ កំពុងទាញទិន្នន័យពី Cloud…'); const r=await Cloud.backup(null,true); if(!r||!r.blob) throw new Error('ទាញទិន្នន័យពី Cloud មិនបាន'); body=await r.blob.text(); }
    else body=snapshot();
    status('⏳ កំពុងផ្ទុកឡើង Google Drive…');
    const fid=await folder(), d=new Date(), p=n=>String(n).padStart(2,'0');
    const name=`beginner-class-backup-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.json`;
    const B='bsdrive'+Date.now();
    const mp=`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name, parents:[fid], mimeType:'application/json'})}\r\n--${B}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${B}--`;
    await api(`${UP}/files?uploadType=multipart&fields=id`, {method:'POST', headers:{'Content-Type':'multipart/related; boundary='+B}, body:mp});
    // keep only the newest KEEP backups
    const fs=(await list(fid)).filter(f=>/^beginner-class-backup-/.test(f.name));
    for(const f of fs.slice(KEEP)) await api(`${API}/files/${f.id}`, {method:'DELETE'}).catch(()=>{});
    const u=Auth.user ? Auth.user() : null;
    setMeta({last:Date.now(), by:u?u.name:'', size:body.length, n:Math.min(fs.length,KEEP)});
    status(''); say('✅ បាន Backup ទៅ Google Drive ('+(body.length/1024).toFixed(0)+' KB)');
    document.querySelectorAll('.drv-remind').forEach(e=>e.remove());
  }catch(e){ console.warn(e); status('❌ '+e.message); }
  finally{ busy=false; refreshPanel(); }
}

/* ---------- 📋 list + ⬇ restore ---------- */
async function browse(){
  if(!isAdmin()) return say('⛔ សម្រាប់ Admin តែប៉ុណ្ណោះ');
  status('⏳ កំពុងបើក Google Drive…');
  try{
    await token(); setMeta({ok:1}); const fs=await list(await folder()); status('');
    window.modal && modal(`<h3>☁️ Backup ក្នុង Google Drive (${fs.length})</h3>
      ${fs.length?`<div class="cl-tablewrap" style="max-height:55vh"><table class="cl-table"><thead><tr><th>#</th><th class="l">ពេលវេលា</th><th>ទំហំ</th><th></th></tr></thead><tbody>
      ${fs.map((f,i)=>`<tr><td>${i+1}</td><td class="l">${when(Date.parse(f.createdTime))}</td><td>${f.size?(f.size/1024).toFixed(0)+' KB':''}</td>
        <td><button class="btn ghost sm" onclick="Drive._restore('${f.id}','${esc(f.name)}')">↩️ Restore</button></td></tr>`).join('')}</tbody></table></div>`
      :'<p class="km">មិនទាន់មាន Backup ទេ</p>'}
      <p class="note">⚠️ Restore = ជំនួសទិន្នន័យទាំងអស់ (គណនី ថ្នាក់ ពិន្ទុ លុយ…) ដោយ Backup ដែលជ្រើស។ ទិន្នន័យថ្មីជាងនោះនឹងបាត់។ គួរ Backup ឥឡូវសិន មុន Restore។</p>`);
  }catch(e){ console.warn(e); status('❌ '+e.message); }
}
async function restoreId(id, name){
  try{ await token(); const t=await (await api(`${API}/files/${id}?alt=media`)).text();
    window.closeModal && closeModal(); Auth.restoreAll(new File([t], name, {type:'application/json'})); }
  catch(e){ console.warn(e); say('❌ '+e.message); }
}

/* ---------- 🖥 admin panel + reminder ---------- */
function status(m){ const el=document.getElementById('drvSt'); if(el) el.textContent=m; else if(m && /^❌/.test(m)) say(m); }
function refreshPanel(){ const el=document.getElementById('drvPanel'); if(el) el.outerHTML=panel(); }
function panel(){
  const M=meta(), auto=M.auto!==false, old=!M.last || Date.now()-M.last>DAY;
  if(!cid()) return `<div class="panel" id="drvPanel"><h3 class="sec">☁️ Backup ទៅ Google Drive</h3>
    <p class="km">⚙️ មិនទាន់ភ្ជាប់ Google Drive — ត្រូវដាក់ <b>Google OAuth Client ID</b> ក្នុងឯកសារ <code>config.js</code> (<code>window.BS_DRIVE_CLIENT_ID</code>)។ មើលការណែនាំក្នុង README.md។</p></div><div style="height:14px"></div>`;
  return `<div class="panel" id="drvPanel"><h3 class="sec">☁️ Backup ទៅ Google Drive</h3>
    <p class="km">Backup ចុងក្រោយ៖ <b style="color:${old?'#dc2626':'#0f766e'}">${when(M.last)}</b>${M.by?' • ដោយ '+esc(M.by):''}${M.size?' • '+(M.size/1024).toFixed(0)+' KB':''}</p>
    <div class="row"><button class="btn teal" onclick="Drive.backup()">☁️ Backup ទៅ Drive ឥឡូវ</button><button class="btn ghost" onclick="Drive.browse()">📋 មើល / Restore ពី Drive</button></div>
    <label class="row" style="margin-top:10px;gap:6px"><input type="checkbox" ${auto?'checked':''} onchange="Drive._auto(this.checked)"> 🔔 រំលឹក Admin ឱ្យ Backup រៀងរាល់ថ្ងៃ (ពេលចូលប្រព័ន្ធ)</label>
    <div class="note" id="drvSt" style="min-height:1.2em"></div>
    <p class="note">🔒 ឯកសារទុកក្នុង Folder «${FOLDER}» ក្នុង Google Drive របស់គណនី Google ដែលអ្នកជ្រើស • ទុក ${KEEP} ច្បាប់ចុងក្រោយ • កម្មវិធីមើលឃើញតែឯកសារ Backup ខ្លួនឯងប៉ុណ្ណោះ។ Backup មានព័ត៌មានសិស្ស — កុំ Share Folder នេះ។</p></div><div style="height:14px"></div>`;
}
// called after an admin logs in: a one-tap reminder (Google needs a click to open its popup)
function remind(){
  if(!cid() || !isAdmin()) return; const M=meta();
  if(M.auto===false || (M.last && Date.now()-M.last<DAY) || document.querySelector('.drv-remind')) return;
  const b=document.createElement('div'); b.className='drv-remind';
  b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:900;background:#0f766e;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center;font-size:14px';
  b.innerHTML=`<span>☁️ ${M.last?'មិនបាន Backup ទៅ Drive '+Math.floor((Date.now()-M.last)/DAY)+' ថ្ងៃហើយ':'មិនទាន់ Backup ទៅ Google Drive'}</span>
    <button class="btn sun sm" onclick="Drive.backup()">Backup ឥឡូវ</button><button class="btn ghost sm" style="color:#fff" onclick="this.parentNode.remove()">✕</button>`;
  document.body.appendChild(b);
}
window.Drive = { backup, browse, panel, remind, _restore:restoreId, _auto:v=>{ setMeta({auto:!!v}); } };
})();
