// =====================================================================
//  owner.js — 🔑 «ពាក្យសម្ងាត់ម្ចាស់» : only the owner can make someone an Admin
//  • The owner's passphrase → (PBKDF2, 600,000 rounds) → an Ed25519 signing key. The passphrase and the
//    private key are never saved anywhere; only the PUBLIC key is published, in config.js (BS_OWNER_PUB).
//  • Every Admin account carries a signature (u.osig) made with that key over its id + username + password-hash.
//    Every device checks the signature against BS_OWNER_PUB. Nobody can forge one without the passphrase,
//    even with full write access to the data — and changing an Admin's password hash breaks its signature.
//  • Before BS_OWNER_PUB is set (bootstrap), the ID list in config.js (BS_ADMIN_IDS) is used instead.
// =====================================================================
(function(){
const PK8='302e020100300506032b657004220420';          // PKCS#8 header for a raw Ed25519 seed
const SALT='beginner-studio-owner-v1|vannybun.github.io/beginner-studio', ROUNDS=600000;
const te=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)));
const b64u2hex=s=>hex(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0)));
const pub=()=>String(window.BS_OWNER_PUB||'').trim().toLowerCase();
const ids=()=>Array.isArray(window.BS_ADMIN_IDS)?window.BS_ADMIN_IDS.filter(Boolean):[];
const payload=u=>`bs-admin-v1|${u.id}|${u.username||''}|${u.hash||''}`;
const tag=u=>payload(u)+'#'+(u.osig||'');
const OK=new Set();                 // verified "payload#sig" strings
let pubKey=null, supported=null, mem=null, memTs=0;   // mem = owner key kept in memory for 10 minutes

async function support(){
  if(supported!=null) return supported;
  try{ await crypto.subtle.generateKey({name:'Ed25519'}, false, ['sign','verify']); supported=true; }catch(e){ supported=false; }
  return supported;
}
async function pk(){ if(!pubKey && pub()) pubKey=await crypto.subtle.importKey('raw', unhex(pub()), {name:'Ed25519'}, false, ['verify']); return pubKey; }
async function verify(u){
  if(!u || !u.osig || !pub()) return false;
  if(OK.has(tag(u))) return true;
  try{ const ok=await crypto.subtle.verify({name:'Ed25519'}, await pk(), unhex(u.osig), te.encode(payload(u))); if(ok) OK.add(tag(u)); return ok; }
  catch(e){ return false; }
}
// passphrase → {priv, pub}
async function derive(pass){
  if(!(await support())) throw new Error('Browser នេះចាស់ពេក (មិនស្គាល់ Ed25519) — សូមប្រើ Chrome/Edge ថ្មី');
  const base=await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const seed=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:te.encode(SALT), iterations:ROUNDS}, base, 256));
  const p8=new Uint8Array(48); p8.set(unhex(PK8)); p8.set(seed,16);
  const k=await crypto.subtle.importKey('pkcs8', p8, {name:'Ed25519'}, true, ['sign']);
  const j=await crypto.subtle.exportKey('jwk', k);
  return {priv:await crypto.subtle.importKey('pkcs8', p8, {name:'Ed25519'}, false, ['sign']), pub:b64u2hex(j.x)};
}
// unlock with the owner passphrase (checked against BS_OWNER_PUB); kept 10 minutes in memory
async function unlock(pass){
  if(mem && Date.now()-memTs<600000 && !pass) return mem;
  if(!pass) throw new Error('សូមវាយពាក្យសម្ងាត់ម្ចាស់');
  const k=await derive(pass);
  if(pub() && k.pub!==pub()) throw new Error('❌ ពាក្យសម្ងាត់ម្ចាស់មិនត្រឹមត្រូវ');
  mem=k; memTs=Date.now(); return k;
}
async function sign(u, pass){
  const k=await unlock(pass);
  u.osig=hex(await crypto.subtle.sign({name:'Ed25519'}, k.priv, te.encode(payload(u))));
  if(!pub() || k.pub===pub()) OK.add(tag(u));
  return k.pub;
}
// ---- used by auth.js (sync) ----
function isOK(u){
  if(!u || u.role!=='admin') return true;
  if(pub()) return OK.has(tag(u));
  const L=ids(); return !L.length || L.includes(u.id);       // bootstrap: ID list in config.js
}
const locked=()=>!!(pub() || ids().length);
const isOwner=u=>!!u && (ids().includes(u.id) || (pub() && isOK(u) && u.owner===true));
// verify every admin in the saved accounts (called by sync.js before the app starts)
async function init(){
  if(!pub()) return;
  try{ const A=JSON.parse(localStorage.getItem('beginner-studio-auth-v1')||'{}'); const us=(A.users||[]).filter(u=>u.role==='admin');
    const seen={}; (A.users||[]).forEach(u=>seen[u.id]=(seen[u.id]||0)+1);
    await Promise.all(us.filter(u=>seen[u.id]===1).map(verify)); }catch(e){ console.warn('owner.init',e); }
}
window.Owner={ init, isOK, verify, sign, unlock, derive, locked, isOwner, pub, support, forget:()=>{ mem=null; } };
})();
