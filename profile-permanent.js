import {doc,getDocFromServer,setDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export function bindPhoto(auth,db,{gallery,camera,save,reset,status,paint}){
 const uid=auth.currentUser?.uid;if(!uid)return;const ref=doc(db,'foto_profil_internal',uid);let pending=null,stored='',busy=false,version=0;
 const live=()=>auth.currentUser?.uid===uid&&status.isConnected;
 const say=t=>{if(live())status.textContent=t};
 const controls=()=>{if(live()){save.disabled=busy||!pending;reset.disabled=busy;gallery.disabled=camera.disabled=busy;}};
 const display=v=>{if(live())paint(v)};
 async function load(){busy=true;controls();try{const s=await getDocFromServer(ref);stored=s.data()?.fotoProfil||'';display(stored);say(stored?'Foto profil tersimpan di server.':'Belum ada foto profil.');}catch(e){say('Foto belum dapat dimuat: '+(e.code||e.message));}finally{busy=false;controls();}}
 async function choose(e){const f=e.target.files[0];e.target.value='';if(!f||busy||!live())return;const v=++version;pending=null;controls();display(stored);if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15*1024*1024){say('Pilih JPEG, PNG atau WebP maksimal 15 MB.');return;}const url=URL.createObjectURL(f);try{const im=new Image();im.src=url;await im.decode();if(!live()||v!==version)return;const c=document.createElement('canvas');c.width=c.height=384;const n=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,384,384);for(const q of [.8,.65,.45,.3]){pending=c.toDataURL('image/jpeg',q);if(pending.length<=180000)break;}if(pending.length>180000)throw Error('Foto terlalu besar');display(pending);say('Pratinjau foto. Klik Simpan foto.');}catch(e){pending=null;say('Foto gagal diproses.');}finally{URL.revokeObjectURL(url);controls();}}
 gallery.onchange=camera.onchange=choose;
 save.onclick=async()=>{if(!live()||busy||!pending)return;busy=true;version++;controls();try{await setDoc(ref,{fotoProfil:pending,updatedAt:serverTimestamp()});stored=pending;pending=null;display(stored);say('Foto berhasil disimpan permanen.');}catch(e){say('Gagal menyimpan: '+(e.code||e.message));}finally{busy=false;controls();}};
 reset.onclick=async()=>{if(!live()||busy||!confirm('Hapus foto profil dari aplikasi? Salinan arsip internal dapat tetap tersedia.'))return;busy=true;version++;controls();try{await deleteDoc(ref);stored='';pending=null;display('');say('Foto profil dihapus.');}catch(e){say('Gagal menghapus: '+(e.code||e.message));}finally{busy=false;controls();}};
 void load();
}
export function paintAvatar(el,v){if(!el)return;el.querySelector('img')?.remove();const svg=el.querySelector('svg');if(svg)svg.style.display=v?'none':'';if(v){const im=new Image();im.alt='Foto profil';im.src=v;el.append(im);}}
