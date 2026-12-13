// B7.2: presentation only; no API or export changes.
const css = `
#b7Master { box-sizing:border-box; width:min(96vw,1280px)!important; max-width:96vw; max-height:90dvh!important; padding:24px!important; border:1px solid #c6dce8!important; border-radius:20px!important; background:#f7fbfe; color:#12364b; box-shadow:0 24px 80px #082d4b55; font-family:inherit; }
#b7Master::backdrop { background:rgba(7,35,57,.55); backdrop-filter:blur(3px); }
#b7Master > h2 { margin:0 0 14px; padding:18px 100px 18px 20px; border-radius:12px; background:linear-gradient(110deg,#06496e,#00858a); color:white; font-size:clamp(17px,2.2vw,23px); line-height:1.35; }
#b7Master > button:first-child { position:absolute; top:36px; right:36px; background:#ffffff; color:#075575; border:0; border-radius:9px; padding:9px 13px; font-weight:700; cursor:pointer; }
#b7Master > p { margin:12px 0; padding:12px 14px; background:#e5f1f8; border-radius:9px; color:#164b68; font-size:14px; overflow-wrap:anywhere; }
#b7Master > div:nth-of-type(1) { display:flex; flex-wrap:wrap; gap:8px; margin:14px 0 10px; }
#b7Master > div:nth-of-type(1) > button { background:#fff; color:#075575; border:1px solid #b5d2e3; border-radius:9px; padding:11px 15px; font-size:12px; font-weight:700; cursor:pointer; }
#b7Master > div:nth-of-type(1) > button[aria-pressed=true] { background:#075d7e; color:white; border-color:#075d7e; }
#b7Master > div:nth-of-type(2) { border:1px solid #bdd5e4; border-radius:10px; background:white; min-height:70px; max-height:48dvh!important; }
#b7Master table { min-width:100%; font-size:13px; }
#b7Master th { background:#dcecf5; color:#104d6d; padding:10px!important; }
#b7Master tr:first-child th { background:#0d5778; color:white; }
#b7Master tr:nth-child(even) td { background:#f0f7fb; }
#b7Master td { padding:10px!important; }
#b7Master > button:last-child { display:block; margin:18px 0 0 auto; background:linear-gradient(110deg,#08744d,#11986b); color:white; border:0; border-radius:10px; padding:13px 22px; font-weight:700; cursor:pointer; }
#b7Master > button:last-child:disabled { opacity:.5; cursor:wait; }
#b7Master button:focus-visible { outline:3px solid #e6ae36; outline-offset:2px; }
@media(max-width:600px){ #b7Master { padding:12px!important; max-height:88dvh!important; } #b7Master > h2 { padding:14px 65px 14px 12px; } #b7Master > button:first-child { top:20px; right:20px; padding:7px 9px; } #b7Master > div:nth-of-type(1) > button { flex:1 1 100%; text-align:left; } #b7Master > button:last-child { width:100%; } }
`;
if (!document.getElementById('b7PopupStyle')) { const style=document.createElement('style'); style.id='b7PopupStyle'; style.textContent=css; document.head.append(style); }
function markTabs(){ const tabs=document.querySelector('#b7Master > div:nth-of-type(1)'); if(!tabs)return; const buttons=[...tabs.querySelectorAll('button')]; if(buttons.length&&!buttons.some(b=>b.hasAttribute('aria-pressed')))buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0))); }
new MutationObserver(markTabs).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('#b7Master > div:nth-of-type(1) > button');if(b)for(const x of b.parentElement.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));});
