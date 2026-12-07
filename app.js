import {config} from './firebase-config.js';
const $=id=>document.getElementById(id);
let auth,sdk;
$('preview').onclick=()=>location.href='./demo.html';
$('togglePassword').onclick=()=>{const p=$('password');p.type=p.type==='password'?'text':'password';};
$('loginForm').onsubmit=async e=>{
 e.preventDefault();const id=$('idPetugas').value.trim().toLowerCase(),pw=$('password').value;
 $('password').value='';$('message').textContent='';
 if(id!=='petugas-demo'||config.projectId!=='si-pena-umak-test'){ $('message').textContent='Gunakan ID petugas-demo khusus TEST.';return; }
 $('loginButton').disabled=true;$('message').textContent='Menghubungkan ke Firebase TEST…';
 try{
  if(!auth){const a=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js');sdk=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');const instance=a.getApps().find(x=>x.name==='si-pena-test')||a.initializeApp(config,'si-pena-test');const candidate=sdk.getAuth(instance);await sdk.setPersistence(candidate,sdk.inMemoryPersistence);auth=candidate;}
  const r=await sdk.signInWithEmailAndPassword(auth,'petugas-demo@example.com',pw);
  const token=await r.user.getIdTokenResult();
  if(r.user.email!=='petugas-demo@example.com'||token.claims.aud!==config.projectId)throw Error('identity');
  $('sessionId').textContent=id;$('sessionMessage').textContent='Autentikasi Firebase TEST berhasil. Role, wilayah, perubahan password awal dan akses database belum diaktifkan.';
  $('message').textContent='';$('loginPanel').hidden=true;$('sessionPanel').hidden=false;
 }catch(err){if(auth)await sdk.signOut(auth).catch(()=>{});const messages={'auth/invalid-credential':'ID atau password tidak sesuai.','auth/operation-not-allowed':'Metode Email/Password belum aktif.','auth/network-request-failed':'Koneksi Firebase gagal.','auth/invalid-api-key':'Konfigurasi API key TEST tidak valid.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.'};$('message').textContent=messages[err.code]||'Login TEST gagal. Periksa konfigurasi atau koneksi SDK.';}
 finally{$('loginButton').disabled=false;}
};
$('logoutButton').onclick=async()=>{try{if(auth)await sdk.signOut(auth);$('sessionPanel').hidden=true;$('loginPanel').hidden=false;$('message').textContent='Berhasil keluar.';}catch{$('sessionMessage').textContent='Gagal keluar. Tutup tab untuk mengakhiri sesi uji.';}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
