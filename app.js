import {config} from './firebase-config.js';
const $=id=>document.getElementById(id);
let auth,sdk,db,fs;
const roles={super_admin:"Super Admin",tim_digitalisasi:"Tim Teknis Digital",pimpinan:"Pimpinan",verifikator:"Verifikator",petugas_lapangan:"Petugas Lapangan"};
const modules=["Dashboard","Data Master","Objek Binaan","Pendataan","Pembinaan","Jadwal Kunjungan","Monitoring","Verifikasi dan Evaluasi","Laporan","Manajemen Pengguna","Pengaturan Sistem","Profil Saya"];
const matrix={super_admin:"TTTTTTTTTTTM",tim_digitalisasi:"TTTTTTTTTTTM",pimpinan:"LLLLLLLLL--M",verifikator:"LLLLLLLVL--M",petugas_lapangan:"BBBOOOBBB--M"};
$('preview').onclick=()=>location.href='./demo.html';
$('togglePassword').onclick=()=>{const p=$('password');p.type=p.type==='password'?'text':'password';};
$('loginForm').onsubmit=async e=>{
 e.preventDefault();const id=$('idPetugas').value.trim().toLowerCase(),pw=$('password').value;
 $('password').value='';$('message').textContent='';
 if(id!=='petugas-demo'||config.projectId!=='si-pena-umak-test'){ $('message').textContent='Gunakan ID petugas-demo khusus TEST.';return; }
 $('loginButton').disabled=true;$('message').textContent='Menghubungkan ke Firebase TEST…';
 try{
  if(!auth||!db){const a=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js');sdk=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');const instance=a.getApps().find(x=>x.name==='si-pena-test')||a.initializeApp(config,'si-pena-test');const candidate=sdk.getAuth(instance);await sdk.setPersistence(candidate,sdk.browserSessionPersistence);auth=candidate;fs=await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js");db=fs.getFirestore(instance);}
  const r=await sdk.signInWithEmailAndPassword(auth,'petugas-demo@example.com',pw);
  const token=await r.user.getIdTokenResult();
  if(r.user.email!=='petugas-demo@example.com'||token.claims.aud!==config.projectId)throw Error('identity');
  const snap=await fs.getDocFromServer(fs.doc(db,'users',r.user.uid));
  const profile=snap.data();
  if(!snap.exists()||!profile||profile.aktif!==true||profile.idPetugas!==id||typeof profile.nama!=='string'||!Object.hasOwn(roles,profile.role)||typeof profile.wajibGantiPassword!=='boolean')throw Error('profile');
  if(profile.wajibGantiPassword===false){if(profile.role!=='petugas_lapangan'||!Array.isArray(profile.wilayahBinaan)||!profile.wilayahBinaan.length)throw Error('profile');location.replace('./dashboard-test.html');return;}
  $('sessionId').textContent=id;
  $('sessionMessage').textContent='Identitas Firestore: '+profile.nama+' | '+roles[profile.role]+'. '+(profile.wajibGantiPassword?'Penggantian password awal wajib. Akses operasional dikunci.':'Akun aktif. Akses operasional belum diaktifkan.');
  document.getElementById('passwordChangeTest')?.remove();document.getElementById('rbacTest')?.remove();
  const panel=document.createElement('div');panel.id='rbacTest';panel.style.cssText='text-align:left;margin:12px 0;padding:12px;border:1px solid #c5dce9;border-radius:12px;font-size:13px;max-height:260px;overflow:auto';
  const title=document.createElement('strong');title.textContent='Matriks kewenangan (uji baca)';panel.append(title);
  modules.forEach((m,i)=>{const line=document.createElement('div');line.style.cssText='display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #e7eef3';const name=document.createElement('span');name.textContent=m;const access=document.createElement('b');access.textContent=matrix[profile.role][i];line.append(name,access);panel.append(line);});
  $('sessionMessage').after(panel);
  if(profile.wajibGantiPassword){
   const form=document.createElement('form');form.id='passwordChangeTest';form.style.cssText='text-align:left;margin:12px 0;padding:12px;border:1px solid #c5dce9;border-radius:12px';
   const heading=document.createElement('strong');heading.textContent='Ganti password awal';form.append(heading);
   const fields=['Password saat ini','Password baru','Konfirmasi password baru'].map((label,i)=>{const l=document.createElement('label');l.textContent=label;l.style.cssText='display:block;margin:10px 0 4px';const input=document.createElement('input');input.type='password';input.required=true;input.autocomplete=i===0?'current-password':'new-password';input.style.cssText='box-sizing:border-box;width:100%;padding:10px;border:1px solid #b8d0df;border-radius:8px';l.append(input);form.append(l);return input;});
   const btn=document.createElement('button');btn.type='submit';btn.textContent='Simpan password baru';btn.style.cssText='width:100%;margin-top:12px;padding:12px;background:#087e91;color:white;border:0;border-radius:8px;font-weight:bold';form.append(btn);
   const msg=document.createElement('p');msg.setAttribute('role','status');form.append(msg);
   form.onsubmit=async e=>{e.preventDefault();const [old,next,confirm]=fields.map(f=>f.value);if(next.length<8||next===old||next!==confirm){msg.textContent='Password baru minimal 8 karakter, berbeda dari password lama dan konfirmasi harus sama.';return;}btn.disabled=true;$('logoutButton').disabled=true;try{const user=auth.currentUser;if(!user||user.uid!==r.user.uid)throw Error('session');await sdk.reauthenticateWithCredential(user,sdk.EmailAuthProvider.credential(user.email,old));await sdk.updatePassword(user,next);fields.forEach(f=>f.value='');await sdk.signOut(auth);form.remove();panel.remove();$('sessionPanel').hidden=true;$('loginPanel').hidden=false;$('message').textContent='Password berhasil diganti. Masuk kembali dengan password baru. Status wajib ganti masih menunggu konfirmasi admin TEST.';}catch(err){fields.forEach(f=>f.value='');msg.textContent=err.code==='auth/invalid-credential'||err.code==='auth/wrong-password'?'Password saat ini tidak sesuai.':err.code==='auth/weak-password'?'Password baru tidak memenuhi kebijakan Firebase.':'Proses belum terkonfirmasi. Periksa koneksi dan coba login ulang sebelum mengulang perubahan.';}finally{btn.disabled=false;$('logoutButton').disabled=false;}};
   $('sessionMessage').after(form);
  }

  $('message').textContent='';$('loginPanel').hidden=true;$('sessionPanel').hidden=false;
 }catch(err){if(auth)await sdk.signOut(auth).catch(()=>{});const messages={'auth/invalid-credential':'ID atau password tidak sesuai.','auth/operation-not-allowed':'Metode Email/Password belum aktif.','auth/network-request-failed':'Koneksi Firebase gagal.','auth/invalid-api-key':'Konfigurasi API key TEST tidak valid.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.'};$('message').textContent=messages[err.code]||(err.message==='profile'?'Identitas tidak terdaftar, tidak aktif atau tidak valid.':err.code==='permission-denied'?'Akses identitas ditolak oleh Firestore Rules.':'Login TEST gagal. Periksa konfigurasi atau koneksi SDK.');}
 finally{$('loginButton').disabled=false;}
};
$('logoutButton').onclick=async()=>{try{if(auth)await sdk.signOut(auth);document.getElementById('passwordChangeTest')?.remove();document.getElementById('rbacTest')?.remove();$('sessionPanel').hidden=true;$('loginPanel').hidden=false;$('message').textContent='Berhasil keluar.';}catch{$('sessionMessage').textContent='Gagal keluar. Tutup tab untuk mengakhiri sesi uji.';}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
