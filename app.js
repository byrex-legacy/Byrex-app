/* BYREX app — static site. Content comes from Supabase (config.js); without it the app runs in demo mode. */
(function(){
const CFG=window.BYREX_CONFIG||{};
const APPV='20261227a';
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

const CSS=`:root{color-scheme:dark;--bg:#060608;--s1:#101014;--s2:#16161B;--ln:rgba(var(--inkc),.07);--ln2:rgba(var(--inkc),.12);--ink:#F3F3F5;--mut:#8A8A96;--dim:#62626E;--acc:#D8AE5E;--acc2:#F3D898;--up:#7FD19B;--dn:#E88770;--warn:#E9B949;--gold:#D9B45A}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
html,body{min-height:100%}
body{margin:0;background:#000;color:var(--ink);font:15px/1.65 M,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.app{position:relative;max-width:440px;margin:0 auto;min-height:100vh;background:radial-gradient(110% 38% at 50% -6%,rgba(216,174,94,.50),rgba(216,174,94,.10) 55%,transparent 75%),radial-gradient(60% 30% at 85% 2%,rgba(216,174,94,.28),transparent 70%),var(--bg);overflow:clip}
.view{padding:calc(var(--sat,env(safe-area-inset-top,0px)) + 12px) 18px 112px;min-height:100svh}
.ltr{direction:ltr;unicode-bidi:isolate}
.up{color:var(--up)}.dn{color:var(--dn)}.mut{color:var(--mut)}
.panel{background:var(--s1);border:1px solid var(--ln);border-radius:20px;box-shadow:inset 0 1px 0 rgba(var(--inkc),.04)}
.bar{display:flex;align-items:center;gap:12px;min-height:56px}
.logo{width:40px;height:44px;object-fit:contain;flex:none}
.brand{font:700 17px M,sans-serif;letter-spacing:.01em}
.greet{display:block;font-size:13px;color:var(--mut);line-height:1.3}
.ib{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(var(--inkc),.05);border:1px solid var(--ln);flex:none;color:var(--ink)}
.hero{padding:18px 2px 6px}
.hero small{font-size:13px;color:var(--mut)}
.big{display:flex;align-items:center;gap:10px;font:700 34px/1.3 K,M,sans-serif;margin-top:4px}
.big .arr{width:40px;height:40px;border-radius:12px;display:grid;place-items:center}
.subl{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}
.status{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:10px;background:rgba(var(--inkc),.05);border:1px solid var(--ln);font-size:13.5px;color:var(--ink)}
.status i{width:8px;height:8px;border-radius:50%;flex:none}
.status i.g{background:var(--up);box-shadow:0 0 0 4px rgba(45,212,160,.15)}.status i.y{background:var(--warn);box-shadow:0 0 0 4px rgba(245,184,74,.15)}.status i.r{background:var(--dn);box-shadow:0 0 0 4px rgba(240,80,110,.18);animation:blink 1.4s ease-in-out infinite}.status i.x{background:var(--dim)}
@keyframes blink{50%{opacity:.35}}
.chipg{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:8px;font:600 13px M,sans-serif;background:rgba(45,212,160,.12);color:var(--up)}
.h2{display:flex;align-items:center;justify-content:space-between;margin:26px 2px 10px}
.h2 b{font-size:15.5px;font-weight:700}.h2 a,.h2 span{font-size:13.5px;color:var(--mut)}
.h2 a{color:var(--acc2)}
.pill{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:8px;font:600 13px M,sans-serif;white-space:nowrap}
.pb{background:rgba(45,212,160,.12);color:var(--up)}.ps{background:rgba(240,80,110,.12);color:var(--dn)}.pn{background:rgba(var(--inkc),.06);color:var(--mut)}.pa{background:rgba(216,174,94,.16);color:var(--acc2)}.pw{background:rgba(245,184,74,.12);color:var(--warn)}
.coin{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font:700 13px M,sans-serif;flex:none}
.coin.cg{background:rgba(245,184,74,.14);color:#F5C66A}
.why{padding:6px 14px}.whyr{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--ln)}.whyr:last-child{border-bottom:0}.whyr b{display:block;font-size:15px}.whyr small{display:block;color:var(--mut);font-size:13px;line-height:1.75;margin-top:2px}.whyi{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(216,174,94,.14);color:#F3D898}
.rnw{display:flex;gap:12px;align-items:center;margin:0 0 14px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,rgba(245,198,106,.16),rgba(245,198,106,.06));border:1px solid rgba(245,198,106,.35);color:inherit;text-decoration:none}.rnw b{display:block;font-size:15px}.rnw small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}.rnw-i{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(245,198,106,.18);color:#F5C66A}
.lgl{display:flex;justify-content:center;gap:8px;margin:14px 0 6px;font-size:12.5px;color:var(--mut)}.lgl a{color:var(--mut);text-decoration:underline;text-underline-offset:3px}.lgp{padding:16px 16px 6px}.lgp h3{font-size:15.5px;margin:0 0 6px}.lgp p{font-size:14px;line-height:1.85;color:var(--mut);margin:0 0 12px}
.mks{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mks a{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:var(--s1);border:1px solid var(--ln);color:inherit;text-decoration:none;min-width:0}.mks a span{display:flex;flex-direction:column;min-width:0}.mks b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mks small{font-size:12px;display:flex;align-items:center;gap:3px}.mks .coin{width:34px;height:34px}
.mkf{display:flex;gap:6px;overflow-x:auto;margin:-4px 0 12px;padding-bottom:2px;scrollbar-width:none}.mkf::-webkit-scrollbar{display:none}.mkf button{flex:none;height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--ln);background:var(--s1);color:var(--mut);font:600 13.5px K,M,sans-serif;cursor:pointer}.mkf button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#0C1003}
.coin.cq{background:rgba(216,174,94,.16);color:#F3D898}.coin.cs{background:rgba(200,210,230,.12);color:#D6DEEE}.coin.cb{background:rgba(247,147,26,.14);color:#F7A440}.coin.cu{background:rgba(45,212,160,.12);color:#2DD4A0}
.row1{display:flex;align-items:center;gap:12px}
.ana{padding:16px}
.ana p{margin:12px 0 0;font-size:14px;line-height:2;color:#D3D8F0;white-space:pre-line}
.clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.lv2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.lv2>div{background:var(--s2);border-radius:14px;padding:10px 12px}.lv2 small{font-size:13px;color:var(--mut);display:block}.lv2 b{font:600 16px M,sans-serif}
.nl{overflow:hidden}
.nr{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--ln)}
.nl>.nr:last-child{border-bottom:0}
.nr .tm{width:48px;flex:none;font:600 14px M,sans-serif;text-align:center}
.nr .tm small{display:block;font:500 12px M,sans-serif;color:var(--mut)}
.nr .k{flex:1;font-size:13.5px;line-height:1.7}
.nr .v{display:flex;gap:12px;font-size:13px;color:var(--mut);margin-top:2px;flex-wrap:wrap}.nr .v b{color:var(--ink);font:600 13px M,sans-serif}
.imp{display:flex;gap:2px;justify-content:center}.imp i{width:4px;height:12px;border-radius:2px;background:rgba(var(--inkc),.1)}.imp i.on{background:var(--warn)}
.day{font-size:13.5px;color:var(--mut);margin:20px 4px 8px;font-weight:600}
.tbl{overflow:hidden}
.tr{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid var(--ln)}
.tbl>.tr:last-child{border-bottom:0}
.empty{padding:22px;text-align:center;color:var(--mut);font-size:13px;line-height:1.9}
.tab{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:440px;padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 8px);display:grid;grid-template-columns:repeat(6,1fr);background:rgba(16,16,20,.92);border-top:1px solid var(--ln);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);z-index:5}
.tab a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:52px;border-radius:14px;color:var(--dim);font-size:12.5px}
.tab a[aria-current=page]{color:var(--ink)}
.tab a[aria-current=page] svg{color:var(--acc2)}
.tab .mid{display:contents}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:14px;font-weight:600;font-size:15px;width:100%}
.pri{background:var(--acc);color:#0C1003;box-shadow:0 10px 24px -12px rgba(216,174,94,.9)}
.gh{background:rgba(var(--inkc),.05);border:1px solid var(--ln)}
label.f{display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--mut)}
.in{height:48px;border-radius:12px;border:1px solid var(--ln);background:var(--s2);color:var(--ink);font:500 15px M,sans-serif;padding:0 12px;width:100%}
textarea.in{height:130px;padding:10px 12px;line-height:1.8;resize:vertical;direction:rtl}
input.in{direction:ltr;text-align:left}
.in:focus{outline:2px solid var(--acc);outline-offset:0}
.fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.agr{position:fixed;inset:0;z-index:80;background:rgba(3,5,14,.72);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;animation:agf .25s ease}@keyframes agf{from{opacity:0}}.agr-s{width:100%;max-width:520px;background:linear-gradient(180deg,var(--s2),var(--s1));border:1px solid var(--ln);border-radius:26px 26px 0 0;padding:22px 18px calc(env(safe-area-inset-bottom,0px) + 18px);animation:agu .35s cubic-bezier(.2,.8,.2,1)}@keyframes agu{from{transform:translateY(40px);opacity:0}}.agr-t{display:block;font-size:19px;font-weight:700}.agr-p{margin:6px 0 0;font-size:13.5px;color:var(--mut)}.agr-l{margin:12px 0 0;padding:0 18px 0 0;display:grid;gap:8px;font-size:14px;line-height:1.85;color:#D7DCF3}.agr-c{display:flex;gap:10px;align-items:flex-start;margin:16px 0 14px;padding:13px 14px;border-radius:14px;background:rgba(216,174,94,.10);border:1px solid rgba(216,174,94,.3);font-size:14px;line-height:1.8}.agr-c input{flex:none;width:20px;height:20px;margin-top:3px;accent-color:var(--acc)}.agr-c a{color:var(--acc2);text-decoration:underline}.agr-s .btn:disabled{opacity:.4}.inv{border-color:rgba(245,198,106,.3);background:linear-gradient(160deg,rgba(245,198,106,.08),var(--s1) 60%)}.inv-s{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.inv-s>div{background:rgba(var(--inkc),.04);border:1px solid var(--ln);border-radius:14px;padding:10px;text-align:center}.inv-s b{display:block;font:700 22px M,sans-serif;color:#F5C66A}.inv-s small{font-size:12px;color:var(--mut)}.stg{padding:14px;margin:0 0 8px}.stg-r{display:flex;align-items:center;gap:12px}.stg-r b,.stg-t b{display:block;font-size:15px}.stg-r small,.stg-t small{display:block;font-size:12.5px;color:var(--mut);margin-top:2px}.stg-i{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(216,174,94,.16);color:var(--acc2)}.stg-i.g{background:rgba(245,198,106,.14);color:#F5C66A}.stg-t{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln)}.stg-t:last-child{border-bottom:0}.sw{appearance:none;-webkit-appearance:none;flex:none;width:46px;height:28px;border-radius:14px;background:#333336;position:relative;transition:background .2s;margin:0}.sw:after{content:'';position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}.sw:checked{background:var(--up)}.sw:checked:after{transform:translateX(-18px)}.sale{display:inline-block;margin-bottom:8px;padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:700;color:#1A1405;background:linear-gradient(90deg,#F5C66A,#FFE3A1);box-shadow:0 6px 18px -8px rgba(245,198,106,.8);animation:salep 2.4s ease-in-out infinite}@keyframes salep{50%{transform:scale(1.05)}}.prp{display:flex;align-items:baseline;justify-content:center;gap:10px;direction:ltr}.prp b{font:700 32px M,sans-serif;color:#F5C66A}.prp s{font:600 18px M,sans-serif;color:var(--mut);text-decoration-thickness:2px}.prx-h{padding:12px 16px 6px;border-top:1px solid var(--ln)}.prx-h span{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#1A1405;background:linear-gradient(90deg,#F5C66A,#FFE3A1);padding:4px 10px;border-radius:999px}.prx{position:relative;background:linear-gradient(90deg,rgba(245,198,106,.10),rgba(245,198,106,.02));border-right:3px solid #F5C66A;overflow:hidden;animation:prxin .5s ease both}.prx:after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,227,161,.13) 50%,transparent 70%);transform:translateX(100%);animation:prxsh 3.2s ease-in-out infinite}@keyframes prxsh{0%,60%{transform:translateX(100%)}100%{transform:translateX(-100%)}}@keyframes prxin{from{opacity:0;transform:translateY(6px)}}.prx>span{display:flex;align-items:center;gap:10px}.prx em{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:rgba(245,198,106,.16);color:#F5C66A;font-style:normal}.prx b{display:block;font-size:15px;color:#FFE3A1}.prx small{display:block;font-size:12px;color:var(--mut);margin-top:2px}.soon{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;color:#F5C66A;border:1px solid rgba(245,198,106,.45);background:rgba(245,198,106,.08)}[data-course]{cursor:pointer}.mnu{padding-top:10px}.mnu-g{display:block;width:40px;height:5px;border-radius:3px;background:rgba(var(--inkc),.18);margin:0 auto 14px}.mnu-i{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;margin-bottom:6px;background:rgba(var(--inkc),.03);border:1px solid var(--ln);color:var(--ink)}.mnu-i>span{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(216,174,94,.16);color:var(--acc2)}.mnu-i b{display:block;font-size:15.5px}.mnu-i small{display:block;font-size:12.5px;color:var(--mut);margin-top:2px}.mnu-i.g{border-color:rgba(245,198,106,.4);background:linear-gradient(90deg,rgba(245,198,106,.12),rgba(245,198,106,.02))}.mnu-i.g>span{background:rgba(245,198,106,.16);color:#F5C66A}.mnu-i.g b{color:#FFE3A1}.fg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;background:var(--s2);border-radius:12px;padding:4px}
.seg button{height:40px;border-radius:9px;font-weight:600;font-size:13px;color:var(--mut)}
.seg button[aria-pressed=true]{background:rgba(var(--inkc),.1);color:var(--ink)}
.seg button.b[aria-pressed=true]{background:rgba(45,212,160,.16);color:var(--up)}
.seg button.s[aria-pressed=true]{background:rgba(240,80,110,.16);color:var(--dn)}
.form{display:flex;flex-direction:column;gap:12px;padding:16px}
.msg{font-size:13.5px;min-height:18px}
.mini{height:34px;padding:0 12px;border-radius:10px;font-size:13px;font-weight:600;background:var(--s2);border:1px solid var(--ln)}
.plan{width:100%;text-align:right;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:4px;background:var(--s1);border:1.5px solid var(--ln)}
.plan[aria-pressed=true]{border-color:var(--acc);background:linear-gradient(160deg,rgba(216,174,94,.16),var(--s1))}
.plan span{font-size:13.5px;color:var(--mut)}
.fine{font-size:13px;color:var(--dim);line-height:1.9;text-align:center;margin-top:16px}
.note{display:flex;gap:10px;align-items:flex-start;background:rgba(245,184,74,.07);border:1px solid rgba(245,184,74,.18);border-radius:14px;padding:12px;font-size:13.5px;line-height:1.85;margin-bottom:4px}
.stp2{display:flex;gap:12px;align-items:flex-start}.stp2 .n{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:rgba(216,174,94,.16);color:var(--acc2);font:700 13px M,sans-serif;flex:none;margin-top:2px}.stp2 b{display:block;font-size:14px}.stp2 small{display:block;font-size:13px;color:var(--mut);line-height:1.7}
.wn{display:flex;gap:12px;padding:14px;border-bottom:1px solid var(--ln)}.nl>.wn:last-child{border-bottom:0}.wt{width:76px;height:76px;border-radius:16px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:inset 0 1px 0 rgba(var(--inkc),.25)}.wt small{font-size:11.5px;color:rgba(var(--inkc),.9);font-weight:600;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wb{flex:1}.wc2{font-size:13px;font-weight:600}.wb b{display:block;font-size:14.5px;line-height:1.7;margin-top:2px}.wb p{margin:4px 0 4px;font-size:13px;line-height:1.85;color:#C5CBE6}.wb small{font-size:13px}
.tfc{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:6px;background:rgba(var(--inkc),.08);font:600 12.5px M,sans-serif;color:var(--mut);vertical-align:2px}
.anx{padding:16px;position:relative;overflow:hidden}
.anx::before{content:"";position:absolute;inset:-40% -20% auto;height:220px;background:radial-gradient(50% 60% at 50% 50%,rgba(216,174,94,.18),transparent 70%);pointer-events:none}
.shot{display:block;position:relative;margin:14px -4px 0;border-radius:16px;overflow:hidden;border:1px solid var(--ln);background:#fff;box-shadow:0 18px 40px -22px rgba(0,0,0,.9)}
.shot img{display:block;width:100%;height:auto;max-height:260px;object-fit:cover;object-position:right center;transition:transform .5s ease}
.shot:active img{transform:scale(1.02)}
.shot.lk img{filter:blur(14px) saturate(.7);transform:scale(1.08)}
.shotlk{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(11,11,14,.55);color:#fff;font-size:14px}
.zoom{position:absolute;bottom:8px;left:8px;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:9px;background:rgba(11,11,14,.75);color:#fff;font-size:13px;backdrop-filter:blur(6px)}
.lad{position:relative;height:270px;margin:16px 0 4px;border-radius:16px;background:linear-gradient(180deg,rgba(240,80,110,.06),rgba(var(--inkc),.015) 50%,rgba(45,212,160,.06));border:1px solid var(--ln);overflow:hidden}
.lrow{position:absolute;left:0;right:0;height:0;direction:ltr;animation:fadeIn .5s both}.lrow i{position:absolute;left:0;right:0;top:0;border-top:1px dashed;opacity:.55}

.lp{position:absolute;left:10px;bottom:3px;font:700 13px M,sans-serif}
.ll{position:absolute;right:10px;bottom:3px;direction:rtl;unicode-bidi:isolate;font-size:12.5px;line-height:1.4;color:var(--mut);white-space:nowrap;max-width:34%;overflow:hidden;text-overflow:ellipsis}
.lnow{position:absolute;left:10px;transform:translateY(-50%);display:flex;align-items:center;gap:6px;z-index:2}
.lnow span{font:700 13.5px M,sans-serif;background:#fff;color:#121215;border-radius:8px;padding:3px 8px;box-shadow:0 0 0 4px rgba(var(--inkc),.12),0 0 18px rgba(var(--inkc),.45);animation:pulse 2s ease-in-out infinite}
.lnow small{font-size:12px;color:var(--ink)}
@keyframes pulse{50%{box-shadow:0 0 0 7px rgba(var(--inkc),.04),0 0 26px rgba(var(--inkc),.3)}}
@keyframes fadeIn{from{opacity:0;transform:translateX(12px)}}
.lpath{position:absolute;inset:0;width:100%;height:100%;z-index:1}
.lpath{clip-path:inset(0 100% 0 0);animation:draw 1.6s .7s cubic-bezier(.2,.8,.2,1) forwards}.lpath path{filter:drop-shadow(0 0 6px rgba(216,174,94,.8))}
@keyframes draw{to{clip-path:inset(0 0 0 0)}}
.lhead{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:var(--acc);display:grid;place-items:center;z-index:2;box-shadow:0 0 16px rgba(216,174,94,.9);animation:fadeIn .4s 2.1s both}
.scn{display:grid;gap:8px;margin-top:12px}
.scn>div{border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.85}
.scn small{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;margin-bottom:2px}
.sc1{background:rgba(45,212,160,.08);border:1px solid rgba(45,212,160,.2)}.sc1 small{color:var(--up)}
.sc2{background:rgba(240,80,110,.08);border:1px solid rgba(240,80,110,.2)}.sc2 small{color:var(--dn)}
.viz{margin:14px -4px 6px;border-radius:18px;overflow:hidden;border:1px solid rgba(var(--inkc),.06);background:#07090F;direction:ltr}.viz svg{display:block}.viz text{font-family:M,sans-serif}.viz text[font-family=K]{font-family:M,sans-serif}.vdraw{stroke-dasharray:1;stroke-dashoffset:1;animation:vd 1.8s .4s cubic-bezier(.3,.7,.2,1) forwards}@keyframes vd{to{stroke-dashoffset:0}}.vpop{opacity:0;animation:vin .5s 1.9s forwards}@keyframes vin{to{opacity:1}}.vpulse{transform-box:fill-box;transform-origin:center;opacity:0;animation:vp 2s 2.2s ease-out infinite}@keyframes vp{0%{transform:scale(.6);opacity:.35}100%{transform:scale(1.8);opacity:0}}.qhead{padding:14px 16px 6px;margin-bottom:12px}.qtop{display:flex;align-items:center;justify-content:space-between}.qtop b{font-size:17px}.live{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--up)}.live i{width:7px;height:7px;border-radius:50%;background:var(--up);animation:blink 1.4s infinite}.tvq{min-height:84px;direction:ltr;color-scheme:light}.tvq iframe{color-scheme:normal}.tfchips{display:flex;gap:3px;background:var(--s1);border:1px solid var(--ln);border-radius:14px;padding:4px;margin-bottom:12px}.tfchips button{flex:1 1 auto;padding:0 5px;white-space:nowrap;height:36px;border-radius:10px;font-size:12px;font-weight:600;color:var(--mut)}.tfchips button[aria-pressed=true]{background:rgba(216,174,94,.22);color:#fff}.chwrap{position:relative}.fsb{position:absolute;top:10px;left:10px;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:rgba(11,11,14,.75);border:1px solid var(--ln);z-index:3}.fsx{display:none}.chwrap.fs{position:fixed;inset:0;z-index:60;background:var(--bg);padding:calc(env(safe-area-inset-top,0px) + 8px) 8px calc(env(safe-area-inset-bottom,0px) + 8px)}.chwrap.fs .tvc{height:100%;min-height:0;border-radius:14px}.chwrap.fs .fsb{display:none}.chwrap.fs .fsx{display:grid;place-items:center;position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);left:16px;width:40px;height:40px;border-radius:12px;background:rgba(11,11,14,.85);border:1px solid var(--ln);z-index:3}.lvchips{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lvc{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:14px;background:var(--s1);border:1px solid var(--ln)}.lvc b{font:700 18px M,sans-serif}.lvc small{font-size:12.5px;color:var(--mut)}.lvc.r{border-color:rgba(240,80,110,.3);background:linear-gradient(160deg,rgba(240,80,110,.10),var(--s1))}.lvc.r b{color:var(--dn)}.lvc.s{border-color:rgba(45,212,160,.3);background:linear-gradient(160deg,rgba(45,212,160,.10),var(--s1))}.lvc.s b{color:var(--up)}.lvc.g{border-color:rgba(245,198,106,.35);background:linear-gradient(160deg,rgba(245,198,106,.12),var(--s1))}.lvc.g b{color:#F5C66A}.mylv{display:flex;align-items:center;gap:10px;margin-top:14px;padding:14px 16px;border-radius:14px;background:rgba(216,174,94,.12);border:1px solid rgba(216,174,94,.3);font-size:13.5px;color:var(--acc2)}.ax{position:relative;overflow:hidden;border-radius:24px;background:linear-gradient(165deg,#1E1E21 0%,#0F0F12 62%);border:1px solid rgba(245,198,106,.2);padding:18px}.ax:before{content:'';position:absolute;top:-120px;right:-110px;width:300px;height:300px;background:radial-gradient(circle,rgba(245,198,106,.2),transparent 65%);pointer-events:none}.axw{position:absolute;left:-36px;bottom:60px;width:220px;opacity:.05;pointer-events:none}.axh{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px}.axt{display:block;font-size:22px;font-weight:700;line-height:1.3}.axs{display:block;font-size:13px;color:var(--mut)}.axhero{position:relative;margin-top:16px;padding:16px;border-radius:18px;background:rgba(245,198,106,.07);border:1px solid rgba(245,198,106,.25)}.axhero small{font-size:13.5px;font-weight:600;color:#E9D3A0}.axbig{font:800 52px/1.1 M,sans-serif;color:#F5C66A;letter-spacing:-1.5px;margin-top:6px;text-align:right}.axhero p{margin:6px 0 0;font-size:13.5px;color:var(--mut);line-height:1.8}.axt2{display:block}.axs{white-space:nowrap}.axhero p b{color:var(--ink);font:700 13.5px M,sans-serif}.axtiles{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin-top:10px}.axtiles>div{background:rgba(var(--inkc),.035);border:1px solid var(--ln);border-radius:14px;padding:11px 10px}.axtiles small{display:block;font-size:12.5px;color:var(--mut);white-space:nowrap}.axtiles b{display:block;font:700 18px M,sans-serif;margin-top:4px;text-align:right}.axr{position:relative;margin:26px 6px 0;height:58px}.axbar{position:absolute;top:22px;left:0;right:0;height:10px;border-radius:6px;background:linear-gradient(90deg,var(--dn) 0%,#6E7898 25%,var(--up) 50%,#9FD9A8 70%,#F5C66A 100%)}.axbar.rev{background:linear-gradient(90deg,#F5C66A 0%,#9FD9A8 30%,var(--up) 50%,#6E7898 75%,var(--dn) 100%)}.axm{position:absolute;top:-6px;transform:translateX(-50%);text-align:center;color:var(--up);font-size:12.5px;font-weight:600;white-space:nowrap}.axm i{display:block;width:2px;height:20px;margin:0 auto;background:currentColor}.axn{position:absolute;top:15px;transform:translateX(-50%);text-align:center}.axn em{display:block;width:18px;height:18px;border-radius:50%;background:#fff;margin:0 auto;box-shadow:0 0 0 6px rgba(var(--inkc),.15)}.axn span{display:block;margin-top:3px;background:#fff;color:#101013;font:800 13px M,sans-serif;padding:3px 8px;border-radius:8px}.axe{display:flex;justify-content:space-between;font:700 13.5px M,sans-serif;margin:2px 2px 0}.axrows{position:relative;margin-top:14px;border-top:1px solid var(--ln)}.axrow{display:flex;gap:12px;align-items:flex-start;padding:13px 0;border-bottom:1px solid var(--ln);font-size:14px;line-height:1.95;color:#D7DCF3}.axrow:last-child{border-bottom:0;padding-bottom:0}.axk{flex:none;height:28px;padding:0 10px;border-radius:9px;display:grid;place-items:center;font-size:12.5px;font-weight:700;margin-top:2px}.k0{background:rgba(216,174,94,.16);color:var(--acc2)}.k1{background:rgba(45,212,160,.14);color:var(--up)}.k2{background:rgba(240,80,110,.14);color:var(--dn)}.axc{position:relative;margin:16px -6px 0}.axch{border-radius:18px;background:linear-gradient(180deg,rgba(10,10,13,.75),rgba(10,10,13,.35));border:1px solid rgba(var(--inkc),.06);padding:12px 6px 4px;direction:ltr}.axch svg{display:block}.axch text{font-family:M,sans-serif}.axch text[font-family=K]{font-family:M,sans-serif}.axct{display:flex;justify-content:space-between;align-items:center;padding:0 8px 2px;font:600 11.5px M,sans-serif;letter-spacing:.14em;color:#7D87B0}.axlv{display:inline-flex;align-items:center;gap:6px;letter-spacing:0;font:600 12px K,M,sans-serif;color:var(--mut);direction:rtl}.axlv i{width:7px;height:7px;border-radius:50%;background:var(--up);animation:blink 1.4s infinite}.axlv b{font:700 12px M,sans-serif}.cdl{transform-box:fill-box;transform-origin:50% 100%;animation:cgrow .55s cubic-bezier(.2,.8,.2,1) both}@keyframes cgrow{from{transform:scaleY(.1);opacity:0}}.axp{animation:pdash 1.2s linear infinite}@keyframes pdash{from{stroke-dashoffset:20}}.axpu{opacity:.22;transform-box:fill-box;transform-origin:center;animation:ppulse 2s ease-out infinite}.axpu.w{opacity:.2}@keyframes ppulse{0%{transform:scale(.5);opacity:.45}100%{transform:scale(1.7);opacity:0}}.axtiles .gt{border-color:rgba(245,198,106,.35);background:linear-gradient(160deg,rgba(245,198,106,.14),rgba(var(--inkc),.02))}.axtiles .gt b{color:#F5C66A}.axnote{position:relative;display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:13px;color:var(--mut)}.axnote b{color:var(--ink);font:700 13px M,sans-serif}.app::before{content:'';position:absolute;left:-30%;right:-30%;top:-10%;height:120vh;pointer-events:none;z-index:0;background:radial-gradient(35% 25% at 20% 20%,rgba(216,174,94,.16),transparent 70%),radial-gradient(30% 22% at 80% 45%,rgba(245,198,106,.07),transparent 70%),radial-gradient(35% 25% at 30% 80%,rgba(45,212,160,.07),transparent 70%);animation:aur 22s ease-in-out infinite alternate}@keyframes aur{from{transform:translate3d(-6%,-2%,0) rotate(-4deg)}to{transform:translate3d(6%,4%,0) rotate(4deg)}}.view{position:relative;z-index:1}.tab a{position:relative;transition:color .25s}.tab a[aria-current=page]{background:linear-gradient(180deg,rgba(216,174,94,.22),rgba(216,174,94,.06))}.tab a[aria-current=page] svg{animation:tpop .45s cubic-bezier(.3,1.6,.5,1) both;filter:drop-shadow(0 0 8px rgba(230,255,122,.7))}@keyframes tpop{from{transform:translateY(4px) scale(.8)}}.tab a[aria-current=page]::after{content:'';position:absolute;top:-8px;left:30%;right:30%;height:3px;border-radius:0 0 4px 4px;background:var(--acc2);box-shadow:0 0 12px var(--acc2)}.mq{min-height:200px}.qgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.qc{position:relative;overflow:hidden;display:block;background:linear-gradient(160deg,var(--s2),var(--s1));border:1px solid var(--ln);border-radius:20px;padding:13px 13px 12px;min-height:128px;animation:qin .5s cubic-bezier(.2,.8,.2,1) both;transition:transform .15s}.qc:active{transform:scale(.97)}@keyframes qin{from{opacity:0;transform:translateY(10px)}}.qc.big{grid-column:span 2;min-height:150px;border-color:rgba(245,198,106,.28);background:linear-gradient(160deg,rgba(245,198,106,.10),var(--s1) 55%)}.qtop2{display:flex;align-items:center;gap:10px;position:relative;z-index:1}.qic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;font:800 14px M,sans-serif;flex:none}.qnm b{display:block;font-size:15px;font-weight:700;line-height:1.3}.qnm small{font:600 11px M,sans-serif;color:#7D87B0;letter-spacing:.05em}.qpr{position:relative;z-index:1;font:700 21px M,sans-serif;margin-top:12px;letter-spacing:-.4px;text-align:right}.qc.big .qpr{font-size:30px;margin-top:10px}.qch{position:relative;z-index:1;display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 8px;border-radius:8px;font:700 12px M,sans-serif;margin-top:6px}.qch.u{background:rgba(45,212,160,.14);color:var(--up)}.qch.d{background:rgba(240,80,110,.14);color:var(--dn)}.qsp{position:absolute;left:0;bottom:0;width:62%;height:46px;opacity:.95}.qc.big .qsp{width:100%;height:64px;opacity:.55}.qc.sk{min-height:128px;background:linear-gradient(100deg,var(--s1) 30%,var(--s2) 50%,var(--s1) 70%);background-size:200% 100%;animation:skel 1.4s linear infinite}.qc.sk.big{min-height:150px}@keyframes skel{to{background-position:-200% 0}}.qfoot{text-align:center;font-size:12px;color:#7D87B0;margin-top:10px}
.bell{position:relative}.bell i{position:absolute;top:8px;right:9px;width:9px;height:9px;border-radius:50%;background:var(--dn);box-shadow:0 0 0 2px var(--bg)}
.pcd{display:flex;align-items:center;gap:12px;padding:14px;margin:4px 0 6px;border-color:rgba(216,174,94,.35)}.pcd b{display:block;font-size:15px}.pcd small{display:block;font-size:12.5px;color:var(--mut);line-height:1.7;margin-top:2px}
.pcd-i{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(216,174,94,.18);color:#F3D898}.pcd.on .pcd-i{background:rgba(45,212,160,.14);color:var(--up)}
.btn.sm{height:36px;padding:0 14px;font-size:13px;flex:none;width:auto}
.inb{display:flex;gap:12px;padding:13px 0;border-bottom:1px solid var(--ln);color:inherit}.inb:last-child{border-bottom:0}.inb{position:relative}.inb-x{position:absolute;left:0;top:12px;min-width:30px;height:30px;padding:0 8px;border-radius:99px;border:0;background:rgba(240,98,110,.14);color:#E88770;font:400 12px K,sans-serif;display:grid;place-items:center}.inb-x.sure{background:#E88770;color:#fff}.inb>div{flex:1;min-width:0}
.inb-i{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(216,174,94,.14);color:#F3D898}.inb.k-quote .inb-i{background:rgba(245,198,106,.14);color:#F5C66A}.inb.k-news .inb-i{background:rgba(77,195,255,.12);color:#6CCBFF}
.inb-k{font-size:12px;color:var(--mut);font-weight:600}.inb b{display:block;margin-top:6px;font-size:15px;line-height:1.5}.inb p{margin:4px 0 0;font-size:13.5px;line-height:1.8;color:#C3C9E0}
.calc{padding:14px}.crow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.crow label{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--mut)}
.crow .in{height:44px;padding:0 10px;border-radius:12px;background:var(--s2);border:1px solid var(--ln);color:var(--ink);font:600 15px M,sans-serif;width:100%;min-width:0}
.cout{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.cout>div{background:rgba(0,0,0,.22);border-radius:12px;padding:10px 12px}.cout small{display:block;font-size:11.5px;color:var(--mut);line-height:1.6}.cout b{display:block;font:700 19px M,sans-serif;margin-top:4px}.cout b span{font:600 12px M,sans-serif}
.cout>div:first-child{grid-column:span 2;border:1px solid rgba(245,198,106,.25);background:rgba(245,198,106,.07)}.cout>div:first-child b{font-size:24px;color:#F5C66A}
.cnote{display:block;margin-top:10px;font-size:11.5px;color:var(--dim);line-height:1.7}
.obw{position:fixed;inset:0;z-index:90;background:rgba(4,6,16,.72);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .35s}.obw.on{opacity:1}
.obs{position:relative;width:100%;max-width:440px;margin:0 10px 14px;padding:28px 20px 18px;border-radius:26px;background:linear-gradient(170deg,#222225,#101014 60%);border:1px solid rgba(216,174,94,.35);text-align:center;transform:translateY(30px);transition:transform .45s cubic-bezier(.2,.8,.2,1)}.obw.on .obs{transform:none}
.obi{width:76px;height:76px;margin:4px auto 16px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(145deg,#F3D898,#BFE51F);color:#0C1003;box-shadow:0 14px 40px -10px rgba(216,174,94,.8)}
.obs b{display:block;font-size:20px;line-height:1.5}.obs p{margin:10px 0 0;font-size:14px;line-height:1.9;color:#C3C9E0}
.obd{display:flex;justify-content:center;gap:6px;margin:18px 0 16px}.obd i{width:7px;height:7px;border-radius:4px;background:rgba(var(--inkc),.2);transition:width .3s}.obd i.on{width:22px;background:var(--acc)}
.obs .btn{width:100%}
.strip{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:16px;margin:0 -16px;padding:2px 16px 6px;scrollbar-width:none}.strip::-webkit-scrollbar{display:none}
.sti{flex:none;width:136px;scroll-snap-align:start;display:block;background:linear-gradient(160deg,var(--s2),var(--s1));border:1px solid var(--ln);border-radius:18px;padding:11px 12px 12px;animation:qin .5s cubic-bezier(.2,.8,.2,1) both}
.sti.sk{height:104px;background:linear-gradient(100deg,var(--s1) 30%,var(--s2) 50%,var(--s1) 70%);background-size:200% 100%;animation:skel 1.4s linear infinite}
.stt{display:flex;align-items:center;gap:8px}.stt b{font-size:14px;font-weight:700}
.sic{width:28px!important;height:28px!important;min-height:0!important;padding:0!important;border-radius:9px;flex:none;display:grid;place-items:center;overflow:hidden;background-size:cover;background-position:center}
.sic svg{width:20px;height:20px}.sic.bar{background:radial-gradient(circle at 30% 25%,rgba(var(--inkc),.12),rgba(var(--inkc),.03));border:1px solid rgba(var(--inkc),.08)}.sic.bar.g{background:radial-gradient(circle at 30% 25%,rgba(245,198,106,.28),rgba(245,198,106,.06))}.sic.fl{box-shadow:inset 0 0 0 1px rgba(var(--inkc),.15)}.sic.duo{position:relative;background:none}.sic.duo i{position:absolute;width:20px;height:20px;border-radius:50%;background-size:cover;background-position:center;border:1.5px solid var(--s1)}.sic.duo i:first-child{top:0;right:0}.sic.duo i:last-child{bottom:0;left:0}
.stv{font:700 17px M,sans-serif;margin-top:10px;text-align:right;letter-spacing:-.3px}
.sti .qch{height:22px;font-size:11px;margin-top:6px;padding:0 7px}.qch.z{background:rgba(var(--inkc),.05);color:var(--mut)}
.seg2{display:flex;gap:4px;background:var(--s1);border:1px solid var(--ln);border-radius:14px;padding:4px;margin:2px 0 14px}
.seg2 button{flex:1;height:40px;border:0;border-radius:10px;background:none;color:var(--mut);font:700 14.5px K,M,sans-serif;cursor:pointer}
.seg2 button[aria-pressed=true]{background:var(--acc);color:#0C1003}
.qnm small.dly{display:block;font:600 10.5px K,M,sans-serif;color:#E8B04B;margin-top:2px;white-space:nowrap}
.pgrid{margin-top:10px}
.qc.pc{min-height:0;border-color:rgba(245,198,106,.22);background:linear-gradient(160deg,rgba(245,198,106,.07),var(--s1) 60%)}
.qc.pc .qpr{font-size:19px}
.qc.pc .iqt{display:block;margin-top:6px;font-size:11.5px;color:#8D96BC}
.qc.pc .iqt b{color:#E6E9F5;font:700 12px M,sans-serif}
.pgrid .qc.pc:nth-child(odd):last-child{grid-column:span 2}
.ibx{padding:4px 16px}
.nt{padding:12px 0;border-bottom:1px solid var(--ln)}.nt:last-child{border-bottom:0}
.nth{display:flex;align-items:center;justify-content:space-between;gap:8px}
.nth .wago{margin-top:0;white-space:nowrap;flex:none}
.ntk{flex:none;display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:8px;font-size:12px;font-weight:700;background:rgba(216,174,94,.14);color:#F3D898}
.ntk.k-news{background:rgba(77,195,255,.12);color:#6CCBFF}.ntk.k-plan{background:rgba(245,198,106,.14);color:#F5C66A}
.nt b{display:block;margin-top:8px;font-size:15px;line-height:1.5}
.nt p{margin:4px 0 0;font-size:13.5px;line-height:1.8;color:#C3C9E0}.axlk{position:relative}.axlk .axch{filter:saturate(.9)}.axlock{position:absolute;inset:auto 0 0 0;top:40%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:linear-gradient(180deg,transparent,rgba(10,10,13,.92) 45%);border-radius:0 0 18px 18px;font-size:14px;color:#fff}.axlock span{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:rgba(216,174,94,.25);border:1px solid rgba(230,255,122,.5);box-shadow:0 0 24px rgba(216,174,94,.5)}.axtiles.blur b{filter:blur(6px);opacity:.7}#splash{position:fixed;inset:0;z-index:100;display:grid;place-items:center;align-content:center;gap:16px;background:#09090C;transition:opacity .55s ease,visibility .55s}#splash.out{opacity:0;visibility:hidden}#splash .spg{position:absolute;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(245,198,106,.22),rgba(216,174,94,.10) 45%,transparent 70%);animation:spg 1.8s ease-out both}@keyframes spg{from{transform:scale(.4);opacity:0}}#splash img{position:relative;width:96px;height:106px;object-fit:contain;animation:spl .9s cubic-bezier(.2,1.4,.4,1) both;filter:drop-shadow(0 0 22px rgba(245,198,106,.45))}@keyframes spl{from{transform:scale(.5) rotate(-8deg);opacity:0}}#splash .spw{position:relative;display:flex;gap:10px;font:800 26px M,sans-serif;letter-spacing:.1em;color:#F5D58A}#splash .spw span{animation:spw .5s ease-out both}@keyframes spw{from{opacity:0;transform:translateY(10px);filter:blur(4px)}}#splash .spl{position:relative;width:120px;height:3px;border-radius:3px;background:rgba(var(--inkc),.08);overflow:hidden}#splash .spl i{position:absolute;inset:0;background:linear-gradient(90deg,#D8AE5E,#F5C66A);transform-origin:left;animation:spb 1.4s .2s ease-in-out both}@keyframes spb{from{transform:scaleX(0)}}.rsh{position:relative;overflow:hidden;border-radius:24px;padding:18px;background:linear-gradient(165deg,#1E1E21,#0F0F12 65%);border:1px solid rgba(245,198,106,.18)}.rings{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rg{position:relative;text-align:center}.rg svg{width:118px;height:118px;display:block;margin:0 auto}.rga{animation:rga 1.2s cubic-bezier(.2,.8,.2,1) both}@keyframes rga{from{stroke-dasharray:0 var(--c)}}.rgv{position:absolute;top:0;left:0;right:0;height:118px;display:grid;place-items:center}.rgv b{font:800 24px M,sans-serif}.rgl b{display:block;font-size:14.5px;margin-top:6px}.rgl small{font-size:12.5px;color:var(--mut)}.rwk{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;padding:10px;border-radius:14px;background:rgba(var(--inkc),.04);font-size:13px;color:var(--mut)}.rwk span{margin-left:auto;color:var(--ink);font-weight:600}.rwk b{font:700 15px M,sans-serif;color:var(--ink)}.rwk small{margin-left:8px}.rdots{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:14px}.rdots i,.rdl i{width:14px;height:14px;border-radius:5px;display:inline-block;animation:qin .4s both}.rdots .h,.rdl .h{background:var(--up)}.rdots .m,.rdl .m{background:var(--dn)}.rdots .p,.rdl .p{background:var(--warn)}.rdl{display:flex;justify-content:center;gap:14px;margin-top:10px;font-size:12px;color:var(--mut)}.rdl span{display:inline-flex;align-items:center;gap:5px}.rdl i{width:10px;height:10px;animation:none}.rk{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;flex:none}.rk.hit{background:rgba(45,212,160,.14);color:var(--up)}.rk.miss{background:rgba(240,80,110,.14);color:var(--dn)}.rk.part{background:rgba(245,184,74,.14);color:var(--warn)}.prh{position:relative;text-align:center;padding:10px 0 18px}.prg{position:absolute;left:50%;top:-30px;width:340px;height:340px;transform:translateX(-50%);background:radial-gradient(circle,rgba(245,198,106,.25),rgba(216,174,94,.10) 45%,transparent 70%);pointer-events:none;animation:spg 1.6s ease-out both}.prh img{position:relative;width:78px;height:86px;object-fit:contain;filter:drop-shadow(0 0 20px rgba(245,198,106,.5));animation:spl .8s cubic-bezier(.2,1.4,.4,1) both}.prt{position:relative;font:800 30px M,sans-serif;letter-spacing:.06em;margin-top:8px;direction:ltr}.prt span{background:linear-gradient(90deg,#F5D58A,#F5C66A,#E0A84A);-webkit-background-clip:text;background-clip:text;color:transparent}.prh p{position:relative;margin:6px 0 0;color:var(--mut);font-size:14px}.prc{border-radius:20px;background:var(--s1);border:1px solid var(--ln);overflow:hidden}.prc-h,.prc-r{display:grid;grid-template-columns:1fr 58px 58px;align-items:center;gap:6px;padding:11px 14px}.prc-h{background:rgba(var(--inkc),.03);font-size:12.5px;color:var(--mut)}.prc-h b{text-align:center}.prc-h b.g{color:#F5C66A}.prc-r{border-top:1px solid var(--ln);font-size:13.5px}.prc-r i{justify-self:center;width:26px;height:26px;border-radius:8px;display:grid;place-items:center}.prc-r i.y{background:rgba(45,212,160,.12);color:var(--up)}.prc-r i.n{background:rgba(var(--inkc),.05);color:var(--dim)}.prc-r i.g{background:rgba(245,198,106,.16);color:#F5C66A}.shr{margin-top:14px;position:relative}.toast{position:fixed;left:50%;bottom:100px;transform:translateX(-50%);z-index:90;background:#262629;border:1px solid var(--ln);padding:10px 16px;border-radius:12px;font-size:13.5px}.igw{position:fixed;inset:0;z-index:80;background:rgba(3,5,15,0);display:flex;align-items:flex-end;justify-content:center;transition:background .35s}.igw.on{background:rgba(3,5,15,.6)}.igs{position:relative;width:100%;max-width:440px;margin:0 8px calc(env(safe-area-inset-bottom,0px) + 8px);padding:22px 18px 18px;border-radius:26px;background:linear-gradient(170deg,#242427,#131316);border:1px solid rgba(230,255,122,.3);text-align:center;transform:translateY(110%);transition:transform .45s cubic-bezier(.2,.9,.2,1)}.igw.on .igs{transform:none}.igs img{width:64px;height:64px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.4)}.igs>b{display:block;font-size:18px;margin-top:10px}.igs p{margin:6px 0 14px;color:var(--mut);font-size:13.5px;line-height:1.8}.igx{position:absolute;top:12px;left:12px;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(var(--inkc),.06)}.igst{display:flex;flex-direction:column;gap:8px;text-align:right}.igst>div{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(var(--inkc),.04);font-size:13.5px;flex-wrap:wrap}.igst .n{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--acc);color:#0C1003;font:700 12px M,sans-serif;flex:none}.igi{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:rgba(10,132,255,.18);color:#4DA3FF}.ig1{animation:igb 1.6s ease-in-out infinite}@keyframes igb{50%{transform:translateY(-4px)}}.igarr{margin-top:10px;color:#4DA3FF;animation:igb 1.2s ease-in-out infinite}.iqc{min-height:118px;border-color:rgba(46,158,91,.35);background:linear-gradient(160deg,rgba(46,158,91,.12),var(--s1) 60%)}.iqr{display:flex;align-items:center;justify-content:flex-start;gap:10px;position:relative;z-index:1;flex-direction:row-reverse;justify-content:flex-end}.iqr .qpr{margin-top:10px}.iqr .qch{margin-top:10px}.iqt{position:relative;z-index:1;display:block;font-size:12px;color:#7D87B0;margin-top:4px}.iqc .qsp{width:50%;height:56px}.iqc .qnm small{font:500 12px K,M,sans-serif;letter-spacing:0}.sup{border-radius:22px;padding:16px;background:linear-gradient(160deg,rgba(42,171,238,.12),var(--s1) 60%);border:1px solid rgba(42,171,238,.28)}.suph{display:flex;gap:12px;align-items:center}.supi{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(145deg,#37BBFE,#1D93D2);color:#fff;flex:none}.suph b{display:block;font-size:16px}.suph small{display:block;font-size:12.5px;color:var(--mut);line-height:1.7}.supl{display:flex;flex-direction:column;gap:6px;margin-top:12px}.supl a{display:flex;align-items:center;gap:10px;padding:12px;border-radius:14px;background:rgba(var(--inkc),.04);border:1px solid var(--ln);font-size:14px;transition:transform .15s}.supl a:active{transform:scale(.98)}.supl a span{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:rgba(42,171,238,.14);color:#4FC3F7;flex:none}.supl a i{margin-right:auto;color:var(--dim);transform:scaleX(-1);display:grid}.wago{display:inline-flex;align-items:center;gap:5px;margin-top:8px;height:24px;padding:0 9px;border-radius:8px;background:rgba(77,195,255,.12);color:#6CCBFF;font-size:12px;font-weight:600}.supb{display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 14px;border-radius:13px;background:linear-gradient(145deg,#37BBFE,#1D8FD0);color:#fff;font-size:13.5px;font-weight:700;flex:none;box-shadow:0 6px 18px -6px rgba(42,171,238,.8);animation:supg 2.6s ease-in-out infinite;transition:transform .15s}.supb:active{transform:scale(.95)}@keyframes supg{50%{box-shadow:0 6px 24px -2px rgba(42,171,238,.95)}}.wt.wf{position:relative;overflow:hidden;background-size:cover;background-position:center;justify-content:flex-end;padding-bottom:6px;box-shadow:inset 0 0 0 1px rgba(var(--inkc),.12)}.wt.wf::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(9,9,12,.78))}.wt.wf small{position:relative;text-shadow:0 1px 3px rgba(0,0,0,.6)}.wci{position:absolute;top:5px;right:5px;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.35)}.qic.bar{background:radial-gradient(circle at 30% 25%,rgba(var(--inkc),.12),rgba(var(--inkc),.03));border:1px solid rgba(var(--inkc),.08)}.qic.bar.g{background:radial-gradient(circle at 30% 25%,rgba(245,198,106,.28),rgba(245,198,106,.06))}.qic.fl{position:relative;background-size:cover;background-position:center;box-shadow:inset 0 0 0 1px rgba(var(--inkc),.15)}.qic.fl em{position:absolute;bottom:-5px;left:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:6px;background:#121215;border:1px solid rgba(var(--inkc),.2);font:800 10px/16px M,sans-serif;font-style:normal;color:#fff;text-align:center}.qic.duo{position:relative;background:none}.qic.duo i{position:absolute;width:26px;height:26px;border-radius:50%;background-size:cover;background-position:center;box-shadow:0 0 0 2px #101014}.qic.duo i:first-child{top:0;right:0}.qic.duo i:last-child{bottom:0;left:0}.unlock{display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:14px;background:var(--acc);color:#0C1003;font-weight:600;margin-top:14px}
.view.enter>*{animation:rise .5s cubic-bezier(.2,.8,.2,1) both}
.view.enter>*:nth-child(2){animation-delay:40ms}.view.enter>*:nth-child(3){animation-delay:80ms}.view.enter>*:nth-child(4){animation-delay:120ms}.view.enter>*:nth-child(5){animation-delay:160ms}.view.enter>*:nth-child(6){animation-delay:200ms}.view.enter>*:nth-child(7){animation-delay:240ms}.view.enter>*:nth-child(n+8){animation-delay:280ms}
@keyframes rise{from{opacity:0;transform:translateY(12px)}}
.shine{position:relative;overflow:hidden}.shine::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(var(--inkc),.28) 50%,transparent 70%);transform:translateX(-100%);animation:sh 3s 1.2s ease-in-out infinite}@keyframes sh{55%,100%{transform:translateX(100%)}}
.btn,.unlock,.ib,.plan,.mini,.tab a{transition:transform .15s ease}
.btn:active,.unlock:active,.ib:active,.plan:active,.mini:active,.tab a:active{transform:scale(.96)}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){*,*::before,*::after{animation:none!important;transition:none!important}}
.tv{color-scheme:light;border-radius:20px;overflow:hidden;border:1px solid var(--ln);background:var(--s1)}
.tvt{margin:10px -16px 0;border-radius:0;border-left:0;border-right:0;height:46px}
.tvc{height:calc(100svh - 250px);min-height:420px}
.tvfb{display:grid;place-items:center;height:100%;color:var(--mut);font-size:13.5px;text-align:center;padding:16px;line-height:1.9}
.light{display:flex;align-items:center;gap:12px;padding:14px;margin-top:14px}
.light .lamp{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center}
.light b{display:block;font-size:15px}.light small{display:block;font-size:13px;color:var(--mut)}
.lamp.g{background:radial-gradient(circle at 35% 30%,#9BFFD2,#2EE59D 55%,#0E8F5E);box-shadow:0 0 24px rgba(46,229,157,.6)}
.lamp.y{background:radial-gradient(circle at 35% 30%,#FFF0B8,#FFC857 55%,#B8861C);box-shadow:0 0 24px rgba(255,200,87,.55)}
.lamp.r{background:radial-gradient(circle at 35% 30%,#FFC2CE,#FF5C7A 55%,#B3203F);box-shadow:0 0 24px rgba(255,92,122,.6);animation:blink 1.4s ease-in-out infinite}
.lamp.x{background:radial-gradient(circle at 35% 30%,#C9D0EE,#6B76A8 60%,#3A4270)}
@keyframes blink{50%{box-shadow:0 0 6px rgba(255,92,122,.2)}}
.ppro{display:block;margin:12px 0 4px;padding:14px;border-radius:18px;border:1px solid rgba(216,174,94,.45);background:linear-gradient(150deg,rgba(216,174,94,.22),rgba(216,174,94,.06) 60%,var(--s1));box-shadow:0 10px 30px rgba(216,174,94,.15)}
.ppro-t{display:flex;align-items:flex-start;gap:10px}.ppro-t b{font-size:15px;line-height:1.7}
.ppro-i{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:var(--acc);color:#0C1003}
.ppro-ex{display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.25);font:600 13px M,sans-serif;color:var(--mut)}
.ppro-b{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:8px;background:rgba(45,212,160,.14);color:var(--up);font:600 13px K,M,sans-serif;filter:blur(3.5px)}
.ppro-f{display:flex;align-items:center;justify-content:space-between;margin-top:12px;font-size:13px;color:#F3D898}
.ppro-c{display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 12px;border-radius:10px;background:var(--acc);color:#0C1003;font-weight:700}
.pred{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}.pred .pill.pa{white-space:normal;height:auto;min-height:26px;padding:4px 10px;line-height:1.6;max-width:100%}
.rd{margin-top:8px;font-size:13px;line-height:1.8;color:#C9D3FF;background:rgba(12,12,15,.45);border-radius:12px;padding:8px 10px}
.acc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.acc .panel{padding:14px;text-align:center}
.acc b{display:block;font:600 30px M,sans-serif}
.acc small{font-size:13px;color:var(--mut)}
.wk{padding:18px;background:linear-gradient(145deg,#5B8CFF,#2F5BEA 40%,#6A2CF0);border:0;position:relative;overflow:hidden}
.wk::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(var(--inkc),.06) 0 2px,transparent 2px 14px);pointer-events:none}
.wk .row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px;position:relative}
.wk .row div{background:rgba(var(--inkc),.14);border-radius:14px;padding:10px}
.wk .row b{display:block;font:600 26px M,sans-serif}.wk .row small{font-size:13px;color:rgba(var(--inkc),.85)}
.badge{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:99px;font-size:13px;font-weight:700}
.hit{background:rgba(46,229,157,.16);color:var(--up)}.miss{background:rgba(255,92,122,.16);color:var(--dn)}.part{background:rgba(255,200,87,.16);color:var(--warn)}.pend{background:rgba(var(--inkc),.1);color:var(--mut)}
.symchips{display:flex;gap:8px;margin:4px 0 12px;overflow-x:auto;scrollbar-width:none}
.symchips button{flex:none;height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--ln);background:rgba(21,21,24,.45);font-size:13px;color:var(--mut);white-space:nowrap}
.symchips button[aria-pressed=true]{background:linear-gradient(180deg,#B08CFF,#8B5CF6 45%,#6A2CF0);color:#fff;border-color:transparent}
.demo{font-size:13px;color:var(--warn);text-align:center;margin-top:6px}

@font-face{font-family:K;src:url(px-600.woff2) format('woff2');font-weight:100 650;font-display:swap}
@font-face{font-family:K;src:url(px-700.woff2) format('woff2');font-weight:651 900;font-display:swap}
@font-face{font-family:M;src:url(px-400.woff2) format('woff2');font-weight:100 450;font-display:swap}
@font-face{font-family:M;src:url(px-500.woff2) format('woff2');font-weight:451 550;font-display:swap}
@font-face{font-family:M;src:url(px-600.woff2) format('woff2');font-weight:551 900;font-display:swap}
.wait{margin-top:14px;padding:26px 18px;border-radius:24px;border:1px dashed rgba(var(--inkc),.12);text-align:center;background:rgba(var(--inkc),.02)}
.wait b{display:block;font:400 17px K,sans-serif;margin-top:12px}.wait small{display:block;color:var(--mut);font-size:13px;margin-top:6px;line-height:1.8}
.wait-d{display:inline-flex;gap:6px}.wait-d i{width:8px;height:8px;border-radius:9px;background:var(--acc,#D8AE5E);animation:wd 1.2s infinite ease-in-out}.wait-d i:nth-child(2){animation-delay:.15s}.wait-d i:nth-child(3){animation-delay:.3s}
@keyframes wd{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}
.dc{--c:#7FD19B;position:relative;overflow:hidden;border-radius:24px;padding:16px;background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--c) 18%,transparent),transparent 60%),linear-gradient(165deg,#1C1C20,#0F0F12 70%);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
.dc.miss{--c:#E88770}.dc.part{--c:#2E9FD1}.dc.in{margin:10px 0 4px}
.dc-h{display:flex;align-items:center;gap:12px}.dc-s{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;background:var(--c);color:#0B0B0D;box-shadow:0 8px 24px color-mix(in srgb,var(--c) 40%,transparent);flex:none}
.dc-t{flex:1;min-width:0}.dc-t b{display:block;font:400 19px K,sans-serif;color:var(--c)}.dc-t small{display:block;color:var(--mut);font-size:13px;margin-top:2px}
.dc-p{text-align:center;padding:6px 12px;border-radius:16px;background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 30%,transparent)}.dc-p b{display:block;font:400 24px K,sans-serif;color:var(--c);line-height:1.1}.dc-p small{font-size:12px;color:var(--mut)}
.dc-r{display:flex;align-items:center;gap:10px;margin:16px 2px 4px}.dc-a{font-size:12.5px;color:#ddd;white-space:nowrap;text-align:center}.dc-a small{display:block;color:var(--mut);font-size:11.5px}
.dc-l{flex:1;height:2px;border-radius:2px;background:linear-gradient(270deg,rgba(var(--inkc),.15),var(--c));position:relative}.dc-l em{position:absolute;left:-4px;top:-4px;width:10px;height:10px;border-radius:9px;background:var(--c);box-shadow:0 0 12px var(--c)}
.dc-n{margin:12px 2px 0;font-size:14px;line-height:1.9;color:#d8d8dc;text-align:start}
.dc-d{margin-top:10px}.dc-d>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;height:40px;border-radius:14px;background:rgba(var(--inkc),.04);border:1px solid var(--ln);font-size:13.5px;color:#ccc}.dc-d>summary::-webkit-details-marker{display:none}
.dc-d[open]>summary{margin-bottom:10px}.dc-d>summary svg{transform:rotate(-90deg)}
.badge.op{background:rgba(216,174,94,.15);color:#F3D898}
html[dir=ltr] .dc-l{background:linear-gradient(90deg,rgba(var(--inkc),.15),var(--c))}html[dir=ltr] .dc-l em{left:auto;right:-4px}html[dir=ltr] .dc .axtiles b{text-align:left}
.stm{display:block;position:relative;overflow:hidden;border-radius:24px;padding:16px;background:radial-gradient(110% 80% at 0% 0%,rgba(245,198,106,.16),transparent 60%),linear-gradient(165deg,#1E1C18,#0F0F12 70%);border:1px solid rgba(245,198,106,.28);color:inherit;text-decoration:none}
.stm-top{display:flex;align-items:center;justify-content:space-between}.stm-b{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border-radius:99px;background:rgba(245,198,106,.12);color:#F5C66A;font:600 12.5px M,sans-serif;direction:ltr}
.stm-s{height:28px;line-height:28px;padding:0 12px;border-radius:99px;font-size:12.5px;color:#0B0B0D;background:#F5C66A;animation:stmP 2.4s ease-in-out infinite}.stm-s.on{animation:none}
@keyframes stmP{0%,100%{box-shadow:0 0 0 0 rgba(245,198,106,.45)}50%{box-shadow:0 0 0 8px rgba(245,198,106,0)}}
.stm-t{display:block;font:400 20px K,sans-serif;margin-top:14px;color:var(--ink)}.stm-d{margin:6px 0 0;font-size:13.5px;line-height:1.9;color:#c9c9ce;text-align:start}
.stm-c{position:relative;margin-top:12px;height:86px;border-radius:16px;background:rgba(var(--inkc),.025);border:1px solid var(--ln);overflow:hidden}.stm-g{position:absolute;inset:8px 0 0;width:100%;height:calc(100% - 8px)}
.stm-p{stroke-dasharray:420;stroke-dashoffset:420;animation:stmD 2.2s .3s ease-out forwards}@keyframes stmD{to{stroke-dashoffset:0}}
.stm-l{position:absolute;inset:0;display:grid;place-items:center;backdrop-filter:blur(2.5px);-webkit-backdrop-filter:blur(2.5px);color:#F5C66A;background:rgba(11,11,13,.25)}
.stm-l svg{width:38px;height:38px;padding:10px;border-radius:14px;background:rgba(11,11,13,.7);border:1px solid rgba(245,198,106,.35);box-sizing:border-box}
.stm-f{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}.stm-f span{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:32px;border-radius:12px;background:rgba(var(--inkc),.04);border:1px solid var(--ln);font-size:12px;color:#ddd;white-space:nowrap;padding:0 6px}.stm-f svg{color:#7FD19B;flex:none}
html[dir=ltr] .stm-g{transform:none}html[dir=rtl] .stm-g{transform:scaleX(1)}
.acat{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 6px}
.acat button{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 4px 10px;border-radius:20px;border:1px solid var(--ln);background:var(--s1);color:var(--mut);font:inherit;transition:background .25s,border-color .25s,transform .15s}
.acat button:active{transform:scale(.96)}
.acat b{font:400 14.5px K,sans-serif}
.acat-i{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font:700 15px M,sans-serif;color:#0B0B0D}
.c-mt{background:linear-gradient(145deg,#F7D58B,#C9973A)}.c-fx{background:linear-gradient(145deg,#7EE2A8,#2F9E63)}.c-cr{background:linear-gradient(145deg,#FFB86B,#E07A1F)}.c-st{background:linear-gradient(145deg,#7FE3D6,#1E9C90);color:#fff}
.acat button[aria-pressed=true]{background:linear-gradient(180deg,rgba(216,174,94,.28),rgba(216,174,94,.08));border-color:rgba(230,255,122,.55);color:#fff}
.acat em{position:absolute;top:6px;inset-inline-end:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--ind);color:#0C1003;font:600 11px M,sans-serif;font-style:normal;line-height:18px}
.wait.rx{display:flex;align-items:center;gap:12px;text-align:start;padding:16px}.wait.rx img{width:64px;height:76px;object-fit:contain;flex:none}.wait.rx b{margin-top:0;font-size:16px}
.lrd .coin{flex:none}
.ne.old{opacity:.92;background:linear-gradient(180deg,rgba(var(--inkc),.015),transparent)}
.ne.old .ne-n{color:#cfcfd4}
.ne-done{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:99px;background:rgba(var(--inkc),.07);color:#bdbdc4;font-size:12px}
.ne.r-hit{border-color:rgba(78,203,138,.35)!important}.ne.r-miss{border-color:rgba(240,98,110,.35)!important}
.nres{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:14px;text-align:start}
.nres.hit{background:rgba(78,203,138,.1);border:1px solid rgba(78,203,138,.3)}.nres.miss{background:rgba(240,98,110,.1);border:1px solid rgba(240,98,110,.3)}
.nres-i{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;flex:none;color:#0B0B0D}.nres.hit .nres-i{background:#7FD19B}.nres.miss .nres-i{background:#E88770}
.nres b{display:block;font:400 14.5px K,sans-serif}.nres.hit b{color:#7FD19B}.nres.miss b{color:#E88770}.nres small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
.lgb{font:600 12.5px M,sans-serif!important;color:var(--ink)}
.lgs{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:84px 20px 0;animation:in .2s both}
.lgs>div{width:100%;max-width:380px;padding:14px;border-radius:24px;background:#16161B;border:1px solid var(--ln2);box-shadow:0 24px 50px -20px #000}
.lgs b{display:block;font:400 16px K,sans-serif;margin:2px 4px 12px;text-align:start}
.dc-sh{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;margin-top:12px;border:0;border-radius:15px;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 70%,#fff));color:#06120B;font:400 15px K,sans-serif;box-shadow:0 10px 24px -12px var(--c)}
.dc-sh:disabled{opacity:.7}
.axc.tv{background:#fff!important;border-radius:16px;margin:14px -4px 0;overflow:hidden;position:relative}
.tvw{position:relative;direction:ltr}.tvw svg{display:block}.tvw text{font-family:-apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif}.tvw text[font-family^=K]{font-family:K,sans-serif}
.tvfs{position:absolute;left:8px;bottom:30px;width:30px;height:30px;border-radius:8px;border:1px solid #E0E3EB;background:rgba(var(--inkc),.9);color:#131722;display:grid;place-items:center}
.tvo{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.85);display:grid;place-items:center;animation:in .2s both}
.tvo-b{width:96vw;max-width:1000px;border-radius:12px;overflow:hidden;background:#fff}.tvo-b svg{display:block;width:100%;height:auto}
@media (orientation:portrait){.tvo-b{position:absolute;left:50%;top:50%;width:92vh;max-width:none;transform:translate(-50%,-50%) rotate(90deg)}}
.tvo-x{position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(var(--inkc),.15);color:#fff;display:grid;place-items:center}
.axc.tv .axlock{background:rgba(var(--inkc),.35)}
.hx{display:block;position:relative;overflow:hidden;margin-top:14px;padding:16px 16px 14px;border-radius:26px;color:inherit;background:radial-gradient(120% 90% at 100% 0%,rgba(245,198,106,.22),transparent 55%),radial-gradient(90% 80% at 0% 100%,rgba(216,174,94,.18),transparent 60%),linear-gradient(165deg,#17161A,#0C0C0F 70%);border:1px solid rgba(245,198,106,.25);box-shadow:0 20px 40px -24px rgba(245,198,106,.35)}
.hx-t{display:flex;align-items:center;justify-content:space-between}.hx-s{display:flex;align-items:center;gap:8px}.hx-s img{width:28px;height:28px;object-fit:contain}.hx-s b{font:400 17px K,sans-serif}.hx-s small{color:var(--mut);font:600 11.5px M,sans-serif;letter-spacing:.08em}
.hx-l{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#cfcfd4;padding:4px 10px;border-radius:99px;background:rgba(var(--inkc),.06)}.hx-l i{width:7px;height:7px;border-radius:9px;background:#7FD19B;box-shadow:0 0 0 0 rgba(78,203,138,.6);animation:hxp 1.8s infinite}
@keyframes hxp{0%{box-shadow:0 0 0 0 rgba(78,203,138,.55)}70%{box-shadow:0 0 0 8px rgba(78,203,138,0)}100%{box-shadow:0 0 0 0 rgba(78,203,138,0)}}
.hx-p{display:flex;align-items:center;gap:10px;margin-top:10px}.hx-p .v{font:400 44px K,sans-serif;line-height:1.05;color:var(--ink);letter-spacing:-.5px}.hx-p .v span{color:rgba(var(--inkc),.45);font-size:30px}
.hx-g{margin:8px -16px 0;height:70px}.hx-g .hsp-l{stroke-dasharray:900;stroke-dashoffset:900;animation:hsl 1.6s .2s ease-out forwards}@keyframes hsl{to{stroke-dashoffset:0}}.hx-g .hsp-d{animation:hxd 1.8s infinite}@keyframes hxd{50%{r:13;fill-opacity:.05}}
.hx-c{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.hx-c>div{padding:9px 8px;border-radius:14px;background:rgba(var(--inkc),.045);border:1px solid rgba(var(--inkc),.06);text-align:center}.hx-c small{display:block;font-size:11.5px;color:var(--mut)}.hx-c b{display:block;font:400 15.5px K,sans-serif;margin-top:3px;color:#F5D58A}
.tk{margin:12px -18px 0;overflow:hidden;direction:ltr;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}.tk:empty{display:none}
.tk-r{display:flex;width:max-content;gap:8px;animation:tkm 38s linear infinite;direction:ltr}@keyframes tkm{to{transform:translateX(-50%)}}@media (prefers-reduced-motion:reduce) and (min-width:99999px){.tk-r{animation:tkm 60s linear infinite!important}}
.tk-i{display:inline-flex;align-items:center;gap:7px;padding:8px 12px;border-radius:14px;background:var(--s1);border:1px solid var(--ln);white-space:nowrap;font-size:13px}.tk-i b{font:400 13px K,sans-serif;color:#ddd}.tk-i em{font-style:normal;font-size:12px}.tk-i em.up{color:var(--up)}.tk-i em.dn{color:var(--dn)}
.hx-l.off i{background:#77777F;animation:none}
.nx{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;color:inherit;background:linear-gradient(135deg,rgba(240,98,110,.16),rgba(240,98,110,.03) 60%),var(--s1);border:1px solid rgba(240,98,110,.3)}
.nx-i{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:rgba(240,98,110,.18);color:#FF8A94;flex:none}.nx-b{flex:1;min-width:0}.nx-b b{display:block;font:400 15px K,sans-serif;line-height:1.5}.nx-b small{color:var(--mut);font-size:12.5px}
.nx-c{display:flex;gap:5px}.nx-c span{display:flex;flex-direction:column;align-items:center;min-width:40px;padding:6px 4px;border-radius:12px;background:rgba(0,0,0,.35);border:1px solid rgba(var(--inkc),.07)}.nx-c b{font:400 18px K,sans-serif;color:var(--ink);line-height:1.1}.nx-c small{font-size:10px;color:var(--mut)}
.ha{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;color:inherit;background:var(--s1);border:1px solid var(--ln)}.ha .coin{flex:none}
.ha.hit{background:radial-gradient(100% 120% at 0% 50%,rgba(78,203,138,.18),transparent 60%),var(--s1);border-color:rgba(78,203,138,.35)}.ha.miss{border-color:rgba(240,98,110,.35)}.ha.open{background:radial-gradient(100% 120% at 0% 50%,rgba(216,174,94,.18),transparent 60%),var(--s1);border-color:rgba(230,255,122,.35)}
.ha-b{flex:1;min-width:0}.ha-b b{display:block;font:400 15.5px K,sans-serif}.ha-b small{display:flex;align-items:center;gap:6px;margin-top:5px;color:var(--mut);font-size:12.5px}.ha-b .pill{height:22px;font-size:11.5px}
.ha-r{text-align:center;padding:6px 10px;border-radius:14px;background:rgba(78,203,138,.12)}.ha-r b{display:block;font:400 22px K,sans-serif;color:#7FD19B;line-height:1.1}.ha-r small{font-size:11px;color:var(--mut)}.ha.miss .ha-r{background:rgba(240,98,110,.12)}.ha.miss .ha-r b{color:#E88770;font-size:15px}
.ha-r.op{background:rgba(216,174,94,.15)}.ha-r.op b{color:#E9FF8F;font-size:15px}
.prs{margin-top:10px;font-size:13.5px;line-height:1.8;text-align:center;border-radius:14px}.prs:empty{display:none}.prs.wait{padding:10px;background:rgba(216,174,94,.12);color:#EEFFA8}.prs.no{padding:10px;background:rgba(240,98,110,.12);color:#FF9AA3}.prs.ok{padding:10px;background:rgba(78,203,138,.12);color:#7FE0AE}
.pill.pb{height:28px;margin-top:0;overflow:visible;border-radius:999px;background:rgba(45,212,160,.12);color:var(--up)}.ha-b .pill.pb{height:22px}
.tic{position:absolute;top:12px;right:12px;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font:800 20px M,sans-serif;color:#1a1a1a;box-shadow:0 10px 18px -6px rgba(0,0,0,.6),inset 0 2px 3px rgba(var(--inkc),.6),inset 0 -3px 5px rgba(0,0,0,.25)}.tic.ag{background:radial-gradient(circle at 35% 30%,#fff,#C9CDD3 45%,#8E949C)}.tic.bt{background:radial-gradient(circle at 35% 30%,#FFD9A0,#F7931A 55%,#C76A00);color:#fff;font-size:24px}
.lq{position:relative;overflow:hidden;margin-top:12px;padding:16px;border-radius:24px;background:var(--s1);border:1px solid var(--ln)}
.lq.usd{background:radial-gradient(120% 90% at 100% 0%,rgba(78,203,138,.18),transparent 55%),linear-gradient(165deg,#141A16,#0C0D0F 70%);border-color:rgba(78,203,138,.25)}
.lq.gold{background:radial-gradient(120% 90% at 100% 0%,rgba(245,198,106,.22),transparent 55%),linear-gradient(165deg,#1A1712,#0C0C0F 70%);border-color:rgba(245,198,106,.28)}
.lq-h{display:flex;align-items:center;gap:10px}.lq-h>div{flex:1;min-width:0}.lq-h b{display:block;font:400 16.5px K,sans-serif}.lq-h small{display:block;font-size:12.5px;color:var(--mut)}
.lq-f{position:relative;width:44px;height:30px;flex:none}.lq-f i{position:absolute;top:0;width:28px;height:28px;border-radius:50%;background-size:cover;background-position:center;border:2px solid #111}.lq-f i:first-child{right:0;z-index:1}.lq-f i:last-child{left:0}.lq-f.one{width:30px}.lq-f.one i{right:0}
.lq-c{font-size:12.5px;padding:4px 9px;border-radius:99px;white-space:nowrap}.lq-c.up{background:rgba(78,203,138,.14);color:#7FD19B}.lq-c.dn{background:rgba(240,98,110,.14);color:#E88770}.lq-c.fl{background:rgba(var(--inkc),.06);color:var(--mut)}
.lq-v{margin-top:10px;font:400 40px K,sans-serif;color:var(--ink);line-height:1.1}.lq-v span{font-size:15px;color:var(--mut);margin-inline-start:6px}.lq-v.s{font-size:26px;margin-top:8px}
.lq-g{margin:6px -16px 0;height:54px}.lq-g .qsp,.wq-g .qsp{position:static!important;display:block;opacity:1!important}.lq-g .qsp{width:100%!important;height:54px!important}
.lq-t{display:flex;align-items:center;gap:5px;margin-top:8px;font-size:12px;color:var(--mut)}
.lq-tb{margin-top:12px;border-radius:16px;overflow:hidden;border:1px solid rgba(245,198,106,.18)}.lq-r{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;padding:11px 12px;border-top:1px solid rgba(var(--inkc),.05)}.lq-r:first-child{border-top:0}
.lq-r.lqh{background:rgba(245,198,106,.08);font-size:12px;color:#C9B98F;padding:8px 12px}.lq-r span{font-size:14px}.lq-r b{font:400 18px K,sans-serif;color:#F5D58A;text-align:center}.lq-r b.dim{color:#cfcfd4;font-size:16px}.lq-r.lqh span:not(:first-child){text-align:center}
.lq-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lq.sm{padding:14px}.lq.sm .lq-h b{font-size:15px}.lq.sm .lq-c{display:inline-block;margin-top:6px}
.lq-2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}.lq-2>div{padding:8px;border-radius:12px;background:rgba(var(--inkc),.04);text-align:center}.lq-2 small{display:block;font-size:11.5px;color:var(--mut)}.lq-2 b{font:400 18px K,sans-serif}
.lq-i{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:800 14px M,sans-serif;flex:none;color:#1a1a1a}
.wq-t{display:flex;gap:6px;overflow-x:auto;margin:6px -18px 4px;padding:0 18px;scrollbar-width:none}.wq-t::-webkit-scrollbar{display:none}.wq-t button{flex:none;height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--ln);background:var(--s1);color:var(--mut);font:400 14px K,sans-serif}.wq-t button[aria-pressed=true]{background:var(--ind);border-color:transparent;color:#0C1003}
.wq-s{margin:16px 2px 8px;font:400 15px K,sans-serif;color:#cfcfd4}.wq-l{border-radius:22px;background:var(--s1);border:1px solid var(--ln);overflow:hidden}
.wq{display:flex;align-items:center;gap:10px;padding:12px 14px;color:inherit;border-top:1px solid rgba(var(--inkc),.05)}.wq:first-child{border-top:0}.wq:active{background:rgba(var(--inkc),.03)}
.wq-i{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 13px M,sans-serif;flex:none;color:var(--ink);box-shadow:inset 0 2px 3px rgba(var(--inkc),.35),inset 0 -3px 5px rgba(0,0,0,.25)}
.wq-i.gd,.lq-i.gd{background:radial-gradient(circle at 35% 30%,#FFF1BF,#E5B54E 50%,#A8761E);color:#3A2A06}.wq-i.sv,.lq-i.sv{background:radial-gradient(circle at 35% 30%,#fff,#C9CDD3 45%,#8E949C);color:#2A3040}.wq-i.oil{background:radial-gradient(circle at 35% 30%,#666,#222);font-size:17px}.wq-i.gr{background:radial-gradient(circle at 35% 30%,#A8F0C6,#2F9E63)}.wq-i.bl{background:radial-gradient(circle at 35% 30%,#9EC5FF,#2E6BD8)}.wq-i.or{background:radial-gradient(circle at 35% 30%,#FFD9A0,#F7931A 55%,#C76A00);font-size:17px}.wq-i.pu{background:radial-gradient(circle at 35% 30%,#C9B8FF,#6C4CE0)}.wq-i.dk{background:radial-gradient(circle at 35% 30%,#5a5a66,#1d1d24)}.wq-i.in{background:radial-gradient(circle at 35% 30%,#9FE8E0,#1E8F8A);font-size:11.5px}.wq-i.rd{background:radial-gradient(circle at 35% 30%,#FF9AA3,#D63A48)}
.wq-n{flex:1;min-width:0}.wq-n b{display:block;font:400 15px K,sans-serif}.wq-n small{font-size:11.5px;color:var(--mut)}
.wq-g{width:70px;height:30px;flex:none}.wq-g .qsp{width:70px!important;height:30px!important}
.wq-p{text-align:end;min-width:86px}.wq-p b{display:block;font:400 15.5px K,sans-serif}.wq-c{display:inline-block;margin-top:3px;font-size:12px;padding:2px 7px;border-radius:8px}.wq-c.up{background:rgba(78,203,138,.14);color:#7FD19B}.wq-c.dn{background:rgba(240,98,110,.14);color:#E88770}
.crs{display:flex;align-items:center;gap:12px;margin-top:14px;padding:14px;border-radius:22px;color:inherit;background:radial-gradient(120% 120% at 100% 0%,rgba(245,198,106,.18),transparent 60%),linear-gradient(160deg,#1A1712,#0E0E12);border:1px solid rgba(245,198,106,.3)}.crs img{width:64px;height:64px;object-fit:contain;flex:none}.crs>div{flex:1;min-width:0}.crs b{display:block;margin-top:6px;font:400 17px K,sans-serif;color:#FFE3A1}.crs small{display:block;margin-top:3px;font-size:12.5px;color:var(--mut);line-height:1.7}.crs .go{position:static;flex:none}
.crh{position:relative;overflow:hidden;text-align:center;padding:22px 18px;border-radius:26px;background:linear-gradient(165deg,#1E1A12,#0C0C0F 75%);border:1px solid rgba(245,198,106,.3)}.crh-g{position:absolute;inset:-40% -20% auto;height:200px;background:radial-gradient(circle,rgba(245,198,106,.28),transparent 65%)}.crh img{position:relative;width:150px;height:150px;object-fit:contain}.crh .soon{position:relative;font-size:13px}.crh b{position:relative;display:block;margin-top:10px;font:400 24px K,sans-serif;color:#FFE3A1}.crh p{position:relative;margin:8px 0 0;font-size:14px;line-height:1.9;color:#cfcfd4}
.zday{display:flex;align-items:center;gap:10px;margin:22px 2px 10px}.zday span{flex:none;font:400 14px K,sans-serif;color:#EEFFA8;padding:6px 12px;border-radius:99px;background:rgba(216,174,94,.12);border:1px solid rgba(216,174,94,.25)}.zday i{flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(216,174,94,.3))}.zday.today span{color:#1A1405;background:linear-gradient(90deg,#F5C66A,#FFE3A1);border-color:transparent;box-shadow:0 6px 18px -8px rgba(245,198,106,.8)}
.zn{position:relative;overflow:hidden;margin-bottom:12px;padding:16px 16px 16px 16px;border-radius:24px;background:linear-gradient(160deg,#17171C,#0D0D10 70%);border:1px solid rgba(var(--inkc),.07)}
.zn-bar{position:absolute;top:0;bottom:0;right:0;width:4px;background:#5B5B66}
.zn.i3{background:radial-gradient(120% 80% at 100% 0%,rgba(240,98,110,.16),transparent 55%),linear-gradient(160deg,#1C1416,#0D0D10 70%);border-color:rgba(240,98,110,.28)}.zn.i3 .zn-bar{background:linear-gradient(180deg,#FF7A59,#E88770);box-shadow:0 0 16px #E88770}
.zn.i2{background:radial-gradient(120% 80% at 100% 0%,rgba(245,198,106,.13),transparent 55%),linear-gradient(160deg,#1A1813,#0D0D10 70%);border-color:rgba(245,198,106,.22)}.zn.i2 .zn-bar{background:linear-gradient(180deg,#FFE3A1,#F5C66A);box-shadow:0 0 14px rgba(245,198,106,.8)}
.zn.r-hit{border-color:rgba(78,203,138,.45);box-shadow:0 18px 40px -26px rgba(78,203,138,.7)}.zn.r-hit .zn-bar{background:linear-gradient(180deg,#7BE3A8,#2FAE6B);box-shadow:0 0 16px #7FD19B}
.zn.r-miss{border-color:rgba(240,98,110,.4)}
.zn-h{display:flex;align-items:center;gap:12px}
.zn-tm{flex:none;min-width:70px;padding:8px 10px;border-radius:16px;background:rgba(var(--inkc),.05);text-align:center}.zn-tm b{display:block;font:400 20px K,sans-serif;color:var(--ink)}.zn.i3 .zn-tm{background:rgba(240,98,110,.14)}.zn.i3 .zn-tm b{color:#FF9AA3}.zn.i2 .zn-tm{background:rgba(245,198,106,.12)}.zn.i2 .zn-tm b{color:#FFE3A1}
.zn-ok{display:inline-flex;align-items:center;gap:3px;margin-top:3px;font-size:11px;color:#7FD19B}
.zn-nm{flex:1;min-width:0}.zn-nm b{display:block;font:400 16px K,sans-serif;line-height:1.6}.zn-nm small{display:flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;color:var(--mut)}
.zn-fl{width:18px;height:18px;border-radius:50%;background-size:cover;background-position:center;flex:none;box-shadow:0 0 0 1.5px rgba(var(--inkc),.15)}
.zn-im{display:inline-flex;align-items:center;gap:2px;margin-inline-start:4px;padding:2px 8px 2px 7px;border-radius:99px;background:rgba(var(--inkc),.06);font-size:11.5px}.zn-im i{width:3px;height:10px;border-radius:2px;background:rgba(var(--inkc),.18)}.zn-im i:last-of-type{margin-inline-end:4px}
.zn.i1 .zn-im i:first-child,.zn.i2 .zn-im i:nth-child(-n+2){background:#F5C66A}.zn.i2 .zn-im{color:#F5C66A}.zn.i3 .zn-im i{background:#FF7A6E}.zn.i3 .zn-im{color:#FF9AA3;background:rgba(240,98,110,.14)}
.zn-v{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}.zn-v>div{padding:10px 6px;border-radius:16px;background:rgba(var(--inkc),.04);text-align:center}.zn-v small{display:block;font-size:11.5px;color:var(--mut)}.zn-v b{display:block;margin-top:2px;font:400 17px K,sans-serif}
.zn-v .act{background:rgba(216,174,94,.12);border:1px solid rgba(216,174,94,.3)}.zn-v .act b{color:#E9FF8F}.zn-v .act.hi{background:rgba(78,203,138,.12);border-color:rgba(78,203,138,.35)}.zn-v .act.hi b{color:#7FD19B}.zn-v .act.lo{background:rgba(240,98,110,.12);border-color:rgba(240,98,110,.35)}.zn-v .act.lo b{color:#E88770}
.zn-rd{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(var(--inkc),.035);font-size:13.5px;line-height:1.9;color:#C3C3CC}
.zp{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:16px;color:inherit;background:rgba(var(--inkc),.04)}.zp>div{flex:1}.zp small{display:block;font-size:11.5px;color:var(--mut)}.zp b{display:block;font:400 15px K,sans-serif}
.zp-i{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none}.zp.up{background:rgba(78,203,138,.1);border:1px solid rgba(78,203,138,.3)}.zp.up .zp-i{background:#7FD19B;color:#0B0B0D}.zp.up b{color:#7FD19B}.zp.down{background:rgba(240,98,110,.1);border:1px solid rgba(240,98,110,.3)}.zp.down .zp-i{background:#E88770;color:#0B0B0D}.zp.down b{color:#E88770}.zp.flat .zp-i{background:#9B9BA6;color:#0B0B0D}
.zp.lk{background:linear-gradient(90deg,rgba(245,198,106,.14),rgba(245,198,106,.03));border:1px solid rgba(245,198,106,.35)}.zp.lk .zp-i{background:rgba(245,198,106,.2);color:#F5C66A}.zp.lk b{color:#FFE3A1}.zp-w{flex:none;font-size:11.5px;padding:4px 9px;border-radius:99px;background:rgba(var(--inkc),.07);color:var(--mut)}
.zr{display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px 14px;border-radius:18px}.zr b{display:block;font:400 15.5px K,sans-serif}.zr small{display:block;margin-top:2px;font-size:12.5px;color:var(--mut)}
.zr-i{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;flex:none;color:#0B0B0D}
.zr.hit{background:linear-gradient(90deg,rgba(78,203,138,.2),rgba(78,203,138,.05));border:1px solid rgba(78,203,138,.45)}.zr.hit .zr-i{background:linear-gradient(145deg,#7BE3A8,#2FAE6B);box-shadow:0 6px 18px -6px #7FD19B}.zr.hit b{color:#5FDC9A}
.zr.miss{background:linear-gradient(90deg,rgba(240,98,110,.18),rgba(240,98,110,.04));border:1px solid rgba(240,98,110,.4)}.zr.miss .zr-i{background:#E88770}.zr.miss b{color:#E88770}
.znx{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin-top:12px;padding:16px;border-radius:24px;background:linear-gradient(140deg,#3B1C2A,#1A1220 55%,#110E18);border:1px solid rgba(240,98,110,.35)}.znx-g{position:absolute;inset:-60% -30% auto auto;width:240px;height:240px;background:radial-gradient(circle,rgba(255,122,89,.35),transparent 65%)}
.znx-t{position:relative;flex:1;min-width:0}.znx-l{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#FF9AA3}.znx-t b{display:block;margin-top:4px;font:400 16.5px K,sans-serif;line-height:1.6}.znx-t small{font-size:12.5px;color:#C9B5BE}
.znx-c{position:relative;display:flex;gap:6px;flex:none}.znx-c span{min-width:46px;padding:8px 4px;border-radius:14px;background:rgba(var(--inkc),.07);text-align:center}.znx-c b{display:block;font:400 20px K,sans-serif;color:var(--ink)}.znx-c small{display:block;font-size:10.5px;color:#C9B5BE}
.zrs{position:relative;overflow:hidden;margin-top:12px;padding:18px;border-radius:26px;background:linear-gradient(150deg,#221F45,#13121F 55%,#0E0E12);border:1px solid rgba(230,255,122,.3)}.zrs-g{position:absolute;inset:-50% auto auto -30%;width:300px;height:300px;background:radial-gradient(circle,rgba(230,255,122,.3),transparent 65%)}
.zrs-h{position:relative}.zrs-h b{display:block;font:400 18px K,sans-serif}.zrs-h small{font-size:12.5px;color:#B4BCA3}
.zrs-b{position:relative;display:flex;align-items:center;gap:16px;margin-top:12px}.zrs-b .dnt{flex:none;width:150px;height:150px;position:relative}.zrs-b .dnt svg{width:100%;height:100%}.zrs-b .dnt-c{position:absolute;inset:0;display:grid;place-items:center;text-align:center}.zrs-b .dnt-c b{display:block;font:400 34px K,sans-serif;color:var(--ink)}.zrs-b .dnt-c small{font-size:12px;color:#B4BCA3}
.zrs-l{flex:1;display:grid;gap:8px}.zrs-l>div{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(var(--inkc),.05)}.zrs-l i{width:10px;height:10px;border-radius:50%;flex:none}.zrs-l small{flex:1;font-size:13px;color:#D7D6F0}.zrs-l b{font:400 15px K,sans-serif}
.zrs-s{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}.zrs-s>div{padding:12px 6px;border-radius:16px;text-align:center}.zrs-s b{display:block;font:400 22px K,sans-serif}.zrs-s small{font-size:12px}
.zrs-s .g{background:rgba(78,203,138,.12);border:1px solid rgba(78,203,138,.35)}.zrs-s .g b,.zrs-s .g small{color:#5FDC9A}.zrs-s .r{background:rgba(240,98,110,.1);border:1px solid rgba(240,98,110,.3)}.zrs-s .r b,.zrs-s .r small{color:#E88770}.zrs-s .y{background:rgba(245,198,106,.12);border:1px solid rgba(245,198,106,.35)}.zrs-s .y b,.zrs-s .y small{color:#FFD98A}
.ztls{position:relative;padding-inline-start:22px}.ztls:before{content:'';position:absolute;top:8px;bottom:8px;right:7px;width:2px;border-radius:2px;background:linear-gradient(180deg,rgba(230,255,122,.6),rgba(230,255,122,.05))}
.ztl{position:relative;margin-bottom:12px}.ztl-d{position:absolute;right:-22px;top:20px;width:16px;height:16px;border-radius:50%;border:3px solid #0B0B0D;background:#F3D898}.ztl.hit .ztl-d{background:#7FD19B;box-shadow:0 0 12px #7FD19B}.ztl.miss .ztl-d{background:#E88770;box-shadow:0 0 12px #E88770}.ztl.part .ztl-d,.ztl.partial .ztl-d{background:#4FB3E8}
.ztl-c{padding:12px 14px;border-radius:20px;background:linear-gradient(160deg,#17171C,#0E0E12);border:1px solid rgba(var(--inkc),.07)}.ztl.hit .ztl-c{background:radial-gradient(120% 90% at 0% 100%,rgba(78,203,138,.12),transparent 60%),linear-gradient(160deg,#16191A,#0E0E12);border-color:rgba(78,203,138,.3)}.ztl.miss .ztl-c{border-color:rgba(240,98,110,.3)}
.ztl-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.ztl-h small{font-size:12px;color:var(--mut)}.ztl-k{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;padding:3px 9px;border-radius:99px}.ztl-k.a{background:rgba(245,198,106,.14);color:#F5C66A}.ztl-k.n{background:rgba(230,255,122,.16);color:#E9FF8F}
.ztl-m{display:flex;align-items:center;gap:10px;margin-top:10px}.ztl-m>div{flex:1;min-width:0}.ztl-m b{display:block;font:400 15px K,sans-serif;line-height:1.6}.ztl-m small{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:3px;font-size:12.5px;color:var(--mut)}
.ztl-i{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;flex:none;color:#0B0B0D}.ztl-i.hit{background:linear-gradient(145deg,#7BE3A8,#2FAE6B)}.ztl-i.miss{background:#E88770}
.ztl-p{flex:none;text-align:center;padding:6px 10px;border-radius:14px;background:rgba(78,203,138,.14);border:1px solid rgba(78,203,138,.35)}.ztl-p b{display:block;font:400 18px K,sans-serif;color:#5FDC9A}.ztl-p small{font-size:11px;color:#5FDC9A}
.zb{display:inline-flex;align-items:center;font-size:11.5px;padding:2px 8px;border-radius:99px;background:rgba(var(--inkc),.07);color:#cfcfd4}.zb.hit{background:rgba(78,203,138,.16);color:#5FDC9A}.zb.miss{background:rgba(240,98,110,.16);color:#E88770}.zb.partial{background:rgba(79,179,232,.16);color:#7CC8F0}.zb.up{background:rgba(78,203,138,.12);color:#5FDC9A}.zb.down{background:rgba(240,98,110,.12);color:#F58A93}.zb.lg{flex:none;white-space:nowrap;font-size:12.5px;padding:5px 11px}
.ax.b-up{border-color:rgba(78,203,138,.35)!important;box-shadow:0 22px 50px -30px rgba(78,203,138,.75)}.ax.b-down{border-color:rgba(240,98,110,.35)!important;box-shadow:0 22px 50px -30px rgba(240,98,110,.75)}.ax.b-range{border-color:rgba(230,255,122,.3)!important}
.ax+.ax{margin-top:14px}
.zlv{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.zl{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.08)}.zl small{font-size:11.5px;color:var(--mut)}.zl b{font:400 14px K,sans-serif}
.zl.tg{background:rgba(245,198,106,.12);border-color:rgba(245,198,106,.4)}.zl.tg b{color:#FFD98A}.zl.en{background:rgba(78,203,138,.12);border-color:rgba(78,203,138,.4)}.zl.en b{color:#5FDC9A}.zl.st{background:rgba(240,98,110,.12);border-color:rgba(240,98,110,.4)}.zl.st b{color:#E88770}.zl.rs{background:rgba(255,154,163,.08);border-color:rgba(255,154,163,.25)}.zl.rs b{color:#FFB3BA}.zl.sp{background:rgba(124,200,240,.08);border-color:rgba(124,200,240,.28)}.zl.sp b{color:#9ED8F5}
.zsc{margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(230,255,122,.08);border:1px solid rgba(230,255,122,.22)}.zsc.up{background:rgba(78,203,138,.08);border-color:rgba(78,203,138,.28)}.zsc.down{background:rgba(240,98,110,.08);border-color:rgba(240,98,110,.28)}
.zsc-k{display:inline-flex;align-items:center;gap:4px;font-size:12px;padding:3px 9px;border-radius:99px;background:rgba(230,255,122,.18);color:#EEFFA8}.zsc.up .zsc-k{background:rgba(78,203,138,.18);color:#5FDC9A}.zsc.down .zsc-k{background:rgba(240,98,110,.18);color:#F58A93}
.zsc p{margin:8px 0 0;font-size:14.5px;line-height:1.95;color:#E4E4EA}
.zmo{margin-top:8px}.zmo summary{list-style:none;display:flex;align-items:center;justify-content:center;gap:6px;padding:9px;border-radius:12px;font-size:13px;color:#E9FF8F;cursor:pointer}.zmo summary::-webkit-details-marker{display:none}.zmo summary svg{transform:rotate(-90deg);transition:transform .2s}.zmo[open] summary svg{transform:rotate(90deg)}
.dc-c{margin-top:12px}.zl.zz i{width:12px;height:12px;border-radius:4px;opacity:.85}.zl.zz small{color:#D7D7DE;font-size:12px}
.shr{height:44px!important;margin-top:10px!important;font-size:14px!important}
.ztr{margin-top:12px;padding:14px;border-radius:20px;background:linear-gradient(160deg,#16161D,#0E0E12);border:1px solid rgba(230,255,122,.25)}
.ztr-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.ztr-h b{display:inline-flex;align-items:center;gap:6px;font:400 15px K,sans-serif;color:#E4E4FF}
.ztr-st{display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:4px 10px;border-radius:99px}.ztr-st.w{background:rgba(245,198,106,.14);color:#F5C66A}.ztr-st.ok{background:rgba(78,203,138,.16);color:#5FDC9A}.ztr-st.on{background:rgba(124,200,240,.14);color:#9ED8F5}.ztr-st.on i{width:7px;height:7px;border-radius:50%;background:#9ED8F5;box-shadow:0 0 8px #9ED8F5;animation:pl 1.6s infinite}
.ztr-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.ztr-g>div,.ztr-t>div{position:relative;padding:10px 8px;border-radius:14px;text-align:center}.ztr small{display:block;font-size:11.5px;color:var(--mut)}.ztr b{display:block;margin-top:2px;font:400 17px K,sans-serif}.ztr i{display:block;font-style:normal;font-size:11px;margin-top:2px}
.ztr-g .e{background:rgba(41,98,255,.12);border:1px solid rgba(90,140,255,.35)}.ztr-g .e b{color:#8FB2FF}.ztr-g .e i{color:#8FB2FF;opacity:.8}
.ztr-g .s{background:rgba(240,98,110,.1);border:1px solid rgba(240,98,110,.35)}.ztr-g .s b,.ztr-g .s i{color:#F58A93}
.ztr-t{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.ztr-t>div{background:rgba(78,203,138,.08);border:1px solid rgba(78,203,138,.28)}.ztr-t b,.ztr-t i{color:#5FDC9A}.ztr-t b{font-size:15.5px}
.ztr-t .ok{background:rgba(78,203,138,.2);border-color:#7FD19B;box-shadow:0 0 18px -6px #7FD19B}.ztr-t em{position:absolute;top:-7px;left:-5px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#7FD19B;color:#0B0B0D}
.ztr-n{margin:10px 0 0;font-size:12.5px;color:var(--mut);text-align:center}
.ztr-r{display:flex;align-items:center;gap:8px;margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(245,198,106,.1);border:1px solid rgba(245,198,106,.3);color:#FFE3A1;font-size:13px;line-height:1.8}.ztr-r svg{flex:none}.ztr-r b{display:inline;font-size:13px;margin:0;color:#FFD27A}
@keyframes pl{50%{opacity:.35}}
.cg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.cc{all:unset;box-sizing:border-box;position:relative;overflow:hidden;cursor:pointer;padding:14px;border-radius:22px;min-height:132px;background:radial-gradient(120% 100% at 100% 0%,color-mix(in srgb,var(--a) 35%,transparent),transparent 60%),linear-gradient(160deg,#17171F,#0E0E12);border:1px solid color-mix(in srgb,var(--a) 35%,transparent);display:flex;flex-direction:column;gap:6px}
.cc:first-child{grid-column:1/-1;min-height:110px}
.cc.on{border-color:var(--b);box-shadow:0 0 0 1px var(--b),0 16px 40px -20px var(--a)}
.cc:focus-visible{outline:2px solid var(--b)}
.cc-i{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(145deg,var(--b),var(--a));color:#fff;box-shadow:0 8px 22px -8px var(--a);flex:none}
.cc b{font:400 16.5px K,sans-serif;color:var(--ink);line-height:1.4}.cc small{font-size:12.5px;color:var(--mut)}
.cc em{position:absolute;top:12px;left:12px;font-style:normal;font-size:11.5px;padding:3px 9px;border-radius:99px;background:color-mix(in srgb,var(--a) 22%,transparent);color:var(--b)}
.cd{position:relative;overflow:hidden;margin-top:16px;padding:18px;border-radius:26px;background:linear-gradient(165deg,#17161F,#0D0D11 70%);border:1px solid color-mix(in srgb,var(--a) 40%,transparent)}
.cd-g{position:absolute;inset:-60% -30% auto auto;width:260px;height:260px;background:radial-gradient(circle,color-mix(in srgb,var(--a) 40%,transparent),transparent 65%)}
.cd-h{position:relative;display:flex;gap:12px;align-items:center}.cd-h b{display:block;font:400 21px K,sans-serif;color:var(--ink)}.cd-h p{margin:4px 0 0;font-size:13.5px;line-height:1.8;color:#C9C9D6}
.cd-s{position:relative;display:flex;align-items:center;gap:8px;margin:14px 0 4px;font-size:13px;color:var(--b)}
.cl-v{position:relative;margin:16px 0 8px;font:400 15px K,sans-serif;color:var(--b)}
.cl{position:relative;border-radius:18px;background:rgba(var(--inkc),.03);border:1px solid var(--ln);overflow:hidden;margin-top:8px}
.cl-r{display:flex;align-items:center;gap:10px;padding:12px 14px;border-top:1px solid var(--ln);color:#D7D7E2}.cl-r:first-child{border-top:0}
.cl-r b{flex:1;font:400 14.5px K,sans-serif;line-height:1.6}.cl-r svg{color:var(--mut);flex:none}
.cl-n{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:12.5px;background:color-mix(in srgb,var(--a) 20%,transparent);color:var(--b)}
.cl-t{position:relative;display:flex;gap:6px;margin-top:14px;padding:4px;border-radius:16px;background:rgba(var(--inkc),.04)}.cl-t button{flex:1;height:40px;border:0;border-radius:12px;background:none;color:var(--mut);font:400 14px K,sans-serif;cursor:pointer}.cl-t button[aria-pressed=true]{background:linear-gradient(145deg,var(--b),var(--a));color:#fff}
.cl-p{flex:none;font-size:11.5px;padding:3px 9px;border-radius:99px;background:linear-gradient(90deg,rgba(245,198,106,.22),rgba(245,198,106,.08));color:#FFD98A;border:1px solid rgba(245,198,106,.35)}
.cd-f{position:relative;margin:14px 0 0;font-size:12.5px;color:var(--mut);text-align:center}
.cf{all:unset;box-sizing:border-box;position:relative;display:block;width:100%;overflow:hidden;cursor:pointer;margin-top:14px;padding:18px;border-radius:26px;background:linear-gradient(150deg,color-mix(in srgb,var(--a) 55%,#14131F),#121220 60%,#0D0D12);border:1px solid color-mix(in srgb,var(--b) 45%,transparent);box-shadow:0 22px 50px -28px var(--a)}
.cf-g{position:absolute;inset:-50% -30% auto auto;width:280px;height:280px;background:radial-gradient(circle,color-mix(in srgb,var(--b) 45%,transparent),transparent 65%)}
.cf-c{position:absolute;left:12px;top:14px;width:150px;height:66px;opacity:.85}.cf-c g{animation:cup .6s both}
@keyframes cup{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.cf-l{position:relative;display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:4px 10px;border-radius:99px;background:rgba(var(--inkc),.12);color:#fff}
.cf>b{position:relative;display:block;margin-top:44px;font:400 24px K,sans-serif;color:var(--ink)}.cf>p{position:relative;margin:6px 0 0;font-size:14px;line-height:1.8;color:#DCDBF5;max-width:92%}
.cf-go{position:absolute;left:16px;bottom:16px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#fff;color:var(--a)}
.cx-m{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;font-size:13px;color:#CFCFE0}.cx-m b{font:400 15px K,sans-serif;color:var(--ink)}
.cfree{font-size:12px;padding:3px 10px;border-radius:99px;background:rgba(78,203,138,.18);color:#5FDC9A}
.cpro{flex:none;font-size:11.5px;padding:3px 10px;border-radius:99px;background:linear-gradient(90deg,rgba(245,198,106,.25),rgba(245,198,106,.08));color:#FFD98A;border:1px solid rgba(245,198,106,.35)}
.clist{display:grid;gap:10px;margin-top:12px}
.cc2{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;background:radial-gradient(120% 140% at 100% 50%,color-mix(in srgb,var(--a) 22%,transparent),transparent 55%),linear-gradient(160deg,#17171F,#0E0E12);border:1px solid color-mix(in srgb,var(--a) 30%,transparent)}
.cc2:active{transform:scale(.99)}.cc2:focus-visible{outline:2px solid var(--b)}
.cc2-i{flex:none;width:52px;height:52px;border-radius:17px;display:grid;place-items:center;background:linear-gradient(145deg,var(--b),var(--a));color:#fff;box-shadow:0 10px 24px -10px var(--a)}
.cc2>div{flex:1;min-width:0}.cc2 b{display:block;font:400 17px K,sans-serif;color:var(--ink)}.cc2 small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;font-size:12.5px;line-height:1.7;color:var(--mut)}
.cc2-m{display:block;margin-top:4px;font-size:12px;color:var(--b)}
.cx{position:relative;overflow:hidden;margin-top:6px;padding:20px 18px;border-radius:26px;text-align:center;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 45%,#14131F),#101018 70%);border:1px solid color-mix(in srgb,var(--b) 40%,transparent)}
.cx-g{position:absolute;inset:-60% -20% auto;height:260px;background:radial-gradient(circle,color-mix(in srgb,var(--b) 40%,transparent),transparent 65%)}
.cx-i{position:relative;display:inline-grid;place-items:center;width:66px;height:66px;border-radius:22px;background:linear-gradient(145deg,var(--b),var(--a));color:#fff;box-shadow:0 14px 30px -12px var(--a)}
.cx>b{position:relative;display:block;margin-top:12px;font:400 23px K,sans-serif;color:var(--ink)}.cx>p{position:relative;margin:6px auto 0;max-width:420px;font-size:14px;line-height:1.85;color:#D7D6EE}.cx .cx-m{justify-content:center}
.cls{display:grid;gap:8px;margin-top:14px}
.cr{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:18px;background:linear-gradient(160deg,#16161E,#0F0F14);border:1px solid var(--ln)}
.cr b{flex:1;font:400 15px K,sans-serif;line-height:1.6;color:#E3E3EE}
.cr-n{flex:none;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;font-size:13px;background:color-mix(in srgb,var(--a) 22%,transparent);color:var(--b)}
.lkx{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(120% 70% at 50% 30%,#1a1640 0%,#08090B 60%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;gap:14px;color:#fff}
.lkx img{width:84px;height:auto;filter:drop-shadow(0 0 28px rgba(216,174,94,.55))}
.lkx .lk-b{font:800 22px K,sans-serif;letter-spacing:8px;color:#F5D58A;direction:ltr}
.lkx h2{font:400 40px K,sans-serif;margin:10px 0 0}
.lkx p{font:400 16px M,sans-serif;color:rgba(var(--inkc),.62);max-width:300px;line-height:1.8;margin:0}
body.lk0{overflow:hidden}
.cok{display:inline-flex;align-items:center;gap:4px;background:rgba(34,195,142,.16);color:#7FD19B;padding:2px 9px;border-radius:99px;font-weight:700}
.cr.cr-on{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;cursor:pointer;border:1px solid var(--a)!important;background:linear-gradient(90deg,color-mix(in srgb,var(--a) 22%,transparent),transparent)!important}
.cr-p{margin-inline-start:auto;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,var(--a),var(--b));color:#fff;flex:none;box-shadow:0 6px 18px color-mix(in srgb,var(--a) 50%,transparent)}
.cr-s{margin-inline-start:auto;font-size:12px;color:rgba(var(--inkc),.4);flex:none}
.lsh{margin:6px 2px 14px}.lsh-c{display:inline-block;font-size:13px;font-weight:700;color:var(--b);background:color-mix(in srgb,var(--a) 18%,transparent);padding:3px 11px;border-radius:99px}
.lsh h1{font:400 30px/1.3 K,sans-serif;margin:10px 0 4px}.lsh p{margin:0;color:rgba(var(--inkc),.55);font-size:14px}
.lsl{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:26px 18px;border-radius:24px;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 22%,#15151F),#13131D);border:1px solid color-mix(in srgb,var(--a) 45%,transparent)}
.lsl-i{width:58px;height:58px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(135deg,var(--a),var(--b));color:#fff}.lsl b{font-size:18px}.lsl small{color:rgba(var(--inkc),.6)}.lsl .btn{margin-top:8px;min-width:160px}
.rmh{display:grid;place-items:center;background:linear-gradient(135deg,#D8AE5E,#F3D898);color:#0C1003}
.rmt{display:flex;gap:8px;margin:6px 0 10px}.rmt button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border-radius:14px;border:1px solid rgba(var(--inkc),.08);background:rgba(var(--inkc),.04);color:rgba(var(--inkc),.65);font:700 15px M,sans-serif;cursor:pointer}
.rmt button[aria-pressed=true]{background:linear-gradient(135deg,#D8AE5E,#F3D898);color:#0C1003;border-color:transparent;box-shadow:0 8px 22px rgba(216,174,94,.35)}
.rmr{display:flex;align-items:center;gap:8px;font-size:12.5px;color:rgba(var(--inkc),.5);background:rgba(var(--inkc),.03);border:1px dashed rgba(var(--inkc),.1);border-radius:12px;padding:8px 12px;margin-bottom:12px}
.rml{display:flex;flex-direction:column;gap:3px;padding-bottom:150px}
.rmm{position:relative;max-width:82%;align-self:flex-start;margin-top:8px}.rmm.cont{margin-top:0}.rmm.me{align-self:flex-end}
.rmn{display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:#F3D898;margin:0 10px 2px}.rmm.own .rmn{color:#F5C66A}
.rmb{display:inline-grid;place-items:center;width:14px;height:14px;border-radius:50%;background:#F5C66A;color:#111}
.rmm p{margin:0;padding:8px 12px 6px;border-radius:18px;background:#1C1B2B;line-height:1.7;word-wrap:break-word;white-space:pre-wrap}
.rmm.me p{background:linear-gradient(135deg,#D8AE5E,#BFE51F);color:#0C1003}.rmm.own p{background:linear-gradient(135deg,rgba(245,198,106,.22),rgba(245,198,106,.1));border:1px solid rgba(245,198,106,.35)}
.rmm time{display:block;font-size:10.5px;opacity:.5;margin-top:2px;text-align:end}
.rmo{position:absolute;top:2px;inset-inline-end:-58px;display:flex;gap:4px}.rmo button{width:26px;height:26px;border-radius:9px;border:0;background:rgba(var(--inkc),.08);color:#E88770;display:grid;place-items:center;cursor:pointer}
.rm-e{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;color:rgba(var(--inkc),.55);padding:40px 10px}.rm-e b{color:var(--ink);font-size:16px}
.rmerr{font-size:12.5px;color:#F79AA2;padding:0 6px 6px}
.rmmt{font-size:13px;color:#F79AA2;text-align:center;padding:8px}
.prow{position:relative;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.prow img,.prow canvas,.prow svg{-webkit-user-drag:none;-webkit-touch-callout:none}
.prow>.wm{position:absolute;inset:0;z-index:6;pointer-events:none;border-radius:inherit;opacity:.2;background:url(wm-g.png) 0 0/380px 250px repeat}
html.hid .prow{filter:blur(18px)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.du{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:150px;padding:14px;border-radius:24px;color:inherit;overflow:hidden}
.du b{font:400 18px/1.3 K,sans-serif;position:relative}.du small{font-size:12.5px;color:rgba(var(--inkc),.62);margin-top:3px;position:relative}
.du-c{background:radial-gradient(130% 110% at 0% 0%,rgba(245,198,106,.32),transparent 60%),linear-gradient(160deg,#2A2213,#111015);border:1px solid rgba(245,198,106,.4)}
.du-c b{color:#FFE3A1}
.du-c img{position:absolute;top:6px;left:6px;width:78px;height:78px;object-fit:contain}
.du-r{background:radial-gradient(130% 110% at 0% 0%,rgba(216,174,94,.45),transparent 60%),linear-gradient(160deg,#1E1C3E,#111017);border:1px solid rgba(230,255,122,.45)}
.du-ic{position:absolute;top:14px;left:14px;width:56px;height:56px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(135deg,#D8AE5E,#F3D898);color:#0C1003;box-shadow:0 10px 26px rgba(216,174,94,.5)}
.du-new,.du-live{position:absolute;top:14px;right:14px;font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:99px}
.du-new{background:rgba(245,198,106,.2);color:#FFD98A}
.du-live{display:flex;align-items:center;gap:6px;background:rgba(34,195,142,.16);color:#7FD19B}.du-live i{width:7px;height:7px;border-radius:50%;background:#22C38E;box-shadow:0 0 0 4px rgba(34,195,142,.2);animation:dupl 1.6s infinite}
@keyframes dupl{50%{opacity:.35}}
.du-go{position:absolute;bottom:14px;left:14px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--inkc),.08)}
.tile img.t-ag{height:46px;top:14px}
.bet-l{display:grid;gap:6px;margin-top:12px}
.bet-r{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(var(--inkc),.04);border:1px solid rgba(var(--inkc),.07)}
.bet-r b{font-size:15px}.bet-r small{display:block;font-size:12px;color:rgba(var(--inkc),.5)}
.bet-r .st{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:99px;flex:none}
.bet-r .st.on{background:rgba(34,195,142,.16);color:#7FD19B}.bet-r .st.off{background:rgba(var(--inkc),.07);color:rgba(var(--inkc),.55)}
.bet-r button{flex:none;width:30px;height:30px;border-radius:10px;border:0;background:rgba(240,98,110,.14);color:#E88770;display:grid;place-items:center;cursor:pointer;font:700 12px M,sans-serif}
.bet-r button.sure{width:auto;padding:0 10px}
.bet-e{padding:12px;text-align:center;font-size:13px;color:rgba(var(--inkc),.45)}
.bet-k{display:flex;align-items:center;gap:8px;margin-top:12px;padding:8px 8px 8px 12px;border-radius:16px;background:rgba(245,198,106,.08);border:1px dashed rgba(245,198,106,.4)}
.bet-k b{flex:1;min-width:0;font-size:13.5px;color:#FFD98A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bet-k .btn{width:auto;flex:none;padding:0 14px;height:44px}
.bet-nw{all:unset;cursor:pointer;display:block;text-align:center;font-size:12.5px;color:rgba(var(--inkc),.45);margin-top:10px;padding:8px;width:100%;box-sizing:border-box}.bet-nw.sure{color:#E88770}
.lkx .lk-go{margin-top:18px;width:auto;min-width:240px;padding:0 22px}
/* ===== BYREX 2 (v6k) ===== */
:root{--bg:#060608;--s1:#101014;--s2:#16161B;--ln:rgba(var(--inkc),.07);--ln2:rgba(var(--inkc),.12);--ink:#F3F3F5;--mut:#7E7E8A;--ind:#D8AE5E;--ind2:#F3D898;--gold:#D9B45A;--up:#7FD19B;--dn:#E88770;--acc:#D8AE5E;--acc2:#F3D898;--dim:#62626E}
html,body{background:#000}
body{font:400 16px/1.6 M,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
b,strong,h1,h2,h3,.ltr,.lbl,.sec b,.h2 b,.btn,button{font-family:K,sans-serif}
.app{background:radial-gradient(360px 400px at 100% -40px,rgba(216,174,94,.16),transparent 65%) no-repeat,var(--bg)}
.view{padding:calc(env(safe-area-inset-top,0px) + 24px) 24px 130px}
.an{animation:in .8s cubic-bezier(.2,.8,.2,1) both}@keyframes in{from{opacity:0;transform:translateY(14px)}}
.view{animation:in .5s cubic-bezier(.2,.8,.2,1) both}
.lbl{font:500 14.5px K,sans-serif;color:var(--mut)}
/* header */
.hd,.hhd{display:flex;align-items:center;gap:12px;height:56px;margin-bottom:0}
.hd h1{flex:1;margin:0;font:600 25.5px K,sans-serif}.hd h1 .g{color:var(--gold)}
.ib{width:48px;height:48px;border-radius:50%;background:var(--s1);border:1px solid var(--ln);display:grid;place-items:center;position:relative;flex:none;color:#E6E6EA}
.ib svg{width:20px;height:20px}
.ib.bell #bdot{position:absolute;top:10px;left:11px;width:8px;height:8px;border-radius:50%;background:var(--ind2);box-shadow:0 0 0 3px var(--s1);border:0}
.sub{margin:14px 2px 0;font-size:15px;line-height:1.8;color:var(--mut)}
.hd+.seg2,.hd+.nsw,.hd+.seg,.hd+.sub{margin-top:20px}
/* sections */
.sec,.h2{display:flex;align-items:center;justify-content:space-between;margin:28px 0 14px}
.sec b,.h2 b{font:600 17.5px K,sans-serif}.sec a,.h2 a{font:400 15.5px K,sans-serif;color:var(--mut)}.h2 span{font-size:14px;color:var(--mut)}
/* cards */
.card,.panel,.ne,.wn,.lr,.rsx,.nts .nt,.ax,.prc,.calc,.qhead,.sup,.pcd,.rnw{background:linear-gradient(180deg,#121217,#0D0D11)!important;border:1px solid var(--ln)!important;border-radius:28px!important;box-shadow:inset 0 1px 0 rgba(var(--inkc),.04)!important}
.empty{padding:24px 18px;text-align:center;color:var(--mut);font-size:15px;line-height:1.8}
.fine{font-size:13px;color:#6A6A75;text-align:center;line-height:1.8}
/* segmented + chips */
.seg2,.seg,.nsw{display:flex;gap:4px;padding:5px;border-radius:999px;background:var(--s1);border:1px solid var(--ln);margin:20px 0 0}
.seg2 button,.seg button,.nsw a{flex:1;height:42px;border-radius:999px;border:0;background:none;color:var(--mut);font:500 15px K,sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.seg2 button[aria-pressed=true],.seg button[aria-pressed=true],.nsw a[aria-current=page]{background:var(--ind);color:#0C1003;box-shadow:0 8px 22px -8px rgba(216,174,94,.9)}
.symchips,.tfchips,.mkf{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -24px 14px;padding:0 24px}
.symchips button,.tfchips button,.mkf button{flex:none;height:40px;padding:0 16px;border-radius:999px;background:var(--s1);border:1px solid var(--ln);color:var(--mut);font:500 14.5px K,sans-serif}
.symchips button[aria-pressed=true],.tfchips button[aria-pressed=true],.mkf button[aria-pressed=true]{background:var(--ind);color:#0C1003;border-color:transparent}
/* buttons */
.btn{height:52px;border-radius:999px;font:500 16px K,sans-serif}
.btn.pri,.unlock{background:var(--ind)!important;color:#0C1003!important;border:0!important;box-shadow:0 8px 22px -8px rgba(216,174,94,.9)!important}
.btn.gh{background:var(--s2)!important;border:1px solid var(--ln)!important;color:var(--ink)}
.btn.sm{height:40px;font-size:14px}
.unlock{height:52px;border-radius:999px!important;font:500 16px K,sans-serif}
input.in,select.in{height:52px;border-radius:18px!important;background:var(--s2)!important;border:1px solid var(--ln)!important;font:400 16px M,sans-serif;color:var(--ink)}
.badge{height:28px;padding:0 10px;border-radius:999px;font:500 13.5px K,sans-serif;white-space:nowrap}
.pill{height:28px;padding:0 10px;border-radius:999px;font:500 13.5px K,sans-serif}
/* nav (v6k) */
.tab{left:24px!important;right:24px!important;transform:none!important;width:auto!important;max-width:none!important;margin:0 auto;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);height:68px;padding:0 6px;border-radius:999px;background:rgba(24,24,30,.72);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid var(--ln2);display:grid;grid-template-columns:repeat(5,1fr);align-items:center;box-shadow:0 20px 40px -20px rgba(0,0,0,.9)}
.tab a,.tab a[aria-current=page]{display:grid;place-items:center;height:auto;background:none!important;box-shadow:none!important;color:#8A8A96}.tab a:before,.tab a:after{display:none!important}
.tab a span{display:grid;place-items:center;width:54px;height:54px;border-radius:50%;transition:background .3s,box-shadow .3s}
.tab a svg,.tab a[aria-current=page] svg{width:20px!important;height:20px!important;padding:0!important;background:none!important;box-shadow:none!important;color:inherit!important;opacity:1!important;animation:none!important}
.tab a[aria-current=page] span{background:var(--ind);color:#0C1003;box-shadow:0 8px 22px -8px rgba(216,174,94,.9)}
/* home */
.hav{position:relative;width:48px;height:48px;border-radius:50%;background:var(--s2);border:1px solid var(--ln2);display:grid;place-items:center;flex:none}.hav img{width:28px}
.hav i{position:absolute;bottom:-1px;left:-1px;width:14px;height:14px;border-radius:50%;background:#55555F;border:3px solid var(--bg)}.hav i.on{background:var(--up)}
.hnm b{display:block;font:500 17.5px K,sans-serif;letter-spacing:.04em;text-align:right}.hnm small{display:block;font:400 15px K,sans-serif;color:var(--mut)}
.bal{margin-top:26px}.bal .v{font:300 44px/1.1 K,sans-serif;margin-top:6px;direction:ltr;text-align:right}.bal .v span{color:#5d5d68}
.chg{display:inline-flex;align-items:center;gap:6px;margin-top:10px;height:28px;padding:0 10px;border-radius:999px;background:rgba(78,203,138,.1);color:var(--up);font:400 14.5px K,sans-serif}.chg.dn{background:rgba(240,98,110,.1);color:var(--dn)}
.flw{display:flex;gap:10px;margin:0 -24px;padding:0 24px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;scroll-padding-inline:24px}
.fc{flex:none;width:228px;height:134px;border-radius:26px;padding:16px 18px;position:relative;overflow:hidden;border:1px solid var(--ln);display:block;color:var(--ink);scroll-snap-align:start}
.fc.w{background:linear-gradient(160deg,#1A2410,#0E1508 70%)}.fc.t{background:linear-gradient(160deg,#2A1626,#1A0F19 70%)}
.fc:after{content:'';position:absolute;inset:auto -20% -60% -20%;height:120%;border-radius:50%;background:radial-gradient(closest-side,rgba(var(--inkc),.05),transparent);pointer-events:none}
.fc b{display:block;font:400 31.5px/1.2 K,sans-serif;margin-top:16px;text-align:right;direction:ltr}
.fc .d{font:300 12px K,sans-serif;color:#9C9BC4;margin-top:4px;text-align:right;direction:ltr}
.fc .dot{position:absolute;top:18px;left:18px;width:30px;height:30px;border-radius:50%;border:1px solid var(--ln2);display:grid;place-items:center}
.fc .dot svg{width:14px;height:14px;stroke:var(--ind2);fill:none;stroke-width:2}
.acc{padding:18px;display:flex;align-items:center;gap:18px;color:var(--ink)}
.ring{position:relative;width:132px;height:132px;flex:none}.ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.ring .ct{position:absolute;inset:0;display:grid;place-items:center;text-align:center}.ring .ct b{display:block;font:300 28px/1 K,sans-serif;direction:ltr}.ring .ct small{font:400 13.5px K,sans-serif;color:var(--mut)}
.ring circle.p{animation:rp 1.6s cubic-bezier(.2,.8,.2,1) both}@keyframes rp{from{stroke-dashoffset:345}}
.legend{flex:1;display:flex;flex-direction:column;gap:10px}
.lg{display:grid;grid-template-columns:10px auto 1fr;align-items:center;gap:10px;font:400 15.5px K,sans-serif}.lg i{width:8px;height:8px;border-radius:50%}.lg span{font:400 16.5px K,sans-serif;color:var(--mut);direction:ltr;text-align:right}
/* profile (v6k) */
.uc{padding:14px 16px}.ur{display:flex;align-items:center;gap:12px}
.ur .u b{display:block;font:500 15.5px K,sans-serif}.ur .u small{display:block;font:400 14.5px K,sans-serif;color:var(--mut)}
.lvl{display:flex;justify-content:space-between;margin-top:14px}.lvl span{font:400 13.5px K,sans-serif;color:var(--mut)}
.pb{height:6px;border-radius:6px;background:#1F1F26;margin-top:8px;overflow:hidden}.pb i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--ind2),var(--ind));animation:g 1.4s cubic-bezier(.2,.8,.2,1) both}@keyframes g{from{width:0}}
.hero,.phero{position:relative;margin-top:12px;height:300px;border-radius:32px;overflow:hidden;background:radial-gradient(80% 70% at 50% 75%,#4B49D6,#2E2C9C 55%,#1C1B63);border:1px solid rgba(160,158,255,.25)}
.hero svg.rad,.phero svg{position:absolute;left:50%;top:62%;width:360px;height:360px;transform:translate(-50%,-50%);opacity:.55;animation:sp 60s linear infinite}@keyframes sp{to{transform:translate(-50%,-50%) rotate(360deg)}}
.hero img,.phero img{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);height:262px;filter:drop-shadow(0 20px 30px rgba(0,0,0,.5))}
.hero .tg,.phero .tg{position:absolute;top:16px;right:16px;font:500 14.5px K,sans-serif;color:#fff;background:rgba(0,0,0,.25);border:1px solid rgba(var(--inkc),.12);padding:5px 12px;border-radius:999px;backdrop-filter:blur(8px);z-index:2}
.hero .pct,.phero .pct{position:absolute;top:14px;left:14px;padding:10px 14px;border-radius:20px;background:rgba(6,6,8,.65);backdrop-filter:blur(10px);border:1px solid rgba(var(--inkc),.1);text-align:center;z-index:2}
.hero .pct b,.phero .pct b{display:block;font:300 24px/1.1 K,sans-serif;direction:ltr}.hero .pct small,.phero .pct small{font:400 13.5px K,sans-serif;color:rgba(255,255,255,.75)}.phero .pct s{display:block;font:300 14px K,sans-serif;color:rgba(255,255,255,.6)}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.tile{height:122px;border-radius:24px!important;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:12px 14px;color:var(--ink)}
.tile img{position:absolute;top:10px;left:12px;height:54px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.5))}
.tile b{font:400 16.5px/1.2 K,sans-serif}.tile small{font:400 14.5px K,sans-serif;color:var(--mut)}
/* prices (v6k pc) */
.mq .flw{margin-top:20px}
.pgr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.pc{padding:16px;display:block;color:var(--ink)}.pc .t{display:flex;align-items:center;gap:8px}.pc .t .lbl{flex:1;font-size:13.5px;line-height:1.4}
.pc .ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:500 13.5px K,sans-serif;flex:none}
.ic.g{background:rgba(217,180,90,.14);color:var(--gold)}.ic.s{background:rgba(200,200,215,.12);color:#D5D5E0}.ic.i{background:rgba(216,174,94,.16);color:var(--ind2)}.ic.o{background:rgba(247,147,26,.14);color:#F7A23B}
.pc b{display:block;font:400 20.5px K,sans-serif;margin-top:14px;text-align:right}.pc small{display:block;font:300 12px K,sans-serif;margin-top:2px;text-align:right;color:var(--mut)}.pc small.up{color:var(--up)}.pc small.dn{color:var(--dn)}
.qfoot{text-align:center;font-size:13px;color:#6A6A75;margin:12px 0 0}
.qhead{padding:16px 18px 8px!important;margin-bottom:12px}.chwrap .tv{border-radius:24px;overflow:hidden}
.calc{padding:16px!important}.crow .in{border-radius:16px!important;height:48px}
.cout{display:grid!important;grid-template-columns:1fr 1fr;gap:10px!important;margin-top:12px!important}
.cout>div{background:var(--s2)!important;border-radius:20px!important;padding:12px 14px!important}.cout b{font:400 20px K,sans-serif!important}.cout>div:first-child b{color:var(--gold)!important}
/* lists */
.lr{display:flex;align-items:center;gap:12px;padding:14px 16px;margin-bottom:10px;list-style:none;cursor:pointer}.lr::-webkit-details-marker{display:none}
.lri{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--s2)}.lri img{height:26px}.lri.g{background:rgba(217,180,90,.12)}
.lri.ok,.lri.hit,.lri.up{background:rgba(78,203,138,.1);color:var(--up)}.lri.bad,.lri.miss,.lri.dn{background:rgba(240,98,110,.1);color:var(--dn)}
.lrt{flex:1;min-width:0}.lrt b{display:block;font:500 15.5px K,sans-serif;line-height:1.5}.lrt small{display:block;font-size:13px;color:var(--mut);line-height:1.6}
.lrc{color:var(--mut);transition:transform .3s;transform:rotate(90deg);display:grid}.lrd[open] .lrc{transform:rotate(-90deg)}.lrd>div{margin:-4px 0 12px}
/* analysis */
.ax{padding:16px!important}.ax:before,.ax:after,.axw{display:none!important}
.coin{width:44px!important;height:44px!important;border-radius:50%!important}.coin.cimg{background:rgba(217,180,90,.12)}.coin.cimg img{height:26px}
.axt{font:600 18px K,sans-serif}.axs{color:var(--mut)}
.axc{margin:14px -4px 0;border-radius:22px;overflow:hidden;background:#0A0A0D}
.axtiles>div{background:var(--s2)!important;border:1px solid var(--ln)!important;border-radius:20px!important}
.axtiles b{font:400 18px K,sans-serif}.axtiles .gt b{color:var(--gold)}
.axrow{border-color:var(--ln)!important}.axk{border-radius:999px!important}
.shr{height:52px;border-radius:999px}
.axlock span{border-radius:50%!important;background:var(--ind)!important}
/* notes */
.nts{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;margin:0 -24px;padding:0 24px;background:none!important;border:0!important;box-shadow:none!important}
.nts .nt{flex:none;width:290px;padding:16px 18px;scroll-snap-align:start}.nts .nt b{font:600 16px K,sans-serif}.nts .nt p{color:#B4B4BE;font-size:14.5px;line-height:1.9;margin:6px 0 0;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.ntk{border-radius:999px!important}
/* news */
.day{font:500 14.5px K,sans-serif;color:var(--mut);margin:24px 2px 12px}
.ne{padding:16px 18px;margin-bottom:10px}.ne.dim{opacity:.55}
.ne-h{display:flex;align-items:center;gap:8px}.ne-t{font:400 20px K,sans-serif}.ne-c{font:400 12px K,sans-serif;color:var(--mut);background:var(--s2);padding:2px 9px;border-radius:999px}
.ne-i{margin-inline-start:auto;display:flex;align-items:center;gap:6px;font:400 13px K,sans-serif;color:var(--mut)}.ne-i.hi{color:var(--gold)}
.ne-n{display:block;font:500 16px K,sans-serif;line-height:1.6;margin-top:10px}
.ne-v{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.ne-v>div{background:var(--s2);border-radius:18px;padding:10px 6px;text-align:center}
.ne-v small{display:block;font-size:12.5px;color:var(--mut)}.ne-v b{display:block;font:400 17px K,sans-serif;margin-top:2px}.ne-v .a b{color:var(--ind2)}.ne-v .sm b{font-size:13.5px;line-height:1.5;margin-top:5px}
.ne .rd{margin-top:10px;font-size:14px;line-height:1.9;color:#B4B4BE}.ne .pred{margin-top:10px}
.ppro{margin:20px 0 0!important;padding:18px!important;border-radius:26px!important;border:1px solid var(--ln)!important;background:linear-gradient(160deg,#2A1626,#1A0F19 70%)!important}
.ppro-c{border-radius:999px!important}
/* world */
.wn{padding:16px 18px!important;margin-bottom:10px;display:block!important}
.wn-h{display:flex;align-items:center;gap:10px}.wn-h b{display:block;font:500 14px K,sans-serif}.wn-h small{display:block;font-size:13px;color:var(--mut)}
.wfl{width:40px;height:40px;border-radius:50%;flex:none;background-size:cover;background-position:center;border:1px solid var(--ln2)}
.wn-h .wago{margin-inline-start:auto;font-size:13px;color:var(--mut)}
.wn-t{display:block;font:500 16px K,sans-serif;line-height:1.75;margin-top:12px}.wn p{margin:6px 0 0;color:#B4B4BE;font-size:14.5px;line-height:1.9}
.nsw+.sub+.symchips,.nsw+.sub{margin-top:14px}
/* results */
.rsx{padding:18px}
.rsx-h{display:flex;align-items:baseline;justify-content:space-between}.rsx-h b{font:600 17.5px K,sans-serif}.rsx-h span{font:300 28px K,sans-serif}
.rsx-b{display:flex;align-items:center;gap:16px;margin-top:10px}
.dnt{position:relative;width:170px;height:170px;flex:none}.dnt svg{width:100%;height:100%}.dnt-c{position:absolute;inset:0;display:grid;place-items:center;text-align:center}.dnt-c b{display:block;font:300 30px/1 K,sans-serif}.dnt-c small{font:400 13.5px K,sans-serif;color:var(--mut)}
.lgc{flex:1;display:flex;flex-direction:column;gap:10px}.lgc>div{display:flex;align-items:center;gap:10px}
.lgc span{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none}.lgc b{display:block;font:400 16px K,sans-serif;line-height:1.1}.lgc small{font:400 13px K,sans-serif;color:var(--mut)}
/* pro */
.prc-r{border-color:var(--ln)!important}.prc-h b.g{color:var(--gold)}.sale{border-radius:999px!important}
/* misc */
.supl a{border-radius:20px!important;background:var(--s2)!important;border:1px solid var(--ln)!important}
.agr>div{border-radius:32px 32px 0 0!important;background:#0D0D11!important;border:1px solid var(--ln)!important}
.mnu-i{border-radius:22px!important;background:var(--s1)!important;border:1px solid var(--ln)!important}
.mnu-i>span{border-radius:50%!important;background:var(--s2)!important}
.mnu-i.g{background:linear-gradient(160deg,#1A2410,#0E1508 70%)!important}.mnu-i.g b{color:var(--ink)!important}

.tst{position:fixed;left:24px;right:24px;top:calc(env(safe-area-inset-top,0px) + 16px);z-index:99;padding:14px 18px;border-radius:20px;background:rgba(24,24,30,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--ln2);color:var(--ink);font-size:15px;text-align:center;box-shadow:0 20px 40px -20px #000;transform:translateY(-20px);opacity:0;transition:.35s cubic-bezier(.2,.8,.2,1)}.tst.on{transform:none;opacity:1}
.btn.tgb{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;background:#229ED9!important;color:#fff!important;border:0!important;box-shadow:0 8px 22px -10px rgba(34,158,217,.9)!important}
.prb{margin-inline-start:auto;height:28px;padding:0 12px;border-radius:999px;display:grid;place-items:center;font:500 13.5px K,sans-serif;color:var(--gold);background:rgba(217,180,90,.12)}
.acs{text-align:center;padding:10px 20px 22px}.acs>b{display:block;font:600 19px K,sans-serif;margin-top:12px}
.acs-i{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;margin:14px auto 0;background:#229ED9;color:#fff;box-shadow:0 12px 26px -12px rgba(34,158,217,.9)}
.acs-st{display:flex;flex-direction:column;gap:8px;margin:18px 0 14px;text-align:right}
.acs-st>div{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:18px;background:var(--s2);border:1px solid var(--ln);font-size:15px}
.acs-st span{width:28px;height:28px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--ind);color:#0C1003;font:500 14px K,sans-serif}
.acs-w{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--mut);font-size:14.5px;margin-bottom:14px}
.acs-w i{width:16px;height:16px;border-radius:50%;border:2px solid var(--ind2);border-top-color:transparent;animation:acsp .8s linear infinite}@keyframes acsp{to{transform:rotate(360deg)}}
.acs-e{margin-bottom:14px;padding:12px 14px;border-radius:18px;background:rgba(240,98,110,.1);color:var(--dn);font-size:14.5px;line-height:1.8}

.gate{min-height:calc(100vh - 160px);display:flex;flex-direction:column;justify-content:center;padding-bottom:20px}
.gate .hero{height:330px;margin-top:0}.gate .hero img{height:300px}
.gt-t{text-align:center;margin-top:22px}.gt-t b{display:block;font:600 30px K,sans-serif;letter-spacing:.06em}.gt-t p{margin:8px 10px 0;color:var(--mut);font-size:15.5px;line-height:1.9}
.gt-l{display:flex;flex-direction:column;gap:8px;margin:20px 0}.gt-l div{display:flex;align-items:center;gap:10px;font-size:15px}.gt-l span{width:26px;height:26px;border-radius:50%;flex:none;display:grid;place-items:center;background:rgba(216,174,94,.16);color:var(--ind2)}

.trc{width:100%;display:flex;align-items:center;gap:12px;padding:14px 16px!important;margin-top:12px;text-align:right;color:var(--ink);background:linear-gradient(160deg,#1A2410,#0E1508 70%)!important;border:1px solid rgba(230,255,122,.25)!important}
.trc-i{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;background:rgba(217,180,90,.14);color:var(--gold)}
.trc div{flex:1;min-width:0}.trc b{display:block;font:600 16px K,sans-serif}.trc small{display:block;font-size:13px;color:#A9A8D0;line-height:1.6}
.trc-b{flex:none;height:36px;padding:0 14px;border-radius:999px;display:grid;place-items:center;background:var(--ind);color:#0C1003;font:500 14px K,sans-serif;box-shadow:0 8px 22px -8px rgba(216,174,94,.9)}

.rxc{display:flex;align-items:center;gap:12px;margin-top:20px;padding:14px 16px 14px 0!important;min-height:112px;overflow:visible!important;position:relative}
.rxc img{width:104px;height:132px;object-fit:contain;object-position:bottom;flex:none;margin:-34px 0 -14px 4px;order:2;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))}
.rxb{flex:1;min-width:0;padding-inline-start:16px}.rxb small{display:block;font:500 13px K,sans-serif;color:var(--gold)}
.rxb small.rxnm{display:inline-flex;align-items:center;gap:7px;font:400 16px K,sans-serif;color:var(--gold);letter-spacing:.2px}.rxnm i{width:8px;height:8px;border-radius:9px;background:#7FD19B;box-shadow:0 0 0 3px rgba(78,203,138,.18)}
.rxb p{margin:4px 0 0;font-size:15.5px;line-height:1.8;color:var(--ink)}
.hd+.rxc{margin-top:24px}.seg2+.rxc{margin-top:28px}

/* motion */
.rxc img,.hero img,.gate .hero img{animation:rxf 3.6s ease-in-out infinite;transform-origin:50% 100%}
.hero img,.gate .hero img{animation-name:rxh}
@keyframes rxf{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(-1.5deg)}}
@keyframes rxh{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-7px)}}
.rxb p{animation:rxt .6s .25s cubic-bezier(.2,.8,.2,1) both}@keyframes rxt{from{opacity:0;transform:translateX(-8px)}}
.flash{animation:fl 1s ease}@keyframes fl{30%{color:var(--ind2)}}
.view>.ne,.view>.wn,.view>.lr,.view>.lrd,.pgr>.pc{animation:in .7s cubic-bezier(.2,.8,.2,1) both}
.view>.ne:nth-of-type(2),.view>.wn:nth-of-type(2),.view>.lr:nth-of-type(2),.pgr>.pc:nth-child(2){animation-delay:.05s}
.view>.ne:nth-of-type(3),.view>.wn:nth-of-type(3),.view>.lr:nth-of-type(3),.pgr>.pc:nth-child(3){animation-delay:.1s}
.view>.ne:nth-of-type(4),.view>.wn:nth-of-type(4),.view>.lr:nth-of-type(4),.pgr>.pc:nth-child(4){animation-delay:.15s}
.view>.ne:nth-of-type(n+5),.view>.wn:nth-of-type(n+5),.view>.lr:nth-of-type(n+5){animation-delay:.2s}
.card,.fc,.ne,.wn,.lr,.pc,.btn,.ib,.tab a span,.seg2 button,.nsw a{transition:transform .18s ease,background .3s,box-shadow .3s}
.card:active,.fc:active,.lr:active,.pc:active,.btn:active,.ib:active,.tab a:active span,.wn:active{transform:scale(.97)}
.tab a[aria-current=page] span{animation:tpp .45s cubic-bezier(.3,1.6,.5,1)}@keyframes tpp{40%{transform:scale(1.14)}}
.inb-i.rx{width:42px;height:42px;border-radius:50%;overflow:hidden;background:none!important;padding:0}.inb-i.rx img{width:100%;height:100%}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.rxc img,.hero img,.rxb p,.view>*{animation:none!important}}

/* clarity */
.sec a.sl{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;background:rgba(216,174,94,.15);border:1px solid rgba(230,255,122,.25);color:#B9B8FF;font:500 14px K,sans-serif}
.go{position:absolute;top:12px;left:12px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--inkc),.08);color:#EEFFA8;z-index:2}
.acc{position:relative}.tile .go{top:auto;bottom:12px;left:10px;width:22px;height:22px}
.rxcta{display:inline-flex;align-items:center;gap:6px;margin-top:8px;height:30px;padding:0 12px;border-radius:999px;background:var(--ind);color:#0C1003;font:500 13px K,sans-serif}
a.rxc{color:var(--ink)}
/* Rexo button */
.rxfab{position:fixed;left:24px;bottom:calc(env(safe-area-inset-bottom,0px) + 102px);width:60px;height:60px;border-radius:50%;z-index:40;background:radial-gradient(circle at 35% 30%,#6664F5,#3E3CC4);box-shadow:0 12px 28px -10px rgba(216,174,94,.95),0 0 0 3px rgba(8,8,10,.9);display:grid;place-items:center;animation:fab 3.2s ease-in-out infinite}
.rxfab img{width:56px;height:56px;border-radius:50%}
.rxfab i{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#E5407A;border:2px solid #08080A}
.rxtip{position:absolute;left:68px;top:12px;white-space:nowrap;padding:6px 12px;border-radius:14px;background:#fff;color:#111;font:500 13px K,sans-serif;box-shadow:0 8px 20px -8px #000;animation:in .5s both}
@keyframes fab{50%{transform:translateY(-4px)}}
body.chat .tab,body.chat .rxfab{display:none!important}
/* chat */
.chd{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:10px 0 12px;margin:-10px 0 6px;background:linear-gradient(180deg,#08080A 75%,rgba(8,8,10,0))}
.hav.rx{overflow:hidden}.hav.rx img{width:100%;height:100%}
.ctb{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:18px;background:rgba(217,180,90,.1);border:1px solid rgba(217,180,90,.25);color:var(--gold);font-size:14px;margin-bottom:10px}
.cms{display:flex;flex-direction:column;gap:12px;padding-bottom:150px}
.cm{display:flex;gap:8px;align-items:flex-end;animation:in .35s cubic-bezier(.2,.8,.2,1) both}
.cm.u{justify-content:flex-start}.cm.u p{background:var(--ind);color:#0C1003;border-radius:20px 20px 6px 20px;margin-inline-end:40px}
.cm.r{flex-direction:row-reverse;justify-content:flex-end}.cm.r img{width:34px;height:34px;border-radius:50%;flex:none;background:#1A1A22}
.cm.r>div{max-width:82%}.cm.r small{display:block;font:500 12px K,sans-serif;color:var(--gold);margin:0 6px 3px}
.cm.r p{background:#17171D;border:1px solid var(--ln);border-radius:20px 20px 20px 6px}
.cm.tm p{background:rgba(217,180,90,.1);border-color:rgba(217,180,90,.3)}
.cm p{margin:0;padding:10px 14px;font-size:15px;line-height:1.85;white-space:pre-wrap;word-break:break-word}
.cesc{display:inline-flex;align-items:center;gap:6px;margin-top:8px;height:34px;padding:0 14px;border-radius:999px;border:0;background:#229ED9;color:#fff;font:500 13.5px K,sans-serif}
.typ p{display:flex;gap:4px;padding:14px 16px}.typ p i{width:7px;height:7px;border-radius:50%;background:#8A8A96;animation:tyd 1s infinite}.typ p i:nth-child(2){animation-delay:.15s}.typ p i:nth-child(3){animation-delay:.3s}
@keyframes tyd{50%{transform:translateY(-4px);background:#fff}}
.cbar{position:fixed;left:0;right:0;bottom:0;z-index:30;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 12px);background:linear-gradient(180deg,rgba(8,8,10,0),#08080A 30%)}
.cqs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 8px;padding:0 16px}
.cqs button{flex:none;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:999px;background:var(--s1);border:1px solid var(--ln2);color:#D6D6DE;font:500 13.5px K,sans-serif}
.cqs button[data-team]{color:#7FC8F0;border-color:rgba(34,158,217,.4)}
.cin{display:flex;gap:8px;align-items:center;padding:6px;border-radius:999px;background:rgba(24,24,30,.9);border:1px solid var(--ln2);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.cin input{flex:1;min-width:0;height:44px;border:0;background:none;color:var(--ink);font:400 16px M,sans-serif;padding:0 12px;outline:none}
.cin button{width:44px;height:44px;border-radius:50%;border:0;background:var(--ind);color:#0C1003;display:grid;place-items:center;flex:none;transform:scaleX(-1)}
/* tour */
.trs{text-align:center;padding:8px 22px 22px}.trs img{height:190px;margin:4px auto 0;display:block;filter:drop-shadow(0 14px 20px rgba(0,0,0,.5));animation:rxf 3.6s ease-in-out infinite}
.trs b{display:block;font:600 21px K,sans-serif;margin-top:10px}.trs p{margin:8px 0 0;color:#B9B9C4;font-size:15.5px;line-height:1.9;min-height:58px}
.trd{display:flex;justify-content:center;gap:6px;margin:16px 0}.trd i{width:7px;height:7px;border-radius:999px;background:#33333D;transition:.3s}.trd i.on{width:22px;background:var(--ind2)}
.trb{display:flex;gap:10px}.trb>*{flex:1;display:grid;place-items:center}

/* language picker */
.lgp{display:flex;gap:4px;padding:5px;border-radius:999px;background:var(--s1);border:1px solid var(--ln)}
.lgp button{flex:1;height:40px;border:0;border-radius:999px;background:none;color:var(--mut);font:500 15px K,sans-serif}
.lgp button[aria-pressed=true]{background:var(--ind);color:#0C1003}
.gate+.lgp,.view>.lgp:first-child{margin-bottom:8px}
/* left-to-right (English) */
html[dir=ltr] .bal .v,html[dir=ltr] .fc b,html[dir=ltr] .fc .d,html[dir=ltr] .hnm b,html[dir=ltr] .pc b,html[dir=ltr] .pc small,html[dir=ltr] .lg span,html[dir=ltr] .pxhv{text-align:left}
html[dir=ltr] .sl svg,html[dir=ltr] .go svg,html[dir=ltr] .chd .ib svg,html[dir=ltr] .lrc{transform:scaleX(-1)}
html[dir=ltr] .fc img,html[dir=ltr] .fc .dot{left:auto;right:16px}html[dir=ltr] .go{left:auto;right:12px}
html[dir=ltr] .hero .tg,html[dir=ltr] .phero .tg{right:auto;left:16px}html[dir=ltr] .hero .pct,html[dir=ltr] .phero .pct{left:auto;right:14px}
html[dir=ltr] .tile img{left:auto;right:12px}html[dir=ltr] .tile{align-items:flex-start}html[dir=ltr] .tile .go{left:auto;right:10px}
html[dir=ltr] .rxfab{left:auto;right:24px}html[dir=ltr] .rxtip{left:auto;right:68px}
html[dir=ltr] .cin button{transform:none}html[dir=ltr] .rxc img{margin:-34px 4px -14px 0}
html[dir=ltr] .hav i{left:auto;right:-1px}html[dir=ltr] .ib.bell #bdot{left:auto;right:11px}
html[lang=en] body{font-family:K,sans-serif}
/* ===== BYREX 3 (lime) ===== */
:root{--lime:#D8AE5E;--lime2:#F3D898;--lk:#0C1003}
::selection{background:rgba(216,174,94,.35)}
.ib.bell #bdot{background:var(--lime)!important}
/* glass gradient cards */
.hx{background:radial-gradient(90% 80% at 100% 0%,rgba(245,198,106,.2),transparent 55%),linear-gradient(155deg,#2B6F6B 0%,#1C3A45 42%,#2B2644 100%)!important;border:1px solid rgba(var(--inkc),.12)!important;box-shadow:0 24px 44px -26px rgba(47,163,155,.55)!important}
.hx:before{content:"";position:absolute;width:300px;height:300px;border-radius:50%;border:1px solid rgba(var(--inkc),.09);top:-150px;inset-inline-end:-110px;pointer-events:none}
.hx>*{position:relative}
.hx-l{background:rgba(6,10,12,.35)!important;color:#fff!important}
.hx-c>div{background:rgba(6,10,12,.32)!important;border-color:rgba(var(--inkc),.08)!important}
.hx-c small{color:rgba(var(--inkc),.62)!important}
.hx .chg,.qpr .chg,.chg.wh{background:#fff!important;color:var(--lk)!important;font-weight:600;box-shadow:0 6px 14px -8px rgba(0,0,0,.6)}
.tile.card{border:1px solid rgba(var(--inkc),.1)!important;overflow:hidden}
.tile.card:before{content:"";position:absolute;width:120px;height:120px;border-radius:50%;border:1px solid rgba(var(--inkc),.08);top:-50px;inset-inline-end:-50px}
.tiles .tile:nth-child(1){background:linear-gradient(160deg,#2E8466,#1B3F3A 58%,#131D1C)!important}
.tiles .tile:nth-child(2){background:linear-gradient(160deg,#5E6E86,#2C3545 58%,#171A22)!important}
.tiles .tile:nth-child(3){background:linear-gradient(160deg,#8C6B3E,#4B3A2B 58%,#1E1914)!important}
.tile b{font-size:17.5px!important;color:var(--ink)}
.tile small{color:rgba(var(--inkc),.7)!important}
.tile .go,.du-go{background:rgba(6,10,12,.35)!important;color:#fff!important}
.du-r{background:linear-gradient(160deg,#2E7F7C 0%,#22384B 55%,#34294F 100%)!important;border:1px solid rgba(var(--inkc),.12)!important}
.du-c{background:radial-gradient(130% 110% at 0% 0%,rgba(245,198,106,.3),transparent 60%),linear-gradient(160deg,#6B5630,#33291C 55%,#17140F)!important;border:1px solid rgba(var(--inkc),.12)!important}
.du small{color:rgba(var(--inkc),.72)!important}
.du-live{background:#fff!important;color:var(--lk)!important}
.du-live i{background:#1FB46E!important}
.du-new{background:var(--lime)!important;color:var(--lk)!important}
/* hero: lime to teal */
.hero,.phero{background:linear-gradient(140deg,#D2EE4E 0%,#74C389 46%,#2B8FA1 100%)!important;border:1px solid rgba(var(--inkc),.28)!important}
.hero .tg,.phero .tg{color:#fff!important;background:rgba(6,10,12,.45)!important}
.wk{background:linear-gradient(145deg,#3FB8AF,#1F6F78 45%,#3B3470)!important}
.symchips button[aria-pressed=true]{background:var(--lime)!important;color:var(--lk)!important}
.rmh{background:var(--lime)!important;border-color:transparent!important;color:var(--lk)!important}
.cf-go{color:var(--lk)!important}
.cr.cr-on{padding:13px 14px!important;border-radius:18px!important}
.cr-p{color:var(--lk)!important}
.lkx{background:radial-gradient(120% 70% at 50% 30%,#1B3324 0%,#08090B 60%)!important}
.lsp-big svg{position:static!important;inset:auto!important;width:32px!important;height:32px!important;color:var(--lk)}
.lq-c.up,.lq-c.dn,.qch{background:#fff!important;color:var(--lk)!important;font-weight:600;border:0!important;box-shadow:0 6px 14px -8px rgba(0,0,0,.6)}
.lq-c.up,.qch.u,.hx .chg{color:#0A8449!important}.lq-c.dn,.qch.d,.hx .chg.dn{color:#D32F45!important}
.prc{margin-top:14px}
.axlock span{color:var(--lk)!important}
.ppro{background:linear-gradient(160deg,#1B2416,#101410 70%)!important}
html[dir=ltr] .du-go{left:auto;right:14px}
html[dir=ltr] .du-c img,html[dir=ltr] .du-ic{left:auto;right:6px}
html[dir=ltr] .du-ic{right:14px}
html[dir=ltr] .du-new,html[dir=ltr] .du-live{right:auto;left:14px}
html[dir=ltr] .du-go svg{transform:scaleX(-1)}
.rxcta{white-space:nowrap;max-width:100%}
html[dir=ltr] .rxcta{font-size:12px}
.zrs{background:linear-gradient(155deg,#1E4A3C 0%,#15291F 48%,#101611 100%)!important;border:1px solid rgba(var(--inkc),.1)!important}
/* ===== simple home ===== */
.app{background:#07070A!important}
.tab{left:0!important;right:0!important;bottom:0!important;max-width:440px!important;margin:0 auto!important;height:auto!important;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 8px)!important;border-radius:0!important;background:rgba(9,9,12,.94)!important;border:0!important;border-top:1px solid rgba(var(--inkc),.07)!important;backdrop-filter:blur(18px)!important;-webkit-backdrop-filter:blur(18px)!important;box-shadow:none!important}
.tab a,.tab a[aria-current=page]{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:5px;height:50px;color:#74747E!important}
.tab a span,.tab a[aria-current=page] span{width:auto!important;height:auto!important;background:none!important;box-shadow:none!important;border-radius:0!important;color:inherit!important}
.tab a em{font:500 11px/1 K,sans-serif;font-style:normal;white-space:nowrap}
.tab a[aria-current=page]{color:var(--lime)!important}
.view{padding-bottom:112px}
.rxfab{bottom:calc(env(safe-area-inset-bottom,0px) + 80px);background:#D8AE5E!important;box-shadow:0 10px 24px -10px rgba(0,0,0,.9),0 0 0 3px #07070A!important}
.nh{display:flex;align-items:center;gap:8px;height:48px}
.nh-l{width:40px;height:40px;border-radius:12px;background:#101014;border:1px solid rgba(var(--inkc),.07);display:grid;place-items:center;flex:none}
.nh-l img{width:26px;height:26px;object-fit:contain}
.nh-n{flex:1;font:700 17px M,sans-serif;letter-spacing:1.5px;color:var(--ink);margin-inline-start:4px}
.nh .ib{width:42px;height:42px;background:#101014;border:1px solid rgba(var(--inkc),.07);color:#E8E8EC;box-shadow:none}
.nst{display:flex;align-items:center;justify-content:space-between;gap:10px;height:40px;padding:0 14px;margin-top:14px;border-radius:14px;background:#101014;border:1px solid rgba(var(--inkc),.06);font-size:13px;color:#9A9AA5}
.nst #light{display:flex;align-items:center;gap:8px;color:#E8E8EC;font-weight:500}
.nst #light i{width:7px;height:7px;border-radius:50%;background:#74747E;flex:none}
.nst #light i.g{background:#7FD19B;box-shadow:0 0 0 3px rgba(52,199,123,.18)}
.nst #light i.y{background:#F5C66A;box-shadow:0 0 0 3px rgba(245,198,106,.16)}
.nst #light i.r{background:#E88770;box-shadow:0 0 0 3px rgba(240,98,110,.18)}
.nb{display:block;margin-top:24px;color:var(--ink)}
.nb-l{display:flex;align-items:center;gap:8px;font-size:14px;color:#9A9AA5}
.nb-l .ltr{font-size:12px;color:#6A6A74}
.nb-v{font:700 50px/1.2 K,sans-serif;letter-spacing:-.5px}
.nb-v:before{content:"$";font-size:.56em;color:#6A6A74;margin-right:3px;vertical-align:.3em}
.nb-v span{font-size:.56em;color:#6A6A74}
.nb-c{display:flex;align-items:center;gap:10px;min-height:22px}
.nb .chg{all:unset;display:inline-flex;align-items:center;gap:5px;font:600 15px K,sans-serif;color:#7FD19B}
.nb .chg.dn{color:#E88770}
#hgtd{font-size:13.5px;color:#6A6A74}
.nb-g{position:relative;margin:12px -24px 0;height:96px;direction:ltr;overflow:hidden}
.nb-g svg{display:block}
.nb-d{position:absolute;right:8px;width:9px;height:9px;margin:-4.5px -4.5px 0 0;border-radius:50%;background:#D8AE5E;box-shadow:0 0 0 4px rgba(216,174,94,.2)}
.nb-k{display:grid;grid-template-columns:1fr 1fr;margin-top:6px;border-top:1px solid rgba(var(--inkc),.07);border-bottom:1px solid rgba(var(--inkc),.07)}
.nb-k div{padding:12px 0}
.nb-k div+div{border-inline-start:1px solid rgba(var(--inkc),.07);padding-inline-start:18px}
.nb-k small{display:block;font-size:12.5px;color:#9A9AA5}
.nb-k b{font:600 19px K,sans-serif;color:var(--ink)}
.ntl{display:flex;align-items:baseline;justify-content:space-between;margin:28px 2px 10px}
.ntl b{font:600 17px K,sans-serif;color:var(--ink)}
.ntl a{font-size:13px;color:#9A9AA5}
.ng{background:#101014;border:1px solid rgba(var(--inkc),.06);border-radius:20px;padding:0 14px}
.nq,.nl{display:flex;align-items:center;gap:12px;min-height:64px;color:var(--ink)}
.nq+.nq,.nl+.nl{border-top:1px solid rgba(var(--inkc),.06)}
.nq:active,.nl:active{opacity:.6}
.nq-i,.nl-i{flex:none;width:38px;height:38px;border-radius:50%;background:#1A1A20;display:grid;place-items:center;font:700 15px M,sans-serif}
.nl-i{border-radius:11px;color:#E8E8EC}
.nq-n,.nl-b{flex:1;min-width:0}
.nq-n b,.nl-b b{display:block;font:600 15.5px/1.4 K,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nq-n small,.nl-b small{display:block;font-size:12px;color:#8A8A95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nq-g{flex:none;width:64px;height:26px;direction:ltr}
.nq-p{flex:none;min-width:78px;display:flex;flex-direction:column;align-items:flex-end}
.nq-p b{font:600 15.5px/1.4 K,sans-serif}
.nq-p small{font:500 12px K,sans-serif}.nq-p small.u{color:#7FD19B}.nq-p small.d{color:#E88770}
.nl-r{flex:none;display:flex;align-items:center;gap:6px;font-size:13px;color:#8A8A95}
.nl-r b{font:600 15px K,sans-serif;color:var(--ink)}.nl-r b.u{color:#7FD19B}
.ntag{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:rgba(216,174,94,.14);color:var(--lime);font:600 11.5px K,sans-serif}
.nlive{display:inline-flex;align-items:center;gap:6px}.nlive i{width:7px;height:7px;border-radius:50%;background:#7FD19B}
.nchev{color:#4A4A54;flex:none}
html[dir=ltr] .nchev{transform:scaleX(-1)}
.nr-c{display:flex;gap:8px}
.nr-c span{display:flex;align-items:baseline;gap:3px}
.nr-c b{font:600 14.5px K,sans-serif;color:var(--ink)}.nr-c small{font-size:10.5px;color:#8A8A95}
.app::before{display:none!important}
.nh-n{font-family:K,sans-serif!important}
html[dir=rtl] .nh-n{text-align:right}
.nq-i{font-family:K,sans-serif}
.nl-i img{width:100%;height:100%;border-radius:11px;object-fit:cover}
/* ===== deep green theme (option 3) ===== */
.app{background:radial-gradient(120% 44% at 50% -4%,rgba(216,174,94,.3),transparent 66%),radial-gradient(90% 34% at 50% 0%,rgba(30,120,80,.3),transparent 70%),linear-gradient(180deg,#071410 0%,#050B08 45%,#030504 100%)!important}
.nh .ib,.nh-l,.nst,.ng{background:rgba(var(--inkc),.06)!important;border-color:rgba(var(--inkc),.08)!important}
.nq-i,.nl-i{background:rgba(var(--inkc),.08)!important}
.tab{left:14px!important;right:14px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;max-width:412px!important;border-radius:26px!important;background:#D8AE5E!important;border:0!important;padding:8px!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:0 14px 28px 16px rgba(7,11,9,.88)!important}
.tab a,.tab a[aria-current=page]{color:rgba(12,16,3,.62)!important;gap:4px}
.tab a[aria-current=page]{color:#0C1003!important}
.tab a[aria-current=page] span{background:#0C1003!important;color:#D8AE5E!important;padding:5px 16px!important;border-radius:999px!important}
.tab a[aria-current=page] em{font-weight:700}
.view{padding-bottom:124px}
.rxfab{bottom:calc(env(safe-area-inset-bottom,0px) + 98px);box-shadow:0 10px 24px -10px rgba(0,0,0,.9),0 0 0 3px #0A1713!important}
.nst{display:block!important;height:auto!important;padding:12px 14px 12px!important}
.nst-t{display:flex;align-items:center;justify-content:space-between;gap:10px}
.nss{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:11px}
.nss span{display:grid;gap:6px;justify-items:center}
.nss i{width:100%;height:3px;border-radius:3px;background:rgba(var(--inkc),.1)}
.nss em{font:500 11.5px/1 K,sans-serif;font-style:normal;color:#6F7A74}
.nss .on i{background:#D8AE5E;box-shadow:0 0 10px rgba(216,174,94,.5)}
.nss .on em{color:var(--ink)}
/* ===== light mode (home for now; other pages join as they are rebuilt) ===== */
.nthm .t-sn{display:none}
html.lt .nthm .t-mn{display:none}html.lt .nthm .t-sn{display:block}
html.lt,html.lt body{background:#F4ECDB!important}
html.lt .app{background:radial-gradient(120% 46% at 50% 0%,rgba(140,200,120,.28),transparent 70%),linear-gradient(180deg,#E4F0E2 0%,#F1F4EC 36%,#F4ECDB 100%)!important}
html.lt .nh-n{color:#0C1003}
html.lt .nh .ib,html.lt .nst,html.lt .ng{background:#fff!important;border-color:rgba(12,16,3,.07)!important;color:#0C1003!important;box-shadow:0 1px 2px rgba(12,16,3,.04),0 8px 24px -18px rgba(12,16,3,.25)}
html.lt .nh-l{background:#0C1003!important;border-color:transparent!important}
html.lt .nst{color:#6B6F66}
html.lt .nst #light{color:#0C1003}
html.lt .nss i{background:rgba(12,16,3,.1)}
html.lt .nss em{color:#9A9E94}
html.lt .nss .on i{background:#A8853F;box-shadow:none}
html.lt .nss .on em{color:#0C1003}
html.lt .nb,html.lt .nq,html.lt .nl{color:#0C1003}
html.lt .nb-l,html.lt .nb-k small,html.lt .nq-n small,html.lt .nl-b small,html.lt .nl-r,html.lt .ntl a,html.lt .nr-c small{color:#6B6F66}
html.lt .nb-l .ltr,html.lt .nb-v:before,html.lt .nb-v span,html.lt #hgtd{color:#9A9E94}
html.lt .nb .chg{color:#0A8449}html.lt .nb .chg.dn{color:#D32F45}
html.lt .nb-g path[stroke]{stroke:#A8853F}html.lt .nb-g stop{stop-color:#C9983F}
html.lt .nb-d{background:#A8853F;box-shadow:0 0 0 4px rgba(141,182,0,.2)}
html.lt .nb-k,html.lt .nb-k div+div{border-color:rgba(12,16,3,.09)}
html.lt .nb-k b,html.lt .ntl b,html.lt .nl-r b,html.lt .nr-c b{color:#0C1003}
html.lt .nq+.nq,html.lt .nl+.nl{border-color:rgba(12,16,3,.07)}
html.lt .nq-i,html.lt .nl-i{background:#F0F2EA!important}
html.lt .nl-i{color:#0C1003}
html.lt .nq-p small.u,html.lt .nl-r b.u{color:#0A8449}
html.lt .nq-p small.d{color:#D32F45}
html.lt .nq-g path{filter:saturate(1.1) brightness(.82)}
html.lt .ntag{background:#D8AE5E;color:#0C1003}
html.lt .nchev{color:#B9BCB2}
html.lt .tab{box-shadow:0 14px 28px 16px rgba(243,245,238,.9),0 10px 24px -12px rgba(90,120,0,.45)!important}
html.lt .nq-i{filter:saturate(1.4) brightness(.78);background:#FBFCF7!important;border:1px solid rgba(12,16,3,.08)}
.nq-i{overflow:hidden}
.nq-i .nfl{width:100%;height:100%;background-size:cover;background-position:center;display:block}
.nq-i img{width:30px;height:30px;object-fit:contain}
html.lt .nq-i:has(img),html.lt .nq-i:has(.nfl){filter:none}
/* ===== polish + vibe ===== */
.app::before{display:block!important;content:''!important;position:absolute!important;left:0!important;right:0!important;top:0!important;height:440px!important;background:radial-gradient(rgba(216,174,94,.13) 1px,transparent 1.4px) 0 0/22px 22px!important;-webkit-mask-image:linear-gradient(180deg,#000 0%,transparent 100%);mask-image:linear-gradient(180deg,#000 0%,transparent 100%);pointer-events:none;z-index:0!important}
@keyframes nIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes nPulse{0%{box-shadow:0 0 0 0 rgba(216,174,94,.55)}100%{box-shadow:0 0 0 12px rgba(216,174,94,0)}}
@keyframes nDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.nh,.nst,.nb,.ntl,.ng{position:relative;animation:nIn .55s cubic-bezier(.2,.7,.2,1) both}
.nst{animation-delay:.05s}.nb{animation-delay:.1s}.ntl{animation-delay:.16s}.ng{animation-delay:.2s}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.nh,.nst,.nb,.ntl,.ng{animation:none}.nb-d{animation:none!important}}
.nst,.ng{border-radius:22px!important;box-shadow:inset 0 1px 0 rgba(var(--inkc),.06)}
.nss .on i{background:linear-gradient(90deg,#C9983F,#F3D898)!important}
.nb-l{gap:8px}
.nb-l img{width:26px;height:26px;object-fit:contain}
.nb-l .ltr{letter-spacing:.8px}
.nb-v{font-size:54px!important;font-variant-numeric:tabular-nums}
.nb .chg{background:rgba(52,199,123,.14)!important;padding:3px 10px!important;border-radius:999px!important;font-size:13.5px!important}
.nb .chg.dn{background:rgba(240,98,110,.14)!important}
.nb-g{height:104px!important}
.nb-ln{filter:drop-shadow(0 0 7px rgba(216,174,94,.6))}
.nb-d{animation:nPulse 1.8s ease-out infinite;right:10px!important}
.nb-k{border:0!important;gap:10px;margin-top:10px!important}
.nb-k div{padding:12px 14px!important;border:1px solid rgba(var(--inkc),.08)!important;border-radius:18px;background:rgba(var(--inkc),.05);box-shadow:inset 0 1px 0 rgba(var(--inkc),.06)}
.nb-k small:after{content:" · IQD";font-size:10.5px;opacity:.6;letter-spacing:.5px}
.ntl a{display:inline-flex;align-items:center;gap:2px}
.ntl a .nchev{width:14px;height:14px}
.nq{min-height:72px!important}
.nq-i{width:46px!important;height:46px!important;background:rgba(var(--inkc),.06)!important;border:1px solid rgba(var(--inkc),.07)}
.nq-i img{width:34px!important;height:34px!important;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
.nq-g{width:72px!important;height:30px!important}
.nq-p{gap:3px}
.nq-p small{padding:1px 8px;border-radius:999px;background:rgba(52,199,123,.13);font-size:11.5px!important}
.nq-p small.d{background:rgba(240,98,110,.13)}
.nl{min-height:68px!important}
.nl-i{width:42px!important;height:42px!important;border-radius:13px!important;background:rgba(216,174,94,.1)!important;color:#D8AE5E!important}
.nl-i:has(img){background:none!important;border-radius:50%!important;box-shadow:0 0 0 2px rgba(216,174,94,.35)}
.nl-i img{border-radius:50%!important}
/* bottom bar: calm glass, lime only on the active item */
.tab{left:16px!important;right:16px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important;max-width:408px!important;border-radius:24px!important;background:rgba(16,28,23,.8)!important;border:1px solid rgba(var(--inkc),.1)!important;padding:7px!important;backdrop-filter:blur(22px) saturate(1.4)!important;-webkit-backdrop-filter:blur(22px) saturate(1.4)!important;box-shadow:0 18px 40px -12px rgba(0,0,0,.75),inset 0 1px 0 rgba(var(--inkc),.07)!important}
.tab a,.tab a[aria-current=page]{color:#84908A!important;height:48px!important;gap:4px!important}
.tab a[aria-current=page]{color:var(--ink)!important}
.tab a[aria-current=page] span{background:#D8AE5E!important;color:#0C1003!important;padding:4px 18px!important;border-radius:999px!important;box-shadow:0 6px 16px -6px rgba(216,174,94,.75)!important}
.tab a svg{width:21px;height:21px}
.rxfab{bottom:calc(env(safe-area-inset-bottom,0px) + 92px)}
/* light mode, stronger text */
html.lt .app::before{background:radial-gradient(rgba(60,90,0,.16) 1px,transparent 1.4px) 0 0/22px 22px!important}
html.lt .nb-l,html.lt .nb-k small,html.lt .nq-n small,html.lt .nl-b small,html.lt .nl-r,html.lt .ntl a,html.lt .nst{color:#565B50!important}
html.lt .nb-l .ltr,html.lt .nb-v:before,html.lt .nb-v span,html.lt #hgtd{color:#7D8277!important}
html.lt .nss em{color:#7D8277}
html.lt .nss .on i{background:linear-gradient(90deg,#A8853F,#C9983F)!important}
html.lt .nb-ln{filter:none}
html.lt .nb-k div{background:#fff;border-color:rgba(12,16,3,.07)!important;box-shadow:0 1px 2px rgba(12,16,3,.04)}
html.lt .nq-i{filter:none!important;background:#F4F6EE!important;border-color:rgba(12,16,3,.06)}
html.lt .nq-i img{filter:drop-shadow(0 3px 4px rgba(12,16,3,.18))}
html.lt .nl-i{background:#EAF5C4!important;color:#3F5A00!important}
html.lt .nl-i:has(img){background:none!important;box-shadow:0 0 0 2px #C9E66A}
html.lt .nq-p small{background:rgba(10,132,73,.1)}html.lt .nq-p small.d{background:rgba(211,47,69,.09)}
html.lt .nb .chg{background:rgba(10,132,73,.1)!important}
html.lt .nchev{color:#9CA196!important}
html.lt .tab{background:rgba(255,255,255,.86)!important;border-color:rgba(12,16,3,.08)!important;box-shadow:0 16px 36px -14px rgba(12,16,3,.3)!important}
html.lt .tab a{color:#8A8F84!important}
html.lt .tab a[aria-current=page]{color:#0C1003!important}
.tab a span{padding:4px 18px!important}
.nq-g{width:60px!important}.nq-g svg{width:100%;height:100%}
.nq-p{min-width:72px!important}
.nq{gap:10px!important}
.tab{background:rgba(9,16,12,.94)!important}
html.lt .tab{background:rgba(255,255,255,.95)!important}
/* ===== shared surfaces, all pages ===== */
.card,.panel,.ne,.wn,.lr,.rsx,.nts .nt,.ax,.prc,.calc,.qhead,.sup,.pcd,.rnw,.lq,.wq-l,.zrs,.ibx,.inb,.trc,.cr,.cf,.pc,.mylv{border-radius:22px!important}
.card,.panel,.ne,.wn,.lr,.rsx,.nts .nt,.ax,.prc,.calc,.qhead,.sup,.pcd,.rnw{background:rgba(var(--inkc),.05)!important;border:1px solid rgba(var(--inkc),.08)!important;box-shadow:inset 0 1px 0 rgba(var(--inkc),.05)!important}
.seg2,.seg,.nsw,.tfchips{background:rgba(var(--inkc),.05)!important;border:1px solid rgba(var(--inkc),.08)!important}
.seg2 button,.seg button,.nsw a{height:38px!important;font-size:14.5px!important}
.seg2 button[aria-pressed=true],.seg button[aria-pressed=true],.nsw a[aria-current=page]{background:var(--lime)!important;color:var(--lk)!important;box-shadow:0 6px 14px -8px rgba(216,174,94,.6)!important}
.symchips button,.tfchips button,.mkf button,.wq-t button{height:36px!important;background:rgba(var(--inkc),.05)!important;border:1px solid rgba(var(--inkc),.08)!important;color:#84908A!important;font-size:13.5px!important}
.symchips button[aria-pressed=true],.tfchips button[aria-pressed=true],.mkf button[aria-pressed=true],.wq-t button[aria-pressed=true]{background:var(--lime)!important;color:var(--lk)!important;border-color:transparent!important;font-weight:600!important}
.sec b,.h2 b{font:600 17px K,sans-serif!important}
.sec a.sl{background:rgba(216,174,94,.12)!important;border:1px solid rgba(216,174,94,.2)!important;color:var(--lime)!important;height:32px!important;font-size:13.5px!important}
.acat button{border-radius:18px!important;background:rgba(var(--inkc),.05)!important;border:1px solid rgba(var(--inkc),.08)!important}
.acat button[aria-pressed=true]{background:rgba(216,174,94,.14)!important;border-color:rgba(216,174,94,.4)!important}
.acat-i{width:34px!important;height:34px!important;border-radius:11px!important;filter:saturate(.85)}
.acat b{font-size:13.5px!important}
.btn.pri,.unlock{background:var(--lime)!important;color:var(--lk)!important;box-shadow:0 10px 24px -12px rgba(216,174,94,.8)!important}
.btn.gh{background:rgba(var(--inkc),.06)!important;border:1px solid rgba(var(--inkc),.1)!important;color:var(--ink)!important}
.btn{border-radius:16px!important}
/* brand consistency: one accent for actions */
.dc-sh{background:var(--lime)!important;color:var(--lk)!important;border:0!important;box-shadow:0 10px 22px -14px rgba(216,174,94,.9)!important}
.acat-i{filter:saturate(.7) brightness(.95)!important;box-shadow:none!important}
.c-mt{background:linear-gradient(145deg,#E8CC8C,#B08A3C)!important}
.c-fx{background:linear-gradient(145deg,#8FD9B0,#3C8F63)!important}
.c-cr{background:linear-gradient(145deg,#E8B07A,#C07A2F)!important}
.c-st{background:linear-gradient(145deg,#8ED6CC,#2C8E86)!important}
/* inner pages in the home language */
.nh-t{flex:1;font:600 22px K,sans-serif;color:var(--ink)}
.nbx{margin-top:18px}
.nbx .nb-l img,.nbx .nb-l .nfl{width:26px;height:26px;border-radius:50%}
.nbx .nb-v{font-size:46px!important}
.nbx .nb-v:before{content:none}
.nbx .chg{all:unset;display:inline-flex;align-items:center;gap:5px;font:600 14px K,sans-serif;color:#7FD19B;background:rgba(52,199,123,.14);padding:3px 10px;border-radius:999px}
.nbx .chg.dn{color:#E88770;background:rgba(240,98,110,.14)}
.nbx .nb-c .ltr{font-size:13px;color:#84908A}
.ntl span{font-size:13px;color:#84908A}
.nq-l{width:100%;height:100%;display:grid;place-items:center;border-radius:50%;font:700 15px M,sans-serif;color:#0B0B0D}
.nq-l.gd{background:linear-gradient(145deg,#E8CC8C,#B08A3C)}.nq-l.sv{background:linear-gradient(145deg,#E6EAF2,#9AA3B5)}
.nq-l.gr{background:linear-gradient(145deg,#8FD9B0,#3C8F63);color:#fff}.nq-l.bl{background:linear-gradient(145deg,#8FC9E8,#2F7BAE);color:#fff}
.nq-l.or{background:linear-gradient(145deg,#E8B07A,#C07A2F);color:#fff}.nq-l.pu{background:linear-gradient(145deg,#B9A6E8,#6C5BC4);color:#fff}
.nq-l.in{background:linear-gradient(145deg,#8ED6CC,#2C8E86);color:#fff}.nq-l.dk{background:linear-gradient(145deg,#9AA0AE,#4A4F5C);color:#fff}
.nq-l.rd{background:linear-gradient(145deg,#F0A0A8,#C4454F);color:#fff}.nq-l.oil{background:linear-gradient(145deg,#A9A9A9,#4A4A4A);color:#fff}
.nq-p small.dim{color:#84908A;background:none;padding:0}
.nfoot{margin:10px 2px 0;display:flex;align-items:center;gap:6px;font-size:12.5px;color:#84908A}
.ngp{padding:14px}
.ngp .qtop{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.ngp .qtop b{font:600 17px K,sans-serif}
.ngp .tfchips{margin:12px 0 10px!important;padding:0!important}
.ngp .chwrap{margin:0!important;border-radius:16px;overflow:hidden}
.mkf{margin:16px -24px 0!important;padding:0 24px!important}
.seg2{margin:18px 0 0!important}
.nseg{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:18px -24px 0;padding:0 24px}
.nseg::-webkit-scrollbar{display:none}
.nseg button{position:relative;flex:none;height:38px;padding:0 16px;border-radius:999px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.08);color:#84908A;font:500 14.5px K,sans-serif}
.nseg button[aria-pressed=true]{background:var(--lime);color:var(--lk);border-color:transparent;font-weight:600}
.nseg em{font-style:normal;margin-inline-start:6px;font-size:11.5px;opacity:.8}
.nempty{display:grid;justify-items:center;text-align:center;gap:6px;padding:26px 20px}
.nempty img{width:88px;height:88px;object-fit:contain}
.nempty b{font:600 16px K,sans-serif}
.nempty small{font-size:13.5px;color:#84908A;line-height:1.7}
.nq-d{flex:none;font-size:12px;color:#84908A}
.nqn{align-items:flex-start;padding:14px 0}
.nqn .nq-i{margin-top:2px}
.nqn .nq-n small{white-space:normal;overflow:visible;line-height:1.7;margin-top:2px}
.nq-n b .dim{font-size:12px;opacity:.6}
.o-hit{color:#7FD19B}.o-miss{color:#E88770}.o-partial{color:#F5C66A}
.nk-plan{color:#D8AE5E}.nk-tip{color:#7FD8C8}
/* old cards brought into the new language */
.zn,.ztl-c,.ztr,.inb,.stg,.uc,.crs,.crh,.cd,.zrs,.rsh,.trc,.pcd,.rnw,.mylv,.lq{border-radius:22px!important}
.zn,.ztl-c,.ztr,.inb,.stg,.uc{background:rgba(var(--inkc),.05)!important;border:1px solid rgba(var(--inkc),.08)!important;box-shadow:inset 0 1px 0 rgba(var(--inkc),.05)!important}
.zn.old{opacity:.85}
.h2{margin:26px 2px 10px!important}
.h2 b{font:600 17px K,sans-serif!important}
.hd{display:flex;align-items:center;gap:8px;height:48px}
.hd h1{flex:1;font:600 22px K,sans-serif!important;margin:0!important}
.hd .ib,.nh .ib{width:42px;height:42px;background:rgba(var(--inkc),.06);border:1px solid rgba(var(--inkc),.08);color:var(--ink);box-shadow:none}
.nh .nh-l{background:rgba(var(--inkc),.06)}

/* ===== light mode (auto) ===== */
html.lt .h2 a{color:#4C6B00!important}
html.lt .ax{background:linear-gradient(165deg,#F7F7F8 0%,#F9F9FA 62%)!important}
html.lt .obi{background:linear-gradient(145deg,#8C70FF,#E6E4F0)!important;color:var(--ink)!important}
html.lt .axlock{background:linear-gradient(180deg,transparent,rgba(12,16,3,.92) 45%)!important;color:var(--ink)!important}
html.lt .rsh{background:linear-gradient(165deg,#F7F7F8,#F9F9FA 65%)!important}
html.lt .igi{background:rgba(12,16,3,.18)!important}
html.lt .wt.wf::before{background:linear-gradient(180deg,rgba(12,16,3,0) 35%,rgba(12,16,3,.78))!important}
html.lt .qic.fl em{background:#F8F8F9!important;color:var(--ink)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .lamp.g{background:radial-gradient(circle at 35% 30%,#9BFFD2,#2EE59D 55%,#EEF6F3)!important}
html.lt .lamp.r{background:radial-gradient(circle at 35% 30%,#FFC2CE,#FF5C7A 55%,#F3EAEC)!important}
html.lt .lamp.x{background:radial-gradient(circle at 35% 30%,#C9D0EE,#6B76A8 60%,#EDEEF5)!important}
html.lt .symchips button{background:rgba(12,16,3,.45)!important}
html.lt .dc{background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--c) 18%,transparent),transparent 60%),linear-gradient(165deg,#F7F7F8,#F9F9FA 70%)!important}
html.lt .stm{background:radial-gradient(110% 80% at 0% 0%,rgba(245,198,106,.16),transparent 60%),linear-gradient(165deg,#F9F8F7,#F9F9FA 70%)!important}
html.lt .stm-l{background:rgba(12,16,3,.25)!important}
html.lt .nx-c span{background:rgba(12,16,3,.35)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .ha-r.op b{color:#4C6B00!important}
html.lt .lq.usd{background:radial-gradient(120% 90% at 100% 0%,rgba(78,203,138,.18),transparent 55%),linear-gradient(165deg,#F8F9F8,#F9F9FA 70%)!important}
html.lt .lq.gold{background:radial-gradient(120% 90% at 100% 0%,rgba(245,198,106,.22),transparent 55%),linear-gradient(165deg,#FAF9F7,#F9F9FA 70%)!important}
html.lt .wq-i.oil{background:radial-gradient(circle at 35% 30%,#EFEFEF,#F7F7F7)!important}
html.lt .wq-i.bl{background:radial-gradient(circle at 35% 30%,#9EC5FF,#E6EAF1)!important}
html.lt .wq-i.pu{background:radial-gradient(circle at 35% 30%,#C9B8FF,#E5E3F0)!important}
html.lt .wq-i.dk{background:radial-gradient(circle at 35% 30%,#EFEFF1,#F6F6F8)!important}
html.lt .crs{background:radial-gradient(120% 120% at 100% 0%,rgba(245,198,106,.18),transparent 60%),linear-gradient(160deg,#FAF9F7,#F9F9FA)!important}
html.lt .crh{background:linear-gradient(165deg,#FAF9F7,#F9F9FA 75%)!important}
html.lt .zn{background:linear-gradient(160deg,#F7F7F9,#F9F9FA 70%)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .zn-bar{background:#EFEFF0!important}
html.lt .zn.i3{background:radial-gradient(120% 80% at 100% 0%,rgba(240,98,110,.16),transparent 55%),linear-gradient(160deg,#F9F7F8,#F9F9FA 70%)!important}
html.lt .zn.i2{background:radial-gradient(120% 80% at 100% 0%,rgba(245,198,106,.13),transparent 55%),linear-gradient(160deg,#F9F9F7,#F9F9FA 70%)!important}
html.lt .zn-v .act b{color:#4C6B00!important}
html.lt .znx{background:linear-gradient(140deg,#F9F3F6,#F8F6FA 55%,#F8F7FB)!important}
html.lt .ztl-c{background:linear-gradient(160deg,#F7F7F9,#F9F9FA)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .ztl.hit .ztl-c{background:radial-gradient(120% 90% at 0% 100%,rgba(78,203,138,.12),transparent 60%),linear-gradient(160deg,#F8F9F9,#F9F9FA)!important}
html.lt .zmo summary{color:#4C6B00!important}
html.lt .ztr{background:linear-gradient(160deg,#F7F7F9,#F9F9FA)!important}
html.lt .ztr-g .e{background:rgba(12,16,3,.12)!important}
html.lt .cc{background:radial-gradient(120% 100% at 100% 0%,color-mix(in srgb,var(--a) 35%,transparent),transparent 60%),linear-gradient(160deg,#F7F7F9,#F9F9FA)!important}
html.lt .cd{background:linear-gradient(165deg,#F7F7F9,#F9F9FA 70%)!important}
html.lt .cf{background:linear-gradient(150deg,color-mix(in srgb,var(--a) 55%,#F7F7FA),#F6F6FA 60%,#F8F8FA)!important}
html.lt .cc2{background:radial-gradient(120% 140% at 100% 50%,color-mix(in srgb,var(--a) 22%,transparent),transparent 55%),linear-gradient(160deg,#F7F7F9,#F9F9FA)!important}
html.lt .cx{background:linear-gradient(160deg,color-mix(in srgb,var(--a) 45%,#F7F7FA),#F8F8FA 70%)!important}
html.lt .cr{background:linear-gradient(160deg,#F7F7F9,#F8F8FA)!important}
html.lt .lsl{background:linear-gradient(160deg,color-mix(in srgb,var(--a) 22%,#F7F7F9),#F7F7FA)!important}
html.lt .rmn{color:#4C6B00!important}
html.lt .rmm p{background:#F5F5F9!important}
html.lt .hav i{background:#F0F0F1!important}
html.lt .fc.w{background:linear-gradient(160deg,#F8FAF6,#F9FBF8 70%)!important}
html.lt .fc.t{background:linear-gradient(160deg,#FAF5F9,#FAF7FA 70%)!important}
html.lt .hero .pct,.phero .pct{background:rgba(12,16,3,.65)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .ne-v .a b{color:#4C6B00!important}
html.lt .mnu-i.g{background:linear-gradient(160deg,#F8FAF6,#F9FBF8 70%)!important}
html.lt .trc{background:linear-gradient(160deg,#F8FAF6,#F9FBF8 70%)!important}
html.lt .cm.r p{background:#F7F7F9!important}
html.lt .hx{background:radial-gradient(90% 80% at 100% 0%,rgba(245,198,106,.2),transparent 55%),linear-gradient(155deg,#EEF6F5 0%,#F2F7F8 42%,#F3F2F8 100%)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .hx-l{background:rgba(12,16,3,.35)!important;color:var(--ink)!important}
html.lt .hx-c>div{background:rgba(12,16,3,.32)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .tiles .tile:nth-child(1){background:linear-gradient(160deg,#ECF5F2,#F3F9F8 58%,#F7FAF9)!important}
html.lt .tiles .tile:nth-child(2){background:linear-gradient(160deg,#EAEDF1,#F2F4F7 58%,#F6F7F9)!important}
html.lt .tiles .tile:nth-child(3){background:linear-gradient(160deg,#8C6B3E,#F7F4F1 58%,#FAF8F7)!important}
html.lt .tile .go,.du-go{background:rgba(12,16,3,.35)!important;color:var(--ink)!important}
html.lt .du-r{background:linear-gradient(160deg,#EDF5F5 0%,#F2F5F8 55%,#F3F1F7 100%)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .du-c{background:radial-gradient(130% 110% at 0% 0%,rgba(245,198,106,.3),transparent 60%),linear-gradient(160deg,#F6F3EE,#F9F7F4 55%,#FAF9F8)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .hero .tg,.phero .tg{background:rgba(12,16,3,.45)!important;color:var(--ink)!important}
html.lt .wk{background:linear-gradient(145deg,#3FB8AF,#EEF5F6 45%,#EEEDF5)!important}
html.lt .ppro{background:linear-gradient(160deg,#F7F9F6,#F8FAF8 70%)!important}
html.lt .zrs{background:linear-gradient(155deg,#F2F8F6 0%,#F5FAF7 48%,#F8FAF8 100%)!important;border-color:rgba(12,16,3,.08)!important}
html.lt .nk-plan{color:#4C6B00!important}
html.lt .lsp{background:#F7F7F9!important}
html.lt .lsp-st{background:radial-gradient(120% 90% at 80% 0%,#F1F1F8,#F7F7FA 62%)!important}
html.lt .lsp-big{background:rgba(12,16,3,.5)!important}
html.lt .lsp-tr button{background:#F7F7F9!important}
html.lt .lsp-qz{background:linear-gradient(160deg,#F4F3F9,#F7F7FA)!important}
:root{--inkc:255,255,255}
html.lt{color-scheme:light;--inkc:12,16,3;--bg:#F4ECDB;--s1:#FFFFFF;--s2:#F7F8F2;--ln:rgba(12,16,3,.08);--ln2:rgba(12,16,3,.14);--ink:#0C1003;--mut:#565B50;--dim:#7D8277;--up:#0A8449;--dn:#D32F45}
html.lt,html.lt body{background:#F4ECDB!important;color:#0C1003}
html.lt .card,html.lt .panel,html.lt .ne,html.lt .wn,html.lt .lr,html.lt .rsx,html.lt .ax,html.lt .prc,html.lt .calc,html.lt .qhead,html.lt .sup,html.lt .pcd,html.lt .rnw{background:#fff!important;border-color:rgba(12,16,3,.07)!important;box-shadow:0 1px 2px rgba(12,16,3,.04),0 12px 30px -24px rgba(12,16,3,.35)!important}
html.lt .seg2,html.lt .seg,html.lt .nsw,html.lt .tfchips,html.lt .symchips button,html.lt .mkf button,html.lt .wq-t button,html.lt .acat button{background:#fff!important;border-color:rgba(12,16,3,.08)!important;color:#565B50!important}
html.lt .seg2 button[aria-pressed=true],html.lt .seg button[aria-pressed=true],html.lt .nsw a[aria-current=page],html.lt .symchips button[aria-pressed=true],html.lt .tfchips button[aria-pressed=true],html.lt .mkf button[aria-pressed=true],html.lt .wq-t button[aria-pressed=true]{background:#D8AE5E!important;color:#0C1003!important}
html.lt .acat button[aria-pressed=true]{background:#EDFAC0!important;border-color:#C9E66A!important;color:#0C1003!important}
html.lt .btn.gh{background:#fff!important;border-color:rgba(12,16,3,.1)!important;color:#0C1003!important}
html.lt .sec a.sl{background:rgba(216,174,94,.3)!important;border-color:#CBE86B!important;color:#3F5A00!important}
/* things that stay dark in light mode keep white text */
html.lt .agr,html.lt .lgs,html.lt .tvo,html.lt .obw,html.lt .igw,html.lt .zoom,html.lt .shotlk,html.lt #splash,html.lt .toast,html.lt .tst,html.lt .viz,html.lt .fsb,html.lt .chwrap.fs .fsx,html.lt .obs,html.lt .igs,html.lt .lkx,html.lt .lkx *{color:#fff}
html.lt .agr>div,html.lt .lgs>div,html.lt .obs,html.lt .igs{background:#fff!important;color:#0C1003}
html.lt .agr>div *,html.lt .lgs>div *,html.lt .obs *,html.lt .igs *{color:inherit}
html.lt .lgs>div b,html.lt .agr>div b{color:#0C1003}
/* chat bars */
html.lt .chd{background:linear-gradient(180deg,#F4ECDB 75%,rgba(243,245,238,0))!important}
html.lt .cbar{background:linear-gradient(180deg,rgba(243,245,238,0),#F4ECDB 30%)!important}
html.lt .cin{background:#fff!important;border:1px solid rgba(12,16,3,.1)!important;color:#0C1003!important}
html.lt .cin::placeholder{color:#8A8F84}
html.lt .cm.r p{background:#fff!important;color:#0C1003!important;box-shadow:0 1px 2px rgba(12,16,3,.05)}
html.lt .cm.r img{background:#EDEFE7!important}
html.lt .rd,html.lt .cout>div{background:rgba(12,16,3,.05)!important}
html.lt .pb,html.lt .trd i,html.lt .sw{background:rgba(12,16,3,.12)!important}
html.lt .ppro-ex{background:rgba(12,16,3,.06)!important}
html.lt .axc{background:#fff!important}
/* course cards */
html.lt .cf b,html.lt .cc2 b,html.lt .cx b,html.lt .cd b,html.lt .cr b{color:#0C1003!important}
html.lt .cf p,html.lt .cc2 small,html.lt .cx p,html.lt .cx-m span,html.lt .cd p,html.lt .cr-s,html.lt .lsl small{color:#565B50!important}
html.lt .cf-l{background:rgba(12,16,3,.08)!important;color:#0C1003!important}
html.lt .cok,html.lt .cfree,html.lt .cc em,html.lt .cr-n{color:#3F5A00!important}
html.lt .cf-go{background:#0C1003!important;color:#D8AE5E!important}
html.lt .cc2-i,html.lt .cc-i,html.lt .cx-i,html.lt .lsl-i,html.lt .cr-p{filter:saturate(.9) brightness(.92)}
html.lt .dc-sh{background:#D8AE5E!important;color:#0C1003!important}
/* lesson player: stage stays dark, the rest follows the theme */
html.lt .lsp{background:#fff!important;border-color:rgba(12,16,3,.07)!important;box-shadow:0 1px 2px rgba(12,16,3,.04),0 12px 30px -24px rgba(12,16,3,.35)!important}
html.lt .lsp-st{background:radial-gradient(120% 90% at 80% 0%,#1B2A24,#11111B 62%)!important}
html.lt .lsp-st *{color:#fff}
html.lt .lsp-st .lsp-cap i{color:rgba(255,255,255,.45)!important}
html.lt .lsp-st .lsp-cap i.on{color:#fff!important}
html.lt .lsp-ctl button{background:rgba(12,16,3,.06)!important;color:#0C1003!important}
html.lt .lsp-tr button{background:#fff!important;border-color:rgba(12,16,3,.08)!important;color:#565B50!important}
html.lt .lsp-tr button.on{color:#0C1003!important;background:rgba(216,174,94,.2)!important}
html.lt .lsp-q button{background:#fff!important;border-color:rgba(12,16,3,.1)!important;color:#0C1003!important}
html.lt .lsp-qz{background:#F7FBE8!important;border-color:#CBE86B!important}
html.lt .lsp-bar s{background:#0C1003!important}
html.lt .lsn-l,html.lt .lsp-l,html.lt .lsl b{color:#3F5A00!important}
html.lt [class*=lsn] small,html.lt .lsp-tm{color:#565B50!important}
html.lt .lsh-c{color:#3F5A00!important;background:rgba(12,16,3,.06)!important}
html.lt .lsh p{color:#565B50!important}
html.lt .zrs-h small,html.lt .zrs-l small{color:#565B50!important}
html.lt .zrs-l b,html.lt .zrs-b .dnt-c b{color:#0C1003!important}
html.lt .zrs-s .y b,html.lt .zrs-s .y small{color:#8A6A18!important}
html.lt .zrs-s .g small{color:#0A8449!important}
html.lt .zrs-s .y{background:rgba(245,198,106,.16)!important;border-color:rgba(190,150,60,.35)!important}
html.lt .lq-r b{color:#7A5E12!important}
html.lt .lq-r b.dim{color:#8A8F84!important}
html.lt .lq-r.lqh{color:#6B6F66!important;background:rgba(245,198,106,.16)!important}
html.lt .bet-k b{color:#3F5A00!important}
html.lt .stg-i{color:#3F5A00!important;background:rgba(216,174,94,.3)!important}
html.lt .nh-t{color:#0C1003}
html.lt .nbx .nb-c .ltr,html.lt .ntl span,html.lt .nfoot,html.lt .nq-p small.dim{color:#565B50!important}
html.lt .ngp{background:#fff!important}
html.lt .zn-tm b,html.lt .zn-h b{color:#0C1003!important}
html.lt .zn-ok,html.lt .zn-tm small{color:#4C6B00!important}

/* fonts: breathing room for the new family */
.nst{font-size:12.5px}
.nst #light,.nst #lsess{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nst #light{flex:none}
.nst #lsess{flex:1;text-align:end}
.nss em{font-size:11px}
.nseg em{margin-inline-start:7px;padding-inline-start:7px;border-inline-start:1px solid rgba(var(--inkc),.25)}
.nseg button[aria-pressed=true] em{border-color:rgba(12,16,3,.3)}
.tab a em{font-size:10.5px;letter-spacing:-.1px}
/* inbox: delete button no longer sits on the time */
.inb{padding:14px!important;gap:12px}
.inb-x{left:12px;top:14px;min-width:28px;height:28px}
.inb .nth{justify-content:flex-start;gap:10px;flex-wrap:wrap}
.inb .inb-k{flex:none}
.wago{background:rgba(var(--inkc),.07);color:#84908A;border-radius:999px;height:26px}
.nth .inb-k{color:#84908A}
html.lt .wago{background:rgba(12,16,3,.06)!important;color:#565B50!important}
html.lt .nth .inb-k{color:#565B50!important}
html.lt .inb p,html.lt .inb-k{color:#565B50!important}
html.lt .inb b{color:#0C1003!important}
/* analysis card: fewer things on screen */
.ax{padding:16px!important}
.axh{margin-bottom:12px}
.axt{font:600 16.5px K,sans-serif}
.axs{font-size:12.5px;color:#84908A}
.axc{border-radius:16px!important;overflow:hidden}
.axtiles{display:flex;gap:8px;margin-top:12px}
.axtiles>div{flex:1;min-width:0}
.axtiles>div{padding:10px 8px;border-radius:14px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.07);text-align:center}
.axtiles small{display:block;font-size:11.5px;color:#84908A;margin-bottom:3px}
.axtiles b{font:600 15.5px K,sans-serif}
.axsum{margin:14px 0 0;font-size:14.5px;line-height:1.85;color:var(--ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.zmo{margin-top:12px;border-top:1px solid rgba(var(--inkc),.08);padding-top:10px}
.zmo summary{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;list-style:none;font:500 14px K,sans-serif;color:#84908A;padding:4px 0}
.zmo summary::-webkit-details-marker{display:none}
.zmo summary svg{transform:rotate(-90deg);transition:transform .2s}
.zmo[open] summary svg{transform:rotate(90deg)}
.zmo-b{padding-top:10px}
.zmo-b .zlv{margin-top:8px}
.axshr{display:inline-flex;align-items:center;gap:7px;margin-top:12px;height:38px;padding:0 15px;border-radius:999px;background:rgba(var(--inkc),.06);border:1px solid rgba(var(--inkc),.09);color:var(--ink);font:500 13.5px K,sans-serif}
.axout{margin-top:12px;position:relative}
.axout .mut{font-size:13px}
.zsc{display:none!important}
html.lt .axtiles>div{background:#F6F8F0!important;border-color:rgba(12,16,3,.06)!important}
html.lt .axtiles small,html.lt .axs,html.lt .zmo summary{color:#565B50!important}
html.lt .axshr{background:#F6F8F0!important;border-color:rgba(12,16,3,.08)!important;color:#0C1003!important}
/* news card: two clean lines */
.zn{padding:14px 16px!important}
.zn-h2{display:flex;align-items:center;gap:9px}
.zn-t{flex:none;font:600 14px K,sans-serif;color:var(--ink);background:rgba(var(--inkc),.07);padding:3px 9px;border-radius:9px}
.zn-n{flex:1;min-width:0;font:600 15.5px/1.5 K,sans-serif}
.zn-ok{flex:none;color:#7FD19B;display:flex}
.zn-l{display:flex;align-items:center;gap:7px;margin-top:8px;font-size:12.5px;color:#84908A}
.zn-l .zn-fl{width:16px;height:16px;border-radius:50%;background-size:cover;background-position:center;flex:none}
.zn-d{width:7px;height:7px;border-radius:50%;background:#84908A}
.zn.i2 .zn-d{background:#F5C66A}.zn.i3 .zn-d{background:#E88770}
.zn-v2{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:12.5px;color:#84908A}
.zn-v2 b{font:600 14px K,sans-serif;color:var(--ink);margin-inline-start:3px}
.zn-v2 .act.hi b{color:#7FD19B}.zn-v2 .act.lo b{color:#E88770}
.zn-v,.zn-im,.zn-nm,.zn-tm{display:none!important}
.zn-rd{margin-top:10px;font-size:13px;line-height:1.8;color:#84908A}
html.lt .zn-t{background:rgba(12,16,3,.06)!important;color:#0C1003!important}
html.lt .zn-l,html.lt .zn-v2,html.lt .zn-rd{color:#565B50!important}
html.lt .zn-v2 b{color:#0C1003!important}
/* ===== GX: Wall Street gold ===== */
@font-face{font-family:PF;src:url(pf-600.woff2) format('woff2');font-weight:100 650;font-display:swap}
@font-face{font-family:PF;src:url(pf-700.woff2) format('woff2');font-weight:651 900;font-display:swap}
@font-face{font-family:CZ;src:url(cz-700.woff2) format('woff2');font-weight:100 900;font-display:swap}
:root{--bg:#070605;--s1:#15110C;--s2:#1C1711;--ink:#F4ECDB;--mut:#A9A196;--dim:#857D72;--acc:#D8AE5E;--acc2:#F3D898;--ind:#D8AE5E;--ind2:#F3D898;--lime:#D8AE5E;--lime2:#F3D898;--lk:#17120A;--gold:#D8AE5E;--up:#7FD19B;--dn:#E88770;--ln:rgba(244,236,219,.09);--ln2:rgba(216,174,94,.24);--gg:linear-gradient(180deg,#F3D898,#C9983F);--cd:linear-gradient(160deg,#1C1711,#0E0C09)}
html.lt{--bg:#F1EADB;--s1:#FBF6EA;--s2:#F6F0E2;--ink:#17120A;--mut:#6B6357;--dim:#8A8174;--acc:#94701F;--acc2:#B38A34;--ind:#94701F;--lime:#94701F;--lime2:#B38A34;--gold:#94701F;--up:#1F6B45;--dn:#A23E31;--ln:rgba(23,18,10,.1);--ln2:rgba(148,112,31,.35);--cd:linear-gradient(160deg,#FFFDF7,#F7F1E3)}
:root .app *:not(#_){font-variant-numeric:lining-nums!important;font-feature-settings:"lnum" 1!important}
body{background:var(--bg)!important;color:var(--ink)}
.app{background:radial-gradient(90% 420px at 30% 60px,rgba(216,150,50,.2),transparent 70%),var(--bg)!important}
html.lt .app{background:radial-gradient(90% 420px at 30% 60px,rgba(216,150,50,.16),transparent 70%),var(--bg)!important}
.app::before{display:none!important}
.ltr{font-family:PF,K,sans-serif!important;letter-spacing:0!important;font-weight:600}
.gx-gt{background:linear-gradient(180deg,#F8E3AC,#C9983F);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent}
html.lt .gx-gt{background:linear-gradient(180deg,#B38A34,#7A5A14);-webkit-background-clip:text;background-clip:text}
.gx-im{position:absolute;mix-blend-mode:screen;pointer-events:none;max-width:none}
/* header */
.nh{padding-top:6px;gap:8px!important}
.ib{background:rgba(var(--inkc),.07)!important;border:0!important;border-radius:50%!important;color:var(--ink)!important;width:38px!important;height:38px!important;box-shadow:none!important}
.lgb{font:700 10.5px/1 CZ,K,sans-serif!important}
.nh-t{font:700 25px/1.3 K,sans-serif!important;letter-spacing:0!important;white-space:nowrap;min-width:0;color:var(--ink)!important}
.gx-lg{display:flex;align-items:center;gap:9px;direction:ltr;margin-inline-end:auto;order:-1}
.gxh{flex-direction:row}
.gx-lg i{width:34px;height:34px;border-radius:50%;border:1px solid var(--acc);display:grid;place-items:center;font:700 15px/1 CZ,serif;color:var(--acc2);font-style:normal;box-shadow:0 0 0 3px var(--bg),0 0 0 4px var(--ln2)}
.gx-lg b{font:700 19px/1 CZ,serif;letter-spacing:.22em;background:linear-gradient(180deg,#F8E3AC,#C9983F);-webkit-background-clip:text;background-clip:text;color:transparent}
html.lt .gx-lg b{background:linear-gradient(180deg,#B38A34,#7A5A14);-webkit-background-clip:text;background-clip:text}
/* image cards share a dark surface in both themes */
.gx-hero,.gx-sq,.gx-wd,.gx-rh,.gx-ac,.nbx,.gx-ph,.cf{--ink:#F4ECDB;--mut:#A9A196;--acc:#D8AE5E;--acc2:#F3D898;--ln:rgba(244,236,219,.09);--ln2:rgba(216,174,94,.24);--inkc:255,255,255;--up:#7FD19B;--dn:#E88770;color:#F4ECDB!important;position:relative;display:block;overflow:hidden;border-radius:28px!important;border:1px solid rgba(216,174,94,.24)!important;box-shadow:inset 0 1px 0 rgba(255,235,190,.08),0 24px 40px -26px rgba(0,0,0,.9)!important;text-decoration:none}
.gx-hero{height:238px;margin-top:14px;padding:18px 18px 0;background:radial-gradient(90% 100% at 18% 60%,rgba(200,140,50,.34),transparent 62%),linear-gradient(160deg,#1F1911,#0C0A08)}
.gx-hero .gx-im{width:236px;left:-70px;bottom:34px}
.gx-hero::after{content:"";position:absolute;inset:0 0 0 38%;background:linear-gradient(90deg,transparent,rgba(12,10,8,.82) 45%);pointer-events:none}
.gx-hero>*:not(.gx-im){position:relative;z-index:2}
.gx-tag{display:inline-flex;gap:6px;align-items:center;font:500 12px/1.4 K,sans-serif;background:rgba(244,236,219,.1);border-radius:99px;padding:5px 12px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#F4ECDB}
.gx-tag .ltr{font:700 9.5px/1 CZ,serif!important;letter-spacing:.16em!important;color:#F3D898}
.gx-px{display:block;font:600 44px/1 PF,serif!important;direction:ltr;text-align:right;margin-top:18px;text-shadow:0 4px 24px #000;color:#F4ECDB}
.gx-px span,.gx-px small{font-size:.44em;color:#CDBF9F}
.gx-cg{display:flex;flex-direction:row-reverse;justify-content:flex-end;gap:8px;align-items:center;margin-top:10px}
.gx-cg .chg,.nbx .chg{font:700 13px/1 PF,serif!important;direction:ltr;background:var(--gg)!important;color:#17120A!important;border-radius:99px!important;padding:6px 11px!important;border:0!important}
.gx-cg .chg *,.nbx .chg *{color:#17120A!important;background:none!important}
.gx-cg #hgtd{font:600 12.5px/1 PF,serif!important;color:#CDBF9F!important}
.gx-lt{font:500 12px/1 K,sans-serif;color:#CDBF9F;margin-top:10px;display:flex;align-items:center;gap:6px;justify-content:flex-start}
.gx-lt i{width:6px;height:6px;border-radius:50%;background:#A9A196;display:inline-block}.gx-lt i.g{background:#7FD19B;box-shadow:0 0 8px #7FD19B}.gx-lt i.y{background:#E9B949}.gx-lt i.r{background:#E88770}
.gx-ss{position:absolute!important;left:0;right:0;bottom:0;display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:0!important;margin:0!important;background:rgba(7,6,5,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid rgba(216,174,94,.24);z-index:3!important}
.gx-ss span{display:block!important;text-align:center;padding:10px 0;border:0!important;border-radius:0!important}
.gx-ss i{display:none!important}
.gx-ss em{font:500 12px/1 K,sans-serif!important;font-style:normal!important;color:#A9A196!important}
.gx-ss .on em{color:#F4ECDB!important}
.gx-ss .on em::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#7FD19B;box-shadow:0 0 8px #7FD19B;margin-inline-end:6px;vertical-align:middle}
.gx-st{display:grid;grid-template-columns:repeat(3,1fr);margin-top:16px}
.gx-st>*{text-align:center;text-decoration:none;color:var(--ink);min-width:0}
.gx-st>*+*{border-inline-start:1px solid var(--ln2)}
.gx-st b{display:block;font:700 23px/1.2 PF,serif!important;direction:ltr}
.gx-st small{font:500 12px/1.3 K,sans-serif;color:var(--mut)}
.gx-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.gx-sq{height:168px;padding:14px;background:radial-gradient(90% 90% at 20% 80%,rgba(210,150,40,.38),transparent 65%),linear-gradient(160deg,#1C1711,#0E0C09)}
.gx-sq .gx-im{width:112px;left:-22px;bottom:-16px}
.gx-sq+.gx-sq .gx-im{width:104px;left:-10px;bottom:-8px}
.gx-sq h4,.gx-wd h4{font:600 15px/1.4 K,sans-serif;position:relative;margin:0;color:#F4ECDB}
.gx-sq p,.gx-wd p{font:400 12px/1.4 M,sans-serif;color:#A9A196;position:relative;margin:1px 0 0}
.gx-sq .v{position:absolute;inset-inline-start:14px;bottom:12px;text-align:start;text-shadow:0 2px 14px #000,0 0 4px #000}
.gx-sq .v b{display:block;font:700 22px/1.1 PF,serif!important;direction:ltr;text-align:right}
.gx-sq .v small{font:500 11px/1 K,sans-serif;color:#A9A196}
.gx-wd{min-height:104px;margin-top:10px;padding:14px 16px;background:radial-gradient(60% 120% at 12% 60%,rgba(200,130,40,.3),transparent 65%),linear-gradient(160deg,#1C1711,#0E0C09)}
.gx-wd .gx-im{width:112px;left:2px;bottom:-8px}
.gx-wd h4,.gx-wd p,.gx-cd{max-width:66%}
.gx-cd{display:flex;gap:6px;margin-top:8px;position:relative;flex-wrap:wrap}
.gx-cd span{background:rgba(244,236,219,.08);border:1px solid rgba(216,174,94,.24);border-radius:10px;padding:3px 9px;display:inline-flex;align-items:baseline;gap:4px}
.gx-cd b{font:700 15px/1.3 PF,serif!important;color:#F3D898}
.gx-cd small{font:500 10.5px/1 K,sans-serif;color:#A9A196}
/* sections, lists */
.ntl{margin-top:24px!important}
.ntl b{font:700 18px/1.3 K,sans-serif!important;color:var(--ink)!important}
.ntl a{color:var(--acc2)!important;font:500 12.5px/1 K,sans-serif!important}
html.lt .ntl a{color:var(--acc)!important}
.ng,.card,.panel{background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding-inline:0!important;animation:none!important}
.nq,.nl{padding:12px 0!important;border-bottom:1px solid var(--ln)!important;border-top:0!important;min-height:0!important}
.lxc,.gx-rg,.nl-i,.nq-i{width:40px!important;height:40px!important;border-radius:50%!important;border:1px solid var(--ln2)!important;background:rgba(216,174,94,.08)!important;display:grid!important;place-items:center;color:var(--acc2)!important;flex:none}
html.lt .lxc,html.lt .gx-rg,html.lt .nl-i,html.lt .nq-i{color:var(--acc)!important}
.lxc{font:700 15px/1 PF,serif!important;direction:ltr}
.nl-i img,.nq-i img{width:100%;height:100%;border-radius:50%;object-fit:contain}
.nq-n b,.nl-b b{font:600 15px/1.4 K,sans-serif!important;color:var(--ink)!important}
.nq-n small,.nl-b small{font-size:12px!important;color:var(--mut)!important}
.nq-p b{font:700 20px/1 PF,serif!important;color:var(--ink)!important}
.nq-p small{font:600 12.5px/1 PF,serif!important;background:none!important;padding:0!important}
.nq-p small.u{color:var(--up)!important}.nq-p small.d{color:var(--dn)!important}
.nl-r{color:var(--mut)!important}.nl-r b{font:700 18px/1 PF,serif!important}
.ntag{background:var(--gg)!important;color:#17120A!important}
/* bottom bar */
.tab{left:0!important;right:0!important;bottom:0!important;max-width:440px!important;margin:0 auto!important;display:grid!important;grid-template-columns:repeat(5,1fr)!important;gap:0!important;height:auto!important;padding:11px 0 calc(env(safe-area-inset-bottom,0px) + 12px)!important;border-radius:0!important;background:rgba(12,10,8,.92)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;border:0!important;border-top:1px solid var(--ln2)!important;box-shadow:none!important}
html.lt .tab{background:rgba(251,246,234,.94)!important}
.tab a{position:relative;display:grid!important;justify-items:center;gap:4px!important;width:auto!important;height:auto!important;background:none!important;border:0!important;border-radius:0!important;padding:0!important;color:var(--mut)!important;transform:none!important;box-shadow:none!important}
.tab a span{background:none!important;padding:0!important;color:inherit!important;box-shadow:none!important;display:block!important}
.tab a svg{width:21px;height:21px;display:block}
.tab a em{display:block!important;font:500 11px/1.2 K,sans-serif!important;font-style:normal!important;color:inherit!important}
.tab a[aria-current=page]{color:var(--acc2)!important}
html.lt .tab a[aria-current=page]{color:var(--acc)!important}
.tab a[aria-current=page]::before{content:"";position:absolute;top:-12px;left:50%;width:34px;height:3px;border-radius:0 0 4px 4px;background:linear-gradient(90deg,#C9983F,#F3D898);transform:translateX(-50%);box-shadow:0 4px 14px rgba(216,174,94,.7)}
/* generic surfaces */
.zrs,.ztl-c,.ppro,.stm,.dc,.sti,.ax,.zn,.inb,.pcd,.stg,.trc,.prc,.calc,.sup,.uc,.rnw,.mylv,.lgp,.zmo,.cc2,.lx-pp{background:var(--cd)!important;border:1px solid var(--ln2)!important;box-shadow:inset 0 1px 0 rgba(255,235,190,.06)!important;border-radius:24px!important}
.zrs-g,.cf-g{display:none!important}
.btn.pri,.unlock,.dc-sh,.axshr,.ppro-c{background:var(--gg)!important;color:#17120A!important;border-radius:99px!important;border:0!important;box-shadow:0 10px 24px -12px rgba(216,174,94,.7)!important}
.btn.pri *,.unlock *,.dc-sh *{color:#17120A!important}
.pill{border-radius:99px!important}
.supi,.sti svg{color:var(--acc2)!important}.supi{background:rgba(216,174,94,.1)!important}
.qch{background:var(--gg)!important;color:#17120A!important}
.rxfab{width:50px!important;height:50px!important;background:#15110C!important;border:1px solid var(--acc)!important;box-shadow:0 10px 24px -10px rgba(0,0,0,.7)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 84px)!important}
.rxfab img{filter:none!important}
.dc-s,.ztl-i.hit{background:var(--gg)!important;color:#17120A!important;box-shadow:none!important}
.dc-t b{color:var(--ink)!important}
.dc-p{background:rgba(216,174,94,.08)!important;border-color:var(--ln2)!important}.dc-p b{color:var(--acc2)!important}
html.lt .dc-p b{color:var(--acc)!important}
.dc-l{background:linear-gradient(270deg,rgba(var(--inkc),.15),var(--acc))!important}
/* analysis */
.gx-a{margin-top:18px;position:relative}
.gx-a+.gx-a{margin-top:34px;padding-top:24px;border-top:1px solid var(--ln)}
.gx-ah h2{font:700 27px/1.3 K,sans-serif;margin:0;color:var(--ink)}
.gx-ah small{font:400 12.5px/1.4 M,sans-serif;color:var(--mut)}
.gx-ac{margin-top:14px;background:linear-gradient(160deg,#1C1711,#0E0C09)}
.gx-ct{padding:12px 14px 4px}
.gx-ac .axc{margin:0!important;border-radius:0!important;background:none!important;border:0!important;position:relative;overflow:hidden}
.gx-ac .axlock{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,8,6,.55)!important}
.gx-ac .axlock span{width:54px;height:54px;border-radius:50%;background:var(--gg);color:#17120A;display:grid;place-items:center}
.tvfs{background:rgba(244,236,219,.14)!important;color:#F4ECDB!important}
.gx-tri{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border-top:1px solid var(--ln2)}
.gx-tri>div{text-align:center;padding:10px 4px;min-width:0}
.gx-tri>div+div{border-inline-start:1px solid var(--ln2)}
.gx-tri small{display:block;font:500 12px/1.3 K,sans-serif;color:var(--mut)}
.gx-tri b{display:block;font:700 21px/1.2 PF,serif!important;direction:ltr;color:var(--ink);white-space:nowrap}
.gx-tri .g b{background:linear-gradient(180deg,#F8E3AC,#C9983F);-webkit-background-clip:text;background-clip:text;color:transparent}
.gx-tri.blur b{filter:blur(7px);opacity:.6}
.gx-tri.card0{border:1px solid var(--ln2);border-radius:24px;background:var(--cd);margin-top:18px}
html.lt .gx-tri.card0 .g b{background:linear-gradient(180deg,#B38A34,#7A5A14);-webkit-background-clip:text;background-clip:text}
.gx-tx{font:400 13.5px/1.9 M,sans-serif;color:var(--mut);margin:12px 0 0}
.gx-bt{display:flex;gap:8px;margin-top:12px}
.gx-bt .m{flex:1;height:52px;border:0;border-radius:99px;background:var(--gg);color:#17120A;font:600 14.5px/1 K,sans-serif;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;text-decoration:none;box-shadow:0 10px 24px -12px rgba(216,174,94,.7)}
.gx-a .zmo{margin-top:10px;padding:4px 16px}
.gx-a .axout{margin-top:10px}
/* news */
.lx-dy{display:flex;gap:6px;margin-top:14px}
.lx-dy button{flex:1;min-width:0;border:1px solid var(--ln2);background:var(--cd);border-radius:16px;padding:9px 0 7px;color:var(--mut);cursor:pointer;font:inherit}
.lx-dy small{display:block;font:500 10.5px/1.2 K,sans-serif;white-space:nowrap;overflow:hidden}
.lx-dy b{display:block;font:700 20px/1.1 PF,serif!important;color:var(--ink);margin-top:3px}
.lx-dy .on{background:var(--gg);border-color:transparent;color:#4A3A14}
.lx-dy .on b{color:#17120A}
.lx-pp{display:flex;gap:12px;align-items:center;margin-top:12px;padding:14px 16px;color:var(--ink);text-decoration:none}
.lx-pp>span{width:38px;height:38px;border-radius:50%;background:var(--gg);color:#17120A;display:grid;place-items:center;flex:none}
.lx-pp b{display:block;font:600 14px/1.6 K,sans-serif}
.lx-pp small{display:block;font:400 12.5px/1.4 M,sans-serif;color:var(--acc2);margin-top:2px}
html.lt .lx-pp small{color:var(--acc)}
.lx-nr{padding:14px 0;border-bottom:1px solid var(--ln)}
.lx-nr.old{opacity:.8}
.lx-nr .t{display:flex;justify-content:space-between;align-items:baseline;font:500 12px/1 K,sans-serif;color:var(--mut)}
.lx-nr .t .ltr{font-size:13.5px;color:var(--acc2)}html.lt .lx-nr .t .ltr{color:var(--acc)}
.lx-nr .t .i3{color:var(--acc2)}html.lt .lx-nr .t .i3{color:var(--acc)}
.lx-nr h3{font:600 16px/1.5 K,sans-serif;margin:5px 0 0;color:var(--ink)}
.lx-nr .v{display:flex;gap:16px;margin-top:5px;font:400 12.5px/1 M,sans-serif;color:var(--mut);align-items:baseline;flex-wrap:wrap}
.lx-nr .v b{font:700 17px/1 PF,serif!important;color:var(--ink);margin:0 6px;display:inline-block;direction:ltr}
.lx-nr .v .hi b{color:var(--up)}.lx-nr .v .lo b{color:var(--dn)}
.lx-nr .zn-rd{margin-top:8px;font-size:13px;color:var(--mut)}
.lx-nr .zp,.lx-nr .zr,.lx-nr .prow{margin-top:10px}
/* results */
.gx-rh{height:300px;margin-top:14px;text-align:center;background:radial-gradient(60% 55% at 50% 48%,rgba(215,150,45,.42),transparent 70%),linear-gradient(160deg,#1C1711,#0B0907)}
.gx-rh .gx-im{width:250px;left:50%;top:6px;transform:translateX(-50%)}
.gx-rh .bg{position:absolute;left:0;right:0;bottom:0;padding:40px 12px 14px;background:linear-gradient(transparent,#0B0907 55%)}
.gx-rh .bg b{font:700 54px/1 PF,serif!important;direction:ltr;display:block}
.gx-rh .bg small{font:500 12.5px/1.4 K,sans-serif;color:#CDBF9F}
.gx-r{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln)}
.gx-r .coin{flex:none;width:40px!important;height:40px!important}
.gx-r .n{flex:1;min-width:0}
.gx-r .n b{display:block;font:600 15px/1.4 K,sans-serif;color:var(--ink)}
.gx-r .n small{display:block;font:400 12px/1.3 M,sans-serif;color:var(--mut)}
.gx-r .p,.gx-r .p *{background:none!important;border:0!important;box-shadow:none!important}
.gx-r .p{color:var(--mut);font:500 13px/1 K,sans-serif}
.gx-r .p b{font:700 20px/1 PF,serif!important}
.gx-r .p.hit{color:var(--up)}.gx-r .p.miss{color:var(--dn)}
/* profile */
.lx-pf{text-align:center;margin-top:22px}
.lx-av{display:block;width:92px;height:92px;border-radius:50%;margin:0 auto;border:1px solid var(--acc);padding:5px;box-shadow:0 0 40px rgba(216,174,94,.25)}
.lx-av i{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:var(--gg);color:#17120A;font:700 40px/1 PF,K,serif;font-style:normal}
.lx-nm{display:block;font:700 30px/1.2 PF,K,serif;color:var(--ink);margin-top:12px}
.lx-pf small{display:block;font:400 13px/1.4 M,sans-serif;color:var(--mut);margin-top:4px}
.lx-pf small em{font-style:normal;color:var(--acc2)}html.lt .lx-pf small em{color:var(--acc)}
/* prices hero */
.nbx{padding:16px 18px 14px!important;margin-top:14px!important;background-image:url(img/gx-bars.webp),radial-gradient(80% 90% at 14% 70%,rgba(210,150,40,.36),transparent 65%),linear-gradient(160deg,#1C1711,#0E0C09)!important;background-repeat:no-repeat!important;background-position:left -34px top 26px,center,center!important;background-size:150px auto,auto,auto!important;background-blend-mode:screen,normal,normal}
.nbx .nb-l{position:static!important;background:rgba(244,236,219,.1)!important;color:#F4ECDB!important;display:inline-flex!important;gap:6px;align-items:center;border-radius:99px;padding:5px 12px;font:500 12px/1.4 K,sans-serif!important;margin:0!important}
.nbx .nb-l img{display:none}
.nbx .nb-l .ltr{font:700 9.5px/1 CZ,serif!important;letter-spacing:.16em!important;color:#F3D898!important}
.nbx .nb-v{display:block;font:600 46px/1 PF,serif!important;color:#F4ECDB!important;margin-top:14px;text-shadow:0 4px 24px #000;direction:ltr;text-align:right}
.nbx .nb-c{display:flex!important;flex-direction:row-reverse!important;justify-content:flex-end;align-items:center!important;gap:8px!important;margin-top:10px!important}
.nbx .nb-c>.ltr:not(.chg){color:#CDBF9F!important;font-size:12.5px!important}
.nbx .nb-g{position:relative!important;inset:auto!important;height:auto!important;opacity:1;margin:8px -18px 0!important}
.nbx .nb-k{display:grid!important;grid-template-columns:1fr 1fr;gap:0!important;margin:10px -18px -14px!important;border-top:1px solid rgba(216,174,94,.24)!important;padding:0!important}
.nbx .nb-k div{background:none!important;border:0!important;border-radius:0!important;padding:10px 18px!important;box-shadow:none!important}
.nbx .nb-k div+div{border-inline-start:1px solid rgba(216,174,94,.24)!important}
.nbx .nb-k small{font:500 12px/1.3 K,sans-serif!important;color:#A9A196!important}
.nbx .nb-k b{display:block;font:700 20px/1.2 PF,serif!important;color:#F4ECDB!important;direction:ltr;text-align:right}
/* pro hero + course */
.gx-ph{height:250px!important;background:radial-gradient(70% 80% at 50% 60%,rgba(215,150,45,.4),transparent 70%),linear-gradient(160deg,#1C1711,#0B0907)!important}
.gx-ph .gx-im{height:auto!important;width:270px!important;left:50%!important;bottom:6px!important;transform:translateX(-50%)!important;filter:none!important}
.hero{display:none!important}
.cc2,.cf{--a:#D8AE5E!important;--b:#F3D898!important}
.cf{background:radial-gradient(80% 90% at 20% 30%,rgba(210,150,40,.34),transparent 65%),linear-gradient(160deg,#1C1711,#0E0C09)!important}
.cc2-i{background:rgba(216,174,94,.08)!important;border:1px solid var(--ln2)!important;color:var(--acc2)!important;border-radius:50%!important;box-shadow:none!important}
html.lt .cc2{--a:#94701F!important;--b:#B38A34!important}html.lt .cc2-i{color:var(--acc)!important}
.gx-lg{order:9!important;margin-inline-start:auto!important;margin-inline-end:0!important}
.tab a[aria-current=page] span{background:none!important;padding:0!important;color:inherit!important;box-shadow:none!important;border-radius:0!important}
.gx-sq .v .gx-gt{text-shadow:none}
.trc small,.pcd small,.stg small{color:var(--mut)!important}
.supq i,.supq span:first-child,.sup a>i,.sup a>span:first-child{background:rgba(216,174,94,.1)!important;color:var(--acc2)!important}
.sup a svg{color:var(--acc2)!important}
.gx-ph .gx-im{width:246px!important;bottom:-14px!important}.gx-ph .tg{background:rgba(7,6,5,.6)!important;color:#F4ECDB!important}
/* light mode legibility */
html.lt .dc-t b,html.lt .ztl-p b,html.lt .zb.hit,html.lt .zb.up,html.lt .cok,html.lt .cfree{color:#1F6B45!important}
html.lt .zb.down{color:#A23E31!important}
html.lt .dc-a,html.lt .dc-n,html.lt .stm-d,html.lt .stm-f span,html.lt .ppro-f span,html.lt .cx-m span,html.lt .cc2-m,html.lt .cc2-m .ltr,html.lt .mylv span,html.lt .wn p,html.lt .wn .ltr{color:#5F584C!important}
html.lt .stm-b,html.lt .cpro,html.lt .soon,html.lt .prp b,html.lt .stp2 .n,html.lt .cqs button,html.lt .nseg button,html.lt .symchips button,html.lt .tfchips button{color:#6E5214!important}
html.lt .nseg button[aria-pressed=true],html.lt .symchips button[aria-pressed=true],html.lt .tfchips button[aria-pressed=true],html.lt .nsw a[aria-current=page],html.lt .seg2 button[aria-pressed=true]{background:linear-gradient(180deg,#F3D898,#C9983F)!important;color:#17120A!important}
html.lt .cf,html.lt .cf b,html.lt .cf p,html.lt .cf .cf-l,html.lt .cf .ltr,html.lt .cf .cx-m span{color:#F4ECDB!important}
html.lt .cf .cok,html.lt .cf .cfree{color:#7FD19B!important}
html.lt .gx-ph b,html.lt .gx-ph small,html.lt .gx-ph s{color:#F4ECDB!important}
html.lt .gx-lg i{color:#7A5A14;box-shadow:0 0 0 3px var(--bg),0 0 0 4px var(--ln2)}
html.lt .rxfab{background:#15110C!important}
html.lt .ng,html.lt .card,html.lt .panel{background:none!important;box-shadow:none!important;border:0!important}
html.lt .cf{background:radial-gradient(80% 90% at 20% 30%,rgba(210,150,40,.34),transparent 65%),linear-gradient(160deg,#1C1711,#0E0C09)!important;border-color:rgba(216,174,94,.24)!important}
html.lt .prc b,html.lt .prc-r b{color:#17120A!important}
html.lt .prc small,html.lt .prc-r small{color:#5F584C!important}
html.lt .prc-r.prx b{color:#6E5214!important}
.gx-lg img{height:36px;width:auto;display:block;filter:drop-shadow(0 0 10px rgba(216,174,94,.35))}
.lkx{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;background:radial-gradient(120% 70% at 50% 30%,#2A1F0C 0%,#070605 60%)!important}.lkx img{pointer-events:none;transition:transform .12s}
body.lk0 .obw,body.lk0 .rxfab,body.lk0 .rxtip{display:none!important}
.obi{background:linear-gradient(180deg,#F3D898,#C9983F)!important;color:#17120A!important;box-shadow:0 14px 40px -12px rgba(216,174,94,.7)!important}
.obs{background:linear-gradient(160deg,#1C1711,#0E0C09)!important}
/* news: calm day cards */
.lx-dg{background:var(--cd);border:1px solid var(--ln2);border-radius:22px;padding:4px 16px;margin-top:10px}
.lx-dg .dh{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0 10px;border-bottom:1px solid var(--ln)}
.lx-dg .dh b{font:700 15px/1.2 K,sans-serif;color:var(--ink)}
.lx-dg .dh small{font:400 12px/1 M,sans-serif;color:var(--mut)}
.lx-dg.past{opacity:.72}
.lx-nr{display:grid;grid-template-columns:52px 1fr;gap:12px;padding:13px 0;border-bottom:1px solid var(--ln)}
.lx-nr:last-child{border-bottom:0}
.lx-nr.old{opacity:1}
.lx-nr .tm{text-align:center;padding-top:2px}
.lx-nr .tm b{display:block;font:600 15px/1.2 PF,serif!important;color:var(--acc2)}
html.lt .lx-nr .tm b{color:var(--acc)}
.lx-nr .tm small{display:block;font:600 10px/1.4 K,sans-serif!important;color:var(--mut);letter-spacing:.06em!important;margin-top:2px}
.lx-nr .bd{min-width:0}
.lx-nr h3{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;font:600 14.5px/1.55 K,sans-serif;margin:0;color:var(--ink)}
.lx-nr h3 .ltr{font:400 12px/1 K,sans-serif!important;color:var(--mut);white-space:nowrap!important;display:inline-block}
.lx-nr .im{display:inline-flex;gap:2px;align-items:flex-end;flex:none;margin-top:6px;font-style:normal}
.lx-nr .im em{width:3px;border-radius:2px;background:rgba(var(--inkc),.16)}
.lx-nr .im em:nth-child(1){height:6px}.lx-nr .im em:nth-child(2){height:9px}.lx-nr .im em:nth-child(3){height:12px}
.lx-nr .im.i1 em:nth-child(1),.lx-nr .im.i2 em:nth-child(-n+2),.lx-nr .im.i3 em{background:var(--acc)}
.lx-nr .v{display:flex;gap:14px;margin-top:4px;font:400 12px/1.4 M,sans-serif;color:var(--mut);flex-wrap:wrap}
.lx-nr .v b{font:600 13px/1 PF,serif!important;color:var(--ink);margin:0 2px!important}
.lx-nr .v .hi b{color:var(--up)}.lx-nr .v .lo b{color:var(--dn)}
.lx-nr .zn-rd{background:none!important;border:0!important;padding:0!important;margin-top:4px!important;font:400 12px/1.6 M,sans-serif!important;color:var(--mut)!important}
.lx-nr h3 .nm{flex:1;min-width:0}.lx-nr h3 .nm .ltr{margin-inline-start:4px}
.o-open{color:var(--acc2);font-size:13px}html.lt .o-open{color:var(--acc)}
.gt2{display:flex;flex-direction:column;align-items:center;text-align:center;padding:4px 2px 28px}
.gt-ia{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 14px;padding:12px 14px;border-radius:18px;background:rgba(201,152,63,.12);border:1px solid rgba(201,152,63,.35);text-align:start;font-size:13.5px;line-height:1.6;color:#F1E3C2}
.gt-ia svg{flex:none;color:#E4C27A}.gt-ia span{flex:1}.gt-ia .btn{flex:none;height:36px;padding:0 14px;border-radius:999px;background:var(--gg);color:#1A1204;font:600 13px K,sans-serif;border:0}
.gt-hero{position:relative;width:100%;height:250px;margin-top:6px;border-radius:30px;overflow:hidden;background:radial-gradient(70% 80% at 50% 100%,rgba(201,152,63,.35),transparent 70%),linear-gradient(170deg,#1D1710,#0A0907);border:1px solid rgba(228,194,122,.22)}
.gt-bull{position:absolute;left:50%;bottom:-18px;width:340px;transform:translateX(-50%);mix-blend-mode:screen;opacity:.55}
.gt-logo{position:absolute;left:50%;top:44px;width:92px;transform:translateX(-50%);filter:drop-shadow(0 10px 30px rgba(228,194,122,.45))}
.gt-wm{position:absolute;left:0;right:0;top:150px;font:700 17px CZ,serif;letter-spacing:.42em;color:#E9CB86;direction:ltr;padding-left:.42em}
.gt-h{margin:22px 0 0;font:700 25px/1.4 K,sans-serif;color:#F7EEDC}
.gt-p{margin:8px 6px 0;font:400 15px/1.8 K,sans-serif;color:rgba(241,227,194,.72)}
.gt-st{display:grid;grid-template-columns:1fr 1fr;width:100%;margin-top:18px;border-radius:22px;border:1px solid rgba(228,194,122,.22);background:linear-gradient(170deg,#1A1510,#0E0C09);overflow:hidden}
.gt-st div{padding:14px 8px}.gt-st div+div{border-inline-start:1px solid rgba(228,194,122,.16)}
.gt-st b{display:block;font:700 26px/1.2 PF,serif;background:var(--gg);-webkit-background-clip:text;background-clip:text;color:transparent}
.gt-st small{display:block;margin-top:4px;font:500 12.5px K,sans-serif;color:rgba(241,227,194,.6)}
.gt-go{width:100%;height:58px;margin-top:20px;border:0;border-radius:999px;background:var(--gg);color:#1A1204;font:700 16.5px K,sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 14px 34px rgba(201,152,63,.28)}
.gt-f{margin:12px 0 0;font:400 13px K,sans-serif;color:rgba(241,227,194,.55)}
.gt-in{width:100%;margin-top:22px;padding:16px 16px 6px;border-radius:24px;background:linear-gradient(170deg,#1A1510,#0E0C09);border:1px solid rgba(228,194,122,.2);text-align:start}
.gt-in>b{display:block;font:700 15.5px K,sans-serif;color:#F1E3C2}.gt-in>small{display:block;margin:4px 0 8px;font:400 13px K,sans-serif;color:rgba(241,227,194,.6)}
.gt-s{display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-top:1px solid rgba(228,194,122,.1)}
.gt-s:first-of-type{border-top:0}
.gt-s span{flex:none;width:26px;height:26px;border-radius:50%;background:var(--gg);color:#1A1204;font:700 13px/26px PF,serif;text-align:center}
.gt-s p{margin:0;font:400 14px/1.75 K,sans-serif;color:#EADBB8}.gt-s b{font-weight:600;color:#F3D898}
.gt-sh{display:inline-flex;vertical-align:middle;width:26px;height:26px;align-items:center;justify-content:center;border-radius:8px;background:rgba(228,194,122,.14);color:#F3D898}
.gt-t2{margin:18px 0 0;font:400 12.5px K,sans-serif;color:rgba(241,227,194,.45)}.gt-t2 a{color:rgba(241,227,194,.75);text-decoration:underline}
.gt-in2{margin:14px 0 4px;padding:6px 14px 0}
.igs{background:linear-gradient(170deg,#1D1710,#0A0907)!important;border:1px solid rgba(228,194,122,.3)!important}
.igs #igBtn{background:var(--gg);color:#1A1204;border:0}
html.lt .gt-hero,html.lt .gt-st,html.lt .gt-in{background:linear-gradient(170deg,#FFF8EA,#F3E6CC);border-color:rgba(160,115,40,.25)}
html.lt .gt-h{color:#2A1F0E}html.lt .gt-p,html.lt .gt-f,html.lt .gt-st small,html.lt .gt-in>small,html.lt .gt-t2{color:rgba(42,31,14,.62)}
html.lt .gt-in>b,html.lt .gt-s p{color:#2A1F0E}html.lt .gt-s b{color:#8A5E16}html.lt .gt-t2 a{color:#2A1F0E}
html.lt .gt-bull{mix-blend-mode:multiply;opacity:.25}html.lt .gt-wm{color:#9A6B1E}html.lt .gt-st b{background:linear-gradient(180deg,#B98A2E,#7E5914);-webkit-background-clip:text;background-clip:text}
html.lt .gt-ia{color:#2A1F0E}
.gt-ia .btn{width:auto!important;min-width:0;margin:0}.gt-ia span{min-width:0}
.gt-sp{grid-column:1/-1;margin:0;padding:10px 8px 12px;border-top:1px solid rgba(228,194,122,.14);font:400 12.5px K,sans-serif;color:rgba(241,227,194,.6)}.gt-sp b{font-weight:600;color:#F1E3C2}html.lt .gt-sp{color:rgba(42,31,14,.6)}html.lt .gt-sp b{color:#2A1F0E}html.lt .gt-sp{border-color:rgba(160,115,40,.2)}
.gt-st .gt-sp b{display:inline;font:600 12.5px/1.6 K,sans-serif;background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#F1E3C2}html.lt .gt-st .gt-sp b{color:#2A1F0E}
.gt-st3{grid-template-columns:1.25fr 1fr 1fr}.gt-st3 b{font-size:23px}.gt-st3 small{font-size:11.5px;line-height:1.5}.gt-st3 div{padding:14px 6px}
.tr2{position:fixed;inset:0;z-index:96;opacity:0;transition:opacity .3s}.tr2.on{opacity:1}
.tr-h{position:fixed;box-shadow:0 0 0 2px rgba(243,216,152,.85),0 0 28px 4px rgba(228,194,122,.35),0 0 0 200vmax rgba(4,3,2,.78);transition:left .38s cubic-bezier(.2,.9,.2,1),top .38s cubic-bezier(.2,.9,.2,1),width .38s cubic-bezier(.2,.9,.2,1),height .38s cubic-bezier(.2,.9,.2,1),border-radius .38s;pointer-events:none}
.tr-c{position:fixed;padding:14px 14px 12px;border-radius:24px;background:linear-gradient(170deg,#211A11,#0D0B08);border:1px solid rgba(228,194,122,.35);box-shadow:0 24px 60px rgba(0,0,0,.6);transition:top .38s cubic-bezier(.2,.9,.2,1);animation:trin .35s ease}
@keyframes trin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.tr-t{display:flex;gap:12px;align-items:flex-start}
.tr-t img{flex:none;width:64px;height:64px;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5))}
.tr-t b{display:block;font:700 16.5px/1.5 K,sans-serif;color:#F3D898}.tr-t p{margin:3px 0 0;font:400 14px/1.75 K,sans-serif;color:#EADBB8}
.tr-f{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}
.tr-d{display:flex;gap:5px}.tr-d i{width:6px;height:6px;border-radius:3px;background:rgba(228,194,122,.25);transition:width .3s}.tr-d i.on{width:18px;background:#E4C27A}
.tr-b{display:flex;gap:8px;align-items:center}
.tr-sk{border:0;background:none;color:rgba(241,227,194,.55);font:500 13.5px K,sans-serif;padding:8px 6px}
.tr-nx{display:inline-flex;align-items:center;gap:6px;border:0;height:40px;padding:0 18px;border-radius:999px;background:linear-gradient(180deg,#F3D898,#C9983F);color:#1A1204;font:700 14px K,sans-serif}
.tr-nx.gh{background:rgba(228,194,122,.14);color:#F3D898}
html.lt .tr-c{background:linear-gradient(170deg,#FFF8EA,#F3E6CC);border-color:rgba(160,115,40,.3)}html.lt .tr-t b{color:#8A5E16}html.lt .tr-t p{color:#2A1F0E}html.lt .tr-sk{color:rgba(42,31,14,.55)}
.tr-nx{white-space:nowrap}
html,body{overscroll-behavior:none}
body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
img{-webkit-user-drag:none}
::-webkit-scrollbar{width:0;height:0;display:none}
a:active,button:active{transition:transform .08s}.btn:active,.nq:active,.gx-sq:active,.gx-hero:active,.gx-wd:active,.tab a:active,.ib:active{transform:scale(.97)}
.hc{display:block;margin-top:14px;padding:14px 14px 12px;border-radius:26px;background:radial-gradient(90% 120% at 85% 0%,rgba(201,152,63,.16),transparent 60%),linear-gradient(170deg,#1A1510,#0C0A08);border:1px solid rgba(228,194,122,.22);color:inherit;text-decoration:none}
.hc-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.hc-t{display:flex;align-items:center;gap:8px;font:700 15.5px K,sans-serif;color:#F3E6C8}
.hc-dot{width:8px;height:8px;border-radius:50%;background:#5EE08F;box-shadow:0 0 0 0 rgba(94,224,143,.6);animation:hcp 1.8s infinite}
@keyframes hcp{0%{box-shadow:0 0 0 0 rgba(94,224,143,.55)}70%{box-shadow:0 0 0 8px rgba(94,224,143,0)}100%{box-shadow:0 0 0 0 rgba(94,224,143,0)}}
.hc-l{font:600 11.5px K,sans-serif;color:#5EE08F;padding:3px 9px;border-radius:999px;background:rgba(94,224,143,.1)}
.hc-m{display:flex;flex-direction:column;gap:8px}
.hc-r{display:flex;align-items:flex-start;gap:10px;padding:8px 10px;border-radius:16px;background:rgba(255,255,255,.035);animation:in .35s both}
.hc-a{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(228,194,122,.16);color:#F3D898;font:700 13px K,sans-serif}
.hc-r.own .hc-a{background:var(--gg);color:#1A1204}
.hc-r>div{flex:1;min-width:0}.hc-r b{display:block;font:600 12.5px K,sans-serif;color:#E4C27A}.hc-r b em{font:700 9.5px PF,serif;font-style:normal;padding:1px 5px;border-radius:5px;background:rgba(228,194,122,.18);margin-inline-start:4px}
.hc-r p{margin:1px 0 0;font:400 13.5px/1.6 K,sans-serif;color:#EDE2CA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hc-r small{flex:none;font:400 11px K,sans-serif;color:rgba(241,227,194,.45);margin-top:2px}
.hc-e{margin:4px 0;font:400 13.5px K,sans-serif;color:rgba(241,227,194,.6);text-align:center}
.hc-in{display:flex;align-items:center;gap:8px;margin-top:10px;height:42px;padding:0 14px;border-radius:999px;border:1px solid rgba(228,194,122,.22);color:rgba(241,227,194,.55);font:400 13.5px K,sans-serif}
html.lt .hc{background:linear-gradient(170deg,#FFF8EA,#F3E6CC);border-color:rgba(160,115,40,.25)}html.lt .hc-t,html.lt .hc-r p{color:#2A1F0E}html.lt .hc-r{background:rgba(0,0,0,.03)}html.lt .hc-r b{color:#8A5E16}html.lt .hc-in,html.lt .hc-r small,html.lt .hc-e{color:rgba(42,31,14,.55)}
.hl{position:relative;display:block;margin-top:14px;padding:14px;border-radius:26px;overflow:hidden;color:inherit;text-decoration:none;background:radial-gradient(80% 90% at 15% 100%,rgba(201,152,63,.22),transparent 65%),linear-gradient(170deg,#17120C,#080706);border:1px solid rgba(228,194,122,.22)}
.hl-h{display:flex;align-items:center;justify-content:space-between}
.hl-t{display:flex;align-items:center;gap:8px;font:700 15.5px K,sans-serif;color:#F3E6C8}.hl-t svg{color:#E4C27A}
.hl-live{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:7px;background:#E5383B;color:#fff;font:800 11.5px/1 system-ui,sans-serif;letter-spacing:.08em;direction:ltr;box-shadow:0 0 18px rgba(229,56,59,.45)}
.hl-live i{width:7px;height:7px;border-radius:50%;background:#fff;animation:hlb 1.2s ease-in-out infinite}
@keyframes hlb{50%{opacity:.25}}
.hl-m{height:196px;margin-top:8px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 38%);mask-image:linear-gradient(to bottom,transparent 0,#000 38%)}
.hl-r{display:flex;align-items:flex-start;gap:8px;max-width:100%}
.hl-r.st,.hl-r.nw{animation:hlin .45s cubic-bezier(.2,.9,.2,1) both}
@keyframes hlin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.hl-a{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(228,194,122,.18);color:#F3D898;font:700 12px K,sans-serif}
.hl-r.own .hl-a{background:var(--gg);color:#1A1204}
.hl-r p{margin:0;padding:5px 11px;border-radius:14px;background:rgba(0,0,0,.38);font:400 13.5px/1.55 K,sans-serif;color:#F4EADB;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.hl-r p b{font-weight:700;color:#E4C27A;margin-inline-end:2px}.hl-r p b em{font:700 9.5px PF,serif;font-style:normal;padding:1px 5px;border-radius:5px;background:rgba(228,194,122,.2);margin-inline-start:4px}
.hl-r.own p{background:rgba(201,152,63,.18)}
.hl-e{margin:auto 0;font:400 13.5px K,sans-serif;color:rgba(241,227,194,.6);text-align:center}
.hl-in{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;height:42px;padding:0 6px 0 14px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(228,194,122,.2);color:rgba(241,227,194,.55);font:400 13.5px K,sans-serif}
html[dir=rtl] .hl-in{padding:0 14px 0 6px}
.hl-in i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--gg);color:#1A1204}
html.lt .hl{background:linear-gradient(170deg,#FFF8EA,#F3E6CC);border-color:rgba(160,115,40,.25)}html.lt .hl-t{color:#2A1F0E}html.lt .hl-r p{background:rgba(255,255,255,.7);color:#2A1F0E}html.lt .hl-r p b{color:#8A5E16}html.lt .hl-in,html.lt .hl-e{color:rgba(42,31,14,.55)}
.bnc{margin:8px 0;padding:16px;border-radius:22px;background:linear-gradient(170deg,#24120F,#100807);border:1px solid rgba(229,56,59,.35);text-align:start}
.bnc>b{display:block;font:700 16px K,sans-serif;color:#F6B4A8}.bnc p{margin:6px 0 0;font:400 14px K,sans-serif;color:#EDE2CA}.bnc p em{font-style:normal;font-weight:700;color:#F3D898}
.bnc small{display:block;margin-top:10px;font:400 12.5px K,sans-serif;color:rgba(241,227,194,.6)}
.bnc q{display:block;margin-top:6px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.35);border-inline-start:3px solid #E5383B;font:400 14px/1.7 K,sans-serif;color:#F4EADB;quotes:none;word-break:break-word}
.bnc>span{display:block;margin-top:8px;font:400 12px K,sans-serif;color:rgba(241,227,194,.5)}
.bnc .bnf{font-size:12.5px;color:rgba(241,227,194,.6);margin-top:10px}
.bnc.sm{margin:6px 0 8px;padding:12px}.bnc.sm>b,.bnc.sm .bnf{display:none}
.bnl{max-height:80vh;overflow:auto}.bnl-t{display:block;font:700 17px K,sans-serif;margin-bottom:10px;color:#F3D898}
.bnr{padding:12px 0;border-top:1px solid rgba(228,194,122,.14)}.bnr-h{display:flex;justify-content:space-between;gap:8px;font:600 14px K,sans-serif}.bnr-h span{font-size:12.5px;color:rgba(241,227,194,.6)}
.rmmt{padding:0 4px}
html.lt .bnc{background:#FFF1EE;border-color:rgba(200,60,50,.3)}html.lt .bnc p,html.lt .bnc q{color:#2A1F0E}html.lt .bnc q{background:rgba(0,0,0,.04)}
button.lx-av{position:relative;cursor:pointer;background:none;font:inherit;color:inherit}
.lx-av .av-pv{position:absolute;inset:5px;border-radius:50%;overflow:hidden;pointer-events:none}.lx-av .av-pv:empty{display:none}
.lx-av .av-pv img{width:100%;height:100%;object-fit:cover;display:block}
.av-ed{position:absolute;right:0;bottom:2px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--gg);color:#1A1204;border:3px solid var(--bg);font-style:normal}
.lx-av.chk::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:2px solid transparent;border-top-color:#F3D898;animation:avsp .8s linear infinite}
@keyframes avsp{to{transform:rotate(360deg)}}
.av-m{margin:10px auto 0;max-width:320px;text-align:center;font:500 13.5px/1.6 K,sans-serif;color:#9FE0B4}.av-m.bad{color:#F6A99B}
.av-rl{margin:8px auto 0;max-width:330px;text-align:center;font:400 12px/1.6 K,sans-serif;color:var(--mut)}.av-rl button{border:0;background:none;color:#E4C27A;font:600 12px K,sans-serif;padding:0}
.gx-bt .m.gh{background:rgba(228,194,122,.12);color:#F3D898;display:flex;align-items:center;justify-content:center;gap:8px}
.hl-a{position:relative;overflow:hidden}.hl-a img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%}
.rmav{display:inline-block;width:18px;height:18px;border-radius:50%;overflow:hidden;vertical-align:-4px;margin-inline-end:5px;background:rgba(228,194,122,.2)}.rmav img{width:100%;height:100%;object-fit:cover;display:block}
.avg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.avi{padding:10px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(228,194,122,.14);text-align:center}
.avi>span{display:block;width:84px;height:84px;margin:0 auto 6px;border-radius:50%;overflow:hidden;background:rgba(228,194,122,.15)}.avi>span img{width:100%;height:100%;object-fit:cover}
.avi b{display:block;font:600 13px K,sans-serif}.avi small{display:block;font-size:11px;color:var(--mut);margin-bottom:6px}
.avi .btn{width:100%;height:34px;font-size:12px;margin-top:5px}
.gx-sq[href="#past"] .gx-im{width:82px;left:-12px;bottom:-6px}.gx-sq[href="#past"] .v b{font-size:21px!important}
.rxfab{animation:none!important;transition:left .28s cubic-bezier(.2,.9,.2,1),top .28s cubic-bezier(.2,.9,.2,1);-webkit-user-select:none;user-select:none}
.rxfab.drg{transform:scale(1.08);box-shadow:0 18px 40px -10px rgba(0,0,0,.8),0 0 0 2px #E4C27A!important}
.rxfab::after{content:'';position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(228,194,122,.55);animation:rxpl 2.4s ease-out infinite;pointer-events:none}
@keyframes rxpl{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.35);opacity:0}}
.rxb{position:absolute;top:50%;transform:translateY(-50%);width:max-content;max-width:210px;padding:9px 13px;border-radius:16px;background:linear-gradient(170deg,#241C12,#120E09);border:1px solid rgba(228,194,122,.4);box-shadow:0 14px 30px -10px rgba(0,0,0,.8);text-align:start;pointer-events:none;animation:rxbi .4s cubic-bezier(.2,.9,.2,1) both}
.rxb.l{left:62px}.rxb.r{right:62px}
.rxb b{display:block;font:700 13.5px K,sans-serif;color:#F3D898}.rxb small{display:block;margin-top:2px;font:400 12px/1.6 K,sans-serif;color:#EADBB8;white-space:normal}
.rxb.out{opacity:0;transition:opacity .35s}
@keyframes rxbi{from{opacity:0;transform:translateY(-50%) scale(.9)}to{opacity:1;transform:translateY(-50%)}}
html.lt .rxb{background:#FFF8EA;border-color:rgba(160,115,40,.35)}html.lt .rxb b{color:#8A5E16}html.lt .rxb small{color:#2A1F0E}
.rxfab{border:0!important;overflow:visible!important;animation:rxgl 2.6s ease-in-out infinite!important;box-shadow:0 10px 24px -10px rgba(0,0,0,.8),0 0 14px 1px rgba(228,194,122,.35)!important}
.rxfab img{width:100%!important;height:100%!important;border-radius:50%;position:relative;z-index:1;display:block}
.rxfab::before{content:'';position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(from 0deg,rgba(216,174,94,.38) 0 45%,rgba(228,194,122,.85) 66%,#FFE9B0 82%,#fff 88%,#FFE9B0 92%,rgba(216,174,94,.38) 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3.4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 3.4px),#000 calc(100% - 3px));filter:drop-shadow(0 0 4px rgba(255,220,140,.9));animation:rxsp 2s linear infinite;pointer-events:none;z-index:2}
.rxfab::after{inset:-4px!important;border:1.5px solid rgba(255,227,160,.75)!important;box-shadow:0 0 12px rgba(228,194,122,.55);animation:rxpl 2.6s ease-out infinite!important}
@keyframes rxsp{to{transform:rotate(360deg)}}
@keyframes rxgl{0%,100%{box-shadow:0 10px 24px -10px rgba(0,0,0,.8),0 0 10px 0 rgba(228,194,122,.28)}50%{box-shadow:0 10px 24px -10px rgba(0,0,0,.8),0 0 22px 4px rgba(228,194,122,.6)}}
.rxfab.drg{animation:none!important}
.gfw.out{opacity:0;transition:opacity .25s}
.gf{text-align:center;padding-top:0!important;overflow:hidden;position:relative}
.gf-h{position:relative;height:184px;margin:0 -18px 6px;background:radial-gradient(60% 90% at 50% 100%,rgba(228,194,122,.35),transparent 70%)}
.gf-h img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:164px;filter:drop-shadow(0 10px 24px rgba(0,0,0,.6));animation:gfu .6s cubic-bezier(.2,.9,.2,1)}
.gf-tag{position:absolute;top:16px;right:18px;font-size:12px;font-weight:700;color:#1a1408;background:linear-gradient(180deg,#F3D58E,#C9A04E);padding:5px 11px;border-radius:99px}
.gf-t{display:block;font-size:21px;font-weight:800;margin:10px 0 8px;color:var(--acc)}
.gf-p{font-size:14px;line-height:1.75;opacity:.85;margin:0 4px 18px}
.gf-b{width:100%;height:52px;border:0;border-radius:16px;font:inherit;font-size:16px;font-weight:800;color:#1a1408;background:linear-gradient(180deg,#F3D58E,#C9A04E);box-shadow:0 10px 26px -10px rgba(228,194,122,.8)}
.gf-n{width:100%;height:44px;margin-top:6px;border:0;background:none;font:inherit;font-size:14px;color:inherit;opacity:.6}
@keyframes gfu{from{transform:translateX(-50%) translateY(30px);opacity:0}}
.cfc{display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:11.5px;font-weight:700;padding:4px 9px 4px 10px;border-radius:99px;background:rgba(255,255,255,.05);border:1px solid var(--ln)}
.cfb{display:inline-flex;align-items:flex-end;gap:2px;height:11px}
.cfb em{width:3px;border-radius:2px;background:currentColor;opacity:.25}
.cfb em:nth-child(1){height:5px}.cfb em:nth-child(2){height:8px}.cfb em:nth-child(3){height:11px}
.cfb em.on{opacity:1}
.cfc.c-h{color:#E4C27A;border-color:rgba(228,194,122,.35)}
.cfc.c-m{color:#9FB3C8}
.cfc.c-l{color:#E58A8A}
.gx-ah .cfc{display:flex;width:max-content}
.rxex{display:flex;align-items:center;gap:10px;width:100%;margin:12px 0 4px;padding:8px 14px 8px 8px;border-radius:16px;border:1px solid rgba(228,194,122,.35);background:linear-gradient(90deg,rgba(228,194,122,.14),rgba(228,194,122,.04));color:inherit;font:inherit;font-size:14px;font-weight:700;text-align:start}
.rxex img{width:36px;height:36px;border-radius:50%;box-shadow:0 0 0 2px rgba(228,194,122,.55)}
.rxex span{flex:1}
.rxex svg{color:var(--acc);transform:scaleX(-1)}
html[dir=ltr] .rxex svg{transform:none}
.ztr-r{align-items:flex-start}
.ztr-r svg{margin-top:4px}
.ztr-r b.ztr-rt{display:block;font-size:14px;font-weight:800;margin-bottom:2px}
.lx-nr.n3,.lx-nr.n2{border-bottom:0;margin:6px 0;padding:12px 10px;border-radius:16px;border-inline-start:3px solid}
.lx-nr.n3{background:linear-gradient(90deg,rgba(229,72,77,.13),rgba(229,72,77,.04));border-color:#E5484D;box-shadow:inset 0 0 0 1px rgba(229,72,77,.18)}
html[dir=rtl] .lx-nr.n3{background:linear-gradient(270deg,rgba(229,72,77,.13),rgba(229,72,77,.04))}
.lx-nr.n2{background:linear-gradient(90deg,rgba(245,165,36,.1),rgba(245,165,36,.03));border-color:#F5A524;box-shadow:inset 0 0 0 1px rgba(245,165,36,.14)}
html[dir=rtl] .lx-nr.n2{background:linear-gradient(270deg,rgba(245,165,36,.1),rgba(245,165,36,.03))}
.lx-nr.n3 .tm b{color:#FF7A7E!important}
.lx-nr.n2 .tm b{color:#F7B84B!important}
.lx-nr .im.i3 em{background:#FF6369!important}
.lx-nr .im.i2 em:nth-child(-n+2){background:#F5A524!important}
.nbg{display:inline-block;margin-top:4px;font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px}
.nbg.b3{color:#FF8A8E;background:rgba(229,72,77,.16)}
.nbg.b2{color:#F7B84B;background:rgba(245,165,36,.14)}
html.lt .lx-nr.n3 .tm b{color:#D63C42!important}
html.lt .lx-nr.n2 .tm b{color:#C27A00!important}
html.lt .nbg.b3{color:#C8323A}
html.lt .nbg.b2{color:#A86800}
.p30{display:block;margin-top:4px;font-style:normal;font-size:11.5px;font-weight:800;color:#1a1408;background:linear-gradient(180deg,#F3D58E,#C9A04E);padding:3px 9px;border-radius:99px;white-space:nowrap}
.p30.b{display:inline-block;margin:6px 0 4px;font-size:12.5px;padding:4px 12px}
.gx-ph .pct{top:64px!important}
.csn{position:relative;overflow:hidden;margin-top:8px;padding:22px 18px 22px;border-radius:26px;text-align:center;background:linear-gradient(180deg,rgba(228,194,122,.12),rgba(228,194,122,.02));border:1px solid rgba(228,194,122,.25)}
.csn-g{position:absolute;inset:auto 0 0;height:60%;background:radial-gradient(60% 100% at 50% 100%,rgba(228,194,122,.22),transparent 70%);pointer-events:none}
.csn img{position:relative;height:170px;display:block;margin:0 auto 6px;filter:drop-shadow(0 10px 22px rgba(0,0,0,.5))}
.csn-b{position:relative;display:inline-block;font-size:12px;font-weight:800;color:#1a1408;background:linear-gradient(180deg,#F3D58E,#C9A04E);padding:4px 12px;border-radius:99px;margin-bottom:10px}
.csn b{position:relative;display:block;font-size:20px;font-weight:800;color:var(--acc);margin-bottom:8px}
.csn p{position:relative;margin:0;font-size:14px;line-height:1.8;opacity:.85}
.csl{display:flex;flex-direction:column;gap:8px}
.csr{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:rgba(var(--inkc),.03);border:1px solid var(--ln)}
.csr-i{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--a),var(--b))}
.csr div{flex:1;min-width:0}
.csr b{display:block;font-size:15px}
.csr small{display:block;font-size:12.5px;opacity:.7;line-height:1.6;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.csr-l{flex:none;opacity:.5}
.ntag.soon{background:rgba(228,194,122,.16)!important;color:var(--acc)!important}
.panel.stg,.panel.calc,.panel.lgp,.panel.pcd{padding-inline:16px!important}
.panel.stg[style*="padding:4px"]{padding-block:4px!important}
.acs-h{display:block;font-size:12.5px;line-height:1.7;opacity:.65;margin:-4px 0 12px;text-align:center}
.gx-hero.hrx{padding:0!important;touch-action:pan-y;-webkit-user-select:none;user-select:none}.hrx a,.hrx img{-webkit-user-drag:none}
.gx-hero.hrx::after{display:none}
.gx-hero>.hr-tr{position:absolute!important;inset:0;z-index:1!important}
.hr-s{position:absolute;inset:0;padding:18px 18px 0;color:inherit;text-decoration:none;opacity:0;transform:translateX(-18px);transition:opacity .55s ease,transform .55s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.hr-s.on{opacity:1;transform:none;pointer-events:auto}
.hr-s::before{content:"";position:absolute;inset:0 0 0 34%;background:linear-gradient(90deg,transparent,rgba(12,10,8,.84) 48%);pointer-events:none;z-index:1}
.hr-s>*:not(.hr-im){position:relative;z-index:2}
.hr-im{position:absolute;z-index:0;pointer-events:none;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
.hr-s:not(.on) .hr-im{transform:scale(.94)}
.hr-au{width:236px;left:-70px;bottom:34px}
.hr-silver{height:186px;left:-70px;bottom:40px}
.hr-usd{height:136px;left:-44px;bottom:56px}
.hr-btc{height:164px;left:-30px;bottom:50px}
.hr-nas{height:170px;left:-30px;bottom:48px}
.gx-hero>.hr-bar,.gx-hero>.hr-dots,.gx-hero>.hr-sw{position:absolute!important}.gx-hero>.hr-sw{inset:0;display:block;width:auto;height:auto;background:none!important;border:0!important}
.hr-dots{position:absolute;left:14px;top:14px;z-index:4;display:flex;gap:5px;padding:6px 8px;border-radius:99px;background:rgba(7,6,5,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.hr-dots i{width:6px;height:6px;border-radius:99px;background:rgba(244,236,219,.3);transition:all .35s}
.hr-dots i.on{width:18px;background:#E4C27A}
.hr-bar{position:absolute;left:0;right:0;bottom:0;height:44px;display:none;align-items:center;justify-content:center;z-index:3;background:rgba(7,6,5,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid rgba(216,174,94,.24);font:500 13px/1 K,sans-serif;color:#CDBF9F}
.hr-bar span{display:inline-flex;align-items:center;gap:7px}
.hrx[data-k="BTCUSD"] .hr-bar,.hrx[data-k="IQD"] .hr-bar{display:flex}
.hrx[data-k="BTCUSD"] .gx-ss,.hrx[data-k="IQD"] .gx-ss{visibility:hidden}
.hr-s .gx-px small{font:500 15px K,sans-serif!important;color:#CDBF9F}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.hr-s,.hr-im{transition:none}}
html[dir=ltr] .hr-s{direction:rtl}
html[dir=ltr] .hr-s .gx-tag,html[dir=ltr] .hr-s .gx-lt{unicode-bidi:plaintext}
.hr-s{transition:opacity .6s ease!important;transform:none!important}
.hr-s .hr-im{opacity:0;transform:translateX(-46px) scale(.86) rotate(-3deg)!important;filter:blur(8px);transition:transform 1.1s cubic-bezier(.16,1,.3,1),opacity .8s ease,filter .8s ease!important}
.hr-s.on .hr-im{opacity:1;transform:none!important;filter:none}
.hr-s .gx-tag,.hr-s .gx-px,.hr-s .gx-cg,.hr-s .gx-lt{opacity:0;transform:translateY(16px);transition:transform .8s cubic-bezier(.16,1,.3,1),opacity .6s ease}
.hr-s.on .gx-tag,.hr-s.on .gx-px,.hr-s.on .gx-cg,.hr-s.on .gx-lt{opacity:1;transform:none}
.hr-s.on .gx-tag{transition-delay:.08s}.hr-s.on .gx-px{transition-delay:.16s}.hr-s.on .gx-cg{transition-delay:.26s}.hr-s.on .gx-lt{transition-delay:.34s}
.hr-sw{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;border-radius:inherit}
.hr-sw::before{content:"";position:absolute;top:-20%;bottom:-20%;width:38%;left:-45%;background:linear-gradient(100deg,transparent,rgba(255,226,160,.16) 45%,rgba(255,240,205,.28) 50%,rgba(255,226,160,.16) 55%,transparent);transform:skewX(-16deg)}
.hr-sw.go::before{animation:hrsw 1.3s cubic-bezier(.4,0,.2,1)}
@keyframes hrsw{from{left:-45%}to{left:115%}}
.hr-dots i{position:relative;overflow:hidden}
.hr-dots i.on{width:22px!important;background:rgba(244,236,219,.28)!important}
.hr-dots i.on::after{content:"";position:absolute;inset:0;background:#E4C27A;border-radius:inherit;transform-origin:left;animation:hrdot 6s linear forwards}
html[dir=rtl] .hr-dots i.on::after{transform-origin:right}
@keyframes hrdot{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.hr-s .hr-im,.hr-s .gx-tag,.hr-s .gx-px,.hr-s .gx-cg,.hr-s .gx-lt{transition:none!important}.hr-sw.go::before,.hr-dots i.on::after{animation:none}}
.hrx.pz .hr-dots i.on::after{animation-play-state:paused}
.tab{grid-template-columns:repeat(6,1fr)!important}
.tab a em{font-size:11.5px!important;white-space:nowrap}
.ares{display:flex;align-items:center;gap:12px;margin:4px 0 14px;padding:12px 14px;border-radius:18px;text-decoration:none;color:inherit;background:linear-gradient(90deg,rgba(228,194,122,.16),rgba(228,194,122,.04));border:1px solid rgba(228,194,122,.3)}
.ares-i{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;color:#1a1408;background:linear-gradient(180deg,#F3D58E,#C9A04E)}
.ares-t{flex:1;min-width:0}.ares-t b{display:block;font-size:15px}.ares-t small{display:block;font-size:12.5px;opacity:.7}
.ares .nchev{opacity:.6}
.nfl{background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}
.nq-i.nq-im{background:radial-gradient(circle at 50% 35%,#2b2217,#0b0907)!important;border:1.5px solid rgba(228,194,122,.55)!important;overflow:hidden;padding:4px!important;box-shadow:0 4px 12px -4px rgba(0,0,0,.6),inset 0 0 10px rgba(228,194,122,.15)}
.nq-im img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.gx-lg{margin-left:0!important;margin-right:auto!important}
html[dir=ltr] .gx-lg{order:-1!important}
.nl-i.i3d,.csr-i.i3d,.cx-i.i3d{background:radial-gradient(circle at 50% 30%,#2a2116,#0a0806 72%)!important;border:1.5px solid rgba(228,194,122,.5)!important;box-shadow:0 6px 14px -6px rgba(0,0,0,.7),inset 0 0 12px rgba(228,194,122,.14)!important;padding:5px!important;overflow:hidden;border-radius:50%!important}
.csr-i.i3d{width:50px!important;height:50px!important}
.cx-i.i3d{width:76px!important;height:76px!important;padding:8px!important}
.nl-i.i3d{width:46px!important;height:46px!important}
.i3d .i3d-im{width:100%!important;height:100%!important;object-fit:contain!important;border-radius:0!important;box-shadow:none!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55))}
html.lt .nl-i.i3d,html.lt .csr-i.i3d,html.lt .cx-i.i3d{background:radial-gradient(circle at 50% 30%,#2a2116,#0a0806 72%)!important}
html.lt .nl-i.i3d,html.lt .csr-i.i3d,html.lt .cx-i.i3d{box-shadow:0 2px 5px rgba(60,40,10,.22),inset 0 0 10px rgba(228,194,122,.14)!important}
.az-s{display:block;margin-top:14px;padding:16px 16px 14px;border-radius:22px;background:radial-gradient(120% 140% at 100% 0,rgba(228,194,122,.16),transparent 60%),#100E0B;border:1px solid rgba(228,194,122,.22);color:inherit;text-decoration:none}
.az-sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.az-sh b{font-size:15px}.az-sh span{display:flex;align-items:center;gap:2px;font-size:12.5px;color:#E4C27A}
.az-sg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.az-sg>div{background:rgba(255,255,255,.04);border-radius:14px;padding:10px 6px;text-align:center}
.az-sg b{display:block;font-size:20px;font-family:PF,serif;color:#F3D898;line-height:1.15}.az-sg small{display:block;margin-top:4px;font-size:11px;opacity:.65}
.az-seg{display:flex;margin-top:16px;padding:4px;border-radius:16px;background:rgba(var(--inkc),.06);border:1px solid rgba(var(--inkc),.08);position:sticky;top:6px;z-index:5;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.az-seg button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 4px;border:0;border-radius:12px;background:none;color:inherit;font:600 13.5px K,sans-serif;opacity:.7;transition:background .25s,color .25s,opacity .25s}
.az-seg button i{font-style:normal;font-size:11px;min-width:18px;padding:1px 5px;border-radius:9px;background:rgba(var(--inkc),.1)}
.az-seg button[aria-selected=true]{background:linear-gradient(180deg,#F3D58E,#C9A04E);color:#1a1408;opacity:1;box-shadow:0 6px 16px -8px rgba(228,194,122,.8)}
.az-seg button[aria-selected=true] i{background:rgba(26,20,8,.16)}
.az-b{animation:nIn .4s cubic-bezier(.2,.7,.2,1) both}
.az-cat{margin-top:14px!important}.az-cat button{display:inline-flex!important;align-items:center;gap:6px}.az-cat button i{font-style:normal;font-size:10.5px;min-width:17px;padding:1px 5px;border-radius:9px;background:rgba(var(--inkc),.12);text-align:center}.az-cat button[aria-pressed=true] i{background:rgba(26,20,8,.18)}
.az-h{margin:14px 4px 0;font-size:12.5px;opacity:.6;line-height:1.7}
.az-wk{margin-top:18px!important}.az-wp{font-size:12.5px;font-weight:700}.az-wp.u{color:#2DD4A0}.az-wp.d{color:#E88770}
.az-r .nq-p{display:flex;flex-direction:column;align-items:flex-end;gap:3px}.az-r .nchev{opacity:.4;flex:none}
.az-c{font-style:normal;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:8px;white-space:nowrap}
.az-c.hit{background:rgba(45,212,160,.14);color:#2DD4A0}.az-c.miss{background:rgba(232,135,112,.15);color:#E88770}.az-c.partial{background:rgba(79,179,232,.15);color:#4FB3E8}
.az-e{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin-top:14px;padding:22px 18px;border-radius:20px;background:rgba(var(--inkc),.04);border:1px dashed rgba(var(--inkc),.12)}
.az-e img{width:78px!important;height:auto!important;max-height:110px;object-fit:contain;margin-bottom:2px}.az-e b{font-size:14.5px}.az-e small{font-size:12.5px;opacity:.6;line-height:1.7}.az-e>svg{opacity:.5}
.az-nl{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.az-n{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:start;padding:14px;border-radius:18px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.07);color:inherit;font:inherit;cursor:pointer}
.az-n.an{background:linear-gradient(135deg,rgba(228,194,122,.16),rgba(228,194,122,.04));border-color:rgba(228,194,122,.3)}
.az-ni{flex:none;width:36px;height:36px;border-radius:12px;display:grid;place-items:center}
.az-ni.mk{background:rgba(228,194,122,.12);color:#E4C27A}.az-ni.ls{background:rgba(79,179,232,.13);color:#4FB3E8}.az-ni.an{background:linear-gradient(180deg,#F3D58E,#C9A04E);color:#1a1408}
.az-nb{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.az-nh{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.az-nh b{font-size:14px;line-height:1.5}.az-nh small{flex:none;font-size:11.5px;opacity:.5}
.az-nt{font-size:12.8px;line-height:1.75;opacity:.72;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.az-nm{font-size:12px;color:#E4C27A;font-weight:600}
.az-n.op .az-nt{-webkit-line-clamp:unset;display:block}.az-n.op .az-nm{display:none}
html.lt .az-s{background:radial-gradient(120% 140% at 100% 0,rgba(201,160,78,.18),transparent 60%),#fff;border-color:rgba(201,160,78,.35)}
html.lt .az-sg>div{background:rgba(12,16,3,.04)}html.lt .az-sg b{color:#9A7428}
html.lt .az-seg{background:rgba(255,255,255,.8)}html.lt .az-n{background:#fff;border-color:rgba(12,16,3,.07)}
html.lt .az-n.an{background:linear-gradient(135deg,rgba(201,160,78,.2),#fff)}html.lt .az-nm,html.lt .az-sh span{color:#9A7428}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.az-b{animation:none}}
.hm-now{display:block;margin-top:14px;padding:16px;border-radius:22px;background:radial-gradient(120% 130% at 100% 0,rgba(228,194,122,.18),transparent 62%),#100E0B;border:1px solid rgba(228,194,122,.28);color:inherit;text-decoration:none;position:relative;overflow:hidden}
.hm-k{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#E4C27A;margin-bottom:10px}
.hm-k>i{width:7px;height:7px;border-radius:50%;background:#2DD4A0;box-shadow:0 0 0 0 rgba(45,212,160,.6);animation:hmP 2s infinite}
@keyframes hmP{70%{box-shadow:0 0 0 7px rgba(45,212,160,0)}100%{box-shadow:0 0 0 0 rgba(45,212,160,0)}}
.hm-m{display:flex;align-items:center;gap:12px}.hm-m b{display:block;font-size:16.5px}.hm-m b .ltr{font-size:12px;opacity:.6;font-weight:600}.hm-m small{display:block;margin-top:3px;font-size:12.5px;opacity:.65}
.hm-t{display:block;font-size:16px;line-height:1.5}.hm-p{margin:6px 0 0;font-size:13px;line-height:1.75;opacity:.72;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hm-tm{display:block;margin-top:2px;font-size:12.5px;opacity:.6}
.hm-now .gx-cd{margin-top:12px}
.hm-go{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:14px;padding:11px;border-radius:14px;background:linear-gradient(180deg,#F3D58E,#C9A04E);color:#1a1408;font-weight:700;font-size:14px}
.hm-go .nchev{width:15px;height:15px}
.hm-res{display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px 14px;border-radius:20px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.08);color:inherit;text-decoration:none}
.hm-res img{width:44px;height:44px;object-fit:contain;flex:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
.hm-rb{flex:1;min-width:0}.hm-rb b{display:block;font-size:14.5px}.hm-rb small{display:block;margin-top:2px;font-size:12px;opacity:.65}
.hm-rp{text-align:center}.hm-rp b{display:block;font-family:PF,serif;font-size:20px;line-height:1.1}.hm-rp small{font-size:11px;opacity:.6}
.hm-res .nchev,.hm-chat .nchev{opacity:.45;flex:none}
.hm-chat{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 14px;border-radius:18px;background:rgba(var(--inkc),.05);border:1px solid rgba(var(--inkc),.08);color:inherit;text-decoration:none}
.hm-chat .i3d-im{width:30px;height:30px;object-fit:contain;flex:none}.hm-chat b{flex:1;font-size:14px}
html.lt .hm-now{background:radial-gradient(120% 130% at 100% 0,rgba(201,160,78,.2),transparent 62%),#fff;border-color:rgba(201,160,78,.35)}
html.lt .hm-k{color:#9A7428}html.lt .hm-res,html.lt .hm-chat{background:#fff;border-color:rgba(12,16,3,.07)}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.hm-k>i{animation:none}}
html.lt .hm-res img{background:#0d0b08;border-radius:12px;padding:3px}
.pic{position:relative;display:block;width:100%;height:100%}
.pic>img,.pic>.nfl{display:block;width:100%!important;height:100%!important;border-radius:50%;object-fit:cover}
.pic-q{position:absolute;width:46%;height:46%;inset-inline-start:-6%;bottom:-6%;border-radius:50%;border:2px solid var(--pcb,#0b0a09);background:var(--pcb,#0b0a09);overflow:hidden}
.pic-q>img,.pic-q>.nfl{display:block;width:100%!important;height:100%!important;border-radius:50%}
.coin.cpi,.nq-i.cpi{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;overflow:visible!important}
html.lt{--pcb:#fff}
.gx-hero.hrx{height:300px!important;background:#121110!important;border:1px solid rgba(255,255,255,.07)!important;box-shadow:none!important}
html.lt .gx-hero.hrx{background:#fff!important;border-color:rgba(12,16,3,.08)!important}
.hrx .hr-sw,.hrx .hr-im{display:none!important}
.hrx .hz-h{display:flex;align-items:center;gap:10px}
.hrx .hz-h .pic{width:40px;height:40px;flex:none}
.hrx .hz-n b{display:block;font-size:16px;line-height:1.3}.hrx .hz-n small{display:block;font-size:11.5px;opacity:.55;letter-spacing:.04em}
.hrx .gx-px{text-shadow:none!important;margin-top:16px!important;color:inherit!important}
.hrx .gx-tag{display:none!important}
.hrx .hz-ch{position:absolute;left:0;right:0;bottom:46px;height:96px;pointer-events:none;opacity:.95}
.hrx .hz-ch svg{display:block;width:100%;height:96px}
.hrx .hz-ch .nb-d{display:none}
.hrx .gx-ss{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-top:1px solid rgba(255,255,255,.07)!important}
html.lt .hrx .gx-ss{border-top-color:rgba(12,16,3,.08)!important}
.hm-now{background:#121110!important;border:1px solid rgba(255,255,255,.08)!important}
html.lt .hm-now{background:#fff!important;border-color:rgba(12,16,3,.08)!important}
.hm-now .coin{width:40px;height:40px}
.hm-ri{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(228,194,122,.12);color:#E4C27A}
.hm-chat .hm-ri{width:32px;height:32px}
html.lt .hm-ri{background:rgba(201,160,78,.14);color:#9A7428}
.hm-rp b.gx-gt{background:none!important;-webkit-text-fill-color:currentColor!important;color:#E4C27A!important}
html.lt .hm-rp b.gx-gt{color:#9A7428!important}
.nq-i.cpi .pic{width:100%;height:100%}
.gx-hero.hrx{height:312px!important}
.hrx .hz-ch{height:72px!important;bottom:50px!important}
.hrx .hz-ch svg{height:72px!important}
.hrx .chg{background:rgba(45,212,160,.14)!important;color:#2DD4A0!important;box-shadow:none!important}
.hrx .chg.dn{background:rgba(232,135,112,.15)!important;color:#E88770!important}
.hrx .chg,.hrx .chg *{-webkit-text-fill-color:currentColor!important;background-clip:border-box!important;-webkit-background-clip:border-box!important}
.hrx .chg span{color:inherit!important}
.gx-hero.hrx::before,.gx-hero.hrx::after{display:none!important}
.nq-i:has(.cpi),.ha-i:has(.cpi),.dc-h :has(>.cpi){overflow:visible!important;background:none!important;border:0!important;box-shadow:none!important}
.coin.cpi{display:block!important;border-radius:50%!important}
html body .gx-hero.hrx::after,html body .hrx .hr-s::before,html body .hrx .hr-sw::before{display:none!important;content:none!important;background:none!important}
.hrx .chg svg{color:inherit!important}.hrx .chg svg path{fill:currentColor!important}
.hrx .gx-cg .chg *{color:inherit!important}
html.lt .hrx .gx-px,html.lt .hrx .hz-n b,html.lt .hrx .gx-cg>span{color:#16120c!important}
html.lt .hrx .gx-lt{color:#6b604c!important}
html.lt .hrx .hz-n small{color:#6b604c!important;opacity:1}
/* ===== v5: amber night. flat dark cards, thin line icons in rounded tiles, clean numbers ===== */
@font-face{font-family:PF;src:url(in-600.woff2) format('woff2');font-weight:100 650;font-display:swap}
@font-face{font-family:PF;src:url(in-700.woff2) format('woff2');font-weight:651 900;font-display:swap}
@font-face{font-family:IN;src:url(in-500.woff2) format('woff2');font-weight:100 550;font-display:swap}
@font-face{font-family:IN;src:url(in-600.woff2) format('woff2');font-weight:551 650;font-display:swap}
@font-face{font-family:IN;src:url(in-700.woff2) format('woff2');font-weight:651 900;font-display:swap}
:root,html{--acc:#E4C27A;--lime:#E4C27A;--ind:#E4C27A;--gg:linear-gradient(180deg,#F3D58E,#C9A04E);--am:#E4C27A;--am2:#F3D58E;--card:#131315;--card2:#1A1A1D;--bd:rgba(255,255,255,.065)}
html.lt{--am:#9A7428;--am2:#B98E3E;--card:#FFFFFF;--card2:#F6F4F0;--bd:rgba(20,16,10,.08)}
html:not(.lt) body{background:#0A0A0B!important}
html:not(.lt) body::before{content:"";position:fixed;inset:0 0 auto 0;height:340px;background:radial-gradient(70% 100% at 50% 0,rgba(228,194,122,.09),transparent 70%);pointer-events:none;z-index:0}
html.lt body{background:#F3F1EC!important}
.ltr,.gx-px,.nq-p b,.az-sg b,.hm-rp b,.nb-v,.gx-gt{font-variant-numeric:tabular-nums}
.gx-gt{background:none!important;-webkit-text-fill-color:currentColor!important;color:var(--am)!important}
/* cards */
.panel,.ng,.hm-now,.hm-gc,.hm-chat,.az-s,.az-n,.az-e,.gx-hero.hrx,.nbx,.gx-wd,.gx-rh,.lx-nr,.csn,.csr,.lgp,.sup,.phero,.prc,.stm,.qch,.sic,.gx-r,.cx,.ha,.dc,.nd,.lx-d{background:var(--card)!important;background-image:none!important;border:1px solid var(--bd)!important;box-shadow:none!important}
.ng{border-radius:22px!important;padding:2px 14px!important;overflow:hidden}
.ng>.nq{background:none!important;border:0!important}
.ng>.nq+.nq{border-top:1px solid var(--bd)!important}
.panel,.hm-now,.hm-gc,.az-s,.gx-rh,.nbx,.gx-wd,.csn,.phero,.prc,.lgp,.sup{border-radius:24px!important}
/* primary buttons: flat amber */
.btn.pri,.hm-go,.unlock,.dc-sh,.az-seg button[aria-selected=true],.seg2 button[aria-pressed=true],.nsw a[aria-current=page],.mkf button[aria-pressed=true],.nseg button[aria-pressed=true]{background:var(--gg)!important;color:#17120A!important;box-shadow:0 8px 22px -12px rgba(228,194,122,.9)!important;border-color:transparent!important}
.btn.pri *,.hm-go *,.unlock *{color:#17120A!important}
/* line icon tiles, like Home / Away / Night */
.lt-ic,.lt-big,.hm-ri,.az-ni,.gx-rg,.sic,.sti{display:grid!important;place-items:center;border-radius:16px!important;background:var(--card2)!important;border:1px solid var(--bd)!important;color:var(--am)!important;box-shadow:none!important}
.lt-ic{width:100%;height:100%}
.lt-big{width:64px;height:64px;border-radius:20px!important;margin:0 auto 6px}
.csr-i.lt,.cx-i.lt{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;border-radius:16px!important}
.csr-i.lt{width:48px!important;height:48px!important}
.cx-i.lt{width:70px!important;height:70px!important}
.az-ni.an{background:var(--gg)!important;color:#17120A!important;border:0!important}
.az-ni.ls{color:#7DB8FF!important}
/* nav: flat bar, amber active */
.nav,.tabbar,#nav{background:rgba(12,12,13,.92)!important;border-top:1px solid var(--bd)!important;box-shadow:none!important}
html.lt .nav,html.lt .tabbar,html.lt #nav{background:rgba(255,255,255,.94)!important}
/* home hero */
.gx-hero.hrx{border-radius:26px!important}
.hrx .hz-ch path.nb-ln{stroke:var(--am)!important}
.hrx .hz-ch stop{stop-color:var(--am)!important}
.hrx .hr-dots{display:none!important}
.hz-tl{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px}
.hz-tl button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 2px 9px;border-radius:18px;background:var(--card);border:1px solid var(--bd);color:inherit;font:600 11.5px K,sans-serif;opacity:.72;transition:border-color .3s,opacity .3s,box-shadow .3s}
.hz-tl button .pic{width:28px;height:28px}
.hz-tl button.on{opacity:1;border-color:rgba(228,194,122,.75);box-shadow:0 0 0 1px rgba(228,194,122,.25),0 10px 26px -14px rgba(228,194,122,.9),inset 0 0 18px rgba(228,194,122,.08);color:var(--am)}
/* gauge */
.gg{position:relative;width:150px;height:150px;flex:none}
.gg svg{width:100%;height:100%;display:block;filter:drop-shadow(0 0 10px rgba(228,194,122,.18))}
.gg-a{transition:stroke-dasharray 1s ease}
.gg-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.gg-c b{font:700 30px/1 IN,PF,sans-serif;letter-spacing:-.02em}
.gg-c small{margin-top:5px;font-size:11px;opacity:.6}
.hm-gc{display:flex;align-items:center;gap:14px;margin-top:12px;padding:14px 16px;color:inherit;text-decoration:none}
.hm-gc .gg{width:128px;height:128px}.hm-gc .gg-c b{font-size:24px}
.hm-gi{flex:1;min-width:0}.hm-gi>b{display:block;font-size:16px}.hm-gi>small{display:block;margin-top:3px;font-size:12px;opacity:.6;line-height:1.6}
.hm-gs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.hm-gs span{padding:9px 10px;border-radius:14px;background:var(--card2);border:1px solid var(--bd)}
.hm-gs b{display:block;font:700 16px/1.1 IN,sans-serif;color:var(--am)}.hm-gs small{display:block;margin-top:3px;font-size:10.5px;opacity:.6}
.gx-rh.rg2{display:flex;flex-direction:column;align-items:center;text-align:center;padding:22px 16px 18px!important;height:auto!important;min-height:0!important}
.gx-rh.rg2 .gg{width:190px;height:190px}.gx-rh.rg2 .gg-c b{font-size:38px}
.gx-rh.rg2 p{margin:10px 0 0;font-size:12.5px;opacity:.65}
/* numbers: clean sans, no serif glow */
.gx-px,.nb-v,.az-sg b,.hm-rp b,.nq-p b,.stv,.lx-nm{font-family:IN,PF,sans-serif!important;letter-spacing:-.01em;text-shadow:none!important}
.gx-px{font-weight:700!important;font-size:42px!important}
/* status pills */
.ntag,.p30,.csn-b,.gf-tag{background:rgba(228,194,122,.14)!important;color:var(--am)!important;border:1px solid rgba(228,194,122,.3)!important;box-shadow:none!important}
.nlive i,.hm-k>i{background:#34D399!important}
/* cards that had pictures */
.gx-wd{display:grid!important;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;padding:16px!important;height:auto!important;min-height:0!important}
.gx-wd .wd-i{grid-row:1/4;margin:0;width:56px;height:56px}
.gx-wd .gx-im,.phero .gx-im,.gx-rh .gx-im,.nbx::before{display:none!important}
.phero .pr-i{margin:0 0 10px;width:56px;height:56px}
.csn .lt-big{margin-top:6px}
.csn-g{display:none!important}
/* chips and segments */
.mkf button,.nseg button,.seg2 button{background:var(--card)!important;border:1px solid var(--bd)!important}
.az-seg,.seg2,.nsw{background:var(--card)!important;border:1px solid var(--bd)!important;box-shadow:none!important}
/* light theme cards */
html.lt .hz-tl button.on{border-color:rgba(154,116,40,.7);box-shadow:0 8px 22px -14px rgba(154,116,40,.8)}
html.lt .gg svg circle[fill="#F3D58E"]{stroke:#fff}
.tab{background:rgba(12,12,13,.94)!important;border-top:1px solid var(--bd)!important;box-shadow:none!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
html.lt .tab{background:rgba(255,255,255,.95)!important}
.tab a[aria-current=page],.tab a.on{color:var(--am)!important}
.tab a[aria-current=page] svg{filter:drop-shadow(0 0 6px rgba(228,194,122,.6))}
.tab a[aria-current=page]::before,.tab a.on::before{background:var(--am)!important}
.phero.prhero{height:auto!important;padding:18px!important;display:grid!important;grid-template-columns:auto 1fr;gap:14px;align-items:center;overflow:visible!important}
.phero .pr-i{position:static!important;margin:0!important;grid-row:1}
.phero .pr-i svg{position:static!important;transform:none!important;width:28px!important;height:28px!important;opacity:1!important;animation:none!important}
.phero .tg{position:static!important;background:none!important;border:0!important;padding:0!important;color:inherit!important;font:700 15.5px/1.5 K,sans-serif!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.phero .pct{position:static!important;grid-column:1/-1;display:flex!important;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;background:var(--card2)!important;border:1px solid var(--bd)!important;backdrop-filter:none!important;padding:14px!important;border-radius:18px!important}
.phero .pct b{font:700 30px/1 IN,sans-serif!important;color:var(--am)!important}
.phero .pct s,.phero .pct small{color:inherit!important;opacity:.6}
.phero .pct em{flex-basis:100%;text-align:center}
html.lt .nbx .nb-v,html.lt .nbx b,html.lt .nbx .nb-t,html.lt .nbx span:not(.chg):not(.chg *){color:#16120c!important;-webkit-text-fill-color:#16120c!important}
html.lt .nbx small{color:#6b604c!important;-webkit-text-fill-color:#6b604c!important}
.nbx .nb-h{display:flex;align-items:center;gap:10px}
.nbx .nb-ic{width:40px;height:40px;flex:none;display:block}
.nbx .nb-ic .pic,.nbx .nb-ic .nfl{width:40px!important;height:40px!important}
.nbx .hz-n b{display:block;font-size:16px;line-height:1.3}.nbx .hz-n small{display:block;font-size:11.5px;opacity:.55}
.nbx .nb-v{font:700 42px/1.1 IN,sans-serif!important;margin-top:14px;display:block}
.nbx .chg{background:rgba(52,211,153,.14)!important;color:#34D399!important;-webkit-text-fill-color:#34D399!important;box-shadow:none!important}
.nbx .chg.dn{background:rgba(232,135,112,.15)!important;color:#E88770!important;-webkit-text-fill-color:#E88770!important}
.nbx .nb-ln,.nbx path[stroke="#D8AE5E"]{stroke:var(--am)!important}.nbx stop{stop-color:var(--am)!important}
.hrx .hz-ch path[stroke="#D8AE5E"]{stroke:var(--am)!important}
html.lt .az-seg button[aria-selected=true],html.lt .seg2 button[aria-pressed=true],html.lt .nsw a[aria-current=page],html.lt .mkf button[aria-pressed=true],html.lt .nseg button[aria-pressed=true],html.lt .btn.pri,html.lt .hm-go{background:var(--gg)!important;color:#17120A!important}
.gt-hero{min-height:0!important}
.gt-hero{background:var(--card)!important;border:1px solid var(--bd)!important}
.gt-logo{filter:none!important}
.nw-hero{margin-top:14px;padding:16px;border-radius:24px;background:var(--card);border:1px solid var(--bd)}
.nw-hk{display:flex;align-items:center;gap:12px}
.nw-hk .lt-ic{width:48px;height:48px;flex:none}
.nw-hk small{display:block;font-size:12px;color:var(--am)}.nw-hk b{display:block;font-size:15.5px;line-height:1.5;margin-top:1px}.nw-hk span.ltr{display:block;font-size:12px;opacity:.55;margin-top:2px}
.nw-hero .gx-cd{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin-top:14px!important;position:static!important}
.nw-hero .gx-cd span,.hm-now .gx-cd span{display:flex!important;flex-direction:column;align-items:center;padding:12px 4px 10px!important;border-radius:16px!important;background:var(--card2)!important;border:1px solid var(--bd)!important;box-shadow:none!important}
.nw-hero .gx-cd b,.hm-now .gx-cd b{font:700 26px/1 IN,sans-serif!important;color:var(--am)!important;-webkit-text-fill-color:var(--am)!important;background:none!important}
.nw-hero .gx-cd small,.hm-now .gx-cd small{margin-top:5px;font-size:11px;opacity:.6;color:inherit!important}
.lx-dy{display:grid!important;grid-template-columns:repeat(6,1fr);gap:7px;margin-top:12px!important}
.lx-dy button{padding:9px 2px 8px!important;border-radius:16px!important;background:var(--card)!important;border:1px solid var(--bd)!important;box-shadow:none!important;color:inherit!important;opacity:.75}
.lx-dy button b{font:700 18px/1.1 IN,sans-serif!important;color:inherit!important;-webkit-text-fill-color:currentColor!important}
.lx-dy button small{font-size:10px!important;opacity:.65}
.lx-dy button.on{opacity:1;border-color:rgba(228,194,122,.75)!important;color:var(--am)!important;box-shadow:0 0 0 1px rgba(228,194,122,.2),0 10px 24px -14px rgba(228,194,122,.9),inset 0 0 16px rgba(228,194,122,.08)!important;background:var(--card)!important}
.nw-d{margin-top:14px}
.nw-dh{display:flex;justify-content:space-between;align-items:baseline;padding:4px 4px 8px}.nw-dh b{font-size:15px}.nw-dh small{font-size:12px;opacity:.55}
.nw-l{border-radius:22px;background:var(--card);border:1px solid var(--bd);overflow:hidden}
.nw-r{display:flex;gap:12px;padding:14px}
.nw-r+.nw-r{border-top:1px solid var(--bd)}
.nw-r.old{opacity:.6}
.nw-t{flex:none;width:58px;height:58px;border-radius:16px;background:var(--card2);border:1px solid var(--bd);display:flex;flex-direction:column;align-items:center;justify-content:center}
.nw-t b{font:700 15px/1 IN,sans-serif}.nw-t small{font-size:10px;opacity:.55;margin-top:4px;letter-spacing:.04em}
.nw-r.n3 .nw-t{border-color:rgba(232,135,112,.45);box-shadow:inset 0 0 14px rgba(232,135,112,.08)}
.nw-r.n2 .nw-t{border-color:rgba(240,170,80,.4)}
.nw-b{flex:1;min-width:0}
.nw-h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.nw-h>b{font-size:14.5px;line-height:1.55}
.nw-im{flex:none;display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:9px;white-space:nowrap}
.nw-im i{width:6px;height:6px;border-radius:50%;background:currentColor}
.nw-im.i3{background:rgba(232,135,112,.14);color:#E88770}.nw-im.i2{background:rgba(240,170,80,.14);color:#F0AA50}
.nw-v{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}
.nw-v span{padding:7px 8px;border-radius:12px;background:var(--card2);border:1px solid var(--bd)}
.nw-v small{display:block;font-size:10px;opacity:.55}.nw-v b{display:block;margin-top:2px;font:700 13px/1.2 IN,sans-serif}
.nw-v .act b{color:var(--am)}.nw-v .act.hi b{color:#34D399}.nw-v .act.lo b{color:#E88770}
.nw-b .zp,.nw-b .zr,.nw-b .prow{margin-top:10px!important;border-radius:16px!important;background:var(--card2)!important;border:1px solid var(--bd)!important;box-shadow:none!important}
.nw-b .zn-rd{margin-top:8px;font-size:12.5px;line-height:1.7;opacity:.75}
.lx-pp{background:var(--card)!important;border:1px solid rgba(228,194,122,.3)!important;box-shadow:none!important;border-radius:20px!important}
.pf-c{display:flex;align-items:center;gap:14px;margin-top:14px;padding:16px;border-radius:24px;background:var(--card);border:1px solid var(--bd)}
.pf-c .lx-av{width:64px!important;height:64px!important;margin:0!important;flex:none;border-radius:50%!important;background:var(--card2)!important;border:1.5px solid rgba(228,194,122,.55)!important;box-shadow:0 0 0 4px rgba(228,194,122,.07)!important}
.pf-c .lx-av i{font:700 24px IN,K,sans-serif!important;color:var(--am)!important;-webkit-text-fill-color:var(--am)!important;background:none!important}
.pf-n{flex:1;min-width:0}.pf-n b{display:block;font-size:17px;line-height:1.4}.pf-n small{display:block;font-size:12px;opacity:.6;margin-top:2px}
.pf-pro{flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:11px;font-size:12px;font-weight:700;background:rgba(228,194,122,.14);color:var(--am);border:1px solid rgba(228,194,122,.35)}
.pf-st{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.pf-st>div{padding:14px;border-radius:22px;background:var(--card);border:1px solid var(--bd)}
.pf-st .lt-ic{width:38px;height:38px;margin-bottom:10px}
.pf-st b{display:block;font:700 26px/1 IN,sans-serif;color:var(--am)}.pf-st small{display:block;margin-top:5px;font-size:11.5px;opacity:.6}
.gx-bt .m{background:var(--gg)!important;color:#17120A!important;box-shadow:0 8px 22px -12px rgba(228,194,122,.9)!important;border:0!important}
.gx-bt .m.gh{background:var(--card)!important;color:inherit!important;border:1px solid var(--bd)!important;box-shadow:none!important}
.h2{margin-top:22px!important}.h2 b{font-size:15px}
.panel.stg{padding:14px!important}
.stg-i{width:42px!important;height:42px!important;border-radius:14px!important;background:var(--card2)!important;border:1px solid var(--bd)!important;color:var(--am)!important;box-shadow:none!important;display:grid!important;place-items:center}
.stg-i.g{background:rgba(228,194,122,.14)!important;border-color:rgba(228,194,122,.35)!important}
.stg-r{gap:12px!important}.stg-r b{font-size:14.5px}.stg-r small{font-size:12px;opacity:.6;line-height:1.6}
.stg-t+.stg-t{border-top:1px solid var(--bd)}
.lgp{padding:4px!important}.lgp button{border-radius:14px!important}
.sw{accent-color:var(--am)}
.sup .sup-r,.sup a,.sup button{border-radius:16px!important;background:var(--card2)!important;border:1px solid var(--bd)!important;box-shadow:none!important}
.inv-s>div{background:var(--card2)!important;border:1px solid var(--bd)!important;border-radius:16px!important}
.inv-s b{font-family:IN,sans-serif!important;color:var(--am)!important}
html:not(.lt) .chd{background:linear-gradient(180deg,#0A0A0B 78%,rgba(10,10,11,0))!important}
.chd .hav{width:46px!important;height:46px!important;border-radius:16px!important;background:var(--card2)!important;border:1px solid rgba(228,194,122,.35)!important;color:var(--am)!important}
.chd .hav.rx img{border-radius:15px!important}
.chd .hnm b{font-size:16px}.chd .hnm small{font-size:12px;opacity:.6}
.rmr{background:var(--card)!important;border:1px solid var(--bd)!important;border-radius:16px!important;color:inherit!important;opacity:.75}
html:not(.lt) .cm.r p,html:not(.lt) .rmm p{background:var(--card)!important;border:1px solid var(--bd)!important}
.cm:not(.r) p{background:linear-gradient(180deg,rgba(228,194,122,.2),rgba(228,194,122,.12))!important;border:1px solid rgba(228,194,122,.3)!important;border-radius:20px 20px 6px 20px!important;color:inherit!important}
.rmm.me p,.rmm.mine p{background:linear-gradient(180deg,rgba(228,194,122,.2),rgba(228,194,122,.12))!important;border:1px solid rgba(228,194,122,.3)!important}
html:not(.lt) .cbar{background:linear-gradient(180deg,rgba(10,10,11,0),#0A0A0B 32%)!important}
html:not(.lt) .cin{background:var(--card)!important;border:1px solid var(--bd)!important;border-radius:20px!important}
.cin button{border-radius:15px!important;background:var(--gg)!important;color:#17120A!important;box-shadow:0 6px 16px -8px rgba(228,194,122,.9)}
.qch{background:var(--card)!important;color:inherit!important;border:1px solid var(--bd)!important;box-shadow:none!important;border-radius:12px!important;height:30px!important;padding:0 12px!important;font-weight:600}
html.lt .qch{background:#fff!important}
.rm-e{padding:28px 18px;border-radius:24px;background:var(--card);border:1px solid var(--bd)}
.rm-e>svg{color:var(--am)}
html:not(.lt) .chd,html.lt .chd{background:none!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
/* accent colours: each one has a job */
:root,html{--gr:#34D399;--rd:#F2716A;--bl:#5AA9FF;--vi:#A78BFA;--or:#F7931A}
html.lt{--gr:#0E9F6E;--rd:#D9483F;--bl:#2F7FE0;--vi:#7C5CE0;--or:#E07B0A}
/* home: market tiles glow in the market's own colour, and the chart line follows it */
.hz-tl button.on{border-color:color-mix(in srgb,var(--tc) 75%,transparent)!important;color:var(--tc)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--tc) 22%,transparent),0 10px 26px -14px var(--tc),inset 0 0 18px color-mix(in srgb,var(--tc) 9%,transparent)!important}
.hrx[data-k=XAGUSD] .hr-s[data-hs=XAGUSD] .hz-ch path{stroke:#C9D1DB!important}.hrx .hr-s[data-hs=XAGUSD] .hz-ch stop{stop-color:#C9D1DB!important}
.hrx .hr-s[data-hs=IQD] .hz-ch path{stroke:#34D399!important}.hrx .hr-s[data-hs=IQD] .hz-ch stop{stop-color:#34D399!important}
.hrx .hr-s[data-hs=BTCUSD] .hz-ch path{stroke:#F7931A!important}.hrx .hr-s[data-hs=BTCUSD] .hz-ch stop{stop-color:#F7931A!important}
.hrx .hr-s[data-hs=NAS100] .hz-ch path{stroke:#5AA9FF!important}.hrx .hr-s[data-hs=NAS100] .hz-ch stop{stop-color:#5AA9FF!important}
.hrx .hr-s[data-hs=XAGUSD] .hz-ch path{stroke:#C9D1DB!important}
/* home "now" card: green = an active analysis, blue = a notice from us, red = big news */
.hm-now:not(.an):not(.nw){border-color:rgba(52,211,153,.28)!important;box-shadow:inset 0 1px 0 rgba(52,211,153,.12),0 16px 40px -28px rgba(52,211,153,.6)!important}
.hm-now:not(.an):not(.nw) .hm-k{color:var(--gr)!important}
.hm-now.an{border-color:rgba(90,169,255,.32)!important;box-shadow:0 16px 40px -28px rgba(90,169,255,.6)!important}.hm-now.an .hm-k{color:var(--bl)!important}
.hm-now.nw{border-color:rgba(242,113,106,.32)!important;box-shadow:0 16px 40px -28px rgba(242,113,106,.6)!important}.hm-now.nw .hm-k{color:var(--rd)!important}
.hm-now.nw .gx-cd b{color:var(--rd)!important;-webkit-text-fill-color:var(--rd)!important}
.hm-chat .hm-ri{color:var(--gr)!important;background:rgba(52,211,153,.1)!important;border-color:rgba(52,211,153,.25)!important}
.hm-gs span:last-child b{color:var(--bl)!important}
/* news: a very important release turns the countdown red */
.nw-hero.big{border-color:rgba(242,113,106,.35)!important;box-shadow:0 18px 44px -30px rgba(242,113,106,.8)!important}
.nw-hero.big .lt-ic{color:var(--rd)!important;background:rgba(242,113,106,.1)!important;border-color:rgba(242,113,106,.3)!important}
.nw-hero.big .nw-hk small{color:var(--rd)!important}
.nw-hero.big .gx-cd b{color:var(--rd)!important;-webkit-text-fill-color:var(--rd)!important}
.nw-hero.big .gx-cd span{border-color:rgba(242,113,106,.22)!important}
.nw-hero:not(.big) .lt-ic{color:var(--bl)!important}
/* Pro is violet everywhere, so people spot what Pro unlocks */
.lx-pp{border-color:rgba(167,139,250,.38)!important;box-shadow:0 16px 40px -28px rgba(167,139,250,.7)!important}
.lx-pp>span,.zp.lk .zp-i{background:rgba(167,139,250,.14)!important;color:var(--vi)!important;border:1px solid rgba(167,139,250,.3)!important}
.lx-pp small,.zp.lk b{color:var(--vi)!important}
.prx-h,.pf-pro{background:rgba(167,139,250,.14)!important;color:var(--vi)!important;border-color:rgba(167,139,250,.38)!important}
.phero .pr-i{color:var(--vi)!important;background:rgba(167,139,250,.12)!important;border-color:rgba(167,139,250,.32)!important}
.phero .pct b{color:var(--vi)!important}
.pf-st .vi .lt-ic{color:var(--vi)!important;background:rgba(167,139,250,.1)!important}.pf-st .vi b{color:var(--vi)!important}
.pf-st .gr .lt-ic{color:var(--gr)!important;background:rgba(52,211,153,.1)!important}.pf-st .gr b{color:var(--gr)!important}
/* results: hits green, misses red */
.gx-st .ok b{color:var(--gr)!important;-webkit-text-fill-color:var(--gr)!important}
.gx-st .no b{color:var(--rd)!important;-webkit-text-fill-color:var(--rd)!important}
/* analysis notes: market notes gold, lessons blue, our notices violet */
.az-ni.ls{background:rgba(90,169,255,.12)!important;color:var(--bl)!important;border-color:rgba(90,169,255,.28)!important}
.az-ni.an{background:rgba(167,139,250,.16)!important;color:var(--vi)!important;border:1px solid rgba(167,139,250,.35)!important}
.az-n.an{border-color:rgba(167,139,250,.35)!important;background:linear-gradient(135deg,rgba(167,139,250,.1),transparent 70%),var(--card)!important}
.az-n.an .az-nm{color:var(--vi)!important}
.az-c.partial{background:rgba(90,169,255,.15)!important;color:var(--bl)!important}
/* courses: every course has its own colour */
.lt-ic.c-intro{color:var(--bl)!important;background:rgba(90,169,255,.1)!important;border-color:rgba(90,169,255,.25)!important}
.lt-ic.c-risk{color:var(--rd)!important;background:rgba(242,113,106,.1)!important;border-color:rgba(242,113,106,.25)!important}
.lt-ic.c-psy{color:var(--vi)!important;background:rgba(167,139,250,.1)!important;border-color:rgba(167,139,250,.25)!important}
.lt-ic.c-fund{color:var(--gr)!important;background:rgba(52,211,153,.1)!important;border-color:rgba(52,211,153,.25)!important}
.lt-ic.c-ict{color:var(--am)!important;background:rgba(228,194,122,.1)!important;border-color:rgba(228,194,122,.25)!important}
.rxp{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:rgba(10,10,11,.97);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);opacity:0;transform:scale(.18);pointer-events:none;transition:transform .34s cubic-bezier(.2,.9,.2,1),opacity .24s ease;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 0}
html.lt .rxp{background:rgba(243,241,236,.97)}
.rxp.on{opacity:1;transform:none;pointer-events:auto}
.rxp-h{display:flex;align-items:center;min-height:62px;padding:0 4px 8px;border-bottom:1px solid var(--bd)}
.rxp.sl .rxp-h{padding-left:72px}.rxp.sr .rxp-h{padding-right:72px}
.rxp-h .hnm{flex:1}.rxp-h b{display:block;font-size:17px}.rxp-h small{display:block;font-size:12px;opacity:.6;margin-top:1px}
.rxp-h small::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--gr,#34D399);margin-inline-end:6px;vertical-align:1px}
.rxp .cms{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px 2px 10px;display:flex;flex-direction:column;gap:2px}
.rxp .ctb{margin-top:10px}
.rxp .cbar{position:static!important;padding:8px 0 calc(env(safe-area-inset-bottom,0px) + 12px)!important;background:none!important}
body.rxo{overflow:hidden}
body.rxo .rxfab{z-index:62!important;animation:none!important}
body.rxo .rxfab::before,body.rxo .rxfab::after{display:none}
body.rxo .rxfab i,body.rxo .rxb,body.rxo .rxtip{display:none!important}
.rxfab.op{box-shadow:0 0 0 2px var(--am),0 10px 24px -10px rgba(0,0,0,.8)!important}
@media (prefers-reduced-motion:reduce) and (min-width:99999px){.rxp{transition:opacity .15s}}
.rxp{inset:auto 0 0 0!important;height:66vh;height:66dvh;border-radius:28px 28px 0 0;background:var(--card)!important;border-top:1px solid var(--bd);box-shadow:0 -24px 60px -20px rgba(0,0,0,.8);transform:translateY(102%)!important;opacity:1!important;padding:0 14px!important;transition:transform .38s cubic-bezier(.2,.9,.2,1)!important}
.rxp.on{transform:none!important}
html.lt .rxp{background:#fff!important}
.rxbd{position:fixed;inset:0;z-index:59;background:rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .3s}
.rxbd.on{opacity:1;pointer-events:auto}
.rxp-g{display:block;width:40px;height:5px;border-radius:3px;background:rgba(var(--inkc),.2);margin:10px auto 2px;flex:none}
.rxp-h{min-height:52px!important;padding-top:4px!important}
.rxp.sl .rxp-h{padding-left:70px!important}.rxp.sr .rxp-h{padding-right:70px!important}
/* Rexo in the new look: a clean gold ring, no rainbow glow; flat card bubbles */
.rxfab{animation:none!important;background:#121214!important;box-shadow:0 0 0 1.5px rgba(228,194,122,.75),0 12px 26px -10px rgba(0,0,0,.85)!important}
.rxfab::before{display:none!important}
.rxfab::after{inset:-5px!important;border:1px solid rgba(228,194,122,.4)!important;box-shadow:none!important;animation:rxpl 3.2s ease-out infinite!important}
.rxfab i{background:var(--rd,#F2716A)!important;border-color:#0A0A0B!important}
html.lt .rxfab{background:#fff!important;box-shadow:0 0 0 1.5px rgba(154,116,40,.6),0 10px 22px -10px rgba(60,40,10,.4)!important}
.rxb{background:var(--card,#131315)!important;border:1px solid rgba(228,194,122,.35)!important;border-radius:16px!important;box-shadow:0 14px 30px -12px rgba(0,0,0,.8)!important;color:inherit!important}
html.lt .rxb{background:#fff!important;border-color:rgba(154,116,40,.3)!important}
.cm.r>img{width:30px!important;height:30px!important;border-radius:10px!important;border:1px solid rgba(228,194,122,.4);background:#121214;object-fit:cover}
.cm.r small{color:var(--am)!important;font-weight:700;opacity:1!important}
.cm.r p{border-radius:20px 20px 20px 6px!important}
.cm.r.typ p i{background:var(--am)!important}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');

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
const IC={brain:'<path d="M9.5 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7.8 18a2.7 2.7 0 0 0 4.2 1.5V5.6A2.8 2.8 0 0 0 9.5 4.5z"/><path d="M14.5 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3.2 3.2 0 0 1-3.3 5.3 2.7 2.7 0 0 1-4.2 1.5"/><path d="M12 9.5h-1.5M12 14h1.6"/>',cap:'<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.5 1.4 3.4 2.1 5.5 2.1s4-.7 5.5-2.1v-4.4"/><path d="M21.5 9.5v4.8"/>',candle:'<path d="M7 4v3M7 16v4M17 3v4M17 14v6"/><rect x="4.8" y="7" width="4.4" height="9" rx="1"/><rect x="14.8" y="7" width="4.4" height="7" rx="1"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M9.5 17h5"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',send:'<path d="M20 4L3 11l7 2 2 7z"/><path d="M20 4l-10 9"/>',arl:'<path d="M19 12H5M11 6l-6 6 6 6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',menu:'<path d="M5 9h14M5 15h14"/>',sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h0"/>',bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/>',quote:'<path d="M9 7H6a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3M20 7h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',bank:'<path d="M3 9l9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',chip:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',pin:'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',ana:'<path d="M7 4v16M17 4v16"/><rect x="4.5" y="8" width="5" height="7" rx="1"/><rect x="14.5" y="6" width="5" height="9" rx="1"/>',chart:'<path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/>',news:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',res:'<path d="M5 20V10M12 20V4M19 20v-7"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',tg:'<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l8-6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',back:'<path d="M9 6l6 6-6 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',share:'<path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',flat:'<path d="M5 12h14"/>'};
const ic=(k,s=20,w=1.9,c='currentColor')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const NAME={XAUUSD:'زێڕ',XAGUSD:'زیو',NAS100:'نازداک',US30:'داو جۆنز',SPX500:'S&P 500',BTCUSD:'بیتکۆین',ETHUSD:'ئیسیریۆم',DXY:'دۆلار (DXY)',USOIL:'نەوت',EURUSD:'EUR/USD',GBPUSD:'GBP/USD',USDJPY:'USD/JPY',USDCHF:'USD/CHF',EURCHF:'EUR/CHF',CADCHF:'CAD/CHF',AUDUSD:'AUD/USD'};
const COIN={XAUUSD:['cg','Au'],XAGUSD:['cs','Ag'],BTCUSD:['cb','₿'],ETHUSD:['cq','Ξ'],NAS100:['cq','N'],US30:['cq','DJ'],SPX500:['cq','S&P'],DXY:['cu','$'],USOIL:['cq','Oil']};
const DG=s=>/JPY/.test(s||'')?3:/^[A-Z]{6}$/.test(s||'')&&!/^(XAU|XAG|BTC|ETH)/.test(s)?5:2;
const symL=s=>/^[A-Z]{6}$/.test(s||'')?s.slice(0,3)+'/'+s.slice(3):(s||'');
// real market icons, the way trading platforms show them: the asset, with the quote currency's flag on its corner
const MIF={EUR:'eu',GBP:'gb',JPY:'jp',AUD:'au',CAD:'ca',USD:'us',CNY:'cn',IQD:'iq',TRY:'tr'},MIA={XAU:'img/m/xau.svg',XAG:'img/m/xag.svg',BTC:'img/m/btc.svg'};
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
 try{const j=await getJ('world.json');D.world=Array.isArray(j)?j:(j.items||[]);if(LANG!=='ku')D.world.forEach(w=>{for(const k of ['title','body'])if(w[k+'_'+LANG])w[k]=w[k+'_'+LANG]})}catch(e){}
 if(PREVIEW&&!(D.world||[]).length){D.worldDemo=true;D.world=Object.keys(WCAT).map(k=>({cat:k,country:'',title:'ناونیشانی هەواڵەکە لێرە دەرئەکەوێت',body:'کورتەی هەواڵەکە بە دوو سێ ڕستەی سادە لێرە ئەنووسرێت.'}))}
 try{await Promise.race([loadTRR(),new Promise(r=>setTimeout(r,2500))]);useData(await getData())}catch(e){}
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
function light(){const d=new Date(),ny=zp(d,'America/New_York');
 if(ny.w==='Sat'||(ny.w==='Fri'&&ny.h>=17)||(ny.w==='Sun'&&ny.h<17))return ['x','بازاڕ داخراوە','بازاڕ یەکشەممە شەو دووبارە ئەکرێتەوە'];
 const now=Date.now(),near=D.news.find(n=>(n.imp||0)>=3&&Date.parse(n.at)-now<3600e3&&now-Date.parse(n.at)<1800e3);
 if(near)return ['r','ئاگادار بە، هەواڵی بەهێز نزیکە',esc(near.name)+' · '+fTime(near.at)];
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
 return `<${o.href?`a href="${o.href}"${o.at||''}`:'div'} class="nq"><span class="nq-i${/class="pic"/.test(o.ico)?' cpi':''}">${o.ico}</span><span class="nq-n"><b>${o.t}</b><small>${o.s||''}</small></span>${o.sp?`<span class="nq-g">${nSpark(o.sp,up?'#7FD19B':'#E88770')}</span>`:''}<span class="nq-p"><b class="ltr">${o.v}</b>${o.c?`<small class="ltr ${up?'u':'d'}">${o.c}</small>`:o.s2?`<small class="dim">${o.s2}</small>`:''}</span></${o.href?'a':'div'}>`}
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
 const r=await api('acct/poll',{token:p.t,dev:devId()},8000);
 if(r.ok&&r.sess){localStorage.removeItem('byx_pend');ls.set('byx_sess',r.sess);ls.set('byx_user',JSON.stringify(r.user||{}));toast('هەژمارەکەت ئامادەیە');GATE=false;setTimeout(proRestore,1200);$('app').innerHTML='';render();setTimeout(welcomeFlow,1200);ownerPro();invJoin();return}
 if(!r.ok&&r.err!=='net'){localStorage.removeItem('byx_pend');return}
 PENDT=setTimeout(pendPoll,2500)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pendPoll()});
async function accLogin(){const j=await api('acct/start',{dev:devId(),lang:LANG});if(!j.ok){toast(ACCERR[j.err]||ACCERR.server);return}
 ls.set('byx_pend',JSON.stringify({t:j.token,at:Date.now()}));
 const openTg=()=>{let gone=false;const v=()=>{if(document.visibilityState==='hidden')gone=true};document.addEventListener('visibilitychange',v);location.href=j.app;setTimeout(()=>{document.removeEventListener('visibilitychange',v);if(!gone&&document.visibilityState==='visible')location.href=j.link},1600)};openTg();
 const o=document.createElement('div');o.className='agr';o.innerHTML=`<div class="agr-s acs"><i class="mnu-g"></i><span class="acs-i">${ic('tg',26,1.9)}</span><b>لە تێلێگرام هەژمارەکەت دروست بکە</b>
 <div class="acs-st"><div><span class="ltr">1</span>لە بۆتەکە <b class="ltr">START</b> دابگرە</div><div><span class="ltr">2</span>دوگمەی «ناردنی ژمارەکەم» دابگرە</div><div><span class="ltr">3</span>بگەڕێوە بۆ ئێرە، خۆکارانە دەچیتە ژوورەوە</div></div>
 <div class="acs-w"><i></i>چاوەڕێین...</div><small class="acs-h">دوای ناردنی ژمارەکەت لە تێلێگرام، بگەڕێوە ئێرە. دەکرێ تا یەک خولەک بخایەنێ.</small><div class="acs-e" id="acsE" hidden></div>
 <button type="button" class="btn pri" data-tgo>${ic('tg',18,1.9)}کردنەوەی تێلێگرام</button><button type="button" class="btn gh" data-x style="margin-top:8px">داخستن</button></div>`;
 document.body.appendChild(o);o.querySelector('[data-tgo]').onclick=openTg;let live=true;const end=()=>{live=false;o.remove();document.removeEventListener('visibilitychange',vis)};
 o.onclick=e=>{if(e.target===o||e.target.closest('[data-x]'))end()};
 const t0=Date.now();let busy=0,PT=0;const poll=async()=>{if(!live)return;if(busy&&Date.now()-busy<9000)return;clearTimeout(PT);const me=busy=Date.now();const r=await api('acct/poll',{token:j.token,dev:devId()},8000);if(busy!==me)return;busy=0;if(!live)return;
  if(r.ok&&r.sess){ls.del?ls.del('byx_pend'):localStorage.removeItem('byx_pend');ls.set('byx_sess',r.sess);ls.set('byx_user',JSON.stringify(r.user||{}));end();toast('هەژمارەکەت ئامادەیە');GATE=false;setTimeout(proRestore,1200);$('app').innerHTML='';render();setTimeout(welcomeFlow,1200);ownerPro();invJoin();return}
  if(!r.ok&&r.err==='expired'&&ls.get('byx_sess')){end();return}
  if(!r.ok&&r.err!=='net'){const e=$('acsE');e.hidden=false;e.textContent=ACCERR[r.err]||ACCERR.server;o.querySelector('.acs-w').hidden=true;live=false;return}
  if(Date.now()-t0>9e5){const e=$('acsE');e.hidden=false;e.textContent=ACCERR.expired;o.querySelector('.acs-w').hidden=true;live=false;return}
  PT=setTimeout(poll,2500)};
 const vis=()=>{if(document.visibilityState==='visible'){busy=0;poll()}};document.addEventListener('visibilitychange',vis);window.addEventListener('pageshow',vis);window.addEventListener('focus',vis);PT=setTimeout(poll,2500)}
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
const TRIALOK=()=>!PRO()&&!ls.get('byx_trial');
let WFL=0;function welcomeFlow(){if(WFL||document.querySelector('.gfw,.tr2,.igw'))return;WFL=1;if(!giftNew()&&!onboard())installGuide()}
function giftNew(){const u=ACC()||{};if(!TRIALOK()||ls.get('byx_gift')||!u.since||Date.now()-u.since>36e5)return false;ls.set('byx_gift','1');
 const next=()=>{if(!ls.get('byx_tour')){try{localStorage.setItem('byx_ob','1')}catch(e){}tour(true)}else installGuide()};
 const o=document.createElement('div');o.className='agr gfw';o.innerHTML=`<div class="agr-s gf" role="dialog" aria-modal="true" aria-labelledby="gfT"><div class="gf-h"><img src="img/rx-win.webp" alt=""><span class="gf-tag">🎁 ${T3('دیاری','هدية','Gift')}</span></div><b id="gfT" class="gf-t">${T3('3 ڕۆژ پڕۆ بە خۆڕایی بۆ تۆ','3 أيام برو مجاناً لك','3 days of Pro, free for you')}</b><p class="gf-p">${T3('وەک بەخێرهاتن، 3 ڕۆژ هەموو بەشەکانی پڕۆ بۆ تۆ کراوەن: خاڵی داخڵبوون، ئامانجەکان، و پێشبینیی زێڕ پێش هەواڵە گەورەکان.','ترحيباً بك، كل أقسام برو مفتوحة لك 3 أيام: نقاط الدخول، الأهداف، وتوقع الذهب قبل الأخبار الكبيرة.','As a welcome, every Pro section is open to you for 3 days: entry points, targets, and our gold call before big news.')}</p><button type="button" class="gf-b" data-gfy>${T3('وەرگرتنی دیارییەکە','استلم الهدية','Claim the gift')}</button><button type="button" class="gf-n" data-gfn>${T3('دواتر','لاحقاً','Later')}</button></div>`;
 document.body.appendChild(o);const close=()=>{o.classList.add('out');setTimeout(()=>o.remove(),250)};
 o.addEventListener('click',e=>{if(e.target.closest('[data-gfy]')){close();trialStart({after:()=>setTimeout(next,700)})}else if(e.target.closest('[data-gfn]')||e.target===o){close();setTimeout(next,400)}});return true}

function trialCard(){return TRIALOK()?`<button type="button" class="trc card an" data-trial><span class="trc-i">${ic('star',20,2)}</span><div><b>3 ڕۆژ پڕۆ بە خۆڕایی</b><small>ئاستەکان، ئامانج و پێشبینییەکان تاقی بکەرەوە</small></div><span class="trc-b">دەستپێکردن</span></button>`:''}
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
 if(scroll!==false)requestAnimationFrame(()=>{const sc=RXO&&$('rxp');if(sc)sc.querySelector('.cms').scrollTo({top:1e9,behavior:CH.loaded?'smooth':'auto'});else window.scrollTo({top:document.body.scrollHeight,behavior:CH.loaded?'smooth':'auto'})})}
// ---------- public chat (rooms) ----------
const RM={room:'all',m:[],busy:false,poll:0,owner:false,muted:false,loaded:false};
const RMERR={slow:'کەمێک چاوەڕێ بکە، هەر 5 چرکە جارێک دەتوانیت بنووسیت.',link:'ناردنی لینک و ئەکاونت لە چاتدا ڕێگەپێدراو نییە.',muted:'ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.',banned:'لە چاتی گشتی دەرکرایت، چونکە یاساکانی چاتت شکاند (ڕیکلام، سیگناڵ، جنێو یان شتی نایاسایی).',long:'نامەکە درێژە، تەنها 300 پیت.',login:'سەرەتا بە تێلێگرام بچۆ ژوورەوە.',net:'ئینتەرنێت نییە.'};
function rmTime(at){const d=iq(at);return `${d.hour}:${d.minute}`}
function rmList(){if(!RM.loaded)return '<div class="rm-e">...</div>';if(!RM.m.length)return `<div class="rm-e">${ic('chat',28,1.8)}<b>یەکەم کەس بە کە قسە دەکات</b><small>سڵاو لە ترەیدەرەکانی تر بکە</small></div>`;
 let prev='';return RM.m.map(m=>{const same=prev===(m.me?'me':m.n);prev=m.me?'me':m.n;
  return `<div class="rmm${m.me?' me':''}${m.o?' own':''}${same?' cont':''}">${!m.me&&!same?`<small class="rmn">${m.a?`<span class="rmav">${avImg(m.a)}</span>`:''}${m.o?`<span class="rmb">${ic('check',10,3)}</span>`:''}${esc(m.n)}</small>`:''}<p>${esc(m.x)}<time class="ltr">${rmTime(m.at)}</time></p>${RM.owner&&!m.me?`<span class="rmo"><button type="button" data-rdel="${m.id}" aria-label="سڕینەوە">${ic('x',13,2.4)}</button>${m.u?`<button type="button" data-rmute="${m.u}" aria-label="بێدەنگکردن">${ic('bell',13,2.2)}</button>`:''}</span>`:''}</div>`}).join('')}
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
function rmPaint(scroll){const el=$('rmm');if(!el)return;const atEnd=innerHeight+scrollY>=document.body.scrollHeight-80;el.innerHTML=rmList();const bb=$('rmbans');if(bb)bb.hidden=!RM.owner;const mt=$('rmmt');if(mt){mt.hidden=!RM.muted;mt.innerHTML=RM.ban?banCard(RM.ban):trS('ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.')}const cb=document.querySelector('.cbar');if(cb)cb.hidden=!!RM.muted;
 if(scroll||atEnd)requestAnimationFrame(()=>scrollTo({top:document.body.scrollHeight,behavior:RM.loaded&&!scroll?'smooth':'auto'}))}
function hcAgo(t){const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ئێستا':m<60?m+' خولەک':m<1440?Math.round(m/60)+' کاتژمێر':Math.round(m/1440)+' ڕۆژ'}
function hcRow(m,k,st){return `<div class="hl-r${m.o?' own':''}${st?' st':''}" data-id="${esc(m.id||'')}"${st?` style="animation-delay:${k*.22}s"`:''}><span class="hl-a">${esc(String(m.n||'?').trim().charAt(0).toUpperCase())}${avImg(m.a)}</span><p><b>${esc(m.n||'')}${m.o&&!/byrex/i.test(m.n||'')?' <em>BYREX</em>':''}</b> ${esc(m.x||'')}</p></div>`}
function hcRows(M,st){const L=(M||[]).slice(-6);if(!L.length)return `<p class="hl-e">${trS('هێشتا کەس قسەی نەکردووە. یەکەم کەس بە!')}</p>`;return L.map((m,k)=>hcRow(m,k,st)).join('')}
let HCT=0;async function homeChat(){clearTimeout(HCT);if(!ls.get('byx_sess')||!$('hcm'))return;
 if(!document.hidden){const j=await api('room/list',{sess:ls.get('byx_sess'),dev:devId(),room:'all'}).catch(()=>({}));if(j&&j.ok){RM.m=j.m;const e=$('hcm');if(e){const L=j.m.slice(-6),have=new Set([...e.querySelectorAll('.hl-r')].map(x=>x.dataset.id));if(!e.querySelector('.hl-r')||[...have].some(id=>!L.some(m=>m.id===id))&&!L.some(m=>have.has(m.id))){e.innerHTML=hcRows(j.m,true)}else{const nw=L.filter(m=>!have.has(m.id));nw.forEach((m,k)=>{const d=document.createElement('div');d.innerHTML=hcRow(m,k,false);const r=d.firstChild;r.classList.add('nw');r.style.animationDelay=(k*.35)+'s';e.appendChild(r)});const R=[...e.querySelectorAll('.hl-r')];R.slice(0,Math.max(0,R.length-6)).forEach(x=>x.remove())}}}}
 HCT=setTimeout(()=>{if(location.hash===''||location.hash==='#home')homeChat()},20000)}
async function rmLoad(first){if(!ls.get('byx_sess'))return;const j=await api('room/list',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room});if(j.ok){const ch=j.m.length!==RM.m.length||(j.m.at(-1)||{}).id!==(RM.m.at(-1)||{}).id;RM.m=j.m;RM.owner=j.owner;RM.muted=j.muted;const bch=JSON.stringify(j.ban||null)!==JSON.stringify(RM.ban||null)||!!j.muted!==!!RM._mu||!!j.owner!==!!RM._ow;RM._mu=!!j.muted;RM._ow=!!j.owner;RM.ban=j.ban||null;const was=RM.loaded;RM.loaded=true;if(ch||!was||bch)rmPaint(first)}}
async function rmSend(v){v=(v||'').replace(/\s+/g,' ').trim();if(!v||RM.busy)return;const n=$('rmn');RM.busy=true;
 const j=await api('room/send',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,text:v});RM.busy=false;
 if(j.ok){RM.m=j.m;rmPaint(true);if(n)n.hidden=true}else if(j.err==='banned'){RM.muted=true;RM.ban=j.ban||null;RM.m=RM.m.filter(m=>!m.me);rmPaint(true);const i=$('rmt');if(i)i.value='';if(n){n.textContent=RMERR.banned;n.hidden=false}}else{const i=$('rmt');if(i&&!i.value)i.value=v;if(n){n.textContent=RMERR[j.err]||'نامەکە نەنێردرا.';n.hidden=false}}}
function vRoom(){const me=ls.get('byx_sess');
 return `<div class="chd"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('back',18,2)}</a><span class="hav rmh">${ic('chat',20,2)}</span><div class="hnm" style="flex:1"><b>چاتی گشتی</b><small>قسە لەگەڵ ترەیدەرەکانی تر</small></div><button type="button" class="ib" id="rmbans" data-rbans aria-label="دەرکراوەکان"${RM.owner?'':' hidden'}>${ic('shield',18,2)}</button></div>
 <div class="rmr">${ic('shield',14,2.2)}<span>ڕێز لە یەکتر بگرن. ڕیکلام، لینک، سیگناڵ، جنێو و هەر شتێکی نایاسایی = دەرکردنی یەکسەر لە چات.</span></div>
 ${me?`<div class="rml" id="rmm">${rmList()}</div><div class="rmmt" id="rmmt" hidden>ناتوانیت لە چاتی گشتی بنووسیت، چونکە یاساکانی چاتت شکاندووە.</div>
 <div class="cbar"><div class="rmerr" id="rmn" hidden></div><form class="cin" id="rmf"><input id="rmt" placeholder="نامەکەت بنووسە..." autocomplete="off" maxlength="300" enterkeyhint="send"><button type="submit" aria-label="ناردن">${ic('send',20,2)}</button></form></div>`
 :`<div class="rm-e" style="margin-top:30px">${ic('chat',30,1.8)}<b>بۆ بەشداربوون لە چاتەکە بچۆ ژوورەوە</b><small>بە هەژماری تێلێگرامەکەت، بە یەک کلیک</small><button type="button" class="btn pri" data-rlogin style="margin-top:12px">${ic('tg',18,1.8)}چوونەژوورەوە</button></div>`}`}
function rmBind(){const f=$('rmf');if(f)f.onsubmit=e=>{e.preventDefault();const i=$('rmt'),v=i.value;i.value='';rmSend(v)};
 $('vw').onclick=async e=>{if(e.target.closest('[data-rlogin]')){accLogin();return}if(e.target.closest('[data-rbans]')){banList();return}
  const d=e.target.closest('[data-rdel]');if(d){if(confirm2(d))return;const j=await api('room/del',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,id:d.dataset.rdel});if(j.ok){RM.m=j.m;rmPaint()}return}
  const mu=e.target.closest('[data-rmute]');if(mu){if(confirm2(mu))return;const j=await api('room/mute',{sess:ls.get('byx_sess'),dev:devId(),room:RM.room,uid:mu.dataset.rmute,hours:24});if(j.ok)rmLoad();return}};
 rmPaint(true);rmLoad(true);clearInterval(RM.poll);RM.poll=setInterval(()=>{if(location.hash!=='#room'){clearInterval(RM.poll);return}if(document.visibilityState==='visible')rmLoad()},4000)}
function vRexo(){return `<div class="chd"><a class="ib" href="#home" aria-label="گەڕانەوە">${ic('back',18,2)}</a><span class="hav rx"><img src="img/rx-av4.png" alt="ڕێکسۆ"><i class="on"></i></span><div class="hnm" style="flex:1"><b>ڕێکسۆ</b><small id="chs">هاوڕێی ترەیدەرەکان</small></div></div>${rxBody()}`}
function rxBody(){return `<div class="ctb" id="ctb" hidden><span>ئێستا لەگەڵ تیمی بایڕێکسیت</span><button type="button" class="btn gh sm" data-bot>گەڕانەوە بۆ ڕێکسۆ</button></div>
 <div class="cms" id="cms">${chList()}</div>
 <div class="cbar"><div class="cqs">${CHIPS.map(c=>`<button type="button" data-q="${esc(c)}">${c}</button>`).join('')}<button type="button" data-team>${ic('tg',14,2)}پشتگیری BYREX لە تێلێگرام</button></div>
 <form class="cin" id="cin"><input id="cit" placeholder="پرسیارەکەت بنووسە..." autocomplete="off" maxlength="800" enterkeyhint="send"><button type="submit" aria-label="ناردن">${ic('send',20,2)}</button></form></div>`}
// Rexo opens right where you are, like a Messenger chat head: tap to open, tap the head again to close
let RXO=false,RXY=null;
function rxOpen(){if(!ls.get('byx_sess')){accLogin();return}if(RXO)return;const f=$('rxfab');if(!f)return;RXO=true;const b=f.querySelector('.rxb');if(b)b.remove();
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
function thmMeta(){const m=document.querySelector('meta[name=theme-color]'),d=document.documentElement;if(m)m.content=d.classList.contains('lt')?'#F4ECDB':'#060608'}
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
 o.innerHTML=`<div class="agr-s mnu"><i class="mnu-g"></i>${(ACC()||{}).owner?it('/admin','gear','بەڕێوەبردن','کۆدەکان، کڕیاران، ئاگادارییەکان','g'):''}${PRO()?'':it('#pro','star','BYREX پڕۆ','ئاستەکان، ئامانج و پێشبینی بازاڕ','g')}${it('#course','star','کۆرسی BYREX','بەم زووانە','g')}${it('#room','chat','چاتی گشتی','قسە لەگەڵ ترەیدەرەکانی تر')}${it('#rexo','chat','قسە لەگەڵ ڕێکسۆ','پرسیار بکە، یان نامە بۆ تیمی بایڕێکس بنێرە')}${it('#settings','sliders','ڕێکخستن','ئاگادارییەکان، پڕۆکەم، هاوڕێکەت بهێنە')}${it('#inbox','bell','ئاگادارییەکان','دوایین ئاگادارییەکان')}${it('https://t.me/byrexsupport','tg','پشتگیری','لە تێلێگرام پرسیار بکە')}${it('#tour','info','ڕێنمایی ئەپەکە','ڕێکسۆ ئەپەکەت پیشان دەدات')}${it('#profile','globe','زمان','کوردی · العربية · English')}${it('#about','info','دەربارەی ئێمە','BYREX کێیە')}</div>`;
 document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.closest('a'))o.remove()};o.querySelectorAll('a[href^="https"]').forEach(a=>{a.target='_blank';a.rel='noopener'})}
let VTAP=0,VT0=0;async function ownerClaim(){const pw=prompt('پاسوۆردی بەڕێوەبردن:');if(!pw)return;try{const r=await fetch('/api/admin/owner',{method:'POST',headers:{'x-admin':pw,'content-type':'application/json'},body:JSON.stringify({sess:ls.get('byx_sess')||'',dev:devId()})});const j=await r.json().catch(()=>({}));alert(j.ok?'تۆ ئێستا خاوەنی ئەپەکەیت ✓\nئەپەکە دابخە و بیکەرەوە':j.err==='login'?'سەرەتا بە تێلێگرام بچۆ ژوورەوە':j.err==='locked'?'زۆر هەوڵی هەڵە درا، 15 خولەک چاوەڕێ بکە':'پاسوۆرد هەڵەیە')}catch(e){alert('ئینتەرنێت نییە')}}
document.addEventListener('click',e=>{{if(e.target.closest('[data-les]')){CVIEW=2;render();scrollTo(0,0);return}if(e.target.closest('[data-lback]')){const hh=location.hash.slice(1);if(hh==='results'){location.hash='#analysis';return}if(hh==='pa'||hh==='past'||hh==='oa'){if(history.length>1)history.back();else location.hash=hh==='pa'?'#past':'#analysis';return}CVIEW=1;render();scrollTo(0,0);return}if(e.target.closest('[data-cback]')){CVIEW=0;render();scrollTo(0,0);return}const lb=e.target.closest('[data-clv]');if(lb){CLV=+lb.dataset.clv;render();return}const cb=e.target.closest('[data-crs]');if(cb){CSEL=cb.dataset.crs;CLV=0;CVIEW=1;render();scrollTo(0,0);return}}{const pd=e.target.closest('[data-pdel]');if(pd){e.preventDefault();e.stopPropagation();if(confirm2(pd))return}}{const wc=e.target.closest('[data-wc]');if(wc){WC=wc.dataset.wc;const el=$('mq');if(el&&QD)el.innerHTML=qHTML(PSEG)}}if(e.target.closest('[data-ver]')){const t=Date.now();VTAP=t-VT0<1500?VTAP+1:1;VT0=t;if(VTAP>=5){VTAP=0;ownerClaim()}}if(e.target.closest('[data-menu]'))openMenu();{const fs=e.target.closest('.tvfs');if(fs)tvFull(fs.closest('.tvw'))}{const rs=e.target.closest('[data-rshare]');if(rs){const a=allAna().find(x=>x.id===rs.dataset.rshare);if(a)resultStory(a)}}if(e.target.closest('[data-pid]')){PID=e.target.closest('[data-pid]').dataset.pid;try{sessionStorage.setItem('byx_pid',PID)}catch(_){}}
if(e.target.closest('[data-nday]')){const b=e.target.closest('[data-nday]'),el=document.getElementById('nd-'+b.dataset.nday);document.querySelectorAll('[data-nday]').forEach(x=>x.classList.toggle('on',x===b));if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});return}
if(e.target.closest('[data-thm]')){const on=document.documentElement.classList.toggle('lt');try{localStorage.setItem('byx_theme',on?'lt':'dk')}catch(x){}thmMeta();return}if(e.target.closest('[data-lgm]')){const o=document.createElement('div');o.className='lgs';o.innerHTML=`<div><b>زمان</b>${langPick()}</div>`;o.onclick=ev=>{if(ev.target===o)o.remove()};document.body.appendChild(o)}if(e.target.closest('[data-login]'))accLogin();if(e.target.closest('[data-avpick]')){avPick();return}if(e.target.closest('[data-avdel]')){avDel();return}if(e.target.closest('[data-avadmin]')){avAdmin();return}if(e.target.closest('[data-wmfind]')){wmFind();return}if(e.target.closest('[data-cpl]')){const u='https://byrex.app';(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(T3('لینکەکە کۆپی کرا. ئێستا لە Safari بیکەرەوە','تم نسخ الرابط. افتحه الآن في Safari','Link copied. Now open it in Safari'))).catch(()=>prompt('',u))}if(e.target.closest('[data-trial]'))trialStart();const rxe=e.target.closest('[data-rxex]');if(rxe){rxExplain(rxe.dataset.rxex);return}const lg=e.target.closest('[data-lang]');if(lg&&lg.dataset.lang!==LANG)setLang(lg.dataset.lang)});
function nTop(title,back){return `<div class="nh">${back?`<button type="button" class="ib" data-lback aria-label="گەڕانەوە">${ic('back',18,2.2)}</button>`:''}<b class="nh-t">${title}</b>
 ${LANGS_ON?`<button type="button" class="ib lgb" data-lgm aria-label="زمان" data-nt>${({ku:'KU',ar:'ع',en:'EN'})[LANG]}</button>`:''}
 <button type="button" class="ib nthm" data-thm aria-label="ڕووناک و تاریک"><svg class="t-mn" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="t-sn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>
 ${ADMIN?`<a class="ib" href="#admin" aria-label="بەڕێوەبردن">${ic('gear',19,1.7)}</a>`:''}<a class="ib bell" href="#inbox" aria-label="ئاگادارییەکان">${ic('bell',20,1.7)}<i id="bdot" hidden></i></a><button type="button" class="ib" data-menu aria-label="مێنیو">${ic('menu',20,1.9)}</button></div>`}
function topBar(title){return `<div class="hd">${title?`<h1>${title}</h1>`:`<span class="hav"><img src="logo-g.png" alt="BYREX"></span><div class="hnm" style="flex:1"><b>BYREX</b><small id="greet"></small></div>`}${title?'':`${LANGS_ON?`<button type="button" class="ib lgb" data-lgm aria-label="زمان" data-nt>${({ku:'KU',ar:'ع',en:'EN'})[LANG]}</button>`:''}`}${ADMIN?`<a class="ib" href="#admin" aria-label="بەڕێوەبردن">${ic('gear',19,1.8)}</a>`:''}<a class="ib bell" href="#inbox" aria-label="ئاگادارییەکان">${ic('bell',20,1.7)}<i id="bdot" hidden></i></a><button type="button" class="ib" data-menu aria-label="مێنیو">${ic('menu',20,1.7)}</button></div>`}
function sec(t,h,l){return `<div class="ntl"><b>${t}</b>${h?`<a href="${h}">${l||''}${NCHEV}</a>`:''}</div>`}
function lightCard(){const l=light();return `<div class="panel light" id="light"><span class="lamp ${l[0]}"></span><div><b>${l[1]}</b><small>${l[2]}</small></div></div>`}
function ladder(a){const L=a.levels||[];if(!L.length)return '';const P=+a.price||null,ps=[...L.map(x=>+x.p),...(P?[P]:[]),...((a.path||[]).map(Number))],mx=Math.max(...ps),mn=Math.min(...ps),pad=(mx-mn)*.12||10;
 const Y=v=>((mx+pad-v)/((mx-mn)+pad*2)*100),fmt=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
 const rows=L.map((x,i)=>{const r=x.t==='r',c=r?'var(--dn)':'var(--up)';return `<div class="lrow" style="top:${Y(x.p)}%;animation-delay:${300+i*90}ms"><span class="lp ltr" style="color:${c}">${fmt(x.p)}</span><i style="border-color:${c}"></i><span class="ll">${esc(x.l||'')}</span></div>`}).join('');
 let path='';const pp=(a.path||[]).map(Number);if(pp.length>1){const xs=pp.map((_,i)=>33+i*(33/(pp.length-1)));const d=pp.map((v,i)=>(i?'L':'M')+xs[i]+' '+Y(v)).join(' ');const last=pp.length-1,up=pp[last]>pp[last-1];
  path=`<svg class="lpath" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#F3D898" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><span class="lhead" style="left:${xs[last]}%;top:${Y(pp[last])}%">${ic(up?'up':'down',14,2.6,'#fff')}</span>`}
 return `<div class="lad" role="img" aria-label="نەخشەی ئاستەکان">${rows}${path}${P?`<div class="lnow" style="top:${Y(P)}%"><span class="ltr">${fmt(P)}</span><small>ئێستا</small></div>`:''}</div>`}
function viz(a){const L=a.levels||[];if(!L.length)return '';
 const P=+a.price||null,pp=(a.path||[]).map(Number),end=pp.length>1?pp[pp.length-1]:null;
 const all=[...L.map(x=>+x.p),...(P?[P]:[]),...pp],mx=Math.max(...all),mn=Math.min(...all),pad=(mx-mn)*.13||10;
 const W=340,H=420,T=46,B=396,Y=v=>T+(mx+pad-v)/((mx-mn)+pad*2)*(B-T),f=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
 const G='#F5C66A',R='#F0506E',U='#2DD4A0';let g='';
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
 for(let v=Math.ceil(mn/step)*step;v<mx;v+=step){const y=Y(v);g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="#221C14"/><text x="${X1+6}" y="${y+3.5}" fill="#E8E4DA" font-size="9.5">${f(v)}</text>`}
 // time axis
 if(K){let last='',lx=-99,lday='';K.forEach((k,i)=>{const d=new Date(k.t.length<11?k.t+'T00:00:00Z':k.t),day=d.getUTCDate(),mo=d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),hr=k.t.length>11;
  const key=hr?k.t.slice(0,10):mo;if((i%Math.max(1,Math.round(n/6))===0||(!hr&&key!==last&&i>0))&&X(i)-lx>30&&X(i)<X1-14){lx=X(i);g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${B}" stroke="#221C14"/><text x="${X(i)}" y="${B+15}" fill="#E8E4DA" font-size="9.5" text-anchor="middle" font-weight="${(key!==last&&!hr)||(hr&&key!==lday)?700:400}">${key!==last&&!hr?mo:hr?(key!==lday?(lday=key,day+' '+mo):String(d.getUTCHours()+3).padStart(2,'0').replace(/^(\d+)$/,m=>((+m)%24+'').padStart(2,'0'))+':00'):day}</text>`}last=key})}
 g+=`<text x="${(px0+X1)/2}" y="${(T+B)/2+8}" fill="#E8E4DA" fill-opacity=".045" font-size="24" font-weight="700" text-anchor="middle">${esc(TVN[a.sym]||symL(a.sym))}</text>`;
 // levels
 const tg=pp.length>1?pp[pp.length-1]:null;
 L.forEach(x=>{const y=Y(+x.p),lq=/Liquidity|لیکویدیتی|کۆبوونەوەی ستۆپ/i.test(x.lk||x.l||''),isT=x.tp||(!x.wr&&/ئامانج/.test(x.lk||x.l||'')),c=x.wr?'#9598A1':lq||x.inv?'#E88770':isT?'#7FD19B':'#F4ECDB';if(x.wr){g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="${c}" stroke-width=".8" stroke-dasharray="2 3"/>`;tags.push({y,c,t:fw(x.p)});return}
  g+=`<line x1="0" x2="${X1}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${lq?1:.9}" ${lq?'':'stroke-dasharray="3 3"'} stroke-opacity=".85"/>`;
  const lab=String(x.l||'').replace(/\s*\(.*?\)\s*/g,' ').trim();if(lab)labs.push({y,c,t:lab,pr:LABPR(x.l||x.lk||'',x.inv)});
  tags.push({y,c,t:fw(x.p)})});
 // zones drawn on the source chart without a written price: shown as shaded areas, never as numbers
 {const zx0=ci>=0?Math.max(px0,X(ci)-stp*6):px0;ZN.forEach(z=>{let y1=Y(Math.max(+z.lo,+z.hi)),y2=Y(Math.min(+z.lo,+z.hi));if(TRD){if(y2<T||y1>B)return;y1=Math.max(T,y1);y2=Math.min(B,y2)}const c=ZCOL[z.k]||'#F4ECDB',h=Math.max(3,y2-y1);if(TRD){g+=`<rect x="${zx0}" y="${y1}" width="${X1-zx0}" height="${h}" fill="${c}" fill-opacity=".07"/>`;return}
  g+=`<rect x="${zx0}" y="${y1}" width="${X1-zx0}" height="${h}" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".55" stroke-dasharray="4 3"/>`;const lab=String(z.l||'').replace(/\s*\(.*?\)\s*/g,' ').trim();if(lab)labs.push({y:(y1+y2)/2,c,t:lab,pr:LABPR(z.l||'',0)})})}
 // trade plan drawn like a position tool: green = profit side up to target 3, red = risk side down to the stop
 if(TRD){const bx0=ci>=0?X(ci):Math.max(px0,X(n-1)-stp*4),bw2=X1-bx0,ye=Y(TRD.entry),ys=Y(TRD.sl),yt=Y(TRD.tp[2]),buy=TRD.dir==='buy',tps=TRD.tps||[80,150,300];
  g+=`<rect x="${bx0}" y="${Math.min(ye,yt)}" width="${bw2}" height="${Math.abs(yt-ye)}" fill="#7FD19B" fill-opacity=".10"/><rect x="${bx0}" y="${Math.min(ye,ys)}" width="${bw2}" height="${Math.abs(ys-ye)}" fill="#E88770" fill-opacity=".13"/>`;
  TRD.tp.forEach((v,k)=>{const y=Y(v);g+=`<line x1="${bx0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#7FD19B" stroke-width="${k===2?1.2:.9}" ${k===2?'':'stroke-dasharray="4 3"'}/><text x="${X1-5}" y="${y+(buy?11:-4)}" fill="#7FD19B" font-size="9.5" font-weight="700" text-anchor="end" font-family="K,sans-serif">TP${k+1} +${tps[k]}</text>`;tags.push({y,c:'#7FD19B',t:fw(v)})});
  g+=`<line x1="${bx0}" x2="${X1}" y1="${ys}" y2="${ys}" stroke="#E88770" stroke-width="1.2"/><text x="${X1-5}" y="${ys+(buy?11:-4)}" fill="#E88770" font-size="9.5" font-weight="700" text-anchor="end">SL</text>`;tags.push({y:ys,c:'#E88770',t:fw(TRD.sl)});
  g+=`<line x1="${bx0}" x2="${X1}" y1="${ye}" y2="${ye}" stroke="#F4ECDB" stroke-width="1.4"/><text x="${bx0+5}" y="${ye+(buy?11:-4)}" fill="#F4ECDB" font-size="9.5" font-weight="700">ENTRY</text>`;tags.push({y:ye,c:'#F4ECDB',t:fw(TRD.entry)});}
 // candles
 if(K){const bw=Math.max(2,stp*.66);K.forEach((k,i)=>{const x=X(i),up=k.c>=k.o,c=up?'#D8AE5E':'#5F584C',y1=Y(Math.max(k.o,k.c)),y2=Y(Math.min(k.o,k.c));
  g+=`<line x1="${x}" x2="${x}" y1="${Y(k.h)}" y2="${Y(k.l)}" stroke="${c}" stroke-width="1"/><rect x="${x-bw/2}" y="${y1}" width="${bw}" height="${Math.max(1,y2-y1)}" fill="${c}"/>`})}
 // when the analysis was posted
 if(ci>=0){const x=X(ci);g+=`<line x1="${x}" x2="${x}" y1="${T}" y2="${B}" stroke="#A19E96" stroke-dasharray="2 3" stroke-opacity=".7"/>`}
 // finished: mark the extreme price reached after the analysis
 if(done&&K&&ci>=0){const after=K.slice(ci+1);if(after.length){const ex=a.bias==='down'?after.reduce((m,k,i)=>k.l<m.v?{v:k.l,i}:m,{v:Infinity,i:0}):after.reduce((m,k,i)=>k.h>m.v?{v:k.h,i}:m,{v:-Infinity,i:0});
  const x=X(ci+1+ex.i),y=Y(ex.v),cc=a.outcome==='miss'?'#E88770':'#7FD19B';g+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${cc}"/><circle cx="${x}" cy="${y}" r="7" fill="${cc}" fill-opacity=".18"/>`;tags.push({y,c:cc,t:f(ex.v)})}}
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
 return `<div class="tvw"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="چارت"><rect width="${W}" height="${H}" fill="#100D0A"/>${g}
 <line x1="${X1}" x2="${X1}" y1="0" y2="${H}" stroke="#221C14"/><line x1="0" x2="${W}" y1="${B}" y2="${B}" stroke="#221C14"/>
 <text x="6" y="14" fill="#E8E4DA" font-size="9.5" font-weight="500">${head}</text></svg><button type="button" class="tvfs" aria-label="شاشەی تەواو">${ic('expand',15,2)}</button></div>`}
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
 L.forEach(x=>{const y=Y(+x.p),isT=tg!=null&&pp.slice(1).some(v=>Math.abs(+x.p-v)<1e-9)&&(a.bias==='down'?+x.p<+pp[0]:+x.p>+pp[0]),c=isT?'#F5C66A':x.t==='r'||x.inv?'#F0506E':'#2DD4A0';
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
  g+=`<path d="${d}" fill="none" stroke="#F5C66A" stroke-width="8" stroke-opacity=".22" stroke-linecap="round" filter="url(#axb)"/><path class="axp" d="${d}" fill="none" stroke="url(#axg)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 5"/>
  ${pts.slice(1,-1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#0B0F22" stroke="#2DD4A0" stroke-width="2"/>`).join('')}
  <circle class="axpu" cx="${ex}" cy="${ey}" r="14" fill="#F5C66A"/><circle cx="${ex}" cy="${ey}" r="6" fill="#F5C66A"/>`}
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
 <linearGradient id="axg" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#2DD4A0"/><stop offset="1" stop-color="#F5C66A"/></linearGradient>
 <linearGradient id="axf" x1="0" x2="1"><stop offset="0" stop-color="#F5C66A" stop-opacity=".09"/><stop offset="1" stop-color="#F5C66A" stop-opacity=".02"/></linearGradient>
 <filter id="axb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>${g}</svg></div>`}
function mountAna(){document.querySelectorAll('.axc').forEach(async el=>{const a=el.dataset.aid?[D.latestFull,...D.analyses,...D.markets,...(D.archive||[])].find(x=>x&&x.id===el.dataset.aid):{sym:el.dataset.sym,tf:el.dataset.tf,levels:[],created_at:el.dataset.at};if(!a||!KSYM[a.sym])return;const lk=el.querySelector('.axlock');
 try{const tf=KTF(a.tf);await getK(a.sym,tf);if(el.isConnected){el.innerHTML=tvChart(el.dataset.aid?a:{...a,created_at:a.created_at||new Date().toISOString(),price:null},KFULL[a.sym+tf]);if(lk)el.appendChild(lk)}}catch(e){}})}
async function shareStory(a){const btn=document.querySelector(`[data-share="${a.id}"]`);if(btn){btn.disabled=true;btn.dataset.t=btn.innerHTML;btn.textContent='دروست دەکرێ...'}
 try{await document.fonts.ready;const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141A3E');g.addColorStop(.55,'#070A1C');g.addColorStop(1,'#050816');x.fillStyle=g;x.fillRect(0,0,W,H);
  const rg=x.createRadialGradient(W*.85,250,0,W*.85,250,700);rg.addColorStop(0,'rgba(245,198,106,.22)');rg.addColorStop(1,'rgba(245,198,106,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
  const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  const logo=await img('logo-g.png');x.drawImage(logo,W/2-65,250,130,144);
  x.textAlign='center';x.fillStyle='#F5D58A';x.font='800 54px K,sans-serif';x.fillText('B Y R E X',W/2,455);
  x.direction='rtl';x.fillStyle='#fff';x.font='700 76px K,sans-serif';x.fillText(`${NAME[a.sym]||a.sym} · ${(BIAS[a.bias]||BIAS.range)[0]}`,W/2,565);
  x.fillStyle='#A9B1D3';x.font='500 40px K,sans-serif';x.fillText(`شیکاری ${a.tf==='4D'?'4 ڕۆژی':a.tf||''} · ${fDate(a.created_at)}`,W/2,630);
  let K=null;try{K=await getK(a.sym,a.tf||'1D')}catch(e){}
  const svg=candleSvg({sym:a.sym,tf:a.tf,levels:[]},K).replace(/^[\s\S]*?(<svg)/,'$1').replace(/<\/svg>[\s\S]*$/,'</svg>').replace(' width="100%"','').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" ').replace(/<text(?![^>]*font-family="K,sans-serif")[^>]*>[^<]*<\/text>/g,'');
  const ch=await img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
  x.fillStyle='rgba(6,9,22,.7)';x.beginPath();x.roundRect(60,680,W-120,690,40);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();x.drawImage(ch,(W-660)/2,690,660,660);
  x.fillStyle='rgba(216,174,94,.14)';x.beginPath();x.roundRect(150,1400,W-300,150,40);x.fill();x.strokeStyle='rgba(216,174,94,.6)';x.stroke();
  x.fillStyle='#fff';x.font='700 44px K,sans-serif';x.fillText('ئاستەکان و ئامانج لە ئەپەکەدان',W/2,1462);x.fillStyle='#F3D898';x.font='600 36px K,sans-serif';x.direction='ltr';x.fillText(location.host||'byrex-app.netlify.app',W/2,1515);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));const f=new File([blob],'BYREX-story.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){}}
  else{const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='BYREX-story.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)}
 }catch(e){console.error('story',e);alert0('ببورە، ستۆرییەکە دروست نەبوو. دووبارە هەوڵ بدەرەوە')}
 if(btn){btn.disabled=false;btn.innerHTML=btn.dataset.t}}
// result story (1080x1920) for Instagram / TikTok: drawn on a canvas, then shared or downloaded
async function resultStory(a){const btn=document.querySelector(`[data-rshare="${a.id}"]`);if(btn){btn.disabled=true;btn.dataset.t=btn.innerHTML;btn.textContent=trS('دروست دەکرێ...')}
 try{await document.fonts.ready;const T=t=>trS(t),W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),RTL=LANG!=='en';
  const hit=a.outcome==='hit',C=hit?'#7FD19B':'#2E9FD1',L=a.levels||[],F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)});
  const buy=L.find(v=>!v.inv&&/کڕین|فرۆشتن/.test(v.lk||v.l||'')),pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a._on||''));
  const od=(m=>m?`${+m[1]}/${+m[2]}`:'')(/^\s*(\d{1,2})\/(\d{1,2})\s*:/.exec(a._on||'')),cd=(o=>`${+o.day}/${+o.month}`)(iq(a.created_at));
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0E1512');g.addColorStop(.5,'#08090B');g.addColorStop(1,'#050607');x.fillStyle=g;x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,col)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,W,H)};
  glow(W/2,560,720,hit?'rgba(78,203,138,.30)':'rgba(46,159,209,.30)');glow(W*.9,120,520,'rgba(245,198,106,.16)');
  x.strokeStyle='rgba(255,255,255,.035)';x.lineWidth=2;for(let k=0;k<14;k++){x.beginPath();x.arc(W/2,560,140+k*58,0,Math.PI*2);x.stroke()}
  const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  x.textAlign='center';const logo=await img('logo-g.png');x.drawImage(logo,W/2-52,150,104,115);
  x.fillStyle='#F5D58A';x.font='800 46px K,sans-serif';x.fillText('B Y R E X',W/2,325);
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
  if(buy){x.fillStyle='rgba(245,198,106,.08)';x.beginPath();x.roundRect(W/2-450,y0+200,900,120,32);x.fill();x.direction=RTL?'rtl':'ltr';x.fillStyle='#C9B98F';x.font='400 34px K,sans-serif';x.textAlign=RTL?'right':'left';x.fillText(T(a.bias==='down'?'ناوچەی فرۆشتن':'ناوچەی کڕین'),RTL?W/2+410:W/2-410,y0+272);x.direction='ltr';x.textAlign=RTL?'left':'right';x.fillStyle='#F5C66A';x.font='400 52px K,sans-serif';x.fillText(F(buy.p),RTL?W/2-410:W/2+410,y0+276);x.textAlign='center'}
  try{const rx_=await img('img/rg-win.webp'),h=400,w=rx_.width*h/rx_.height;x.drawImage(rx_,RTL?60:W-60-w,H-h-70,w,h)}catch(e){}
  x.direction=RTL?'rtl':'ltr';x.textAlign=RTL?'right':'left';x.fillStyle='#fff';x.font='400 46px K,sans-serif';const tx=RTL?W-80:80;
  x.fillText(T('هەموو ئەنجامەکان بە ئاشکرا'),tx,H-300);x.fillStyle='#A9B0AC';x.font='400 34px K,sans-serif';x.fillText(T('شیکاری و پێشبینی زێڕ لە ئەپی بایڕێکس'),tx,H-240);
  x.direction='ltr';x.fillStyle='#F5C66A';x.font='600 34px M,sans-serif';x.fillText(location.host||'byrex',RTL?W-80:80,H-180);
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
 ${lock?`<a class="unlock shine" href="#pro">${ic('lock',18,2)}شیکارییەکە بخوێنەوە</a>`:`<p class="${full?'':'clamp'}">${esc(a.body)}</p>`}
 ${!lock&&o?`<div style="margin-top:10px"><span class="badge ${o[1]}">${o[0]}</span></div>`:''}${lock?'':rxExBtn(a)}</div>`;
 const L=a.levels||[],pp=(a.path||[]).map(Number),P=+a.price||null,F=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:DG(a.sym)}),
  tg=pp.length>1?pp[pp.length-1]:null,stp=L.find(x=>x.inv),buy=L.find(x=>!x.inv&&/کڕین|فرۆشتن/.test(x.lk||x.l||'')),tg2=L.filter(x=>/ئامانج/.test(x.lk||x.l||'')&&tg!=null&&(a.bias==='down'?+x.p<tg:+x.p>tg)).sort((x,y)=>Math.abs(x.p-tg)-Math.abs(y.p-tg))[0];
 const tfK={'4D':'4 ڕۆژی','1D':'ڕۆژانە','D':'ڕۆژانە','1W':'هەفتانە','W':'هەفتانە','4H':'4 کاتژمێری','1H':'1 کاتژمێری'};
 const hd=`<div class="gx-ah"><h2>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</h2><small>${a.tf?esc(tfK[a.tf]||a.tf)+' · ':''}${esc(fDate(a.created_at))}</small>${confChip(a)}</div>`,tgc=`<div class="gx-ct"><span class="gx-tag">چارت <span class="ltr">${esc(a.sym)}${a.tf?' · '+esc(a.tf):''}</span></span></div>`;
 if(lock)return `<div class="gx-a">${hd}${KSYM[a.sym]?`<div class="gx-ac">${tgc}<div class="axc axlk tv" data-sym="${esc(a.sym)}" data-tf="${esc(a.tf||'1D')}" data-at="${esc(a.created_at||'')}">${tvChart({sym:a.sym,tf:a.tf,levels:[],created_at:a.created_at,price:null},null)}<a class="axlock" href="#pro"><span>${ic('lock',22,2)}</span></a></div>${(()=>{const h=a.has||{tg:1,buy:1,stp:1},t=h.tr?['ئینتری','ستۆپ','ئامانجی 1، 2 و 3']:[h.tg&&'ئامانج',h.buy&&(a.bias==='down'?'ناوچەی فرۆشتن':'ناوچەی کڕین'),h.stp&&'هەڵوەشانەوە',!h.tg&&!h.buy&&!h.stp&&h.lv&&'ئاستە گرنگەکان'].filter(Boolean);return t.length?`<div class="gx-tri blur">${t.slice(0,3).map(x=>`<div><small>${x}</small><b class="ltr">0,000</b></div>`).join('')}</div>`:''})()}</div><p class="gx-tx">${a.has&&!a.has.tg?'ئاستەکان و ڕوونکردنەوەکە بۆ ئەندامانی پڕۆیە':'ئاستەکان و ئامانج بۆ ئەندامانی پڕۆیە'}</p>`:''}<div class="gx-bt"><a class="m" href="#pro">${ic('lock',16,2)}پڕۆ بکەرەوە</a></div></div>`;
 let bar='';if(!a.trade&&stp&&tg!=null){const lo=Math.min(+stp.p,tg),hi=Math.max(+stp.p,tg),pos=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),dn=+stp.p>tg;
  bar=`<div class="axr" dir="ltr"><div class="axbar${dn?' rev':''}"></div>${buy?`<div class="axm" style="left:${pos(+buy.p)}%"><span>${a.bias==='down'?'فرۆشتن':'کڕین'}</span><i></i></div>`:''}${P?`<div class="axn" style="left:${pos(P)}%"><em></em><span>${F(P)}</span></div>`:''}</div>
  <div class="axe" dir="ltr"><span style="color:${dn?'#F5C66A':'var(--dn)'}">${dn?F(tg)+' ئامانج':F(stp.p)+' ستۆپ'}</span><span style="color:${dn?'var(--dn)':'#F5C66A'}">${dn?F(stp.p)+' ستۆپ':F(tg)+' ئامانج'}</span></div>`}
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
 return `<div class="nw-r${past?' old':''} n${im}"><span class="nw-t"><b class="ltr">${esc(fTime(n.at))}</b><small class="ltr">${esc(cur)}</small></span>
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
function sessNow(){const d=new Date(),ny=zp(d,'America/New_York');if(ny.w==='Sat'||(ny.w==='Fri'&&ny.h>=17)||(ny.w==='Sun'&&ny.h<17))return [];
 const o=(tz,a,b)=>{const h=zp(d,tz).h;return h>=a&&h<b},s=[];
 if(o('Australia/Sydney',7,16))s.push('سیدنی');if(o('Asia/Tokyo',9,18))s.push('تۆکیۆ');if(o('Europe/London',8,17))s.push('لەندەن');if(ny.h>=8&&ny.h<17)s.push('نیویۆرک');return s}
function sessSeg(){const s=sessNow();return ['سیدنی','تۆکیۆ','لەندەن','نیویۆرک'].map(n=>`<span class="${s.includes(n)?'on':''}"><i></i><em>${n}</em></span>`).join('')}
function sessTxt(){const s=sessNow();return s.length?'سێشنی '+s.join(' و '):''}
// smooth line through the points
function nPath(v,W,H,pd){const mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1,p=v.map((x,i)=>[i/(v.length-1)*W,pd+(mx-x)/r*(H-pd*2)]);let d='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);
 for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],e=p[i+1],f=p[i+2]||e;d+=` C${(b[0]+(e[0]-a[0])/6).toFixed(1)} ${(b[1]+(e[1]-a[1])/6).toFixed(1)} ${(e[0]-(f[0]-b[0])/6).toFixed(1)} ${(e[1]-(f[1]-b[1])/6).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`}
 return [d,p[p.length-1]]}
function nSm(v,n){if(v.length<=n)return v;const o=[],k=v.length/n;for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let t=0;for(let j=a;j<b;j++)t+=v[j];o.push(t/(b-a))}o[o.length-1]=v[v.length-1];return o}
function nSpark(v,c,W=72,H=30){if(!v||v.length<3)return '';const [d,l]=nPath(nSm(v,11),W-5,H,5);return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${l[0].toFixed(1)}" cy="${l[1].toFixed(1)}" r="2.4" fill="${c}"/></svg>`}
function nHero(v){if(!v||v.length<3)return '';const W=342,H=104,[d,l]=nPath(nSm(v,30),W-10,H,12);
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="${H}" aria-hidden="true"><defs><linearGradient id="nhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8AE5E" stop-opacity=".22"/><stop offset="1" stop-color="#D8AE5E" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W-10} ${H} L0 ${H}Z" fill="url(#nhg)"/><path class="nb-ln" d="${d}" fill="none" stroke="#D8AE5E" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i class="nb-d" style="top:${(l[1]/H*100).toFixed(1)}%"></i>`}
function nRows(){const N=v=>Number(v).toLocaleString('en-US'),z=QD&&QD.iqd,o=[];
 const row=(at,img,nm,sub,sp,up,pr,ch)=>`<a class="nq" href="#chart"${at}>${({dollar:'IQD',silverbar:'XAGUSD',btc3d:'BTCUSD',goldbar:'GOLDIQ'})[img]?`<span class="nq-i cpi">${symIc(({dollar:'IQD',silverbar:'XAGUSD',btc3d:'BTCUSD',goldbar:'GOLDIQ'})[img])}</span>`:`<span class="nq-i lxc"></span>`}<span class="nq-n"><b>${nm}</b><small>${sub}</small></span><span class="nq-g">${nSpark(sp,up?'#7FD19B':'#E88770')}</span><span class="nq-p"><b class="ltr">${pr}</b>${ch?`<small class="ltr ${up?'u':'d'}">${ch}</small>`:''}</span></a>`;
 const q=(s,img,nm,sub,dg)=>{const x=qx(s);if(!x||x.p==null)return;const up=(x.chg||0)>=0;o.push(row(` data-qs="${s}"`,img,nm,`<span class="ltr">${sub}</span>`,x.spark,up,'$'+Number(x.p).toLocaleString('en-US',{minimumFractionDigits:dg,maximumFractionDigits:dg}),x.chg==null?'':(up?'+':'-')+Math.abs(x.chg).toFixed(2)+'%'))};
 {const G=QD&&QD.gold_iq;if(G&&G.k21){const d=qDelta(G.hist||[]);o.push(row(' data-goseg="local"','goldbar','زێڕی ناوخۆ','مسقاڵی 21 بە دینار',G.hist||[],d>=0,N(G.k21),d?(d>0?'+':'-')+N(Math.abs(d)):''))}}
 if(z&&z.p){const d=qDelta(z.hist);o.push(row(' data-goseg="local"','dollar','دۆلار','100 دۆلار بە دینار',z.hist,d>=0,N(z.p),d?(d>0?'+':'-')+N(Math.abs(d)):''))}
 q('XAGUSD','silverbar','زیو','XAG/USD',2);q('BTCUSD','btc3d','بیتکۆین','BTC/USD',0);
 return o.join('')}
const HXS=[['XAUUSD','au','زێڕ','XAU/USD'],['XAGUSD','silver','زیو','XAG/USD'],['IQD','usd','100 دۆلار بە دینار','USD/IQD'],['BTCUSD','btc','بیتکۆین','BTC/USD'],['NAS100','nas','ناسداک','NAS100']];
let HXI=0,HXT=0,HXP=0;
function hxGo(i){const h=$('hrx');if(!h)return;const S=h.querySelectorAll('.hr-s'),n=S.length;HXI=(i+n)%n;S.forEach((x,k)=>{x.classList.toggle('on',k===HXI);x.setAttribute('aria-hidden',k===HXI?'false':'true');x.tabIndex=k===HXI?0:-1});h.querySelectorAll('.hr-dots i').forEach((x,k)=>{x.classList.remove('on');if(k===HXI){void x.offsetWidth;x.classList.add('on')}});const sw=h.querySelector('.hr-sw');if(sw){sw.classList.remove('go');void sw.offsetWidth;sw.classList.add('go')}document.querySelectorAll('[data-hxt]').forEach((t,q)=>t.classList.toggle('on',q===HXI));const k=HXS[HXI][0];h.dataset.k=k;if(!h.classList.contains('pz'))hxSched(6000);
 const bar=$('hrbar');if(bar)bar.innerHTML=k==='BTCUSD'?`<span>${ic('clock',14,2)}${T3('بیتکۆین هەموو ڕۆژێک و هەموو کاتێک کراوەیە','بيتكوين مفتوح كل يوم وفي كل وقت','Bitcoin trades every day, around the clock')}</span>`:k==='IQD'?`<span>${ic('clock',14,2)}${(()=>{const z=QD&&QD.iqd;return z&&z.t?T3('نوێکراوە ','آخر تحديث ','Updated ')+fTime(z.t):T3('نرخی بازاڕی کوردستان','سعر سوق كردستان','Kurdistan market price')})()}</span>`:''}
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
  const dd=sl.querySelector('.hrd');if(dd)dd.textContent=dl;
  const gg=sl.querySelector('.hrg'),sp=k==='IQD'?(QD&&QD.iqd&&QD.iqd.hist):(qx(k)||{}).spark;if(gg&&sp&&sp.length>2){const h2=nHero(sp);if(gg._k!==h2){gg._k=h2;gg.innerHTML=h2}}});
 h.querySelectorAll('.hr-s[data-hs="XAGUSD"] .hrl,.hr-s[data-hs="NAS100"] .hrl').forEach(e=>{const l=light();const t=`<i class="${l[0]}"></i>${l[1]}`;if(e.innerHTML!==t)e.innerHTML=t})}
function vHome(){const l=light(),st=trackStats(),nb=nextBig(),la=D.latestFull||D.done||null,G=QD&&QD.gold_iq,N=v=>Number(v).toLocaleString('en-US'),ss=sessTxt();
 const sv=p=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`,cap='<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.5 1.4 3.4 2.1 5.5 2.1s4-.7 5.5-2.1v-4.4"/><path d="M21.5 9.5v4.8"/>';
 const chev='<svg class="nchev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
 const row=(href,at,ico,t,s,r)=>`<a class="nl" href="${href}"${at||''}><span class="nl-i${/i3d-im/.test(ico)?' i3d':''}">${ico}</span><span class="nl-b"><b>${t}</b><small>${s}</small></span><span class="nl-r">${r||''}${chev}</span></a>`;
 let ana='';if(la){const b=BIAS[la.bias]||BIAS.range,o=la.outcome,pm=la.pips!=null?+la.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(la._on||''));
  ana=row('#analysis',` data-ac="${CATOF(la.sym)}"`,I3D('gx-nas',1),`دوایین شیکاری`,`${NAME[la.sym]||esc(la.sym)}${la.tf?` <span class="ltr">${esc(la.tf)}</span>`:''} · ${b[0]}`,o?(o==='hit'&&pm?`<b class="ltr u">+${N0(pm)}</b><span>پیپ</span>`:`<span>${OUT[o][0]}</span>`):`<span>کراوەیە</span>`)}
 const TS=(()=>{const A=DONE(),Nn=D.news.filter(x=>x.result&&x.pred),all=A.map(x=>x.outcome).concat(Nn.map(x=>x.result));return {h:all.filter(x=>x==='hit').length,n:all.length,pips:A.reduce((t,x)=>t+SPIPS(x),0),open:allAna().filter(x=>!x.outcome).length,na:A.length,ah:A.filter(x=>x.outcome==='hit').length,nn:Nn.length,nh:Nn.filter(x=>x.result==='hit').length,best:Math.max(0,...A.filter(x=>x.outcome!=='miss').map(x=>Math.abs(PIPS(x)||0)))}})();
 return `<div class="nh gxh"><span class="gx-lg"><img src="logo-g.png" alt=""><b>BYREX</b></span>${LANGS_ON?`<button type="button" class="ib lgb" data-lgm aria-label="زمان" data-nt>${({ku:'KU',ar:'ع',en:'EN'})[LANG]}</button>`:''}<button type="button" class="ib nthm" data-thm aria-label="ڕووناک و تاریک"><svg class="t-mn" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="t-sn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>${ADMIN?`<a class="ib" href="#admin" aria-label="بەڕێوەبردن">${ic('gear',19,1.7)}</a>`:''}<a class="ib bell" href="#inbox" aria-label="ئاگادارییەکان">${ic('bell',20,1.7)}<i id="bdot" hidden></i></a><button type="button" class="ib" data-menu aria-label="مێنیو">${ic('menu',20,1.9)}</button></div>${renewBar()}
  <div class="gx-hero hrx" id="hrx" data-k="XAUUSD"><div class="hr-tr">
  <a class="hr-s on" href="#chart" data-hs="XAUUSD"><span class="hz-h">${symIc('XAUUSD')}<span class="hz-n"><b>زێڕ</b><small class="ltr">XAU/USD</small></span></span>
  <b class="gx-px ltr" id="hgv">—</b>
  <div class="gx-cg"><span class="chg" id="hgc" style="visibility:hidden"></span><span id="hgt" hidden></span><span class="ltr" id="hgtd"></span></div>
  <div class="gx-lt" id="light"><i class="${l[0]}"></i>${l[1]}</div><div class="hz-ch" id="hgl"></div></a>
  ${HXS.slice(1).map(x=>`<a class="hr-s" href="#chart" data-hs="${x[0]}" aria-hidden="true" tabindex="-1"><span class="hz-h">${symIc(x[0]==="IQD"?"IQD":x[0])}<span class="hz-n"><b>${x[2]}</b><small class="ltr">${x[3]}</small></span></span>
  <b class="gx-px ltr hrv">—</b><div class="gx-cg"><span class="chg hrc" style="visibility:hidden"></span><span class="ltr hrd"></span></div>
  <div class="gx-lt hrl">${x[0]==='BTCUSD'?'<i class="g"></i>بازاڕ کراوەیە':x[0]==='IQD'?'<i class="g"></i>نرخی بازاڕی کوردستان':`<i class="${l[0]}"></i>${l[1]}`}</div><div class="hz-ch hrg"></div></a>`).join('')}
  </div><i class="hr-sw" aria-hidden="true"></i><div class="hr-dots" aria-hidden="true">${HXS.map((x,i)=>`<i${i?'':' class="on"'}></i>`).join('')}</div><span id="lsess" hidden>${ss}</span>
  <div class="nss gx-ss" id="lsegs">${sessSeg()}</div><div class="hr-bar" id="hrbar"></div></div>
  <div class="hz-tl" role="group">${HXS.map((x,i)=>`<button type="button" data-hxt="${i}" style="--tc:${({XAUUSD:'#E4C27A',XAGUSD:'#C9D1DB',IQD:'#34D399',BTCUSD:'#F7931A',NAS100:'#5AA9FF'})[x[0]]}"${i===HXI?' class="on"':''}>${symIc(x[0])}<span>${({XAUUSD:'زێڕ',XAGUSD:'زیو',IQD:'دۆلار',BTCUSD:'بیتکۆین',NAS100:'ناسداک'})[x[0]]}</span></button>`).join('')}</div>
  ${hmNow(nb)}
  <a class="hm-gc" href="#results">${gauge(TS.na?TS.ah/TS.na:0,`<b class="ltr">${TS.na?TS.ah+'/'+TS.na:'—'}</b><small>گەیشتە ئامانج</small>`,'h')}<div class="hm-gi"><b>ئەنجامەکانمان</b><small>هەموو شیکارییە تەواوبووەکان، بە ئاشکرا</small><div class="hm-gs"><span><b class="ltr">${TS.pips?(TS.pips>0?'+':'−')+N(Math.abs(TS.pips)):'—'}</b><small>کۆی پیپ</small></span><span><b class="ltr">${TS.nn?TS.nh+'/'+TS.nn:'—'}</b><small>پێشبینیی هەواڵ</small></span></div></div></a>
  <a class="hm-chat" href="#room"><span class="hm-ri">${ic('chat',18,2)}</span><b>چاتی گشتی</b><span class="nlive"><i></i>زیندوو</span>${chev}</a>
  <div class="ntl"><b>نرخەکان</b><a href="#chart">هەمووی${chev}</a></div><div class="ng" id="hsp">${nRows()}</div>`}
// the one card that matters right now: an open analysis, a fresh notice from us, or the next big news
// a round gauge like a thermostat dial: dark track, amber arc with a dot at its end
function gauge(v,inner,id){v=Math.max(0,Math.min(1,v||0));const r=80,C=2*Math.PI*r,A=.78,L=C*A*v,st=135,a=(st+360*A*v)*Math.PI/180,x=100+r*Math.cos(a),y=100+r*Math.sin(a);
 return `<div class="gg"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="gg${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#B88A3A"/><stop offset="1" stop-color="#F3D58E"/></linearGradient></defs><circle cx="100" cy="100" r="${r}" fill="none" stroke="rgba(var(--inkc),.08)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C*A).toFixed(1)} ${C}" transform="rotate(${st} 100 100)"/>${v>0?`<circle class="gg-a" cx="100" cy="100" r="${r}" fill="none" stroke="url(#gg${id})" stroke-width="12" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)} ${C}" transform="rotate(${st} 100 100)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#F3D58E" stroke="#0E0E10" stroke-width="3"/>`:''}<circle cx="100" cy="100" r="56" fill="rgba(var(--inkc),.035)" stroke="rgba(var(--inkc),.06)"/></svg><div class="gg-c">${inner}</div></div>`}
function hmNow(nb){const op=allAna().filter(a=>!a.outcome).sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at)),a=op.find(x=>CATOF(x.sym)==='mt')||op[0];
 const an=D.notes.filter(n=>/^byrex-/.test(n.id||'')&&Date.now()-Date.parse(n.at)<3*864e5)[0];
 if(a){const b=BIAS[a.bias]||BIAS.range;return `<a class="hm-now" href="#analysis" data-ac="${CATOF(a.sym)}"><span class="hm-k"><i></i>شیکاریی چالاک</span><div class="hm-m">${coinH(a.sym)}<div><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></div></div><span class="hm-go">بینینی شیکارییەکە${NCHEV}</span></a>`}
 if(an)return `<a class="hm-now an" href="#analysis" data-aseg="now"><span class="hm-k">${ic('bell',13,2.4)}ئاگاداری</span><b class="hm-t">${esc(nTxt(an,'title'))}</b><p class="hm-p">${esc(nTxt(an,'text'))}</p><span class="hm-go">زیاتر بخوێنەرەوە${NCHEV}</span></a>`;
 if(nb)return `<a class="hm-now nw" href="#news"><span class="hm-k">${ic('news',13,2.2)}${(nb.imp||0)>=3?'هەواڵی گەورەی داهاتوو':'هەواڵی داهاتوو'}</span><b class="hm-t">${nmK(nb.name)}</b><small class="ltr hm-tm">${esc(fTime(nb.at))}</small><div class="gx-cd" id="hnc" data-at="${esc(nb.at)}">${cdHTML(nb.at)}</div></a>`;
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
function sparkSVG(v,up){if(!v||v.length<3)return '';const W=320,H=70,mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1,pt=v.map((x,i)=>[i/(v.length-1)*W,4+(mx-x)/r*(H-8)]),d=pt.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' '),c=up?'#7FD19B':'#E88770',lp=pt[pt.length-1];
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
function azNote(n){const ls=n.kind==='tip',an=/^byrex-/.test(n.id||'');return `<button type="button" class="az-n${an?' an':''}" data-azn><span class="az-ni ${an?'an':ls?'ls':'mk'}">${ic(an?'bell':ls?'info':'chart',17,2.1)}</span><span class="az-nb"><span class="az-nh"><b>${esc(nTxt(n,'title'))}</b><small class="ltr">${(o=>`${+o.day}/${+o.month}`)(iq(n.at))}</small></span><span class="az-nt">${esc(nTxt(n,'text'))}</span><span class="az-nm">زیاتر بخوێنەرەوە</span></span></button>`}
function vAnalysis(){const all=allAna(),D0=DONE(),open=all.filter(a=>!a.outcome).sort((x,y)=>Date.parse(y.created_at)-Date.parse(x.created_at));
 const oc=c=>open.filter(a=>CATOF(a.sym)===c).length,dc=c=>D0.filter(a=>CATOF(a.sym)===c).length;
 const hits=D0.filter(a=>a.outcome==='hit').length,pips=D0.reduce((t,a)=>t+SPIPS(a),0);
 const ann=D.notes.filter(n=>/^byrex-/.test(n.id||'')&&Date.now()-Date.parse(n.at)<10*864e5);
 const mk=D.notes.filter(n=>!/^byrex-/.test(n.id||'')),nm=mk.filter(n=>n.kind!=='tip'),nl=mk.filter(n=>n.kind==='tip');
 const sum=`<a class="az-s" href="#results"><div class="az-sh"><b>ئەنجامەکانمان</b><span>هەمووی ${NCHEV}</span></div><div class="az-sg"><div><b class="ltr">${D0.length}</b><small>شیکاری تەواوبوو</small></div><div><b class="ltr">${hits}</b><small>گەیشتە ئامانج</small></div><div><b class="ltr gx-gt">${pips?(pips>0?'+':'−')+Math.abs(pips).toLocaleString('en-US'):'—'}</b><small>کۆی پیپ</small></div></div></a>`;
 const seg=`<div class="az-seg" role="tablist">${[['now',T3('ئێستا','الآن','Now'),open.length],['done','تەواوبووەکان',D0.length],['notes','تێبینییەکان',mk.length]].map(x=>`<button type="button" role="tab" data-aseg="${x[0]}" aria-selected="${ASEG===x[0]}">${x[1]}${x[2]?`<i class="ltr">${x[2]}</i>`:''}</button>`).join('')}</div>`;
 const cats=f=>`<div class="nseg az-cat" role="group" aria-label="بازاڕ">${CATS.map(c=>{const n=f(c[0]);return `<button type="button" data-ac="${c[0]}" aria-pressed="${AC===c[0]}">${c[1]}${n?`<i class="ltr">${n}</i>`:''}</button>`}).join('')}</div>`;
 let body='';
 if(ASEG==='done'){const L=D0.filter(a=>CATOF(a.sym)===AC);
  body=cats(dc)+(L.length?`<p class="az-h">هەر شیکارییەک بکەرەوە بۆ بینینی چارتەکەی و ئەوەی ڕوویدا.</p>${azDone(L)}`:`<div class="az-e">${ic('chart',22,2)}<b>هێشتا هیچ شیکارییەکی ئەم بەشە تەواو نەبووە</b></div>`)}
 else if(ASEG==='notes'){const L=NF==='mk'?nm:NF==='ls'?nl:mk;
  body=`<div class="nseg az-cat">${[['all','هەمووی',mk.length],['mk','بازاڕ',nm.length],['ls','وانەکان',nl.length]].map(x=>`<button type="button" data-nf="${x[0]}" aria-pressed="${NF===x[0]}">${x[1]}<i class="ltr">${x[2]}</i></button>`).join('')}</div>`+(L.length?`<div class="az-nl">${L.slice(0,30).map(azNote).join('')}</div>`:`<div class="az-e">${ic('info',22,2)}<b>هێشتا تێبینی نییە</b></div>`)}
 else{const L=open.filter(a=>CATOF(a.sym)===AC),last=D0.find(a=>CATOF(a.sym)===AC);
  body=(ann.length?`<div class="az-nl">${ann.map(azNote).join('')}</div>`:'')+cats(oc)+(L.length?anaCard(L[0],!!L[0].locked)+(L.length>1?`<div class="ntl"><b>شیکارییە چالاکەکانی تر</b></div><div class="ng">${L.slice(1).map(openRow).join('')}</div>`:'')
   :`<div class="az-e"><span class="lt-big">${ic('ana',28,1.7)}</span><b>ئێستا هیچ شیکارییەکی چالاک نییە</b><small>بازاڕ دەخوێنینەوە و کە دەرفەتێکی ڕوون هات، لێرە دایدەنێین و ئاگادارت دەکەینەوە</small></div>`)
   +(!L.length&&open.length?`<div class="ntl"><b>شیکاریی چالاک لە بازاڕەکانی تر</b></div><div class="ng">${open.slice(0,4).map(openRow).join('')}</div>`:'')+(last?`<div class="ntl"><b>دوایین ئەنجام</b><a href="#analysis" data-aseg="done">هەمووی${NCHEV}</a></div><div class="ng">${doneRow(last)}</div>`:'')}
 return `${nTop('شیکاری')}${sum}${seg}<div class="az-b">${body}</div>`}
const NCHEV='<svg class="nchev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
function openRow(a){const b=BIAS[a.bias]||BIAS.range;return `<a class="nq" href="#oa" data-pid="${esc(a.id)}"><span class="nq-i">${coinH(a.sym)}</span><span class="nq-n"><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr dim">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></span><span class="nq-p"><b class="o-open">چالاکە</b></span>${NCHEV}</a>`}
function doneRow(a){const o=a.outcome,b=BIAS[a.bias]||BIAS.range,pm=a.pips!=null?+a.pips:(m=>m?+m[1].replace(/,/g,''):null)(/([\d,]+)\s*پیپ/.exec(a.outcome_note||''));
 return `<a class="nq az-r" href="#pa" data-pid="${esc(a.id)}"><span class="nq-i">${coinH(a.sym)}</span><span class="nq-n"><b>${NAME[a.sym]||esc(a.sym)}${a.tf?` <span class="ltr dim">${esc(TFL(a.tf))}</span>`:''}</b><small>${b[0]} · ${esc(fDate(a.created_at))}</small></span><span class="nq-p">${pm&&o!=='partial'?`<b class="ltr ${o==='miss'?'d':'u'}">${o==='miss'?'−':'+'}${N0(Math.abs(pm))}</b><small class="dim">پیپ</small>`:''}<em class="az-c ${o}">${o==='hit'?'گەیشتە ئامانج':o==='miss'?'سەرنەکەوتوو':'بەشێکی گەیشت'}</em></span>${NCHEV}</a>`}
function noteRow(n){return `<div class="nq nqn"><span class="nq-i nk-${esc(n.kind||'tip')}">${ic(n.kind==='plan'?'chart':'info',18,2)}</span><span class="nq-n"><b>${esc(nTxt(n,'title'))}</b><small>${esc(nTxt(n,'text'))}</small></span><span class="nq-d ltr">${(o=>`${+o.day}/${+o.month}`)(iq(n.at))}</span></div>`}
function nTxt(n,k){const L=LANG==='ku'?'':'_'+LANG;return n[k+L]||n[k]||''}
// verified trading statement (Myfxbook): "coming soon" until STATEMENT_URL is set
function stmtCard(){const u=CFG.STATEMENT_URL||'';
 const line=`<svg class="stm-g" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="stmF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5C66A" stop-opacity=".35"/><stop offset="1" stop-color="#F5C66A" stop-opacity="0"/></linearGradient></defs><path d="M0 78 L25 72 L50 74 L75 60 L100 63 L125 50 L150 54 L175 40 L200 44 L225 28 L250 31 L275 16 L300 10 L300 90 L0 90Z" fill="url(#stmF)"/><path class="stm-p" d="M0 78 L25 72 L50 74 L75 60 L100 63 L125 50 L150 54 L175 40 L200 44 L225 28 L250 31 L275 16 L300 10" fill="none" stroke="#F5C66A" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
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
 return `${nTop('هەواڵ')}<div class="nsw"><a href="#news" aria-current="page">ئابووری</a><a href="#world">جیهان</a></div>${(nb=>nb?`<div class="nw-hero${(nb.imp||0)>=3?' big':''}"><div class="nw-hk"><span class="lt-ic">${ic('clock',22,1.8)}</span><div><small>${(nb.imp||0)>=3?'هەواڵی گەورەی داهاتوو':'هەواڵی داهاتوو'}</small><b>${nmK(nb.name)}</b><span class="ltr">${esc(fDate(nb.at))} · ${esc(fTime(nb.at))}</span></div></div><div class="gx-cd" id="hnc" data-at="${esc(nb.at)}">${cdHTML(nb.at)}</div></div>`:`<div class="nw-hero"><div class="nw-hk"><span class="lt-ic">${ic('news',22,1.8)}</span><div><small>ڕۆژژمێری ئابووری</small><b>هەواڵە گرنگەکانی ئەم هەفتەیە</b></div></div></div>`)(nextBig()||all.find(n=>Date.parse(n.at)>now))}${dy}${promo}${out||'<div class="panel empty" style="margin-top:12px">خشتەی ئەم هەفتەیە بەم زووانە دادەنرێت</div>'}<p class="fine">کاتەکان بە کاتی عێراقن</p>`}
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
 const segs=[[ah,'#F3D898'],[nh,'#F5C66A'],[P,'#4FB3E8'],[M,'#E88770']].filter(x=>x[0]),C=2*Math.PI*80,gap=segs.length>1?14:0;let off=0;
 const arcs=segs.map(([v,c])=>{const L=C*v/T;const el=`<circle cx="100" cy="100" r="80" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${Math.max(.01,L-gap-22).toFixed(1)} ${C}" stroke-dashoffset="${(-off-11-gap/2).toFixed(1)}"/>`;off+=L;return el}).join('');
 const pips=na.reduce((t,a)=>t+SPIPS(a),0);
 const tl=[...na.map(a=>({t:Date.parse(a.outcome_at||a.created_at),a})),...nn.map(n=>({t:Date.parse(n.at),n}))].sort((x,y)=>y.t-x.t);
 const item=x=>{if(x.a){const a=x.a,r=OUT[a.outcome],b=BIAS[a.bias]||BIAS.range,pm=PIPS(a);return `<a class="gx-r" href="#pa" data-pid="${esc(a.id)}">${coinH(a.sym)}<div class="n"><b>${NAME[a.sym]||esc(a.sym)} · ${b[0]}</b><small>${esc(fDate(a.created_at))}</small></div><div class="p ${r[1]}">${pm?`<b class="ltr">${a.outcome==='miss'?'−':'+'}${Math.abs(pm).toLocaleString('en-US')}</b>`:`<span>${r[0]}</span>`}</div></a>`}
  const n=x.n,r=OUT[n.result];return `<div class="gx-r"><span class="gx-rg">${ic('news',17,1.8)}</span><div class="n"><b>${nmK(n.name)}</b><small>${esc(fDate(n.at))}</small></div><div class="p ${r[1]}">${n.result==='hit'?ic('check',20,2.6):ic('x',20,2.6)}</div></div>`};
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
const COURSES=[{"id": "intro", "ic": "globe", "c": "#D8AE5E", "c2": "#F3D898", "free": true, "t": "ناساندنی بازاڕ", "d": "پێش هەموو شتێک: ئەم بازاڕە چییە، چۆن کار دەکات و چۆن تیایدا سەرکەوتوو دەبیت", "L": [["", ["فۆرێکس چییە و بۆچی هەیە؟", "کێ لە بازاڕدا مامەڵە دەکات؟", "نرخ بۆچی دەجووڵێت؟", "زێڕ، دراو، ئیندێکس و کریپتۆ", "بڕۆکەر چییە و چۆن یەکێکی متمانەپێکراو هەڵدەبژێریت؟", "لیڤەرێج و مارجن", "کاتەکانی بازاڕ و سێشنەکان", "یەکەم هەنگاو لە MetaTrader و TradingView", "بۆچی زۆربەی تریدەرەکان پارە دەدۆڕێنن؟", "ڕێگای سەرکەوتن لە ترەیدینگدا"]]]}, {"id": "risk", "ic": "shield", "c": "#14A77A", "c2": "#7FD19B", "free": false, "t": "ڕیسک مانجمێنت", "d": "چۆن ئەکاونتەکەت بپارێزیت و هەرگیز نەیسووتێنیت", "L": [["", ["بۆچی ڕیسک مانجمێنت گرنگترین شتە؟", "یاسای 1%", "قەبارەی لۆت چۆن هەژمار دەکرێت؟", "ستۆپ لۆس لە کوێ دادەنرێت؟", "ڕێژەی Risk/Reward", "پاراستنی ئەکاونت لە ڕۆژە خراپەکان", "پلانی بەڕێوەبردنی ئەکاونت"]]]}, {"id": "psy", "ic": "quote", "c": "#9B5DE5", "c2": "#C39BFF", "free": false, "t": "سایکۆلۆژی", "d": "کۆنترۆڵی ترس و تەماح، و دیسیپلینی ترەیدەری سەرکەوتوو", "L": [["", ["ترس و تەماح", "FOMO: ترسی لەدەستدانی دەرفەت", "تۆڵەسەندنەوە لە بازاڕ", "دیسیپلین و پلان", "قبووڵکردنی زەرەر", "ژۆرناڵی ترەید", "ڕۆتینی ترەیدەری سەرکەوتوو"]]]}, {"id": "fund", "ic": "bank", "c": "#E8890C", "c2": "#F5C66A", "free": false, "t": "فەندەمێنتاڵ", "d": "هەواڵە گەورەکان، فیدراڵ و دۆلار، و کاریگەرییان لەسەر زێڕ", "L": [["", ["فەندەمێنتاڵ چییە؟", "فیدراڵ و ڕێژەی سوود", "هەڵاوسان (CPI)", "هەلی کار (NFP)", "کۆبوونەوەی فیدراڵ (FOMC)", "دۆلار و زێڕ", "ساڵنامەی ئابووری چۆن دەخوێنرێتەوە؟", "هەواڵی جیهان و زێڕ"]]]}, {"id": "ict", "ic": "chart", "c": "#2E6BD8", "c2": "#7CB2FF", "free": false, "t": "تەکنیکاڵ (ICT)", "d": "شێوازی ICT لە سەرەتاوە تا ئەدڤانس، هەمان شێوازی شیکارییەکانمان", "L": [["سەرەتا", ["ستراکچەری بازاڕ", "Liquidity: پارەکان لە کوێن؟", "Premium و Discount", "Order Block", "Fair Value Gap (FVG)"]], ["ناوەند", ["BOS و CHoCH", "سێشنەکان و Killzone", "PD Arrays", "شیکاری چەند تایم فرەیم", "Breaker و Mitigation Block"]], ["ئەدڤانس", ["Liquidity Sweep و ڕاوکردنی ستۆپ", "Power of 3 (AMD)", "Optimal Trade Entry (OTE)", "SMT Divergence", "دروستکردنی پلانی مامەڵەی تەواو"]]]}];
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
  <svg class="cf-c" viewBox="0 0 160 70" aria-hidden="true">${[[10,48,58],[26,40,52],[42,44,34],[58,30,40],[74,34,22],[90,20,28],[106,24,12],[122,14,18],[138,16,6]].map(([x,o,c],k)=>`<g style="animation-delay:${k*.12}s"><line x1="${x+5}" x2="${x+5}" y1="${Math.min(o,c)-5}" y2="${Math.max(o,c)+5}" stroke="${c<o?'#7FD19B':'#E88770'}" stroke-width="1.5"/><rect x="${x}" y="${Math.min(o,c)}" width="10" height="${Math.max(3,Math.abs(o-c))}" rx="2" fill="${c<o?'#7FD19B':'#E88770'}"/></g>`).join('')}</svg>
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
const TABS=[['home','سەرەکی','home'],['chart','نرخەکان','chart'],['analysis','شیکاری','ana'],['news','هەواڵ','news'],['course','کۆرسەکان','course'],['profile','پڕۆفایل','user']];
const TI={"chart":"<path d=\"M7 4v16M17 4v16\"/><rect x=\"4.5\" y=\"7\" width=\"5\" height=\"8\" rx=\"1.2\"/><rect x=\"14.5\" y=\"9\" width=\"5\" height=\"7\" rx=\"1.2\"/>","course":"<path d=\"M2.5 9 12 4.5 21.5 9 12 13.5z\"/><path d=\"M6.5 11v4.5c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2V11M21.5 9v5\"/>","results": "<path d=\"M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z\"/><path d=\"M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3\"/>", "home": "<path d=\"M4 10.5 12 4l8 6.5V20h-5v-6h-6v6H4z\"/>", "analysis": "<path d=\"M3 17l6-6 4 4 8-8\"/>", "news": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"3\"/><path d=\"M4 10h16M9 3v4M15 3v4\"/>", "profile": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6\"/>"};
const TABOF={past:'analysis',pa:'analysis',oa:'analysis',room:'home',rexo:'home',results:'analysis',inbox:'home',world:'news',settings:'profile',pro:'profile',about:'profile',terms:'profile',privacy:'profile'};
// account gate: the app needs an account once sign in is switched on (server says ready)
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
function render(){gate();try{wmApply()}catch(e){}let h=location.hash.slice(1);if(h==='tour'){history.replaceState(null,'','#home');h='home';setTimeout(tour,300)}if(h==='rexo'){history.replaceState(null,'','#home');h='home';setTimeout(rxOpen,350)}if(!VIEWS[h])h='home';rxFab(h);
 if(GATE&&!ls.get('byx_sess')&&!['terms','privacy'].includes(h)){$('app').innerHTML=`<section class="view" id="vw">${vGate()}</section>`;return}
 if(GATE===false&&$('vw')&&!document.querySelector('.tab'))$('app').innerHTML='';
 if(!$('vw'))$('app').innerHTML=`<section class="view" id="vw"></section><nav class="tab" aria-label="بەشەکان">${TABS.map(t=>`<a href="#${t[0]}" data-t="${t[0]}" aria-label="${t[1]}"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TI[t[0]]}</svg></span><em>${t[1]}</em></a>`).join('')}</nav><div id="obw"></div>`;
 const vw=$('vw');vw.classList.remove('enter');vw.innerHTML=VIEWS[h]();void vw.offsetWidth;vw.classList.add('enter');
 document.querySelectorAll('.tab a').forEach(a=>{if(a.dataset.t===(TABOF[h]||h))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const g=$('greet');if(g){const hr=+iq(Date.now()).hour;g.textContent=hr<12?'بەیانیت باش':hr<18?'ڕۆژت باش':'ئێوارەت باش'}
 if(h==='home'||h==='chart'||h==='profile')mountQuotes();if(h==='inbox'){paintInbox();loadInbox()}if(h==='news')mountWorld();if(h==='chart')mountChart();if(h==='analysis'||h==='home'||h==='oa'||h==='pa')mountAna();if(h==='home')homeChat();if(h==='home')homeWeek();if(h==='rexo')chBind();if(h==='room')rmBind();if(h==='settings')betBind();if(h==='course'&&CVIEW===2)mountLesson();if(h==='home')hxBind();if(h==='home'&&ls.get('byx_sess')&&!ls.get('byx_tour')&&!PREVIEW)setTimeout(()=>{if(WFL||document.querySelector('.agr,.tr2'))return;WFL=1;if(!giftNew())tour()},900);
 bind(h);tick()}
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
setInterval(()=>{const lt=$('light');if(lt){const l=light();lt.innerHTML=`<i class="${l[0]}"></i>${l[1]}`}const sx=$('lsess');if(sx){const t=sessTxt();if(sx.textContent!==t&&sx.dataset.k!==t){sx.dataset.k=t;sx.textContent=t}}const sg=$('lsegs');if(sg){const h=sessSeg();if(sg._k!==h){sg._k=h;sg.innerHTML=h}}},30000);
setInterval(()=>{if($('mq')||$('mstrip')||$('hsp'))mountQuotes(true)},300000);
setInterval(()=>{const e=$('hnc');if(e)e.innerHTML=cdHTML(e.dataset.at)},20000);
setInterval(()=>{if(($('mq')||$('mstrip')||$('hsp'))&&!document.hidden)liveQ()},30000);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
(async()=>{render();try{await load()}catch(e){}render()})();
if(PREVIEW)window.__byx={D,reloadData,mountAna};
})();
;(()=>{const H=v=>document.documentElement.classList.toggle('hid',v);document.addEventListener('visibilitychange',()=>H(document.hidden));addEventListener('pagehide',()=>H(true));addEventListener('pageshow',()=>H(false));addEventListener('blur',()=>H(true));addEventListener('focus',()=>H(false));addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.prow'))e.preventDefault()})})();
