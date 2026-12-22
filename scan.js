// قارئ باركود البضاعة (EAN-13, EAN-8, UPC-A) لكل التلفونات، ومنها الآيفون. ما بيبعت شي لبرّا.
// Used only where the browser has no reader of its own. Reads grey lines across the picture: edges are placed between
// pixels, each digit is matched to its 7-module pattern, and the check digit has to agree.
window.SJScan=(()=>{
const P=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'].map(s=>[...s].map(Number));
const G=P.map(p=>[...p].reverse());
const FIRST=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const check=c=>{let s=0;for(let i=c.length-2,w=3;i>=0;i--,w=4-w)s+=c[i]*w;return(10-s%10)%10===+c[c.length-1]};
// widths of white, black, white… along one line (starts with white)
function runs(a,n,rad){const mn=new Float32Array(n),mx=new Float32Array(n);
 // sliding smallest and largest value around each point
 const slide=(out,cmp)=>{const q=new Int32Array(n);let h=0,t=0;for(let i=0;i<n+rad;i++){if(i<n){while(t>h&&cmp(a[i],a[q[t-1]]))t--;q[t++]=i}const c=i-rad;if(c>=0){while(q[h]<c-rad)h++;out[c]=a[q[h]]}}};
 slide(mn,(x,y)=>x<=y);slide(mx,(x,y)=>x>=y);
 const e=[];let black=false,last=0,pd=1;for(let i=0;i<n;i++){const ct=mx[i]-mn[i],d=ct<28?1:a[i]-(mx[i]+mn[i])/2,b=d<0;
  if(b!==black){const x=i===0?0:ct<28?i:i-1+Math.min(1,Math.max(0,pd/(pd-d||1)));e.push(x-last);last=x;black=b}pd=d}
 e.push(n-last);return e}
function digit(r,i,g){const s=r[i]+r[i+1]+r[i+2]+r[i+3],m=s/7;let best=1e9,sec=1e9,v=-1;
 // ink spreads: compare bar+space pairs first (these do not change), then the widths themselves
 const w=[r[i]/m,r[i+1]/m,r[i+2]/m,r[i+3]/m];const t=(p,k)=>{const d=Math.abs(w[0]+w[1]-p[0]-p[1])+Math.abs(w[1]+w[2]-p[1]-p[2])+.45*(Math.abs(w[0]-p[0])+Math.abs(w[1]-p[1])+Math.abs(w[2]-p[2])+Math.abs(w[3]-p[3]));if(d<best){sec=best;best=d;v=k}else if(d<sec)sec=d};
 for(let k=0;k<10;k++){t(P[k],k);if(g)t(G[k],k+10)}return best<1.9&&sec-best>.12?v:-1}
const near=(x,m,t)=>x>m*(1-t)&&x<m*(1+t);
function read(r){for(let i=1;i+42<r.length;i+=2){const m=(r[i]+r[i+1]+r[i+2])/3;if(m<.9||r[i-1]<m*4.5||!near(r[i],m,.55)||!near(r[i+1],m,.55)||!near(r[i+2],m,.55))continue;
 for(const [len,half,mods]of[[59,6,95],[43,4,67]]){if(i+len>r.length||(r[i+len]??0)<m*4)continue;let tot=0;for(let k=0;k<len;k++)tot+=r[i+k];if(!near(tot/mods,m,.4))continue;
  const mm=tot/mods,c=i+3+half*4;let ok=true;for(let k=0;k<5;k++)if(!near(r[c+k],mm,.75))ok=false;for(let k=1;k<=3;k++)if(!near(r[i+len-k],mm,.75))ok=false;if(!ok)continue;
  let s='',par='';for(let k=0;k<half&&ok;k++){const v=digit(r,i+3+k*4,half===6);if(v<0)ok=false;else{s+=v%10;par+=v>9?'G':'L'}}
  for(let k=0;k<half&&ok;k++){const v=digit(r,c+5+k*4,false);if(v<0)ok=false;else s+=v}if(!ok)continue;
  if(half===6){const f=FIRST.indexOf(par);if(f<0)continue;s=f+s}if(check(s))return s}}return null}
function line(a,n){for(const rad of[Math.round(n/34),Math.round(n/14)]){const r=runs(a,n,Math.max(6,rad));let c=read(r);if(c)return c;const q=r.slice();if(q.length%2===0)q.push(0);q.reverse();c=read(q);if(c)return c}return null}
// RGBA picture -> code, or null. The same code has to appear on two lines (three for the short EAN-8)
function image(d,w,h){const seen=new Map();const add=c=>{if(!c)return null;const k=(seen.get(c)||0)+1;seen.set(c,k);return k>=(c.length===8?3:2)?c:null};
 const g=o=>(d[o]*77+d[o+1]*151+d[o+2]*28)>>8;
 // level lines first, then slanted ones for a tilted packet
 const go=(n,m,at)=>{const a=new Float32Array(n);for(const sl of[0,.25,-.25,.5,-.5])for(let k=0;k<17;k++){const y=Math.round(m*(.5+(k%2?1:-1)*Math.ceil(k/2)*.055));if(y<1||y>=m-1)continue;let ok=0;
  for(let x=0;x<n;x++){const z=Math.round(y+sl*(x-n/2));if(z<1||z>=m-1){a[x]=ok?a[x-1]:128;continue}ok=1;a[x]=(g(at(x,z-1))+2*g(at(x,z))+g(at(x,z+1)))/4}const c=add(line(a,n));if(c)return c}return null};
 return go(w,h,(x,y)=>(y*w+x)*4)||go(h,w,(x,y)=>(x*w+y)*4)}
return{image,check}})();
