// The scene, drawn as glowing dots: a blue morpho over Arenal, a toucan, a Diquís stone sphere and a globe.
// Colours follow data-sky: night and dusk glow on black green, day and dawn are dark shapes with light sparks on moss.
const Scene=(()=>{
const cv=document.getElementById('scene'),g=cv.getContext('2d'),R=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const small=()=>innerWidth<=760||innerHeight>innerWidth*1.1,cl01=x=>x<0?0:x>1?1:x,sm=(a,b,x)=>{x=cl01((x-a)/(b-a));return x*x*(3-2*x)},norm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b},fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+3)*.17;
// ---- points: 8 numbers each = position, normal, tone, palette (0 leaf, 1 water blue, 2 warm, 3 stone)
const N=25000,M=33000,D=new Float32Array(N).map(rnd),make=n=>new Float32Array(n*8);
const spline=(P,t)=>{const n=P.length-1,q=Math.min(n-1e-6,t*n),i=q|0,f=q-i,p=k=>P[Math.max(0,Math.min(n,k))],a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
// a limb: control points [x,y,z,radius], flattened sideways by fl. col(t,angle) gives [tone,palette]
function tube(P,fl,w,col){const Q=[],S=[0];for(let i=0;i<=40;i++)Q.push(spline(P,i/40));for(let i=0;i<40;i++){const a=Q[i],b=Q[i+1];S.push(S[i]+(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])+Math.abs(b[3]-a[3])*.7)*(Math.max(.004,a[3])+Math.max(.004,b[3])))}
 return{w:S[40]*w,put(o,j){const r=rnd()*S[40];let i=0;while(S[i+1]<r&&i<39)i++;const f=(r-S[i])/(S[i+1]-S[i]||1),a=Q[i],b=Q[i+1],c=a.map((v,k)=>v+(b[k]-v)*f),T=norm(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1e-3;let s=Math.abs(T[2])>.95?[1,0,0]:norm(-T[0]*T[2],-T[1]*T[2],1-T[2]*T[2]),u=[s[1]*T[2]-s[2]*T[1],s[2]*T[0]-s[0]*T[2],s[0]*T[1]-s[1]*T[0]];
  const p=rnd()*6.2832,ca=Math.cos(p),sa=Math.sin(p),rr=Math.max(0,c[3]),sl=-(b[3]-a[3])/L,n=norm(u[0]*ca+s[0]*sa/fl+T[0]*sl,u[1]*ca+s[1]*sa/fl+T[1]*sl,u[2]*ca+s[2]*sa/fl+T[2]*sl),k=col((i+f)/40,p,c);o.set([c[0]+(u[0]*ca+s[0]*sa*fl)*rr,c[1]+(u[1]*ca+s[1]*sa*fl)*rr,c[2]+(u[2]*ca+s[2]*sa*fl)*rr,...n,k[0],k[1]],j*8)}}}
function build(parts,n,o=make(n),from=0){const W=parts.reduce((a,p)=>a+p.w,0);for(let i=0;i<n;i++){let r=rnd()*W,k=0;while(r>parts[k].w&&k<parts.length-1)r-=parts[k++].w;parts[k].put(o,from+i)}return o}
// ---- blue morpho: flat wings with a dark margin, pale spots and veins; flapped every frame
const curve=(P,n)=>{const c=[...P,P[0]],o=[];for(let i=0;i<n;i++)o.push(spline(c,i/n));return o};
const FORE=curve([[.03,.1],[.3,.42],[.68,.7],[.98,.8],[1.06,.7],[.97,.48],[.88,.24],[.83,.02],[.62,-.03],[.3,.0],[.04,.0]],110),HIND=curve([[.03,.05],[.34,.05],[.66,.02],[.83,-.06],[.85,-.26],[.74,-.48],[.56,-.63],[.38,-.7],[.23,-.62],[.11,-.38],[.03,-.14]],110);
const inside=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])k=!k;return k},edge=(P,x,y)=>{let m=9;for(const p of P)m=Math.min(m,(p[0]-x)**2+(p[1]-y)**2);return Math.sqrt(m)};
const spots=(P,a,b,n,k,cx,cy)=>Array.from({length:n},(_,i)=>{const p=P[Math.round(a+(b-a)*i/(n-1))],l=Math.hypot(cx-p[0],cy-p[1]);return[p[0]+(cx-p[0])/l*k,p[1]+(cy-p[1])/l*k]});
const FS=[...spots(FORE,40,72,8,.05,.4,.25),...spots(FORE,34,58,5,.115,.4,.25)],HS=spots(HIND,34,84,10,.05,.35,-.2);
const MO=make(N),NW=22600;{for(let i=0;i<NW;i++){const fw=rnd()<.53,P=fw?FORE:HIND;let x,y;do{x=rnd()*1.1;y=fw?rnd()*.9-.06:rnd()*.82-.74}while(!inside(P,x,y));
  const r=Math.hypot(x,y),e=edge(P,x,y),bw=(fw?.035+.13*sm(.35,1.05,r)+.07*sm(.45,.8,y):.02+.11*sm(.35,.8,r))+.018*Math.sin(Math.atan2(y,x)*22),a=Math.atan2(y-(fw?.06:.04),x-.02);let tone=.62+.3*sm(.7,.15,Math.abs(r-.48)),pal=1;
  const vs=fw?[.12,.3,.46,.6,.74,.88]:[-.05,-.3,-.55,-.8,-1.02,-1.22];let vn=9;for(const v of vs)vn=Math.min(vn,Math.abs(a-v)*r);if(r>.26&&vn<.0085)tone*=.3;if(Math.abs(r-.3)<.008)tone*=.45;if(r<.16)tone*=.55;
  if(e<bw){tone=.13+.1*rnd();for(const s of fw?FS:HS)if(Math.hypot(s[0]-x,s[1]-y)<.0195){tone=1;pal=3}}
  const sd=i&1?1:-1;MO.set([x*sd,y,fw?.012:0,sd,0,0,tone,pal],i*8)}
 const dk=()=>[.5,3];build([tube([[0,.2,.02,.02],[0,.16,.03,.045],[0,.05,.03,.058],[0,-.08,.02,.04],[0,-.26,.01,.034],[0,-.4,0,.008]],1,1,dk),tube([[.015,.2,.03,.007],[.08,.34,.05,.006],[.2,.5,.08,.006],[.23,.53,.08,.014]],1,2.2,()=>[.75,3]),tube([[-.015,.2,.03,.007],[-.08,.34,.05,.006],[-.2,.5,.08,.006],[-.23,.53,.08,.014]],1,2.2,()=>[.75,3])],N-NW,MO,NW)}
// ---- toucan on a mossy branch
const TO=(()=>{const blk=t=>[.36,3],leaf=(x,y,z,a,L,b=0)=>tube([[x,y,z,.004],[x+Math.cos(a)*L*.35,y+Math.sin(a)*L*.35,z+.03,L*.17],[x+Math.cos(a)*L*.7,y+Math.sin(a)*L*.7-b,z+.03,L*.13],[x+Math.cos(a)*L,y+Math.sin(a)*L-b*2.4,z,.003]],.16,.55,(t,p)=>[Math.abs(Math.cos(p))<.14?1:.62,0]);
 return build([tube([[-.5,-.52,0,.05],[-.34,-.3,0,.17],[-.2,-.04,0,.27],[-.06,.2,0,.25],[.06,.4,0,.19],[.15,.55,0,.185],[.2,.67,0,.17],[.22,.79,0,.1],[.22,.85,0,.01]],.86,1,(t,p,c)=>{const f=Math.cos(p)<-.25;return t>.4&&t<.74&&f?[1,2]:t<.14?[.8,3]:[.4,3]}),
 tube([[.3,.66,0,.12],[.45,.67,0,.135],[.68,.65,0,.125],[.92,.58,0,.095],[1.1,.47,0,.05],[1.15,.38,0,.008]],.5,1.7,(t,p)=>{const up=Math.cos(p);if(Math.abs(up+.12)<.07)return[.12,0];if(t>.84)return[.75,2];if(up>-.12)return t>.12&&t<.62&&up<.62?[.92,2]:[.98,0];return t>.25&&t<.7?[.95,1]:[.85,0]}),
 tube([[.25,.7,.1,.07],[.25,.7,.165,.066],[.25,.7,.18,.03],[.25,.7,.185,.002]],1,5,(t,p,c)=>c[3]<.036?[.05,3]:[1,1]),
 tube([[-.4,-.36,0,.09],[-.55,-.66,0,.075],[-.66,-.98,0,.085],[-.7,-1.1,0,.02]],.35,1,blk),tube([[-.02,.22,.17,.03],[-.16,.0,.22,.15],[-.34,-.28,.19,.1],[-.5,-.56,.1,.01]],.45,1,(t,p)=>[Math.sin(p*3+t*30)>.6?.62:.3,3]),
 tube([[-.12,-.24,.1,.05],[-.08,-.36,.1,.022],[-.02,-.42,.1,.02],[.05,-.42,.12,.012]],1,2,()=>[.9,1]),tube([[-.2,-.26,-.08,.05],[-.18,-.38,-.08,.022],[-.12,-.42,-.06,.02],[-.04,-.43,-.04,.012]],1,2,()=>[.8,1]),
 tube([[-1.2,-.62,0,.05],[-.7,-.5,-.02,.065],[-.1,-.5,0,.075],[.45,-.46,.02,.06],[1.15,-.3,-.04,.03]],1,.9,(t,p,c)=>Math.cos(p)>.1&&noise(c[0]*7,p*2)>.42?[.75,0]:[.5,3]),
 leaf(.5,-.44,.05,-.9,.46,.05),leaf(.72,-.4,.05,.75,.42,.03),leaf(.95,-.35,0,-.6,.42,.06),leaf(1.1,-.31,0,.4,.36,.04),leaf(-.95,-.56,.05,-1.9,.44,0),leaf(-1.1,-.6,.02,2.2,.4,.03),leaf(.25,-.5,.08,-1.7,.34,0)],N)})();
// ---- Diquís stone sphere, and the globe it turns into
const ST=make(N),GL=make(N),ll=(la,lo,r)=>{la*=Math.PI/180;lo*=Math.PI/180;return[Math.cos(la)*Math.sin(lo)*r,Math.sin(la)*r,Math.cos(la)*Math.cos(lo)*r]};
const land=(la,lo)=>{const i=Math.floor((lo+180)/3)%120,j=Math.min(59,Math.floor((90-la)/3));return parseInt(LAND[j*30+(i>>2)],16)>>(3-(i&3))&1};
for(let i=0;i<N;i++){const y=1-2*(i*.61803398875%1),lo=rnd()*360-180,la=Math.asin(y)*180/Math.PI,p=ll(la,lo,1),L=land(la,lo),q=fbm(p[0]*2.6+p[2]*1.7+9,p[1]*2.6-p[2]*2+4),pit=noise(p[0]*11+p[2]*7,p[1]*11-p[2]*5+30),moss=q+p[1]*.42>.8,cr=Math.abs(fbm(p[0]*2+p[2]*3+20,p[1]*2+p[2]+8)-.5)<.012;
 ST.set([...p.map(v=>v*(.95-.02*pit)),...p,cr?.12:moss?.85:pit>.74?.25:.5+.5*q,moss?0:3],i*8);GL.set([...p.map(v=>v*(L?.98:.94)),...p,L?1:Math.abs(la%30)<1.2||Math.abs(lo%30)<1.4?.42:.13,L?0:1],i*8)}
const SH=[MO,TO,ST,GL];
// ---- Arenal: cone, forest, lake, cloud, smoke, and somebody on the rocks
const ground=(x,z)=>{const dx=x,dz=z+.25,r=Math.hypot(dx,dz),th=Math.atan2(dz,dx);let h=1.32*Math.exp(-r*1.75);const lip=.98+.025*Math.sin(th*3+1);if(h>lip)h=lip-(h-lip)*.55;
 const gu=Math.abs(Math.sin(th*7+fbm(dx*2+5,dz*2)*5));h-=.085*(1-gu)**2*sm(.1,.35,r)*sm(1.3,.5,r);h+=.42*Math.exp(-((x+1.25)**2*5+(z+.6)**2*4))+.3*(fbm(x*1.5+3,z*1.5+9)-.25)*sm(.55,1.3,r);h+=.27*Math.exp(-((x-GX)**2*26+(z-GZ)**2*30));h-=sm(.42,.95,z+.12*Math.sin(x*2.3))*.55;return h},GX=.47,GZ=.52;
const canopy=(x,z)=>{const s=11,i=Math.floor(x*s),j=Math.floor(z*s);let m=1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)m=Math.min(m,Math.hypot(i+a+hash(i+a,j+b)-x*s,j+b+hash(j+b,i+a)-z*s));return Math.max(0,.72-m)};
const AR=make(M),AM=new Uint8Array(M),MG_=M-900;{const top=(x,z)=>{const h=ground(x,z);return h+(h<.52&&h>.02&&Math.hypot(x-GX,z-GZ)>.2?canopy(x,z)*.07:0)};const MG=27600,MC=3000,MS=1400,MF=100,MK=M-MG-MC-MS-MF;
 for(let i=0;i<MG;i++){const near=rnd()<.42,x=(rnd()-.5)*(near?1.7:5.6),z=near?rnd()*1.3-.75:rnd()*2.7-1.35,h=top(x,z),e=.018;if(h<.012){AR.set([x,0,z,0,1,0,.5,1],i*8);AM[i]=1;continue}const n=norm(top(x-e,z)-top(x+e,z),2*e,top(x,z-e)-top(x,z+e)),r=Math.hypot(x,z+.25),rock=h>.56+.1*noise(x*8,z*8)||Math.hypot(x-GX,z-GZ)<.17&&h>.2;AR.set([x,h,z,...n,r<.075?1:rock?.8:.55+.5*noise(x*5,z*5),r<.085?2:rock?3:0],i*8)}
 for(let i=0;i<MC;i++){const a=rnd()*6.283,r=.42+rnd()*.7;AR.set([Math.cos(a)*r*1.5,.5+rnd()*.07+.05*Math.sin(a*3),Math.sin(a)*r-.2,0,.6,.8,rnd(),3],(MG+i)*8);AM[MG+i]=2}
 for(let i=0;i<MS;i++){AR.set([rnd()-.5,rnd(),rnd()-.5,0,.5,.85,rnd(),3],(MG+MC+i)*8);AM[MG+MC+i]=3}
 for(let i=0;i<MF;i++){const x=(rnd()-.5)*3.6,z=rnd()*1.2-.6;AR.set([x,ground(x,z)+.08+rnd()*.25,z,0,0,1,1,2],(MG+MC+MS+i)*8);AM[MG+MC+MS+i]=4}
 const q=()=>[.98,3],hr=()=>[.95,2],by=ground(GX,GZ)+.09,k=.18,G=P=>P.map(p=>[GX+p[0]*k,by+p[1]*k,GZ+p[2]*k,p[3]*k]);
 build([[[-.5,.2,0,.1],[-.35,.22,0,.22],[0,.18,0,.235],[.3,.24,0,.22],[.44,.34,0,.12]],[[.34,.3,0,.15],[.5,.52,0,.11],[.58,.7,0,.095]],[[.5,.74,0,.09],[.66,.7,0,.09],[.82,.6,0,.05]],[[.74,.58,0,.04],[.72,.44,0,.012]],[[-.5,.32,0,.05],[-.62,.44,0,.03],[-.63,.5,0,.01]]].map(P=>tube(G(P),.8,1,q)).concat([[-.38,.09],[-.3,-.09],[.28,.09],[.38,-.09]].map(([x,z])=>tube(G([[x,.12,z,.085],[x-.02,-.18,z,.045],[x+.01,-.5,z,.035]]),1,1.4,q)),[-.05,.05].map(z=>tube(G([[.54,.78,z,.045],[.46,1.0,z*1.6,.04],[.28,1.06,z*2.4,.032],[.16,.92,z*3,.018],[.18,.8,z*3.2,.006]]),1,2,hr))),MK,AR,M-MK)}
// ---- drawing
const cl=()=>ll(place[0],place[1],1);let place=[9.93,-84.08];
let W,H,cw,C,Rr,dpr,Z,Lm,K,Q,atlas,as,ca,cs,day=false;const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};let small0,small1,small2,x0,x1,x2,im;
const PAL=[[[14,46,24],[34,88,42],[78,142,62],[150,198,108],[232,244,196]],[[8,44,84],[14,92,156],[40,150,200],[133,206,209],[236,252,252]],[[74,34,8],[150,78,18],[222,138,38],[246,190,86],[255,240,196]],[[26,40,32],[66,84,68],[122,140,116],[186,200,172],[248,252,240]]],GLOW=[[70,150,52],[24,132,205],[215,120,34],[110,140,104]];
const CH="./:=so0HM羊",SZ=8;
function paint(){day=/day|dawn/.test(R.dataset.sky);if(!cw)return;as=Math.ceil(cw*dpr)+2;atlas=mk(as*SZ,as*20);const a=atlas.getContext('2d');cs=Math.ceil(cw*2*dpr);ca=mk(cs*CH.length,cs*20);const b=ca.getContext('2d');b.textAlign='center';b.textBaseline='middle';
 for(let p=0;p<4;p++)for(let r=0;r<5;r++){const R5=p*5+r;a.fillStyle=b.fillStyle=`rgb(${PAL[p][day&&p!==1?Math.min(4,r+1):r]})`;for(let i=0;i<SZ;i++){const q=(i+1)/SZ*cw*dpr*.5;a.beginPath();a.ellipse((i+.5)*as,(R5+.5)*as,q*1.04,q*.92,-.6,0,7);a.fill()}for(let i=0;i<CH.length;i++){b.font='500 '+cw*(i>8?1.9:2.25)*dpr+'px "Geist Mono","PingFang SC","Noto Sans SC",monospace';b.fillText(CH[i],(i+.5)*cs,(R5+.52)*cs)}}}
function size(){W=innerWidth;H=cv.clientHeight||innerHeight;dpr=Math.min(2,devicePixelRatio||1);cw=W<=760?Math.max(3.2,W/112):Math.max(5,Math.min(7.6,W/260));C=Math.ceil(W/cw);Rr=Math.ceil(H/cw);cv.width=W*dpr;cv.height=H*dpr;Z=new Float32Array(C*Rr);Lm=new Float32Array(C*Rr);K=new Uint8Array(C*Rr);Q=new Uint8Array(C*Rr);small0=mk(C,Rr);small1=mk(C/2.6,Rr/2.6);small2=mk(C/8,Rr/8);x0=small0.getContext('2d');x1=small1.getContext('2d');x2=small2.getContext('2d');im=x0.createImageData(C,Rr);paint();stops()}
// data-s: x, y, scale, tilt, shape, alpha, yaw. data-l (the volcano): x, y, scale, alpha
let S=[];function stops(){S=[...document.querySelectorAll('[data-s]')].map(e=>{const b=e.getBoundingClientRect(),m=small(),n=s=>s.split(',').map(Number);return{y:b.top+scrollY+Math.min(b.height,innerHeight*1.2)/2,end:b.top+scrollY+b.height-innerHeight/2,v:n(m&&e.dataset.m||e.dataset.s),l:n(m&&e.dataset.n||e.dataset.l||'.6,.95,.5,0'),e}})}
const cur=[.7,.4,.33,.1,0,1,-.2],cl4=[.7,.9,.5,1],wt=[1,0,0,0];let spin=0,t0=performance.now(),on=true,active=null,last=0;const ptr={x:-999,y:-999,px:-999,py:-999,on:0},lag={};
const off=()=>ptr.on=0;addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=1;if(ptr.px<-900){ptr.px=ptr.x;ptr.py=ptr.y}},{passive:true});addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){ptr.x=ptr.px=e.clientX;ptr.y=ptr.py=e.clientY;ptr.on=1}},{passive:true});addEventListener('pointerup',e=>e.pointerType!=='mouse'&&off());addEventListener('pointercancel',off);document.addEventListener('pointerleave',off);
function frame(now){requestAnimationFrame(frame);if(document.hidden||!on||(still&&now-last<140)||now-last<15)return;const dt=Math.min(60,now-last)/1000;last=now;draw(now,dt)}
const view=(ox,oy,U,yaw,tilt)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(tilt),sx=Math.sin(tilt);return(x,y,z)=>{const X=x*cy+z*sy,z1=z*cy-x*sy,Y=y*cx-z1*sx,z2=y*sx+z1*cx,s=5/(5-z2);return[ox+X*s*U,oy-Y*s*U,z2]}};
const l=norm(-.42,.6,.68),l2=norm(.85,.15,.45),RO=Math.cos(.34),RS=Math.sin(.34);
const LA=l[0],LB=l[1],LC=l[2],MA=l2[0],MB=l2[1],MC2=l2[2],P18=Float32Array.from({length:513},(_,i)=>.95*Math.pow(i/512,1.8)),P22=Float32Array.from({length:513},(_,i)=>Math.pow(i/512,2.2)),WC=new Float32Array(257),WS=new Float32Array(257);
const lit=(x,y,z)=>{let d=x*LA+y*LB+z*LC,e=x*MA+y*MB+z*MC2,q=z>0?1-z:1;d=d>0?d>1?1:d:0;e=e>0?e:0;q=q>0?q:0;return .1+P18[(d*512)|0]+.35*e*e*e+.18*q*q*q};
function draw(now,dt){
 const mid=scrollY+innerHeight/2;let a=S[0],b=S[0],f=0;for(let i=0;i<S.length;i++)if(mid>=S[i].y){a=S[i];b=S[i+1]||a;const st=Math.max(a.y,Math.min(a.end,b.y));f=b===a?0:sm(0,1,Math.max(0,mid-st)/Math.max(1,b.y-st))}
 const ease=still?1:1-Math.exp(-dt*7);for(const i of[0,1,2,3,5,6])cur[i]+=(a.v[i]+(b.v[i]-a.v[i])*f-cur[i])*ease;for(let i=0;i<4;i++){cl4[i]+=(a.l[i]+(b.l[i]-a.l[i])*f-cl4[i])*ease;wt[i]+=((a.v[4]===i?1-f:0)+(b.v[4]===i?f:0)-wt[i])*ease}active=f<.5?a:b;
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,cv.width,cv.height);ptr.px+=(ptr.x-ptr.px)*ease;ptr.py+=(ptr.y-ptr.py)*ease;const al=cur[5],la=cl4[3];if(al<.02&&la<.02)return;
 const T=still?.42:now/1000,born=still?1:Math.min(1,(now-t0)/2200),heroW=Math.max(0,1-scrollY/(innerHeight*.7)),unit=Math.min(W*(small()?.95:.62),H*(small()?.6:1))*1.12,sway=ptr.on&&!still?(ptr.px/W-.5):0;
 Z.fill(-99);Lm.fill(0);const half=W<=760;
 // volcano
 const UL=unit*cl4[2],VL=view(W*cl4[0],H*cl4[1],UL,.1*Math.sin(T*.13)+sway*.16,.16);
 if(la>.02){const y2=.1*Math.sin(T*.13)+sway*.16,cy=Math.cos(y2),sy=Math.sin(y2),cx=Math.cos(.16),sx=Math.sin(.16),LX=W*cl4[0],LY=H*cl4[1],fade=heroW*.85*(half?0:1),RT=new Float32Array(Rr).map((_,r)=>small()?1-heroW*sm(H*.45,H*.49,r*cw):1-fade*sm(H-235,H-115,r*cw));for(let i=0;i<M;i++){if(half&&i%3===0&&i<32000)continue;const o=i*8,m=AM[i];let x=AR[o],y=AR[o+1],z=AR[o+2],t=AR[o+6],k=AR[o+7],v;
   if(m===0){const nx=AR[o+3],ny=AR[o+4],nz=AR[o+5];v=lit(nx*cy+nz*sy,ny,nz*cy-nx*sy)*t;v*=k===2?1.5:k===3?.95:.8;if(i>=MG_)v=.45+.6*v}
   else if(m===1){const w=Math.sin(x*9+T*.9+Math.sin(z*14))*Math.sin(z*34-T*1.5+x*3);v=.16+(w>.55?.75:.12*w);if(Math.abs(x)<.16&&w>.1)v+=.2}
   else if(m===2){x+=.12*Math.sin(T*.1+y*9);const n=noise(x*2.6+T*.12,z*3+4);if(n<.52)continue;v=.3+.6*(n-.5)*2;if(t>n)continue}
   else if(m===3){const u=(y+T*.045)%1;v=(1-u)*.62*(u<.05?u*20:1)*(.5+t*.6);x=u*u*.62+x*(.07+u*.42)+.05*Math.sin(u*9+T*.5);z=z*(.07+u*.3)-.25;y=.95+u*.82}
   else{v=Math.max(0,Math.sin(T*(.7+t)+i*2.4))**6;x+=.05*Math.sin(T*.5+i);y+=.04*Math.sin(T*.7+i*3);if(v<.1)continue}
   if(born<1){const e=1-Math.pow(1-born,3);y*=e;v*=born}
   const X=x*cy+z*sy,z1=z*cy-x*sy,Y=y*cx-z1*sx,z2=y*sx+z1*cx,q5=5/(5-z2)*UL,px0=LX+X*q5,py0=LY-Y*q5,c=(px0/cw)|0,r=(py0/cw)|0;if(px0<0||py0<0||c>=C||r>=Rr)continue;const id=r*C+c;if(z2-20<=Z[id])continue;Z[id]=z2-20;K[id]=k;Q[id]=0;Lm[id]=v*la*(i>=MG_?1.2:.82)*RT[r]}}
 // creature: the two strongest shapes, one turning into the other
 let ia=0,ib=-1;for(let i=1;i<4;i++)if(wt[i]>wt[ia])ia=i;for(let i=0;i<4;i++)if(i!==ia&&wt[i]>.004&&(ib<0||wt[i]>wt[ib]))ib=i;const lo=ia,mixN=ib<0?0:wt[ib]/(wt[ia]+wt[ib]),flap=still?.42:.34+.62*Math.sin(T*4.4)*(.62+.38*Math.sin(T*.6)),bob=still?0:Math.sin(T*4.4-1.2)*.025+Math.sin(T*.8)*.035,fc=Math.cos,fs=Math.sin;
 const turn=wt[3]>wt[2]?-(place[1]*Math.PI/180):T*.22;spin+=(turn-spin)*(wt[2]+wt[3]>.02?ease*.4:1);const ball=wt[2]+wt[3],bm=ball/(wt[0]+wt[1]+ball||1),yaw=spin*bm+(1-bm)*(cur[6]+(wt[0]>.5?.2*Math.sin(T*.5):.1*Math.sin(T*.5)))+sway*.4,U=unit*cur[2],ox=W*cur[0],oy=H*(cur[1]+(wt[0]>.5?bob*.6:0)),VC=view(ox,oy,U,yaw,cur[3]),cy=fc(yaw),sy=fs(yaw),cx=fc(cur[3]),sx=fs(cur[3]);
 const wing=(x,y,z)=>{const n=Math.abs(x),h=flap*(.86+.24*n),X=x*fc(h),Zz=n*fs(h)+z-.1*Math.max(0,flap)*(1-n);return[X*RO-y*RS,X*RS+y*RO,Zz,h]};
 for(let i=0;i<257;i++){const h=flap*(.86+.24*i/200);WC[i]=fc(h);WS[i]=fs(h)}const dip=.1*Math.max(0,flap),born1=born<1,sheenT=T*.7;
 // reads point i of shape s into the g* variables, flapping the wings and tilting the body
 let gx=0,gy=0,gz=0,gu=0,gv=0,gw=0,gt=0,gk=0;const get=(A,s,i)=>{const o=i*8;gx=A[o];gy=A[o+1];gz=A[o+2];gu=A[o+3];gv=A[o+4];gw=A[o+5];gt=A[o+6];gk=A[o+7];if(s===0){if(i<NW){const n=gx<0?-gx:gx,q=(n*200)|0,c=WC[q],k=WS[q];gx*=c;gz+=n*k-dip*(1-n);gv=0;gw=c;gu*=-k}const x=gx*RO-gy*RS;gy=gx*RS+gy*RO;gx=x;const u=gu*RO-gv*RS;gv=gu*RS+gv*RO;gu=u}};
 if(al>.02){const SA=SH[lo],SB=ib<0?null:SH[ib];for(let i=0;i<N;i++){if(half&&i%3===0)continue;get(SA,lo,i);let sh=lo;if(mixN>.004){let e=cl01(mixN*1.6-D[i]*.6);e=e*e*(3-2*e);if(e>0){const ax=gx,ay=gy,az=gz,au=gu,av=gv,aw=gw,at2=gt,ak=gk;get(SB,ib,i);const s=1+fs(e*3.1416)*.55*D[i];gx=(ax+(gx-ax)*e)*s;gy=(ay+(gy-ay)*e)*s;gz=(az+(gz-az)*e)*s;if(e>.5)sh=ib;else{gu=au;gv=av;gw=aw;gt=at2;gk=ak}}}
  let x=gx,y=gy,z=gz;if(born1){let e=cl01(born*1.7-D[i]*.7);e=1-Math.pow(1-e,3);x+=(1-e)*(1.2+D[i]*2.4);y+=(1-e)*(D[i]*1.6-.5)}
  const X=x*cy+z*sy,z1=z*cy-x*sy,Y=y*cx-z1*sx,z2=y*sx+z1*cx,q5=5/(5-z2)*U,px0=ox+X*q5,py0=oy-Y*q5,c=(px0/cw)|0,r=(py0/cw)|0;if(px0<0||py0<0||c>=C||r>=Rr)continue;const id=r*C+c;if(z2<=Z[id])continue;const nx=gu,ny=gv,nz=gw,NX=nx*cy+nz*sy,n1=nz*cy-nx*sy,NY=ny*cx-n1*sx,NZ=ny*sx+n1*cx,w=sh===0&&i<NW;if(!w&&NZ<-.12)continue;let v,k=gk;
  if(w){if(NZ<0){k=k===3?3:2;v=gt*.38}else{const u=Math.abs(NX*.9-.18+.25*fs(sheenT+y*2));v=gt*(.4+.66*P22[u<1?((1-u)*512)|0:0]);if(k===1&&v>.73)v=.73}}else v=lit(NX,NY,NZ)*gt*(sh===3?1.05:1.15);
  Z[id]=z2;K[id]=k;Q[id]=1;Lm[id]=v*al}}
 // tracking boxes
 const box=small()?44:74,rect=[],tag=active.e.dataset.a,tw=1-2*Math.min(f,1-f);
 const at=n=>n==='city'?VC(...ll(place[0],place[1],.98)):n==='crater'?VL(0,.99,-.25):n==='bill'?VC(.92,.58,.05):n==='eye'?VC(.25,.6,.17):n==='stone'?VC(-.38*cy-.82*sy,.36,-.38*sy+.82*cy):n==='wing'||n==='low'?(w=>VC(w[0],w[1],w[2]))(n==='wing'?wing(.93,.62,0):wing(-.62,-.5,0)):VC(0,0,0);
 if(born>=1){if(heroW>.02)for(const n of['wing','low','crater'])rect.push([n,heroW]);if(tag&&tw>.3)rect.push([tag,tw])}
 for(const q of rect){const p=at(q[0]),o=lag[q[0]]??=p.slice(0,2),e=/city|crater/.test(q[0])||still?1:1-Math.exp(-dt*22);o[0]+=(p[0]-o[0])*e;o[1]+=(p[1]-o[1])*e;q.push(o[0],o[1])}
 // glow
 const px=im.data,cz=new Uint8Array(C*Rr),rad=ptr.on?Math.max(34,W*.05):0;
 for(let id=0;id<C*Rr;id++){const v=Lm[id]>1?1:Lm[id],o=id*4,hit=Z[id]>-90;Lm[id]=v;if(day){px[o]=8;px[o+1]=26;px[o+2]=16;px[o+3]=hit?(Q[id]?235*al:(20+190*sm(-23,-20.5,Z[id]))*la):0}else{const c=GLOW[K[id]];px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=v*(Q[id]?255:120)}}
 x0.putImageData(im,0,0);x1.clearRect(0,0,small1.width,small1.height);x1.imageSmoothingQuality='high';x1.drawImage(small0,0,0,small1.width,small1.height);x2.clearRect(0,0,small2.width,small2.height);x2.drawImage(small1,0,0,small2.width,small2.height);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';const cwD=C*cw*dpr,chD=Rr*cw*dpr;
 if(day){if(wt[0]>.5)for(let i=4;i>0;i--){g.globalAlpha=.13*(1-i/6);g.drawImage(small1,-i*U*.03*dpr,i*U*.012*dpr,cwD,chD)}g.globalAlpha=.94;g.drawImage(small1,0,0,cwD,chD)}
 else{g.globalCompositeOperation='lighter';g.globalAlpha=.6;g.drawImage(small1,0,0,cwD,chD);g.globalAlpha=.8;g.drawImage(small2,0,0,cwD,chD);g.globalCompositeOperation='source-over'}
 if(heroW>0)grid(ox,H*(small()?.27:.44),U,heroW);
 // characters inside the boxes and under the cursor, dots everywhere else
 const B=box/2/cw;for(const q of rect){const c0=((q[2]/cw-B)|0)&~1,c1=(q[2]/cw+B)|0,r0=((q[3]/cw-B)|0)&~1,r1=(q[3]/cw+B)|0;for(let r=Math.max(0,r0);r<Math.min(Rr,r1);r++)for(let c=Math.max(0,c0);c<Math.min(C,c1);c++)cz[r*C+c]=1}
 if(rad){const q=rad/cw,X=ptr.px/cw,Y=ptr.py/cw;for(let r=Math.max(0,(Y-q)|0);r<Math.min(Rr,Y+q);r++)for(let c=Math.max(0,(X-q)|0);c<Math.min(C,X+q);c++)if(Math.hypot((c&~1)+1-X,(r&~1)+1-Y)<q)cz[r*C+c]=1}
 g.globalAlpha=1;const tk=still?0:(T*7)|0;
 for(let r=0,id=0;r<Rr;r++)for(let c=0;c<C;c++,id++){const v=Lm[id];if(v<.035)continue;const pr=K[id]*5;
  if(cz[id]){if(r&1||c&1)continue;const n=Math.max(v,Lm[id+1]||0,Lm[id+C]||0),i=hash(c,r)<.035?9:Math.min(8,(n*7.5+hash(c,r+(tk+((c*7+r)&15)>>4))*2.4)|0),h=Math.min(4,1+(n*4.2)|0);g.drawImage(ca,i*cs,(pr+h)*cs,cs,cs,c*cw*dpr|0,r*cw*dpr|0,cs,cs);continue}
  if(day&&hash(c+3,r)>(Q[id]?.4:.22)+v*1.05)continue;
  const e=Math.min(SZ-1,(1.4+v*7.4)|0),h=Math.min(4,(v*5.4)|0);g.drawImage(atlas,e*as,(pr+h)*as,as,as,c*cw*dpr|0,r*cw*dpr|0,as,as)}
 for(const q of rect)reticle(q[2],q[3],box,q[1]);
 if(tag&&tw>.3&&!small()&&born>=1){const q=rect.at(-1),b=active.e.firstElementChild.getBoundingClientRect(),L=q[2]<b.left,x=L?b.left:b.right,y=Math.min(b.bottom-14,b.top+40),h=box/2,ex=q[2]+(L?h:-h);if(q[2]<b.left||q[2]>b.right){g.save();g.scale(dpr,dpr);g.globalAlpha=tw;g.strokeStyle=day?'#fff':'#85ced1';g.beginPath();g.moveTo(x,y);g.lineTo(x+(ex-x)*.45,y);g.lineTo(ex,q[3]);g.stroke();g.restore()}}
 g.globalAlpha=1}
function reticle(x,y,b,w){const h=b/2,i=h*.78,c=h*.24;g.save();g.scale(dpr,dpr);g.translate(Math.round(x)+.5,Math.round(y)+.5);g.beginPath();g.rect(-h,-h,b,b);for(const[a,d]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(a*i,d*(i-c));g.lineTo(a*i,d*i);g.lineTo(a*(i-c),d*i)}g.moveTo(-5,0);g.lineTo(5,0);g.moveTo(0,-5);g.lineTo(0,5);if(!day){g.globalAlpha=w*.35;g.lineWidth=5;g.strokeStyle='#1c8fc4';g.stroke()}g.globalAlpha=w;g.lineWidth=1;g.strokeStyle=day?'#fff':'#d9f4f2';g.stroke();g.restore()}
// grid marks: 羊, seven dots wide
const YANG=['.#...#.','..#.#..','#######','...#...','.#####.','...#...','#######','...#...','...#...'];
function grid(ox,oy,U,w){const X=[ox-U*1.12,ox,ox+U*1.12],Y=[oy-U*.86,oy,oy+U*.86],from=small()?0:Math.max(0,X[0]-U*.42),col=day?'255,255,255':'92,178,150',s=small()?2.1:2.9;g.save();g.scale(dpr,dpr);g.lineWidth=1;g.strokeStyle=`rgba(${col},${day?.3:.42})`;g.globalAlpha=w;
 for(const y of Y){g.beginPath();g.moveTo(from,Math.round(y)+.5);g.lineTo(W,Math.round(y)+.5);g.stroke()}g.setLineDash([12,9]);for(const x of X){g.beginPath();g.moveTo(Math.round(x)+.5,0);g.lineTo(Math.round(x)+.5,small()?Y[2]+18:H);g.stroke()}
 for(const[x,y]of[[X[0],Y[0]],[X[2],Y[0]],[X[0],Y[2]],[X[2],Y[2]]]){if(!day){const q=g.createRadialGradient(x,y,0,x,y,s*9);q.addColorStop(0,'rgba(40,150,200,.6)');q.addColorStop(1,'rgba(40,150,200,0)');g.fillStyle=q;g.fillRect(x-s*9,y-s*9,s*18,s*18)}g.fillStyle='#f3fbf4';YANG.forEach((q,r)=>{for(let c=0;c<7;c++)if(q[c]==='#'){g.beginPath();g.arc(x+(c-3)*s,y+(r-4)*s,s*.45,0,7);g.fill()}})}g.restore()}
addEventListener('resize',size);addEventListener('load',stops);new ResizeObserver(stops).observe(document.body);
return{start(){size();document.fonts?.ready.then(()=>{paint();stops()});requestAnimationFrame(frame)},paint,stops,sky(p){place=p},run(v){on=v},draw}})();

// One picture that arrives as ASCII and resolves into the photo. to('ascii') brings the characters back.
class Pic{constructor(cv){this.cv=cv;this.mode='photo';this.r=matchMedia('(prefers-reduced-motion:reduce)').matches}
 async show(key){this.pad=key==='spear0';const run=this.id=(this.id||0)+1,t=THUMB[key],th=new Image(),im=new Image();this.cv.setAttribute('aria-label',ALT[key]);th.src='data:image/jpeg;base64,'+t[2];im.src='img/'+key+'.jpg';await th.decode().catch(()=>{});if(run!==this.id)return;
  this.fit();const{w,h,d}=this,cw=Math.max(6,w/90),ch=cw*1.6,C=Math.ceil(w/cw),R=Math.ceil(h/ch),s=document.createElement('canvas');s.width=C;s.height=R;const q=s.getContext('2d',{willReadFrequently:true});this.cover(q,th,C,R,w/h);const px=q.getImageData(0,0,C,R).data;
  const a=this.a=document.createElement('canvas');a.width=w*d;a.height=h*d;const x=a.getContext('2d');x.fillStyle='#08100b';x.fillRect(0,0,a.width,a.height);x.font='500 '+ch*d+'px "Geist Mono",monospace';x.textAlign='center';x.textBaseline='middle';const ramp=" .:-=+ox%#@";
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const i=(r*C+c)*4,R0=px[i],G=px[i+1],B=px[i+2],l=(R0*.3+G*.59+B*.11)/255,k=l<.05?1:1.15*Math.min(1.8,.55/l+.5);x.fillStyle=`rgb(${Math.min(255,R0*k+18)|0},${Math.min(255,G*k+18)|0},${Math.min(255,B*k+18)|0})`;x.fillText(ramp[Math.min(10,1+(l*10|0))],(c+.5)*cw*d,(r+.5)*ch*d)}
  Object.assign(this,{C,R,cw,ch});this.th=[...Array(C*R)].map((_,i)=>(i*.754877%1)*.75+.25*(i%C)/C);this.p=null;this.anim(null,this.a,run);await im.decode().catch(()=>{});if(run!==this.id)return;
  const p=document.createElement('canvas');p.width=w*d;p.height=h*d;this.cover(p.getContext('2d'),im.naturalWidth?im:th,w*d,h*d,w/h);this.p=p;if(this.mode==='photo'){await new Promise(r=>setTimeout(r,this.r?0:750));if(run===this.id)this.anim(this.a,this.p,run)}}
 fit(){const c=this.cv,d=this.d=Math.min(2,devicePixelRatio||1);this.w=c.clientWidth||400;this.h=c.clientHeight||300;c.width=this.w*d;c.height=this.h*d}
 cover(x,im,W,H,ar){if(this.pad){const k=Math.min(W*.86/im.naturalWidth,H*.86/im.naturalHeight),a=im.naturalWidth*k,b=im.naturalHeight*k;x.fillStyle='#0e0e0e';x.fillRect(0,0,W,H);x.drawImage(im,(W-a)/2,(H-b)/2,a,b);return}const iw=im.naturalWidth,ih=im.naturalHeight;let sw=iw,sh=ih;if(iw/ih>ar)sw=ih*ar;else sh=iw/ar;x.fillStyle='#08100b';x.fillRect(0,0,W,H);x.drawImage(im,(iw-sw)/2,(ih-sh)*(ih>iw?.42:.5),sw,sh,0,0,W,H)}
 to(m){this.mode=m;if(this.p)this.anim(m==='ascii'?this.p:this.a,m==='ascii'?this.a:this.p,this.id)}
 anim(from,to,run){const x=this.cv.getContext('2d'),t0=performance.now(),n=this.n=(this.n||0)+1,{cw,ch,C,R,d}=this;const f=now=>{if(run!==this.id||n!==this.n)return;const k=this.r?1:Math.min(1,(now-t0)/800);if(from)x.drawImage(from,0,0);else{x.fillStyle='#08100b';x.fillRect(0,0,this.cv.width,this.cv.height)}
  if(k>=1){x.drawImage(to,0,0);return}for(let i=0;i<C*R;i++)if(this.th[i]<k){const X=(i%C)*cw*d|0,Y=(i/C|0)*ch*d|0,w=Math.ceil(cw*d)+1,h=Math.ceil(ch*d)+1;x.drawImage(to,X,Y,w,h,X,Y,w,h)}requestAnimationFrame(f)};f(t0)}}
