// صفحة الدكان عند الزبون: the public shop page (sections + products) and its 20 designs.
// Used twice: by the customer's page itself, and by the owner's design picker (small live previews).
window.SJShop=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// structure, header, bg, card, ink, mute, line, head, head ink, accent, radius
const L=[
['grid','awn','#f5f1e8','#fffdf8','#1f2a24','#66645a','#e2d8c3','#24473b','#fbf5e6','#24473b',16],
['grid','mid','#fdf3ee','#ffffff','#3a2320','#7a5f59','#f0d9cf','#b04a34','#ffffff','#a3402b',22],
['mini','band','#eef4f8','#ffffff','#16293a','#546879','#d3e0ea','#1d4e79','#ffffff','#1d4e79',12],
['mini','left','#f6f6f4','#ffffff','#1c1c1c','#63635f','#deded9','#1c1c1c','#ffffff','#b3261e',4],
['rows','band','#f3f7f1','#ffffff','#1e2c1f','#5a6b5b','#d8e4d5','#3b6e47','#ffffff','#2f6b3d',18],
['rows','left','#ffffff','#ffffff','#202124','#5f6368','#e4e6e9','#ffffff','#202124','#0b57d0',0],
['menu','mid','#fbf7ef','#fbf7ef','#33261a','#76634f','#d9c7ab','#fbf7ef','#33261a','#8a4b14',0],
['menu','mid','#1b1a17','#1b1a17','#f3ead7','#b8ab91','#4a4436','#1b1a17','#e8c98a','#e8c98a',0],
['tabs','band','#f4f1fa','#ffffff','#2a2140','#675d7e','#ddd5ec','#54418c','#ffffff','#54418c',16],
['tabs','awn','#fff8e8','#ffffff','#33290f','#75683f','#eedfb4','#8a5a00','#ffffff','#825400',14],
['slide','left','#f2f5f4','#ffffff','#14302c','#54706b','#d1dfdb','#0f5c52','#ffffff','#0f5c52',20],
['slide','band','#131a24','#1e2836','#eef3fa','#a5b4c7','#33425a','#0c1119','#ffffff','#8fc1ff',18],
['acc','band','#faf4f1','#ffffff','#38211a','#775e55','#ead8cf','#7b3f2b','#ffffff','#7b3f2b',14],
['acc','mid','#eef6f6','#ffffff','#153034','#527074','#cfe2e4','#17616b','#ffffff','#17616b',24],
['big','awn','#fff5f3','#ffffff','#3b1a16','#7d5a55','#f2d5cf','#a83226','#ffffff','#a83226',24],
['big','left','#161616','#232323','#f5f5f5','#b0b0b0','#3c3c3c','#161616','#ffd54a','#ffd54a',10],
['board','mid','#20372e','#20372e','#f4f1e6','#b9c9bf','#486457','#20372e','#fff7da','#ffe08a',0],
['board','band','#ffffff','#ffffff','#1b2430','#5b6674','#cbd3dc','#1b2430','#ffffff','#1b2430',0],
['tags','awn','#f1ead9','#fffdf6','#33291a','#73664c','#dccfae','#6b4e16','#ffffff','#6b4e16',10],
['tags','mid','#fdf0f5','#ffffff','#3d1829','#7e586a','#f1d3e0','#a02a5f','#ffffff','#a02a5f',26]];
const CSS=`.sp{container-type:inline-size;background:var(--b);color:var(--i);min-height:100%;font:16px/1.45 "IBM Plex Sans Arabic",system-ui,sans-serif;direction:rtl;text-align:start}
.sp *{box-sizing:border-box;min-width:0}.sp button{font:inherit;color:inherit;cursor:pointer}.sp :focus-visible{outline:3px solid var(--a);outline-offset:2px}
.sp-h{background:var(--h);color:var(--hi);padding:22px 18px;display:flex;align-items:center;gap:14px}.sp-h img{width:62px;height:62px;object-fit:contain;background:#fff;border-radius:14px;padding:3px;flex:none}
.sp-h h1{margin:0;font-size:27px;line-height:1.25;overflow-wrap:anywhere}.sp-h p{margin:3px 0 0;font-size:15px}.sp-h p a{color:inherit;font-weight:700}
.h-mid .sp-h{flex-direction:column;text-align:center;gap:8px;padding:28px 18px 20px}.h-mid .sp-h h1{font-size:31px}
.h-left .sp-h{border-bottom:3px solid var(--a)}
.h-awn .sp-h{padding-bottom:20px}.h-awn .sp-aw{display:block;height:20px;background:radial-gradient(circle at 15px 0,var(--h) 14px,transparent 15px) 0 0/60px 20px,radial-gradient(circle at 45px 0,var(--l) 14px,transparent 15px) 0 0/60px 20px}.sp-aw{display:none}
.sp-b{max-width:1040px;margin:auto;padding:14px 14px 110px}.sp-q{width:100%;height:48px;padding:0 14px;border:1.5px solid var(--l);border-radius:min(var(--r),16px);background:var(--c);color:var(--i);font:inherit}.sp-q::placeholder{color:var(--m);opacity:1}
.sp-u{color:var(--m);font-size:14px;margin:8px 2px 0}.sp-n{display:flex;gap:8px;overflow-x:auto;padding:12px 0 4px;scrollbar-width:none}.sp-n::-webkit-scrollbar{display:none}
.sp-n button{flex:none;min-height:42px;padding:0 16px;border-radius:21px;border:1.5px solid var(--l);background:var(--c)}.sp-n button.on{background:var(--a);color:var(--b);border-color:var(--a);font-weight:700}
.sp-s{margin-top:20px;scroll-margin-top:10px}.sp-t{margin:0 0 10px;font-size:21px;line-height:1.3;color:var(--a);display:flex;align-items:baseline;gap:8px;overflow-wrap:anywhere}.sp-t small{font-size:14px;font-weight:400;color:var(--m)}
.it{position:relative;background:var(--c);border:1.5px solid var(--l);border-radius:var(--r)}.it.on{border-color:var(--a);box-shadow:inset 0 0 0 1.5px var(--a)}
.ia{display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:104px;padding:13px;border:0;background:none;text-align:start;border-radius:inherit}.ia[aria-disabled]{cursor:default}
.in_{font-weight:700;overflow-wrap:anywhere}.ip{margin-top:auto;display:flex;flex-direction:column;align-items:flex-start}.ip b{font-size:19px;color:var(--a);white-space:nowrap;line-height:1.3}.ip b small{font-size:13px}.ip>small{font-size:14px;color:var(--m)}
.io{align-self:flex-start;font-style:normal;font-size:13px;font-weight:700;background:#a83226;color:#fff;border-radius:12px;padding:1px 10px}.out .in_{color:var(--m)}.out .ip{text-decoration:line-through}.out .ip b{color:var(--m)}
.iq{position:absolute;bottom:8px;inset-inline-end:8px;display:flex;align-items:center;gap:6px}.iq b{min-width:26px;height:26px;border-radius:13px;background:var(--a);color:var(--b);display:grid;place-items:center;font-size:15px}.iq button{width:40px;height:40px;border-radius:20px;border:1.5px solid var(--l);background:var(--c);font-size:20px;line-height:1;padding:0}
.sp-i{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.s-grid .it.on .ia,.s-tags .it.on .ia,.s-slide .it.on .ia{padding-bottom:56px}
.s-mini .sp-i{grid-template-columns:repeat(3,1fr);gap:7px}.s-mini .ia{padding:9px;min-height:96px;gap:4px}.s-mini .in_{font-size:14px;line-height:1.35}.s-mini .ip b{font-size:15px}.s-mini .ip b small{font-size:11px}.s-mini .it.on .ia{padding-bottom:52px}.s-mini .iq{bottom:5px;inset-inline-end:5px}
.s-rows .sp-i,.s-tabs .sp-i,.s-acc .sp-i,.s-menu .sp-i,.s-board .sp-i,.s-big .sp-i{grid-template-columns:1fr;gap:0}
.s-rows .ia,.s-tabs .ia,.s-acc .ia,.s-menu .ia,.s-board .ia{flex-direction:row;align-items:center;min-height:60px;gap:10px}.s-rows .in_,.s-tabs .in_,.s-acc .in_,.s-board .in_{flex:1}
.s-rows .ip,.s-tabs .ip,.s-acc .ip,.s-menu .ip,.s-board .ip{margin:0;text-align:end;align-items:flex-end;flex:none}.s-rows .io,.s-tabs .io,.s-acc .io,.s-menu .io,.s-board .io{align-self:center;flex:none}
.s-rows .it.on,.s-tabs .it.on,.s-acc .it.on,.s-menu .it.on,.s-board .it.on{padding-bottom:50px}.s-rows .it.on .ia,.s-tabs .it.on .ia,.s-acc .it.on .ia,.s-menu .it.on .ia,.s-board .it.on .ia{height:auto}
.s-rows .sp-i,.s-tabs .sp-i{background:var(--c);border:1.5px solid var(--l);border-radius:var(--r);overflow:hidden}.s-rows .it,.s-tabs .it,.s-acc .it{border:0;border-radius:0;border-bottom:1px solid var(--l)}.s-rows .it:last-child,.s-tabs .it:last-child,.s-acc .it:last-child{border-bottom:0}
.s-rows.h-left .sp-i{border-width:1.5px 0}
.s-menu .sp-t{justify-content:center;font-family:"Aref Ruqaa",serif;font-size:29px}.s-menu .sp-t small{display:none}.s-menu .sp-h h1{font-family:"Aref Ruqaa",serif;font-size:39px}.s-menu .sp-h{border-bottom:1px solid var(--l)}.s-menu .sp-b{max-width:640px}
.s-menu .it{border:0}.s-menu .ia{padding:8px 4px;min-height:52px}.s-menu .in_{flex:0 1 auto}.s-menu .in_+*{margin-inline-start:0}.s-menu .ia::after{content:"";order:1;flex:1;min-width:16px;border-bottom:2px dotted var(--m);opacity:.7}.s-menu .ip{order:2}.s-menu .io{order:0}
.s-slide .sp-i{display:flex;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:8px;margin-inline:-14px;padding-inline:14px}.s-slide .it{flex:0 0 158px;scroll-snap-align:start}.s-slide .ia{min-height:140px}
.s-acc .sp-s{background:var(--c);border:1.5px solid var(--l);border-radius:var(--r);overflow:hidden;margin-top:10px}.s-acc summary{display:flex;align-items:center;min-height:60px;padding:0 16px;cursor:pointer;list-style:none;color:inherit;font-size:16px}.s-acc summary::-webkit-details-marker{display:none}.s-acc summary .sp-t{margin:0;flex:1}.s-acc summary::after{content:"";width:10px;height:10px;border:solid var(--a);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);margin-bottom:5px}.s-acc [open] summary::after{transform:rotate(225deg);margin-bottom:-5px}.s-acc [open] summary{border-bottom:1.5px solid var(--l)}.s-acc details{margin:0;border-top:0}
.s-big .sp-i{gap:12px}.s-big .ia{flex-direction:row;flex-wrap:wrap;align-items:center;min-height:92px;padding:16px 18px}.s-big .in_{flex:1 1 45%;font-size:20px;line-height:1.35}.s-big .ip{margin:0;text-align:end;align-items:flex-end}.s-big .ip b{font-size:24px}.s-big .io{align-self:center}.s-big .it.on{padding-bottom:50px}.s-big .it.on .ia{height:auto}
.s-board .sp-t{border-bottom:3px solid var(--a);padding-bottom:6px;margin-bottom:0}.s-board .it{border:0;border-bottom:1px solid var(--l);border-radius:0}.s-board .ia{padding:10px 4px}.s-board .ip{flex-direction:row;gap:14px;align-items:baseline}.s-board .ip b{font-size:18px}.s-board .ip>small{min-width:52px}.s-board.h-mid .sp-h{border-bottom:1px solid var(--l)}
.s-tags .it{border-style:dashed}.s-tags .ia{padding-top:34px;align-items:center;text-align:center}.s-tags .ip{align-items:center}.s-tags .ia::before{content:"";position:absolute;top:11px;left:50%;margin-left:-7px;width:14px;height:14px;border-radius:50%;background:var(--b);border:1.5px solid var(--l)}.s-tags .io{align-self:center}.s-tags .iq{inset-inline:0;justify-content:center}
.sp-o{position:fixed;z-index:5;bottom:16px;left:50%;transform:translateX(-50%);width:min(420px,calc(100% - 28px));min-height:58px;border:0;border-radius:29px;background:#1f7a50!important;color:#fff!important;font-weight:700!important;font-size:18px!important;box-shadow:0 8px 22px rgba(0,0,0,.28)}.sp-o[hidden]{display:none}
.sp-e{padding:44px 16px;text-align:center;color:var(--m)}.sp-c{text-align:center;color:var(--m);font-size:14px;margin:28px 0 0}.sp-c a{color:inherit}
@container (min-width:640px){.s-grid .sp-i,.s-tags .sp-i{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}.s-mini .sp-i{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}.s-big .sp-i{grid-template-columns:1fr 1fr}.sp-h{justify-content:center}}
.lyg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lyb{border:2px solid var(--rule);border-radius:16px;padding:0;background:var(--paper);overflow:hidden;text-align:center}.lyb.on{border-color:var(--saffron);box-shadow:0 0 0 2px var(--saffron)}.lyv{height:210px;overflow:hidden;position:relative;pointer-events:none}.lyv>div{position:absolute;top:0;right:0;width:360px;transform-origin:top right}.lyb>b{display:block;padding:8px;font-size:15px}
.secc{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 4px}.secc button{min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid var(--rule);background:none}.secc button.on{background:var(--cedar);color:#fff;border-color:var(--cedar)}
.lnk{display:flex;align-items:center;direction:ltr;border:1.5px solid var(--rule);border-radius:14px;background:var(--paper);overflow:hidden}.lnk span{padding-left:12px;color:var(--mute);font-size:15px;white-space:nowrap}.lnk input{flex:1;height:52px;border:0;background:none;padding:0 12px 0 2px;font-weight:700;direction:ltr;text-align:left}.lnk:focus-within{border-color:var(--cedar2)}.lnk input:focus{outline:none}`;
let done=false;const css=()=>{if(done)return;done=true;const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)};
const nL=l=>Math.round(l).toLocaleString('en-US'),nU=u=>(Math.round(u*100)/100).toLocaleString('en-US')+'$';
const norm=t=>String(t).replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase().trim();
const lay=n=>L[n=Math.trunc(+n)]?n:0;
// items grouped by section, in the shop's own section order; those without a section come last
const groups=(d,T)=>{const S=Array.isArray(d.secs)?d.secs:[],m=new Map();d.items.forEach((i,k)=>{const s=S[i.s]!=null?i.s:-1;if(!m.has(s))m.set(s,[]);m.get(s).push([i,k])});
 return[...m].sort((a,b)=>(a[0]<0)-(b[0]<0)||a[0]-b[0]).map(([s,l])=>({s,n:s<0?(m.size>1?T('sg_other'):''):S[s],l}))};
const item=(i,k,o)=>{const c=o.cart&&o.cart.get(k)||0;return`<div class="it${i.out?' out':''}${c?' on':''}"><button type="button" class="ia" data-k="${k}"${i.out||!o.order?' aria-disabled="true"':''}${o.pv?' tabindex="-1"':''}><span class="in_">${esc(i.n)}</span>${i.out?`<em class="io">${esc(o.T('pl_out'))}</em>`:''}<span class="ip"><b><span dir="ltr">${nL(i.l)}</span> <small>ل.ل</small></b><small dir="ltr">${nU(i.u)}</small></span></button>${c?`<span class="iq"><button type="button" data-m="${k}" aria-label="−">−</button><b>${c}</b></span>`:''}</div>`};
// the sections only (this is what is redrawn while searching and ordering)
const body=(d,n,o)=>{const st=L[lay(n)][0],q=norm(o.q||'');let g=groups(d,o.T);if(q)g=g.map(x=>({...x,l:x.l.filter(([i])=>norm(i.n).includes(q))})).filter(x=>x.l.length);
 if(!g.length)return`<div class="sp-e">${esc(o.T(d.items.length?'cv_none':'sg_empty'))}</div>`;
 if(st==='tabs'&&!q&&g.length>1)g=[g.find(x=>x.s===o.tab)||g[0]];
 return g.map((x,j)=>{const t=x.n?`<h2 class="sp-t">${esc(x.n)} <small>${x.l.length}</small></h2>`:'',l=`<div class="sp-i">${x.l.map(([i,k])=>item(i,k,o)).join('')}</div>`;
  return st==='acc'&&x.n?`<details class="sp-s" data-s="${x.s}"${q||(o.open?o.open.has(x.s):!j)?' open':''}><summary>${t}</summary>${l}</details>`:`<section class="sp-s" data-s="${x.s}">${t}${l}</section>`}).join('')};
const nav=(d,n,o)=>{const g=groups(d,o.T),tabs=L[lay(n)][0]==='tabs';if(g.length<2||L[lay(n)][0]==='acc')return'';const on=tabs?(g.find(x=>x.s===o.tab)||g[0]).s:null;
 return g.map(x=>`<button type="button" data-n="${x.s}" class="${x.s===on?'on':''}"${o.pv?' tabindex="-1"':''}>${esc(x.n)}</button>`).join('')};
const page=(d,n,o)=>{css();const[st,h,b,c,i,m,l,hd,hi,a,r]=L[lay(n)];
 return`<div class="sp s-${st} h-${h}" style="--b:${b};--c:${c};--i:${i};--m:${m};--l:${l};--h:${hd};--hi:${hi};--a:${a};--r:${r}px;color-scheme:${parseInt(b.slice(1,3),16)<100?'dark':'light'}">
 <header class="sp-h">${/^data:image\//.test(d.logo||'')?`<img src="${esc(d.logo)}" alt="">`:''}<div><${o.pv?'b':'h1'}${o.pv?' style="font-size:27px"':''}>${esc(d.shop)}</${o.pv?'b':'h1'}>${d.phone?`<p><a dir="ltr"${o.pv?'':` href="tel:${esc(String(d.phone).replace(/[^\d+]/g,''))}"`}>${esc(d.phone)}</a></p>`:''}</div></header><i class="sp-aw"></i>
 <div class="sp-b">${o.pv?'':`<input class="sp-q" type="search" placeholder="${esc(o.T('cv_search'))}" aria-label="${esc(o.T('cv_search'))}"><p class="sp-u">${esc(o.info||'')}</p>`}<nav class="sp-n">${nav(d,n,o)}</nav><div class="sp-m">${body(d,n,o)}</div>
 ${o.pv?'':`<p class="sp-c">${esc(o.T('st_from'))} · Developed by <a href="https://wamdah.ca" target="_blank" rel="noopener">wamdah.ca</a></p>`}</div>${o.pv?'':'<button type="button" class="sp-o" hidden></button>'}</div>`};
// the live page for customers
const mount=(el,d,o)=>{const n=lay(d.lay),cart=new Map(),O={...o,cart,q:'',tab:null,open:null};el.innerHTML=page(d,n,O);const $=s=>el.querySelector(s);
 const keep=()=>{const s={};el.querySelectorAll('.sp-s').forEach(x=>{const i=x.querySelector('.sp-i');if(i)s[x.dataset.s]=i.scrollLeft});return s};
 const draw=()=>{const sc=keep();$('.sp-m').innerHTML=body(d,n,O);$('.sp-n').innerHTML=nav(d,n,O);el.querySelectorAll('.sp-s').forEach(x=>{const v=sc[x.dataset.s];if(v)x.querySelector('.sp-i').scrollLeft=v});
  const b=$('.sp-o'),t=[...cart.values()].reduce((a,c)=>a+c,0);b.hidden=!t;b.textContent=o.T('cv_order_btn',{عدد:t})};
 $('.sp-q').oninput=e=>{O.q=e.target.value;draw()};
 el.addEventListener('toggle',e=>{if(!e.target.matches||!e.target.matches('details.sp-s')||O.q)return;O.open=new Set([...el.querySelectorAll('details.sp-s[open]')].map(x=>+x.dataset.s))},true);
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.m!==undefined){const k=+b.dataset.m,c=(cart.get(k)||0)-1;c>0?cart.set(k,c):cart.delete(k);draw()}
  else if(b.dataset.k!==undefined){const k=+b.dataset.k;if(d.items[k].out||!o.order)return;cart.set(k,(cart.get(k)||0)+1);draw();const f=$(`[data-k="${k}"]`);if(f)f.focus({preventScroll:true})}
  else if(b.dataset.n!==undefined){if(L[n][0]==='tabs'){O.tab=+b.dataset.n;O.q='';$('.sp-q').value='';draw()}else{const s=$(`.sp-s[data-s="${b.dataset.n}"]`);if(s)s.scrollIntoView({behavior:'smooth'})}}
  else if(b.classList.contains('sp-o'))o.order([...cart].map(([k,c])=>`- ${c>1?c+'× ':''}${d.items[k].n}`).join('\n'))}};
css();
return{N:L.length,page,mount,lay}})();
