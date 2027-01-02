/* BYREX app — static site. Content comes from Supabase (config.js); without it the app runs in demo mode. */
(function(){
const CFG=window.BYREX_CONFIG||{};
const APPV='20270102a';
const APP=CFG.APP_NAME||'BYREX';
const PREVIEW=!!window.BYREX_PREVIEW;
const LIVE=true;
const PERR={login:'سەرەتا بە تێلێگرام بچۆ ژوورەوە',acct:'ئەم کۆدە هی هەژمارێکی ترە',not_found:'ئەم کۆدە هەڵەیە، جارێکی تر بینووسەرەوە',off:'ئەم کۆدە ڕاگیراوە. نامەیەکمان بۆ بنێرە لە پشتگیری، یارمەتیت دەدەین',expired:'ماوەی ئەم کۆدە تەواو بووە',not_yet:'ئەم کۆدە هێشتا کاتی نەهاتووە',used:'ئەم کۆدە پێشتر لەسەر دوو مۆبایل بەکارهاتووە. نامەیەکمان بۆ بنێرە لە پشتگیری، یارمەتیت دەدەین',reset:'کۆدەکەت لەم مۆبایلە لابرا',net:'وا دیارە ئینتەرنێتت نیە، دووبارە هەوڵ بدەرەوە',server:'ببورە، کێشەیەک دروست بوو. دووبارە هەوڵ بدەرەوە'};
function devId(){let d=ls.get('byx_dev');if(!d||d.length<16){const a=new Uint8Array(16);crypto.getRandomValues(a);d=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');ls.set('byx_dev',d)}return d}
async function api(path,body,ms){const ac=typeof AbortController!=='undefined'?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),ms||20000):0;try{const r=await fetch('/api/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ac?ac.signal:undefined});clearTimeout(tm);const j=await r.json().catch(()=>null);return j||{ok:false,err:'server'}}catch(e){return {ok:false,err:'net'}}}
// Pro by payment screenshot: shrink the image, send it, then poll until the owner approves
function shrinkImg(f){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.8,d=c.toDataURL('image/jpeg',q);while(d.length>850000&&q>.35){q-=.15;d=c.toDataURL('image/jpeg',q)}ok(d)};im.src=r.result};r.readAsDataURL(f)})}
function prsShow(st,why){const e=$('prs');if(!e)return;const M={wait:['wait','نێردرا ✓ چاوەڕێی پشکنینین. کە پڕۆکەت چالاک کرا ئاگادارت دەکەینەوە'],no:['no','داواکارییەکەت قبووڵ نەکرا'+(why?': '+why:'')+'. دەتوانیت وێنەیەکی تر بنێریت'],ok:['ok','پڕۆکەت چالاک کرا ✓']};const m=M[st];e.className='prs'+(m?' '+m[0]:'');e.textContent=m?m[1]:'';const b=$('psend');if(b)b.hidden=st==='wait'}
async function paySend(f){const b=$('psend'),t=b.innerHTML;b.disabled=true;b.textContent='دەنێردرێت...';
 try{const img=await shrinkImg(f);const j=await api('payreq/send',{sess:ls.get('byx_sess')||'',dev:devId(),agree:ls.get('byx_agree')||'',method:ls.get('byx_pm')||'FIB',img,lang:LANG});
  if(j.ok){ls.set('byx_prq','1');prsShow('wait')}else toast({pending:'پێشتر وێنەیەکت ناردووە، چاوەڕێی پشکنینین',limit:'ئەمڕۆ زۆر جار ناردووتە، سبەی هەوڵ بدەرەوە',img:'وێنەکە گەورەیە یان هەڵەیە، وێنەیەکی تر هەڵبژێرە',login:'سەرەتا بە تێلێگرام بچۆ ژوورەوە',agree:'سەرەتا مەرجەکان قبووڵ بکە'}[j.err]||'کێشەیەک هەیە، دووبارە هەوڵ بدەرەوە')}catch(e){toast('وێنەکە نەخوێندرایەوە، وێنەیەکی تر هەڵبژێرە')}
 b.disabled=false;b.innerHTML=t}
async function payStatus(show){if(!ls.get('byx_sess')||(!show&&!ls.get('byx_prq')))return;const j=await api('payreq/status',{sess:ls.get('byx_sess'),dev:devId()});if(!j.ok)return;
 if(j.st==='ok'&&j.token){ls.del('byx_prq');ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));if(j.until)ls.set('byx_until',String(j.until));const was=D.pro;D.pro=true;if(!was){toast('پڕۆکەت چالاک کرا ✓');reloadData()}return}
 if(j.st==='wait'){ls.set('byx_prq','1');if(show)prsShow('wait')}else if(j.st==='no'){ls.del('byx_prq');if(show)prsShow('no',j.why)}else ls.del('byx_prq')}
async function proActivate(code){const j=await api('activate',{code,dev:devId(),agree:ls.get('byx_agree')||'',ref:ls.get('byx_ref')||'',sess:ls.get('byx_sess')||''});if(j.ok){ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));if(j.until)ls.set('byx_until',String(j.until));else ls.del('byx_until');D.pro=true;return ''}return j.err==='agree'?'agree':(PERR[j.err]||PERR.server)}
async function proCheck(){const t=ls.get('byx_tok');if(!t)return;const exp=+ls.get('byx_exp')||0;if(exp>Date.now())D.pro=true;
 const j=await api('check',{token:t,dev:devId()});if(j.ok){ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));const u0=ls.get('byx_until');if(j.until)ls.set('byx_until',String(j.until));else ls.del('byx_until');if(!D.pro){D.pro=true;render()}else if(String(j.until||'')!==String(u0||''))render()}
 else if(j.err==='expired'){ls.del('byx_exp');ls.set('byx_ended','1');if(D.pro!==null){D.pro=null;render()}} // keep the code: when it is renewed, Pro comes back by itself
 else if(j.err!=='net'&&j.err!=='server'){ls.del('byx_tok');ls.del('byx_exp');ls.del('byx_until');if(D.pro){D.pro=null;render()}}}
/* Pro days left (30-day codes) and the renew reminder */
const proLeft=()=>{const u=+ls.get('byx_until')||0;return u?Math.ceil((u-Date.now())/864e5):null};
const RENEW='https://t.me/byrexsupport?text='+encodeURIComponent('سڵاو، دەمەوێ پڕۆکەم تازە بکەمەوە');
function renewBar(){const n=proLeft();
 if(PRO()&&n!=null&&n<=3)return `<a class="rnw" href="${RENEW}" target="_blank" rel="noopener"><span class="rnw-i">${ic('clock',18,2)}</span><div><b>${n<=0?'پڕۆکەت ئەمڕۆ تەواو دەبێت':`پڕۆکەت <span class="ltr">${n}</span> ڕۆژی ماوە`}</b><small>بۆ تازەکردنەوە نامەمان بۆ بنێرە</small></div></a>`;
 if(!PRO()&&ls.get('byx_ended'))return `<a class="rnw" href="#pro"><span class="rnw-i">${ic('lock',18,2)}</span><div><b>ماوەی پڕۆکەت تەواو بوو</b><small>بۆ تازەکردنەوە نامەمان بۆ بنێرە</small></div></a>`;
 return ''}

/* styles live in app.css; if an older cached index.html did not link it, add it here */
if(!document.querySelector('link[href^="app.css"]'))document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="app.css?v=20270102a">');
/* errors on users' phones are sent to our server (each one once, at most 5 per visit) so we can fix them */
(()=>{if(window.BYREX_PREVIEW||!/^https:/.test(location.protocol))return;const seen=new Set();const send=(m,s,st)=>{try{m=String(m||'').slice(0,300);if(!m||m==='Script error.'||seen.size>=5||seen.has(m))return;if(s&&!String(s).includes(location.host))return;seen.add(m);const b=JSON.stringify({m,s:String(s||''),st:String(st||'').slice(0,300),p:location.hash,v:'20270102a'});if(navigator.sendBeacon)navigator.sendBeacon('/api/err',new Blob([b],{type:'application/json'}));else fetch('/api/err',{method:'POST',body:b,keepalive:true})}catch(e){}};
window.addEventListener('error',e=>{if(e&&e.message)send(e.message,(e.filename||'')+':'+(e.lineno||0)+':'+(e.colno||0),e.error&&e.error.stack)});
window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;if(r&&(r.name==='AbortError'||/Failed to fetch|NetworkError|Load failed|network/i.test(String(r.message||r))))return;send('promise: '+(r&&r.message||r),location.host,r&&r.stack)})})();
/* weak phones (2 GB memory or less): drop the glass blur on bars that sit over scrolling content */
try{if(navigator.deviceMemory&&navigator.deviceMemory<4)document.documentElement.classList.add('lowfx')}catch(e){}
/* endless animations only run while they are on screen and the app is open (saves battery, keeps scrolling smooth) */
const AIO='IntersectionObserver' in window&&document.getAnimations?new IntersectionObserver(es=>{for(const e of es){e.target.__off=!e.isIntersecting;animSync(e.target)}},{rootMargin:'120px'}):null;
function animSync(t){for(const a of (t.__an||[])){const stop=t.__off||document.hidden;try{if(stop&&a.playState==='running'){a.pause();a.__bp=1}else if(!stop&&a.__bp){a.__bp=0;a.play()}}catch(e){}}}
function animWatch(){if(!AIO)return;clearTimeout(animWatch.t);animWatch.t=setTimeout(()=>{AIO.disconnect();const m=new Map();for(const a of document.getAnimations()){const t=a.effect&&a.effect.target;if(!t||!a.effect.getTiming||a.effect.getTiming().iterations!==Infinity)continue;if(!m.has(t))m.set(t,[]);m.get(t).push(a)}m.forEach((l,t)=>{t.__an=l;t.__off=0;AIO.observe(t)})},450)}
document.addEventListener('visibilitychange',()=>{if(!AIO)return;for(const a of document.getAnimations()){const t=a.effect&&a.effect.target;if(t&&t.__an)animSync(t)}});

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const p2=n=>String(n).padStart(2,'0');
const IQ=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'});
const iq=d=>{const o={};IQ.formatToParts(new Date(d)).forEach(p=>o[p.type]=p.value);return o};
const WD={Sat:'شەممە',Sun:'یەکشەممە',Mon:'دووشەممە',Tue:'سێشەممە',Wed:'چوارشەممە',Thu:'پێنجشەممە',Fri:'هەینی'};
const fDate=d=>{const o=iq(d);return WD[o.weekday]+' '+(+o.day)+'/'+(+o.month)};
const fTime=d=>{const o=iq(d);return o.hour+':'+o.minute};
const dayKey=d=>{const o=iq(d);return o.year+o.month+o.day};
const fromIQ=(date,time)=>{const [y,m,dd]=date.split('-').map(Number),[h,mi]=time.split(':').map(Number);return new Date(Date.UTC(y,m-1,dd,h-3,mi)).toISOString()};
const toIQinputs=iso=>{const o=iq(iso);return [o.year+'-'+o.month+'-'+o.day,o.hour+':'+o.minute]};
const num=s=>{const m=String(s??'').replace(/,/g,'').match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):null};
const IC={cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>',cdown:'<path d="M6.5 9.5 12 15l5.5-5.5"/>',brain:'<path d="M9.5 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7.8 18a2.7 2.7 0 0 0 4.2 1.5V5.6A2.8 2.8 0 0 0 9.5 4.5z"/><path d="M14.5 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3.2 3.2 0 0 1-3.3 5.3 2.7 2.7 0 0 1-4.2 1.5"/><path d="M12 9.5h-1.5M12 14h1.6"/>',cap:'<path d="M10.1 4.6 3.6 8.8c-1.4.9-1.4 3 0 3.9l6.5 4.2c.9.6 2.4.6 3.3 0l6.4-4.2c1.4-.9 1.4-3 0-3.9l-6.4-4.2c-.9-.6-2.4-.6-3.3 0z"/><path d="M5.6 13.6V17c0 1.6 1.2 3.2 2.8 3.7l2.4.8c.7.2 1.7.2 2.4 0l2.4-.8c1.6-.5 2.8-2.1 2.8-3.7v-3.4M21 16.2V10"/>',candle:'<path d="M7 4v3M7 16v4M17 3v4M17 14v6"/><rect x="4.8" y="7" width="4.4" height="9" rx="1"/><rect x="14.8" y="7" width="4.4" height="7" rx="1"/>',trophy:'<path d="M12.2 16.5v2.1"/><path d="M7.2 22h10v-1c0-1.1-.9-2-2-2h-6c-1.1 0-2 .9-2 2v1z"/><path d="M6.2 22h12M12 16c-3.9 0-7-3.1-7-7V6c0-2.2 1.8-4 4-4h6c2.2 0 4 1.8 4 4v3c0 3.9-3.1 7-7 7z"/><path d="M5.5 11.6c-.8-.2-1.4-.6-2-1.2-.9-1-1.5-2.2-1.5-3.6s1.1-2.5 2.5-2.5h.7c-.2.5-.3 1-.3 1.5v3c0 1 .2 1.9.6 2.8zM18.5 11.6c.8-.2 1.4-.6 2-1.2.9-1 1.5-2.2 1.5-3.6s-1.1-2.5-2.5-2.5h-.7c.2.5.3 1 .3 1.5v3c0 1-.2 1.9-.6 2.8z"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',chat:'<path d="M8.5 19H8c-4 0-6-1-6-6V8c0-4 2-6 6-6h8c4 0 6 2 6 6v5c0 4-2 6-6 6h-.5c-.3 0-.6.2-.8.4l-1.5 2c-.7.9-1.7.9-2.4 0l-1.5-2c-.2-.2-.5-.4-.8-.4z"/><path d="M7.5 9.5h9M7.5 13.5h6"/>',send:'<path d="M7.4 6.3l8.5-2.8c3.8-1.3 5.9.8 4.6 4.6l-2.8 8.5c-1.9 5.7-5 5.7-6.9 0l-.8-2.5-2.5-.8c-5.7-1.9-5.7-5 0-7z"/><path d="M10.1 13.6l3.6-3.6"/>',arl:'<path d="M19 12H5M11 6l-6 6 6 6"/>',user:'<circle cx="12" cy="7.8" r="4.2"/><path d="M19.5 21c0-3.6-3.4-6.5-7.5-6.5S4.5 17.4 4.5 21"/>',menu:'<path d="M4 7.5h16M4 12h16M4 16.5h9"/>',sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 8v5M12 16h.01"/>',bell:'<path d="M12 2.9c-3.4 0-6.1 2.7-6.1 6.1v2.9c0 .6-.3 1.6-.6 2.1l-1.2 2c-.7 1.2-.2 2.6 1.1 3 4.4 1.5 9.2 1.5 13.6 0 1.2-.4 1.8-1.8 1.1-3l-1.2-2c-.3-.5-.6-1.5-.6-2.1V9c0-3.4-2.7-6.1-6.1-6.1z"/><path d="M15.3 19.4a3.3 3.3 0 0 1-6.6 0"/>',calc:'<rect x="4" y="2.5" width="16" height="19" rx="5"/><path d="M8 7.5h8"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke-width="2.4"/>',quote:'<path d="M9 7H6a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3M20 7h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3"/>',globe:'<circle cx="12" cy="12" r="9.5"/><path d="M8 3h1a28 28 0 0 0 0 18H8M15 3a28 28 0 0 1 0 18M3 16v-1a28 28 0 0 0 18 0v1M3 9a28 28 0 0 1 18 0"/>',bank:'<path d="M3 9l9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',shield:'<path d="M10.5 2.2 5.5 4.1C4.4 4.5 3.5 5.8 3.5 7v7.4c0 1.2.8 2.7 1.7 3.4l4.3 3.2c1.4 1.1 3.7 1.1 5.1 0l4.3-3.2c.9-.7 1.7-2.2 1.7-3.4V7c0-1.2-.9-2.5-2-2.9l-5-1.9c-.8-.3-2.2-.3-3 0z"/><path d="M9 12l2 2 4-4.5"/>',chip:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',pin:'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',home:'<path d="M3.5 10.6 12 3.8l8.5 6.8V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M9.5 21v-5.2a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3V21"/>',ana:'<path d="M8 3.5v3M8 15v5.5M16 3.5V8M16 16.5v4"/><rect x="5.6" y="6.5" width="4.8" height="8.5" rx="1.6"/><rect x="13.6" y="8" width="4.8" height="8.5" rx="1.6"/>',chart:'<rect x="3" y="3" width="18" height="18" rx="5.5"/><path d="M7.2 14.6l3.1-3.4 2.9 2.4 3.6-4.4"/><path d="M14.4 9.2h2.4v2.4"/>',news:'<path d="M21 7v10c0 3-1.5 4-3.5 4h-11C4.5 21 3 20 3 17V7c0-3 1.5-4 3.5-4h11C19.5 3 21 4 21 7z"/><path d="M14.5 6.5v2c0 1.1.9 2 2 2h2M8 13h4M8 17h8"/>',res:'<rect x="3" y="3" width="18" height="18" rx="5.5"/><path d="M8 16.5v-3M12 16.5v-9M16 16.5v-6"/>',lock:'<path d="M6 10V8c0-3.3 1-6 6-6s6 2.7 6 6v2"/><rect x="3" y="10" width="18" height="12" rx="4.5"/><path d="M12 14.5v3"/>',tg:'<path d="M7.4 6.3l8.5-2.8c3.8-1.3 5.9.8 4.6 4.6l-2.8 8.5c-1.9 5.7-5 5.7-6.9 0l-.8-2.5-2.5-.8c-5.7-1.9-5.7-5 0-7z"/><path d="M10.1 13.6l3.6-3.6"/>',gear:'<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M2 12.9v-1.8c0-1 .9-1.9 1.9-1.9 1.8 0 2.6-1.3 1.6-2.9-.5-.9-.2-2.1.7-2.6l1.7-1c.8-.5 1.8-.2 2.3.6l.1.2c.9 1.6 2.4 1.6 3.3 0l.1-.2c.5-.8 1.5-1.1 2.3-.6l1.7 1c.9.5 1.2 1.7.7 2.6-.9 1.6-.2 2.9 1.6 2.9 1 0 1.9.8 1.9 1.9v1.8c0 1-.9 1.9-1.9 1.9-1.8 0-2.6 1.3-1.6 2.9.5.9.2 2.1-.7 2.6l-1.7 1c-.8.5-1.8.2-2.3-.6l-.1-.2c-.9-1.6-2.4-1.6-3.3 0l-.1.2c-.5.8-1.5 1.1-2.3.6l-1.7-1c-.9-.5-1.2-1.7-.7-2.6.9-1.6.2-2.9-1.6-2.9-1 0-1.9-.9-1.9-1.9z"/>',back:'<path d="M9 6l6 6-6 6"/>',x:'<path d="M7 7l10 10M17 7 7 17"/>',share:'<path d="M16.4 8.9c3.6.3 5.1 2.2 5.1 6.3v.1c0 4.6-1.8 6.4-6.4 6.4H8.4c-4.6 0-6.4-1.8-6.4-6.4v-.1c0-4.1 1.5-6 5.1-6.3"/><path d="M12 15V3.6M15.4 5.8 12 2.5 8.6 5.8"/>',plus:'<path d="M6 12h12M12 6v12"/>',card:'<path d="M2 8.5h20"/><path d="M6 16.5h2M10.5 16.5h4"/><rect x="2" y="3.5" width="20" height="17" rx="4.5"/>',clock:'<circle cx="12" cy="12" r="9.5"/><path d="M15.7 15.2l-3.1-1.9c-.5-.3-1-1.2-1-1.8V7.4"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',check:'<path d="M6 12.5l4 4 8-9"/>',star:'<path d="M13.7 3.5l1.8 3.5c.2.5.9 1 1.4 1.1l3.2.5c2 .3 2.5 1.9 1 3.3l-2.5 2.5c-.4.4-.7 1.2-.6 1.8l.7 3.1c.6 2.4-.7 3.4-2.9 2.1l-3-1.8c-.6-.3-1.5-.3-2.1 0l-3 1.8c-2.2 1.3-3.5.3-2.9-2.1l.7-3.1c.1-.6-.1-1.4-.6-1.8L2.4 12c-1.5-1.5-1-3 1-3.3l3.2-.5c.5-.1 1.2-.6 1.4-1.1l1.8-3.5c.9-1.9 2.6-1.9 3.5 0z"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',flat:'<path d="M5 12h14"/>'};
const ic=(k,s=20,w=1.6,c='currentColor')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${Math.min(w,1.9)*.86}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const NAME={XAUUSD:'زێڕ',XAGUSD:'زیو',NAS100:'نازداک',US30:'داو جۆنز',SPX500:'S&P 500',BTCUSD:'بیتکۆین',ETHUSD:'ئیسیریۆم',DXY:'دۆلار (DXY)',USOIL:'نەوت',EURUSD:'EUR/USD',GBPUSD:'GBP/USD',USDJPY:'USD/JPY',USDCHF:'USD/CHF',EURCHF:'EUR/CHF',CADCHF:'CAD/CHF',AUDUSD:'AUD/USD'};
const COIN={XAUUSD:['cg','Au'],XAGUSD:['cs','Ag'],BTCUSD:['cb','₿'],ETHUSD:['cq','Ξ'],NAS100:['cq','N'],US30:['cq','DJ'],SPX500:['cq','S&P'],DXY:['cu','$'],USOIL:['cq','Oil']};
const DG=s=>/JPY/.test(s||'')?3:/^[A-Z]{6}$/.test(s||'')&&!/^(XAU|XAG|BTC|ETH)/.test(s)?5:2;
const symL=s=>/^[A-Z]{6}$/.test(s||'')?s.slice(0,3)+'/'+s.slice(3):(s||'');
// real market icons, the way trading platforms show them: the asset, with the quote currency's flag on its corner
const MIF={EUR:'eu',GBP:'gb',JPY:'jp',AUD:'au',CAD:'ca',USD:'us',CNY:'cn',IQD:'iq',TRY:'tr',CHF:'ch'},MIA={XAU:'img/m/xau.svg',XAG:'img/m/xag.svg',BTC:'img/m/btc.svg'};
const mI=k=>MIA[k]?`<img src="${MIA[k]}" alt="">`:MIF[k]?`<i class="nfl" style="background-image:url(flags/${MIF[k]}.svg)"></i>`:'';
const PIC=(a,b)=>`<span class="pic">${mI(a)}${b?`<span class="pic-q">${mI(b)}</span>`:''}</span>`;
function symIc(sym){sym=String(sym||'').toUpperCase();
 if(sym==='IQD')return PIC('USD','IQD');if(sym==='GOLDIQ')return PIC('XAU','IQD');
 if(/^(NAS100|US30|SPX500|US500|DXY)$/.test(sym))return PIC('USD');
 const m=/^([A-Z]{3})([A-Z]{3})$/.exec(sym);if(m&&(MIA[m[1]]||MIF[m[1]])&&(MIA[m[2]]||MIF[m[2]]))return PIC(m[1],m[2]);return ''}
const coinH=sym=>{const r=symIc(sym);if(r)return `<span class="coin cpi">${r}</span>`;const c=COIN[sym]||['cq',String(sym||'').slice(0,3)];return `<span class="coin ${c[0]}"${c[1].length>2?' style="font-size:11px"':''}>${esc(c[1])}</span>`};
const imp=n=>`<span class="imp" aria-label="گرنگی ${n} لە 3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const IMPW=['','لاواز','مامناوەند','بەهێز'];
const BIAS={up:['بەرزبوونەوە','pb','up'],down:['دابەزین','ps','down'],range:['لە مەودادا','pn','flat']};
const PRED={up:['زێڕ بەرز دەبێتەوە','pb','up'],down:['زێڕ دادەبەزێ','ps','down'],flat:['جووڵەی کەم','pn','flat']};
const OUT={hit:['سەرکەوتوو بوو','hit'],miss:['سەرنەکەوتوو بوو','miss'],partial:['بەشێکی ڕاست بوو','part']};
const KIND={NFP:'NFP',CPI:'CPI',FOMC:'FOMC',other:'هیتر'};

/* ---------- data ---------- */
let D={teaser:null,analyses:[],markets:[],news:[],notes:[],pro:null};
const NK={news:'هەواڵ',plan:'پلان',tip:'ئامۆژگاری'};
function noteHTML(n){return `<div class="nt"><div class="nth"><span class="ntk k-${esc(n.kind||'tip')}">${NK[n.kind]||'تێبینی'}</span><small class="wago">${ic('clock',13,2.2)}${Date.now()-Date.parse(n.at)<864e5?ago(n.at):(o=>`<span class="ltr">${+o.day}/${+o.month}</span>`)(iq(n.at))}</small></div><b>${esc(n.title)}</b><p>${esc(n.text)}</p></div>`}
function notesBlock(){return D.notes.length?`${sec('تێبینییەکانی بازاڕ')}<div class="nts">${D.notes.slice(0,12).map(noteHTML).join('')}</div>`:''}
const DEMO_NEWS=[
 {id:'d1',at:'2026-12-09T19:00:00Z',cur:'USD',name:'بڕیاری سوودی فیدراڵ',kind:'FOMC',imp:3,prev:'3.75% - 4.00%',fc:'4.00% - 4.25%',act:null,pred:null,pred_note:null,result:null},
 {id:'d2',at:'2026-12-09T19:30:00Z',cur:'USD',name:'کۆنفرانسی ڕۆژنامەوانی سەرۆکی فیدراڵ',kind:'FOMC',imp:3,prev:null,fc:null,act:null,pred:null,pred_note:null,result:null},
 {id:'d3',at:'2026-12-10T13:30:00Z',cur:'USD',name:'هەڵاوسانی مانگانە (CPI)',kind:'CPI',imp:3,prev:'0.4%',fc:null,act:null,pred:null,pred_note:null,result:null},
 {id:'d4',at:'2026-12-10T13:30:00Z',cur:'USD',name:'هەڵاوسانی بنەڕەتی مانگانە (Core CPI)',kind:'CPI',imp:3,prev:'0.3%',fc:null,act:null,pred:null,pred_note:null,result:null}];
const RAW='https://raw.githubusercontent.com/byrex-legacy/Byrex-app/',CBASE=RAW+'content/',DBASE=RAW+'data/';
async function getJ(name){const v='?v='+Math.floor(Date.now()/3e5);try{const r=await fetch(CBASE+name+v);if(r.ok)return await r.json()}catch(e){}const r=await fetch(name,{cache:'no-store'});if(!r.ok)throw 0;return r.json()}
function splash(){let seen=false;try{seen=sessionStorage.getItem('byx_sp')}catch(e){}if(seen)return;try{sessionStorage.setItem('byx_sp','1')}catch(e){}
 const d=document.createElement('div');d.id='splash';d.innerHTML=`<div class="spg"></div><img src="logo-g.png" alt=""><div class="spw ltr">${'BYREX'.split('').map((c,i)=>`<span style="animation-delay:${.55+i*.07}s">${c}</span>`).join('')}</div><div class="spl"><i></i></div>`;document.body.appendChild(d);
 setTimeout(()=>d.classList.add('out'),1700);setTimeout(()=>d.remove(),2300)}
function onboard(){if(PREVIEW&&!window.BYREX_TOURTEST)return false;let seen=null;try{seen=localStorage.getItem('byx_ob')}catch(e){}if(seen)return false;try{localStorage.setItem('byx_ob','1')}catch(e){}tour(true);return true;
 const S=[['home','هەموو نرخەکان لە یەک شوێن','دۆلار، زێڕی 21، زیو و نرخە جیهانییەکان، هەمیشە نوێ. حاسیبەی زێڕ و Lot ـیش لە تابی نرخ هەیە.'],
  ['ana','شیکاری و پێشبینی زێڕ','ئاستە گرنگەکان، ناوچەی کڕین و فرۆشتن، و پێش هەر هەواڵێکی گەورە پێت دەڵێین زێڕ بەرەو کوێ دەچێت.'],
  ['bell','هیچ شتێکت لە دەست ناچێت','کە شیکاری نوێ دانرا یان هەواڵێکی گەورە نزیک بووەوە، ئاگادارت دەکەینەوە.']];
 const d=document.createElement('div');d.className='obw';let i=0;
 const draw=()=>{const x=S[i];d.innerHTML=`<div class="obs" role="dialog" aria-label="ناساندن"><button class="igx" aria-label="داخستن">${ic('x',18,2.4)}</button><div class="obi">${ic(x[0],34,1.8)}</div><b>${x[1]}</b><p>${x[2]}</p>
  <div class="obd">${S.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
  ${i<S.length-1?`<button class="btn pri" id="obN">دواتر</button>`:`<button class="btn pri" id="obP">${ic('bell',18,2)}ئاگادارییەکان چالاک بکە</button><button class="btn gh" id="obE" style="margin-top:8px">دواتر، با دەست پێ بکەم</button>`}</div>`;
  const close=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400);try{localStorage.setItem('byx_ob','1')}catch(e){}setTimeout(installGuide,1200)};
  d.querySelector('.igx').onclick=close;const n=d.querySelector('#obN');if(n)n.onclick=()=>{i++;draw()};
  const p=d.querySelector('#obP');if(p)p.onclick=async()=>{const st=pushState();close();if(st!=='install')await pushOn();else setTimeout(()=>installGuide(true),500)};
  const e=d.querySelector('#obE');if(e)e.onclick=close};
 draw();document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));return true}
function installGuide(force){const st=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(st||PREVIEW)return;let n=0;try{n=+localStorage.getItem('byx_ig')||0}catch(e){}if(n>=2&&!force)return;if(!force&&document.querySelector('.obw'))return;
 if(document.querySelector('.igw'))return;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),d=document.createElement('div');d.className='igw';
 d.innerHTML=`<div class="igs" role="dialog" aria-label="دانانی ئەپەکە"><button class="igx" aria-label="داخستن">${ic('x',18,2.4)}</button><img src="icon-192-g.png" alt=""><b>BYREX بخە سەر شاشەکەت</b><p>وەک ئەپێکی ڕاستەقینە دەکرێتەوە، خێراتر دەبێ، و نۆتیفیکەیشنت بۆ دێت.</p>
 ${ios?`<div class="gt-in gt-in2">${iosSteps().map(x=>`<div class="gt-s"><span>${x[0]}</span><p>${x[1]}</p></div>`).join('')}</div>`
 :`<button class="btn pri" id="igBtn">${ic('plus',18,2.4)}دانانی ئەپەکە</button>`}</div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
 const close=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400);try{localStorage.setItem('byx_ig',n+1)}catch(e){}};
 d.querySelector('.igx').onclick=close;d.onclick=e=>{if(e.target===d)close()};
 const b=d.querySelector('#igBtn');if(b){if(!window.BIP){b.textContent='لە مێنیووی وێبگەڕەکە، Install app یان Add to Home screen هەڵبژێرە';b.disabled=true}else b.onclick=async()=>{window.BIP.prompt();await window.BIP.userChoice;close()}}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.BIP=e});

if('serviceWorker' in navigator&&!window.BYREX_PREVIEW&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
async function load(){try{const r=new URLSearchParams(location.search).get('r');if(r&&/^R[A-Z0-9]{5}$/i.test(r)){if(!ls.get('byx_ref'))ls.set('byx_ref',r.toUpperCase());history.replaceState(null,'',location.pathname+location.hash)}}catch(e){}splash();setTimeout(()=>{if(GATE&&!ls.get('byx_sess'))return;welcomeFlow()},2600);setTimeout(loadInbox,3000);
 const pD=getData().catch(()=>null),pT=Promise.race([loadTRR(),new Promise(r=>setTimeout(r,2500))]);/* all three requests start together */
 try{const j=await getJ('world.json');D.world=Array.isArray(j)?j:(j.items||[]);if(LANG!=='ku')D.world.forEach(w=>{for(const k of ['title','body'])if(w[k+'_'+LANG])w[k]=w[k+'_'+LANG]})}catch(e){}
 if(PREVIEW&&!(D.world||[]).length){D.worldDemo=true;D.world=Object.keys(WCAT).map(k=>({cat:k,country:'',title:'ناونیشانی هەواڵەکە لێرە دەرئەکەوێت',body:'کورتەی هەواڵەکە بە دوو سێ ڕستەی سادە لێرە ئەنووسرێت.'}))}
 try{await pT;const j=await pD;if(j)useData(j)}catch(e){}
 if(PREVIEW&&!D.news.length)D.news=DEMO_NEWS;
 ls.del('byx_code');if(D.cpro)D.pro=true;proCheck().then(()=>{if(D.pro&&D.cpro===false)reloadData()});
}
/* data.json comes through the server: Pro parts (levels, targets, news calls) only reach Pro devices */
async function getData(){
 if(!PREVIEW)try{const r=await fetch('/api/content',{headers:{'x-pro':ls.get('byx_tok')||'','x-dev':devId()},cache:'no-store'});if(r.ok){const j=await r.json();if(Array.isArray(j.analyses))return j}}catch(e){}
 const j=await getJ('data.json'),lk=!!j.sealed||!PRO(),now=Date.now();j.pro=null;
 if(lk)[...(j.analyses||[]),...(j.markets||[])].forEach(a=>{if(j.sealed||(!a.outcome&&now-Date.parse(a.created_at)<7*864e5)){a.has=hasOf(a);['levels','zones','trade','res','sup','path','body','main','invalid','target_note','img','body_ar','body_en','main_ar','main_en','invalid_ar','invalid_en','target_note_ar','target_note_en'].forEach(k=>delete a[k]);a.locked=true}});
 if(lk)(j.news||[]).forEach(n=>{if((n.pred||n.has_pred)&&(j.sealed||Date.parse(n.at)>now)){n.pred='locked';delete n.pred_note}});
 return j}
// ---------- languages: Kurdish (source), Arabic, English ----------
const LANGS_ON=false;// Arabic/English hidden for now; set true to bring them back (i18n.js is kept)
const LANG=(()=>{if(!LANGS_ON)return 'ku';try{const l=localStorage.getItem('byx_lang');return l==='ar'||l==='en'?l:'ku'}catch(e){return 'ku'}})();
const DICT=LANG!=='ku'&&window.I18N?window.I18N[LANG]:null;
const DKEYS=DICT?Object.keys(DICT).sort((a,b)=>b.length-a.length):[];
const KUR=/[ەێۆڵڕڤیکگچپ]/,ARL=/[؀-ۿ]/;
const isL=c=>!!c&&/[؀-ۿ‌]/.test(c);
function trS(s){if(!DICT||!s||!ARL.test(s))return s;const t=s.trim();if(DICT[t]!=null)return s.replace(t,DICT[t]);
 let o=s;for(const k of DKEYS){let i=o.indexOf(k);while(i>-1){const a=o[i-1],b=o[i+k.length];if(!isL(a)&&!isL(b)){o=o.slice(0,i)+DICT[k]+o.slice(i+k.length);i=o.indexOf(k,i+DICT[k].length)}else i=o.indexOf(k,i+1)}if(!ARL.test(o))break}
 return KUR.test(o)||(LANG==='en'&&ARL.test(o))?s:o}
const TRA=['placeholder','aria-label','title'];
function trNode(n){if(n.nodeType===3){const pe=n.parentElement;if(pe&&pe.closest('[data-nt]'))return;const v=n.nodeValue,o=trS(v);if(o!==v)n.nodeValue=o;return}
 if(n.nodeType!==1||n.closest&&n.closest('[data-nt]'))return;for(const a of TRA){const v=n.getAttribute&&n.getAttribute(a);if(v){const o=trS(v);if(o!==v)n.setAttribute(a,o)}}
 const w=document.createTreeWalker(n,5);let c;while((c=w.nextNode())){if(c.nodeType===3){const v=c.nodeValue,o=trS(v);if(o!==v)c.nodeValue=o}else for(const a of TRA){const v=c.getAttribute(a);if(v){const o=trS(v);if(o!==v)c.setAttribute(a,o)}}}}
if(DICT){new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trNode(m.target);else m.addedNodes.forEach(trNode)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 const _a=window.alert;window.alert=t=>_a(trS(String(t)));const _c=window.confirm;window.confirm=t=>_c(trS(String(t)));document.title='BYREX'}
function setLang(l){try{localStorage.setItem('byx_lang',l)}catch(e){}location.reload()}
function langPick(){if(!LANGS_ON)return '';return `<div class="lgp">${[['ku','کوردی'],['ar','العربية'],['en','English']].map(x=>`<button type="button" data-lang="${x[0]}" aria-pressed="${LANG===x[0]}" data-nt>${x[1]}</button>`).join('')}</div>`}
// content written by the scheduled tasks in three languages: use the reader's language when it exists
const TGT=t=>typeof t==='string'?t.replace(/ئامانجی ژمارەدار(ی)? (لەسەر چارتەکە )?(دیاری نەکراوە|نییە|نیە)/g,'تارگێت هێشتا دانەنراوە').replace(/(لم يُ?حدَّ?د|لا يوجد|ليس هناك) (على الرسم )?هدف (رقمي|محدد|بالأرقام)( على الرسم)?/g,'لم يُحدَّد الهدف بعد').replace(/\b(there is )?no (numbered|numeric|specific|written) target( (is )?(marked|written|set) on the chart)?/gi,'target not set yet'):t;
function locData(j){for(const a of [...(j.analyses||[]),...(j.markets||[])]){for(const k of ['target_note','target_note_ar','target_note_en','main','main_ar','main_en','body','body_ar','body_en'])if(a[k])a[k]=TGT(a[k]);a._on=a.outcome_note;(a.levels||[]).forEach(v=>{for(const k of ['l','l_ar','l_en'])if(v[k])v[k]=v[k].replace(/ئاستی گرنگی (سەرەوە|خوارەوە)/,'ئاستی گرنگ').replace(/مستوى مهم في (الأعلى|الأسفل)/,'مستوى مهم').replace(/Key level (above|below)/,'Key level').replace(/مستوى مهم في (الأسفل|الأعلى)/,'مستوى مهم').replace(/Key level (below|above)/,'Key level')})}(j.notes||[]).forEach(n=>{n._tk=n.title});if(LANG==='ku')return j;const S='_'+LANG,F=(o,ks)=>{if(o)for(const k of ks)if(o[k+S])o[k]=o[k+S]};
 for(const a of [...(j.analyses||[]),...(j.markets||[])]){a._on=a.outcome_note;(a.levels||[]).forEach(v=>{v.lk=v.l});F(a,['body','main','invalid','target_note','outcome_note','title']);(a.levels||[]).forEach(v=>F(v,['l']));(a.zones||[]).forEach(z=>F(z,['l']))}
 (j.notes||[]).forEach(n=>F(n,['title','text']));(j.news||[]).forEach(n=>F(n,['name','pred_note','note']));return j}
let TRR={};const TRR_FROM=Date.parse('2026-12-24T15:30:00Z');
async function loadTRR(){try{const r=await fetch('/api/trades',{cache:'no-store'});const j=await r.json();if(j&&j.ok&&j.r){TRR=j.r;return true}}catch(e){}return false}
function applyTRR(j){const NT={hit:['{d}: نرخ گەیشتە ئامانجی {n}، واتە {p} پیپ قازانج.','{d}: وصل السعر إلى الهدف {n}، أي ربح {p} نقطة.','{d}: price reached target {n}, a gain of {p} pips.'],miss:['{d}: نرخ پێش ئامانجی یەکەم ستۆپی گرت، واتە {p} پیپ زەرەر.','{d}: ضرب السعر وقف الخسارة قبل الهدف الأول، أي خسارة {p} نقطة.','{d}: price hit the stop before target 1, a loss of {p} pips.']};
 for(const x of [...(j.analyses||[]),...(j.markets||[]),...(j.archive||[])]){const r=x&&TRR[x.id];if(!r||Date.parse(x.created_at)<TRR_FROM)continue;
  if(r.o==='late'){delete x.trade;continue} // it was over before we published it: an analysis only
  const w=new Date(r.at),dd=w.getUTCDate()+'/'+(w.getUTCMonth()+1),p=Math.abs(+r.p).toLocaleString('en-US'),F=t=>t.replace('{d}',dd).replace('{n}',r.n).replace('{p}',p);
  x.outcome=r.o;x.pips=+r.p;x.outcome_at=r.at;[x.outcome_note,x.outcome_note_ar,x.outcome_note_en]=NT[r.o].map(F)}
 return j}
function useData(j){j=locData(applyTRR(j));try{j=JSON.parse(JSON.stringify(j).replace(/ڕاست دەرچوون/g,'سەرکەوتوو بوون').replace(/ڕاست دەرچوو/g,'سەرکەوتوو بوو'))}catch(e){}const OLD=x=>!x.outcome&&Date.now()-Date.parse(x.created_at)>7*864e5;const an=(j.analyses||[]).filter(x=>!OLD(x)).sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at));D.cpro=j.pro;
 const act=an.filter(x=>!x.outcome),fin=an.filter(x=>x.outcome);D.done=fin[0]||null;D.latestFull=act[0]||null;D.teaser=act[0]?{sym:act[0].sym,bias:act[0].bias,tf:act[0].tf,created_at:act[0].created_at,has:act[0].has||hasOf(act[0])}:null;D.analyses=[...act.slice(1),...fin];D.markets=(j.markets||[]).filter(x=>!OLD(x)).sort((x,y)=>Date.parse(y.updated_at||y.created_at)-Date.parse(x.updated_at||x.created_at));D.archive=(j.archive||[]).filter(x=>x&&x.outcome);D.notes=(j.notes||[]).slice().sort((x,y)=>Date.parse(y.at)-Date.parse(x.at));D.news=(j.news||[]).slice().sort((x,y)=>Date.parse(x.at)-Date.parse(y.at))}
const hasOf=a=>{const L=a.levels||[];return a.levels?{tg:(a.path||[]).length>1,buy:L.some(x=>!x.inv&&/کڕین|فرۆشتن/.test(x.lk||x.l||'')),stp:L.some(x=>x.inv),lv:L.length>0}:null};
async function reloadData(){try{await Promise.race([loadTRR(),new Promise(r=>setTimeout(r,2500))]);useData(await getData());render()}catch(e){}}
const PRO=()=>!!D.pro;
const latest=()=>PRO()&&D.latestFull&&!D.latestFull.locked?D.latestFull:null;
const predFor=n=>{if(!n.pred||n.pred==='locked')return null;if(Date.parse(n.at)<=Date.now()||PRO())return {pred:n.pred,note:n.pred_note};return null};

/* ---------- market time ---------- */
const ZF={};const zp=(d,tz)=>{const f=ZF[tz]||(ZF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',weekday:'short',hourCycle:'h23'}));const o={};f.formatToParts(d).forEach(p=>o[p.type]=p.value);return {h:+o.hour%24,w:o.weekday}};
// full closures of gold, silver and index trading (CME Globex): shut from 17:00 New York the evening before; each is a Friday, so it runs into the weekend
const MKTH=['2027-01-01','2027-03-26','2027-12-24'];const NYD=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
// US holidays when trading only stops early: [Nasdaq, gold and silver] in New York minutes; back at 18:00 the same day, or on Sunday when it is a Friday
const MKTE={'2027-01-18':[780,870],'2027-02-15':[780,870],'2027-05-31':[780,870],'2027-06-18':[780,780],'2027-07-05':[780,870],'2027-09-06':[780,870],'2027-11-25':[780,870],'2027-11-26':[795,885]};
const usHol=d=>{const k=NYD.format(d);return !!MKTE[k]&&k!=='2027-11-26'};
function mktEarly(d,k){const e=MKTE[NYD.format(d)];if(!e)return false;const ny=zp(d,'America/New_York'),m=ny.h*60+d.getUTCMinutes();return m>=e[k==='NAS100'?0:1]&&m<1080}
function mktOff(d,k){const ny=zp(d,'America/New_York');return ny.w==='Sat'||(ny.w==='Fri'&&ny.h>=17)||(ny.w==='Sun'&&ny.h<18)||MKTH.includes(NYD.format(d))||(ny.h>=17&&MKTH.includes(NYD.format(new Date(+d+864e5))))||mktEarly(d,k)}
function light(k){const d=new Date(),ny=zp(d,'America/New_York');
 if(mktOff(d,k))return ['x','بازاڕ داخراوە',mktEarly(d,k)&&ny.w!=='Fri'?'پشووی ئەمریکایە، بازاڕ ئەمشەو دووبارە دەکرێتەوە':'بازاڕ یەکشەممە شەو دووبارە ئەکرێتەوە'];
 const now=Date.now(),near=D.news.find(n=>(n.imp||0)>=3&&Date.parse(n.at)-now<3600e3&&now-Date.parse(n.at)<1800e3);
 if(near)return ['r','ئاگادار بە، هەواڵی بەهێز نزیکە',esc(near.name)+' · '+fTime(near.at)];
 if(usHol(d)&&ny.h>=8&&ny.h<17)return ['y','بازاڕ هێمنە','ئەمڕۆ پشووی ئەمریکایە'];
 const lo=zp(d,'Europe/London'),nyo=ny.h>=8&&ny.h<17,lon=lo.h>=8&&lo.h<17;
 if(lon&&nyo)return ['g','باشترین کاتی بازاڕە','لەندەن و نیویۆرک پێکەوە کراوەن'];
 if(lon||nyo)return ['g','بازاڕ چالاکە',lon?'سێشنی لەندەن کراوەیە':'سێشنی نیویۆرک کراوەیە'];
 return ['y','بازاڕ هێمنە','جووڵە کەمە، سێشنی ئاسیا کراوەیە']}

/* ---------- news reading (after release) ---------- */
function reading(n){if(!n.act)return '';const a=num(n.act),f=num(n.fc);if(a==null||f==null)return '';
 const k=n.kind,hi=a>f,eq=a===f;
 if(k==='FOMC'){if(eq)return 'وەک پێشبینی بوو. زۆرجار جووڵەی ڕاستەقینە لە قسەکانی سەرۆکی فیدراڵەوە دێ.';return hi?'سوود لە چاوەڕوانکراو زیاتر بەرز کرایەوە. زۆرجار دۆلار بەهێز دەبێ و فشار دەکەوێتە سەر زێڕ.':'سوود لە چاوەڕوانکراو کەمتر بوو. زۆرجار دۆلار لاواز دەبێ و زێڕ سوودمەند دەبێ.'}
 if(k==='NFP'||k==='CPI'){if(eq)return 'وەک پێشبینی دەرچوو. زۆرجار کاریگەرییەکی گەورەی نابێ.';const w=k==='NFP'?'بازاڕی کار':'هەڵاوسان';return hi?`${w} لە چاوەڕوانکراو بەهێزتر بوو. زۆرجار دۆلار بەهێز دەبێ و زێڕ دادەبەزێ.`:`${w} لە چاوەڕوانکراو لاوازتر بوو. زۆرجار دۆلار لاواز دەبێ و زێڕ بەرز دەبێتەوە.`}
 return eq?'وەک پێشبینی دەرچوو.':hi?'لە چاوەڕوانکراو بەرزتر دەرچوو.':'لە چاوەڕوانکراو نزمتر دەرچوو.'}

/* ---------- TradingView ---------- */
function tvWidget(el,file,cfg){el.innerHTML='<div class="tradingview-widget-container" style="height:100%;width:100%"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
 const s=document.createElement('script');s.src='https://s3.tradingview.com/external-embedding/embed-widget-'+file+'.js';s.async=true;s.textContent=JSON.stringify(cfg);
 s.onerror=()=>{el.innerHTML='<div class="tvfb">نرخەکە بار نەبوو، ئینتەرنێتەکەت بپشکنە.</div>'};el.firstChild.appendChild(s)}
const TV={XAUUSD:'OANDA:XAUUSD',NAS100:'OANDA:NAS100USD',DXY:'CAPITALCOM:DXY',US10Y:'TVC:US10Y',XAGUSD:'OANDA:XAGUSD',EURUSD:'FX:EURUSD',BTCUSD:'BITSTAMP:BTCUSD',ETHUSD:'BITSTAMP:ETHUSD'};
function mountTicker(){const el=$('tick');if(!el||el.dataset.m)return;el.dataset.m=1;if(PREVIEW){el.remove();return}
 tvWidget(el,'ticker-tape',{symbols:[{proName:TV.XAUUSD,title:'Gold'},{proName:TV.XAGUSD,title:'Silver'},{proName:TV.EURUSD,title:'EUR/USD'},{proName:TV.BTCUSD,title:'Bitcoin'},{proName:TV.NAS100,title:'Nasdaq'},{proName:TV.DXY,title:'DXY'},{proName:TV.US10Y,title:'US10Y'}],showSymbolLogo:true,isTransparent:true,displayMode:'compact',colorTheme:'dark',locale:'en'})}
const QN={XAUUSD:['زێڕ','XAU/USD','Au','linear-gradient(145deg,#FBE29A,#C9932F)','#3A2A06',2],XAGUSD:['زیو','XAG/USD','Ag','linear-gradient(145deg,#F1F3F8,#9AA3B5)','#2A3040',2],EURUSD:['یۆرۆ','EUR/USD','€','linear-gradient(145deg,#7BE0C3,#1E9E7A)','#fff',4],DXY:['دۆلار','DXY','$','linear-gradient(145deg,#9FE3A5,#3C9A57)','#fff',2],BTCUSD:['بیتکۆین','BTC/USD','₿','linear-gradient(145deg,#FFB547,#F7931A)','#fff',0],ETHUSD:['ئیسریۆم','ETH/USD','Ξ','linear-gradient(145deg,#9AA8FF,#5B6CFF)','#fff',2],NAS100:['نازداک','NAS100','N','linear-gradient(145deg,#8FD3FF,#2F7BEA)','#fff',0]};
let QD=null,QT=0;
function spark(a,up,w=100,h=36){if(!a||a.length<2)return '';const mn=Math.min(...a),mx=Math.max(...a),r=mx-mn||1,pts=a.map((v,i)=>[i/(a.length-1)*w,h-3-(v-mn)/r*(h-6)]);const c=up?'#2DD4A0':'#F0506E',d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
 return `<svg class="qsp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="qg${up?1:0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#qg${up?1:0})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
function qCard(q,i){const n=QN[q.sym];if(!n||q.p==null)return '';const up=(q.chg||0)>=0,big=q.sym==='XAUUSD';
 return `<a class="qc${big?' big':''}" href="#chart" data-qs="${q.sym}" style="animation-delay:${i*60}ms"><div class="qtop2">${QICO[q.sym]||`<span class="qic" style="background:${n[3]};color:${n[4]}">${n[2]}</span>`}<div class="qnm"><b>${n[0]}</b><small class="ltr">${n[1]}</small>${q.delay?`<small class="dly">دوا بە ${q.delay} خولەک</small>`:''}</div></div>
 <div class="qpr ltr">${Number(q.p).toLocaleString('en-US',{minimumFractionDigits:n[5],maximumFractionDigits:n[5]})}</div>${q.chg!=null?`<span class="qch ${up?'u':'d'} ltr">${up?'▲':'▼'} ${Math.abs(q.chg).toFixed(2)}%</span>`:''}${spark(q.spark,up)}</a>`}
let QL=null,QLT=0;
async function liveQ(){try{const r=await fetch('/api/quotes',{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(j&&j.q&&j.q.length){QL=j;QLT=Date.now();paintQ();runCalc()}}catch(e){}}
let PSEG='local';
/* ---------- notifications ---------- */
let INBOX=null;
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function pushState(){if(isIOS&&!standalone())return 'install';if(!pushOK())return 'nosupport';if(Notification.permission==='denied')return 'denied';return ls.get('byx_push')==='1'&&Notification.permission==='granted'?'on':'off'}
const b64ua=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function pushOn(){const st=pushState();if(st==='install'){installGuide(true);return st}if(st==='nosupport'||st==='denied')return st;
 try{const perm=await Notification.requestPermission();if(perm!=='granted')return 'denied';
  const reg=await navigator.serviceWorker.ready,k=await (await fetch('/api/push/key')).json();
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ua(k.key)});
  const r=await fetch('/api/push/sub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub,dev:devId(),lang:LANG})});ls.set('byx_psd','L'+LANG);if(!r.ok)throw 0;
  ls.set('byx_push','1');return 'on'}catch(e){return 'error'}}
async function pushOff(){try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){await fetch('/api/push/unsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub})});await sub.unsubscribe()}}catch(e){}ls.del('byx_push')}
async function loadInbox(){try{const j=await (await fetch('/api/push/list',{cache:'no-store'})).json();INBOX=j.list||[]}catch(e){INBOX=INBOX||[]}
 const d=$('bdot');if(d)d.hidden=!(INBOX[0]&&INBOX[0].at>(ls.get('byx_seen')||''));if(location.hash==='#inbox')paintInbox()}
const PST={on:['ئاگادارییەکان چالاکن','شیکاری نوێ و هەواڵە گرنگەکان یەکسەر بۆت دێن'],off:['ئاگادارییەکان کوژاوەن','چالاکیان بکە تا هیچ شتێکی گرنگت لە دەست نەچێت'],install:['سەرەتا ئەپەکە بخە سەر شاشەکەت','لە iPhone ئاگادارییەکان تەنها کاتێک کار دەکەن کە ئەپەکە لەسەر شاشەکە دانرابێت'],denied:['ئاگادارییەکان ڕێگری لێکراوە','لە ڕێکخستنەکانی مۆبایلەکەت ڕێگە بە ئاگادارییەکانی BYREX بدە'],nosupport:['ئەم وێبگەڕە پشتگیری ناکات','لە Chrome یان Safari ـی نوێ بیکەرەوە'],error:['کێشەیەک دروست بوو','دووبارە هەوڵ بدەرەوە']};
const KIN={quote:['quote','قسەی ئەمڕۆ'],risk:['shield','ڕێکخستنی ڕیسک'],analysis:['ana','شیکاری'],news:['news','هەواڵ'],week:['res','کورتەی هەفتە'],review:['news','دوای هەواڵ'],trade:['chart','مامەڵە']};
function confirm2(b){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='بیسڕەوە؟';setTimeout(()=>{b.classList.remove('sure');b.innerHTML=ic('x',14,2.4)},3000);return 1}
 const id=b.dataset.pdel;fetch('/api/admin/pushdel',{method:'POST',headers:{'content-type':'application/json','x-sess':ls.get('byx_sess')||'','x-dev':devId()},body:JSON.stringify({id})}).then(r=>r.json()).then(j=>{if(j.ok){INBOX=(INBOX||[]).filter(m=>m.id!==id);paintInbox()}}).catch(()=>{});return 1}
function paintInbox(){const el=$('ibl');if(!el)return;const L=INBOX||[];
 el.innerHTML=L.length?L.map(m=>{const k=KIN[m.kind]||['bell','ئاگاداری'];return `<a class="inb k-${esc(m.kind)}" href="${m.url&&m.url!=='#inbox'?esc(m.url):'#inbox'}"><span class="inb-i rx"><img src="img/rx-av4.png" alt="ڕێکسۆ"></span>${(ACC()||{}).owner?`<button type="button" class="inb-x" data-pdel="${esc(m.id)}" aria-label="سڕینەوە">${ic('x',14,2.4)}</button>`:''}<div><div class="nth"><small class="inb-k">ڕێکسۆ · ${k[1]}</small><small class="wago">${ic('clock',13,2.2)}${Date.now()-Date.parse(m.at)<864e5?ago(m.at):(o=>`<span class="ltr">${+o.day}/${+o.month}</span>`)(iq(m.at))}</small></div><b>${esc(m.title)}</b><p>${esc(m.body)}</p></div></a>`}).join(''):'<div class="empty">هێشتا هیچ ئاگادارییەک نەنێردراوە</div>';
 if(L[0])ls.set('byx_seen',L[0].at);const d=$('bdot');if(d)d.hidden=true}
function pushCard(){const st=pushState(),t=PST[st]||PST.off;return `<div class="panel pcd ${st}" id="pcd"><span class="pcd-i">${ic('bell',20,2)}</span><div style="flex:1"><b>${t[0]}</b><small>${t[1]}</small></div>${st==='on'?`<button class="btn gh sm" id="pOff">کوژاندنەوە</button>`:st==='install'||st==='off'||st==='error'?`<button class="btn pri sm" id="pOn">${st==='install'?'چۆن؟':'چالاکی بکە'}</button>`:''}</div>`}
function vInbox(){return `${nTop('ئاگادارییەکان')}${pushCard()}<div class="h2"><b>دوایین ئاگادارییەکان</b></div><div class="panel ibx" id="ibl"><div class="empty">...</div></div>`}
function stripHTML(){const live=QL&&Date.now()-QLT<9e4,W=s=>(live&&QL.q.find(x=>x.sym===s))||(QD.q||[]).find(x=>x.sym===s),N=v=>Number(v).toLocaleString('en-US'),it=[];
 const one=(o)=>`<a class="sti" href="#chart" data-goseg="${o.seg}"${o.qs?` data-qs="${o.qs}"`:''}><div class="stt">${o.ico}<b>${o.n}</b></div><div class="stv ltr">${o.v}</div>${o.c!=null&&o.c!==0?`<span class="qch ${o.c>0?'u':'d'} ltr">${o.c>0?'▲':'▼'} ${o.cs}</span>`:''}</a>`;
 const dl=(h)=>{h=h||[];return h.length>1?h[h.length-1]-h[h.length-2]:0};
 const z=QD.iqd;if(z&&z.p){const d=dl(z.hist);it.push(one({seg:'local',ico:'<span class="sic duo"><i style="background-image:url(flags/us.svg)"></i><i style="background-image:url(flags/iq.svg)"></i></span>',n:'دۆلار',v:N(z.p),c:d,cs:N(Math.abs(d))}))}
 const G=QD.gold_iq;if(G&&G.k21){const d=dl(G.hist);it.push(one({seg:'local',ico:QICO.XAUUSD.replace('qic','sic'),n:'زێڕی 21',v:N(G.k21),c:d,cs:N(Math.abs(d))}))}
 [['XAUUSD','زێڕ',2],['XAGUSD','زیو',2],['EURUSD','یۆرۆ',4]].forEach(([k,n,dg])=>{const q=W(k);if(q&&q.p!=null)it.push(one({seg:'world',qs:k,ico:(QICO[k]||'').replace('qic','sic'),n,v:Number(q.p).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),c:q.chg,cs:Math.abs(q.chg||0).toFixed(2)+'%'}))});
 return it.join('')}
function paintQ(){if(!QD)return;const e=$('mq');if(e)e.innerHTML=qHTML(PSEG);const st=$('mstrip');if(st){const x=st.scrollLeft;st.innerHTML=stripHTML();st.scrollLeft=x}homeQ()}
async function mountQuotes(force){const el=$('mq')||$('mstrip')||$('hsp');if(!el)return;
 paintQ();
 liveQ();
 if(!force&&QD&&Date.now()-QT<3e5)return;
 try{const r=await fetch(DBASE+'quotes.json?v='+Math.floor(Date.now()/12e4));if(!r.ok)throw 0;QD=await r.json();QT=Date.now();paintQ();runCalc()}catch(e){if(!QD)el.innerHTML='<div class="tvfb">نرخەکان بار نەبوون، ئینتەرنێتەکەت بپشکنە.</div>'}}
function pCard(o){const h=o.hist||[],pv=h.length>1?h[h.length-2]:null,cur=h.length?h[h.length-1]:null,d=pv!=null&&cur!=null?cur-pv:0;
 return `<div class="qc pc"><div class="qtop2">${o.ico}<div class="qnm"><b>${o.t}</b><small>${o.s}</small></div></div><div class="qpr ltr">${o.v}</div>${d?`<span class="qch ${d>0?'u':'d'} ltr">${d>0?'▲':'▼'} ${Math.abs(d).toLocaleString('en-US')}</span>`:''}${o.x?`<small class="iqt">${o.x}</small>`:''}<small class="iqt">دوایین نرخ ${esc(fTime(o.at))}</small></div>`}
function qDelta(h){const pv=h&&h.length>1?h[h.length-2]:null,cur=h&&h.length?h[h.length-1]:null;return pv!=null&&cur!=null?cur-pv:0}
function pcC(o){return `<${o.href?`a href="${o.href}"${o.qs?` data-qs="${o.qs}"`:''}`:'div'} class="pc card an" style="animation-delay:${(o.i||0)*60}ms"><div class="t">${o.ico}<span class="lbl">${o.t}</span></div><b class="ltr">${o.v}</b>${o.c?`<small class="ltr ${o.u?'up':'dn'}">${o.c}</small>`:`<small>${o.s||''}</small>`}</${o.href?'a':'div'}>`}
// prices page: local market (Iraq) and world markets, with colour, charts and clear change
const WQ=[['mt','کانزا',[['XAUUSD','زێڕ','XAU/USD','Au','gd',2],['XAGUSD','زیو','XAG/USD','Ag','sv',2],['XPTUSD','پلاتین','XPT/USD','Pt','sv',2],['USOIL','نەوت','WTI','🛢','oil',2]]],
 ['fx','دراو',[['DXY','دۆلار','DXY','$','gr',2],['EURUSD','یۆرۆ','EUR/USD','€','bl',4],['GBPUSD','پاوەند','GBP/USD','£','bl',4],['USDJPY','ین','USD/JPY','¥','bl',2]]],
 ['cr','کریپتۆ',[['BTCUSD','بیتکۆین','BTC/USD','₿','or',0],['ETHUSD','ئیسیریۆم','ETH/USD','Ξ','pu',2],['SOLUSD','سۆلانا','SOL/USD','◎','pu',2],['XRPUSD','XRP','XRP/USD','✕','dk',4]]],
 ['st','ستۆک',[['NAS100','نازداک','NAS100','N','in',0],['US30','داو جۆنز','US30','DJ','in',0],['SPX500','S&P 500','SPX','S&P','in',0],['AAPL','Apple','AAPL','','dk',2],['NVDA','Nvidia','NVDA','NV','gr',2],['TSLA','Tesla','TSLA','T','rd',2]]]];
let WC='all';
// prices page, rebuilt in the home-page language
function npHero(o){const up=(o.d||0)>=0,N=v=>Number(v).toLocaleString('en-US');
 return `<div class="nbx"><div class="nb-h"><span class="nb-ic">${o.ico}</span><span class="hz-n"><b>${o.t}</b><small class="ltr">${o.s}</small></span></div>
 <div><b class="nb-v ltr" ${o.cur?'data-cur="'+o.cur+'"':''}>${o.v}</b></div>
 <div class="nb-c">${o.d?`<span class="chg${up?'':' dn'} ltr">${up?'▲':'▼'} ${N(Math.abs(o.d))}</span>`:''}<span class="ltr">${o.t2||''}</span></div>
 <div class="nb-g">${o.sp?nHero(o.sp):''}</div>${o.k||''}</div>`}
function npRow(o){const up=o.u;
 return `<${o.href?`a href="${o.href}"${o.at||''}`:'div'} class="nq"><span class="nq-i${/class="pic"/.test(o.ico)?' cpi':''}">${o.ico}</span><span class="nq-n"><b>${o.t}</b><small>${o.s||''}</small></span>${o.sp?`<span class="nq-g">${nSpark(o.sp,up?'#35D07F':'#FF5C61')}</span>`:''}<span class="nq-p"><b class="ltr">${o.v}</b>${o.c?`<small class="ltr ${up?'u':'d'}">${o.c}</small>`:o.s2?`<small class="dim">${o.s2}</small>`:''}</span></${o.href?'a':'div'}>`}
const FL=c=>`<i class="nfl" style="background-image:url(flags/${c}.svg)"></i>`;
function qHTML(mode){const N=v=>Number(v).toLocaleString('en-US'),G=QD.gold_iq,A=QD.pamp_ag,E=QD.eur_iq,z=QD.iqd;
 const live=QL&&Date.now()-QLT<9e4,m=Math.max(0,Math.round((Date.now()-Date.parse(QD.updated))/6e4));
 if(mode==='local'){let h='';
  if(z&&z.p)h+=npHero({ico:symIc('IQD'),t:'دۆلار',s:'USD/IQD',v:N(z.p),d:qDelta(z.hist),t2:'IQD',sp:z.hist,
   k:`<div class="nb-k"><div><small>بەرزترین ئەمڕۆ</small><b class="ltr">${N(Math.max(...(z.hist||[z.p])))}</b></div><div><small>نزمترین ئەمڕۆ</small><b class="ltr">${N(Math.min(...(z.hist||[z.p])))}</b></div></div>`});
  if(G&&G.k21){h+=`<div class="ntl"><b>زێڕی ناوخۆ</b><span>مسقاڵ بە دینار</span></div><div class="ng">
   ${[['عەیار 21',G.k21,G.b21],['عەیار 18',G.k18,G.b18]].filter(r=>r[1]).map(r=>npRow({ico:symIc('GOLDIQ'),t:r[0],s:'فرۆشتن · کڕینەوە',v:N(r[1]),s2:r[2]?N(r[2]):''})).join('')}</div>
   <div class="nfoot">${ic('clock',13,2.2)}<span class="ltr">${esc(fTime(G.t))}</span></div>`}
  const sm=[];
  if(A&&A.p)sm.push(npRow({ico:PIC('XAG'),t:'زیوی پاڵم',s:'نرخی بازاڕ',v:'$'+N(A.p),c:(d=>d?(d>0?'+':'-')+N(Math.abs(d)):'')(qDelta(A.hist)),u:qDelta(A.hist)>=0,sp:A.hist}));
  if(E&&E.b)sm.push(npRow({ico:FL('eu'),t:'یۆرۆ',s:'100 یۆرۆ بە دۆلار',v:E.b,s2:'فرۆشتن '+E.s}));
  if(sm.length)h+=`<div class="ntl"><b>ناوخۆی تر</b></div><div class="ng">${sm.join('')}</div>`;
  return h?h+`<div class="nfoot">نرخی بازاڕی ناوخۆ، هەر 15 خولەک نوێ دەبێتەوە</div>`:'<div class="tvfb">نرخەکان بار نەبوون، ئینتەرنێتەکەت بپشکنە.</div>'}
 const tabs=`<div class="mkf" role="group">${[['all','هەمووی'],...WQ.map(g=>[g[0],g[1]])].map(t=>`<button type="button" data-wc="${t[0]}" aria-pressed="${WC===t[0]}">${t[1]}</button>`).join('')}</div>`;
 const rows=WQ.filter(g=>WC==='all'||g[0]===WC).map(g=>{const r=g[2].map(([sym,n,sub,icn,cl,dg])=>{const q=qx(sym);if(!q||q.p==null)return '';const u=(q.chg||0)>=0;
   return npRow({href:'#chart',at:` data-qs="${sym}"`,ico:WICO[sym]||`<span class="nq-l ${cl}">${icn||esc(sub.slice(0,1))}</span>`,t:n,s:`<span class="ltr">${sub}</span>`,sp:q.spark,u,
    v:(cl==='fx'&&sym!=='DXY'?'':'$')+Number(q.p).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),c:(u?'+':'-')+Math.abs(q.chg||0).toFixed(2)+'%'})}).join('');
  return r?`<div class="ntl"><b>${g[1]}</b></div><div class="ng">${r}</div>`:''}).join('');
 return `${tabs}${rows}<div class="nfoot">${live?'نرخەکان ڕاستەوخۆن، هەر 30 چرکە نوێ دەبنەوە':`${m<1?'ئێستا نوێ کرایەوە':`پێش ${m} خولەک نوێ کرایەوە`}`}</div>`}
const WICO=new Proxy({},{get:(o,k)=>symIc(k)||''});
function vChart(){const nm=(CSN.find(x=>x[0]===CS)||[])[1]||CS;
 return `${nTop('نرخەکان')}<div class="seg2" role="group" aria-label="بازاڕ"><button data-pseg="local" aria-pressed="${PSEG==='local'}">ناوخۆ</button><button data-pseg="world" aria-pressed="${PSEG==='world'}">جیهانی</button></div>
 <div id="mq" class="mq"></div>
 <div class="ntl" id="chs"><b>چارتی زیندوو</b><span class="nlive"><i></i>زیندوو</span></div>
 <div class="symchips" role="group" aria-label="جووت">${CSN.map(x=>`<button data-cs="${x[0]}" aria-pressed="${CS===x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="ng ngp"><div class="qtop"><b>${nm}</b></div><div id="tvq" class="tvq"></div>
 <div class="tfchips" role="group" aria-label="کات">${TFS.map(x=>`<button data-tf="${x[0]}" aria-pressed="${TF===x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="chwrap" id="chw"><div class="tv tvc" id="tvc"><div class="tvfb">چارت بار دەبێ...</div></div>
 <button class="fsb" id="fsb" aria-label="شاشەی تەواو">${ic('expand',18,2)}</button><button class="fsx" id="fsx" aria-label="داخستن">${ic('x',20,2.4)}</button></div></div>
 ${myLv()}${calcHTML()}`}
function mountWorld(){const el=$('wn');if(!el||el.dataset.m)return;el.dataset.m=1;if(PREVIEW){el.innerHTML='<div class="tvfb">هەواڵە جیهانییەکان لەسەر ماڵپەڕەکەت دەرئەکەون و خۆیان نوێ ئەبنەوە</div>';return}
 tvWidget(el,'timeline',{feedMode:'all_symbols',isTransparent:false,backgroundColor:'#0E1430',displayMode:'regular',width:'100%',height:'100%',colorTheme:'dark',locale:'en'})}
let CS='XAUUSD';
const CSN=[['XAUUSD','زێڕ'],['XAGUSD','زیو'],['NAS100','نازداک'],['EURUSD','یۆرۆ'],['BTCUSD','بیتکۆین'],['DXY','دۆلار']],TFS=[['15','15 خولەک'],['60','1 کاتژمێر'],['240','4 کاتژمێر'],['D','ڕۆژانە'],['W','هەفتانە']];let TF='60';
function mountChart(){const el=$('tvc'),q=$('tvq');if(!el)return;if(PREVIEW){el.innerHTML='<div class="tvfb">چارتی زیندوو لەسەر ماڵپەڕەکەت کار ئەکات.<br>لێرە تەنها پێشبینینی دیزاینە.</div>';if(q)q.innerHTML='';return}
 if(q)tvWidget(q,'single-quote',{symbol:TV[CS],width:'100%',isTransparent:true,colorTheme:'dark',locale:'en'});
 tvWidget(el,'advanced-chart',{autosize:true,symbol:TV[CS],interval:TF,timezone:'Asia/Baghdad',theme:'dark',style:'1',locale:'en',backgroundColor:'#0E1430',gridColor:'rgba(255,255,255,0.04)',hide_top_toolbar:true,hide_side_toolbar:true,hide_legend:false,hide_volume:true,withdateranges:false,allow_symbol_change:false,save_image:false,calendar:false,details:false,hotlist:false,support_host:'https://www.tradingview.com'})}
function myLv(){const a=D.latestFull,t=D.teaser,sym=(a||t||{}).sym;if(sym!==CS)return '';
 if(!PRO())return `<a class="mylv lk" href="#pro">${ic('lock',16,2)}<span>ئاستەکانی شیکاریی ئێمە بۆ ئەندامانی پڕۆیە</span></a>`;
 const L=(a.levels||[]).slice().sort((x,y)=>y.p-x.p),pe=(a.path||[]).map(Number).pop();if(!L.length)return '';
 return `${sec('ئاستەکانی ئێمە','#analysis','شیکارییەکە')}<div class="lvchips">${L.map(x=>{const c=pe!=null&&Math.abs(+x.p-pe)<.01?'g':x.t==='r'||x.inv?'r':'s';return `<a href="#analysis" class="lvc ${c}"><b class="ltr">${Number(x.p).toLocaleString('en-US')}</b><small>${esc(x.l||'')}</small></a>`}).join('')}</div>`}

/* ---------- components ---------- */
// one menu button in the top bar: Settings, Pro, notifications, support, about
function toast(t){const e=document.createElement('div');e.className='tst';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.classList.add('on'),20);setTimeout(()=>{e.classList.remove('on');setTimeout(()=>e.remove(),400)},3200)}
// ---------- account: sign in with Telegram (acct.js on the server) ----------
const ACC=()=>{try{return JSON.parse(ls.get('byx_user')||'null')}catch(e){return null}};
const ACCERR={not_ready:'چوونەژوورەوە بەم زووانە کار دەکات',dev_taken:'ئەم مۆبایلە پێشتر هەژمارێکی تری لەسەر دروست کراوە. هەر مۆبایلێک تەنها یەک هەژماری هەیە.',phone_taken:'ئەم ژمارەیە پێشتر هەژماری لەسەر دروست کراوە.',banned:'ئەم هەژمارە ڕاگیراوە.',expired:'کاتەکەی تەواو بوو، دووبارە هەوڵ بدەرەوە.',net:'ئینتەرنێتەکەت بپشکنە.',server:'هەڵەیەک ڕوویدا، دووبارە هەوڵ بدەرەوە.'};
let PENDT=0;
async function pendPoll(){clearTimeout(PENDT);if(ls.get('byx_sess'))return;let p=null;try{p=JSON.parse(ls.get('byx_pend')||'null')}catch(e){}
 if(!p||!p.t||Date.now()-p.at>88e4){if(p)localStorage.removeItem('byx_pend');return}
 if(document.querySelector('.agr .acs')||document.visibilityState!=='visible'){PENDT=setTimeout(pendPoll,2500);return}
 if(p.app&&!document.getElementById('lkx')){accSheet(p,true);return} // the phone closed the app meanwhile: show the waiting part again, not an empty sign-in page
 const r=await api('acct/poll',{token:p.t,dev:devId()},8000);
 if(r.ok&&r.sess){localStorage.removeItem('byx_pend');ls.set('byx_sess',r.sess);ls.set('byx_user',JSON.stringify(r.user||{}));toast('هەژمارەکەت ئامادەیە');GATE=false;setTimeout(proRestore,1200);$('app').innerHTML='';render();setTimeout(welcomeFlow,1200);ownerPro();invJoin();return}
 if(!r.ok&&r.err!=='net'){localStorage.removeItem('byx_pend');return}
 PENDT=setTimeout(pendPoll,2500)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pendPoll()});
setTimeout(pendPoll,500); // opened again in the middle of signing in
async function accLogin(){const j=await api('acct/start',{dev:devId(),lang:LANG});if(!j.ok){toast(ACCERR[j.err]||ACCERR.server);return}
 const p={t:j.token,at:Date.now(),app:j.app,link:j.link};ls.set('byx_pend',JSON.stringify(p));accSheet(p,false)}
// the sign-in sheet: small steps on top, the waiting part big. back=true: the person has come back from Telegram
function accSheet(p,back){const old=document.querySelector('.agr.acw');if(old)old.remove();
 const o=document.createElement('div');o.className='agr acw';
 let t0=0,TK=0,live=true,busy=0,PT=0;
 const openTg=()=>{let gone=false;const v=()=>{if(document.visibilityState==='hidden')gone=true};document.addEventListener('visibilitychange',v);location.href=p.app;setTimeout(()=>{document.removeEventListener('visibilitychange',v);if(!gone&&document.visibilityState==='visible')location.href=p.link},1600)};
 o.innerHTML=`<div class="agr-s acs"><i class="mnu-g"></i><div class="acs-hd"><span class="acs-i">${ic('tg',19,1.9)}</span><b>لە تێلێگرام هەژمارەکەت دروست بکە</b></div>
 <div class="acs-st"><div><span class="ltr">1</span>لە بۆتەکە <b class="ltr">START</b> دابگرە</div><div><span class="ltr">2</span>دوگمەی «ناردنی ژمارەکەم» دابگرە</div><div><span class="ltr">3</span>بگەڕێوە بۆ ئێرە، خۆکارانە دەچیتە ژوورەوە</div></div>
 <div class="acs-w" role="status"><div class="acw-r"><svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="acwg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#B8862F"/><stop offset="1" stop-color="#F9E3AE"/></linearGradient></defs><circle cx="80" cy="80" r="70"/><circle class="p" cx="80" cy="80" r="70" pathLength="100"/></svg><i></i><img src="logo-g.png" alt=""></div>
 <b class="acw-t">چاوەڕێین...</b><p class="acw-p"></p><span class="acw-c ltr" id="acwC">0:00</span></div>
 <div class="acs-e" id="acsE" hidden></div>
 <button type="button" class="btn pri" data-tgo>${ic('tg',18,1.9)}کردنەوەی تێلێگرام</button><button type="button" class="btn gh" data-x>داخستن</button></div>`;
 document.body.appendChild(o);const q=x=>o.querySelector(x);
 const paint=()=>{const s=t0?Math.floor((Date.now()-t0)/1000):0;q('#acwC').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');q('.p').style.strokeDashoffset=String(100-Math.min(96,s<60?s/60*92:92+(s-60)/60*4));
  if(s>=75)q('.acw-p').textContent='هێشتا چاوەڕێین. ئەگەر ژمارەکەت نەناردووە، تێلێگرام بکەرەوە و بینێرە.'};
 const ret=()=>{if(o.classList.contains('ret'))return;o.classList.add('ret');t0=Date.now();q('.acw-t').textContent='چاوەڕێ بە، هەژمارەکەت ئامادە دەکەین';q('.acw-p').textContent='ئەگەر ژمارەکەت ناردووە، خۆکارانە دەچیتە ژوورەوە. دەکرێ تا یەک خولەک بخایەنێ.';q('[data-tgo]').classList.replace('pri','gh');paint();TK=setInterval(paint,1000)};
 q('.acw-p').textContent='دوای ناردنی ژمارەکەت لە تێلێگرام، بگەڕێوە ئێرە.';
 const end=()=>{live=false;clearTimeout(PT);clearInterval(TK);o.remove();document.removeEventListener('visibilitychange',vis);window.removeEventListener('pageshow',vis);window.removeEventListener('focus',vis)};
 const bad=t=>{const e=$('acsE');e.hidden=false;e.textContent=t;q('.acs-w').hidden=true;live=false;clearInterval(TK)};
 let was=back;q('[data-tgo]').onclick=openTg;
 o.onclick=e=>{if(e.target===o||e.target.closest('[data-x]')){localStorage.removeItem('byx_pend');end()}};
 const poll=async()=>{if(!live)return;if(busy&&Date.now()-busy<9000)return;clearTimeout(PT);const me=busy=Date.now();const r=await api('acct/poll',{token:p.t,dev:devId()},8000);if(busy!==me)return;busy=0;if(!live)return;
  if(r.ok&&r.sess){localStorage.removeItem('byx_pend');ls.set('byx_sess',r.sess);ls.set('byx_user',JSON.stringify(r.user||{}));end();toast('هەژمارەکەت ئامادەیە');GATE=false;setTimeout(proRestore,1200);$('app').innerHTML='';render();setTimeout(welcomeFlow,1200);ownerPro();invJoin();return}
  if(!r.ok&&r.err==='expired'&&ls.get('byx_sess')){end();return}
  if(!r.ok&&r.err!=='net'){localStorage.removeItem('byx_pend');bad(ACCERR[r.err]||ACCERR.server);return}
  if(Date.now()-p.at>9e5){localStorage.removeItem('byx_pend');bad(ACCERR.expired);return}
  PT=setTimeout(poll,2500)};
 const vis=()=>{if(document.visibilityState==='hidden'){was=true;return}if(was)ret();busy=0;poll()};
 document.addEventListener('visibilitychange',vis);window.addEventListener('pageshow',vis);window.addEventListener('focus',vis);
 if(back){ret();poll()}else{openTg();PT=setTimeout(poll,2500)}}
async function ownerPro(){const u=ACC();if(!u||!u.owner||PRO())return;const j=await api('owner',{sess:ls.get('byx_sess'),dev:devId()});if(j.ok){ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));ls.del('byx_until');D.pro=true;await reloadData();render()}}
async function proRestore(){if(PRO()||ls.get('byx_tok')||!ls.get('byx_sess')||(ACC()||{}).owner)return;const j=await api('restore',{sess:ls.get('byx_sess'),dev:devId()}).catch(()=>({}));if(j&&j.ok){ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));if(j.until)ls.set('byx_until',String(j.until));else ls.del('byx_until');D.pro=true;render();toast('پڕۆکەت گەڕایەوە')}}
async function accCheck(){const s=ls.get('byx_sess');if(!s)return;const last=+ls.get('byx_acc_ck')||0,me=ACC()||{};if(Date.now()-last<36e5&&(me.owner||me.beta||!LOCKED_APP)){ownerPro();proRestore();return}
 const j=await api('acct/me',{sess:s,dev:devId()});if(j.ok){const w=ACC()||{};ls.set('byx_user',JSON.stringify(j.user));ls.set('byx_acc_ck',String(Date.now()));if(j.user.owner!==w.owner||j.user.beta!==w.beta)render();ownerPro();proRestore();invJoin()}else if(j.err==='sess'||j.err==='banned'){ls.set('byx_sess','');ls.set('byx_user','');if(j.err==='banned')toast(ACCERR.banned);GATE=null;gateCheck()}}
async function trialStart(o){o=o||{};if(!ls.get('byx_sess')){accLogin();return}
 const run=async()=>{const j=await api('trial',{sess:ls.get('byx_sess'),dev:devId(),agree:ls.get('byx_agree')||''});
  if(j.ok){ls.set('byx_trial','1');ls.del('byx_ended');ls.set('byx_tok',j.token);ls.set('byx_exp',String(j.exp));ls.set('byx_until',String(j.until));D.pro=true;toast('3 ڕۆژ پڕۆت بۆ کرایەوە');await reloadData();if(o.after){render();o.after()}else{location.hash='#analysis';render()}return}
  if(j.err==='agree'){ls.del('byx_agree');agree(()=>run());return}
  if(j.err==='trial_used'){ls.set('byx_trial','1');toast('تاقیکردنەوەی خۆڕایی تەنها یەک جارە و پێشتر بەکارهاتووە');render();if(o.after)o.after();return}
  if(j.err==='login'){accLogin();return}
  toast(ACCERR[j.err]||ACCERR.server)};
 if(!ls.get('byx_agree'))agree(()=>run());else run()}
const TRIALOK=()=>!PRO()&&!ls.get('byx_trial')&&!ls.get('byx_ended')&&!ls.get('byx_tok');
let WFL=0;function welcomeFlow(){if(WFL||document.querySelector('.gfw,.tr2,.igw'))return;WFL=1;if(!giftNew()&&!onboard())installGuide()}
// shown when somebody without Pro opens the app: right after sign-up, then once a day until they take it
function giftDue(){const d=new Date(Date.now()+3*36e5).toISOString().slice(0,10);return !!ACC()&&TRIALOK()&&ls.get('byx_gift')!==d?d:''}
async function giftDaily(){if(!giftDue()||document.querySelector('.agr,.tr2,.igw,.rxp'))return;const j=await api('trial',{sess:ls.get('byx_sess'),dev:devId(),peek:1});if(j.err==='trial_used'){ls.set('byx_trial','1');render();return}if(j.ok&&!document.querySelector('.agr,.tr2,.igw'))giftNew()}
function giftNew(){const gd=giftDue();if(!gd)return false;ls.set('byx_gift',gd);
 const next=()=>{if(ls.get('byx_tour')&&Date.now()-((ACC()||{}).since||0)>36e5)return;if(!ls.get('byx_tour')){try{localStorage.setItem('byx_ob','1')}catch(e){}tour(true)}else installGuide()};
 const o=document.createElement('div');o.className='agr gfw';o.innerHTML=`<div class="agr-s gf" role="dialog" aria-modal="true" aria-labelledby="gfT"><div class="gf-h"><img src="img/rg-win.webp" alt=""><span class="gf-tag">🎁 ${T3('دیاری','هدية','Gift')}</span></div><b id="gfT" class="gf-t">${T3('3 ڕۆژ پڕۆ بە خۆڕایی بۆ تۆ','3 أيام برو مجاناً لك','3 days of Pro, free for you')}</b><div class="gf-l">${['خاڵی داخڵبوون و ستۆپ','ئامانجەکانی هەر شیکارییەک','پێشبینیی زێڕ پێش هەواڵە گەورەکان'].map(x=>`<div>${ic('check',14,3)}<span>${x}</span></div>`).join('')}</div><button type="button" class="gf-b" data-gfy>${T3('3 ڕۆژەکە وەربگرە','استلم الهدية','Claim the gift')}</button><button type="button" class="gf-n" data-gfn>${T3('دواتر','لاحقاً','Later')}</button></div>`;
 document.body.appendChild(o);const close=()=>{o.classList.add('out');setTimeout(()=>o.remove(),250)};
 o.addEventListener('click',e=>{if(e.target.closest('[data-gfy]')){close();trialStart({after:()=>setTimeout(next,700)})}else if(e.target.closest('[data-gfn]')||e.target===o){close();setTimeout(next,400)}});return true}

function trialCard(){return TRIALOK()?`<button type="button" class="trc" data-trial><span class="trc-n"><b class="ltr">3</b><small>ڕۆژ</small></span><span class="trc-x"><b>پڕۆ بە خۆڕایی</b><small>خاڵی داخڵبوون، ئامانج و پێشبینییەکان بۆت دەکرێنەوە</small></span><span class="trc-b">وەریبگرە</span></button>`:''}
// the button on locked parts: people who still have the free 3 days take them right there
const proBtn=(c,t)=>TRIALOK()&&ACC()?`<button type="button" class="${c}" data-trial>${ic('star',16,2)}3 ڕۆژ بە خۆڕایی بیکەرەوە</button>`:`<a class="${c}" href="#pro">${ic('lock',16,2)}${t}</a>`;
// ---------- Rexo chat ----------
let CH={m:[],mode:'rx',busy:false,poll:null,loaded:false};
const CHIPS=['پڕۆ چییە و چەندە؟','چۆن پارە بدەم؟','تاقیکردنەوەی خۆڕایی','ئەنجامەکان لە کوێن؟','چۆن ڕیسکەکەم کۆنترۆڵ بکەم؟'];
function chMsg(m,last){if(m.f==='u')return `<div class="cm u"><p data-nt>${esc(m.x)}</p></div>`;
 const tm=m.f==='team';return `<div class="cm r${tm?' tm':''}"><img src="${tm?'logo-g.png':'img/rx-av4.png'}" alt=""><div><small>${tm?'تیمی بایڕێکس':'ڕێکسۆ'}</small><p data-nt>${esc(m.x)}</p>${m.esc&&last?`<button type="button" class="cesc" data-team>${ic('tg',15,2)}نامە بۆ پشتگیری BYREX لە تێلێگرام</button>`:''}</div></div>`}
function chList(){const u=ACC()||{},nm=u.name?esc(String(u.name).split(' ')[0]):'';
 const hi=`<div class="cm r"><img src="img/rx-av4.png" alt=""><div><small>ڕێکسۆ</small><p>سڵاو${nm?' '+nm:''}! من ڕێکسۆم، هاوڕێی ترەیدەرەکانی بایڕێکس. دەربارەی ئەپەکە، پڕۆ، یان ترەیدینگ و ڕیسک هەر پرسیارێکت هەیە بینووسە. ئەگەر شتێک پێویستی بە تیمەکەمان بوو، لە تێلێگرام نامە بۆ پشتگیری BYREX بنێرە.</p></div></div>`;
 const lastRx=CH.m.map(m=>m.f).lastIndexOf('rx');
 return hi+CH.m.map((m,i)=>chMsg(m,i===lastRx&&i===CH.m.length-1)).join('')+(CH.busy?'<div class="cm r typ"><img src="img/rx-av4.png" alt=""><div><p><i></i><i></i><i></i></p></div></div>':'')}
function chPaint(scroll){const el=$('cms');if(!el)return;el.innerHTML=chList();const st=$('chs');if(st)st.textContent='هاوڕێی ترەیدەرەکان';
 const bn=$('ctb');if(bn)bn.hidden=true;const it=$('cit');if(it)it.placeholder='پرسیارەکەت بنووسە...';
 if(scroll!==false)requestAnimationFrame(()=>{const sc=RXO&&$('rxp');if(sc)sc.querySelector('.cms').scrollTo({top:1e9,behavior:CH.loaded?'smooth':'auto'});else window.scrollTo({top:1e9,behavior:CH.loaded?'smooth':'auto'})})}
// ---------- public chat (rooms) ----------
const RM={room:'all',m:[],busy:false,poll:0,owner:false,muted:false,loaded:false};
const RMERR={slow:'کەمێک چاوەڕێ بکە، هەر 5 چرکە جارێک دەتوانیت بنووسیت.',link:'ناردنی لینک و ئەکاونت لە چاتدا ڕێگەپێدراو نییە.',muted:'ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.',banned:'لە چاتی گشتی دەرکرایت، چونکە یاساکانی چاتت شکاند (ڕیکلام، سیگناڵ، جنێو یان شتی نایاسایی).',long:'نامەکە درێژە، تەنها 300 پیت.',login:'سەرەتا بە تێلێگرام بچۆ ژوورەوە.',net:'ئینتەرنێت نییە.'};
function rmTime(at){const d=iq(at);return `${d.hour}:${d.minute}`}
const RMC=['#E4C27A','#7FC8F8','#8FD9A8','#F4A78B','#C7B1F5','#F2B5D4','#9ADBD3'];
const rmCol=n=>{let h=0;for(const c of String(n||''))h=(h*31+c.codePointAt(0))>>>0;return RMC[h%RMC.length]};
const rmAva=m=>m.o?'<span class="rma by"><img src="logo-g.png" alt=""></span>':`<span class="rma" style="--nc:${rmCol(m.n)}">${esc(String(m.n||'?').trim().charAt(0).toUpperCase())}${avImg(m.a)}</span>`;
const rmDay=at=>{const k=d=>{const o=iq(d);return o.year+'-'+o.month+'-'+o.day},t=k(at);return t===k(Date.now())?'ئەمڕۆ':t===k(Date.now()-864e5)?'دوێنێ':`${+iq(at).day}/${+iq(at).month}`};
function rmList(){if(!RM.loaded)return '<div class="rm-e">...</div>';if(!RM.m.length)return `<div class="rm-e">${ic('chat',28,1.8)}<b>یەکەم کەس بە کە قسە دەکات</b><small>سڵاو لە ترەیدەرەکانی تر بکە</small></div>`;
 let prev='',day='';return RM.m.map((m,i)=>{const who=x=>x?(x.me?'me':x.o?'by':x.n):'',d=rmDay(m.at),nd=d!==day;if(nd)prev='';day=d;const same=prev===who(m);prev=who(m);const nx=RM.m[i+1],last=!nx||who(nx)!==who(m)||rmDay(nx.at)!==d;
  return `${nd?`<div class="rmd"><span>${d}</span></div>`:''}<div class="rmm${m.me?' me':''}${m.o?' own':''}${same?' cont':''}${last?' end':''}" style="--nc:${rmCol(m.n)}">${m.me?'':last?rmAva(m):'<i class="rma no"></i>'}<div class="rmx">${!m.me&&!same?`<small class="rmn">${esc(m.n)}${m.o?`<span class="rmb">${ic('check',10,3)}</span>`:''}</small>`:''}<p>${esc(m.x)}<time class="ltr">${rmTime(m.at)}</time></p></div>${RM.owner&&!m.me?`<span class="rmo"><button type="button" data-rdel="${m.id}" aria-label="سڕینەوە">${ic('x',13,2.4)}</button>${m.u?`<button type="button" data-rmute="${m.u}" aria-label="بێدەنگکردن">${ic('bell',13,2.2)}</button>`:''}</span>`:''}</div>`}).join('')}
// the rules people see are the ones room.js enforces
const RMRULES=[['ڕیکلام مەکە','ژمارەی مۆبایل، کەناڵ، گروپ و پەیج دامەنێ.'],['لینک مەنێرە','هیچ لینک و ئەکاونتێک ڕێگەپێدراو نییە.'],['سیگناڵ دامەنێ','کڕین و فرۆشتن بە نرخ و ستۆپ و ئامانجەوە مەنووسە.'],['جنێو مەدە','ڕێز لە هەمووان بگرە.'],['باسی شتی نایاسایی مەکە','وەک قومار، ماددەی هۆشبەر و هاک.']];
const rmNo=`<span class="rno">${['ڕیکلام','لینک','سیگناڵ','جنێو'].map(x=>`<em>${ic('x',11,3)}${x}</em>`).join('')}</span>`;
function rmRules(first){if(document.querySelector('.agr.rmk'))return;const o=document.createElement('div');o.className='agr rmk';o.innerHTML=`<div class="agr-s" role="dialog" aria-modal="true" aria-labelledby="rmkT"><span class="rmk-i">${ic('shield',30,1.9)}</span><b id="rmkT" class="agr-t">یاساکانی چات</b><p class="agr-p">پێش ئەوەی بنووسیت، ئەمانە بزانە</p><ol class="rmk-l">${RMRULES.map((r,i)=>`<li><i>${i+1}</i><span><b>${r[0]}</b><small>${r[1]}</small></span></li>`).join('')}</ol><div class="rmk-w">${ic('lock',18,2)}<span>هەر کەسێک یاسایەک بشکێنێ، یەکسەر لە چات دەردەکرێ و نامەکانی دەسڕدرێنەوە.</span></div><button type="button" class="btn pri" data-rok>${first?'تێگەیشتم، با دەست پێ بکەین':'تێگەیشتم'}</button></div>`;
 document.body.appendChild(o);const c=()=>{ls.set('byx_rmr','1');o.classList.add('out');setTimeout(()=>o.remove(),250)};o.onclick=e=>{if(e.target.closest('[data-rok]')||(!first&&e.target===o))c()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-rules]'))rmRules()});
const AVU=a=>{if(!a)return '';const p=String(a).split('.');return /^[0-9a-f]{16}$/.test(p[0])?`/api/av/img/${p[0]}?v=${encodeURIComponent(p[1]||'')}`:''};
const avImg=a=>{const u=AVU(a);return u?`<img src="${u}" alt="" loading="lazy" onerror="this.remove()">`:''};
const AVWHY={nudity:'وێنەی ڕووت ڕێگەپێدراو نیە.',sexual:'وێنەی سێکسی ڕێگەپێدراو نیە.',ads:'وێنەی ڕیکلام، ژمارە، لینک، کەناڵ یان سیگناڵ ڕێگەپێدراو نیە.',violence:'وێنەی توندوتیژی ڕێگەپێدراو نیە.',drugs:'وێنەی ماددەی هۆشبەر ڕێگەپێدراو نیە.',hate:'ئەم جۆرە وێنەیە ڕێگەپێدراو نیە.'};
const AVERR={limit:'ڕۆژانە تەنیا 3 جار دەتوانیت وێنەکەت بگۆڕیت.',blocked:'ڕێگەت پێ نەدراوە وێنەی پڕۆفایل دابنێیت.',try_later:'ئێستا ناتوانین وێنەکە بپشکنین، کەمێکی تر هەوڵ بدەرەوە.',not_ready:'ئێستا ناتوانین وێنەکە بپشکنین، کەمێکی تر هەوڵ بدەرەوە.',bad_img:'ئەم وێنەیە ناخوێندرێتەوە، وێنەیەکی تر هەڵبژێرە.',login:'سەرەتا بچۆ ژوورەوە.'};
function avShrink(file){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),m=Math.min(im.width,im.height);x.fillStyle='#000';x.fillRect(0,0,S,S);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);ok(c.toDataURL('image/jpeg',.86))};im.src=r.result};r.readAsDataURL(file)})}
async function avPick(){const acc=ACC();if(!acc){accLogin();return}const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;
 const box=$('avmsg');const say=(t,bad)=>{if(box){box.textContent=trS(t);box.className='av-m'+(bad?' bad':'');box.hidden=false}};
 let img;try{img=await avShrink(f)}catch(e){say(AVERR.bad_img,1);return}
 const pv=$('avpv');if(pv)pv.innerHTML=`<img src="${img}" alt="">`;say('وێنەکە دەپشکنرێت...');document.querySelector('.lx-av')&&document.querySelector('.lx-av').classList.add('chk');
 const j=await api('av/set',{sess:ls.get('byx_sess'),dev:devId(),img}).catch(()=>({ok:false,err:'try_later'}));document.querySelector('.lx-av')&&document.querySelector('.lx-av').classList.remove('chk');
 if(j.ok){const u=ACC()||{};u.av=j.av;ls.set('byx_user',JSON.stringify(u));say('وێنەکەت دانرا ✓');setTimeout(()=>{if(location.hash==='#profile')render()},900)}
 else{if(pv)pv.innerHTML=avImg((ACC()||{}).av);say(j.err==='refused'?(AVWHY[j.why]||AVWHY.hate):(AVERR[j.err]||AVERR.try_later),1)}};inp.click()}
async function avDel(){if(!confirm(trS('وێنەی پڕۆفایلەکەت لادەبرێت؟')))return;const j=await api('av/del',{sess:ls.get('byx_sess'),dev:devId()});if(j.ok){const u=ACC()||{};delete u.av;ls.set('byx_user',JSON.stringify(u));render()}}
async function wmFind(){const c=prompt(trS('ئەو کۆدەی لەسەر سکرین شۆتەکەیە بنووسە (بۆ نموونە K7Q4M)'));if(!c)return;
 const j=await api('acct/wmfind',{sess:ls.get('byx_sess'),dev:devId(),code:c});
 if(!j.ok){alert(trS(j.err==='none'?'هیچ هەژمارێک بەم کۆدە نیە.':'نەتوانرا بپشکنرێ، دووبارە هەوڵ بدەرەوە.'));return}
 const w=j.who;alert(`${trS('ناو')}: ${w.name||'—'}\n${trS('ژمارە')}: +${w.phone||'—'}\n${trS('تێلێگرام')}: ${w.tg?'@'+w.tg:'—'}\n${trS('هەژمار دروستکراوە')}: ${String(w.since||'—').slice(0,10)}`)}
async function avAdmin(){const o=document.createElement('div');o.className='agr';o.innerHTML=`<div class="agr-s bnl"><b class="bnl-t">${trS('وێنەکانی پڕۆفایل')}</b><div id="avl">...</div></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
 const load=async()=>{const j=await api('av/recent',{sess:ls.get('byx_sess'),dev:devId()});const el=o.querySelector('#avl');if(!j.ok){el.textContent='—';return}
  el.innerHTML=`<div class="avg">${j.list.length?j.list.map(x=>`<div class="avi"><span>${avImg(x.av)}</span><b>${esc(x.n||'?')}</b><small class="ltr">${esc(String(x.at).slice(0,16).replace('T',' '))}</small><button type="button" class="btn gh" data-avrm="${esc(x.uid)}">${trS('سڕینەوە')}</button><button type="button" class="btn gh" data-avbl="${esc(x.uid)}">${trS('سڕینەوە و ڕێگرتن')}</button></div>`).join(''):`<p class="hl-e">${trS('هێشتا کەس وێنەی دانەناوە.')}</p>`}</div>
  ${j.refused&&j.refused.length?`<b class="bnl-t" style="margin-top:14px">${trS('وێنە ڕەتکراوەکان')}</b>${j.refused.slice(0,30).map(x=>`<div class="bnr-h" style="padding:6px 0"><b>${esc(x.n||'?')}</b><span>${trS(({nudity:'ڕووت',sexual:'سێکسی',ads:'ڕیکلام',violence:'توندوتیژی',drugs:'هۆشبەر',hate:'ڕق'})[x.why]||x.why)} · <span class="ltr">${esc(String(x.at).slice(0,16).replace('T',' '))}</span></span></div>`).join('')}`:''}`};
 o.addEventListener('click',async e=>{const r=e.target.closest('[data-avrm],[data-avbl]');if(!r)return;const bl=!!r.dataset.avbl;if(!confirm(trS(bl?'وێنەکە دەسڕدرێتەوە و ئیتر ناتوانێ وێنە دابنێ؟':'وێنەکە دەسڕدرێتەوە؟')))return;const j=await api('av/remove',{sess:ls.get('byx_sess'),dev:devId(),uid:r.dataset.avrm||r.dataset.avbl,block:bl});if(j.ok)load()});load()}
let WMC='';function wmApply(){const c=(ACC()||{}).wm||'',lt=document.documentElement.classList.contains('lt');if(!c||c+lt===WMC)return;WMC=c+lt;
 const t=`BYREX · ${c}`,f=lt?'#3a2a10':'#ffffff',svg=`<svg xmlns='http://www.w3.org/2000/svg' width='230' height='150'><text x='18' y='92' transform='rotate(-24 115 75)' font-family='Arial,sans-serif' font-size='17' font-weight='700' letter-spacing='2' fill='${f}' fill-opacity='.55'>${t}</text></svg>`;
 let st=document.getElementById('wmst');if(!st){st=document.createElement('style');st.id='wmst';document.head.appendChild(st)}
 st.textContent=`.prow>.wm{background:url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 0 0/230px 150px repeat,url(wm-g.png) 0 0/380px 250px repeat;opacity:.22}`}
const BANWHY={ad:'ڕیکلام',signal:'دانانی سیگناڵ',abuse:'جنێو و قسەی ناشیرین',illegal:'باسکردنی شتی نایاسایی'};
function banCard(b){const d=new Date(b.at),t=isNaN(d)?'':`${d.toLocaleDateString('en-GB',{timeZone:'Asia/Baghdad',day:'numeric',month:'numeric',year:'numeric'})} · ${d.toLocaleTimeString('en-GB',{timeZone:'Asia/Baghdad',hour:'2-digit',minute:'2-digit'})}`;
 return `<div class="bnc"><b>${trS('لە چاتی گشتی دەرکرایت')}</b><p>${trS('هۆکار')}: <em>${trS(BANWHY[b.why]||'شکاندنی یاساکانی چات')}</em></p><small>${trS('ئەمە ئەو نامەیەیە کە ناردت')}:</small><q dir="auto">${esc(b.x||'')}</q><span class="ltr">${t}</span><p class="bnf">${trS('ئەگەر پێت وایە بە هەڵە دەرکراویت، لە ڕێکخستن پەیوەندی بە پشتگیرییەوە بکە.')}</p></div>`}
async function banList(){const o=document.createElement('div');o.className='agr';o.innerHTML=`<div class="agr-s bnl"><b class="bnl-t">${trS('دەرکراوەکانی چات')}</b><div id="bnl">...</div></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
 const load=async()=>{const j=await api('room/bans',{sess:ls.get('byx_sess'),dev:devId(),room:'all'});const el=o.querySelector('#bnl');if(!j.ok){el.textContent='—';return}
  el.innerHTML=j.list.length?j.list.map(b=>`<div class="bnr"><div class="bnr-h"><b>${esc(b.n||'?')}</b><span class="ltr">${b.p?'+'+esc(b.p):''}${b.tg?' · @'+esc(b.tg):''}</span></div>${banCard(b).replace('class="bnc"','class="bnc sm"')}<button type="button" class="btn gh" data-unban="${esc(b.uid)}">${trS('گەڕاندنەوە بۆ چات')}</button></div>`).join(''):`<p class="hl-e">${trS('هیچ کەس دەرنەکراوە.')}</p>`};
 o.addEventListener('click',async e=>{const u=e.target.closest('[data-unban]');if(!u)return;if(!confirm(trS('دڵنیایت دەیگەڕێنیتەوە بۆ چات؟')))return;const j=await api('room/unban',{sess:ls.get('byx_sess'),dev:devId(),room:'all',uid:u.dataset.unban});if(j.ok)load()});load()}
function rmPaint(scroll){const el=$('rmm');if(!el)return;const V0=$('vw'),atEnd=V0.clientHeight+V0.scrollTop>=V0.scrollHeight-80;el.innerHTML=rmList();const bb=$('rmbans');if(bb)bb.hidden=!RM.owner;const mt=$('rmmt');if(mt){mt.hidden=!RM.muted;mt.innerHTML=RM.ban?banCard(RM.ban):trS('ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.')}const cb=document.querySelector('.cbar');if(cb)cb.hidden=!!RM.muted;
 if(scroll||atEnd)requestAnimationFrame(()=>scrollTo({top:1e9,behavior:RM.loaded&&!scroll?'smooth':'auto'}))}
function hcAgo(t){const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ئێستا':m<60?m+' خولەک':m<1440?Math.round(m/60)+' کاتژمێر':Math.round(m/1440)+' ڕۆژ'}
function hcRow(m,k,st){return `<div class="hl-r${m.o?' own':''}${m.me?' me':''}" data-id="${esc(m.id||'')}"${st?` style="animation-delay:${k*.18}s"`:''}>${rmAva(m)}<p><b style="--nc:${rmCol(m.n)}">${esc(m.n||'')}</b><span dir="auto">${esc(m.x||'')}</span></p><small>${hcAgo(+new Date(m.at))}</small></div>`}
const HCN=2;function hcRows(M,st){const L=(M||[]).slice(-HCN);if(!L.length)return `<p class="hl-e">${trS('هێشتا کەس قسەی نەکردووە. یەکەم کەس بە!')}</p>`;return L.map((m,k)=>hcRow(m,k,st)).join('')}
const hcCard=()=>`<div class="hcx" id="hcx"><a class="hcx-h" href="#room"><span class="hcx-i">${ic('chat',24,1.9)}</span><span class="hm-ct"><b>چاتی گشتی</b><small>لەگەڵ ترەیدەرەکانی تر قسە بکە</small></span><span class="nlive"><i></i>زیندوو</span></a>
  <a class="hcx-m" id="hcm" href="#room">${RM.m.length?hcRows(RM.m):ls.get('byx_sess')?'<i class="hcx-s"></i><i class="hcx-s"></i>':'<p class="hl-e">بچۆ ژوورەوە تا نامەکان ببینیت و قسە بکەیت.</p>'}</a>
  <a class="hcx-b" href="#room"><span>نامەکەت بنووسە...</span><i>${ic('send',18,2)}</i></a>
  <button type="button" class="hcx-r" data-rules>${ic('shield',15,2.1)}<b>یاساکان</b>${rmNo}</button></div>`;
let HCT=0;async function homeChat(){clearTimeout(HCT);if(!ls.get('byx_sess')||!$('hcm'))return;
 if(!document.hidden){const j=await api('room/list',{sess:ls.get('byx_sess'),dev:devId(),room:'all'}).catch(()=>({}));if(j&&j.ok){RM.m=j.m;const e=$('hcm');if(e){const L=j.m.slice(-HCN),have=new Set([...e.querySelectorAll('.hl-r')].map(x=>x.dataset.id));if(!e.querySelector('.hl-r')||[...have].some(id=>!L.some(m=>m.id===id))&&!L.some(m=>have.has(m.id))){e.innerHTML=hcRows(j.m,true)}else{const nw=L.filter(m=>!have.has(m.id));nw.forEach((m,k)=>{const d=document.createElement('div');d.innerHTML=hcRow(m,k,false);const r=d.firstChild;r.classList.add('nw');r.style.animationDelay=(k*.35)+'s';e.appendChild(r)});const R=[...e.querySelectorAll('.hl-r')];R.slice(0,Math.max(0,R.length-HCN)).forEach(x=>x.remove())}}}}
 HCT=setTimeout(()=>{if(location.hash===''||location.hash==='#home')homeChat()},20000)}
async function rmLoad(first){if(!ls.get('byx_sess'))return;const j=await api('room/list',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room});if(j.ok){const ch=j.m.length!==RM.m.length||(j.m.at(-1)||{}).id!==(RM.m.at(-1)||{}).id;RM.m=j.m;RM.owner=j.owner;RM.muted=j.muted;const bch=JSON.stringify(j.ban||null)!==JSON.stringify(RM.ban||null)||!!j.muted!==!!RM._mu||!!j.owner!==!!RM._ow;RM._mu=!!j.muted;RM._ow=!!j.owner;RM.ban=j.ban||null;const was=RM.loaded;RM.loaded=true;if(ch||!was||bch)rmPaint(first)}}
async function rmSend(v){v=(v||'').replace(/\s+/g,' ').trim();if(!v||RM.busy)return;const n=$('rmn');RM.busy=true;
 const j=await api('room/send',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,text:v});RM.busy=false;
 if(j.ok){RM.m=j.m;rmPaint(true);if(n)n.hidden=true}else if(j.err==='banned'){RM.muted=true;RM.ban=j.ban||null;RM.m=RM.m.filter(m=>!m.me);rmPaint(true);const i=$('rmt');if(i)i.value='';if(n){n.textContent=RMERR.banned;n.hidden=false}}else{const i=$('rmt');if(i&&!i.value)i.value=v;if(n){n.textContent=RMERR[j.err]||'نامەکە نەنێردرا.';n.hidden=false}}}
function vRoom(){const me=ls.get('byx_sess');
 return `<i class="rmbg" aria-hidden="true"></i><div class="rmtop"><div class="chd"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('back',18,2)}</a><span class="hav rmh">${ic('chat',22,2)}</span><div class="hnm" style="flex:1"><b>چاتی گشتی</b><small class="nlive"><i></i>زیندوو</small></div><button type="button" class="ib" id="rmbans" data-rbans aria-label="دەرکراوەکان"${RM.owner?'':' hidden'}>${ic('lock',18,2)}</button></div>
 <button type="button" class="rmr" data-rules>${ic('shield',16,2.1)}<b>یاساکان</b>${rmNo}</button></div>
 ${me?`<div class="rml" id="rmm">${rmList()}</div><div class="rmmt" id="rmmt" hidden>ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.</div>
 <div class="cbar"><div class="rmerr" id="rmn" hidden></div><form class="cin" id="rmf"><input id="rmt" placeholder="نامەکەت بنووسە..." autocomplete="off" maxlength="300" enterkeyhint="send"><button type="submit" aria-label="ناردن">${ic('send',20,2)}</button></form></div>`
 :`<div class="rm-e" style="margin-top:30px">${ic('chat',30,1.8)}<b>بۆ بەشداربوون لە چاتەکە بچۆ ژوورەوە</b><small>بە هەژماری تێلێگرامەکەت، بە یەک کلیک</small><button type="button" class="btn pri" data-rlogin style="margin-top:12px">${ic('tg',18,1.8)}چوونەژوورەوە</button></div>`}`}
function rmBind(){const f=$('rmf');if(f)f.onsubmit=e=>{e.preventDefault();const i=$('rmt'),v=i.value;i.value='';rmSend(v)};
 $('vw').onclick=async e=>{if(e.target.closest('[data-rlogin]')){accLogin();return}if(e.target.closest('[data-rbans]')){banList();return}
  const d=e.target.closest('[data-rdel]');if(d){if(confirm2(d))return;const j=await api('room/del',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,id:d.dataset.rdel});if(j.ok){RM.m=j.m;rmPaint()}return}
  const mu=e.target.closest('[data-rmute]');if(mu){if(confirm2(mu))return;const j=await api('room/mute',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,uid:mu.dataset.rmute,hours:24});if(j.ok)rmLoad();return}};
 if(ls.get('byx_sess')&&!ls.get('byx_rmr'))rmRules(true);rmPaint(true);rmLoad(true);clearInterval(RM.poll);RM.poll=setInterval(()=>{if(location.hash!=='#room'){clearInterval(RM.poll);return}if(document.visibilityState==='visible')rmLoad()},4000)}
function vRexo(){return `<div class="chd"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('back',18,2)}</a><span class="hav rx"><img src="img/rx-av4.png" alt="ڕێکسۆ"><i class="on"></i></span><div class="hnm" style="flex:1"><b>ڕێکسۆ</b><small id="chs">هاوڕێی ترەیدەرەکان</small></div></div>${rxBody()}`}
function rxBody(){return `<div class="ctb" id="ctb" hidden><span>ئێستا لەگەڵ تیمی بایڕێکسیت</span><button type="button" class="btn gh sm" data-bot>گەڕانەوە بۆ ڕێکسۆ</button></div>
 <div class="cms" id="cms">${chList()}</div>
 <div class="cbar"><div class="cqs">${CHIPS.map(c=>`<button type="button" data-q="${esc(c)}">${c}</button>`).join('')}<button type="button" data-team>${ic('tg',14,2)}پشتگیری BYREX لە تێلێگرام</button></div>
 <form class="cin" id="cin"><input id="cit" placeholder="پرسیارەکەت بنووسە..." autocomplete="off" maxlength="800" enterkeyhint="send"><button type="submit" aria-label="ناردن">${ic('send',20,2)}</button></form></div>`}
// Rexo opens right where you are, like a Messenger chat head: tap to open, tap the head again to close
let RXO=false,RXY=null;
function rxOpen(){if(!ls.get('byx_sess')){accLogin();return}if(RXO)return;const f=$('rxfab');if(!f)return;RXO=true;animWatch();const b=f.querySelector('.rxb');if(b)b.remove();
 let p=$('rxp');if(!p){p=document.createElement('div');p.id='rxp';p.className='rxp';p.setAttribute('role','dialog');p.setAttribute('aria-label','ڕێکسۆ');document.body.appendChild(p)}
 const side=f.dataset.side||'l';p.className='rxp s'+side;let bd=$('rxbd');if(!bd){bd=document.createElement('div');bd.id='rxbd';bd.className='rxbd';bd.onclick=rxClose;document.body.appendChild(bd)}
 p.innerHTML=`<i class="rxp-g" aria-hidden="true"></i><div class="rxp-h"><div class="hnm"><b>ڕێکسۆ</b><small id="chs">هاوڕێی ترەیدەرەکان</small></div></div>${rxBody()}`;
 RXY=f.style.top;f.style.transition='left .32s cubic-bezier(.2,.9,.2,1),top .32s cubic-bezier(.2,.9,.2,1)';f.style.top=Math.round(innerHeight*.34-(f.offsetHeight||50)/2)+'px';f.classList.add('op');
 document.body.classList.add('rxo');requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('on');bd.classList.add('on')}));chBind(p);rxSwipe(p)}
// pull the sheet down to close it
function rxSwipe(p){const g=p.querySelector('.rxp-g'),h=p.querySelector('.rxp-h');let y0=null,dy=0;[g,h].forEach(el=>{if(!el)return;el.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;dy=0;p.style.transition='none'},{passive:true});el.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);p.style.transform=`translateY(${dy}px)`},{passive:true});el.addEventListener('touchend',()=>{if(y0==null)return;y0=null;p.style.transition='';p.style.transform='';if(dy>90)rxClose()})})}
function rxClose(){if(!RXO)return;RXO=false;const p=$('rxp'),f=$('rxfab'),bd=$('rxbd');if(p)p.classList.remove('on');if(bd)bd.classList.remove('on');document.body.classList.remove('rxo');clearInterval(CH.poll);
 if(f){f.classList.remove('op');if(RXY!=null)f.style.top=RXY}setTimeout(()=>{if(!RXO&&p)p.innerHTML=''},360)}
addEventListener('keydown',e=>{if(e.key==='Escape')rxClose()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#rexo"]');if(a&&!a.classList.contains('rxfab')){e.preventDefault();rxOpen()}},true);
async function chLoad(){if(!ls.get('byx_sess'))return;const j=await api('chat/list',{sess:ls.get('byx_sess'),dev:devId()});if(j.ok){const ch=j.m.length!==CH.m.length;CH.m=j.m;CH.mode=j.mode;if(ch||!CH.loaded)chPaint();CH.loaded=true;const d=$('rxdot');if(d)d.hidden=true}}
async function chSend(text,team,ctx){if(CH.busy)return;text=(text||'').trim();if(!text&&!team)return;if(!ls.get('byx_sess')){accLogin();return}
 if(text)CH.m.push({f:'u',x:text,at:new Date().toISOString()});CH.busy=CH.mode!=='team'&&!team;chPaint();
 const j=await api(team?'chat/team':'chat/send',{sess:ls.get('byx_sess'),dev:devId(),text,lang:LANG,...(ctx?{ctx}:{})});CH.busy=false;
 if(j.ok){CH.m=j.m;CH.mode=j.mode}else{CH.m.push({f:'rx',x:j.err==='limit'?'ئەمڕۆ زۆر نامەت نارد، سبەی دووبارە بنووسە.':'نامەکە نەگەیشت، ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.',at:new Date().toISOString()})}chPaint()}
function chBind(root){root=root||$('vw');const f=$('cin');if(!f)return;f.onsubmit=e=>{e.preventDefault();const i=$('cit'),v=i.value;i.value='';chSend(v)};
 root.onclick=async e=>{const q=e.target.closest('[data-q]');if(q){chSend(q.dataset.q);return}
  if(e.target.closest('[data-team]')){const i=$('cit');let v=i?i.value.trim():'';if(i)i.value='';if(!v){const lu=[...CH.m].reverse().find(m=>m.f==='u');v=lu?lu.x:''}location.href='https://t.me/byrexsupport'+(v?'?text='+encodeURIComponent(v):'');return}
  if(e.target.closest('[data-bot]')){const j=await api('chat/bot',{sess:ls.get('byx_sess'),dev:devId(),lang:LANG});if(j.ok){CH.m=j.m;CH.mode=j.mode;chPaint()}}};
 chPaint(false);chLoad();clearInterval(CH.poll);CH.poll=setInterval(()=>{if(!RXO&&location.hash!=='#rexo'){clearInterval(CH.poll);return}if(document.visibilityState==='visible')chLoad()},8000)}
async function pushDev(){if(ls.get('byx_psd')==='L'+LANG||!('serviceWorker' in navigator))return;try{const r=await navigator.serviceWorker.ready;const sub=await r.pushManager.getSubscription();if(sub){await fetch('/api/push/sub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub,dev:devId(),lang:LANG})});ls.set('byx_psd','L'+LANG)}}catch(e){}}
try{if(localStorage.getItem('byx_theme')==='lt')document.documentElement.classList.add('lt')}catch(e){}
function thmMeta(){const m=document.querySelector('meta[name=theme-color]'),d=document.documentElement;if(m)m.content=d.classList.contains('lt')?'#E9E1D0':'#0A0907'}
function rxFab(h){document.documentElement.dataset.v=h;thmMeta();let f=$('rxfab');const show=h!=='rexo'&&h!=='room'&&!document.body.classList.contains('lk0');
 if(!f){f=document.createElement('a');f.id='rxfab';f.className='rxfab';f.href='#rexo';f.setAttribute('aria-label','قسە لەگەڵ ڕێکسۆ');f.innerHTML='<img src="img/rx-av4.png" alt=""><i id="rxdot" hidden></i>';f.onclick=e=>{e.preventDefault();if(f._drag){f._drag=false;return}if(!ls.get('byx_sess')){accLogin();return}RXO?rxClose():rxOpen()};document.body.appendChild(f);rxDrag(f);setTimeout(rxHello,2200)}
 f.hidden=!show;document.body.classList.toggle('chat',h==='rexo'||h==='room')}
// Rexo chat head: drag it anywhere, it sticks to the nearest side (like Messenger)
function rxPlace(f,side,y){const m=12,w=f.offsetWidth||50,H=innerHeight,top=Math.max(70,Math.min(H-w-150,y));f.style.left=(side==='l'?m:innerWidth-w-m)+'px';f.style.right='auto';f.style.top=top+'px';f.style.bottom='auto';f.dataset.side=side}
function rxDrag(f){let p=null;try{p=JSON.parse(localStorage.getItem('byx_rxpos')||'null')}catch(e){}
 const def=()=>rxPlace(f,document.documentElement.dir==='ltr'?'r':'l',innerHeight-(f.offsetHeight||50)-160);
 requestAnimationFrame(()=>p?rxPlace(f,p.s,p.y*innerHeight):def());addEventListener('resize',()=>{const r=f.getBoundingClientRect();rxPlace(f,f.dataset.side||'l',r.top)});
 let sx,sy,ox,oy,on=false;
 f.addEventListener('pointerdown',e=>{if(RXO)return;on=true;f._drag=false;sx=e.clientX;sy=e.clientY;const r=f.getBoundingClientRect();ox=sx-r.left;oy=sy-r.top;f.setPointerCapture&&f.setPointerCapture(e.pointerId)});
 f.addEventListener('pointermove',e=>{if(!on)return;if(!f._drag&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;f._drag=true;f.classList.add('drg');const b=f.querySelector('.rxb');if(b)b.remove();f.style.transition='none';f.style.left=(e.clientX-ox)+'px';f.style.top=(e.clientY-oy)+'px';f.style.right='auto';f.style.bottom='auto';e.preventDefault()},{passive:false});
 const up=e=>{if(!on)return;on=false;f.classList.remove('drg');if(!f._drag)return;const r=f.getBoundingClientRect(),side=r.left+r.width/2<innerWidth/2?'l':'r';f.style.transition='left .28s cubic-bezier(.2,.9,.2,1),top .28s cubic-bezier(.2,.9,.2,1)';rxPlace(f,side,r.top);try{localStorage.setItem('byx_rxpos',JSON.stringify({s:side,y:parseFloat(f.style.top)/innerHeight}))}catch(e){};setTimeout(()=>{f._drag=false},350)};
 f.addEventListener('pointerup',up);f.addEventListener('pointercancel',up);f.style.touchAction='none'}
// a short bubble so people know Rexo is their helper (a few times, then rarely)
function rxHello(){const f=$('rxfab');if(!f||f.hidden||document.querySelector('.tr2')||sessionStorage.getItem('byx_rxh'))return;const n=+(ls.get('byx_rxhn')||0);if(n>=6&&Math.random()>.25)return;
 sessionStorage.setItem('byx_rxh','1');ls.set('byx_rxhn',String(n+1));const L=n===0?['سڵاو، من ڕێکسۆم 👋','یاریدەدەرت لەناو BYREX. هەر پرسیارێکت هەبوو دەستم لێ بدە.']:n===1?['دەتوانیت جووڵە بە شوێنەکەم بکەیت','']:['پرسیارت هەیە؟','من لێرەم، دەستم لێ بدە و بنووسە.'];
 const b=document.createElement('span');b.className='rxb '+(f.dataset.side==='r'?'r':'l');b.innerHTML=`<b>${trS(L[0])}</b>${L[1]?`<small>${trS(L[1])}</small>`:''}`;f.appendChild(b);setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),400)},6500)}
async function chPeek(){if(!ls.get('byx_sess'))return;const j=await api('chat/peek',{sess:ls.get('byx_sess'),dev:devId()});if(j.ok&&j.n){const d=$('rxdot');if(d)d.hidden=false;toast('تیمی بایڕێکس وەڵامی دایتەوە، ڕێکسۆ بکەرەوە')}}
// ---------- first-time tour ----------
const TOUR=[['wave','سڵاو، من ڕێکسۆم','با بە چەند چرکەیەک ئەپەکەت پیشان بدەم.'],
 ['stand','سەرەکی','نرخی زێڕ، دۆلار بە دینار، و ڕاستی پێشبینییەکانمان. هەر دوگمەیەکی شین کە تیرێکی پێوەیە، وەک «ئەنجامەکان»، دابگرە بۆ بینینی وردەکاری.'],
 ['think','شیکاری','ئایکۆنی دووەمی خوارەوە. شیکاری زێڕ و بازاڕەکانی تر، و تێبینییە کورتەکانی بازاڕ.'],
 ['alert','هەواڵ','ئایکۆنی سێیەم. هەواڵە گرنگەکانی هەفتە و هەواڵی جیهان. پێش هەر هەواڵێکی گەورە ئاگادارت دەکەینەوە.'],
 ['win','پڕۆفایل و پڕۆ','ئایکۆنی چوارەم. هەژمارەکەت، ئاگادارییەکان و پڕۆ. دەتوانیت 3 ڕۆژ پڕۆ بە خۆڕایی تاقی بکەیتەوە.'],
 ['wave','هەر پرسیارێکت هەبوو','وێنەکەی من لە خوارەوەی شاشەکە دابگرە و بنووسە. ئەگەر پێویستی کرد، تیمی بایڕێکس خۆی وەڵامت دەداتەوە.']];
const TOUR2=[[null,'wave','سڵاو، من ڕێکسۆم','هاوڕێی تۆم لەناو BYREX. با لە چەند چرکەیەکدا شوێنەکانت پیشان بدەم.'],
 ['.gx-hero','stand','نرخەکان','زێڕ، زیو، دۆلار، بیتکۆین و ناسداک لێرە یەک لە دوای یەک دێن. دەستی لێ بدە بۆ بینینی چارت.'],
 ['.gx-st','think','ئەنجامەکانمان','هەموو ئەنجامەکانمان لێرەن، سەرکەوتوو و سەرنەکەوتوو، بە ئاشکرا.'],
 ['.gx-sq[data-goseg="local"]','stand','زێڕی ناوخۆ','نرخی مسقاڵی زێڕ بە دینار. دۆلاریش بە دینار لێرە دەبینیت.'],
 ['.gx-wd','alert','هەواڵی داهاتوو','کاتی هەواڵە گەورەکان بە کاتی عێراق. پێش هەواڵەکان پێشبینیی ئاڕاستەی زێڕ دەدەین.'],
 ['.tab a[data-t="analysis"]','think','شیکاری','شیکاریی زێڕ و دراوەکان، ئاستە گرنگەکان و شوێنی داخڵبوون.'],
 ['.tab a[data-t="news"]','alert','هەواڵ','ڕۆژژمێری ئابووری و هەواڵەکانی جیهان و کوردستان.'],
 ['.tab a[data-t="chart"]','stand','نرخەکان','هەموو نرخەکان و چارتی زیندوو، جیهانی و ناوخۆ.'],
 ['.tab a[data-t="course"]','win','کۆرسەکان','کۆرسی تایبەتی BYREX لە سەرەتاوە تا پێشکەوتوو. بەم زووانە دێت.'],
 ['.ib.bell','alert','ئاگادارییەکان','کە شیکاری نوێ دانرا، مامەڵەیەک گەیشتە ئامانج یان هەواڵێکی گەورە نزیک بووەوە، ئاگادارت دەکەینەوە.','push'],
 ['#vw .ng a[href="#rexo"]','wave','من هەمیشە لێرەم','هەر پرسیارێکت هەبوو، لێرە بۆم بنووسە.']];
function tour(first){if(document.querySelector('.tr2'))return;if(location.hash&&location.hash!=='#home'){location.hash='#home';setTimeout(()=>tour(first),500);return}
 ls.set('byx_tour','1');const S=TOUR2.filter(t=>!t[0]||document.querySelector(t[0]));let i=0;
 const o=document.createElement('div');o.className='tr2';o.innerHTML='<div class="tr-h"></div><div class="tr-c" role="dialog"></div>';document.body.appendChild(o);document.body.classList.add('trn');
 const H=o.querySelector('.tr-h'),C=o.querySelector('.tr-c');
 const end=()=>{o.classList.remove('on');document.body.classList.remove('trn');setTimeout(()=>o.remove(),300);if(first)setTimeout(()=>installGuide(),900)};
 const place=()=>{const t=S[i],el=t[0]&&document.querySelector(t[0]),vh=innerHeight,vw=innerWidth;
  C.innerHTML=`<div class="tr-t"><img src="img/rg-${t[1]}.webp" alt=""><div><b>${trS(t[2])}</b><p>${trS(t[3])}</p></div></div>
  <div class="tr-f"><div class="tr-d">${S.map((_,k)=>`<i${k===i?' class="on"':''}></i>`).join('')}</div><div class="tr-b">${i<S.length-1?`<button type="button" class="tr-sk" data-sk>${trS('تێپەڕاندن')}</button>`:''}${t[4]==='push'&&pushState()!=='on'?`<button type="button" class="tr-nx" data-push>${ic('bell',15,2.2)}${trS('چالاکی بکە')}</button>`:''}<button type="button" class="tr-nx${t[4]==='push'&&pushState()!=='on'?' gh':''}" data-nx>${trS(i<S.length-1?'دواتر':'دەست پێ بکە')}</button></div></div>`;
  if(!el){H.style.cssText=`left:50%;top:50%;width:0;height:0;opacity:1;box-shadow:0 0 0 200vmax rgba(4,3,2,.78)`;C.style.cssText=`left:16px;right:16px;top:${Math.round(vh/2-110)}px`;return}
  const r=el.getBoundingClientRect(),pad=8,R=parseFloat(getComputedStyle(el).borderRadius)||14;
  H.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px;border-radius:${R+pad}px;opacity:1`;
  const below=r.bottom+pad+16,ch=C.offsetHeight||190;
  C.style.cssText=below+ch<vh-12?`left:16px;right:16px;top:${below}px`:`left:16px;right:16px;top:${Math.max(12,r.top-pad-16-ch)}px`};
 const go=()=>{const t=S[i],el=t[0]&&document.querySelector(t[0]);if(el&&getComputedStyle(el).position!=='fixed'&&!el.closest('.tab')){el.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(place,380)}else place()};
 o.onclick=async e=>{if(e.target.closest('[data-sk]')){end();return}if(e.target.closest('[data-push]')){await pushOn();place();return}if(e.target.closest('[data-nx]')){if(i<S.length-1){i++;go()}else end()}};
 addEventListener('resize',()=>{if(o.isConnected)place()});requestAnimationFrame(()=>{o.classList.add('on');go()})}
function openMenu(){const o=document.createElement('div');o.className='agr';const it=(h,i,t,s,c)=>`<a class="mnu-i${c?' '+c:''}" href="${h}"><span>${ic(i,19,2)}</span><div><b>${t}</b><small>${s}</small></div></a>`;
 o.innerHTML=`<div class="agr-s mnu"><i class="mnu-g"></i>${(ACC()||{}).owner?it('/admin','gear','بەڕێوەبردن','کۆدەکان، کڕیاران، ئاگادارییەکان','g'):''}${PRO()?'':it('#pro','star','BYREX پڕۆ','ئاستەکان، ئامانج و پێشبینی بازاڕ','g')}${it('#course','star','کۆرسی BYREX','بەم زووانە','g')}${it('#room','chat','چاتی گشتی','قسە لەگەڵ ترەیدەرەکانی تر')}${it('#rexo','chat','قسە لەگەڵ ڕێکسۆ','پرسیار بکە، یان نامە بۆ تیمی بایڕێکس بنێرە')}${it('#settings','sliders','ڕێکخستن','ئاگادارییەکان، پڕۆکەم، هاوڕێکەت بهێنە')}${it('#inbox','bell','ئاگادارییەکان','دوایین ئاگادارییەکان')}${it('https://t.me/byrexsupport','tg','پشتگیری','لە تێلێگرام پرسیار بکە')}${it('#tour','info','ڕێنمایی ئەپەکە','ڕێکسۆ ئەپەکەت پیشان دەدات')}${LANGS_ON?it('#profile','globe','زمان','کوردی · العربية · English'):''}${it('#about','info','دەربارەی ئێمە','BYREX کێیە')}</div>`;
 document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.closest('a'))o.remove()};o.querySelectorAll('a[href^="https"]').forEach(a=>{a.target='_blank';a.rel='noopener'})}
let VTAP=0,VT0=0;async function ownerClaim(){const pw=prompt('پاسوۆردی بەڕێوەبردن:');if(!pw)return;try{const r=await fetch('/api/admin/owner',{method:'POST',headers:{'x-admin':pw,'content-type':'application/json'},body:JSON.stringify({sess:ls.get('byx_sess')||'',dev:devId()})});const j=await r.json().catch(()=>({}));alert(j.ok?'تۆ ئێستا خاوەنی ئەپەکەیت ✓\nئەپەکە دابخە و بیکەرەوە':j.err==='login'?'سەرەتا بە تێلێگرام بچۆ ژوورەوە':j.err==='locked'?'زۆر هەوڵی هەڵە درا، 15 خولەک چاوەڕێ بکە':'پاسوۆرد هەڵەیە')}catch(e){alert('ئینتەرنێت نییە')}}
document.addEventListener('click',e=>{{if(e.target.closest('[data-les]')){CVIEW=2;render();scrollTo(0,0);return}if(e.target.closest('[data-lback]')){const hh=location.hash.slice(1);if(hh==='results'){location.hash='#analysis';return}if(hh==='pa'||hh==='past'||hh==='oa'){if(history.length>1)history.back();else location.hash=hh==='pa'?'#past':'#analysis';return}CVIEW=1;render();scrollTo(0,0);return}if(e.target.closest('[data-cback]')){CVIEW=0;render();scrollTo(0,0);return}const lb=e.target.closest('[data-clv]');if(lb){CLV=+lb.dataset.clv;render();return}const cb=e.target.closest('[data-crs]');if(cb){CSEL=cb.dataset.crs;CLV=0;CVIEW=1;render();scrollTo(0,0);return}}{const pd=e.target.closest('[data-pdel]');if(pd){e.preventDefault();e.stopPropagation();if(confirm2(pd))return}}{const wc=e.target.closest('[data-wc]');if(wc){WC=wc.dataset.wc;const el=$('mq');if(el&&QD)el.innerHTML=qHTML(PSEG)}}if(e.target.closest('[data-ver]')){const t=Date.now();VTAP=t-VT0<1500?VTAP+1:1;VT0=t;if(VTAP>=5){VTAP=0;ownerClaim()}}if(e.target.closest('[data-menu]'))openMenu();{const fs=e.target.closest('.tvfs');if(fs)tvFull(fs.closest('.tvw'))}{const rs=e.target.closest('[data-rshare]');if(rs){const a=allAna().find(x=>x.id===rs.dataset.rshare);if(a)resultStory(a)}}if(e.target.closest('[data-pid]')){PID=e.target.closest('[data-pid]').dataset.pid;try{sessionStorage.setItem('byx_pid',PID)}catch(_){}}
if(e.target.closest('[data-nday]')){const b=e.target.closest('[data-nday]'),el=document.getElementById('nd-'+b.dataset.nday);document.querySelectorAll('[data-nday]').forEach(x=>x.classList.toggle('on',x===b));if(el)window.scrollTo({top:el.getBoundingClientRect().top+$('vw').scrollTop-90,behavior:'smooth'});return}
if(e.target.closest('[data-thm]')){const on=document.documentElement.classList.toggle('lt');try{localStorage.setItem('byx_theme',on?'lt':'dk')}catch(x){}thmMeta();return}if(e.target.closest('[data-lgm]')){const o=document.createElement('div');o.className='lgs';o.innerHTML=`<div><b>زمان</b>${langPick()}</div>`;o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)}if(e.target.closest('[data-login]'))accLogin();if(e.target.closest('[data-avpick]')){avPick();return}if(e.target.closest('[data-avdel]')){avDel();return}if(e.target.closest('[data-avadmin]')){avAdmin();return}if(e.target.closest('[data-wmfind]')){wmFind();return}if(e.target.closest('[data-cpl]')){const u='https://byrex.app';(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(T3('لینکەکە کۆپی کرا. ئێستا لە Safari بیکەرەوە','تم نسخ الرابط. افتحه الآن في Safari','Link copied. Now open it in Safari'))).catch(()=>prompt('',u))}if(e.target.closest('[data-trial]'))trialStart();const rxe=e.target.closest('[data-rxex]');if(rxe){rxExplain(rxe.dataset.rxex);return}const lg=e.target.closest('[data-lang]');if(lg&&lg.dataset.lang!==LANG)setLang(lg.dataset.lang)});
/* page header: brand pill (or back), then theme, bell and the profile picture; the page name sits big under it */
const THM=`<button type="button" class="ib nthm" data-thm aria-label="ڕووناک و تاریک"><svg class="t-mn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12.4c.4 5.2 4.8 9.4 10.1 9.6 3.8.2 7.1-1.6 9.1-4.4.8-1.2.4-2-.9-1.7-.7.1-1.5.2-2.3.1-5.4-.2-9.8-4.7-9.9-10 0-1.4.3-2.8.8-4 .6-1.4-.1-2.1-1.6-1.4C3.5 2.6 2.2 7.3 2.6 12.4z"/></svg><svg class="t-sn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1.5v1.2M12 21.3v1.2M4.6 4.6l.8.8M18.6 18.6l.8.8M1.5 12h1.2M21.3 12h1.2M4.6 19.4l.8-.8M18.6 5.4l.8-.8"/></svg></button>`;
function nAv(){const a=ACC();return `<a class="ib av" href="#profile" aria-label="پڕۆفایل">${a&&a.av?avImg(a.av):ic('user',21,1.6)}</a>`}
function nTop(title,back,sub){return `<div class="nh">${back?`<button type="button" class="ib" data-lback aria-label="گەڕانەوە">${ic('back',20,1.8)}</button>`:`<button type="button" class="nh-acc" data-menu aria-label="مێنیو"><img src="logo-g.png" alt=""><b>BYREX</b>${ic('cdown',16,1.8)}</button>`}<span class="nh-sp"></span>
 ${LANGS_ON?`<button type="button" class="ib lgb" data-lgm aria-label="زمان" data-nt>${({ku:'KU',ar:'ع',en:'EN'})[LANG]}</button>`:''}${THM}
 ${ADMIN?`<a class="ib" href="#admin" aria-label="بەڕێوەبردن">${ic('gear',20,1.6)}</a>`:''}<a class="ib bell" href="#inbox" aria-label="ئاگادارییەکان">${ic('bell',21,1.6)}<i id="bdot" hidden></i></a>${nAv()}</div>${title?`<h1 class="pt">${title}</h1>${sub?`<div class="pt-s">${sub}</div>`:'<div class="pt-gap"></div>'}`:''}`}
function topBar(title){return `<div class="hd">${title?`<h1>${title}</h1>`:`<span class="hav"><img src="logo-g.png" alt="BYREX"></span><div class="hnm" style="flex:1"><b>BYREX</b><small id="greet"></small></div>`}${title?'':`${LANGS_ON?`<button type="button" class="ib lgb" data-lgm aria-label="زمان" data-nt>${({ku:'KU',ar:'ع',en:'EN'})[LANG]}</button>`:''}`}${ADMIN?`<a class="ib" href="#admin" aria-label="بەڕێوەبردن">${ic('gear',19,1.8)}</a>`:''}<a class="ib bell" href="#inbox" aria-label="ئاگادارییەکان">${ic('bell',20,1.7)}<i id="bdot" hidden></i></a><button type="button" class="ib" data-menu aria-label="مێنیو">${ic('menu',20,1.7)}</button></div>`}
function sec(t,h,l){return `<div class="ntl"><b>${t}</b>${h?`<a href="${h}">${l||''}${NCHEV}</a>`:''}</div>`}
function lightCard(){const l=light();return `<div class="panel light" id="light"><span class="lamp ${l[0]}"></span><div><b>${l[1]}</b><small>${l[2]}</small></div></div>`}
function ladder(a){const L=a.levels||[];if(!L.length)return '';const P=+a.price||null,ps=[...L.map(x=>+x.p),...(P?[P]:[]),...((a.path||[]).map(Number))],mx=Math.max(...ps),mn=Math.min(...ps),pad=(mx-mn)*.12||10;
 const Y=v=>((mx+pad-v)/((mx-mn)+pad*2)*100),fmt=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
 const rows=L.map((x,i)=>{const r=x.t==='r',c=r?'var(--dn)':'var(--up)';return `<div class="lrow" style="top:${Y(x.p)}%;animation-delay:${300+i*90}ms"><span class="lp ltr" style="color:${c}">${fmt(x.p)}</span><i style="border-color:${c}"></i><span class="ll">${esc(x.l||'')}</span></div>`}).join('');
 let path='';const pp=(a.path||[]).map(Number);if(pp.length>1){const xs=pp.map((_,i)=>33+i*(33/(pp.length-1)));const d=pp.map((v,i)=>(i?'L':'M')+xs[i]+' '+Y(v)).join(' ');const last=pp.length-1,up=pp[last]>pp[last-1];
  path=`<svg class="lpath" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#F3D58E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><span class="lhead" style="left:${xs[last]}%;top:${Y(pp[last])}%">${ic(up?'up':'down',14,2.6,'#fff')}</span>`}
 return `<div class="lad" role="img" aria-label="نەخشەی ئاستەکان">${rows}${path}${P?`<div class="lnow" style="top:${Y(P)}%"><span class="ltr">${fmt(P)}</span><small>ئێستا</small></div>`:''}</div>`}
function viz(a){const L=a.levels||[];if(!L.length)return '';
 const P=+a.price||null,pp=(a.path||[]).map(Number),end=pp.length>1?pp[pp.length-1]:null;
 const all=[...L.map(x=>+x.p),...(P?[P]:[]),...pp],mx=Math.max(...all),mn=Math.min(...all),pad=(mx-mn)*.13||10;
 const W=340,H=420,T=46,B=396,Y=v=>T+(mx+pad-v)/((mx-mn)+pad*2)*(B-T),f=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
 const G='#E4C27A',R='#F0506E',U='#2DD4A0';let g='';
 // level lines
 L.forEach(x=>{const y=Y(+x.p),isEnd=end!=null&&Math.abs(+x.p-end)<.01,c=isEnd?G:(x.t==='r'||x.inv?R:U);
  g+=`<rect x="0" y="${y-9}" width="${W}" height="18" fill="${c}" opacity="${isEnd?.10:.06}"/><line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="${c}" stroke-opacity=".55" stroke-dasharray="3 5"/>`;
  if(isEnd)g+=`<text x="326" y="${y+34}" fill="${G}" font-size="14" font-weight="600" text-anchor="start" direction="rtl">${esc(x.l||'ئامانج')}</text>`;
  else g+=`<text x="14" y="${y+24}" fill="${c}" font-size="15" font-weight="700" font-family="K,sans-serif">${f(x.p)}</text><text x="326" y="${y-8}" fill="#C9CFEA" font-size="13.5" font-weight="500" text-anchor="start" direction="rtl">${esc(x.l||'')}</text>`});
 // path
 if(pp.length>1){const n=pp.length,x0=30,x1=196,pts=pp.map((v,i)=>[x0+i*(x1-x0)/(n-1),Y(v)]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<n-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2,k=.22;
   d+=` C${p1[0]+(p2[0]-p0[0])*k} ${p1[1]+(p2[1]-p0[1])*k} ${p2[0]-(p3[0]-p1[0])*k} ${p2[1]-(p3[1]-p1[1])*k} ${p2[0]} ${p2[1]}`}
  const up=pp[n-1]>pp[n-2],ec=up?G:R,[ex,ey]=pts[n-1];
  g+=`<path d="${d}" fill="none" stroke="${ec}" stroke-width="9" stroke-opacity=".18" stroke-linecap="round" filter="url(#vb)" class="vdraw" pathLength="1"/><path d="${d}" fill="none" stroke="url(#vg)" stroke-width="3" stroke-linecap="round" class="vdraw" pathLength="1"/>`;
  pts.slice(1,-1).forEach(([x,y])=>{g+=`<circle cx="${x}" cy="${y}" r="5" fill="#0B0F22" stroke="${U}" stroke-width="2.5" class="vpop"/>`});
  g+=`<circle cx="${ex}" cy="${ey}" r="16" fill="${ec}" opacity=".18" class="vpulse"/><circle cx="${ex}" cy="${ey}" r="7" fill="${ec}" class="vpop"/>`;
  g+=`<text x="${ex+16}" y="${ey+13}" fill="${ec}" font-size="38" font-weight="800" font-family="K,sans-serif" letter-spacing="-1" class="vpop">${f(pp[n-1])}</text>`}
 // current price
 if(P){const y=Y(P);g+=`<circle cx="30" cy="${y}" r="13" fill="none" stroke="#fff" stroke-opacity=".35"/><circle cx="30" cy="${y}" r="6" fill="#fff"/>
  <rect x="14" y="${y-50}" width="98" height="28" rx="9" fill="#fff"/><text x="63" y="${y-30.5}" fill="#0B0F22" font-size="14" font-weight="800" font-family="K,sans-serif" text-anchor="middle">${f(P)}</text>
  <text x="120" y="${y-31}" fill="#fff" font-size="13" font-weight="600">ئێستا</text>`}
 return `<div class="viz" role="img" aria-label="نەخشەی ئاستەکان"><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet">
  <defs><linearGradient id="vg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".45" stop-color="${U}"/><stop offset="1" stop-color="${G}"/></linearGradient>
  <filter id="vb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="vr1" cx=".05" cy=".95" r=".7"><stop offset="0" stop-color="#0F5A3E" stop-opacity=".55"/><stop offset="1" stop-color="#0F5A3E" stop-opacity="0"/></radialGradient>
  <radialGradient id="vr2" cx=".9" cy=".1" r=".7"><stop offset="0" stop-color="#6B5420" stop-opacity=".45"/><stop offset="1" stop-color="#6B5420" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#07090F"/><rect width="${W}" height="${H}" fill="url(#vr1)"/><rect width="${W}" height="${H}" fill="url(#vr2)"/>
  <image href="logo-g.png" x="${W/2-90}" y="${H/2-100}" width="180" height="200" opacity=".045"/>
  <text x="14" y="26" fill="#8D96BC" font-size="12" font-weight="600" font-family="K,sans-serif" letter-spacing="2.5">${esc(symL(a.sym))}${a.tf?' · '+esc(a.tf):''}</text>
  ${g}</svg></div>`}
const KSYM=Object.fromEntries(Object.keys(NAME).map(k=>[k,1])),KCACHE={},KTF=tf=>/session|دانیشتن/i.test(tf||'')?'H1':/^H\d+$/i.test(tf||'')||/^(1D|D|2D|3D|4D|1W|W)$/i.test(tf||'')?tf:'1D',KURL='https://raw.githubusercontent.com/byrex-legacy/Byrex-app/data/candles/';
async function getK(sym,tf){const k=sym+tf;if(KCACHE[k])return KCACHE[k];if(!KSYM[sym])throw 0;const hr=/^H(\d+)$/i.exec(tf||'');
 let r=await fetch('/api/k?s='+sym+'&h='+(hr?1:0)).catch(()=>null);if(!r||!r.ok)r=await fetch(KURL+sym+(hr?'_H':'')+'.json?v='+Math.floor(Date.now()/6e5));if(!r.ok)throw 0;const j=await r.json(),d=(j.d||[]).map(x=>({t:x.t,o:+x.o,h:+x.h,l:+x.l,c:+x.c}));if(!d.length)throw 0;
 const grp=hr?Math.max(1,+hr[1]):tf==='4D'?4:tf==='3D'?3:tf==='2D'?2:tf==='1W'||tf==='W'?5:1,out=[];
 for(let e=d.length;e>0;e-=grp){const g=d.slice(Math.max(0,e-grp),e);out.unshift({t:g[0].t,o:g[0].o,h:Math.max(...g.map(x=>x.h)),l:Math.min(...g.map(x=>x.l)),c:g[g.length-1].c})}
 KFULL[k]=out;return KCACHE[k]=out.slice(-24)}
const KFULL={};
// TradingView-style chart of an analysis: real candles, price axis, level lines with price tags, projected arrow
const TVN={XAUUSD:'Gold Spot / U.S. Dollar',XAGUSD:'Silver / U.S. Dollar',BTCUSD:'Bitcoin / U.S. Dollar',ETHUSD:'Ethereum / U.S. Dollar',NAS100:'Nasdaq 100',US30:'Dow Jones 30',SPX500:'S&P 500',DXY:'U.S. Dollar Index',USOIL:'Crude Oil'};
const ZCOL={buy:'#089981',sell:'#E0454F',liq:'#C62828',imb:'#7E57C2',fvg:'#7E57C2',ob:'#E8890C',range:'#2962FF'};
const LABPR=(t,inv)=>{t=String(t);return /کڕین|فرۆشتن|داخڵبوون|دەرفەت/.test(t)?0:/ئامانج/.test(t)?1:inv?2:/ئاستی گرنگ/.test(t)?3:/ستۆپەکان|لیکویدیتی|کۆبوونەوە|بۆشایی|Liquidity|IMB/.test(t)?5:6};
function tvChart(a,KF,opt){opt=opt||{};const TRD=a.trade,L=TRD?[]:(a.levels||[]),pp=(TRD?[]:(a.path||[])).map(Number),dg=DG(a.sym),f=v=>Number(v).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),fw=v=>{const d=Math.max(dg,(String(v).split('.')[1]||'').length);return Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})};
 const W=opt.w||360,H=330,AX=64,X1=W-AX,T=26,B=H-24,done=!!a.outcome,NK=Math.round((/^H\d+$/i.test(a.tf||'')?48:34)*(W/360)*.8+((W/360)>1?0:(/^H\d+$/i.test(a.tf||'')?48:34)*.2));
 let K=null,ci=-1,oi=-1;
 if(KF&&KF.length){const ix=ts=>{const t=Date.parse(ts);let i=KF.findIndex(k=>Date.parse(k.t.length<11?k.t+'T23:59:59Z':k.t)>=t);return i<0?KF.length-1:i};
  let end=KF.length;if(done&&(a.outcome_at||a.updated_at)){const od=(m=>m?`${new Date(a.created_at).getUTCFullYear()}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}T12:00:00Z`:null)(/^\s*(\d{1,2})\/(\d{1,2})\s*:/.exec(a._on||''));{const ot=Date.parse(od||a.outcome_at||a.updated_at);let li=-1;KF.forEach((k,i)=>{if(Date.parse(k.t.length<11?k.t+'T00:00:00Z':k.t)<=ot)li=i});end=Math.min(KF.length,(li<0?ix(od||a.outcome_at||a.updated_at):li)+1)}}
  const st=Math.max(0,end-NK);K=KF.slice(st,end);ci=ix(a.created_at)-st;if(ci<0||ci>=K.length)ci=-1}
 const n=K?K.length:0,FUT=done?0.06:0.2,px0=4,px1=X1-(X1*FUT),stp=n?(px1-px0)/n:0;
 const P=done?+a.price:(K&&n?K[n-1].c:+a.price);
 const ZN=(a.zones||[]).filter(z=>isFinite(+z.lo)&&isFinite(+z.hi));const vals=[...L.map(x=>+x.p),...(TRD?[TRD.entry,TRD.sl,...TRD.tp]:ZN.flatMap(z=>[+z.lo,+z.hi])),...pp,...(P?[P]:[]),...(K?K.flatMap(x=>[x.h,x.l]):[])].filter(v=>isFinite(v));if(!vals.length)return '';
 let mx=Math.max(...vals),mn=Math.min(...vals);const pad=(mx-mn)*.08||Math.abs(mx)*.002||1;mx+=pad;mn-=pad;
 const Y=v=>T+(mx-v)/(mx-mn)*(B-T),X=i=>px0+stp*i+stp/2;
 let g='',tags=[],labs=[];
 // grid + price axis
 const raw=(mx-mn)/6,mag=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,2.5,5,10].map(m=>m*mag).find(m=>m>=raw)||raw;
 for(let v=Math.ceil(mn/step)*step;v<mx;v+=step){const y=Y(v);g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="#221D14"/><text x="${X1+6}" y="${y+3.5}" fill="#C9C4D6" font-size="9.5">${f(v)}</text>`}
 // time axis
 if(K){let last='',lx=-99,lday='';K.forEach((k,i)=>{const d=new Date(k.t.length<11?k.t+'T00:00:00Z':k.t),day=d.getUTCDate(),mo=d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),hr=k.t.length>11;
  const key=hr?k.t.slice(0,10):mo;if((i%Math.max(1,Math.round(n/6))===0||(!hr&&key!==last&&i>0))&&X(i)-lx>30&&X(i)<X1-14){lx=X(i);g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${B}" stroke="#221D14"/><text x="${X(i)}" y="${B+15}" fill="#C9C4D6" font-size="9.5" text-anchor="middle" font-weight="${(key!==last&&!hr)||(hr&&key!==lday)?700:400}">${key!==last&&!hr?mo:hr?(key!==lday?(lday=key,day+' '+mo):String(d.getUTCHours()+3).padStart(2,'0').replace(/^(\d+)$/,m=>((+m)%24+'').padStart(2,'0'))+':00'):day}</text>`}last=key})}
 g+=`<text x="${(px0+X1)/2}" y="${(T+B)/2+8}" fill="#C9C4D6" fill-opacity=".045" font-size="24" font-weight="700" text-anchor="middle">${esc(TVN[a.sym]||symL(a.sym))}</text>`;
 // levels
 const tg=pp.length>1?pp[pp.length-1]:null;
 L.forEach(x=>{const y=Y(+x.p),lq=/Liquidity|لیکویدیتی|کۆبوونەوەی ستۆپ/i.test(x.lk||x.l||''),isT=x.tp||(!x.wr&&/ئامانج/.test(x.lk||x.l||'')),c=x.wr?'#9598A1':lq||x.inv?'#FF5C61':isT?'#35D07F':'#F4ECDB';if(x.wr){g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="${c}" stroke-width=".8" stroke-dasharray="2 3"/>`;tags.push({y,c,t:fw(x.p)});return}
  g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${lq?1:.9}" ${lq?'':'stroke-dasharray="3 3"'} stroke-opacity=".85"/>`;
  const lab=String(x.l||'').replace(/\s*\(.*?\)\s*/g,' ').trim();if(lab)labs.push({y,c,t:lab,pr:LABPR(x.l||x.lk||'',x.inv)});
  tags.push({y,c,t:fw(x.p)})});
 // zones drawn on the source chart without a written price: shown as shaded areas, never as numbers
 {const zx0=ci>=0?Math.max(px0,X(ci)-stp*6):px0;ZN.forEach(z=>{let y1=Y(Math.max(+z.lo,+z.hi)),y2=Y(Math.min(+z.lo,+z.hi));if(TRD){if(y2<T||y1>B)return;y1=Math.max(T,y1);y2=Math.min(B,y2)}const c=ZCOL[z.k]||'#F4ECDB',h=Math.max(3,y2-y1);if(TRD){g+=`<rect x="${zx0}" y="${y1}" width="${X1-zx0}" height="${h}" fill="${c}" fill-opacity=".07"/>`;return}
  g+=`<rect x="${zx0}" y="${y1}" width="${X1-zx0}" height="${h}" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".55" stroke-dasharray="4 3"/>`;const lab=String(z.l||'').replace(/\s*\(.*?\)\s*/g,' ').trim();if(lab)labs.push({y:(y1+y2)/2,c,t:lab,pr:LABPR(z.l||'',0)})})}
 // trade plan drawn like a position tool: green = profit side up to target 3, red = risk side down to the stop
 if(TRD){const bx0=ci>=0?X(ci):Math.max(px0,X(n-1)-stp*4),bw2=X1-bx0,ye=Y(TRD.entry),ys=Y(TRD.sl),yt=Y(TRD.tp[2]),buy=TRD.dir==='buy',tps=TRD.tps||[80,150,300];
  g+=`<rect x="${bx0}" y="${Math.min(ye,yt)}" width="${bw2}" height="${Math.abs(yt-ye)}" fill="#35D07F" fill-opacity=".10"/><rect x="${bx0}" y="${Math.min(ye,ys)}" width="${bw2}" height="${Math.abs(ys-ye)}" fill="#FF5C61" fill-opacity=".13"/>`;
  TRD.tp.forEach((v,k)=>{const y=Y(v);g+=`<line x1="${bx0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#35D07F" stroke-width="${k===2?1.2:.9}" ${k===2?'':'stroke-dasharray="4 3"'}/><text x="${X1-5}" y="${y+(buy?11:-4)}" fill="#35D07F" font-size="9.5" font-weight="700" text-anchor="end" font-family="K,sans-serif">TP${k+1} +${tps[k]}</text>`;tags.push({y,c:'#35D07F',t:fw(v)})});
  g+=`<line x1="${bx0}" x2="${X1}" y1="${ys}" y2="${ys}" stroke="#FF5C61" stroke-width="1.2"/><text x="${X1-5}" y="${ys+(buy?11:-4)}" fill="#FF5C61" font-size="9.5" font-weight="700" text-anchor="end">SL</text>`;tags.push({y:ys,c:'#FF5C61',t:fw(TRD.sl)});
  g+=`<line x1="${bx0}" x2="${X1}" y1="${ye}" y2="${ye}" stroke="#F4ECDB" stroke-width="1.4"/><text x="${bx0+5}" y="${ye+(buy?11:-4)}" fill="#F4ECDB" font-size="9.5" font-weight="700">ENTRY</text>`;tags.push({y:ye,c:'#F4ECDB',t:fw(TRD.entry)});}
 // candles
 if(K){const bw=Math.max(2,stp*.66);K.forEach((k,i)=>{const x=X(i),up=k.c>=k.o,c=up?'#D8AE5E':'#5F584C',y1=Y(Math.max(k.o,k.c)),y2=Y(Math.min(k.o,k.c));
  g+=`<line x1="${x}" x2="${x}" y1="${Y(k.h)}" y2="${Y(k.l)}" stroke="${c}" stroke-width="1"/><rect x="${x-bw/2}" y="${y1}" width="${bw}" height="${Math.max(1,y2-y1)}" fill="${c}"/>`})}
 // when the analysis was posted
 if(ci>=0){const x=X(ci);g+=`<line x1="${x}" x2="${x}" y1="${T}" y2="${B}" stroke="#A19E96" stroke-dasharray="2 3" stroke-opacity=".7"/>`}
 // finished: mark the extreme price reached after the analysis
 if(done&&K&&ci>=0){const after=K.slice(ci+1);if(after.length){const ex=a.bias==='down'?after.reduce((m,k,i)=>k.l<m.v?{v:k.l,i}:m,{v:Infinity,i:0}):after.reduce((m,k,i)=>k.h>m.v?{v:k.h,i}:m,{v:-Infinity,i:0});
  const x=X(ci+1+ex.i),y=Y(ex.v),cc=a.outcome==='miss'?'#FF5C61':'#35D07F';g+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${cc}"/><circle cx="${x}" cy="${y}" r="7" fill="${cc}" fill-opacity=".18"/>`;tags.push({y,c:cc,t:f(ex.v)})}}
 // projected arrow for open analyses: to the written target, else to the nearest written level in the bias direction
 if(!done&&P&&n){let end=tg;if(end==null&&a.bias!=='range'){const c=L.map(x=>+x.p).filter(v=>a.bias==='down'?v<P:v>P).sort((p,q)=>Math.abs(p-P)-Math.abs(q-P));end=c[0]??null}
  if(end!=null){const x0=X(n-1)+stp,x2=X1-10,y0=Y(P),y2=Y(end),pb=/گەڕانەوە/.test(a.target_note||''),hk=(B-T)*.07*(y2>y0?-1:1);
   const d=pb?`M${x0} ${y0} C${x0+12} ${y0+hk} ${x0+22} ${y0+hk} ${x0+28} ${y0+hk*.6} S${x2-6} ${y2-(y2-y0)*.15} ${x2} ${y2}`:`M${x0} ${y0} Q${(x0+x2)/2} ${y0} ${x2} ${y2}`;
   const ang=Math.atan2(y2-(y2-y0)*.25-y2,0),dir=y2>y0?1:-1;
   g+=`<path d="${d}" fill="none" stroke="#A19E96" stroke-width="1.3"/><path d="M${x2-4.5} ${y2-6*dir} L${x2} ${y2} L${x2+4.5} ${y2-6*dir}" fill="none" stroke="#A19E96" stroke-width="1.3"/>`}}
 // current / analysis price
 if(P){const y=Y(P);g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="#A19E96" stroke-dasharray="1 2" stroke-opacity=".8"/>`;tags.push({y,c:'#B4B1A9',t:done?fw(P):f(P)})}
 if(!TRD&&labs.length>1){labs.sort((p,q)=>(p.pr??6)-(q.pr??6));const sn=new Set();labs=labs.filter(l=>!sn.has(l.t)&&sn.add(l.t)).slice(0,3)}
 labs.sort((p,q)=>p.y-q.y);for(let i=1;i<labs.length;i++){const a0=labs[i-1].y2??labs[i-1].y;if(labs[i].y-a0<21)labs[i].y2=a0+21}
 labs.forEach(l=>{const y=l.y2??l.y,w=Math.min(X1*.62,tvMeasure(l.t)+16),x0=6,tip=x0+w;
  if(y!==l.y)g+=`<path d="M${tip+6} ${y} L${tip+14} ${l.y}" stroke="${l.c}" stroke-width="1"/>`;
  g+=`<rect x="${x0}" y="${y-9}" width="${w}" height="18" rx="9" fill="#1A1510" stroke="${l.c}" stroke-width="1.1"/><path d="M${tip} ${y-4.5} L${tip+6} ${y} L${tip} ${y+4.5}Z" fill="${l.c}"/><text x="${x0+w/2}" y="${y+3.8}" fill="${l.c}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="K,sans-serif"${LANG==='en'?'':' direction="rtl"'}>${esc(l.t)}</text>`});
 tags.sort((p,q)=>p.y-q.y);for(let i=1;i<tags.length;i++){const a0=tags[i-1].y2??tags[i-1].y;if(tags[i].y-a0<15)tags[i].y2=a0+15}
 tags.forEach(t=>{const y=t.y2??t.y;g+=`<rect x="${X1+1}" y="${y-7.5}" width="${AX-2}" height="15" rx="2" fill="${t.c}"/><text x="${X1+AX/2}" y="${y+3.4}" fill="#17181A" font-size="9.5" font-weight="700" text-anchor="middle">${t.t}</text>`});
 const head=`BYREX · ${esc(symL(a.sym))}${a.tf?' · '+esc(a.tf):''} · ${esc(new Date(a.created_at).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}))}`;
 return `<div class="tvw"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="چارت" data-ax="${[mx,mn,dg,X1,T,B].join()}"><rect width="${W}" height="${H}" fill="#0F0D09"/>${g}
 <line x1="${X1}" x2="${X1}" y1="0" y2="${H}" stroke="#221D14"/><line x1="0" x2="${W}" y1="${B}" y2="${B}" stroke="#221D14"/>
 <text x="6" y="14" fill="#C9C4D6" font-size="9.5" font-weight="500">${head}</text></svg><button type="button" class="tvfs" aria-label="شاشەی تەواو">${ic('expand',15,2)}</button></div>`}
/* zoom a chart with two fingers (double tap works too). Candles, zones and lines grow; prices, dates and labels keep their
   size and stay beside the right place, so every number on the axis is still the true one. One finger moves the chart only
   while it is zoomed, otherwise the page scrolls as usual. */
function pzInit(svg){if(svg._pz)return;const ax=(svg.dataset.ax||'').split(',').map(Number);if(ax.length<6||ax.some(v=>!isFinite(v)))return;svg._pz=1;
 const [mx,mn,dg,X1,T,B]=ax,NS='http://www.w3.org/2000/svg',mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e},W=svg.viewBox.baseVal.width;
 let s=1,tx=0,ty=0,G=null,gr=null,YF=[],XF=[],PF=[],HD=[],TG=[],LB=[];
 const num=(e,k)=>parseFloat(e.getAttribute(k));
 const split=()=>{if(G)return;const id='pz'+Math.random().toString(36).slice(2,8),ch=[...svg.children],cp=mk('clipPath',{id});cp.appendChild(mk('rect',{x:0,y:T-4,width:X1,height:B-T+4}));svg.insertBefore(cp,ch[0]);
  const box=mk('g',{'clip-path':`url(#${id})`});gr=mk('g',{});G=mk('g',{});box.appendChild(gr);box.appendChild(G);svg.insertBefore(box,ch[1]);const last=ch.length-3; // the last three are the frame lines and the title
  for(let i=1;i<last;i++){const e=ch[i],n=e.tagName;
   if(n==='text'){const x=num(e,'x'),y=num(e,'y');
    if(Math.abs(y-(B+15))<.01)XF.push([e,x]);
    else if(x>=X1){if(Math.abs(x-(X1+6))<.01)HD.push(e);else{const r0=ch[i-1],v=parseFloat(e.textContent.replace(/,/g,''));TG.push({els:[r0,e],y:y-3.4,t:T+(mx-v)/(mx-mn)*(B-T)})}} // plain axis prices are drawn again for the zoomed range
    else if(+e.getAttribute('font-size')>20){} // the faint market name stays still
    else if(x===X1-5)YF.push([e,y]);
    else if(ch[i-2]&&ch[i-2].getAttribute('rx')==='9')LB[LB.length-1].els.push(e);
    else PF.push([e,x,y]);continue}
   if(n==='rect'&&num(e,'x')>=X1)continue;
   if(n==='rect'&&e.getAttribute('rx')==='9'){const l={els:[e],y:num(e,'y')+9};l.t=l.y;const q=ch[i-1],m=q&&q.tagName==='path'&&!q.getAttribute('fill')&&/^M[-\d.]+ ([-\d.]+) L[-\d.]+ ([-\d.]+)$/.exec(q.getAttribute('d'));if(m&&Math.abs(+m[1]-l.y)<.01){l.t=+m[2];HD.push(q)}if(ch[i+1]&&ch[i+1].tagName==='path'){l.els.push(ch[i+1]);i++}LB.push(l);continue}
   if(n==='line'||n==='path'||n==='rect')e.setAttribute('vector-effect','non-scaling-stroke');
   G.appendChild(e)}};
 const paint=()=>{split();s=Math.max(1,Math.min(8,s));if(s<1.02){s=1;tx=0;ty=0}
  tx=Math.min(0,Math.max(X1-X1*s,tx));ty=Math.min(T-T*s,Math.max(B-B*s,ty));const z=s>1;
  G.setAttribute('transform',`translate(${tx} ${ty}) scale(${s})`);
  const yy=y=>y*s+ty,xx=x=>x*s+tx,inY=y=>y>T-3&&y<B+2;
  YF.forEach(([e,y])=>{const v=yy(y);e.setAttribute('transform',`translate(0 ${v-y})`);e.style.display=inY(v)?'':'none'});
  [[TG,15],[LB,21]].forEach(([A,gap])=>{let last=-1e9;A.map(o=>({o,v:z?yy(o.t):o.y,on:!z||inY(yy(o.t))})).sort((p,q)=>p.v-q.v).forEach(p=>{if(z&&p.on){p.v=Math.max(p.v,last+gap);last=p.v}p.o.v=p.v;p.o.els.forEach(e=>{e.setAttribute('transform',`translate(0 ${p.v-p.o.y})`);e.style.display=p.on?'':'none'})})});
  XF.forEach(([e,x])=>{const v=xx(x);e.setAttribute('transform',`translate(${v-x} 0)`);e.style.display=v>10&&v<X1-8?'':'none'});
  PF.forEach(([e,x,y])=>{const a=xx(x),b=yy(y);e.setAttribute('transform',`translate(${a-x} ${b-y})`);e.style.display=a>-30&&a<X1-10&&inY(b)?'':'none'});
  HD.forEach(e=>e.style.display=z?'none':'');
  while(gr.firstChild)gr.firstChild.remove();svg.querySelectorAll('.pzp').forEach(e=>e.remove());
  if(z){const P=y=>mx-((y-ty)/s-T)/(B-T)*(mx-mn),hi=P(T),lo=P(B),raw=(hi-lo)/6,mag=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(m=>m*mag).find(m=>m>=raw)||raw,tg=TG.filter(o=>o.els[0].style.display!=='none').map(o=>o.v),d=Math.max(dg,Math.min(5,Math.ceil(-Math.log10(st)+.001)));
   for(let v=Math.ceil(lo/st)*st;v<hi;v+=st){const y=yy(T+(mx-v)/(mx-mn)*(B-T));gr.appendChild(mk('line',{x1:0,x2:X1,y1:y,y2:y,stroke:'#221D14'}));if(tg.some(t=>Math.abs(t-y)<13))continue;const t=mk('text',{x:X1+6,y:y+3.5,fill:'#C9C4D6','font-size':9.5,class:'pzp'});t.textContent=v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});svg.appendChild(t)}}
  const w=svg.parentNode;w.classList.toggle('pz',z);let b=w.querySelector('.pzr');if(z&&!b){b=document.createElement('button');b.type='button';b.className='pzr';b.setAttribute('aria-label','گەڕانەوە بۆ قەبارەی ئاسایی');b.innerHTML=ic('flat',16,2.4);b.onclick=e=>{e.stopPropagation();s=1;tx=ty=0;paint()};w.appendChild(b)}else if(!z&&b)b.remove()};
 const pt=(x,y)=>{const m=svg.getScreenCTM();if(!m)return [0,0];const p=new DOMPoint(x,y).matrixTransform(m.inverse());return [p.x,p.y]};
 let g=null,lt=0,lp=null,mv=false,fr=0;const draw=()=>{if(!fr)fr=requestAnimationFrame(()=>{fr=0;paint()})};
 const grab=e=>{const t=e.touches;if(t.length>=2){const a=pt(t[0].clientX,t[0].clientY),b=pt(t[1].clientX,t[1].clientY),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];g={n:2,d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,s,cx:(m[0]-tx)/s,cy:(m[1]-ty)/s}}else if(t.length===1&&s>1){const a=pt(t[0].clientX,t[0].clientY);g={n:1,x:a[0]-tx,y:a[1]-ty}}else g=null};
 svg.addEventListener('touchstart',e=>{mv=e.touches.length>1;lp=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;if(e.touches.length>1&&e.cancelable)e.preventDefault();grab(e)},{passive:false});
 svg.addEventListener('touchmove',e=>{const t=e.touches;if(lp&&t.length===1&&Math.hypot(t[0].clientX-lp[0],t[0].clientY-lp[1])>8)mv=true;if(!g)return;if(e.cancelable)e.preventDefault();
  if(g.n===2&&t.length>=2){const a=pt(t[0].clientX,t[0].clientY),b=pt(t[1].clientX,t[1].clientY),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];s=Math.max(1,Math.min(8,g.s*Math.hypot(a[0]-b[0],a[1]-b[1])/g.d));tx=m[0]-g.cx*s;ty=m[1]-g.cy*s;draw()}
  else if(g.n===1&&t.length===1){const a=pt(t[0].clientX,t[0].clientY);tx=a[0]-g.x;ty=a[1]-g.y;draw()}},{passive:false});
 svg.addEventListener('touchend',e=>{if(!e.touches.length&&!mv&&lp){const n=Date.now();if(n-lt<320){if(e.cancelable)e.preventDefault();if(s>1){s=1;tx=ty=0}else{const p=pt(lp[0],lp[1]);s=2.5;tx=p[0]-p[0]*s;ty=p[1]-p[1]*s}draw();lt=0}else lt=n}grab(e)},{passive:false});
 svg.addEventListener('touchcancel',()=>{g=null});svg.addEventListener('gesturestart',e=>e.preventDefault())}
{let q=0;const scan=()=>{q=0;document.querySelectorAll('.tvw>svg[data-ax]').forEach(v=>{if(!v._pz&&!v.closest('.axlk'))pzInit(v)})};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(scan)}).observe(document.documentElement,{childList:true,subtree:true})}
let TVC=null;function tvMeasure(t){try{TVC=TVC||document.createElement('canvas').getContext('2d');TVC.font='700 10.5px K,sans-serif';return TVC.measureText(t).width}catch(e){return t.length*5}}
function tvFull(el){const box=el.closest('.axc');if(!box)return;const a=box.dataset.aid?[...allAna(),...(D.archive||[])].find(x=>x&&x.id===box.dataset.aid):{sym:box.dataset.sym,tf:box.dataset.tf,levels:[],created_at:new Date().toISOString(),price:null};if(!a)return;const KF=KFULL[a.sym+KTF(a.tf)];const o=document.createElement('div');o.className='tvo';o.innerHTML=`<div class="tvo-b">${tvChart(a,KF,{w:700}).replace(/<button[^]*?<\/button>/,'')}</div><button type="button" class="tvo-x" aria-label="داخستن">${ic('x',20,2.4)}</button>`;o.onclick=e=>{if(e.target===o||e.target.closest('.tvo-x'))o.remove()};document.body.appendChild(o)}
function candleSvg(a,K){const L=a.levels||[],pp=(a.path||[]).map(Number),f=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)});
 const live=K&&K.length?K[K.length-1].c:null,P=live||+a.price||null;
 const W=340,H=340,T=34,B=H-16,cx0=10,cx1=K?214:120,fx1=262,lx=268;
 const vals=[...L.map(x=>+x.p),...pp,...(P?[P]:[]),...(K?K.flatMap(x=>[x.h,x.l]):[])],mx=Math.max(...vals),mn=Math.min(...vals),pad=(mx-mn)*.07||Math.abs(mx)*.002||1;
 const Y=v=>T+(mx+pad-v)/((mx-mn)+pad*2)*(B-T);let g='';const pills=[];
 const tg=pp.length>1?pp[pp.length-1]:null;
 // future zone
 if(pp.length>1)g+=`<rect x="${cx1+4}" y="${T-6}" width="${fx1-cx1}" height="${B-T+12}" rx="10" fill="url(#axf)"/><text x="${(cx1+fx1)/2+4}" y="${T-12}" fill="#7D87B0" font-size="10.5" font-weight="600" text-anchor="middle">پێشبینی</text>`;
 // levels
 L.forEach(x=>{const y=Y(+x.p),isT=tg!=null&&pp.slice(1).some(v=>Math.abs(+x.p-v)<1e-9)&&(a.bias==='down'?+x.p<+pp[0]:+x.p>+pp[0]),c=isT?'#E4C27A':x.t==='r'||x.inv?'#F0506E':'#2DD4A0';
  g+=`<line x1="${cx0}" x2="${lx}" y1="${y}" y2="${y}" stroke="${c}" stroke-opacity="${isT?.7:.45}" stroke-dasharray="2 4"/>`;
  pills.push({y,bg:c,op:isT?1:.16,fg:isT?'#1A1305':c,t:f(x.p)})});
 // candles
 if(K&&K.length){const n=K.length,st=(cx1-cx0)/n,bw=Math.max(3,st*.7);
  K.forEach((k,i)=>{const x=cx0+st*i+st/2,up=k.c>=k.o,c=up?'#2DD4A0':'#F0506E',y1=Y(Math.max(k.o,k.c)),y2=Y(Math.min(k.o,k.c));
   g+=`<g class="cdl" style="animation-delay:${i*22}ms"><line x1="${x}" x2="${x}" y1="${Y(k.h)}" y2="${Y(k.l)}" stroke="${c}" stroke-width="1.3"/><rect x="${x-bw/2}" y="${y1}" width="${bw}" height="${Math.max(1.5,y2-y1)}" rx="1.5" fill="${c}"/></g>`})}
 // projected path
 if(pp.length>1&&P){const pts=[[cx1,Y(P)],...pp.slice(1).map((v,i,arr)=>[cx1+(fx1-cx1-14)*(i+1)/arr.length,Y(v)])];
  let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2,k=.2;d+=` C${p1[0]+(p2[0]-p0[0])*k} ${p1[1]+(p2[1]-p0[1])*k} ${p2[0]-(p3[0]-p1[0])*k} ${p2[1]-(p3[1]-p1[1])*k} ${p2[0]} ${p2[1]}`}
  const [ex,ey]=pts[pts.length-1];
  g+=`<path d="${d}" fill="none" stroke="#E4C27A" stroke-width="8" stroke-opacity=".22" stroke-linecap="round" filter="url(#axb)"/><path class="axp" d="${d}" fill="none" stroke="url(#axg)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 5"/>
  ${pts.slice(1,-1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#0B0F22" stroke="#2DD4A0" stroke-width="2"/>`).join('')}
  <circle class="axpu" cx="${ex}" cy="${ey}" r="14" fill="#E4C27A"/><circle cx="${ex}" cy="${ey}" r="6" fill="#E4C27A"/>`}
 // current price
 if(P){const y=Y(P);g+=`<line x1="${cx0}" x2="${lx}" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><circle cx="${cx1}" cy="${y}" r="5" fill="#fff"/><circle class="axpu w" cx="${cx1}" cy="${y}" r="11" fill="#fff"/>
  `;pills.push({y,bg:'#fff',op:1,fg:'#0B0F22',t:f(P),now:1})}
 pills.sort((p,q)=>p.y-q.y);for(let i=1;i<pills.length;i++)if(pills[i].y-pills[i-1].y<25){const d=(25-(pills[i].y-pills[i-1].y))/2;pills[i-1].y2=(pills[i-1].y2??pills[i-1].y)-d;pills[i].y2=pills[i].y+d}
 for(let i=1;i<pills.length;i++){const a=pills[i-1].y2??pills[i-1].y,bb=pills[i].y2??pills[i].y;if(bb-a<25)pills[i].y2=a+25}
 pills.forEach(p=>{const y=p.y2??p.y;if(y!==p.y)g+=`<line x1="${lx-6}" x2="${lx}" y1="${p.y}" y2="${y}" stroke="${p.bg}" stroke-opacity=".6"/>`;
  g+=`<rect x="${lx}" y="${y-11}" width="${W-lx-2}" height="22" rx="7" fill="${p.bg}" fill-opacity="${p.op}"${p.now?' stroke="#fff" stroke-width="1"':''}/><text x="${(lx+W-2)/2}" y="${y+4.5}" fill="${p.fg}" font-size="12" font-weight="800" font-family="K,sans-serif" text-anchor="middle">${p.t}</text>`});
 const chg=K&&K.length>1?(K[K.length-1].c/K[K.length-2].c-1)*100:null;
 return `<div class="axch"><div class="axct"><span class="ltr">${esc(symL(a.sym))}${a.tf?' · '+esc(a.tf):''}</span>${K?`${chg!=null?`<span class="axlv">دوایین مۆم <b class="ltr ${chg>=0?'up':'dn'}">${chg>=0?'+':''}${chg.toFixed(2)}%</b></span>`:''}`:''}</div>
 <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="چارتی شیکاری"><defs>
 <linearGradient id="axg" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#2DD4A0"/><stop offset="1" stop-color="#E4C27A"/></linearGradient>
 <linearGradient id="axf" x1="0" x2="1"><stop offset="0" stop-color="#E4C27A" stop-opacity=".09"/><stop offset="1" stop-color="#E4C27A" stop-opacity=".02"/></linearGradient>
 <filter id="axb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>${g}</svg></div>`}
function mountAna(){document.querySelectorAll('.axc').forEach(async el=>{const a=el.dataset.aid?[D.latestFull,...D.analyses,...D.markets,...(D.archive||[])].find(x=>x&&x.id===el.dataset.aid):{sym:el.dataset.sym,tf:el.dataset.tf,levels:[],created_at:el.dataset.at};if(!a||!KSYM[a.sym])return;const lk=el.querySelector('.axlock');
 try{const tf=KTF(a.tf);await getK(a.sym,tf);if(el.isConnected){el.innerHTML=tvChart(el.dataset.aid?a:{...a,created_at:a.created_at||new Date().toISOString(),price:null},KFULL[a.sym+tf]);if(lk)el.appendChild(lk)}}catch(e){}})}
async function shareStory(a){const btn=document.querySelector(`[data-share="${a.id}"]`);if(btn){btn.disabled=true;btn.dataset.t=btn.innerHTML;btn.textContent='دروست دەکرێ...'}
 try{await document.fonts.ready;const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141A3E');g.addColorStop(.55,'#070A1C');g.addColorStop(1,'#050816');x.fillStyle=g;x.fillRect(0,0,W,H);
  const rg=x.createRadialGradient(W*.85,250,0,W*.85,250,700);rg.addColorStop(0,'rgba(228,194,122,.22)');rg.addColorStop(1,'rgba(228,194,122,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
  const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  const logo=await img('logo-g.png');x.drawImage(logo,W/2-65,250,130,144);
  x.textAlign='center';x.fillStyle='#F3D58E';x.font='800 54px K,sans-serif';x.fillText('B Y R E X',W/2,455);
  x.direction='rtl';x.fillStyle='#fff';x.font='700 76px K,sans-serif';x.fillText(`${NAME[a.sym]||a.sym} · ${(BIAS[a.bias]||BIAS.range)[0]}`,W/2,565);
  x.fillStyle='#A9B1D3';x.font='500 40px K,sans-serif';x.fillText(`شیکاری ${a.tf==='4D'?'4 ڕۆژی':a.tf||''} · ${fDate(a.created_at)}`,W/2,630);
  let K=null;try{K=await getK(a.sym,a.tf||'1D')}catch(e){}
  const svg=candleSvg({sym:a.sym,tf:a.tf,levels:[]},K).replace(/^[\s\S]*?(<svg)/,'$1').replace(/<\/svg>[\s\S]*$/,'</svg>').replace(' width="100%"','').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" ').replace(/<text(?![^>]*font-family="K,sans-serif")[^>]*>[^<]*<\/text>/g,'');
  const ch=await img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
  x.fillStyle='rgba(6,9,22,.7)';x.beginPath();x.roundRect(60,680,W-120,690,40);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();x.drawImage(ch,(W-660)/2,690,660,660);
  x.fillStyle='rgba(201,160,78,.14)';x.beginPath();x.roundRect(150,1400,W-300,150,40);x.fill();x.strokeStyle='rgba(201,160,78,.6)';x.stroke();
  x.fillStyle='#fff';x.font='700 44px K,sans-serif';x.fillText('ئاستەکان و ئامانج لە ئەپەکەدان',W/2,1462);x.fillStyle='#F3D58E';x.font='600 36px K,sans-serif';x.direction='ltr';x.fillText(location.host||'byrex-app.netlify.app',W/2,1515);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));const f=new File([blob],'BYREX-story.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){}}
  else{const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='BYREX-story.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)}
 }catch(e){console.error('story',e);alert0('ببورە، ستۆرییەکە دروست نەبوو. دووبارە هەوڵ بدەرەوە')}
 if(btn){btn.disabled=false;btn.innerHTML=btn.dataset.t}}
// result story (1080x1920) for Instagram / TikTok: drawn on a canvas, then shared or downloaded
async function resultStory(a){const btn=document.querySelector(`[data-rshare="${a.id}"]`);if(btn){btn.disabled=true;btn.dataset.t=btn.innerHTML;btn.textContent=trS('دروست دەکرێ...')}
 try{await document.fonts.ready;const T=t=>trS(t),W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),RTL=LANG!=='en';
  const hit=a.outcome==='hit',C=hit?'#35D07F':'#2E9FD1',L=a.levels||[],F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)});
  const buy=L.find(v=>!v.inv&&/کڕین|فرۆشتن/.test(v.lk||v.l||'')),pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a._on||''));
  const od=(m=>m?`${+m[1]}/${+m[2]}`:'')(/^\s*(\d{1,2})\/(\d{1,2})\s*:/.exec(a._on||'')),cd=(o=>`${+o.day}/${+o.month}`)(iq(a.created_at));
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0E1512');g.addColorStop(.5,'#08090B');g.addColorStop(1,'#050607');x.fillStyle=g;x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,col)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,W,H)};
  glow(W/2,560,720,hit?'rgba(78,203,138,.30)':'rgba(46,159,209,.30)');glow(W*.9,120,520,'rgba(228,194,122,.16)');
  x.strokeStyle='rgba(255,255,255,.035)';x.lineWidth=2;for(let k=0;k<14;k++){x.beginPath();x.arc(W/2,560,140+k*58,0,Math.PI*2);x.stroke()}
  const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  x.textAlign='center';const logo=await img('logo-g.png');x.drawImage(logo,W/2-52,150,104,115);
  x.fillStyle='#F3D58E';x.font='800 46px K,sans-serif';x.fillText('B Y R E X',W/2,325);
  x.save();x.shadowColor=C;x.shadowBlur=80;x.fillStyle=C;x.beginPath();x.arc(W/2,500,112,0,Math.PI*2);x.fill();x.restore();
  x.strokeStyle='#07130D';x.lineWidth=26;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(W/2-50,502);x.lineTo(W/2-12,540);x.lineTo(W/2+56,462);x.stroke();
  x.direction=RTL?'rtl':'ltr';x.fillStyle=C;x.font='400 104px K,sans-serif';x.fillText(T(hit?'گەیشتە ئامانج':'بەشێکی گەیشت'),W/2,725);
  x.fillStyle='#fff';x.font='400 54px K,sans-serif';x.fillText(T(`شیکاری ${NAME[a.sym]||a.sym}`)+(a.tf?` · ${a.tf}`:''),W/2,805);
  if(pm&&hit){x.fillStyle='rgba(78,203,138,.12)';x.beginPath();x.roundRect(W/2-300,860,600,210,48);x.fill();x.strokeStyle='rgba(78,203,138,.45)';x.lineWidth=3;x.stroke();
   x.direction='ltr';x.fillStyle=C;x.font='400 150px K,sans-serif';x.fillText(`+${Number(pm).toLocaleString('en-US')}`,W/2,1005);x.direction=RTL?'rtl':'ltr';x.fillStyle='#B8C4BD';x.font='400 40px K,sans-serif';x.fillText(T('پیپ'),W/2,1052)}
  const y0=pm&&hit?1110:900;
  const box=(cx,lab,val,col)=>{x.fillStyle='rgba(255,255,255,.05)';x.beginPath();x.roundRect(cx-215,y0,430,170,36);x.fill();x.strokeStyle='rgba(255,255,255,.1)';x.lineWidth=2;x.stroke();
   x.direction=RTL?'rtl':'ltr';x.fillStyle='#9AA39E';x.font='400 34px K,sans-serif';x.fillText(T(lab),cx,y0+62);x.direction='ltr';x.fillStyle=col;x.font='400 56px K,sans-serif';x.fillText(val,cx,y0+132)};
  const lx=RTL?W/2+235:W/2-235,rx=RTL?W/2-235:W/2+235;
  box(lx,'دانرا',cd,'#fff');box(rx,hit?'گەیشتە ئامانج':'بەشێکی گەیشت',od||cd,C);
  if(buy){x.fillStyle='rgba(228,194,122,.08)';x.beginPath();x.roundRect(W/2-450,y0+200,900,120,32);x.fill();x.direction=RTL?'rtl':'ltr';x.fillStyle='#C9B98F';x.font='400 34px K,sans-serif';x.textAlign=RTL?'right':'left';x.fillText(T(a.bias==='down'?'ناوچەی فرۆشتن':'ناوچەی کڕین'),RTL?W/2+410:W/2-410,y0+272);x.direction='ltr';x.textAlign=RTL?'left':'right';x.fillStyle='#E4C27A';x.font='400 52px K,sans-serif';x.fillText(F(buy.p),RTL?W/2-410:W/2+410,y0+276);x.textAlign='center'}
  try{const rx_=await img('img/rg-win.webp'),h=400,w=rx_.width*h/rx_.height;x.drawImage(rx_,RTL?60:W-60-w,H-h-70,w,h)}catch(e){}
  x.direction=RTL?'rtl':'ltr';x.textAlign=RTL?'right':'left';x.fillStyle='#fff';x.font='400 46px K,sans-serif';const tx=RTL?W-80:80;
  x.fillText(T('هەموو ئەنجامەکان بە ئاشکرا'),tx,H-300);x.fillStyle='#A9B0AC';x.font='400 34px K,sans-serif';x.fillText(T('شیکاری و پێشبینی زێڕ لە ئەپی بایڕێکس'),tx,H-240);
  x.direction='ltr';x.fillStyle='#E4C27A';x.font='600 34px M,sans-serif';x.fillText(location.host||'byrex',RTL?W-80:80,H-180);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));const f=new File([blob],'BYREX-result.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){}}
  else{const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='BYREX-result.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)}
 }catch(e){console.error('rstory',e);alert0(trS('ببورە، ستۆرییەکە دروست نەبوو. دووبارە هەوڵ بدەرەوە'))}
 if(btn){btn.disabled=false;btn.innerHTML=btn.dataset.t}}
function alert0(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3e3)}
function tradeBox(a,F){const t=a.trade,P=({XAUUSD:.1,XAGUSD:.01,DXY:.01,USOIL:.01,NAS100:1,US30:1,SPX500:1,BTCUSD:1,ETHUSD:1})[a.sym]||(/JPY$/.test(a.sym)?.01:.0001),tps=t.tps||[80,150,300],slp=Math.round(Math.abs(t.entry-t.sl)/P),st=t.state||(t.pend?'wait':'open'),reached=+((/^tp(\d)$/.exec(st)||[])[1]||0),buy=t.dir==='buy';
 const stt=a.outcome?'':st==='wait'?`<span class="ztr-st w">چاوەڕێی ئینتری</span>`:reached?`<span class="ztr-st ok">${ic('check',12,3)}گەیشتە ئامانجی ${reached}</span>`:`<span class="ztr-st on"><i></i>کراوەیە</span>`;
 return `<div class="ztr"><div class="ztr-h"><b>${ic('chart',16,2.2)}پلانی مامەڵە · ${buy?'کڕین':'فرۆشتن'}</b>${stt}</div>
 <div class="ztr-g"><div class="e"><small>ئینتری</small><b class="ltr">${F(t.entry)}</b><i>${t.pend?'کاتێک نرخ دەگاتە ئێرە':'نرخی بازاڕ'}</i></div><div class="s"><small>ستۆپ</small><b class="ltr">${F(t.sl)}</b><i class="ltr">-${slp} پیپ</i></div></div>
 <div class="ztr-t">${t.tp.map((v,k)=>`<div class="${reached>k?'ok':''}"><small>ئامانجی ${k+1}</small><b class="ltr">${F(v)}</b><i class="ltr">+${tps[k]} پیپ</i>${reached>k?`<em>${ic('check',11,3.2)}</em>`:''}</div>`).join('')}</div>
 <p class="ztr-n">دوای گەیشتن بە ئامانجی 1، ستۆپ دەبەینە سەر ئینتری.</p>
 <div class="ztr-r">${ic('shield',16,2.2)}<span><b class="ztr-rt">${T3('تەنها <bdi class="ltr">1%</bdi> ڕیسک بکە','لا تخاطر بأكثر من <bdi class="ltr">1%</bdi>','Risk only 1%')}</b>${T3('ستۆپ و ئامانجەکانمان گەورەن، بۆیە لۆتەکەت بچووک بکە.','وقف الخسارة والأهداف لدينا كبيرة، لذلك صغّر حجم اللوت.','Our stops and targets are big, so keep your lot size small.')}</span></div></div>`}
const CONF={h:['بەرز','c-h',3],m:['مامناوەند','c-m',2],l:['کەم','c-l',1]};
function confChip(a){const c=CONF[a.conf];return c?`<span class="cfc ${c[1]}" title="متمانە"><i class="cfb"><em${c[2]>0?' class="on"':''}></em><em${c[2]>1?' class="on"':''}></em><em${c[2]>2?' class="on"':''}></em></i>${T3('متمانە','الثقة','Confidence')}: ${trS(c[0])}</span>`:''}
function rxExBtn(a){return a&&a.id?`<button type="button" class="rxex" data-rxex="${esc(a.id)}"><img src="img/rx-av4.png" alt=""><span>${T3('ڕێکسۆ، ئەمەم بۆ ڕوون بکەرەوە','ريكسو، اشرح لي هذا','Rexo, explain this to me')}</span>${ic('send',15,2)}</button>`:''}
function anaById(id){return [...(D.analyses||[]),...(D.markets||[]),D.latestFull].filter(Boolean).find(x=>x.id===id)}
function anaCtx(a){const K=k=>(LANG!=='ku'&&a[k+'_'+LANG])||a[k]||'',F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:6}),L=[];
 L.push('Market: '+a.sym+(NAME[a.sym]?' ('+NAME[a.sym]+')':'')+(a.tf?' · timeframe '+a.tf:'')+' · posted '+String(a.created_at||'').slice(0,10));
 L.push('Our direction: '+(({up:'up (buy side)',down:'down (sell side)',range:'range'})[a.bias]||a.bias));
 if(a.price)L.push('Price when posted: '+a.price);
 const t=a.trade;if(t)L.push('Our trade plan: '+(t.dir==='buy'?'BUY':'SELL')+' · entry '+F(t.entry)+' · stop loss '+F(t.sl)+' · targets '+(t.tp||[]).map((v,i)=>'TP'+(i+1)+' '+F(v)+(t.tps&&t.tps[i]?' (+'+t.tps[i]+' pips)':'')).join(', ')+(t.pend?' · pending order, waits for price to reach the entry':''));
 (a.levels||[]).forEach(v=>L.push('Level: '+(v.l||v.lk||'')+' = '+F(v.p)+(v.inv?' (invalidation)':'')));
 (a.zones||[]).forEach(z=>L.push('Zone: '+((LANG!=='ku'&&z['l_'+LANG])||z.l||'')+' = '+F(z.lo)+' to '+F(z.hi)+(z.k==='liq'?' (liquidity)':'')));
 [['main','Main idea'],['body','Chart reading'],['invalid','When the idea is cancelled'],['target_note','Target note']].forEach(([k,n])=>{const v=K(k);if(v)L.push(n+': '+v)});
 if(a.outcome)L.push('Result so far: '+a.outcome+(a.pips?' ('+a.pips+' pips)':''));
 return L.join('\n').slice(0,3000)}
async function rxExplain(id){const a=anaById(id);if(!a||!PRO()){location.hash='#pro';return}if(!ls.get('byx_sess')){accLogin();return}
 const nm=NAME[a.sym]?trS(NAME[a.sym]):a.sym,q=LANG==='ar'?'ريكسو، اشرح لي تحليل '+nm+' هذا':LANG==='en'?'Rexo, explain this '+nm+' analysis to me':'ڕێکسۆ، ئەم شیکارییەی '+nm+'م بۆ ڕوون بکەرەوە';
 rxOpen();setTimeout(()=>chSend(q,false,anaCtx(a)),450)}
function anaCard(a,lock,full){const b=BIAS[a.bias]||BIAS.range,o=OUT[a.outcome],rich=a.img||(a.levels&&a.levels.length)||KSYM[a.sym];
 const head=`<div class="row1">${coinH(a.sym)}<div style="flex:1"><b style="font-size:15.5px">${NAME[a.sym]||esc(a.sym)}</b>${a.tf?` <span class="tfc ltr">${esc(TFL(a.tf))}</span>`:''}<div class="mut" style="font-size:13px">${esc(fDate(a.created_at))}</div>${confChip(a)}</div><span class="pill ${b[1]}">${ic(b[2],14,2.4)}${b[0]}</span></div>`;
 if(!rich)return `<div class="panel ana${lock?'':' prow'}">${lock?'':'<i class="wm" aria-hidden="true"></i>'}${head}
 ${lock?'':(a.res||a.sup?`<div class="lv2"><div><small>ئاستی بەرز (ڕێزیستەنس)</small><b class="ltr dn">${esc(a.res||'—')}</b></div><div><small>ئاستی نزم (ساپۆرت)</small><b class="ltr up">${esc(a.sup||'—')}</b></div></div>`:'')}
 ${lock?`${proBtn('unlock shine','شیکارییەکە بخوێنەوە')}`:`<p class="${full?'':'clamp'}">${esc(a.body)}</p>`}
 ${!lock&&o?`<div style="margin-top:10px"><span class="badge ${o[1]}">${o[0]}</span></div>`:''}${lock?'':rxExBtn(a)}</div>`;
 const L=a.levels||[],pp=(a.path||[]).map(Number),P=+a.price||null,F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)}),
  tg=pp.length>1?pp[pp.length-1]:null,stp=L.find(x=>x.inv),buy=L.find(x=>!x.inv&&/کڕین|فرۆشتن/.test(x.lk||x.l||'')),tg2=L.filter(x=>/ئامانج/.test(x.lk||x.l||'')&&tg!=null&&(a.bias==='down'?+x.p<tg:+x.p>tg)).sort((x,y)=>Math.abs(x.p-tg)-Math.abs(y.p-tg))[0];
 const tfK={'4D':'4 ڕۆژی','1D':'ڕۆژانە','D':'ڕۆژانە','1W':'هەفتانە','W':'هەفتانە','4H':'4 کاتژمێری','1H':'1 کاتژمێری'};
 const hd=`<div class="gx-ah"><h2>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</h2><small>${a.tf?esc(tfK[a.tf]||a.tf)+' · ':''}${esc(fDate(a.created_at))}</small>${confChip(a)}</div>`,tgc=`<div class="gx-ct"><span class="gx-tag">چارت <span class="ltr">${esc(a.sym)}${a.tf?' · '+esc(a.tf):''}</span></span></div>`;
 if(lock)return `<div class="gx-a">${hd}${KSYM[a.sym]?`<div class="gx-ac">${tgc}<div class="axc axlk tv" data-sym="${esc(a.sym)}" data-tf="${esc(a.tf||'1D')}" data-at="${esc(a.created_at||'')}">${tvChart({sym:a.sym,tf:a.tf,levels:[],created_at:a.created_at,price:null},null)}<a class="axlock" href="#pro"><span>${ic('lock',22,2)}</span></a></div>${(()=>{const h=a.has||{tg:1,buy:1,stp:1},t=h.tr?['ئینتری','ستۆپ','ئامانجی 1، 2 و 3']:[h.tg&&'ئامانج',h.buy&&(a.bias==='down'?'ناوچەی فرۆشتن':'ناوچەی کڕین'),h.stp&&'هەڵوەشانەوە',!h.tg&&!h.buy&&!h.stp&&h.lv&&'ئاستە گرنگەکان'].filter(Boolean);return t.length?`<div class="gx-tri blur">${t.slice(0,3).map(x=>`<div><small>${x}</small><b class="ltr">0,000</b></div>`).join('')}</div>`:''})()}</div><p class="gx-tx">${a.has&&!a.has.tg?'ئاستەکان و ڕوونکردنەوەکە بۆ ئەندامانی پڕۆیە':'ئاستەکان و ئامانج بۆ ئەندامانی پڕۆیە'}</p>`:''}<div class="gx-bt">${proBtn('m','پڕۆ بکەرەوە')}</div></div>`;
 let bar='';if(!a.trade&&stp&&tg!=null){const lo=Math.min(+stp.p,tg),hi=Math.max(+stp.p,tg),pos=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),dn=+stp.p>tg;
  bar=`<div class="axr" dir="ltr"><div class="axbar${dn?' rev':''}"></div>${buy?`<div class="axm" style="left:${pos(+buy.p)}%"><span>${a.bias==='down'?'فرۆشتن':'کڕین'}</span><i></i></div>`:''}${P?`<div class="axn" style="left:${pos(P)}%"><em></em><span>${F(P)}</span></div>`:''}</div>
  <div class="axe" dir="ltr"><span style="color:${dn?'#E4C27A':'var(--dn)'}">${dn?F(tg)+' ئامانج':F(stp.p)+' ستۆپ'}</span><span style="color:${dn?'var(--dn)':'#E4C27A'}">${dn?F(stp.p)+' ستۆپ':F(tg)+' ئامانج'}</span></div>`}
 return `<div class="gx-a prow"><i class="wm" aria-hidden="true"></i>${hd}
  <div class="gx-ac">${tgc}<div class="axc tv" data-aid="${esc(a.id||'')}">${tvChart(a,null)}</div>
  <div class="gx-tri"${a.trade?' hidden':''}>${buy?`<div><small>${a.bias==='down'?'فرۆشتن':'کڕین'}</small><b class="ltr">${F(buy.p)}</b></div>`:''}${tg!=null?`<div class="g"><small>ئامانج</small><b class="ltr">${F(tg)}</b></div>`:''}${stp?`<div><small>ستۆپ</small><b class="ltr">${F(stp.p)}</b></div>`:''}</div></div>
  ${a.trade?tradeBox(a,F):''}${a.main||a.body?`<p class="gx-tx">${esc(a.main||a.body)}</p>`:''}${rxExBtn(a)}
  ${(()=>{const mids=pp.slice(1,-1).filter(v=>a.bias==='down'?v<pp[0]:v>pp[0]);
   const note=a.target_note||tg2||mids.length?`<div class="axnote">${a.target_note?`<span>${esc(a.target_note)}</span>`:''}${mids.length?`<span>ئامانجەکانی پێشتر <b class="ltr">${mids.map(F).join(' · ')}</b></span>`:''}${tg2?`<span>ئامانجی دواتر <b class="ltr">${F(tg2.p)}</b></span>`:''}</div>`:'';
   const lv=L.length&&!a.trade?`<div class="zlv">${L.slice().sort((x,y)=>y.p-x.p).map(v=>{const t=v.lk||v.l||'',c=v.inv?'st':/ئامانج/.test(t)?'tg':/کڕین|فرۆشتن/.test(t)?'en':v.t==='r'?'rs':'sp';return `<span class="zl ${c}"><small>${esc(v.l||t)}</small><b class="ltr">${F(v.p)}</b></span>`}).join('')}</div>`:'';
   const zn=(a.zones||[]).length?`<div class="zlv">${a.zones.map(z=>`<span class="zl zz"><i style="background:${ZCOL[z.k]||'#2962FF'}"></i><small>${esc(z.l||'')}</small></span>`).join('')}</div>`:'';
   const bd=a.body&&a.main?`<div class="axrow"><span class="axk k0">چارت</span><span>${esc(a.body)}</span></div>`:'';
   const iv=a.invalid?`<div class="axrow"><span class="axk k2">ئاگاداری</span><span>${esc(a.invalid)}</span></div>`:'';
   return note||lv||zn||bd||iv?`<details class="zmo"><summary><span>زانیاری زیاتر</span>${ic('back',15,2.4)}</summary><div class="zmo-b">${note}${lv}${zn}${bd||iv?`<div class="axrows">${bd}${iv}</div>`:''}</div></details>`:''})()}
  <div class="gx-bt"><button type="button" class="m" data-share="${esc(a.id||'')}">${ic('share',16,2)}<span>هاوبەشکردن</span></button></div>
  ${o?`<div class="axout"><span class="badge ${o[1]}">${o[0]}</span>${a.outcome_note?` <span class="mut">${esc(a.outcome_note)}</span>`:''}</div>`:''}</div>`}
const nmK=t=>esc(t).replace(/\(([A-Za-z0-9 .\/-]+)\)/g,'<span class="ltr" style="white-space:nowrap">($1)</span>');
const CURF={USD:'us',EUR:'eu',GBP:'gb',JPY:'jp',CNY:'cn',CAD:'ca',AUD:'au'};
function newsRow(n){const now=Date.now(),past=Date.parse(n.at)<=now,p=predFor(n),pr=p&&PRED[p.pred],rd=reading(n),big=['NFP','CPI','FOMC'].includes(n.kind),im=Math.min(3,Math.max(1,n.imp||1));
 let predH='';
 if(big&&!past){predH=p?`<div class="prow" style="border-radius:18px"><i class="wm" aria-hidden="true"></i><div class="zp ${p.pred}"><span class="zp-i">${ic(pr[2],18,2.6)}</span><div><small>پێشبینی ئێمە</small><b>${pr[0]}</b></div></div>${p.note?`<div class="zn-rd">${esc(p.note)}</div>`:''}</div>`:(n.pred&&!PRO()?`<a class="zp lk" href="#pro"><span class="zp-i">${ic('lock',16,2.4)}</span><div><small>پێشبینی ئێمە</small><b>بۆ ئەندامانی پڕۆیە</b></div></a>`:'')}
 else if(big&&past&&pr){const r=OUT[n.result];predH=r?`<div class="zr ${r[1]}"><span class="zr-i">${n.result==='hit'?ic('check',20,3):ic('x',20,3)}</span><div><b>${n.result==='hit'?'پێشبینییەکەمان سەرکەوتوو بوو':'پێشبینییەکەمان نەهاتەدی'}</b><small>پێشبینیمان: ${pr[0]}</small></div></div>`:`<div class="zp ${p.pred}"><span class="zp-i">${ic(pr[2],18,2.6)}</span><div><small>پێشبینیمان بوو</small><b>${pr[0]}</b></div><span class="zp-w">چاوەڕێی ئەنجامین</span></div>`}
 const rs=past&&big&&pr&&OUT[n.result],a=num(n.act),f=num(n.fc),dir=n.act&&a!=null&&f!=null?(a>f?'hi':a<f?'lo':'eq'):'',cur=n.cur||'USD';
 return `<div class="nw-r${past?' old':''} n${im}"><span class="nw-t"><b class="ltr">${esc(fTime(n.at))}</b><small class="ltr">${MIF[cur]?`<i class="nw-fl" style="background-image:url(flags/${MIF[cur]}.svg)"></i>`:''}${esc(cur)}</small></span>
 <div class="nw-b"><div class="nw-h"><b>${nmK(n.name)}</b>${im>=2?`<span class="nw-im i${im}"><i></i>${im>=3?T3('زۆر گرنگ','مهم جداً','High impact'):T3('گرنگ','مهم','Medium impact')}</span>`:''}</div>
 <div class="nw-v"><span><small>پێشوو</small><b class="ltr">${esc(n.prev||'—')}</b></span><span><small>چاوەڕوانکراو</small><b class="ltr">${esc(n.fc||'—')}</b></span>${n.act?`<span class="act ${dir}"><small>ئەنجام</small><b class="ltr">${esc(n.act)}</b></span>`:''}</div>
 ${rd?`<div class="zn-rd">${rd}</div>`:''}${predH}</div></div>`}
function accStats(days){const since=days?Date.now()-days*864e5:0;
 const a=D.analyses.filter(x=>x.outcome&&Date.parse(x.created_at)>=since),n=D.news.filter(x=>x.result&&Date.parse(x.at)>=since);
 const ah=a.filter(x=>x.outcome==='hit').length+a.filter(x=>x.outcome==='partial').length*.5,nh=n.filter(x=>x.result==='hit').length;
 return {an:a.length,aw:ah,ap:a.length?Math.round(ah/a.length*100):null,nn:n.length,nw:nh,np:n.length?Math.round(nh/n.length*100):null}}
function nextBig(){const now=Date.now();return D.news.find(n=>Date.parse(n.at)>now&&(n.imp||0)>=3)}


const WCAT={kurdistan:['کوردستان و عێراق','pin','#F5C84A','#B88A12'],politics:['سیاسەت','bank','#5B8CFF','#2C4BC9'],economy:['ئابووری','chart','#2DD4A0','#0E8F6C'],energy:['نەوت و وزە','drop','#F5A54A','#B8621C'],security:['جەنگ و ئاسایش','shield','#F0506E','#A82342'],tech:['تەکنەلۆژیا','chip','#A78BFA','#6A3FE0']};
let WF='all';
const ago=t=>{const m=Math.max(1,Math.round((Date.now()-Date.parse(t))/60000));return m<60?`<span class="ltr">${m}</span> خولەک لەمەوبەر`:m<1440?`<span class="ltr">${Math.round(m/60)}</span> کاتژمێر لەمەوبەر`:esc(fDate(t))};
const numL=t=>t.replace(/[-+−]?\$?\d[\d,.]*%?/g,m=>`<span class="ltr">${m}</span>`);
const BAR=(a,b,c)=>`<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M6 27l5-12h18l5 12z" fill="${b}"/><path d="M11 15h18l-3 5H14z" fill="${a}"/><path d="M6 27h28l-2 4H8z" fill="${c}"/><path d="M14 20h12l4 7H10z" fill="${a}" opacity=".55"/><path d="M13 16.5h7" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const QICO={XAUUSD:`<span class="qic bar g">${BAR('#FFE7A3','#E2A93B','#A8741C')}</span>`,XAGUSD:`<span class="qic bar s">${BAR('#FFFFFF','#BFC6D4','#7E879A')}</span>`,
 EURUSD:'<span class="qic fl" style="background-image:url(flags/eu.svg)"></span>',DXY:'<span class="qic fl" style="background-image:url(flags/us.svg)"><em>$</em></span>',
 NAS100:'<span class="qic fl" style="background-image:url(flags/us.svg)"><em>100</em></span>'};
const CFLAG={'ئەمریکا':'us','عێراق':'iq','ئێران':'ir','ئیسرائیل':'il','سعودیە':'sa','سعودیە':'sa','تورکیا':'tr','ڕووسیا':'ru','ڕوسیا':'ru','ئۆکرانیا':'ua','چین':'cn','ئوسترالیا':'au','سووریا':'sy','سوریا':'sy','ئەوروپا':'eu','یەکێتی ئەوروپا':'eu','بەریتانیا':'gb','ئینگلتەرا':'gb','ئەڵمانیا':'de','فەرەنسا':'fr','یابان':'jp','ژاپۆن':'jp','هیندستان':'in','هیند':'in','میسر':'eg','ئیمارات':'ae','قەتەر':'qa','کوێت':'kw','لوبنان':'lb','یەمەن':'ye','ئوردن':'jo','پاکستان':'pk','ئەفغانستان':'af','کەنەدا':'ca','مەکسیک':'mx','بەڕازیل':'br','کۆریای باشوور':'kr','کۆریای باکوور':'kp','ڤەنزوێلا':'ve','فەلەستین':'ps','غەززە':'ps','عومان':'om','بەحرەین':'bh','ئازەربایجان':'az','ئەرمینیا':'am','هەرێمی کوردستان':'krd','کوردستان':'krd','جیهان':'world'};
const flagOf=c=>CFLAG[(c||'').trim()]||'world';
function wCard(w){const c=WCAT[w.cat]||WCAT.politics;
 return `<article class="wn"><div class="wn-h"><span class="wfl" style="background-image:url(flags/${flagOf(w.country)}.svg)"></span><div><b style="color:${c[2]}">${c[0]}</b>${w.country?`<small>${esc(w.country.replace('هەرێمی کوردستان','کوردستان'))}</small>`:''}</div>${w.at?`<small class="wago">${ago(w.at)}</small>`:''}</div><b class="wn-t">${numL(esc(w.title))}</b>${w.body?`<p>${numL(esc(w.body))}</p>`:''}</article>`}
function vWorld(){const list=(D.world||[]).filter(w=>WF==='all'||w.cat===WF);
 return `${nTop('هەواڵ')}<div class="nsw"><a href="#news">ئابووری</a><a href="#world" aria-current="page">جیهان</a></div><p class="sub">گرنگترین ڕووداوەکانی جیهان، بە کوردی و بە کورتی</p>
 <div class="symchips" role="group" aria-label="جۆر"><button data-wf="all" aria-pressed="${WF==='all'}">هەمووی</button>${Object.entries(WCAT).map(([k,v])=>`<button data-wf="${k}" aria-pressed="${WF===k}">${v[0]}</button>`).join('')}</div>
 ${list.length?list.map(wCard).join(''):'<div class="panel empty">هەواڵەکانی جیهان ڕۆژانە لێرە دائەنرێن</div>'}${D.worldDemo?'<p class="fine">ئەمە نموونەی دیزاینە، هەواڵی ڕاستەقینە نیە</p>':''}`}

/* ---------- views ---------- */
const SUP='byrexsupport',SUPT=[['lock','کێشەم لە کۆدی پڕۆ هەیە','سڵاو، کێشەم لە کۆدی پڕۆ هەیە.'],['card','پرسیارم لە سەر پارەدان هەیە','سڵاو، پرسیارم لە سەر پارەدان هەیە.'],['ana','پرسیارم لە سەر شیکارییەک هەیە','سڵاو، پرسیارم لە سەر شیکارییەک هەیە.'],['tg','شتێکی تر','سڵاو، پرسیارێکم هەیە.']];
function supportCard(){return `<div class="sup"><div class="suph"><span class="supi">${ic('tg',22,1.9)}</span><div><b>پشتگیری</b><small>پرسیارت هەیە یان کێشەیەک؟ بابەتەکە هەڵبژێرە، نامەکەت بۆ ئامادە دەکەین لە تێلێگرام</small></div></div>
 <div class="supl">${SUPT.map(t=>`<a href="https://t.me/${SUP}?text=${encodeURIComponent(t[2])}" target="_blank" rel="noopener"><span>${ic(t[0],17,2)}</span>${t[1]}<i>${ic('back',16,2)}</i></a>`).join('')}</div></div>`}
function qx(sym){const L=QL&&Date.now()-QLT<9e4&&QL.q.find(x=>x.sym===sym),Q=((QD&&QD.q)||[]).find(x=>x.sym===sym);if(!L)return Q||null;if(!Q)return L;
 // live price, but the previous close and the chart line from the market-data file when it has better ones (real spot close, weekends)
 const prev=Q.prev_src?Q.prev:(L.prev||Q.prev),p=L.p||Q.p;return {...L,p,prev,chg:prev?+((p/prev-1)*100).toFixed(3):(L.chg??Q.chg),spark:(L.spark&&L.spark.length>=3)?L.spark:Q.spark}}
function trackStats(){const a=DONE(),n=D.news.filter(x=>x.result&&x.pred);
 const k=(L)=>({h:L.filter(x=>(x.outcome||x.result)==='hit').length,n:L.length});
 const all=a.concat(n),h=all.filter(x=>(x.outcome||x.result)==='hit').length;
 return {pct:all.length?Math.round(h/all.length*100):null,ana:k(a),cpi:k(n.filter(x=>x.kind==='CPI')),fomc:k(n.filter(x=>x.kind==='FOMC')),nfp:k(n.filter(x=>x.kind==='NFP'))}}
function homeQ(){const g=qx('XAUUSD'),z=QD&&QD.iqd,N=v=>Number(v).toLocaleString('en-US');
 {const sp=$('hsp');if(sp){const h=nRows();if(h&&sp._k!==h){sp._k=h;sp.innerHTML=h}}const gl=$('hgl');if(gl&&g&&g.spark){const h=nHero(g.spark);if(gl._k!==h){gl._k=h;gl.innerHTML=h}}const tk=$('htk');if(tk){const h=tickHTML(),k=h.replace(/<span class="ltr">[^<]*<\/span><em[^>]*>[^<]*<\/em>/g,'');if(tk.dataset.k!==k){tk.dataset.k=k;tk.innerHTML=h}else{const nw=document.createElement('div');nw.innerHTML=h;const a=tk.querySelectorAll('.tk-i'),b=nw.querySelectorAll('.tk-i');a.forEach((x,i)=>{if(b[i]&&x.innerHTML!==b[i].innerHTML)x.innerHTML=b[i].innerHTML})}}const G=QD&&QD.gold_iq;if(G&&G.k21&&$('hk21'))$('hk21').textContent=N(G.k21);if(G&&G.k18&&$('hk18'))$('hk18').textContent=N(G.k18);const ag=qx('XAGUSD'),bt=qx('BTCUSD');if(ag&&ag.p&&$('hag'))$('hag').textContent=Number(ag.p).toFixed(2);if(bt&&bt.p&&$('hbt'))$('hbt').textContent=N(Math.round(bt.p))}
 if(g&&$('hgv')){const el=$('hgv'),[i,d]=Number(g.p).toFixed(2).split('.'),h=`${N(i)}<span>.${d}</span>`;if(el.innerHTML!==h){el.innerHTML=h;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
 const c=$('hgc');if(c&&g&&g.chg!=null){const u=g.chg>=0;c.style.visibility='';c.className='chg'+(u?'':' dn');c.innerHTML=`<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="${u?'M12 5l8 12H4z':'M12 19L4 7h16z'}"/></svg><span class="ltr">${Math.abs(g.chg).toFixed(2)}%</span>`}
 const t=$('hgt');if(t&&g&&g.chg!=null){t.textContent=(g.chg>=0?'+':'')+Number(g.chg).toFixed(2)+'%';$('hgtd').textContent=g.prev?((g.p-g.prev>=0?'+':'')+(g.p-g.prev).toFixed(2)+' USD'):''}
 if(z&&z.p&&$('pdl'))$('pdl').textContent=N(z.p);hxQ();
 if(g&&$('pgl'))$('pgl').textContent=Number(g.p).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function countUp(el,to,dec,suf){if(!el)return;dec=dec||0;suf=suf||'';const t0=performance.now(),D=1100,f=v=>Number(v).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
 
 const st=n=>{const k=Math.min(1,(n-t0)/D),e=1-Math.pow(1-k,3);el.textContent=f(to*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function runCounts(){document.querySelectorAll('[data-cnt]').forEach(el=>{const v=parseFloat(el.dataset.cnt);if(!isNaN(v))countUp(el,v,+(el.dataset.dec||0),el.dataset.suf||'');el.removeAttribute('data-cnt')})}
function rexoSay(){const now=Date.now(),hr=+iq(now).hour,greet=hr<12?'بەیانیت باش':hr<18?'ڕۆژت باش':'ئێوارەت باش',today=dayKey(new Date(now).toISOString());
 const nx=D.news.filter(n=>{const t=Date.parse(n.at);return t>now&&dayKey(n.at)===today&&(n.imp||0)>=3}).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))[0];
 if(nx)return ['alert',`ئاگاداربە، ئەمڕۆ کاتژمێر <span class="ltr">${esc(fTime(nx.at))}</span> هەواڵی ${nmK(nx.name)} دەردەچێت`];
 const ro=D.analyses.concat(D.latestFull?[D.latestFull]:[]).filter(a=>a.outcome&&now-Date.parse(a.created_at)<7*864e5).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))[0];
 if(ro&&ro.outcome==='hit')return ['win','شیکارییەکەی ئەم هەفتەمان سەرکەوتوو بوو'];
 if(ro&&ro.outcome==='miss')return ['sorry','شیکارییەکەی ئەم هەفتەمان سەرنەکەوتوو بوو، بەردەوامین'];
 return ['wave',`${greet}، ${light()[1]}`]}
function rexoCard(k,t,d,cta){return `<${cta?'a href="#rexo"':'div'} class="rxc card an"${d?` style="animation-delay:${d}s"`:''}><img src="img/rg-${k}.webp" alt="ڕێکسۆ"><div class="rxb"><small class="rxnm">ڕێکسۆ<i></i></small><p>${t}</p>${cta?`<span class="rxcta">${ic('chat',14,2)}پرسیارت هەیە؟ لێرە بنووسە</span>`:''}</div></${cta?'a':'div'}>`}
// which trading sessions are open now (local working hours of each centre; weekend = none)
function sessNow(){const d=new Date(),ny=zp(d,'America/New_York');if(mktOff(d))return [];
 const o=(tz,a,b)=>{const h=zp(d,tz).h;return h>=a&&h<b},s=[];
 if(o('Australia/Sydney',7,16))s.push('سیدنی');if(o('Asia/Tokyo',9,18))s.push('تۆکیۆ');if(o('Europe/London',8,17))s.push('لەندەن');if(ny.h>=8&&ny.h<17&&!usHol(d))s.push('نیویۆرک');return s}
function sessSeg(){const s=sessNow();return ['سیدنی','تۆکیۆ','لەندەن','نیویۆرک'].map(n=>`<span class="${s.includes(n)?'on':''}"><i></i><em>${n}</em></span>`).join('')}
function sessTxt(){const s=sessNow();return s.length?'سێشنی '+s.join(' و '):''}
// smooth line through the points
function nPath(v,W,H,pd){const mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1,p=v.map((x,i)=>[i/(v.length-1)*W,pd+(mx-x)/r*(H-pd*2)]);let d='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);
 for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],e=p[i+1],f=p[i+2]||e;d+=` C${(b[0]+(e[0]-a[0])/6).toFixed(1)} ${(b[1]+(e[1]-a[1])/6).toFixed(1)} ${(e[0]-(f[0]-b[0])/6).toFixed(1)} ${(e[1]-(f[1]-b[1])/6).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`}
 return [d,p[p.length-1]]}
function nSm(v,n){if(v.length<=n)return v;const o=[],k=v.length/n;for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let t=0;for(let j=a;j<b;j++)t+=v[j];o.push(t/(b-a))}o[o.length-1]=v[v.length-1];return o}
function nSpark(v,c,W=72,H=30){if(!v||v.length<3)return '';const [d,l]=nPath(nSm(v,11),W-5,H,5);return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${l[0].toFixed(1)}" cy="${l[1].toFixed(1)}" r="2.4" fill="${c}"/></svg>`}
function nHero(v){if(!v||v.length<3)return '';const W=342,H=104,[d,l]=nPath(nSm(v,30),W-10,H,12);
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="${H}" aria-hidden="true"><defs><linearGradient id="nhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4C27A" stop-opacity=".22"/><stop offset="1" stop-color="#E4C27A" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W-10} ${H} L0 ${H}Z" fill="url(#nhg)"/><path class="nb-ln" d="${d}" fill="none" stroke="#E4C27A" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i class="nb-d" style="top:${(l[1]/H*100).toFixed(1)}%"></i>`}
function nRows(){const N=v=>Number(v).toLocaleString('en-US'),z=QD&&QD.iqd,o=[];
 const row=(at,img,nm,sub,sp,up,pr,ch)=>`<a class="nq" href="#chart"${at}>${({dollar:'IQD',silverbar:'XAGUSD',btc3d:'BTCUSD',goldbar:'GOLDIQ'})[img]?`<span class="nq-i cpi">${symIc(({dollar:'IQD',silverbar:'XAGUSD',btc3d:'BTCUSD',goldbar:'GOLDIQ'})[img])}</span>`:`<span class="nq-i lxc"></span>`}<span class="nq-n"><b>${nm}</b><small>${sub}</small></span><span class="nq-g">${nSpark(sp,up?'#35D07F':'#FF5C61')}</span><span class="nq-p"><b class="ltr">${pr}</b>${ch?`<small class="ltr ${up?'u':'d'}">${ch}</small>`:''}</span></a>`;
 const q=(s,img,nm,sub,dg)=>{const x=qx(s);if(!x||x.p==null)return;const up=(x.chg||0)>=0;o.push(row(` data-qs="${s}"`,img,nm,`<span class="ltr">${sub}</span>`,x.spark,up,'$'+Number(x.p).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),x.chg==null?'':(up?'+':'-')+Math.abs(x.chg).toFixed(2)+'%'))};
 {const G=QD&&QD.gold_iq;if(G&&G.k21){const d=qDelta(G.hist||[]);o.push(row(' data-goseg="local"','goldbar','زێڕی ناوخۆ','مسقاڵی 21 بە دینار',G.hist||[],d>=0,N(G.k21),d?(d>0?'+':'-')+N(Math.abs(d)):''))}}
 if(z&&z.p){const d=qDelta(z.hist);o.push(row(' data-goseg="local"','dollar','دۆلار','100 دۆلار بە دینار',z.hist,d>=0,N(z.p),d?(d>0?'+':'-')+N(Math.abs(d)):''))}
 q('XAGUSD','silverbar','زیو','XAG/USD',2);q('BTCUSD','btc3d','بیتکۆین','BTC/USD',0);
 return o.join('')}
const HXS=[['XAUUSD','au','زێڕ','XAU/USD'],['XAGUSD','silver','زیو','XAG/USD'],['IQD','usd','100 دۆلار بە دینار','USD/IQD'],['BTCUSD','btc','بیتکۆین','BTC/USD'],['NAS100','nas','ناسداک','NAS100']];
let HXI=0,HXT=0,HXP=0;
function hxGo(i){const h=$('hrx');if(!h)return;const S=h.querySelectorAll('.hr-s'),n=S.length;HXI=(i+n)%n;S.forEach((x,k)=>{x.classList.toggle('on',k===HXI);x.setAttribute('aria-hidden',k===HXI?'false':'true');x.tabIndex=k===HXI?0:-1});h.querySelectorAll('.hr-dots i').forEach((x,k)=>{x.classList.remove('on');if(k===HXI){void x.offsetWidth;x.classList.add('on')}});const sw=h.querySelector('.hr-sw');if(sw){sw.classList.remove('go');void sw.offsetWidth;sw.classList.add('go')}document.querySelectorAll('[data-hxt]').forEach((t,q)=>t.classList.toggle('on',q===HXI));const k=HXS[HXI][0];h.dataset.k=k;if(!h.classList.contains('pz'))hxSched(6000);}
function hxSched(ms){clearTimeout(HXT);HXT=setTimeout(hxTick,ms)}
function hxTick(){const h=$('hrx');if(!h){HXT=0;return}if(document.hidden){hxSched(2000);return}if(Date.now()<HXP){hxSched(HXP-Date.now()+50);return}if(h.classList.contains('pz')){h.classList.remove('pz');hxGo(HXI);return}hxGo(HXI+1)}
function hxBind(){const h=$('hrx');if(!h)return;HXI=0;h.querySelectorAll('.hr-im').forEach(im=>{im.onerror=()=>{if(!im.dataset.r){im.dataset.r=1;im.src=im.src.split('?')[0]+'?r='+Date.now()}}});hxSched(6000);let x0=null,y0=0,sw=false;
 const st=(x,y)=>{x0=x;y0=y;sw=false;HXP=Date.now()+15000;h.classList.add('pz');hxSched(15050)},en=(x,y)=>{if(x0==null)return;const dx=x-x0,dy=y-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2){sw=true;setTimeout(()=>sw=false,450);hxGo(HXI+((dx<0)===(document.documentElement.dir==='rtl')?-1:1))}};
 h.addEventListener('touchstart',e=>{const t=e.touches[0];st(t.clientX,t.clientY)},{passive:true});h.addEventListener('touchend',e=>{const t=e.changedTouches[0];en(t.clientX,t.clientY)},{passive:true});
 h.addEventListener('mousedown',e=>st(e.clientX,e.clientY));h.addEventListener('mouseup',e=>en(e.clientX,e.clientY));h.addEventListener('dragstart',e=>e.preventDefault());
 h.addEventListener('click',e=>{if(sw){e.preventDefault();sw=false;return}const a=e.target.closest('[data-hs]');if(!a)return;const k=a.dataset.hs;if(k==='IQD')PSEG='local';else if(CSN.some(x=>x[0]===k))CS=k});hxQ()}
function hxQ(){const h=$('hrx');if(!h)return;const N=v=>Number(v).toLocaleString('en-US'),dec=v=>{const [i,d]=Number(v).toFixed(2).split('.');return `${N(i)}<span>.${d}</span>`};
 h.querySelectorAll('.hr-s[data-hs]').forEach(sl=>{const k=sl.dataset.hs;if(k==='XAUUSD')return;let p=null,c=null,dl='';
  if(k==='IQD'){const z=QD&&QD.iqd;if(!z||!z.p)return;const d=qDelta(z.hist);p=N(z.p)+'<small> '+T3('دینار','دينار','IQD')+'</small>';c=d&&z.p-d?d/(z.p-d)*100:0;dl=d?(d>0?'+':'−')+N(Math.abs(d))+' IQD':''}
  else{const q=qx(k);if(!q||!q.p)return;p=dec(q.p);c=q.chg;if(q.prev){const df=q.p-q.prev;dl=(df>=0?'+':'−')+Math.abs(df).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+(k==='NAS100'?' pts':' USD')}}
  const v=sl.querySelector('.hrv');if(v&&v.innerHTML!==p)v.innerHTML=p;
  const cc=sl.querySelector('.hrc');if(cc&&c!=null){const u=c>=0;cc.style.visibility='';cc.className='chg hrc'+(u?'':' dn');cc.innerHTML=`<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="${u?'M12 5l8 12H4z':'M12 19L4 7h16z'}"/></svg><span class="ltr">${Math.abs(c).toFixed(2)}%</span>`}
  const dd=sl.querySelector('.hrd');if(dd)dd.textContent=dl;const du=sl.querySelector('.hru');if(du){const z=QD&&QD.iqd;du.textContent=z&&z.t?' · نوێکراوە '+fTime(z.t):''}
  const gg=sl.querySelector('.hrg'),sp=k==='IQD'?(QD&&QD.iqd&&QD.iqd.hist):(qx(k)||{}).spark;if(gg&&sp&&sp.length>2){const h2=nHero(sp);if(gg._k!==h2){gg._k=h2;gg.innerHTML=h2}}});
 h.querySelectorAll('.hr-s[data-hs="XAGUSD"] .hrl,.hr-s[data-hs="NAS100"] .hrl').forEach(e=>{const l=light(e.closest('.hr-s').dataset.hs);const t=`<i class="${l[0]}"></i>${l[1]}`;if(e.innerHTML!==t)e.innerHTML=t})}
function vHome(){const l=light(),st=trackStats(),nb=nextBig(),la=D.latestFull||D.done||null,G=QD&&QD.gold_iq,N=v=>Number(v).toLocaleString('en-US'),ss=sessTxt();
 const sv=p=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`,cap='<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.5 1.4 3.4 2.1 5.5 2.1s4-.7 5.5-2.1v-4.4"/><path d="M21.5 9.5v4.8"/>';
 const chev='<svg class="nchev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
 const row=(href,at,ico,t,s,r)=>`<a class="nl" href="${href}"${at||''}><span class="nl-i${/i3d-im/.test(ico)?' i3d':''}">${ico}</span><span class="nl-b"><b>${t}</b><small>${s}</small></span><span class="nl-r">${r||''}${chev}</span></a>`;
 let ana='';if(la){const b=BIAS[la.bias]||BIAS.range,o=la.outcome,pm=la.pips!=null?+la.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(la._on||''));
  ana=row('#analysis',` data-ac="${CATOF(la.sym)}"`,I3D('gx-nas',1),`دوایین شیکاری`,`${NAME[la.sym]||esc(la.sym)}${la.tf?` <span class="ltr">${esc(la.tf)}</span>`:''} · ${b[0]}`,o?(o==='hit'&&pm?`<b class="ltr u">+${N0(pm)}</b><span>پیپ</span>`:`<span>${OUT[o][0]}</span>`):`<span>کراوەیە</span>`)}
 const TS=(()=>{const A=DONE(),Nn=D.news.filter(x=>x.result&&x.pred),all=A.map(x=>x.outcome).concat(Nn.map(x=>x.result));return {h:all.filter(x=>x==='hit').length,n:all.length,pips:A.reduce((t,x)=>t+SPIPS(x),0),open:allAna().filter(x=>!x.outcome).length,na:A.length,ah:A.filter(x=>x.outcome==='hit').length,nn:Nn.length,nh:Nn.filter(x=>x.result==='hit').length,best:Math.max(0,...A.filter(x=>x.outcome!=='miss').map(x=>Math.abs(PIPS(x)||0)))}})();
 const tc={XAUUSD:'#E7C46A',XAGUSD:'#C9D1DB',IQD:'#35D07F',BTCUSD:'#F7931A',NAS100:'#5AA9FF'};
 const hi=new Date().getHours(),hello=hi<12?'بەیانیت باش':hi<18?'ڕۆژت باش':'ئێوارەت باش',nm=((ACC()||{}).name||'').trim().split(/\s+/)[0];
 return `${nTop('',0)}
  <h1 class="pt">${hello}${nm?`، ${esc(nm)}`:''}</h1><div class="pt-s"><span class="nlive"><i></i></span><span id="lsess">${ss}</span></div>
  ${renewBar()}${ACC()?trialCard():''}
  <div class="hc hrx" id="hrx" data-k="XAUUSD"><div class="hr-tr">
  <a class="hr-s on" href="#chart" data-hs="XAUUSD"><span class="hc-k">${symIc('XAUUSD')}<b>زێڕ</b><small class="ltr">XAU/USD</small></span>
   <div class="hc-p"><b class="gx-px ltr" id="hgv">—</b><span class="chg" id="hgc" style="visibility:hidden"></span></div>
   <div class="hc-sub"><span class="ltr" id="hgtd"></span><span id="hgt" hidden></span></div>
   <div class="gx-lt" id="light"><i class="${l[0]}"></i>${l[1]}</div><div class="hz-ch" id="hgl"></div></a>
  ${HXS.slice(1).map(x=>`<a class="hr-s" href="#chart" data-hs="${x[0]}" aria-hidden="true" tabindex="-1"><span class="hc-k">${symIc(x[0])}<b>${x[2]}</b><small class="ltr">${x[3]}</small></span>
   <div class="hc-p"><b class="gx-px ltr hrv">—</b><span class="chg hrc" style="visibility:hidden"></span></div>
   <div class="hc-sub"><span class="ltr hrd"></span>${x[0]==='IQD'?'<span class="hru"></span>':''}</div>
   <div class="gx-lt hrl">${x[0]==='BTCUSD'?'<i class="g"></i>بازاڕ کراوەیە':x[0]==='IQD'?'<i class="g"></i>نرخی بازاڕی کوردستان':`<i class="${l[0]}"></i>${l[1]}`}</div><div class="hz-ch hrg"></div></a>`).join('')}
  </div>
  <a class="btn wt hc-go" href="#chart">بینینی چارت</a>
  <div class="hc-stk" role="group" aria-label="بازاڕەکان">${HXS.map((x,i)=>x[0]==='NAS100'?'':`<button type="button" data-hxt="${i}" style="--tc:${tc[x[0]]}"${i===HXI?' class="on"':''}>${symIc(x[0])}<span>${({XAUUSD:'زێڕ',XAGUSD:'زیو',IQD:'دۆلار',BTCUSD:'بیتکۆین',NAS100:'ناسداک'})[x[0]]}</span></button>`).join('')}</div>
  <i class="hr-sw" aria-hidden="true"></i><div class="hr-dots" aria-hidden="true">${HXS.map((x,i)=>`<i${i?'':' class="on"'}></i>`).join('')}</div>
  <div class="nss gx-ss" id="lsegs" hidden>${sessSeg()}</div></div>
  ${hcCard()}
  ${hmNow(nb)}
  <a class="hm-gc gc" href="#results">${gauge(TS.na?TS.ah/TS.na:0,`<b class="ltr">${TS.na?TS.ah+'/'+TS.na:'—'}</b><small>گەیشتە ئامانج</small>`,'h')}<div class="hm-gi"><b>ئەنجامەکانمان</b><small>هەموو شیکارییە تەواوبووەکان، بە ئاشکرا</small><div class="hm-gs"><span><b class="ltr">${TS.pips?(TS.pips>0?'+':'−')+N(Math.abs(TS.pips)):'—'}</b><small>کۆی پیپ</small></span><span><b class="ltr">${TS.nn?TS.nh+'/'+TS.nn:'—'}</b><small>پێشبینیی هەواڵ</small></span></div></div></a>
  <div class="ntl"><b><em>هەموو</em> نرخەکان!</b><a href="#chart">هەمووی${chev}</a></div><div class="ng" id="hsp">${nRows()}</div>`}
function gauge(v,inner,id){v=Math.max(0,Math.min(1,v||0));const r=80,C=2*Math.PI*r,A=.78,L=C*A*v,st=135,a=(st+360*A*v)*Math.PI/180,x=100+r*Math.cos(a),y=100+r*Math.sin(a);
 return `<div class="gg"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="gg${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#B8862F"/><stop offset="1" stop-color="#F3D58E"/></linearGradient></defs><circle cx="100" cy="100" r="${r}" fill="none" stroke="rgba(var(--inkc),.08)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C*A).toFixed(1)} ${C}" transform="rotate(${st} 100 100)"/>${v>0?`<circle class="gg-a" cx="100" cy="100" r="${r}" fill="none" stroke="url(#gg${id})" stroke-width="12" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)} ${C}" transform="rotate(${st} 100 100)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#F3D58E" stroke="#0A0907" stroke-width="3"/>`:''}<circle cx="100" cy="100" r="56" fill="rgba(var(--inkc),.035)" stroke="rgba(var(--inkc),.06)"/></svg><div class="gg-c">${inner}</div></div>`}
function hmNow(nb){const op=allAna().filter(a=>!a.outcome).sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at)),a=op.find(x=>CATOF(x.sym)==='mt')||op[0];
 const an=D.notes.filter(n=>/^byrex-/.test(n.id||'')&&Date.now()-Date.parse(n.at)<3*864e5)[0];
 if(a){const b=BIAS[a.bias]||BIAS.range;return `<a class="hm-now" href="#analysis" data-ac="${CATOF(a.sym)}"><span class="hm-k"><i></i>شیکاریی چالاک</span><div class="hm-m">${coinH(a.sym)}<div><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></div></div><span class="hm-go">بینینی شیکارییەکە${NCHEV}</span></a>`}
 if(an)return `<a class="hm-now an" href="#analysis" data-aseg="now"><span class="hm-k">${ic('cal',15,2)}ئاگاداری BYREX</span><b class="hm-t">${esc(nTxt(an,'title'))}</b><p class="hm-p">${esc(nTxt(an,'text'))}</p><span class="hm-go">زیاتر بخوێنەوە${NCHEV}</span></a>`;
 if(nb)return `<a class="hm-now nw" href="#news"><span class="hm-k">${MIF[nb.cur||'USD']?`<i class="nw-fl" style="background-image:url(flags/${MIF[nb.cur||'USD']}.svg)"></i>`:ic('news',13,2.2)}${(nb.imp||0)>=3?'هەواڵی گەورەی داهاتوو':'هەواڵی داهاتوو'}</span><b class="hm-t">${nmK(nb.name)}</b><small class="ltr hm-tm">${esc(fTime(nb.at))}</small><div class="gx-cd" id="hnc" data-at="${esc(nb.at)}">${cdHTML(nb.at)}</div></a>`;
 return ''}
// countdown to the next big news: days, hours, minutes
function cdHTML(at){const ms=Math.max(0,Date.parse(at)-Date.now()),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);
 return [[d,'ڕۆژ'],[h,'کاتژمێر'],[m,'خولەک']].filter((x,k)=>k>0||x[0]>0).map(x=>`<span><b>${String(x[0]).padStart(2,'0')}</b><small>${x[1]}</small></span>`).join('')}
// latest analysis on the home page: open = direction and timeframe, finished = the result
function homeAna(a){const b=BIAS[a.bias]||BIAS.range,o=a.outcome,pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a._on||''));
 const cls=o==='hit'?'hit':o==='miss'?'miss':o?'part':'open';
 return `<a class="ha ${cls} an" href="#analysis" data-ac="${CATOF(a.sym)}">${coinH(a.sym)}<div class="ha-b"><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="tfc ltr">${esc(TFL(a.tf))}</span>`:''}</b><small><span class="pill ${b[1]}">${ic(b[2],12,2.4)}${b[0]}</span> ${esc(fDate(a.created_at))}</small></div>
 ${o?`<div class="ha-r">${o==='hit'&&pm?`<b class="ltr">+${N0(pm)}</b><small>پیپ</small>`:`<b>${OUT[o][0]}</b>`}</div>`:`<div class="ha-r op"><b>چالاکە</b><small>${PRO()?'ئاستەکان ببینە':'پڕۆ'}</small></div>`}</a>`}
const I3D=(n,g)=>`<img class="i3d-im" src="img/${g?n:'ic-'+n}.webp" alt="">`,CIC=c=>`<span class="lt-ic c-${c.id}">${ic(({intro:'globe',risk:'shield',psy:'brain',fund:'bank',ict:'candle'})[c.id]||'cap',22,1.7)}</span>`;
const N0=v=>Number(v).toLocaleString('en-US');
// market ticker (scrolls on its own)
function tickHTML(){const z=QD&&QD.iqd,F=(v,dg)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),it=[];
 const one=(n,v,c)=>{const u=(c||0)>=0;return `<span class="tk-i"><b>${n}</b><span class="ltr">${v}</span>${c==null?'':`<em class="ltr ${u?'up':'dn'}">${u?'▲':'▼'} ${Math.abs(c).toFixed(2)}%</em>`}</span>`};
 if(z&&z.p){const h=z.hist||[],c=h.length>1&&h[0]?(z.p/h[0]-1)*100:null;it.push(one('دۆلار · 100$',F(z.p,0),c))}
 [['XAGUSD','زیو',2],['XPTUSD','پلاتین',2],['USOIL','نەوت',2],['DXY','دۆلار (DXY)',2],['EURUSD','EUR/USD',4],['GBPUSD','GBP/USD',4],['USDJPY','USD/JPY',2],['BTCUSD','بیتکۆین',0],['ETHUSD','ئیسیریۆم',0],['SOLUSD','سۆلانا',2],['XRPUSD','XRP',4],['NAS100','نازداک',0],['US30','داو جۆنز',0],['SPX500','S&P 500',0],['AAPL','Apple',2],['NVDA','Nvidia',2],['TSLA','Tesla',2]].forEach(([s,n,dg])=>{const q=qx(s);if(q&&q.p)it.push(one(n,F(q.p,dg),q.chg))});
 const L=it.join('');return L?`<div class="tk-r" style="animation-duration:${Math.max(30,it.length*4.5)}s">${L}${L}</div>`:''}
function sparkSVG(v,up){if(!v||v.length<3)return '';const W=320,H=70,mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1,pt=v.map((x,i)=>[i/(v.length-1)*W,4+(mx-x)/r*(H-8)]),d=pt.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' '),c=up?'#35D07F':'#FF5C61',lp=pt[pt.length-1];
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="70"><defs><linearGradient id="hspg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#hspg)"/><path class="hsp-l" d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${lp[0]-2}" cy="${lp[1]}" r="3.5" fill="${c}"/><circle class="hsp-d" cx="${lp[0]-2}" cy="${lp[1]}" r="9" fill="${c}" fill-opacity=".25"/></svg>`}
async function homeWeek(){try{const K=await getK('XAUUSD','1D');if(K.length<6||!$('hwk'))return;const a=K[K.length-6].c,b=K[K.length-1].c,d=b-a,pc=d/a*100;
 $('hwk').textContent=(pc>=0?'+':'')+pc.toFixed(2)+'%';const dt=document.querySelector('.fc .dot path');if(dt)dt.setAttribute('d',pc>=0?'M7 17L17 7M9 7h8v8':'M7 7l10 10M17 9v8H9');$('hwkd').textContent=(d>=0?'+':'')+d.toFixed(2)+' USD'}catch(e){}}
function radBars(){let h='';for(let i=0;i<60;i++){const a0=i/60*2*Math.PI,a1=(i+.55)/60*2*Math.PI,ri=52,ro=64+((i*37)%9)*3.2,p=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r].map(v=>v.toFixed(1)).join(',');h+=`<path d="M${p(a0,ri)} L${p(a0,ro)} A${ro},${ro} 0 0 1 ${p(a1,ro)} L${p(a1,ri)} A${ri},${ri} 0 0 0 ${p(a0,ri)}Z" fill="rgba(255,255,255,.3)"/>`}return h}
function vProfile(){const acc=ACC(),st=trackStats(),n=proLeft(),la=D.teaser||D.latestFull;const pro=PRO(),days=n==null?30:Math.max(0,n);
 const nm=acc?(acc.name||''):pro?'ئەندامی پڕۆ':'BYREX';
 return `${nTop('پڕۆفایل')}
 <div class="pf-c"><button type="button" class="lx-av" ${acc?'data-avpick':'data-login'} aria-label="وێنەی پڕۆفایل"><i>${esc((nm.trim()[0]||'B').toUpperCase())}</i><span class="av-pv" id="avpv">${acc?avImg(acc.av):''}</span>${acc?`<em class="av-ed">${ic('plus',14,2.6)}</em>`:''}</button><div class="pf-n"><b>${esc(nm)}</b><small>${acc?'بەخێربێیتەوە':'بەخێربێیت'}${acc&&acc.phone?` · <span class="ltr">${esc(acc.phone)}</span>`:''}</small></div>${pro?`<span class="pf-pro">${ic('star',13,2.2)}پڕۆ</span>`:''}</div>
 <div class="pf-st"><div class="vi"><span class="lt-ic">${ic('star',18,1.8)}</span><b class="ltr">${pro?(n==null?'∞':days):'—'}</b><small>${pro?'ڕۆژی ماوەی پڕۆ':'پڕۆت نییە'}</small></div><div class="gr"><span class="lt-ic">${ic('res',18,1.8)}</span><b class="ltr">${st.pct==null?'—':st.pct+'%'}</b><small>ڕاستیی پێشبینی</small></div></div>
 ${acc?'':`<div class="gx-bt"><button type="button" class="m" data-login>${ic('tg',18,1.9)}چوونەژوورەوە بە تێلێگرام</button></div>`}${acc&&!pro?`<div class="gx-bt"><a class="m" href="#pro">پڕۆ بکەرەوە</a></div>`:''}
 ${acc?`<p class="av-m" id="avmsg" hidden></p><div class="av-rl">${acc.av?`<button type="button" data-avdel>${trS('لابردنی وێنە')}</button> · `:''}<span>${trS('وێنەی ڕووت، سێکسی، ڕیکلام و سیگناڵ ڕێگەپێدراو نیە.')}</span></div>${acc.owner?`<div class="gx-bt"><button type="button" class="m gh" data-avadmin>${ic('shield',16,2)}${trS('وێنەکانی پڕۆفایل')}</button></div><div class="gx-bt"><button type="button" class="m gh" data-wmfind>${ic('shield',16,2)}${trS('کۆدی سکرین شۆت: ئەمە هی کێیە؟')}</button></div>`:''}`:''}
 ${acc?trialCard():''}
 <div id="mstrip" hidden></div>
 ${LANGS_ON?`<div class="h2"><b>زمان</b></div>${langPick()}`:''}${vSettings().replace(/^[\s\S]*?<div class="h2"><b>ئاگادارییەکان<\/b><\/div>/,'<div class="h2"><b>ئاگادارییەکان</b></div>')}`}
let AS='gold',MF='';
function mkChips(){const L=D.markets.slice(0,8);if(!L.length)return '';
 return `<div class="h2"><b>بازاڕەکانی تر</b><a href="#analysis" data-as="mk">هەمووی</a></div><div class="mks">${L.map(a=>{const b=BIAS[a.bias]||BIAS.range;return `<a href="#analysis" data-as="mk" data-mf="${esc(a.sym)}">${coinH(a.sym)}<span><b>${NAME[a.sym]||esc(a.sym)}</b><small class="${b[1]==='pb'?'up':b[1]==='ps'?'dn':'mut'}">${ic(b[2],12,2.6)}${b[0]}</small></span></a>`}).join('')}</div>`}
function vMarkets(){const syms=[...new Set(D.markets.map(a=>a.sym))],L=D.markets.filter(a=>!MF||a.sym===MF);
 return `${syms.length>1?`<div class="mkf">${[['','هەمووی'],...syms.map(x=>[x,NAME[x]||x])].map(x=>`<button type="button" data-mf="${esc(x[0])}" aria-pressed="${MF===x[0]}">${esc(x[1])}</button>`).join('')}</div>`:''}
 ${L.length?L.map(a=>`<div style="margin-bottom:12px">${anaCard(a,!!a.locked)}</div>`).join(''):'<div class="panel empty">کە شیکاری بۆ بازاڕەکانی تر دانرا، لێرە دەردەکەوێ</div>'}`}
const CATS=[['mt','کانزا','Au'],['fx','دراو','$'],['cr','کریپتۆ','₿'],['st','ستۆک','']];
const CATOF=sym=>({XAUUSD:'mt',XAGUSD:'mt',USOIL:'mt',BTCUSD:'cr',ETHUSD:'cr',NAS100:'st',US30:'st',SPX500:'st'})[sym]||'fx';
const NCAT=n=>{const t=n._tk||n.title||'';return /بیتکۆین|ئیسیریۆم|ئیسریۆم|کریپتۆ|BTC|ETH/i.test(t)?'cr':/نازداک|داو جۆنز|S&P|ستۆک|پشک|NAS|US30|SPX/i.test(t)?'st':/دۆلار|یۆرۆ|فرانک|پاوەند|DXY|EUR|GBP|JPY|CHF|CAD|AUD/i.test(t)?'fx':'mt'};
let AC='mt';
const DONE=()=>{const m=new Map();[...(D.archive||[]),...D.analyses,...D.markets,...(D.latestFull?[D.latestFull]:[])].forEach(x=>{if(x&&x.outcome)m.set(x.id,x)});return [...m.values()].sort((x,y)=>Date.parse(y.outcome_at||y.created_at)-Date.parse(x.outcome_at||x.created_at))};
let PID=(()=>{try{return sessionStorage.getItem('byx_pid')||''}catch(e){return ''}})();
const allAna=()=>[D.latestFull,...D.analyses,...D.markets].filter(Boolean);
function anaRow(a){const b=BIAS[a.bias]||BIAS.range,o=OUT[a.outcome];
 return `<details class="lrd"><summary class="lr">${coinH(a.sym)}<div class="lrt"><b>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</b><small>${a.tf?`<span class="ltr">${esc(TFL(a.tf))}</span> · `:''}${esc(fDate(a.created_at))}</small></div>${o?`<span class="badge ${o[1]}">${o[0]}</span>`:`<span class="badge op">چالاکە</span>`}<i class="lrc">${ic('back',16,2)}</i></summary>${a.outcome?doneCard(a,1):anaCard(a,!!a.locked)}</details>`}
const TFL=tf=>/^bigger picture$/i.test(tf||'')?T3('تایمفرەیمی گەورە','الإطار الكبير','Bigger Picture'):tf;
let ASEG=(()=>{try{return sessionStorage.getItem('byx_aseg')||'now'}catch(e){return 'now'}})(),NF='all';
const wkOf=at=>{const d=new Date(Date.parse(at)+108e5),dw=(d.getUTCDay()+6)%7,m=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-dw);return m};
function azDone(L){const now=wkOf(new Date().toISOString()),G=[];L.forEach(a=>{const k=wkOf(a.outcome_at||a.created_at);let g=G.find(x=>x.k===k);if(!g)G.push(g={k,l:[]});g.l.push(a)});
 return G.map(g=>{const d=new Date(g.k),lab=g.k===now?'ئەم هەفتەیە':g.k===now-6048e5?'هەفتەی پێشوو':`هەفتەی ${d.getUTCDate()}/${d.getUTCMonth()+1}`,ps=g.l.filter(a=>PIPS(a)).reduce((t,a)=>t+SPIPS(a),0);
  return `<div class="ntl az-wk"><b>${lab}</b>${ps?`<a class="az-wp ${ps<0?'d':'u'}"><span class="ltr">${ps>0?'+':'−'}${Math.abs(ps).toLocaleString('en-US')}</span> پیپ</a>`:''}</div><div class="ng">${g.l.map(doneRow).join('')}</div>`}).join('')}
/* the real icon for a note: our logo for our notices, the market's own icon (gold, silver, bitcoin, flag) when the title names one */
function noteIc(n){if(/^byrex-/.test(n.id||''))return ic('cal',19,1.8);const t=String(n.title||'');
 const m=/^زێڕ/.test(t)?PIC('XAU'):/^زیو/.test(t)?PIC('XAG'):/^بیتکۆین/.test(t)?PIC('BTC'):/^یۆرۆ/.test(t)?(/فرانک/.test(t)?PIC('EUR','CHF'):PIC('EUR')):/^(نازداک|دۆلار|CPI|FOMC|PPI|فیدراڵ|دوای هەڵاوسان|هەفتەی داهاتوو|هەفتەیەکی گەرم)/.test(t)?PIC('USD'):'';
 return m||ic(n.kind==='tip'?'cap':'news',18,1.8)}
function azNote(n){const ls=n.kind==='tip',an=/^byrex-/.test(n.id||''),nic=noteIc(n),real=/class="(pic|az-lg)/.test(nic);return `<button type="button" class="az-n${an?' an':''}" data-azn><span class="az-ni ${real?'rl':an?'an':ls?'ls':'mk'}">${nic}</span><span class="az-nb"><span class="az-nh"><b>${esc(nTxt(n,'title'))}</b><small class="ltr">${(o=>`${+o.day}/${+o.month}`)(iq(n.at))}</small></span><span class="az-nt">${esc(nTxt(n,'text'))}</span><span class="az-nm"><em class="m1">زیاتر بخوێنەوە</em><em class="m2">کەمتر</em>${ic('cdown',16,2)}</span></span></button>`}
function vAnalysis(){const all=allAna(),D0=DONE(),open=all.filter(a=>!a.outcome).sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at));
 const oc=c=>open.filter(a=>CATOF(a.sym)===c).length,dc=c=>D0.filter(a=>CATOF(a.sym)===c).length;
 const hits=D0.filter(a=>a.outcome==='hit').length,pips=D0.reduce((t,a)=>t+SPIPS(a),0);
 const ann=D.notes.filter(n=>/^byrex-/.test(n.id||'')&&Date.now()-Date.parse(n.at)<5*864e5).slice(0,1); // only the newest notice, and only while it is fresh
 const mk=D.notes.filter(n=>!/^byrex-/.test(n.id||'')),nm=mk.filter(n=>n.kind!=='tip'),nl=mk.filter(n=>n.kind==='tip');
 const rate=D0.length?Math.round(hits/D0.length*100):0;
 const sum=`<a class="az-l" href="#results"><span class="az-li">${ic('star',18,1.9)}</span><span class="az-lt"><b><span class="ltr">${hits}</span> لە <span class="ltr">${D0.length}</span> شیکاری گەیشتنە ئامانج</b><small>بینینی هەموو ئەنجامەکان</small></span><span class="az-lp"><b class="ltr">${pips?(pips>0?'+':'−')+Math.abs(pips).toLocaleString('en-US'):'—'}</b><small>پیپ</small></span>${NCHEV}</a>`;
 const seg=`<div class="az-seg" role="tablist">${[['now',T3('ئێستا','الآن','Now'),open.length],['done','تەواوبووەکان',D0.length],['notes','تێبینییەکان',mk.length]].map(x=>`<button type="button" role="tab" data-aseg="${x[0]}" aria-selected="${ASEG===x[0]}">${x[1]}${x[2]?`<i class="ltr">${x[2]}</i>`:''}</button>`).join('')}</div>`;
 const cats=f=>`<div class="nseg az-cat" role="group" aria-label="بازاڕ">${CATS.map(c=>{const n=f(c[0]);return `<button type="button" data-ac="${c[0]}" aria-pressed="${AC===c[0]}">${c[1]}${n?`<i class="ltr">${n}</i>`:''}</button>`}).join('')}</div>`;
 let body='';
 if(ASEG==='done'){const L=D0.filter(a=>CATOF(a.sym)===AC);
  body=cats(dc)+(L.length?`<p class="az-h">هەر شیکارییەک بکەرەوە بۆ بینینی چارتەکەی و ئەوەی ڕوویدا.</p>${azDone(L)}`:`<div class="az-e">${ic('chart',22,2)}<b>هێشتا هیچ شیکارییەکی ئەم بەشە تەواو نەبووە</b></div>`)}
 else if(ASEG==='notes'){const L=NF==='mk'?nm:NF==='ls'?nl:mk;
  body=`<div class="nseg az-cat">${[['all','هەمووی',mk.length],['mk','بازاڕ',nm.length],['ls','وانەکان',nl.length]].map(x=>`<button type="button" data-nf="${x[0]}" aria-pressed="${NF===x[0]}">${x[1]}<i class="ltr">${x[2]}</i></button>`).join('')}</div>`+(L.length?`<div class="az-nl">${L.slice(0,30).map(azNote).join('')}</div>`:`<div class="az-e">${ic('info',22,2)}<b>هێشتا تێبینی نییە</b></div>`)}
 else body=(ann.length?`<div class="az-nl">${ann.map(azNote).join('')}</div>`:'')+(open.length?`<div class="az-ht"><b>شیکارییە چالاکەکان</b><small>دابگرە لەسەر هەر یەکێک بۆ بینینی چارت و ئاستەکان</small></div>${open.map(actCard).join('')}`
   :`<div class="az-e"><span class="lt-big">${ic('ana',28,1.7)}</span><b>ئێستا هیچ شیکارییەکی چالاک نییە</b><small>بازاڕ دەخوێنینەوە و کە دەرفەتێکی ڕوون هات، لێرە دایدەنێین و ئاگادارت دەکەینەوە</small></div>`)+sum;
 return `${nTop('شیکاری')}${seg}<div class="az-b">${body}</div>`}
const NCHEV='<svg class="nchev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
/* one active analysis: which market, which way, why in two lines, and one clear button */
const TFK={'4D':'4 ڕۆژی','3D':'3 ڕۆژی','2D':'2 ڕۆژی','1D':'ڕۆژانە','D':'ڕۆژانە','1W':'هەفتانە','W':'هەفتانە','4H':'4 کاتژمێری','H4':'4 کاتژمێری','1H':'1 کاتژمێری','H1':'1 کاتژمێری','H2':'2 کاتژمێری','H3':'3 کاتژمێری','H6':'6 کاتژمێری','H12':'12 کاتژمێری'};
function actCard(a){const b=BIAS[a.bias]||BIAS.range,t=a.trade,F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)}),tx=a.locked?'':nTxt(a,'main')||nTxt(a,'body');
 return `<a class="ak ${b[2]}" href="#oa" data-pid="${esc(a.id)}"><span class="ak-h">${coinH(a.sym)}<span class="ak-n"><b>${NAME[a.sym]||esc(a.sym)}</b><small>${a.tf?esc(TFK[a.tf]||TFL(a.tf))+' · ':''}<span class="ltr">${(o=>`${+o.day}/${+o.month}`)(iq(a.created_at))}</span></small></span></span>
 <span class="ak-d">${ic(b[2],24,2.4)}<span><small>پێشبینیمان</small><b>${b[0]}</b></span>${confChip(a)}</span>
 ${tx?`<span class="ak-t">${esc(tx)}</span>`:''}${t&&!a.locked?`<span class="ak-g"><span><small>ئینتری</small><b class="ltr">${F(t.entry)}</b></span><span class="s"><small>ستۆپ</small><b class="ltr">${F(t.sl)}</b></span><span class="g"><small>ئامانج</small><b class="ltr">${F(t.tp[0])}</b></span></span>`:''}
 <span class="ak-b">${a.locked?ic('lock',16,2.1):''}بینینی شیکارییەکە${NCHEV}</span></a>`}
function openRow(a){const b=BIAS[a.bias]||BIAS.range;return `<a class="nq" href="#oa" data-pid="${esc(a.id)}"><span class="nq-i">${coinH(a.sym)}</span><span class="nq-n"><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr dim">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></span><span class="nq-p"><b class="o-open">چالاکە</b></span>${NCHEV}</a>`}
function doneRow(a){const o=a.outcome,b=BIAS[a.bias]||BIAS.range,pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a.outcome_note||''));
 return `<a class="nq az-r" href="#pa" data-pid="${esc(a.id)}"><span class="nq-i">${coinH(a.sym)}</span><span class="nq-n"><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr dim">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></span><span class="nq-p">${pm&&o!=='partial'?`<b class="ltr ${o==='miss'?'d':'u'}">${o==='miss'?'−':'+'}${N0(Math.abs(pm))}</b><small class="dim">پیپ</small>`:''}<em class="az-c ${o}">${o==='hit'?'گەیشتە ئامانج':o==='miss'?'سەرنەکەوتوو':'بەشێکی گەیشت'}</em></span>${NCHEV}</a>`}
function noteRow(n){return `<div class="nq nqn"><span class="nq-i nk-${esc(n.kind||'tip')}">${ic(n.kind==='plan'?'chart':'info',18,2)}</span><span class="nq-n"><b>${esc(nTxt(n,'title'))}</b><small>${esc(nTxt(n,'text'))}</small></span><span class="nq-d ltr">${(o=>`${+o.day}/${+o.month}`)(iq(n.at))}</span></div>`}
function nTxt(n,k){const L=LANG==='ku'?'':'_'+LANG;return n[k+L]||n[k]||''}
// verified trading statement (Myfxbook): "coming soon" until STATEMENT_URL is set
function stmtCard(){const u=CFG.STATEMENT_URL||'';
 const line=`<svg class="stm-g" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="stmF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4C27A" stop-opacity=".35"/><stop offset="1" stop-color="#E4C27A" stop-opacity="0"/></linearGradient></defs><path d="M0 78 L25 72 L50 74 L75 60 L100 63 L125 50 L150 54 L175 40 L200 44 L225 28 L250 31 L275 16 L300 10 L300 90 L0 90Z" fill="url(#stmF)"/><path class="stm-p" d="M0 78 L25 72 L50 74 L75 60 L100 63 L125 50 L150 54 L175 40 L200 44 L225 28 L250 31 L275 16 L300 10" fill="none" stroke="#E4C27A" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
 const pts=[['check','هەموو مامەڵەکان'],['chart','قازانج و زەرەر'],['shield','پشتڕاستکراو']];
 return `<${u?`a href="${esc(u)}" target="_blank" rel="noopener"`:'div'} class="stm"><div class="stm-top"><span class="stm-b">${ic('shield',14,2.4)}Myfxbook</span><span class="stm-s${u?' on':''}">${u?'ببینە':'بەم زووانە'}</span></div>
 <b class="stm-t">ستەیتمێنتی پشتڕاستکراو</b><p class="stm-d">${u?'هەموو مامەڵەکانمان بە ئاشکرا، پشتڕاستکراو لە لایەن Myfxbook. قازانج و زەرەر، هیچ شتێک نەشاردراوەتەوە.':'بەم زووانە هەموو مامەڵەکانمان بە ئاشکرا دەبینیت، پشتڕاستکراو لە لایەن Myfxbook. قازانج و زەرەر، هیچ شتێک ناشارینەوە.'}</p>
 <div class="stm-c">${line}${u?'':'<span class="stm-l">'+ic('lock',16,2.2)+'</span>'}</div>
 <div class="stm-f">${pts.map(x=>`<span>${ic(x[0],14,2.4)}${x[1]}</span>`).join('')}</div></${u?'a':'div'}>`}
// result card of a finished analysis: what we said, where price went, honestly
function doneMini(a){const r=OUT[a.outcome]||OUT.hit,b=BIAS[a.bias]||BIAS.range,pm=PIPS(a);return `<div class="ztl ${r[1]}"><i class="ztl-d"></i><div class="ztl-c"><div class="ztl-h"><span class="ztl-k a">${ic('ana',12,2.4)}شیکاری</span><small>${esc(fDate(a.created_at))}</small></div><div class="ztl-m">${coinH(a.sym)}<div><b>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</b><small>${a.tf?`<span class="ltr">${esc(TFL(a.tf))}</span> · `:''}<span class="zb ${r[1]}">${r[0]}</span></small></div>${pm&&a.outcome!=='miss'?`<div class="ztl-p"><b class="ltr">+${pm.toLocaleString('en-US')}</b><small>پیپ</small></div>`:''}</div></div></div>`}
function doneCard(a,inner){const o=a.outcome,b=BIAS[a.bias]||BIAS.range,L=a.levels||[],F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)});
 const buy=L.find(x=>!x.inv&&/کڕین|فرۆشتن/.test(x.lk||x.l||'')),stp=L.find(x=>x.inv),pp=(a.path||[]).map(Number),tg=pp.length>1?pp[pp.length-1]:null;
 const pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a._on||''));
 const od=(m=>m?fDate(`${new Date(a.created_at).getUTCFullYear()}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}T12:00:00Z`):'')(/^\s*(\d{1,2})\/(\d{1,2})\s*:/.exec(a._on||''));
 const st={hit:['گەیشتە ئامانج','check','hit'],miss:['هەڵوەشایەوە','x','miss'],partial:['بەشێکی گەیشت','clock','part']}[o]||['تەواو بوو','check','part'];
 const tiles=[buy&&[a.bias==='down'?'ناوچەی فرۆشتن':'ناوچەی کڕین',F(buy.p)],tg!=null&&['ئامانج',F(tg)],stp&&['هەڵوەشانەوە',F(stp.p)],!buy&&a.price&&['نرخی کاتی شیکاری',F(a.price)]].filter(Boolean).slice(0,3);
 return `<div class="dc ${st[2]}${inner?' in':''}"><div class="dc-h"><span class="dc-s">${ic(st[1],22,2.8)}</span><div class="dc-t"><b>${st[0]}</b><small>${NAME[a.sym]||esc(a.sym)}${a.tf?` · <span class="ltr">${esc(TFL(a.tf))}</span>`:''} · ${b[0]}</small></div>${pm&&o!=='miss'?`<div class="dc-p"><b class="ltr">+${Number(pm).toLocaleString('en-US')}</b><small>پیپ</small></div>`:''}</div>
 <div class="dc-r"><span class="dc-a">${esc(fDate(a.created_at))}<small>دانرا</small></span><i class="dc-l"><em></em></i><span class="dc-a">${od?`${esc(od)}`:esc(fDate(a.outcome_at||a.updated_at||a.created_at))}<small>${st[0]}</small></span></div>
 ${tiles.length?`<div class="axtiles">${tiles.map(x=>`<div><small>${x[0]}</small><b class="ltr">${x[1]}</b></div>`).join('')}</div>`:''}
 ${a.outcome_note?`<p class="dc-n">${esc(a.outcome_note.replace(/^\s*\d{1,2}\/\d{1,2}\s*:\s*/,''))}</p>`:''}
 ${inner?'':`${o==='hit'||o==='partial'?`<button type="button" class="dc-sh" data-rshare="${esc(a.id)}">${ic('share',17,2.2)}ستۆری بۆ ئینستاگرام و تیکتۆک</button>`:''}${!a.locked&&KSYM[a.sym]?`<div class="axc tv dc-c" data-aid="${esc(a.id||'')}">${tvChart(a,null)}</div>`:''}`}</div>`}
let CALC='gold';
function calcHTML(){return `<div class="sec" id="calc"><b>حاسیبە</b></div><div class="seg2" role="group" aria-label="حاسیبە"><button data-calc="gold" aria-pressed="${CALC==='gold'}">نرخی زێڕ</button><button data-calc="lot" aria-pressed="${CALC==='lot'}">قەبارەی Lot</button></div>
 <div class="panel calc">${CALC==='gold'?`<div class="crow"><label>کێش<input class="in ltr" id="cW" inputmode="decimal" value="1"></label><label>یەکە<select class="in" id="cU"><option value="5">مسقاڵ</option><option value="1">گرام</option></select></label><label>عەیار<select class="in" id="cK"><option>21</option><option>24</option><option>22</option><option>18</option></select></label></div><div class="cout" id="cO"></div><small class="cnote">یەک مسقاڵ 5 گرامە. نرخی دووکان جیاوازە و کرێی دروستکردنی تێدا نییە.</small>`
 :`<div class="crow"><label>پارەی هەژمار ($)<input class="in ltr" id="lB" inputmode="decimal" value="1000"></label><label>مەترسی (%)<input class="in ltr" id="lR" inputmode="decimal" value="1"></label><label>ستۆپ (پیپ)<input class="in ltr" id="lS" inputmode="decimal" value="80"></label></div><div class="cout" id="lO"></div><small class="cnote">بۆ زێڕ: 1 Lot بە 100 ئۆنس، هەر پیپێک ($0.10) بە 10 دۆلار. لای هەندێک بڕۆکەر جیاوازە، پێش مامەڵە بیپشکنە.</small>`}</div>`}
function runCalc(){const N=(v,d=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d}),f=id=>parseFloat(($(id)||{}).value||'');
 const o=$('cO');if(o){const w=f('cW'),u=+$('cU').value,k=+$('cK').value,g=w*u,G=QD&&QD.gold_iq,live=QL&&Date.now()-QLT<9e4,X=(live&&QL.q.find(x=>x.sym==='XAUUSD'))||(QD&&(QD.q||[]).find(x=>x.sym==='XAUUSD'));
  if(!(g>0)){o.innerHTML='<span class="mut">کێشەکە بنووسە</span>';return}
  const loc=G&&G.k21?g/5*G.k21/21*k:null,usd=X&&X.p?g/31.1035*X.p*k/24:null;
  o.innerHTML=`${loc?`<div><small>بە نرخی بازاڕی ناوخۆ (فرۆشتن)</small><b class="ltr">${N(Math.round(loc/250)*250)} <span>دینار</span></b></div>`:''}${usd?`<div><small>بە نرخی جیهانی</small><b class="ltr">$${N(usd,2)}</b></div>`:''}<div><small>کێشی گرام</small><b class="ltr">${N(g,2)} g</b></div>`}
 const l=$('lO');if(l){const B=f('lB'),R=f('lR'),S=f('lS');if(!(B>0&&R>0&&S>0)){l.innerHTML='<span class="mut">ژمارەکان بنووسە</span>';return}
  const risk=B*R/100,lot=Math.floor(risk/(S*10)*100)/100;
  l.innerHTML=lot>=0.01?`<div><small>قەبارەی Lot</small><b class="ltr">${lot.toFixed(2)}</b></div><div><small>ئەگەر ستۆپ بکەیت</small><b class="ltr">-$${N(lot*S*10,2)}</b></div>`:`<div><small>قەبارەی Lot</small><b class="ltr dn">0.00</b></div><div style="grid-column:span 2"><small>بە ئەم پارە و ستۆپە، تەنانەت 0.01 Lot ـیش لە ${N(R,1)}% زیاتر دەخاتە مەترسییەوە. ستۆپ بچووکتر بکە یان پارەی هەژمار زیاد بکە.</small></div>`}}
function vNews(){const now=Date.now(),tk=dayKey(new Date().toISOString()),all=D.news.filter(n=>Date.parse(n.at)>now-10*864e5).slice().sort((x,y)=>Date.parse(x.at)-Date.parse(y.at));
 const G=[];all.forEach(n=>{const k=dayKey(n.at);let g=G.find(x=>x.k===k);if(!g)G.push(g={k,at:n.at,l:[]});g.l.push(n)});
 let ci=G.findIndex(g=>g.k>=tk);if(ci<0)ci=G.length-1;const from=Math.max(0,Math.min(ci-2,G.length-6)),strip=G.slice(from,from+6);
 const dn=at=>{const p=String(fDate(at)).trim().split(/\s+/);return [p[0]||'',String(+iq(at).day)]};
 const dy=strip.length?`<div class="lx-dy">${strip.map(g=>{const d=dn(g.at);return `<button type="button" data-nday="${g.k}"${g.k===G[ci].k?' class="on"':''}><small>${esc(d[0])}</small><b class="ltr">${d[1]}</b></button>`}).join('')}</div>`:'';
 const np=D.news.filter(n=>n.pred&&Date.parse(n.at)>now).length;
 const promo=PRO()?'':`<a class="lx-pp" href="#pro"><span>${ic('lock',16,2.2)}</span><div><b>پێش هەر هەواڵێکی گەورە، پێت دەڵێین زێڕ بەرز دەبێتەوە یان دادەبەزێت</b><small>${np?`ئەم هەفتەیە <b class="ltr">${np}</b> پێشبینی ئامادەیە`:'تایبەتە بە ئەندامانی پڕۆ'}</small></div></a>`;
 const card=g=>`<section class="nw-d${g.k<tk?' past':''}" id="nd-${g.k}"><div class="nw-dh"><b>${g.k===tk?'ئەمڕۆ':esc(fDate(g.at))}</b><small><span class="ltr">${g.l.length}</span> هەواڵ</small></div><div class="nw-l">${g.l.map(newsRow).join('')}</div></section>`;
 const fut=G.filter(g=>g.k>=tk),old=G.filter(g=>g.k<tk).reverse();
 const out=(fut.length?`<div class="ntl"><b>داهاتوو</b></div>${fut.map(card).join('')}`:'')+(old.length?`<div class="ntl"><b>دەرچووەکان</b></div>${old.map(card).join('')}`:'');
 return `${nTop('هەواڵ')}<div class="nsw"><a href="#news" aria-current="page">ئابووری</a><a href="#world">جیهان</a></div>${(nb=>nb?`<div class="nw-hero${(nb.imp||0)>=3?' big':''}"><div class="nw-hk"><span class="lt-ic${MIF[nb.cur||'USD']?' rl':''}">${MIF[nb.cur||'USD']?PIC(nb.cur||'USD'):ic('clock',22,1.8)}</span><div><small>${(nb.imp||0)>=3?'هەواڵی گەورەی داهاتوو':'هەواڵی داهاتوو'}</small><b>${nmK(nb.name)}</b><span class="ltr">${esc(fDate(nb.at))} · ${esc(fTime(nb.at))}</span></div></div><div class="gx-cd" id="hnc" data-at="${esc(nb.at)}">${cdHTML(nb.at)}</div></div>`:`<div class="nw-hero"><div class="nw-hk"><span class="lt-ic">${ic('news',22,1.8)}</span><div><small>ڕۆژژمێری ئابووری</small><b>هەواڵە گرنگەکانی ئەم هەفتەیە</b></div></div></div>`)(nextBig()||all.find(n=>Date.parse(n.at)>now))}${dy}${promo}${out||'<div class="panel empty" style="margin-top:12px">خشتەی ئەم هەفتەیە بەم زووانە دادەنرێت</div>'}<p class="fine">کاتەکان بە کاتی عێراقن</p>`}
function ring(p,c,lab,sub){const r=42,C=2*Math.PI*r,v=p==null?0:p;
 return `<div class="rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="9"/><circle class="rga" cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C*v/100} ${C}" transform="rotate(-90 50 50)" style="--c:${C}"/></svg>
 <div class="rgv"><b class="ltr">${p==null?'—':p+'%'}</b></div><div class="rgl"><b>${lab}</b><small>${sub}</small></div></div>`}
const SPIPS=a=>{const p=PIPS(a)||0;return a.outcome==='miss'?-Math.abs(p):Math.abs(p)};
const PIPS=a=>a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a._on||a.outcome_note||''));
function vPast(){const L=DONE(),cats=CATS.filter(c=>L.some(a=>CATOF(a.sym)===c[0]));
 return `${nTop('پێشووەکان',1)}<p class="gx-tx" style="margin-top:6px">هەموو شیکارییە تەواوبووەکانمان، سەرکەوتوو و سەرنەکەوتوو. هەر یەکێکیان بکەرەوە بۆ بینینی چارت و ئاستەکان.</p>
 ${L.length?cats.map(c=>`<div class="ntl"><b>${c[1]}</b><a><span class="ltr">${L.filter(a=>CATOF(a.sym)===c[0]).length}</span></a></div><div class="ng">${L.filter(a=>CATOF(a.sym)===c[0]).map(doneRow).join('')}</div>`).join(''):'<div class="panel empty">هێشتا هیچ شیکارییەک تەواو نەبووە</div>'}`}
function vOa(){const a=allAna().find(x=>x.id===PID&&!x.outcome);if(!a)return vAnalysis();
 return `${nTop(NAME[a.sym]||esc(a.sym),1)}${anaCard(a,!!a.locked)}`}
function vPa(){const a=DONE().find(x=>x.id===PID)||DONE()[0];if(!a)return vPast();
 return `${nTop(NAME[a.sym]||esc(a.sym),1)}${doneCard(a)}${(a.body||a.main)?`<p class="gx-tx">${esc(nTxt(a,'body')||nTxt(a,'main'))}</p>`:''}`}
function vResults(){const na=DONE().sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at)),nn=D.news.filter(x=>x.result&&x.pred).slice().reverse();
 const all=[...na.map(a=>a.outcome),...nn.map(n=>n.result)],T=all.length,cnt=k=>all.filter(x=>x===k).length,ah=na.filter(x=>x.outcome==='hit').length,nh=nn.filter(x=>x.result==='hit').length,P=cnt('partial'),M=cnt('miss'),pct=T?Math.round((ah+nh)/T*100):null;
 const segs=[[ah,'#F3D58E'],[nh,'#E4C27A'],[P,'#4FB3E8'],[M,'#FF5C61']].filter(x=>x[0]),C=2*Math.PI*80,gap=segs.length>1?14:0;let off=0;
 const arcs=segs.map(([v,c])=>{const L=C*v/T;const el=`<circle cx="100" cy="100" r="80" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${Math.max(.01,L-gap-22).toFixed(1)} ${C}" stroke-dashoffset="${(-off-11-gap/2).toFixed(1)}"/>`;off+=L;return el}).join('');
 const pips=na.reduce((t,a)=>t+SPIPS(a),0);
 const tl=[...na.map(a=>({t:Date.parse(a.outcome_at||a.created_at),a})),...nn.map(n=>({t:Date.parse(n.at),n}))].sort((x,y)=>y.t-x.t);
 const item=x=>{if(x.a){const a=x.a,r=OUT[a.outcome],b=BIAS[a.bias]||BIAS.range,pm=PIPS(a);return `<a class="gx-r" href="#pa" data-pid="${esc(a.id)}">${coinH(a.sym)}<div class="n"><b>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</b><small>${esc(fDate(a.created_at))}</small></div><div class="p ${r[1]}">${pm?`<b class="ltr">${a.outcome==='miss'?'−':'+'}${Math.abs(pm).toLocaleString('en-US')}</b>`:`<span>${r[0]}</span>`}</div></a>`}
  const n=x.n,r=OUT[n.result];return `<div class="gx-r"><span class="gx-rg${MIF[n.cur||'USD']?' rl':''}">${MIF[n.cur||'USD']?PIC(n.cur||'USD'):ic('news',17,1.8)}</span><div class="n"><b>${nmK(n.name)}</b><small>${esc(fDate(n.at))}</small></div><div class="p ${r[1]}">${n.result==='hit'?ic('check',20,2.6):ic('x',20,2.6)}</div></div>`};
 return `${nTop('ئەنجامەکان',1)}<div class="gx-rh rg2">${gauge(pct==null?0:pct/100,`<b class="ltr"${pct==null?'':` data-cnt="${pct}" data-suf="%"`}>${pct==null?'—':pct+'%'}</b><small>ڕاستیی پێشبینییەکان</small>`,'r')}<p>هەموو ئەنجامەکانمان بە ئاشکرا، سەرکەوتوو و سەرنەکەوتوو.</p></div>
 <div class="gx-st"><div class="ok"><b class="ltr">${ah+nh}</b><small>سەرکەوتوو</small></div><div class="no"><b class="ltr">${M}</b><small>سەرنەکەوتوو</small></div><div><b class="ltr gx-gt">${pips?(pips>0?'+':'−')+Math.abs(pips).toLocaleString('en-US'):'—'}</b><small>کۆی پیپ</small></div></div>
 <div class="ntl"><b>تۆمار</b><a><span class="ltr">${T}</span> <span>ئەنجام</span></a></div>${tl.length?tl.map(item).join(''):'<div class="panel empty">دوای دەرچوونی هەواڵەکان و تەواوبوونی شیکارییەکان، ئەنجامەکان لێرە دەردەکەون</div>'}
 <div style="margin-top:22px">${stmtCard()}</div>
 <p class="fine">ئەم ئەپە بۆ خوێندنەوە و فێربوونە. ئامۆژگاری کڕین و فرۆشتن نیە.</p>${legalLinks()}`}
function agree(ok){const o=document.createElement('div');o.className='agr';o.innerHTML=`<div class="agr-s" role="dialog" aria-modal="true" aria-labelledby="agrT"><b id="agrT" class="agr-t">پێش بەشداربوون لە پڕۆ</b><p class="agr-p">تکایە ئەم خاڵانە بخوێنەرەوە:</p><ul class="agr-l"><li>شیکاری و پێشبینییەکانمان بۆچوونی ئێمەن و هەمیشە ڕاست دەرناچن.</li><li>ترەید مەترسی لەدەستدانی پارەی تێدایە. هەر بڕیارێک و هەر زەرەرێک لە ئەستۆی خۆتە.</li><li>ئێمە ئامۆژگاری دارایی نادەین و بەرپرسیار نین لە هیچ زەرەرێک.</li><li>پارەی بەشداربوون ناگەڕێتەوە.</li></ul><label class="agr-c"><input type="checkbox" id="agrC"><span>هەمووم خوێندەوە و ڕازیم بە <a href="#terms">مەرج و ڕێنماییەکان</a></span></label><div class="msg dn" id="agrE" hidden style="margin-bottom:8px">ئینتەرنێت نییە یان کێشەیەک هەیە، دووبارە هەوڵ بدەرەوە</div><button type="button" class="btn pri" id="agrY" disabled>ڕازیم، بەردەوام بە</button><button type="button" class="btn gh" id="agrN" style="margin-top:8px">پاشگەزبوونەوە</button></div>`;
 document.body.appendChild(o);const c=o.querySelector('#agrC'),y=o.querySelector('#agrY'),x=()=>o.remove();
 c.onchange=()=>{y.disabled=!c.checked};o.querySelector('#agrN').onclick=x;o.onclick=e=>{if(e.target===o)x()};o.querySelector('a').onclick=x;
 y.onclick=async()=>{y.disabled=true;y.textContent='کەمێک چاوەڕێ بکە...';const j=await api('agree',{dev:devId()});if(!j.ok){y.disabled=false;y.textContent='ڕازیم، بەردەوام بە';const m=o.querySelector('#agrE');m.hidden=false;return}ls.set('byx_agree',j.id);x();ok(j.id)}}
const NPK=[['quote','وتەی ڕۆژانە','هەموو ڕۆژێک 9ی بەیانی'],['risk','ڕێکخستنی ڕیسک','هەموو ڕۆژێک 8ی بەیانی'],['analysis','شیکاری تازە','کاتێک شیکارییەکی تازەی زێڕ یان بازاڕێکی تر دادەنرێت'],['news','پێش هەواڵە گەورەکان','نیو کاتژمێر پێش NFP، CPI و FOMC'],['review','ئەنجامەکان','ئەنجامی شیکاری و پێشبینییەکان و کورتەی هەفتە'],['trade','ستۆپ و ئامانجەکان','کاتێک مامەڵەیەک دەکرێتەوە، دەگاتە ئامانج یان ستۆپ دەگرێت']];
const npOff=()=>{try{return JSON.parse(ls.get('byx_npoff')||'[]')}catch(e){return []}};
async function npSave(off){ls.set('byx_npoff',JSON.stringify(off));try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await fetch('/api/push/prefs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub,off})})}catch(e){}}
// owner only: the short list of people who may open the app while it is closed
const BETE={login:'سەرەتا بچۆ ژوورەوە.',not_owner:'تەنها خاوەنی ئەپەکە دەتوانێت ئەمە بکات.',full:'لیستەکە پڕە.',server:'سێرڤەر وەڵام نادات.',net:'ئینتەرنێت نییە.'};
const invUrl=c=>location.origin+'/#i='+c;
function betPaint(j){const el=$('betL');if(!el)return;const L=j.list||[];if(j.code){BET.code=j.code;const u=$('betU');if(u)u.textContent=invUrl(j.code).replace(/^https?:\/\//,'')}
 el.innerHTML=L.length?L.map(x=>`<div class="bet-r"><div style="flex:1"><b>${esc(x.n||'بێ ناو')}</b><small class="ltr">${esc(x.p)}</small></div><span class="st ${x.on?'on':'off'}">${x.on?'چووەتە ژوورەوە':'چاوەڕێ'}</span><button type="button" data-bdel="${esc(x.p)}" aria-label="لابردن">${ic('x',13,2.4)}</button></div>`).join(''):'<div class="bet-e">هێشتا کەس بە لینکەکە نەهاتووە</div>';
 const s=$('betS');if(s)s.disabled=L.length>=(j.max||5)}
const BET={code:''};
async function betLoad(b){const j=await api('acct/invite',{sess:ls.get('byx_sess'),dev:devId(),...(b||{})});if(j.ok)betPaint(j);else toast(BETE[j.err]||'نەکرا.');return j}
function betBind(){if(!$('betL')||!(ACC()||{}).owner)return;betLoad();
 $('betS').onclick=async()=>{if(!BET.code)return;const url=invUrl(BET.code),text='بانگهێشتت دەکەین بۆ ئەپی BYREX. ئەم لینکە بکەرەوە و بە تێلێگرام بچۆ ژوورەوە:';
  try{if(navigator.share){await navigator.share({title:'BYREX',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+'\n'+url);toast('لینکەکە کۆپی کرا')}catch(e){toast(url)}};
 $('betR').onclick=e=>{const b=e.currentTarget;if(!b.classList.contains('sure')){b.classList.add('sure');b.dataset.t=b.textContent;b.textContent='دڵنیایت؟ دووبارە دابگرە';setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.textContent=b.dataset.t}},3000);return}b.classList.remove('sure');b.textContent=b.dataset.t;betLoad({renew:1}).then(j=>{if(j.ok)toast('لینکی نوێ دروست کرا')})};
 $('betL').onclick=e=>{const b=e.target.closest('[data-bdel]');if(!b)return;if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='لایبە؟';setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.innerHTML=ic('x',13,2.4)}},3000);return}betLoad({del:b.dataset.bdel})}}
// an invite link (#i=code): remember it, and use it as soon as the person is signed in
(()=>{const m=location.hash.match(/^#i=([a-f0-9]{10})$/);if(m){ls.set('byx_inv',m[1]);history.replaceState(null,'','#home')}})();
async function invJoin(){const c=ls.get('byx_inv'),a=ACC()||{};if(!c||!ls.get('byx_sess')||a.owner||a.beta)return;
 const j=await api('acct/join',{sess:ls.get('byx_sess'),dev:devId(),code:c});
 if(j.ok){ls.set('byx_user',JSON.stringify(j.user));ls.del('byx_inv');render();toast('بەخێربێیت بۆ BYREX')}
 else if(j.err==='code'||j.err==='full'){ls.del('byx_inv');toast(j.err==='full'?'ببورە، جێگا نەماوە.':'ئەم لینکە ئیتر کار ناکات.');render()}}
const LOCKED_APP=true; // the app is closed to the public: hide the referral card for now
function vSettings(){const st=pushState(),off=npOff(),n=proLeft(),u=+ls.get('byx_until')||0;
 const pro=PRO()?`<div class="panel stg"><div class="stg-r"><span class="stg-i g">${ic('star',18,2)}</span><div style="flex:1"><b>پڕۆ چالاکە</b><small>${n==null?'پڕۆی هەمیشەیی':n>0?`<span class="ltr">${n}</span> ڕۆژی ماوە · تا <span class="ltr">${+iq(new Date(u).toISOString()).day}/${+iq(new Date(u).toISOString()).month}</span>`:'ئەمڕۆ تەواو دەبێت'}</small></div></div>${n!=null?`<a class="btn pri" href="${RENEW}" target="_blank" rel="noopener" style="margin-top:12px">${ic('tg',18,1.8)}تازەکردنەوەی پڕۆ</a>`:''}</div>`
  :`<a class="panel stg" href="#pro" style="display:block"><div class="stg-r"><span class="stg-i">${ic('lock',18,2)}</span><div style="flex:1"><b>پڕۆت نییە</b><small>ئاستەکان، ئامانج و پێشبینی زێڕ پێش هەواڵە گەورەکان</small></div></div></a>`;
 const kinds=st==='on'?`<div class="panel stg" style="padding:4px 14px">${NPK.map(k=>`<label class="stg-t"><div style="flex:1"><b>${k[1]}</b><small>${k[2].replace(/(NFP|CPI|FOMC)/g,'<span class="ltr">$1</span>')}</small></div><input type="checkbox" class="sw" data-np="${k[0]}" ${off.includes(k[0])?'':'checked'}></label>`).join('')}</div>`:'';
 const inst=!standalone()?`<button class="panel stg" id="stInst" style="display:block;width:100%;text-align:right"><div class="stg-r"><span class="stg-i">${ic('home',18,2)}</span><div style="flex:1"><b>ئەپەکە بخە سەر شاشەکەت</b><small>وەک ئەپێکی ڕاستەقینە دەکرێتەوە و ئاگادارییەکان کار دەکەن</small></div></div></button>`:'';
 return `${nTop('ڕێکخستن')}
 <div class="h2"><b>ئاگادارییەکان</b></div>${pushCard()}${kinds}
 <div class="h2"><b>پڕۆکەم</b></div>${pro}
 ${inst?`<div class="h2"><b>ئەپەکە</b></div>${inst}`:''}
 ${!LOCKED_APP?`<div class="h2"><b>هاوڕێکەت بهێنە</b></div><div class="panel stg inv"><div class="stg-r"><span class="stg-i g">${ic('star',18,2)}</span><div style="flex:1"><b>مانگێک پڕۆ بە خۆڕایی</b><small>هەر هاوڕێیەک بە لینکەکەی تۆ بێت و پڕۆ بکڕێت، مانگێک پڕۆ بە خۆڕایی بۆ تۆ</small></div></div>
 <div class="inv-s"><div><b class="ltr" id="invF">-</b><small>هاوڕێ هاتوون</small></div><div><b class="ltr" id="invM">-</b><small>مانگی خۆڕایی</small></div></div>
 <button class="btn pri" id="stShare" style="margin-top:12px">${ic('share',18,2)}لینکەکەت بنێرە</button><small class="mut" id="invN" style="display:block;text-align:center;margin-top:8px;font-size:12px">مانگە خۆڕاییەکە خۆکارانە دەخرێتە سەر پڕۆکەت</small></div>`:''}
 ${(ACC()||{}).owner?`<div class="h2"><b>کەسانی ڕێگەپێدراو</b></div><div class="panel stg bet"><div class="stg-r"><span class="stg-i g">${ic('lock',18,2)}</span><div style="flex:1"><b>کێ ئەپەکە دەبینێت</b><small>ئەپەکە داخراوە. تەنها تۆ و ئەوانەی لینکەکەیان بۆ دەنێریت دەتوانن بیکەنەوە</small></div></div>
 <div class="bet-k"><b class="ltr" id="betU">...</b><button type="button" class="btn pri" id="betS">${ic('share',18,2)}ناردنی لینک</button></div>
 <small class="mut" style="display:block;margin-top:8px;font-size:12px">ئەم لینکە بنێرە بۆ ئەو کەسە. کە کردییەوە و بە تێلێگرام چووە ژوورەوە، ئەپەکەی بۆ دەکرێتەوە.</small>
 <div class="bet-l" id="betL"></div><button type="button" class="bet-nw" id="betR">لینکێکی نوێ دروست بکە (لینکە کۆنەکە ئیتر کار ناکات)</button></div>`:''}
 <div style="margin-top:22px">${supportCard()}</div>${legalLinks()}<p class="fine" data-ver>وەشانی <span class="ltr">${APPV}</span> · ئەپەکە خۆی نوێ دەبێتەوە</p>`}
function vPro(){const BL=CFG.BROKER_LINK||'',MD=CFG.MIN_DEPOSIT||'',MP=CFG.MONTHLY_PRICE||'',SP=CFG.SALE_PRICE||'',SALE=SP&&Date.now()<Date.parse((CFG.SALE_UNTIL||'2000-01-01')+'T00:00:00+03:00');
 return `<div class="hd"><h1><span class="ltr">BYREX</span> <span class="g">پڕۆ</span></h1><a class="ib" href="#profile" aria-label="داخستن">${ic('x',18,2)}</a></div>
 <div class="phero prhero gx-ph"><span class="tg">ئاستەکان، ئامانج و پێشبینی بازاڕ</span>${MP?`<div class="pct">${SALE?`<s class="ltr">${esc(MP)}</s>`:''}<b class="ltr">${esc(SALE?SP:MP)}</b><small>مانگانە</small>${SALE?`<em class="p30">${T3('بۆ 30 کەسی یەکەم','لأول 30 شخصاً','For the first 30 people')}</em>`:''}</div>`:''}<span class="lt-big pr-i">${ic('star',30,1.7)}</span></div>
 <p class="sub" style="margin-top:14px">ئاستەکان، ئامانج، پێشبینی ئاڕاستەی زێڕ، و کۆرسی تایبەت</p>
 ${trialCard()}
 <div class="prc"><div class="prc-h"><span></span><b>بێ پڕۆ</b><b class="g">پڕۆ</b></div>${[['نرخەکان و چارتی زیندوو',1],['هەواڵی جیهان و خشتەی هەفتە',1],['مەیلی بازاڕ',1],['شیکارییە کۆنەکان و ئەنجامەکان',1]].map(r=>`<div class="prc-r"><span>${r[0]}</span><i class="y">${ic('check',15,2.6)}</i><i class="y g">${ic('check',15,2.6)}</i></div>`).join('')}
 <div class="prx-h"><span>${ic('star',13,2.2)}تەنها بۆ پڕۆ</span></div>${[['ana','ئاستەکان و ئامانجی شیکاری','ئاست و ئامانجەکان بە ژمارە'],['news','پێشبینی ئاڕاستەی زێڕ','پێش NFP، CPI و FOMC'],['star','کۆرسی تایبەت','بەم زووانە','course']].map((r,k)=>`<div class="prc-r prx"${r[3]?' data-course role="button" tabindex="0"':''} style="animation-delay:${k*.12}s"><span><em>${ic(r[0],16,2)}</em><span><b>${r[1]}</b><small>${r[3]?`<span class="soon">${r[2]}</span>`:r[2].replace(/(NFP|CPI|FOMC)/g,'<span class="ltr">$1</span>')}</small></span></span><i class="n">${ic('x',14,2.4)}</i><i class="y g">${ic('check',15,2.6)}</i></div>`).join('')}</div>
  ${PRO()?`<div class="panel" style="padding:16px;margin-top:12px;text-align:center"><b class="up">پڕۆ چالاکە</b>${(()=>{const n=proLeft(),u=+ls.get('byx_until')||0;if(n==null)return '';const d=iq(new Date(u).toISOString());return `<div class="mut" style="margin-top:6px;font-size:14px">${n>0?`<span class="ltr">${n}</span> ڕۆژی ماوە · تا <span class="ltr">${+d.day}/${+d.month}</span>`:'ئەمڕۆ تەواو دەبێت'}</div>${n<=7?`<a class="btn pri" href="${RENEW}" target="_blank" rel="noopener" style="margin-top:12px">${ic('tg',18,1.8)}تازەکردنەوەی پڕۆ</a>`:''}`})()}</div>`:`
 ${BL?`<div class="seg" style="margin-top:16px" role="group" aria-label="ڕێگای کردنەوە"><button type="button" id="pA" aria-pressed="true">هەژماری بڕۆکەر</button><button type="button" id="pB" aria-pressed="false">مانگانە</button></div>
 <div id="wA"><div class="panel form" style="margin-top:10px">
  <div class="stp2"><span class="n">1</span><div><b>هەژمار بکەرەوە</b><small>پڕۆ بە خۆڕایی${MD?`، بەس کەمترین پارەی هەژمارەکە <span class="ltr">${esc(MD)}</span> بێت`:''}</small></div></div>
  <a class="btn pri" id="brokerBtn" href="${BL?esc(BL):'#'}" target="_blank" rel="noopener">هەژمار بکەرەوە</a>
  <div class="stp2"><span class="n">2</span><div><b>ژمارەی هەژمارەکەت بنێرە</b><small>دوای پشکنین کۆدی پڕۆی هەمیشەییت بۆ دێت</small></div></div>
  <input class="in" id="accNo" inputmode="numeric" placeholder="ژمارەی هەژمار" aria-label="ژمارەی هەژمار">
  <button type="button" class="btn gh" id="accSend">${ic('tg',18,1.8)}ناردن بۆ پشکنین</button></div></div>`:''}
 <div id="wB"${BL?' hidden':''}><div class="panel form" style="margin-top:${BL?10:16}px">
  ${MP?`<div style="text-align:center"><small class="mut" style="display:block">مانگانە</small><div class="prp">${SALE?`<s>${esc(MP)}</s>`:''}<b>${esc(SALE?SP:MP)}</b></div>${SALE?`<span class="p30 b">${T3('بۆ 30 کەسی یەکەم','لأول 30 شخصاً','For the first 30 people')}</span>`:''}<small class="mut" style="font-size:12px;display:block">پارەی بەشداربوون ناگەڕێتەوە</small></div>`:''}
  <div class="stp2"><span class="n">1</span><div><b>ڕێگای پارەدان هەڵبژێرە</b><small>ژمارەی پارەدانت بە تایبەتی لە تێلێگرام بۆ دێت</small></div></div>
  <div class="fg3" style="grid-template-columns:1fr 1fr">${['FIB','Qi Card'].map(m=>`<button type="button" class="btn gh ltr" data-pay="${m}" style="font-size:13px">${m}</button>`).join('')}</div>
  <div class="stp2"><span class="n">2</span><div><b>وێنەی پارەدانەکە لێرە بنێرە</b><small>دوای پشکنین پڕۆکەت خۆکارانە چالاک دەبێت، کۆدت ناوێت</small></div></div>
  <button type="button" class="btn pri" id="psend" style="margin-top:10px">${ic('share',18,2)}ناردنی وێنەی پارەدان</button><input type="file" id="pfile" accept="image/*" hidden>
  <div class="prs" id="prs"></div></div></div>
 <div class="msg" id="pmsg" role="status" style="margin-top:8px"></div>
 <div class="h2"><b>کۆدەکە لێرە دابنێ</b></div><form id="codeForm" style="display:flex;gap:8px"><input class="in" id="code" placeholder="BYX-PRO-XXXXX" autocomplete="off" aria-label="کۆدی پڕۆ" style="text-transform:uppercase"><button class="btn pri" style="width:96px;flex:none">کردنەوە</button></form><div class="msg" id="msg" role="status" style="margin-top:6px"></div>`}
 <div style="margin-top:22px">${supportCard()}</div><p class="fine">${BL?'هاوبەشی ئەو بڕۆکەرەین. ':''}ترەید مەترسی لەدەستدانی پارەی تێدایە.</p>${legalLinks()}`}

/* ---------- terms and privacy ---------- */
const legalLinks=()=>`<div class="lgl"><a href="#about">دەربارەی ئێمە</a><span>·</span><a href="#terms">مەرجەکانی بەکارهێنان</a><span>·</span><a href="#privacy">تایبەتمەندی</a></div>`;
const COURSES=[{"id": "intro", "ic": "globe", "c": "#D8AE5E", "c2": "#F3D58E", "free": true, "t": "ناساندنی بازاڕ", "d": "پێش هەموو شتێک: ئەم بازاڕە چییە، چۆن کار دەکات و چۆن تیایدا سەرکەوتوو دەبیت", "L": [["", ["فۆرێکس چییە و بۆچی هەیە؟", "کێ لە بازاڕدا مامەڵە دەکات؟", "نرخ بۆچی دەجووڵێت؟", "زێڕ، دراو، ئیندێکس و کریپتۆ", "بڕۆکەر چییە و چۆن یەکێکی متمانەپێکراو هەڵدەبژێریت؟", "لیڤەرێج و مارجن", "کاتەکانی بازاڕ و سێشنەکان", "یەکەم هەنگاو لە MetaTrader و TradingView", "بۆچی زۆربەی تریدەرەکان پارە دەدۆڕێنن؟", "ڕێگای سەرکەوتن لە ترەیدینگدا"]]]}, {"id": "risk", "ic": "shield", "c": "#14A77A", "c2": "#35D07F", "free": false, "t": "ڕیسک مانجمێنت", "d": "چۆن ئەکاونتەکەت بپارێزیت و هەرگیز نەیسووتێنیت", "L": [["", ["بۆچی ڕیسک مانجمێنت گرنگترین شتە؟", "یاسای 1%", "قەبارەی لۆت چۆن هەژمار دەکرێت؟", "ستۆپ لۆس لە کوێ دادەنرێت؟", "ڕێژەی Risk/Reward", "پاراستنی ئەکاونت لە ڕۆژە خراپەکان", "پلانی بەڕێوەبردنی ئەکاونت"]]]}, {"id": "psy", "ic": "quote", "c": "#9B5DE5", "c2": "#C39BFF", "free": false, "t": "سایکۆلۆژی", "d": "کۆنترۆڵی ترس و تەماح، و دیسیپلینی ترەیدەری سەرکەوتوو", "L": [["", ["ترس و تەماح", "FOMO: ترسی لەدەستدانی دەرفەت", "تۆڵەسەندنەوە لە بازاڕ", "دیسیپلین و پلان", "قبووڵکردنی زەرەر", "ژۆرناڵی ترەید", "ڕۆتینی ترەیدەری سەرکەوتوو"]]]}, {"id": "fund", "ic": "bank", "c": "#E8890C", "c2": "#E4C27A", "free": false, "t": "فەندەمێنتاڵ", "d": "هەواڵە گەورەکان، فیدراڵ و دۆلار، و کاریگەرییان لەسەر زێڕ", "L": [["", ["فەندەمێنتاڵ چییە؟", "فیدراڵ و ڕێژەی سوود", "هەڵاوسان (CPI)", "هەلی کار (NFP)", "کۆبوونەوەی فیدراڵ (FOMC)", "دۆلار و زێڕ", "ساڵنامەی ئابووری چۆن دەخوێنرێتەوە؟", "هەواڵی جیهان و زێڕ"]]]}, {"id": "ict", "ic": "chart", "c": "#2E6BD8", "c2": "#7CB2FF", "free": false, "t": "تەکنیکاڵ (ICT)", "d": "شێوازی ICT لە سەرەتاوە تا ئەدڤانس، هەمان شێوازی شیکارییەکانمان", "L": [["سەرەتا", ["ستراکچەری بازاڕ", "Liquidity: پارەکان لە کوێن؟", "Premium و Discount", "Order Block", "Fair Value Gap (FVG)"]], ["ناوەند", ["BOS و CHoCH", "سێشنەکان و Killzone", "PD Arrays", "شیکاری چەند تایم فرەیم", "Breaker و Mitigation Block"]], ["ئەدڤانس", ["Liquidity Sweep و ڕاوکردنی ستۆپ", "Power of 3 (AMD)", "Optimal Trade Entry (OTE)", "SMT Divergence", "دروستکردنی پلانی مامەڵەی تەواو"]]]}];
let CSEL='intro',CLV=0,CVIEW=0;
const LES={intro:'فۆرێکس چییە و بۆچی هەیە؟',risk:'یاسای 1%',psy:'تۆڵەسەندنەوە لە بازاڕ',fund:'هەڵاوسان (CPI)',ict:'Liquidity: پارەکان لە کوێن؟'};
const lesOpen=c=>c.free||PRO()||(ACC()||{}).owner;
function mountLesson(){const el=$('lsn');if(!el)return;const go=()=>{if(window.BYL&&$('lsn'))BYL.mount($('lsn'),CSEL)};if(window.BYL)return go();if(document.getElementById('lsjs'))return;const sc=document.createElement('script');sc.id='lsjs';sc.src='lessons.js?v='+APPV;sc.onload=go;document.head.appendChild(sc)}
function vLesson(){const sel=COURSES.find(c=>c.id===CSEL)||COURSES[0],all=sel.L.flatMap(x=>x[1]),t=LES[sel.id],n=all.indexOf(t)+1,ok=lesOpen(sel);
 return `<div class="bar"><button type="button" class="ib" data-lback aria-label="گەڕانەوە">${ic('back',18,2.2)}</button><b style="font-size:19px;flex:1">${sel.t}</b></div>
 <div class="lsh" style="--a:${sel.c};--b:${sel.c2}"><span class="lsh-c">${sel.t} · وانەی <span class="ltr">${n}</span></span><h1>${t}</h1><p>${ok?'دەست لە ▶ بدە. وێنەکان و نووسینەکە پێکەوە دەجووڵێن.':'ئەم وانەیە بۆ بەشداربووانی پڕۆیە.'}</p></div>
 ${ok?`<div id="lsn" style="--a:${sel.c};--b:${sel.c2}"></div>${LANG!=='ku'?`<p class="cd-f">${trS('وانەکان ئێستا تەنها بە کوردین.')}</p>`:''}`:`<div class="lsl" style="--a:${sel.c};--b:${sel.c2}"><span class="lsl-i">${ic('star',26,2)}</span><b>بە پڕۆ هەموو وانەکان دەکرێنەوە</b><small>3 ڕۆژ پڕۆ بە خۆڕایی تاقی بکەرەوە</small><a class="btn pri" href="#pro">پڕۆ</a></div>`}`}
function vCourse(){if(CFG.COURSE_SOON!==false)return vCourseSoon();return vCourse2()}
function vCourseSoon(){return `${nTop('کۆرسەکان')}
 <div class="csn an"><div class="csn-g"></div><span class="lt-big">${ic('cap',34,1.6)}</span><span class="csn-b">بەم زووانە</span><b>کۆرسەکانی BYREX بەم زووانە دێن</b><p>کۆرسی تایبەت لە سەرەتاوە تا ئاستی پێشکەوتوو، بە کوردی و بە سادەیی. کە ئامادە بوو یەکسەر ئاگادارت دەکەینەوە.</p></div>
 <div class="ntl"><b>ئەو کۆرسانەی دێن</b></div>
 <div class="csl">${COURSES.map((c,k)=>`<div class="csr an" style="--a:${c.c};--b:${c.c2};animation-delay:${k*.06}s"><span class="csr-i lt">${CIC(c)}</span><div><b>${c.t}</b><small>${c.d}</small></div><span class="csr-l">${ic('lock',14,2.4)}</span></div>`).join('')}</div>`}
function vCourse2(){const n=c=>c.L.reduce((t,x)=>t+x[1].length,0);if(CVIEW===2)return vLesson();
 if(CVIEW){const sel=COURSES.find(c=>c.id===CSEL)||COURSES[0],all=sel.L.flatMap(x=>x[1]),lv=sel.L.length>1?[sel.L[Math.min(CLV,sel.L.length-1)]]:sel.L;
  return `<div class="bar"><button type="button" class="ib" data-cback aria-label="گەڕانەوە">${ic('back',18,2.2)}</button><b style="font-size:19px;flex:1">${sel.t}</b></div>
  <div class="cx an" style="--a:${sel.c};--b:${sel.c2}"><div class="cx-g"></div><span class="cx-i lt">${CIC(sel)}</span><b>${sel.t}</b><p>${sel.d}</p>
   <div class="cx-m"><span><b class="ltr">${n(sel)}</b> وانە</span><span class="cok">${ic('play',12,2.4)}<span class="ltr">1</span> وانە ئامادەیە</span><span class="${sel.free?'cfree':'cpro'}">${sel.free?'بەخۆڕایی':'پڕۆ'}</span></div></div>
  ${sel.L.length>1?`<div class="cl-t" style="--a:${sel.c};--b:${sel.c2}">${sel.L.map(([l],k)=>`<button type="button" data-clv="${k}" aria-pressed="${k===CLV}">${l}</button>`).join('')}</div>`:''}
  <div class="cls" style="--a:${sel.c};--b:${sel.c2}">${lv.map(([l,ls])=>ls.map((t,k)=>`${t===LES[sel.id]?`<button type="button" class="cr cr-on an" data-les style="animation-delay:${k*.04}s"><span class="cr-n ltr">${all.indexOf(t)+1}</span><b>${t}</b><span class="cr-p">${ic('play',14,2.4)}</span></button>`:`<div class="cr an" style="animation-delay:${k*.04}s"><span class="cr-n ltr">${all.indexOf(t)+1}</span><b>${t}</b><span class="cr-s">بەم زووانە</span></div>`}`).join('')).join('')}</div>
  <p class="cd-f">وانەکان یەک بە یەک دەکرێنەوە. هەر وانەیەک ئامادە بوو، ئاگادارت دەکەینەوە.</p>`}
 const f=COURSES[0];
 return `<div class="bar"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('x',18,2)}</a><b style="font-size:20px;flex:1">کۆرسەکانی BYREX</b></div>
 ${rexoCard('win','هەموو ئەوەی بۆ ترەیدینگ پێویستتە لێرەیە. ئەمەت بەسە و هیچی ترت ناوێت!')}
 <button type="button" class="cf an" data-crs="${f.id}" style="--a:${f.c};--b:${f.c2}"><div class="cf-g"></div>
  <svg class="cf-c" viewBox="0 0 160 70" aria-hidden="true">${[[10,48,58],[26,40,52],[42,44,34],[58,30,40],[74,34,22],[90,20,28],[106,24,12],[122,14,18],[138,16,6]].map(([x,o,c],k)=>`<g style="animation-delay:${k*.12}s"><line x1="${x+5}" x2="${x+5}" y1="${Math.min(o,c)-5}" y2="${Math.max(o,c)+5}" stroke="${c<o?'#35D07F':'#FF5C61'}" stroke-width="1.5"/><rect x="${x}" y="${Math.min(o,c)}" width="10" height="${Math.max(3,Math.abs(o-c))}" rx="2" fill="${c<o?'#35D07F':'#FF5C61'}"/></g>`).join('')}</svg>
  <span class="cf-l">${ic('star',13,2.4)}لێرەوە دەست پێبکە</span><b>${f.t}</b><p>${f.d}</p>
  <div class="cx-m"><span><b class="ltr">${n(f)}</b> وانە</span><span class="cok">${ic('play',12,2.4)}یەکەم وانە ئامادەیە</span><span class="cfree">بەخۆڕایی</span></div><i class="cf-go">${ic('arl',16,2.4)}</i></button>
 <div class="clist">${COURSES.slice(1).map((c,k)=>`<button type="button" class="cc2 an" data-crs="${c.id}" style="--a:${c.c};--b:${c.c2};animation-delay:${.08+k*.06}s"><span class="cc2-i">${ic(c.ic,24,2)}</span><div><b>${c.t}</b><small>${c.d}</small><span class="cc2-m"><span class="ltr">${n(c)}</span> وانە · <span class="ltr">1</span> وانە ئامادەیە</span></div><span class="cpro">پڕۆ</span></button>`).join('')}</div>`}
function vAbout(){return `<div class="bar"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('x',18,2)}</a><b style="font-size:20px;font-weight:700;flex:1">دەربارەی ئێمە</b></div>
 <div class="prh" style="margin-bottom:6px"><div class="prg"></div><img src="logo-g.png" alt=""><div class="prt">BYREX</div><p>نرخ، شیکاری و هەواڵی بازاڕ، بە کوردی و بە ڕوونی</p></div>
 <div class="h2"><b>بۆچی BYREX؟</b></div><div class="panel why">${[['star','ملیۆنێک بینەر','لە سۆشیاڵ میدیاکان، و خەڵک ڕۆژانە کارەکانمان دەبینن.'],['clock','ماوەیەکی زۆرە لە بازاڕداین','لە ناو خەڵکداین و کارەکانمان لەبەردەم هەمووانن.'],['res','هیچ شتێک ناشارینەوە','هەموو پێشبینی و شیکارییەک، ڕاست بێت یان هەڵە، لە بەشی ئەنجام بۆ هەمووان دیارە.'],['shield','مەترسی بچووک','هەرگیز ناڵێین هەموو پارەکەت بخەیتە یەک مامەڵەوە. یەکەم شت پاراستنی پارەکەتە.']].map(x=>`<div class="whyr"><span class="whyi">${ic(x[0],18,2)}</span><div><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join('')}</div>
 <div style="margin-top:18px">${supportCard()}</div>${legalLinks()}`}
function legalPage(title,upd,items){return `<div class="bar"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('x',18,2)}</a><b style="font-size:20px;font-weight:700;flex:1">${title}</b></div>
 <div class="mut" style="font-size:13px;margin:0 2px 12px">دوایین نوێکردنەوە: <span class="ltr">${upd}</span></div>
 <div class="panel lgp">${items.map(x=>`<h3>${x[0]}</h3>${x.slice(1).map(t=>`<p>${t}</p>`).join('')}`).join('')}</div>
 <div style="margin-top:18px">${supportCard()}</div>${legalLinks()}`}
function vTerms(){return legalPage('مەرجەکانی بەکارهێنان','8/12/2026',[
 ['BYREX چییە؟','BYREX ئەپێکە بۆ نرخ، هەواڵ و شیکاری بازاڕ. هەموو ئەوەی لێرەیە بۆ زانیاری و فێربوونە.','هیچ شتێک لەم ئەپەدا ئامۆژگاری دارایی نییە، و فەرمان نییە بۆ کڕین یان فرۆشتن.'],
 ['مەترسی مامەڵەکردن','مامەڵەکردن لە زێڕ، دراو، کریپتۆ و بازاڕەکانی تر مەترسی لەدەستدانی پارەی تێدایە، و لەوانەیە هەموو پارەکەت لەدەست بدەیت.','تەنها ئەو پارەیە بەکاربهێنە کە دەتوانیت لەدەستی بدەیت، و هەمیشە ستۆپ دابنێ.'],
 ['شیکاری و پێشبینییەکان','شیکاری و پێشبینییەکان بۆچوونی ئێمەن، لەسەر بنەمای ئەو زانیارییانەی لەو کاتەدا هەبوون. هەندێکیان هەڵە دەردەچن.','ئەنجامی هەموویان، ڕاست بن یان هەڵە، لە بەشی ئەنجام پیشان دەدەین. ئەنجامی ڕابردوو گەرەنتی داهاتوو نییە.','بڕیاری هەر مامەڵەیەک تەنها بە دەستی خۆتە، و بەرپرسیارێتییەکەی لەسەر خۆتە.'],
 ['نرخەکان','نرخی زێڕ، زیو، یۆرۆ و بیتکۆین ڕاستەوخۆن. نرخی دۆلار (DXY) و نازداک نزیکەی 10 خولەک دواکەوتوون.','نرخی بازاڕی ناوخۆ (دۆلار، زێڕی 21، زیو و یۆرۆ) لە سەرچاوە گشتییەکانەوە وەردەگیرێن، و لەوانەیە جیاواز بن لە نرخی دوکانەکەت.','پێش هەر مامەڵەیەک نرخەکە لە بڕۆکەر یان دوکانەکەت پشتڕاست بکەرەوە.'],
 ['پڕۆ','پڕۆ بەشداربوونی مانگانەیە. کۆدی پڕۆ تایبەتە بە خۆت و لەسەر 2 مۆبایل کار دەکات.','ئەگەر کۆدەکە بدرێت بە کەسانی تر یان بڵاو بکرێتەوە، ڕادەگیرێت.','پارەی بەشداربوونی پڕۆ ناگەڕێتەوە، بۆیە پێش پارەدان بەشە بەخۆڕاییەکانی ئەپەکە تاقی بکەرەوە.','بۆ هەر پرسیارێک دەربارەی پارەدان و کۆد، پەیوەندی بە پشتگیرییەوە بکە.'],
 ['گۆڕانکاری','لەوانەیە ئەم مەرجانە نوێ بکەینەوە. بەردەوامبوونت لە بەکارهێنانی ئەپەکە واتە ڕازیت بە وەشانی نوێیان.']])}
function vPrivacy(){return legalPage('تایبەتمەندی','8/12/2026',[
 ['چی وەرناگرین','ناو، ژمارەی مۆبایل، ئیمەیڵ و شوێنت وەرناگرین. بۆ بەکارهێنانی ئەپەکە هەژمار دروستکردن پێویست نییە.'],
 ['چی هەڵدەگرین','ئەپەکە ژمارەیەکی هەڕەمەکی بۆ مۆبایلەکەت دروست دەکات. تەنها بۆ ئەوە بەکاردێت کە کۆدی پڕۆ لەسەر مۆبایلەکەت کار بکات.','کۆدی پڕۆ و ئەو ژمارە هەڕەمەکییانەی بەکاری دەهێنن لە سێرڤەرەکەمان هەڵدەگیرێن.','ئەگەر ئاگادارکردنەوەکانت چالاک کرد، ناونیشانێکی ئاگادارکردنەوە کە وێبگەڕەکەت دەیدات هەڵدەگیرێت. کە کوژاندتەوە، دەسڕێتەوە.'],
 ...(CFG.WA_TOKEN?[['ئامار','ژمارەی سەردانەکان دەژمێرین بۆ ئەوەی ئەپەکە باشتر بکەین. ئەمە بە بێ کووکی و بە بێ ناسینەوەی کەس دەکرێت.']]:[]),
 ['تێلێگرام','ئەو زانیارییانەی لە تێلێگرام بۆ پشتگیری دەنێریت، وەک ژمارەی پارەدان، تەنها بۆ پشکنین و دروستکردنی کۆدەکەت بەکاردێن.'],
 ['لە ناو مۆبایلەکەت','هەندێ ڕێکخستن، وەک کۆدی پڕۆ و هەڵبژاردنەکانت، لە ناو مۆبایلەکەت هەڵدەگیرێن. بە سڕینەوەی داتای ئەپەکە نامێنن.'],
 ['فرۆشتن و هاوبەشی','هیچ زانیارییەک نافرۆشین و نایدەین بە هیچ کەس.'],
 ['پەیوەندی','بۆ هەر پرسیارێک یان داواکارییەکی سڕینەوە، لە تێلێگرام نامەمان بۆ بنێرە: <span class="ltr">@byrexsupport</span>']])}

let ADMIN=false;
if(CFG.WA_TOKEN&&!window.BYREX_PREVIEW)try{const sc=document.createElement('script');sc.defer=true;sc.src='https://static.cloudflareinsights.com/beacon.min.js';sc.setAttribute('data-cf-beacon',JSON.stringify({token:CFG.WA_TOKEN}));document.head.appendChild(sc)}catch(e){}
/* ---------- render ---------- */
const VIEWS={room:vRoom,course:vCourse,rexo:vRexo,profile:vProfile,settings:vSettings,about:vAbout,terms:vTerms,privacy:vPrivacy,inbox:vInbox,home:vHome,analysis:vAnalysis,chart:vChart,news:vNews,world:vWorld,results:vResults,past:vPast,pa:vPa,oa:vOa,pro:vPro};
// the middle button's candles, each in its own group so they can trade up and down like a live market
const TICANA='<g class="k1"><path d="M8 3.5v3M8 15v5.5"/><rect x="5.6" y="6.5" width="4.8" height="8.5" rx="1.6"/></g><g class="k2"><path d="M16 3.5V8M16 16.5v4"/><rect x="13.6" y="8" width="4.8" height="8.5" rx="1.6"/></g>';
/* bottom bar: two on each side, analysis is the raised button in the middle; profile is the avatar at the top */
const TABS=[['home','سەرەکی','home'],['chart','نرخەکان','chart'],['analysis','شیکاری','ana'],['news','هەواڵ','news'],['course','کۆرسەکان','course']];
const TI={"home": "<path d=\"M3.5 10.6 12 3.8l8.5 6.8V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z\"/><path d=\"M9.5 21v-5.2a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3V21\"/>", "chart": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5.5\"/><path d=\"M7.2 14.6l3.1-3.4 2.9 2.4 3.6-4.4\"/><path d=\"M14.4 9.2h2.4v2.4\"/>", "analysis": "<path d=\"M8 3.5v3M8 15v5.5M16 3.5V8M16 16.5v4\"/><rect x=\"5.6\" y=\"6.5\" width=\"4.8\" height=\"8.5\" rx=\"1.6\"/><rect x=\"13.6\" y=\"8\" width=\"4.8\" height=\"8.5\" rx=\"1.6\"/>", "news": "<path d=\"M21 7v10c0 3-1.5 4-3.5 4h-11C4.5 21 3 20 3 17V7c0-3 1.5-4 3.5-4h11C19.5 3 21 4 21 7z\"/><path d=\"M14.5 6.5v2c0 1.1.9 2 2 2h2M8 13h4M8 17h8\"/>", "course": "<path d=\"M10.1 4.6 3.6 8.8c-1.4.9-1.4 3 0 3.9l6.5 4.2c.9.6 2.4.6 3.3 0l6.4-4.2c1.4-.9 1.4-3 0-3.9l-6.4-4.2c-.9-.6-2.4-.6-3.3 0z\"/><path d=\"M5.6 13.6V17c0 1.6 1.2 3.2 2.8 3.7l2.4.8c.7.2 1.7.2 2.4 0l2.4-.8c1.6-.5 2.8-2.1 2.8-3.7v-3.4M21 16.2V10\"/>", "profile": "<circle cx=\"12\" cy=\"7.8\" r=\"4.2\"/><path d=\"M19.5 21c0-3.6-3.4-6.5-7.5-6.5S4.5 17.4 4.5 21\"/>", "results": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5.5\"/><path d=\"M8 16.5v-3M12 16.5v-9M16 16.5v-6\"/>"};
const TABOF={past:'analysis',pa:'analysis',oa:'analysis',room:'home',rexo:'home',results:'analysis',inbox:'home',world:'news',settings:'profile',pro:'profile',about:'profile',terms:'profile',privacy:'profile'};
// account gate: the app needs an account once sign in is switched on (server says ready)
/* only the page (#vw) scrolls. The window itself never does, so the bottom bar cannot be dragged, bounced or left out of place by the keyboard */
const WST=window.scrollTo.bind(window),VW=()=>document.getElementById('vw');
window.scrollTo=(a,b)=>{const v=VW();if(!v)return;typeof a==='object'?v.scrollTo(a):v.scrollTo(a,b)};
const winHome=()=>{const e=document.activeElement;if(e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))return;if(window.pageYOffset||document.body.scrollTop||document.documentElement.scrollTop){WST(0,0);document.body.scrollTop=0;document.documentElement.scrollTop=0}};
document.addEventListener('focusout',()=>{setTimeout(winHome,60);setTimeout(winHome,350)});window.addEventListener('scroll',winHome,{passive:true});if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(winHome,60));
try{history.scrollRestoration='manual'}catch(e){}
const fullH=()=>{const h=document.documentElement,sa=(navigator.standalone===true||window.BYREX_SA)&&innerWidth<innerHeight;h.classList.toggle('sa',!!sa);if(sa)h.style.setProperty('--H',Math.max(innerHeight,screen.height)+'px');else h.style.removeProperty('--H')};
fullH();window.addEventListener('resize',fullH);window.addEventListener('orientationchange',()=>setTimeout(fullH,300));
let GATE=(!PREVIEW||window.BYREX_GATE)&&ls.get('byx_gate')==='1'&&!ls.get('byx_sess')?true:null;
async function gateCheck(){if(PREVIEW&&!window.BYREX_GATE)return;if(ls.get('byx_sess')){GATE=false;return}
 const r=await api('acct/ready',{});if(!r.ok)return;const need=!!r.ready;ls.set('byx_gate',need?'1':'');if(need!==GATE){GATE=need;render()}}
const T3=(ku,ar,en)=>LANG==='ar'?ar:LANG==='en'?en:ku;
function iosSteps(){const v=+((navigator.userAgent.match(/Version\/(\d+)/)||[])[1]||0),B=x=>`<b class="ltr">${x}</b>`,SH=`<i class="gt-sh">${ic('share',15,2.2)}</i>`;
 const s2=T3(`بچۆ خوارەوە و ${B('Add to Home Screen')} هەڵبژێرە`,`مرّر للأسفل واختر ${B('Add to Home Screen')}`,`Scroll down and choose ${B('Add to Home Screen')}`);
 return v>=26?[['1',T3(`لە Safari دوگمەی ${B('☰')} (سێ هێڵ) لە تەنیشت شوێنی لینکەکە دابگرە، پاشان ${B('Share')}`,`في Safari اضغط زر ${B('☰')} (ثلاثة خطوط) بجانب شريط العنوان، ثم ${B('Share')}`,`In Safari, tap ${B('☰')} (three lines) next to the address bar, then ${B('Share')}`)],['2',T3(`${B('View More')} دابگرە و ${B('Add to Home Screen')} هەڵبژێرە`,`اضغط ${B('View More')} ثم اختر ${B('Add to Home Screen')}`,`Tap ${B('View More')}, then choose ${B('Add to Home Screen')}`)],['3',T3(`${B('Open as Web App')} با کراوە بێ و ${B('Add')} دابگرە`,`اترك ${B('Open as Web App')} مفعّلاً ثم اضغط ${B('Add')}`,`Keep ${B('Open as Web App')} on and tap ${B('Add')}`)]]
  :[['1',T3(`لە خوارەوەی Safari دوگمەی ${SH} دابگرە`,`في أسفل Safari اضغط زر ${SH}`,`At the bottom of Safari, tap ${SH}`)],['2',s2],['3',T3(`لە سەرەوە ${B('Add')} دابگرە`,`اضغط ${B('Add')} في الأعلى`,`Tap ${B('Add')} at the top`)]]}
function vGate(){let st=null;try{st=trackStats();const A=DONE(),Nn=D.news.filter(x=>x.result&&x.pred);st.pips=A.reduce((t,x)=>t+SPIPS(x),0);st.na=A.length;st.nn=Nn.length;st.ah=A.filter(x=>x.outcome==='hit').length;st.nh=Nn.filter(x=>x.result==='hit').length;const t0=Math.min(...A.map(x=>Date.parse(x.created_at)),...Nn.map(x=>Date.parse(x.at))),d=new Date(t0+3*36e5);st.from=d.getUTCDate()+'/'+(d.getUTCMonth()+1)}catch(e){st=null}
 const ua=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(ua),inapp=/Instagram|FBAN|FBAV|BytedanceWebview|musical_ly|Snapchat|Line\/|TikTok/i.test(ua),sa=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 return `${langPick()}<div class="gt2">
 ${inapp?`<div class="gt-ia">${ic('info',16,2.2)}<span>${T3(`ئەم لینکە لە <b>${ios?'Safari':'Chrome'}</b> بکەرەوە، لێرە باش کار ناکا.`,`افتح هذا الرابط في <b>${ios?'Safari':'Chrome'}</b>، فهو لا يعمل جيداً هنا.`,`Open this link in <b>${ios?'Safari':'Chrome'}</b>, it does not work well here.`)}</span><button type="button" class="btn" data-cpl>${T3('کۆپی لینک','نسخ الرابط','Copy link')}</button></div>`:''}
 <div class="gt-hero an"><img class="gt-logo" src="logo-g.png" alt="BYREX"><div class="gt-wm">B Y R E X</div></div>
 <h1 class="gt-h an" style="animation-delay:.06s">بەخێربێیت بۆ بایڕێکس</h1>
 <p class="gt-p an" style="animation-delay:.1s">ڕۆژانە نرخی زێڕ و زیو و دۆلار، شیکاری بازاڕ و شوێنی داخڵبوون، هەواڵە گرنگەکان و پێشبینی ئاڕاستەیان، کۆرسی تایبەت، هەواڵەکانی ئابووری و جیهان و کوردستان، و زۆر زیاتریش.</p>
 ${st&&st.pct!=null?`<div class="gt-st gt-st3 an" style="animation-delay:.14s"><div><b class="ltr">${st.pips>0?'+':''}${Math.round(st.pips).toLocaleString('en-US')}</b><small>پیپی شیکارییەکان بە خاڵی داخڵبوونەوە</small></div><div><b class="ltr">${st.ah}/${st.na}</b><small>شیکاری سەرکەوتوو</small></div><div><b class="ltr">${st.nh}/${st.nn}</b><small>پێشبینیی هەواڵ سەرکەوتوو</small></div><p class="gt-sp">${T3(`لە <b class="ltr">${st.from}</b> تا ئەمڕۆ`,`من <b class="ltr">${st.from}</b> حتى اليوم`,`From <b class="ltr">${st.from}</b> to today`)}</p></div>`:''}
 <button type="button" class="btn gt-go an" data-login style="animation-delay:.18s">${ic('tg',19,1.9)}چوونەژوورەوە بە تێلێگرام</button>
 ${ios&&!sa&&!inapp?`<div class="gt-in an" style="animation-delay:.24s"><b>باشترە پێشتر ئەپەکە بخەیتە سەر شاشەکەت</b><small>پاشان لەناو ئەپەکەوە بچۆ ژوورەوە.</small>${iosSteps().map(x=>`<div class="gt-s"><span>${x[0]}</span><p>${x[1]}</p></div>`).join('')}</div>`:''}
 <p class="gt-t2">بە چوونەژوورەوە ڕازی دەبیت بە <a href="#terms">مەرجەکان</a></p></div>`}
function gate(){const a=ACC()||{},ok=CFG.OPEN||a.owner||a.beta;let o=document.getElementById('lkx');if(ok){if(o){o.remove();document.body.classList.remove('lk0')}return}
 if(!PENDT&&ls.get('byx_pend'))pendPoll();
 const key=(ls.get('byx_inv')||'')+'|'+(ls.get('byx_sess')?1:0);if(o&&o.dataset.k===key)return;if(o)o.remove();o=document.createElement('div');o.dataset.k=key;o.id='lkx';o.className='lkx';const inv=ls.get('byx_inv');o.innerHTML=`<img src="logo-g.png" alt="" data-lkt><div class="lk-b">B Y R E X</div><h2>${trS(inv?'بەخێربێیت':'بەم زووانە')}</h2>${inv?`<p>${trS(ls.get('byx_sess')?'چاوەڕێ بکە...':'بانگهێشت کراویت. بە تێلێگرام بچۆ ژوورەوە.')}</p>${ls.get('byx_sess')?'':`<button type="button" class="btn pri lk-go" data-lkgo>${ic('tg',18,1.9)}${trS('چوونەژوورەوە بە تێلێگرام')}</button>`}`:''}`;document.body.appendChild(o);document.body.classList.add('lk0');
 const go=o.querySelector('[data-lkgo]');if(go)go.onclick=()=>{o.style.zIndex='50';accLogin()};if(inv&&ls.get('byx_sess'))invJoin();
 let n=0,t0=0,lt=0,hold=0;const im=o.querySelector('[data-lkt]'),open5=()=>{n=0;o.style.zIndex='50';accLogin()};
 const tap=()=>{const t=Date.now();if(t-lt<25)return;lt=t;n=t-t0<3000?n+1:1;t0=t;im.style.transform='scale(.9)';setTimeout(()=>{im.style.transform=''},130);if(n>=5)open5()};
 const mine=e=>!e.target.closest('[data-lkgo]');
 o.addEventListener('touchstart',e=>{if(!mine(e))return;clearTimeout(hold);hold=setTimeout(()=>{hold=0;open5()},2500)},{passive:true});
 o.addEventListener('touchmove',()=>{clearTimeout(hold)},{passive:true});
 o.addEventListener('touchend',e=>{clearTimeout(hold);if(!mine(e))return;e.preventDefault();tap()},{passive:false});
 o.addEventListener('click',e=>{if(mine(e))tap()});
 if(location.hash==='#login'&&!ls.get('byx_sess')){history.replaceState(null,'','#home');setTimeout(open5,400)}}
/* until the first data arrives, these pages show soft placeholders instead of "nothing yet" */
let DL=false;const UXNEW=true;/* placeholders while data loads, and page fade */
const SKV={analysis:['شیکاری',0,[112,46,156,156]],results:['ئەنجامەکان',1,[250,92,120,120]],news:['هەواڵ',0,[54,170,78,78,78]],past:['پێشووەکان',1,[76,76,76,76,76]],pa:['',1,[300,120,120]],oa:['',1,[300,120,120]]};
function skelView(h){const v=SKV[h];return `${nTop(v[0],v[1])}<div class="skw" aria-busy="true" aria-label="بارکردن">${v[2].map(x=>`<div class="skb" style="height:${x}px"></div>`).join('')}</div>`}
function render(){gate();try{wmApply()}catch(e){}let h=location.hash.slice(1);if(h==='tour'){history.replaceState(null,'','#home');h='home';setTimeout(tour,300)}if(h==='rexo'){history.replaceState(null,'','#home');h='home';setTimeout(rxOpen,350)}if(!VIEWS[h])h='home';rxFab(h);
 if(GATE&&!ls.get('byx_sess')&&!['terms','privacy'].includes(h)){$('app').innerHTML=`<section class="view" id="vw">${vGate()}</section>`;return}
 if(GATE===false&&$('vw')&&!document.querySelector('.tab'))$('app').innerHTML='';
 if(!$('vw'))$('app').innerHTML=`<section class="view" id="vw"></section><nav class="tab" aria-label="بەشەکان">${TABS.map(t=>`<a href="#${t[0]}" data-t="${t[0]}" aria-label="${t[1]}"${t[0]==='analysis'?' class="c"':''}><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t[0]==='analysis'?TICANA:TI[t[0]]}</svg></span><em>${t[1]}</em></a>`).join('')}</nav><div id="obw"></div>`;
 const vw=$('vw');vw.classList.remove('enter');
 if(UXNEW&&!DL&&SKV[h]){vw.innerHTML=skelView(h);void vw.offsetWidth;vw.classList.add('enter');document.querySelectorAll('.tab a').forEach(a=>{if(a.dataset.t===(TABOF[h]||h))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});bind(h);return}
 vw.innerHTML=VIEWS[h]();void vw.offsetWidth;vw.classList.add('enter');
 document.querySelectorAll('.tab a').forEach(a=>{if(a.dataset.t===(TABOF[h]||h))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const g=$('greet');if(g){const hr=+iq(Date.now()).hour;g.textContent=hr<12?'بەیانیت باش':hr<18?'ڕۆژت باش':'ئێوارەت باش'}
 if(h==='home'||h==='chart'||h==='profile')mountQuotes();if(h==='inbox'){paintInbox();loadInbox()}if(h==='news')mountWorld();if(h==='chart')mountChart();if(h==='analysis'||h==='home'||h==='oa'||h==='pa')mountAna();if(h==='home')homeChat();if(h==='home')homeWeek();if(h==='rexo')chBind();if(h==='room')rmBind();if(h==='settings')betBind();if(h==='course'&&CVIEW===2)mountLesson();if(h==='home')hxBind();if(h==='home'&&ls.get('byx_sess')&&!ls.get('byx_tour')&&!PREVIEW)setTimeout(()=>{if(WFL||document.querySelector('.agr,.tr2'))return;WFL=1;if(!giftNew())tour()},900);else if(h==='home'&&ls.get('byx_sess')&&!WFL&&(!PREVIEW||window.BYREX_GIFT)){WFL=1;setTimeout(giftDaily,1500)}
 bind(h);tick();animWatch()}
function bind(h){setTimeout(runCounts,120);
 document.querySelectorAll('[data-as],[data-mf],[data-ac]').forEach(b=>b.onclick=e=>{if(b.dataset.ac){AC=b.dataset.ac;if(h!=='analysis')ASEG='now'}else if(b.dataset.mf)AC=CATOF(b.dataset.mf);else if(b.dataset.as==='gold')AC='mt';else if(b.dataset.as==='mk'){const c=CATS.map(x=>x[0]).find(c=>c!=='mt'&&D.markets.some(a=>CATOF(a.sym)===c));AC=c||'fx'}if(b.dataset.as)AS=b.dataset.as;if(b.dataset.mf!=null)MF=b.dataset.mf;if(h==='analysis'){e.preventDefault();render();if(b.closest('.mkf')||b.closest('.acat')||b.closest('.az-cat'))return;window.scrollTo(0,0)}});
 document.querySelectorAll('[data-wf]').forEach(b=>b.onclick=()=>{WF=b.dataset.wf;render()});
 document.querySelectorAll('[data-hxt]').forEach(b=>b.onclick=()=>{HXP=Date.now()+15000;hxGo(+b.dataset.hxt)});
 document.querySelectorAll('[data-aseg]').forEach(b=>b.onclick=e=>{e.preventDefault();ASEG=b.dataset.aseg;try{sessionStorage.setItem('byx_aseg',ASEG)}catch(x){}render();window.scrollTo(0,0)});document.querySelectorAll('[data-nf]').forEach(b=>b.onclick=()=>{NF=b.dataset.nf;render()});document.querySelectorAll('[data-azn]').forEach(b=>b.onclick=()=>b.classList.toggle('op'));
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{const a=[D.latestFull,...D.analyses,...D.markets].find(x=>x&&x.id===b.dataset.share);if(a)shareStory(a)});{const on=$('pOn'),off=$('pOff'),re=()=>{const c=$('pcd');if(c)c.outerHTML=pushCard();bind(h)};if(on)on.onclick=async()=>{on.disabled=true;await pushOn();re()};if(off)off.onclick=async()=>{await pushOff();re()}}
 if(h==='settings'||h==='profile'){document.querySelectorAll('[data-np]').forEach(c=>c.onchange=()=>{const o=npOff().filter(k=>k!==c.dataset.np);if(!c.checked)o.push(c.dataset.np);npSave(o)});
  if($('stInst'))$('stInst').onclick=()=>installGuide(true);
  let RC='';api('ref',{dev:devId()}).then(j=>{if(!j.ok||!$('invF'))return;RC=j.code;$('invF').textContent=j.friends;$('invM').textContent=j.months;if(j.pending>0)$('invN').textContent=`${j.pending} مانگی خۆڕاییت چاوەڕێی پڕۆکەتە، کە کۆدێک چالاک بکەیت دەخرێتە سەری`});
  if($('stShare'))$('stShare').onclick=async()=>{const u=location.origin+'/'+(RC?'?r='+RC:''),t='BYREX: نرخی زیندوو، شیکاری و هەواڵی بازاڕ بە کوردی';try{if(navigator.share)await navigator.share({title:'BYREX',text:t,url:u});else{await navigator.clipboard.writeText(u);$('invN').textContent='لینکەکەت کۆپی کرا'}}catch(e){}};
  const on2=$('pOn');if(on2)on2.onclick=async()=>{on2.disabled=true;await pushOn();await npSave(npOff());render()}}
 document.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{CALC=b.dataset.calc;render();const c=$('calc');if(c)c.scrollIntoView({block:'start'})});
 ['cW','cU','cK','lB','lR','lS'].forEach(id=>{const e=$(id);if(e)e.oninput=e.onchange=runCalc});runCalc();
 document.querySelectorAll('[data-pseg]').forEach(b=>b.onclick=()=>{PSEG=b.dataset.pseg;document.querySelectorAll('[data-pseg]').forEach(x=>x.setAttribute('aria-pressed',x===b));paintQ()});
 {const pick=e=>{const a=e.target.closest('[data-qs],[data-goseg]');if(!a)return;if(a.dataset.goseg)PSEG=a.dataset.goseg;if(a.dataset.qs&&CSN.some(x=>x[0]===a.dataset.qs))CS=a.dataset.qs;
  if(h==='chart'){e.preventDefault();render();const c=$('chs');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})}};
  ['mq','mstrip'].forEach(id=>{const el=$(id);if(el)el.onclick=pick})}document.querySelectorAll('[data-cs]').forEach(b=>b.onclick=()=>{CS=b.dataset.cs;render()});document.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{TF=b.dataset.tf;document.querySelectorAll('[data-tf]').forEach(x=>x.setAttribute('aria-pressed',x===b));mountChart()});{const w=$('chw');if(w){$('fsb').onclick=()=>{w.classList.add('fs');document.body.style.overflow='hidden'};$('fsx').onclick=()=>{w.classList.remove('fs');document.body.style.overflow=''}}}
 if(h==='pro'){const cr=document.querySelector('[data-course]');if(cr)cr.onclick=()=>{location.hash='#course'}}
 if(h==='pro'&&!PRO()){const TG=t=>'https://t.me/byrexsupport?text='+encodeURIComponent(t),go=u=>{location.href=u};
  const sp=v=>{$('pA').setAttribute('aria-pressed',v==='A');$('pB').setAttribute('aria-pressed',v==='B');$('wA').hidden=v!=='A';$('wB').hidden=v!=='B'};
  if($('pA')){$('pA').onclick=()=>sp('A');$('pB').onclick=()=>sp('B')}
  if($('accSend'))$('accSend').onclick=()=>{const v=$('accNo').value.trim();if(!/^\d{3,20}$/.test(v)){$('pmsg').className='msg dn';$('pmsg').textContent='ژمارەی هەژمارەکە بنووسە';return}go(TG('سڵاو، هەژمارم کردەوە بۆ پڕۆ\nژمارەی هەژمار: '+v))};
  if($('psend')){$('psend').onclick=()=>{if(!ls.get('byx_sess')){accLogin();return}agree(()=>$('pfile').click())};$('pfile').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)paySend(f)};payStatus(true)}
 document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>agree(id=>(ls.set('byx_pm',b.dataset.pay),0)||go(TG('سڵاو، ئەمەوێ پڕۆی مانگانە بکڕم بە '+b.dataset.pay+'، ژمارەی پارەدانم بۆ بنێرە\nمەرج و ڕێنماییەکانم خوێندەوە و ڕازیم\nژمارەی ڕەزامەندی: '+id+(ls.get('byx_ref')?'\nبانگهێشت: '+ls.get('byx_ref'):'')))));
  $('codeForm').onsubmit=async e=>{e.preventDefault();const c=$('code').value.trim().toUpperCase();const m=$('msg');
   if(!/^BYX-(\d{4}|VIP|PRO)-[A-Z0-9]{5}$/.test(c)){m.className='msg dn';m.textContent='شێوەی کۆدەکە هەڵەیە';return}
   m.className='msg';m.textContent='دەپشکنرێ...';const run=async()=>{const er=await proActivate(c);if(er==='agree'){m.textContent='';ls.del('byx_agree');agree(()=>run());return}if(er){m.className='msg dn';m.textContent=er}else{m.textContent='پڕۆ چالاک بوو، کەمێک چاوەڕێ بکە...';await reloadData();location.hash='#analysis'}};run()}}

}
function tick(){const el=$('cdn');if(el){const n=nextBig();
 if(!n){el.textContent='هەواڵی گەورە نیە';$('cdnL').textContent=''}else{let s=Math.max(0,Math.floor((Date.parse(n.at)-Date.now())/1000));const d=Math.floor(s/86400);s%=86400;const h=Math.floor(s/3600);s%=3600;
 el.innerHTML=(d?`<span class="ltr">${d}</span> ڕۆژ و `:'')+`<span class="ltr">${p2(h)}:${p2(Math.floor(s/60))}</span>`;$('cdnL').textContent=n.name}}
}
setInterval(tick,1000);
// Auto update: when a newer version is published, the app reloads itself once (no button needed)
async function verCheck(){try{const j=await (await fetch('/version.json?t='+Date.now(),{cache:'no-store'})).json();if(j&&j.v&&j.v!==APPV&&sessionStorage.getItem('byx_rl')!==j.v){sessionStorage.setItem('byx_rl',j.v);location.reload()}}catch(e){}}
setTimeout(verCheck,4000);setTimeout(()=>payStatus(false),5500);setTimeout(accCheck,5000);gateCheck();setTimeout(chPeek,3500);setTimeout(pushDev,6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)verCheck()});
setInterval(()=>{hxQ();const lt=$('light');if(lt){const l=light();lt.innerHTML=`<i class="${l[0]}"></i>${l[1]}`}const sx=$('lsess');if(sx){const t=sessTxt();if(sx.textContent!==t&&sx.dataset.k!==t){sx.dataset.k=t;sx.textContent=t}}const sg=$('lsegs');if(sg){const h=sessSeg();if(sg._k!==h){sg._k=h;sg.innerHTML=h}}},30000);
setInterval(()=>{if($('mq')||$('mstrip')||$('hsp'))mountQuotes(true)},300000);
setInterval(()=>{const e=$('hnc');if(e)e.innerHTML=cdHTML(e.dataset.at)},20000);
setInterval(()=>{if(($('mq')||$('mstrip')||$('hsp'))&&!document.hidden)liveQ()},30000);
/* page change: old page fades out while the new one comes in (browsers without this just switch) */
window.addEventListener('hashchange',()=>{const go=()=>{render();window.scrollTo(0,0)};if(false&&document.startViewTransition){try{document.startViewTransition(go);return}catch(e){}}go()});
(async()=>{render();try{await load()}catch(e){}DL=true;render()})();
if(PREVIEW)window.__byx={D,reloadData,mountAna};
})();
;(()=>{const H=v=>document.documentElement.classList.toggle('hid',v);document.addEventListener('visibilitychange',()=>H(document.hidden));addEventListener('pagehide',()=>H(true));addEventListener('pageshow',()=>H(false));addEventListener('blur',()=>H(true));addEventListener('focus',()=>H(false));addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.prow'))e.preventDefault()})})();
