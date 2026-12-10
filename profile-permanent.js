import {doc,getDocFromServer,setDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export function bindPhoto(auth,db,{gallery,camera,save,reset,status,paint}){
 const uid=auth.currentUser?.uid;if(!uid)return;const ref=doc(db,'foto_profil_internal',uid);let pending=null,stored='',busy=false,version=0;
 const live=()=>auth.currentUser?.uid===uid&&status.isConnected;
 const say=t=>{if(live())status.textContent=t};
 const controls=()=>{if(live()){save.disabled=busy||!pending;reset.disabled=busy;gallery.disabled=camera.disabled=busy;trigger.disabled=busy;}};
 const display=v=>{if(live())paint(v)};
 async function load(){busy=true;controls();try{const s=await getDocFromServer(ref);stored=s.data()?.fotoProfil||'';display(stored);say(stored?'Foto profil tersimpan di server.':'Belum ada foto profil.');}catch(e){say('Foto belum dapat dimuat: '+(e.code||e.message));}finally{busy=false;controls();}}
 async function choose(e){const f=e.target.files[0];e.target.value='';if(!f||busy||!live())return;const v=++version;pending=null;controls();display(stored);if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15*1024*1024){say('Pilih JPEG, PNG atau WebP maksimal 15 MB.');return;}const url=URL.createObjectURL(f);try{const im=new Image();im.src=url;await im.decode();if(!live()||v!==version)return;const c=document.createElement('canvas');c.width=c.height=384;const n=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,384,384);for(const q of [.8,.65,.45,.3]){pending=c.toDataURL('image/jpeg',q);if(pending.length<=180000)break;}if(pending.length>180000)throw Error('Foto terlalu besar');display(pending);say('Pratinjau foto. Klik Simpan foto.');}catch(e){pending=null;say('Foto gagal diproses.');}finally{URL.revokeObjectURL(url);controls();}}
 gallery.onchange=choose;
 // A dedicated live camera control; gallery remains a normal file picker.
 const trigger=document.createElement('button');trigger.type='button';trigger.textContent='📷 Buka kamera';trigger.className=camera.className;trigger.style.cssText='padding:10px 14px;border:0;border-radius:9px;background:#087e91;color:white;font-weight:700;cursor:pointer';camera.hidden=true;camera.style.display='none';camera.after(trigger);
 let stream=null,dialog=null,observer=null,opening=false;
 function closeCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}if(dialog){dialog.remove();dialog=null;}observer?.disconnect();observer=null;window.removeEventListener('pagehide',closeCamera);document.removeEventListener('visibilitychange',hiddenCamera);window.removeEventListener('hashchange',closeCamera);}
 function hiddenCamera(){if(document.hidden)closeCamera();}
 trigger.onclick=async()=>{if(!live()||busy||opening||dialog)return;if(!navigator.mediaDevices?.getUserMedia){say('Kamera tidak tersedia. Gunakan HTTPS dan izinkan akses kamera.');return;}opening=true;
 const d=document.createElement('dialog');dialog=d;d.style.cssText='width:min(92vw,480px);border:0;border-radius:16px;padding:20px;color:#08496e;background:white;box-shadow:0 12px 50px #0005';
 const heading=document.createElement('h3');heading.textContent='Ambil foto profil';const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;video.style.cssText='width:100%;max-height:55vh;object-fit:contain;background:#102c40;border-radius:10px';
 const preview=document.createElement('canvas');preview.hidden=true;preview.style.cssText='width:100%;max-height:55vh;object-fit:contain;border-radius:10px';
 const msg=document.createElement('p');msg.textContent='Meminta izin kamera…';const bar=document.createElement('div');bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
 const btn=(label,color)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText=`padding:10px 14px;border:0;border-radius:8px;color:white;background:${color};font-weight:700`;bar.append(b);return b;};
 const capture=btn('Ambil foto','#087e91'),retry=btn('Ambil ulang','#1266a7'),use=btn('Gunakan foto','#087a58'),cancel=btn('Batal','#b42335');capture.disabled=true;retry.hidden=use.hidden=true;d.append(heading,video,preview,msg,bar);document.body.append(d);d.addEventListener('cancel',e=>{e.preventDefault();closeCamera();});cancel.onclick=closeCamera;d.showModal();
 observer=new MutationObserver(()=>{if(!live()||!trigger.getClientRects().length)closeCamera();});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style','class']});window.addEventListener('pagehide',closeCamera);window.addEventListener('hashchange',closeCamera);document.addEventListener('visibilitychange',hiddenCamera);
 try{const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:640}},audio:false});if(dialog!==d||!live()){media.getTracks().forEach(t=>t.stop());if(dialog===d)closeCamera();return;}stream=media;video.srcObject=media;await video.play();if(dialog!==d)return;msg.textContent='Posisikan wajah di tengah kamera.';capture.disabled=false;
 capture.onclick=()=>{if(!video.videoWidth)return;const n=Math.min(video.videoWidth,video.videoHeight);preview.width=preview.height=384;preview.getContext('2d').drawImage(video,(video.videoWidth-n)/2,(video.videoHeight-n)/2,n,n,0,0,384,384);video.hidden=true;preview.hidden=false;capture.hidden=true;retry.hidden=use.hidden=false;msg.textContent='Periksa foto sebelum digunakan.';};
 retry.onclick=()=>{video.hidden=false;preview.hidden=true;capture.hidden=false;retry.hidden=use.hidden=true;msg.textContent='Posisikan wajah di tengah kamera.';};
 use.onclick=()=>{use.disabled=true;preview.toBlob(blob=>{if(dialog!==d)return;closeCamera();if(blob&&live())void choose({target:{files:[blob],value:''}});},'image/jpeg',.85);};
 }catch(e){if(dialog===d){closeCamera();say('Kamera gagal dibuka. Periksa izin kamera atau gunakan Galeri.');}}finally{opening=false;}
 };

 save.onclick=async()=>{if(!live()||busy||!pending)return;busy=true;version++;controls();try{await setDoc(ref,{fotoProfil:pending,updatedAt:serverTimestamp()});stored=pending;pending=null;display(stored);say('Foto berhasil disimpan permanen.');}catch(e){say('Gagal menyimpan: '+(e.code||e.message));}finally{busy=false;controls();}};
 reset.onclick=async()=>{if(!live()||busy||!confirm('Hapus foto profil dari aplikasi? Salinan arsip internal dapat tetap tersedia.'))return;busy=true;version++;controls();try{await deleteDoc(ref);stored='';pending=null;display('');say('Foto profil dihapus.');}catch(e){say('Gagal menghapus: '+(e.code||e.message));}finally{busy=false;controls();}};
 void load();
}
export function paintAvatar(el,v){if(!el)return;el.querySelector('img')?.remove();const svg=el.querySelector('svg');if(svg)svg.style.display=v?'none':'';if(v){const im=new Image();im.alt='Foto profil';im.src=v;el.append(im);}}
