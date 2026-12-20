{
const {W,H,RIV,BR,C,IDS,KINDS,KI,COMBOS,EMO,PIQ,shuffle,activeCombos,newSim,step,snap,botDeck}=CF;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TC=['#2f6fe0','#d8402b'],TD=['#163f8f','#8e2a14'];
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮]/g,'').trim().slice(0,14)||'Anonyme';
let store={};try{store=JSON.parse(localStorage.getItem('cf')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('cf',JSON.stringify(store))}catch(e){}};
let PID;try{PID=sessionStorage.getItem('cfpid')}catch(e){}
if(!PID){PID=Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('cfpid',PID)}catch(e){}}
const now=()=>performance.now();
function toast(t,ms){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),ms||2600)}
let cur='home';
function show(id){if(cur==id)return;document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==id));cur=id;document.body.classList.toggle('ingame',id=='game');window.scrollTo(0,0);if(id=='game')resize()}

/* ================= SPRITES ================= */
// relief automatique : chaque aplat hexadécimal devient un dégradé (lumière en haut à gauche)
function hx(f){if(typeof f!='string'||f[0]!='#')return null;let h=f.slice(1);if(h.length==3)h=h.split('').map(x=>x+x).join('');if(h.length!=6)return null;return[0,2,4].map(i=>parseInt(h.substr(i,2),16))}
function mix(f,a){const v=hx(f);if(!v)return f;const t=a>0?255:0;a=Math.abs(a);return'rgb('+v.map(x=>Math.round(x+(t-x)*a)).join(',')+')'}
const GC=new WeakMap();
function gcache(c){let m=GC.get(c);if(!m){m=new Map();GC.set(c,m)}return m}
function shadeR(c,f,x,y,r){if(!hx(f))return f;const m=gcache(c),k='c'+f+x+'|'+y+'|'+r;let g=m.get(k);if(!g){g=c.createRadialGradient(x-r*0.35,y-r*0.4,r*0.05,x,y,r*1.05);g.addColorStop(0,mix(f,0.45));g.addColorStop(0.55,f);g.addColorStop(1,mix(f,-0.35));m.set(k,g)}return g}
function shadeL(c,f,x,y,w,h){if(!hx(f))return f;const m=gcache(c),k='l'+f+x+'|'+y+'|'+w+'|'+h;let g=m.get(k);if(!g){g=c.createLinearGradient(x,y,x+w*0.3,y+h);g.addColorStop(0,mix(f,0.38));g.addColorStop(0.45,f);g.addColorStop(1,mix(f,-0.32));m.set(k,g)}return g}
function P(c){return{
 c,
 circ(x,y,r,f,s){c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=shadeR(c,f,x,y,r);c.fill()}if(s!==0){c.strokeStyle=s||'#1a1a1a';c.stroke()}},
 rr(x,y,w,h,r,f,s){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);if(f){c.fillStyle=shadeL(c,f,x,y,w,h);c.fill()}if(s!==0){c.strokeStyle=s||'#1a1a1a';c.stroke()}},
 ell(x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=f;c.fill()},
 poly(pts,f,s){c.beginPath();let x0=9,y0=9,x1=-9,y1=-9;pts.forEach((p,i)=>{i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});c.closePath();if(f){c.fillStyle=shadeL(c,f,x0,y0,x1-x0,y1-y0);c.fill()}if(s!==0){c.strokeStyle=s||'#1a1a1a';c.stroke()}},
 ln(x1,y1,x2,y2,s,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=s;if(w)c.lineWidth=w;c.stroke()},
 shine(x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,-0.5,0,7);c.fillStyle='rgba(255,255,255,.45)';c.fill()}
}}
let MOV=false;
let ATK=0; // phase d'attaque 0..1 (0 = pas d'attaque)
const SK='#f2c48d';
const sw=()=>ATK?Math.sin(ATK*Math.PI):0;
const T=()=>performance.now()/1000;
function eyes(p,x,y,s,angry,col){const c=p.c;
 p.ell(x-0.15*s,y,0.1*s,0.12*s,'#fff');p.ell(x+0.15*s,y,0.1*s,0.12*s,'#fff');
 p.circ(x-0.13*s,y+0.02*s,0.055*s,col||'#1b1b1b',0);p.circ(x+0.17*s,y+0.02*s,0.055*s,col||'#1b1b1b',0);
 p.circ(x-0.11*s,y,0.02*s,'rgba(255,255,255,.9)',0);p.circ(x+0.19*s,y,0.02*s,'rgba(255,255,255,.9)',0);
 c.lineWidth=0.06*s;if(angry){p.ln(x-0.28*s,y-0.17*s,x-0.05*s,y-0.09*s,'#2a1a10');p.ln(x+0.28*s,y-0.17*s,x+0.05*s,y-0.09*s,'#2a1a10')}
 else{p.ln(x-0.25*s,y-0.17*s,x-0.07*s,y-0.19*s,'#2a1a10');p.ln(x+0.25*s,y-0.17*s,x+0.07*s,y-0.19*s,'#2a1a10')}}
// armes, dessinées vers le haut depuis la main (0,0)
function sword(p,L){p.poly([[-0.055,0],[0.055,0],[0.045,-L],[0,-L-0.14],[-0.045,-L]],'#e9eef2');p.ln(0,-0.06,0,-L,'rgba(110,120,135,.7)',0.02);
 p.rr(-0.17,-0.05,0.34,0.08,0.03,'#d6a93a');p.rr(-0.035,0.02,0.07,0.2,0.02,'#6b3e1e');p.circ(0,0.24,0.055,'#d6a93a')}
function axe(p,L){p.rr(-0.035,-L,0.07,L+0.2,0.02,'#7a4a24');p.poly([[0.03,-L+0.02],[0.3,-L-0.14],[0.36,-L+0.14],[0.3,-L+0.42],[0.03,-L+0.26]],'#d3d9df');p.ln(0.28,-L-0.1,0.33,-L+0.38,'rgba(255,255,255,.6)',0.03)}
function hammer(p,L,big){const w=big?0.34:0.26;p.rr(-0.04,-L,0.08,L+0.22,0.02,'#6b3e1e');p.rr(-w,-L-0.2,w*2,0.32,0.07,'#9aa3ad');p.rr(-w,-L-0.2,w*2,0.08,0.03,'#d6a93a',0);p.rr(-w,-L+0.04,w*2,0.08,0.03,'#d6a93a',0)}
function staff(p,L,orb){p.rr(-0.035,-L,0.07,L+0.28,0.02,'#5a3a1a');p.c.save();p.c.globalAlpha=0.35;p.circ(0,-L-0.1,0.24,orb,0);p.c.restore();p.circ(0,-L-0.1,0.13,orb);p.c.beginPath();p.c.ellipse(-0.04,-L-0.15,0.05,0.03,-0.5,0,7);p.c.fillStyle='rgba(255,255,255,.7)';p.c.fill()}
function club(p,L){p.poly([[-0.06,0.15],[0.06,0.15],[0.16,-L],[0,-L-0.12],[-0.16,-L]],'#8a5a2b');for(let i=0;i<3;i++)p.circ(-0.06+i*0.06,-L+0.15+i*0.18,0.035,'#5a3a1a',0)}
function bow(p,tight){const c=p.c;c.lineWidth=0.08;c.beginPath();c.arc(0,0,0.46,-1.25,1.25);c.strokeStyle='#7a4a24';c.stroke();const d=0.18*(tight||0);c.lineWidth=0.025;
 c.beginPath();c.moveTo(Math.cos(-1.25)*0.46,Math.sin(-1.25)*0.46);c.lineTo(-d,0);c.lineTo(Math.cos(1.25)*0.46,Math.sin(1.25)*0.46);c.strokeStyle='#f3efe4';c.stroke();
 if(tight){p.ln(-d,0,0.5,0,'#c9a26b',0.03);p.poly([[0.5,-0.04],[0.6,0],[0.5,0.04]],'#ddd',0)}c.lineWidth=0.08}
function shieldT(p,tm,s){s=s||1;p.poly([[-0.26*s,-0.3*s],[0.26*s,-0.3*s],[0.26*s,0.05*s],[0,0.36*s],[-0.26*s,0.05*s]],TC[tm]);
 p.poly([[-0.06*s,-0.22*s],[0.06*s,-0.22*s],[0.06*s,0.18*s],[-0.06*s,0.18*s]],'#f0d58a',0);p.ln(-0.18*s,-0.06*s,0.18*s,-0.06*s,'#f0d58a',0.07*s)}
function roundShield(p,tm,r){p.circ(0,0,r,'#8a5a2b');for(let i=0;i<4;i++)p.ln(-r*0.95+i*r*0.65,-r*0.7,-r*0.95+i*r*0.65,r*0.7,'rgba(60,35,15,.5)',0.02);p.circ(0,0,r*0.35,TC[tm]);p.circ(0,0,r*0.14,'#d6a93a')}
/* personnage générique : o = {s, skin, body, leg, cape, armor, tabard, head, beard, hair, ears, wpn, wr, off} */
function hero(p,tm,o){
 const c=p.c,t=T(),s=o.s||1,lg=MOV?Math.sin(t*12)*0.14:0,br=MOV?Math.abs(Math.sin(t*12))*-0.04:Math.sin(t*2.4)*0.025;
 c.save();c.scale(s,s);
 p.ell(0,0.92,0.55,0.15,'rgba(0,0,0,.32)');
 if(o.cape){const k=Math.sin(t*3)*0.05+(MOV?0.1:0);p.poly([[-0.36,-0.08+br],[0.36,-0.08+br],[0.5+k,0.8],[0,0.86],[-0.5+k,0.8]],o.cape);if(o.ermine){p.rr(-0.4,-0.14+br,0.8,0.16,0.08,'#f7f3ea');for(let i=0;i<4;i++)p.circ(-0.27+i*0.18,-0.06+br,0.025,'#111',0)}}
 p.rr(-0.27,0.48+lg,0.22,0.36,0.08,o.leg||'#4b3a2a');p.rr(0.05,0.48-lg,0.22,0.36,0.08,o.leg||'#4b3a2a');
 p.rr(-0.3,0.76+lg,0.27,0.13,0.05,'#2b1d13');p.rr(0.03,0.76-lg,0.27,0.13,0.05,'#2b1d13');
 if(o.robe){p.poly([[-0.36,-0.05+br],[0.36,-0.05+br],[0.48,0.82],[-0.48,0.82]],o.body)}else p.rr(-0.4,-0.1+br,0.8,0.7,0.3,o.body);
 if(o.armor){p.rr(-0.33,-0.04+br,0.66,0.42,0.18,'#b8c1ca');p.ln(0,-0.02+br,0,0.36+br,'rgba(60,70,80,.5)',0.03);p.c.beginPath();p.c.ellipse(-0.14,0.06+br,0.1,0.06,-0.5,0,7);p.c.fillStyle='rgba(255,255,255,.55)';p.c.fill()}
 if(o.tabard)p.rr(-0.15,-0.02+br,0.3,0.6,0.06,TC[tm]);
 p.rr(-0.4,0.34+br,0.8,0.09,0.03,'#3b2616');p.rr(-0.06,0.33+br,0.12,0.11,0.02,'#d6a93a');
 // bras gauche + objet
 c.save();c.translate(-0.43,0.18+br);if(o.off)o.off(p);c.restore();p.circ(-0.43,0.2+br,0.1,o.skin||SK);
 // tête
 const hy=-0.4+br;
 if(o.ears){p.poly([[-0.32,hy-0.02],[-0.62,hy-0.22],[-0.36,hy+0.12]],o.skin||SK);p.poly([[0.32,hy-0.02],[0.62,hy-0.22],[0.36,hy+0.12]],o.skin||SK)}
 if(o.hair&&o.longHair)p.rr(-0.36,hy-0.2,0.72,0.62,0.25,o.hair);
 p.circ(0,hy,0.36,o.skin||SK);
 c.beginPath();c.ellipse(-0.12,hy-0.18,0.1,0.06,-0.5,0,7);c.fillStyle='rgba(255,255,255,.35)';c.fill();
 p.circ(-0.24,hy+0.12,0.07,'rgba(255,110,110,.35)',0);p.circ(0.24,hy+0.12,0.07,'rgba(255,110,110,.35)',0);
 eyes(p,0,hy-0.02,0.95,o.angry,o.eyeC);
 if(o.nose)p.poly([[0,hy],[0.14,hy+0.16],[0,hy+0.12]],o.skin||SK);
 c.lineWidth=0.05;c.beginPath();if(o.angry)c.arc(0,hy+0.26,0.1,Math.PI*1.15,Math.PI*1.85);else c.arc(0,hy+0.12,0.1,0.25,Math.PI-0.25);c.strokeStyle='#5a2a1a';c.stroke();
 if(o.beard)p.poly([[-0.28,hy+0.08],[0.28,hy+0.08],[0.2,hy+0.45],[0,hy+0.58],[-0.2,hy+0.45]],o.beard);
 if(o.hair&&!o.head)p.c.fillStyle=o.hair,p.c.beginPath(),p.c.arc(0,hy-0.05,0.37,Math.PI*1.05,Math.PI*1.95),p.c.fill();
 if(o.head)HEAD[o.head](p,tm,hy,o);
 // bras droit + arme
 c.save();c.translate(0.43,0.18+br);c.rotate((o.wr||0.25)-1.9*sw());if(o.wpn)o.wpn(p);c.restore();p.circ(0.43,0.2+br,0.1,o.skin||SK);
 c.restore();
}
const HEAD={
 helm(p,tm,y){p.c.beginPath();p.c.arc(0,y-0.02,0.39,Math.PI,0);p.c.lineTo(0.39,y+0.06);p.c.lineTo(-0.39,y+0.06);p.c.closePath();p.c.fillStyle=shadeL(p.c,'#a7b0ba',-0.39,y-0.4,0.78,0.46);p.c.fill();p.c.strokeStyle='#1a1a1a';p.c.stroke();
  p.rr(-0.05,y-0.02,0.1,0.26,0.03,'#8d96a0');const k=Math.sin(T()*4)*0.05;p.poly([[0,y-0.38],[0.12+k,y-0.72],[0.3+k,y-0.62],[0.08,y-0.34]],TC[tm])},
 horns(p,tm,y){p.c.beginPath();p.c.arc(0,y-0.02,0.39,Math.PI,0);p.c.closePath();p.c.fillStyle=shadeL(p.c,'#8d96a0',-0.39,y-0.4,0.78,0.4);p.c.fill();p.c.strokeStyle='#1a1a1a';p.c.stroke();
  p.poly([[-0.34,y-0.12],[-0.62,y-0.52],[-0.5,y-0.62],[-0.26,y-0.24]],'#f1e6c8');p.poly([[0.34,y-0.12],[0.62,y-0.52],[0.5,y-0.62],[0.26,y-0.24]],'#f1e6c8');p.rr(-0.39,y-0.06,0.78,0.08,0.03,TC[tm],0)},
 hood(p,tm,y){p.poly([[-0.42,y+0.22],[-0.38,y-0.2],[0,y-0.6],[0.38,y-0.2],[0.42,y+0.22],[0.28,y-0.1],[-0.28,y-0.1]],TC[tm])},
 witch(p,tm,y){const k=Math.sin(T()*2)*0.06;p.c.beginPath();p.c.ellipse(0,y-0.22,0.6,0.13,0,0,7);p.c.fillStyle=shadeL(p.c,'#3b2457',-0.6,y-0.35,1.2,0.26);p.c.fill();p.c.strokeStyle='#111';p.c.stroke();
  p.poly([[-0.32,y-0.26],[0.32,y-0.26],[0.1+k,y-0.75],[0.35+k*2,y-1.0],[-0.05,y-0.85]],'#3b2457');p.rr(-0.32,y-0.36,0.64,0.1,0.03,TC[tm],0);p.rr(-0.06,y-0.38,0.12,0.12,0.02,'#d6a93a',0)},
 crown(p,tm,y,o){if(o.hair)p.c.fillStyle=o.hair,p.c.beginPath(),p.c.arc(0,y-0.05,0.37,Math.PI*1.05,Math.PI*1.95),p.c.fill();
  p.poly([[-0.3,y-0.24],[0.3,y-0.24],[0.34,y-0.6],[0.17,y-0.42],[0,y-0.66],[-0.17,y-0.42],[-0.34,y-0.6]],'#f2c230');p.circ(0,y-0.36,0.06,'#d22',0);p.circ(-0.18,y-0.32,0.04,'#26d',0);p.circ(0.18,y-0.32,0.04,'#2b6',0)},
 cap(p,tm,y){p.poly([[-0.36,y-0.1],[0.36,y-0.1],[0.1,y-0.55],[0.5,y-0.62]],TC[tm])},
 band(p,tm,y,o){p.c.fillStyle=o.hair;p.c.beginPath();p.c.arc(0,y-0.05,0.37,Math.PI*1.05,Math.PI*1.95);p.c.fill();p.rr(-0.37,y-0.22,0.74,0.09,0.03,TC[tm],0);
  p.rr(0.3,y-0.05,0.12,0.4,0.05,o.hair);p.circ(0.36,y+0.38,0.05,TC[tm],0)},
 elf(p,tm,y,o){p.c.fillStyle=o.hair;p.c.beginPath();p.c.arc(0,y-0.05,0.38,Math.PI*1.0,Math.PI*2.0);p.c.fill();p.rr(-0.38,y-0.05,0.14,0.45,0.05,o.hair);p.rr(0.24,y-0.05,0.14,0.45,0.05,o.hair);p.circ(0.3,y-0.3,0.05,'#4caf50',0)}
};
function dragon(p,tm,o){const c=p.c,t=T(),fl=Math.sin(t*(o.fast?9:6));
 // ailes
 for(const sd of [-1,1]){c.save();c.scale(sd,1);c.rotate(-0.15*fl);p.poly([[0.25,-0.15],[1.15,-0.75-0.15*fl],[1.05,-0.2],[1.2,0.05],[0.85,0.05],[0.9,0.3],[0.3,0.2]],o.wing);
  p.ln(0.3,-0.1,1.12,-0.72-0.15*fl,'rgba(0,0,0,.35)',0.04);p.ln(0.5,0.0,1.02,-0.18,'rgba(0,0,0,.25)',0.03);c.restore()}
 // queue
 const q=Math.sin(t*3)*0.15;c.lineWidth=0.18;c.strokeStyle=shadeL(c,o.body,-0.2,0.2,0.4,0.9);c.beginPath();c.moveTo(0,0.35);c.quadraticCurveTo(0.35+q,0.7,0.05+q,1.0);c.stroke();c.lineWidth=0.06;c.strokeStyle='#1a1a1a';
 p.poly([[0.05+q,0.92],[0.2+q,1.12],[-0.08+q,1.08]],o.wing);
 // corps
 p.circ(0,0.1,0.42,o.body);p.c.beginPath();p.c.ellipse(0,0.18,0.24,0.28,0,0,7);p.c.fillStyle=o.belly;p.c.fill();
 for(let i=0;i<3;i++)p.ln(-0.18,0.05+i*0.11,0.18,0.05+i*0.11,'rgba(120,70,20,.35)',0.03);
 p.circ(-0.36,0.38,0.11,o.body);p.circ(0.36,0.38,0.11,o.body);
 // tête
 const hy=-0.42;p.poly([[-0.12,hy-0.25],[-0.28,hy-0.6],[-0.02,hy-0.32]],'#f1e6c8');p.poly([[0.12,hy-0.25],[0.28,hy-0.6],[0.02,hy-0.32]],'#f1e6c8');
 p.circ(0,hy,0.32,o.body);p.rr(-0.2,hy+0.02,0.4,0.28,0.12,o.body);p.circ(-0.08,hy+0.22,0.03,'#111',0);p.circ(0.08,hy+0.22,0.03,'#111',0);
 eyes(p,0,hy-0.08,0.85,1,'#c40');p.rr(-0.36,hy+0.0,0.08,0.05,0.02,TC[tm],0);
 p.rr(-0.12,-0.02,0.24,0.1,0.03,TC[tm]);p.circ(0,0.03,0.04,'#f2c230',0);
 if(ATK){c.save();c.globalCompositeOperation='lighter';const L=0.5+sw()*0.6;const g=c.createLinearGradient(0,hy+0.3,0,hy+0.3+L);g.addColorStop(0,'rgba(255,240,120,.95)');g.addColorStop(1,'rgba(255,80,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(-0.08,hy+0.3);c.lineTo(0.08,hy+0.3);c.lineTo(0.25,hy+0.3+L);c.lineTo(-0.25,hy+0.3+L);c.fill();c.restore()}
}
function stoneTower(p,tm,w,h,act){const c=p.c;
 p.ell(0,0.9,w*1.15,0.22,'rgba(0,0,0,.35)');
 p.poly([[-w*1.05,0.9],[w*1.05,0.9],[w*0.92,0.45],[-w*0.92,0.45]],'#8d8577');
 p.rr(-w*0.85,-h,w*1.7,h+0.5,0.06,'#b4ab9b');
 c.strokeStyle='rgba(60,50,40,.35)';c.lineWidth=0.025;for(let r=0;r<6;r++){const y=-h+0.12+r*(h+0.4)/6;c.beginPath();c.moveTo(-w*0.85,y);c.lineTo(w*0.85,y);c.stroke();for(let k=0;k<3;k++){const x=-w*0.85+(k+(r%2)*0.5)*w*0.6;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+(h+0.4)/6);c.stroke()}}
 c.lineWidth=0.06;
 for(let i=0;i<4;i++)p.rr(-w*0.95+i*w*0.5,-h-0.22,w*0.32,0.26,0.03,'#a39a8a');
 p.rr(-w*0.95,-h-0.02,w*1.9,0.1,0.03,'#958c7c');
 p.rr(-w*0.22,0.08,w*0.44,0.42,0.18,'#5a3a1e');p.ln(0,0.12,0,0.5,'rgba(0,0,0,.4)',0.03);
 const k=Math.sin(T()*3)*0.05;p.poly([[-w*0.55,-h+0.12],[-w*0.2,-h+0.12],[-w*0.2,-h+0.55],[-w*0.37,-h+0.45+k],[-w*0.55,-h+0.55]],TC[tm]);
 p.poly([[w*0.2,-h+0.12],[w*0.55,-h+0.12],[w*0.55,-h+0.55],[w*0.37,-h+0.45-k],[w*0.2,-h+0.55]],TC[tm]);
 p.circ(-w*0.37,-h+0.3,0.05,'#f2c230',0);p.circ(w*0.37,-h+0.3,0.05,'#f2c230',0);
}
const SPR={
 stag(p,tm){hero(p,tm,{s:0.78,skin:'#82c76b',body:'#6b4a2b',ears:1,head:'cap',angry:1,nose:1,wpn:q=>{q.rr(-0.03,-0.35,0.06,0.35,0.02,'#d9dee3');q.rr(-0.08,-0.02,0.16,0.05,0.02,'#7a4a24')},wr:0.6,
  off:q=>{q.rr(-0.12,-0.05,0.24,0.22,0.06,'#c9a26b');q.circ(0,-0.02,0.04,'#f2c230',0)}})},
 tech(p,tm){hero(p,tm,{body:'#5a6470',armor:1,tabard:1,head:'helm',wpn:q=>sword(q,0.62),off:q=>shieldT(q,tm,1.1)})},
 perc(p,tm){const c=p.c,t=T(),lg=MOV?Math.sin(t*14)*0.12:0;p.ell(0,0.9,0.75,0.16,'rgba(0,0,0,.3)');
  for(const [x,d] of [[-0.45,lg],[-0.2,-lg],[0.25,-lg],[0.5,lg]])p.rr(x-0.06,0.35+d*0.3,0.12,0.5,0.05,'#6b4a2b');
  p.rr(-0.6,-0.15,1.2,0.62,0.3,'#8b5a2b');p.rr(-0.4,-0.13,0.8,0.5,0.12,TC[tm]);p.rr(-0.4,0.2,0.8,0.08,0.02,'#f2c230',0);
  p.c.beginPath();p.c.ellipse(-0.2,0.25,0.25,0.1,0,0,7);p.c.fillStyle='rgba(255,255,255,.25)';p.c.fill();
  const hx=0.55,hy=-0.35-(ATK?sw()*0.15:0);p.rr(hx-0.18,hy-0.15,0.42,0.36,0.15,'#8b5a2b');p.circ(hx+0.22,hy+0.08,0.08,'#c33',0);eyes(p,hx+0.05,hy-0.05,0.6,1);
  c.lineWidth=0.06;for(const sd of [-1,1]){const bx=hx-0.05+sd*0.12;p.ln(bx,hy-0.12,bx+sd*0.25,hy-0.6,'#e8d7b0');p.ln(bx+sd*0.12,hy-0.36,bx+sd*0.32,hy-0.4,'#e8d7b0');p.ln(bx+sd*0.2,hy-0.5,bx+sd*0.08,hy-0.72,'#e8d7b0')}},
 chef(p,tm){const c=p.c,t=T(),lg=MOV?Math.sin(t*8)*0.1:0;p.ell(0,0.9,0.85,0.18,'rgba(0,0,0,.35)');
  p.rr(-0.45,0.4+lg,0.3,0.5,0.12,'#7d9a6a');p.rr(0.15,0.4-lg,0.3,0.5,0.12,'#7d9a6a');
  p.circ(0,0,0.68,'#8fae78');p.rr(-0.55,0.2,1.1,0.3,0.08,'#6b4a2b');p.rr(-0.55,0.2,1.1,0.08,0.03,TC[tm],0);
  p.circ(-0.25,-0.15,0.12,'rgba(255,255,255,.2)',0);
  p.circ(0,-0.62,0.3,'#8fae78');eyes(p,0,-0.66,0.8,1,'#a80');p.poly([[-0.14,-0.5],[-0.1,-0.36],[-0.06,-0.5]],'#fff');p.poly([[0.14,-0.5],[0.1,-0.36],[0.06,-0.5]],'#fff');
  p.circ(-0.7,0.05,0.16,'#8fae78');c.save();c.translate(0.7,0.05);c.rotate(0.3-1.8*sw());club(p,0.8);c.restore();p.circ(0.7,0.05,0.16,'#8fae78')},
 soud(p,tm){const c=p.c;hero(p,tm,{skin:'#a9d18e',body:'#3b2457',robe:1,head:'witch',nose:1,angry:1,hair:'#2b2b2b',longHair:1,wpn:q=>staff(q,0.75,'#7dff6a'),wr:0.15,
  off:q=>{q.circ(0,0,0.08,'#a9d18e')}});
  if(ATK){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const a=T()*5+i*1.6;p.circ(0.45+Math.cos(a)*0.25,-0.75+Math.sin(a)*0.25,0.05,'#b87cff',0)}c.restore()}},
 anal(p,tm){hero(p,tm,{body:'#6b4a2b',head:'hood',hair:'#6b3a1e',cape:TD[tm],wr:1.3,
  wpn:q=>{q.c.save();q.c.rotate(-1.3);q.rr(-0.05,-0.1,0.6,0.1,0.03,'#7a4a24');q.ln(0.45,-0.3,0.45,0.2,'#5a3a1a',0.07);q.c.lineWidth=0.02;q.ln(0.45,-0.3,0.2-(ATK?0:0.1),-0.05,'#eee');q.ln(0.45,0.2,0.2-(ATK?0:0.1),-0.05,'#eee');q.c.lineWidth=0.06;q.c.restore()}})},
 corn(p,tm){hero(p,tm,{body:'#3e6b3a',skin:'#f5d6b0',ears:1,head:'elf',hair:'#f2d16b',longHair:1,cape:TC[tm],wr:0,
  off:q=>{q.c.save();q.c.rotate(-0.1);bow(q,ATK?1-sw():0.3);q.c.restore()},wpn:q=>{q.rr(-0.05,-0.15,0.1,0.35,0.04,'#7a4a24');for(let i=0;i<3;i++)q.ln(-0.03+i*0.03,-0.15,-0.03+i*0.03,-0.32,'#ddd',0.025)}})},
 logp(p,tm){const c=p.c;hero(p,tm,{s:0.95,body:'#6b4a2b',leg:'#4b3a2a',head:'helm',beard:'#e0782a',angry:1,wr:-0.3,
  wpn:q=>{q.circ(0,-0.15,0.2,'#2a2a2a');q.circ(-0.06,-0.21,0.05,'rgba(255,255,255,.4)',0);q.ln(0.1,-0.3,0.2,-0.45,'#c9a26b',0.04);if(Math.sin(T()*25)>0)q.circ(0.2,-0.47,0.06,'#ffd400',0)},
  off:q=>{q.rr(-0.14,-0.1,0.28,0.32,0.05,'#8a5a2b');q.ln(-0.14,0,0.14,0,'#3b2616',0.04)}})},
 dron(p,tm){const c=p.c,t=T(),fl=Math.sin(t*10);
  for(const sd of [-1,1]){c.save();c.scale(sd,1);c.rotate(0.3*fl);p.poly([[0.2,-0.1],[0.95,-0.55],[1.05,-0.25],[0.9,0.05],[0.75,0.15],[0.3,0.2]],'#c79b5a');for(let i=0;i<3;i++)p.ln(0.4+i*0.18,0.05,0.65+i*0.15,-0.35,'rgba(90,60,25,.5)',0.03);c.restore()}
  p.circ(0,0.25,0.38,'#c79b5a');p.rr(-0.2,0.1,0.4,0.12,0.04,TC[tm],0);p.poly([[0.0,0.55],[0.18,0.95],[-0.1,0.95]],'#a8783a');
  p.circ(0,-0.25,0.3,'#f4f1e6');eyes(p,0,-0.3,0.75,1,'#b8860b');p.poly([[-0.1,-0.15],[0.1,-0.15],[0,0.08]],'#f2b705')},
 sond(p,tm){const c=p.c,t=T();c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,0.9);g.addColorStop(0,tm?'rgba(255,150,90,.9)':'rgba(120,200,255,.9)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,0.9,0,7);c.fill();
  for(let i=0;i<4;i++){const a=t*4+i*1.57;p.circ(Math.cos(a)*0.55,Math.sin(a)*0.55+0.3,0.07,'rgba(255,255,220,.8)',0)}c.restore();
  p.circ(0,0,0.38,tm?'#ffd9b0':'#d7f0ff');eyes(p,0,-0.03,0.6,0);p.c.beginPath();p.c.arc(0,0.12,0.06,0,Math.PI);p.c.strokeStyle='#333';p.c.lineWidth=0.04;p.c.stroke()},
 cond(p,tm){const c=p.c,t=T(),rl=MOV?t*6:0;p.ell(0.1,0.9,0.7,0.15,'rgba(0,0,0,.3)');
  c.save();c.translate(0.25,0.35);p.rr(-0.42,-0.42,0.84,0.84,0.2,'#8a5a2b');for(const y of [-0.25,0.25])p.rr(-0.42,y-0.05,0.84,0.1,0.02,'#555');p.c.save();p.c.rotate(rl);p.ln(-0.3,0,0.3,0,'rgba(0,0,0,.25)',0.04);p.c.restore();
  c.fillStyle='#fff';c.font='bold 0.25px serif';c.textAlign='center';c.fillText('☠',0,0.08);p.ln(0.2,-0.42,0.35,-0.7,'#c9a26b',0.04);if(Math.sin(t*25)>0)p.circ(0.36,-0.72,0.08,'#ffd400',0);c.restore();
  c.save();c.translate(-0.4,0.05);hero(p,tm,{s:0.55,skin:SK,body:'#5a3a1e',head:'cap',beard:'#f4f1e6',nose:1,angry:1});c.restore()},
 ampl(p,tm){hero(p,tm,{s:1.05,skin:'#a7b86f',body:'#4a4f57',armor:1,angry:1,head:'horns',beard:null,wr:0.3,wpn:q=>hammer(q,0.85,1),off:q=>{q.circ(0,0,0.12,'#a7b86f')}});
  p.poly([[-0.1,-0.13],[-0.06,0.0],[-0.02,-0.13]],'#fff');p.poly([[0.1,-0.13],[0.06,0.0],[0.02,-0.13]],'#fff')},
 tesl(p,tm,t){const c=p.c;stoneTower(p,tm,0.55,0.9);const fy=-1.45+Math.sin(T()*2.5)*0.07;
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,fy,0,0,fy,0.55);g.addColorStop(0,'rgba(190,120,255,.9)');g.addColorStop(1,'rgba(190,120,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,fy,0.55,0,7);c.fill();c.restore();
  p.poly([[0,fy-0.32],[0.18,fy],[0,fy+0.32],[-0.18,fy]],'#b87cff');p.poly([[0,fy-0.32],[0.05,fy],[0,fy+0.32],[-0.06,fy]],'rgba(255,255,255,.45)',0);
  c.fillStyle='rgba(200,150,255,.8)';c.font='0.2px serif';c.textAlign='center';c.fillText('ᚱ ᛟ ᚨ',0,-0.3)},
 cafe(p,tm,t){const c=p.c;p.ell(0,0.9,1,0.2,'rgba(0,0,0,.35)');
  p.rr(-0.85,-0.3,1.7,1.15,0.04,'#efe2c4');for(const x of [-0.85,-0.3,0.3,0.79])p.rr(x,-0.3,0.08,1.15,0.01,'#5a3a1e',0);p.rr(-0.85,0.2,1.7,0.07,0.01,'#5a3a1e',0);
  p.poly([[-1,-0.25],[1,-0.25],[0.55,-0.95],[-0.55,-0.95]],'#8b3a2a');for(let i=0;i<4;i++)p.ln(-0.85+i*0.1,-0.3-i*0.17,0.85-i*0.1,-0.3-i*0.17,'rgba(0,0,0,.25)',0.03);
  p.rr(0.4,-1.2,0.22,0.45,0.03,'#7a6f63');for(let i=0;i<3;i++){const q=(T()*0.5+i/3)%1;c.globalAlpha=0.5*(1-q);p.circ(0.51+Math.sin(q*6)*0.12,-1.3-q*0.7,0.1+q*0.15,'#ddd',0);c.globalAlpha=1}
  p.rr(-0.18,0.35,0.36,0.5,0.15,'#5a3a1e');p.rr(-0.65,-0.15,0.3,0.28,0.04,'#ffd77a');p.rr(0.35,-0.15,0.3,0.28,0.04,'#ffd77a');
  p.ln(-0.95,-0.05,-0.6,-0.05,'#3b2616',0.05);p.rr(-1.05,-0.02,0.34,0.3,0.05,TC[tm]);c.fillStyle='#fff';c.font='bold 0.2px serif';c.textAlign='center';c.fillText('🍺',-0.88,0.21)},
 ball(p,tm){dragon(p,tm,{body:tm?'#b3402a':'#2f5fb3',belly:'#f0c987',wing:tm?'#7a2416':'#1f3f7a'})},
 pate(p,tm){dragon(p,tm,{body:'#d1792a',belly:'#ffe0a3',wing:'#a85412',fast:1})},
 cari(p,tm){hero(p,tm,{s:1.05,body:'#7a1f2b',cape:'#b0202f',ermine:1,armor:1,head:'crown',hair:'#d9d4c8',beard:'#d9d4c8',angry:1,wr:0.2,wpn:q=>hammer(q,0.85,1),off:q=>{q.circ(0,0,0.1,SK)}})},
 qual(p,tm){const c=p.c;hero(p,tm,{body:'#7a5a3a',head:'band',hair:'#8b4a2b',wr:-0.5,
  wpn:q=>{const a=T()*(ATK?20:6);q.c.save();q.c.translate(0,-0.35);q.c.rotate(a);q.ln(0,0,0.3,0,'#c9a26b',0.03);q.circ(0.32,0,0.07,'#888');q.c.restore();q.ln(0,0,0,-0.35,'#c9a26b',0.03)}})},
 comm(p,tm){hero(p,tm,{body:'#6b4a2b',head:'horns',beard:'#c97a2a',angry:1,wpn:q=>axe(q,0.6),off:q=>roundShield(q,tm,0.28)})},
 four(p,tm,t){const c=p.c;p.ell(0,0.9,1,0.2,'rgba(0,0,0,.35)');
  p.poly([[-0.85,0.85],[0.85,0.85],[0.65,0.1],[-0.65,0.1]],'#8d8577');p.rr(-0.75,-0.1,1.5,0.25,0.05,'#a39a8a');
  c.fillStyle='rgba(255,120,40,.8)';c.font='0.22px serif';c.textAlign='center';c.fillText('ᛟ ᚦ ᛟ',0,0.55);
  p.rr(-0.5,-0.35,1,0.28,0.08,'#3a3a3a');
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const q=(T()*1.6+i/5)%1,x=(i-2)*0.17+Math.sin(T()*7+i)*0.04;const g=c.createRadialGradient(x,-0.45-q*0.7,0,x,-0.45-q*0.7,0.32*(1-q)+0.05);g.addColorStop(0,'rgba(255,230,120,.9)');g.addColorStop(1,'rgba(255,60,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,-0.45-q*0.7,0.35,0,7);c.fill()}c.restore();
  p.rr(-0.75,-0.05,0.22,0.12,0.02,TC[tm],0);p.rr(0.53,-0.05,0.22,0.12,0.02,TC[tm],0)},
 gene(p,tm,t){const c=p.c;p.ell(0,0.9,0.9,0.18,'rgba(0,0,0,.3)');p.circ(-0.55,0.55,0.25,'#6b4a2b');p.circ(0.55,0.55,0.25,'#6b4a2b');p.circ(-0.55,0.55,0.07,'#3b2616',0);p.circ(0.55,0.55,0.07,'#3b2616',0);
  p.rr(-0.75,0.2,1.5,0.25,0.05,'#8a5a2b');p.rr(-0.12,-0.6,0.24,1.0,0.05,'#7a4a24');
  const pull=ATK?0:0.15;c.lineWidth=0.1;c.beginPath();c.moveTo(-0.85,-0.2);c.quadraticCurveTo(0,-0.75,0.85,-0.2);c.strokeStyle='#6b3e1e';c.stroke();c.lineWidth=0.025;
  p.ln(-0.85,-0.2,0,-0.05+pull,'#eee');p.ln(0.85,-0.2,0,-0.05+pull,'#eee');c.lineWidth=0.06;if(!ATK){p.rr(-0.035,-0.9,0.07,0.85,0.02,'#c9a26b');p.poly([[-0.09,-0.9],[0,-1.08],[0.09,-0.9]],'#cfd5db')}
  p.ln(0.6,0.2,0.6,-0.55,'#5a3a1a',0.04);p.poly([[0.6,-0.55],[0.95,-0.45],[0.6,-0.35]],TC[tm],0)},
 esd(p){const c=p.c;p.circ(0,0,0.85,'#2a1450');c.save();c.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const a=i*0.785;p.ln(Math.cos(a)*0.15,Math.sin(a)*0.15,Math.cos(a)*0.7,Math.sin(a)*0.7,'#c08cff',0.08)}c.restore();p.poly([[0,-0.45],[0.12,-0.12],[0.45,0],[0.12,0.12],[0,0.45],[-0.12,0.12],[-0.45,0],[-0.12,-0.12]],'#f0e0ff')},
 brou(p){const c=p.c;p.circ(0,0,0.85,'#123a5a');c.lineWidth=0.08;for(let i=0;i<6;i++){c.save();c.rotate(i*1.047);p.ln(0,0,0,-0.62,'#d8f4ff');p.ln(0,-0.38,0.14,-0.52,'#d8f4ff');p.ln(0,-0.38,-0.14,-0.52,'#d8f4ff');c.restore()}p.circ(0,0,0.1,'#fff',0)},
 foud(p){const c=p.c;p.circ(0,0,0.85,'#3a1a10');c.save();c.globalCompositeOperation='lighter';p.poly([[0.1,0.1],[0.7,-0.75],[0.35,0.2]],'rgba(255,150,40,.7)',0);p.poly([[-0.1,0.0],[0.45,-0.8],[0.15,0.15]],'rgba(255,210,80,.7)',0);c.restore();p.circ(-0.1,0.2,0.36,'#6b4a3a');p.circ(-0.22,0.1,0.08,'#4a3328',0);p.circ(0.05,0.3,0.06,'#4a3328',0);p.circ(-0.1,0.35,0.05,'#ff8a2a',0)},
 serr(p){const c=p.c;p.circ(0,0,0.85,'#4a2a10');c.save();c.rotate(-0.5);p.poly([[-0.55,-0.08],[0.3,-0.2],[0.55,-0.42],[0.55,0.42],[0.3,0.2],[-0.55,0.08]],'#f2c230');p.rr(-0.62,-0.1,0.12,0.2,0.04,'#c9a26b');p.ln(-0.3,0.1,0.2,0.3,'#8b3a2a',0.06);c.restore()},
 blin(p){const c=p.c;p.circ(0,0,0.85,'#2a3a6a');c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,-0.1,0,0,-0.1,0.8);g.addColorStop(0,'rgba(255,240,180,.8)');g.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=g;c.fillRect(-0.85,-0.85,1.7,1.7);c.restore();
  c.lineWidth=0.06;c.beginPath();c.ellipse(0,-0.58,0.3,0.08,0,0,7);c.strokeStyle='#ffe680';c.stroke();p.poly([[0,-0.4],[0.4,-0.25],[0.35,0.2],[0,0.55],[-0.35,0.2],[-0.4,-0.25]],'#f4f1e6');p.ln(0,-0.25,0,0.35,'#d6a93a',0.08);p.ln(-0.2,-0.05,0.2,-0.05,'#d6a93a',0.08)},
 chau(p){const c=p.c;p.circ(0,0,0.85,'#4a1a0a');p.poly([[-0.12,-0.55],[0.12,-0.55],[0.12,-0.25],[0.38,0.05],[0.3,0.5],[-0.3,0.5],[-0.38,0.05],[-0.12,-0.25]],'#cfe4ef');p.poly([[-0.33,0.12],[0.33,0.12],[0.28,0.46],[-0.28,0.46]],'#ff6a1a',0);
  p.rr(-0.14,-0.65,0.28,0.12,0.03,'#8a5a2b');c.save();c.globalCompositeOperation='lighter';p.circ(0,-0.78,0.12,'rgba(255,200,60,.9)',0);c.restore()},
 dej(p){const c=p.c;p.circ(0,0,0.85,'#1f4a2a');p.circ(0,0.15,0.42,'#e03a4a');p.rr(-0.12,-0.5,0.24,0.32,0.05,'#e03a4a');p.rr(-0.16,-0.62,0.32,0.14,0.04,'#8a5a2b');
  c.beginPath();c.ellipse(-0.14,0.0,0.1,0.16,-0.4,0,7);c.fillStyle='rgba(255,255,255,.5)';c.fill();c.fillStyle='#fff';c.font='bold 0.36px serif';c.textAlign='center';c.fillText('♥',0.02,0.3)},
 tP(p,tm,t,act){stoneTower(p,tm,0.62,0.85);const c=p.c;c.save();c.translate(0,-1.25);if(act!==false)hero(p,tm,{s:0.42,body:'#3e6b3a',head:'hood',off:q=>{q.c.save();q.c.rotate(-0.1);bow(q,ATK?1-sw():0.2);q.c.restore()}});c.restore()},
 tK(p,tm,t,act){const c=p.c;stoneTower(p,tm,0.85,0.75);
  for(const sd of [-1,1]){c.save();c.translate(sd*0.95,0);p.rr(-0.22,-1.15,0.44,1.6,0.04,'#a89f8f');for(let i=0;i<2;i++)p.rr(-0.22+i*0.27,-1.32,0.17,0.2,0.02,'#a39a8a');p.poly([[-0.25,-1.3],[0.25,-1.3],[0,-1.75]],'#3a4a7a');p.ln(0,-1.75,0,-2.0,'#5a3a1a',0.04);p.poly([[0,-2.0],[0.3,-1.92],[0,-1.84]],TC[tm],0);c.restore()}
  c.save();c.translate(0,-1.2);hero(p,tm,{s:0.55,body:'#7a1f2b',cape:'#b0202f',ermine:1,head:'crown',hair:'#d9d4c8',beard:'#d9d4c8',angry:!!act});c.restore();
  if(!act){c.fillStyle='#fff';c.font='bold 0.3px Rubik';c.textAlign='center';const q=T()%2/2;c.globalAlpha=1-q;c.fillText('z',0.45+q*0.3,-1.9-q*0.5);c.globalAlpha=1}}
};
const NOFLIP={tesl:1,cafe:1,four:1,gene:1,tP:1,tK:1};
const SIZE={stag:0.62,tech:0.82,perc:0.95,chef:1.2,soud:0.85,anal:0.82,corn:0.85,logp:0.82,dron:0.9,sond:0.5,cond:0.85,ampl:1.25,tesl:1.1,cafe:1.05,ball:1.3,pate:0.95,cari:1.0,qual:0.72,comm:0.74,four:1.0,gene:0.95,tP:1.5,tK:1.85};
function drawK(c,k,tm,t,x,y,s,act,mv,fx,atk){MOV=!!mv;ATK=atk||0;c.save();c.translate(x,y);c.scale(s*(fx||1),s);c.lineJoin='round';c.lineCap='round';c.lineWidth=0.08;try{SPR[k](P(c),tm,t,act)}catch(e){}c.restore();MOV=false;ATK=0}
const ICONS={};
function icon(k){if(ICONS[k])return ICONS[k];const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');
 const cs=C[k].c,tier=cs>=7?'#7d4bd6':cs>=5?'#c48a1c':cs>=3?'#1f7a52':'#3d6b80';const g=c.createRadialGradient(48,34,4,48,48,70);g.addColorStop(0,mix(tier,0.35));g.addColorStop(1,mix(tier,-0.55));c.fillStyle=g;c.fillRect(0,0,96,96);
 c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<96;i+=12)c.fillRect(i,0,1,96);
 c.strokeStyle='rgba(224,164,60,.25)';c.lineWidth=2;c.beginPath();c.moveTo(0,70);c.lineTo(30,70);c.lineTo(45,85);c.lineTo(96,85);c.stroke();
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(48,84,26,6,0,0,7);c.fill();drawK(c,k,0,0.3,48,C[k].ty=='s'?48:50,C[k].ty=='s'?44:36);return ICONS[k]=cv.toDataURL()}

/* ================= FICHES DE CARTES ================= */
const INFO={
 stag:['Nuée pas chère','Gros tanks lents (Ogre, Troll), Sorcière','Étincelle arcanique, Bombardier nain, Tour de mage'],
 tech:['Combattant polyvalent','Lutins, Gnome artificier, Rennes de guerre','Griffon et Feux follets (il ne touche pas l\'air), Ogre'],
 perc:['Attaque rapide des tours','Tours laissées sans défense','Lutins, Garde, Tour de mage (qui les détourne), Givre'],
 chef:['Tank : encaisse pour les autres','Absorber les tirs des tours pendant que le soutien frappe','Sorcière, Lutins, Autel de feu, Taverne'],
 soud:['Anti-tank','Ogre, Troll, Roi, bâtiments','Lutins et Feux follets (sa malédiction repart à zéro à chaque cible)'],
 anal:['Soutien à distance sol-air','Griffon, Feux follets, Garde','Météore, Lutins au contact, Rennes qui passent derrière'],
 corn:['Tireur d\'élite','Arbalétrière, Tour de mage, toute cible isolée','Nuées (Lutins, Feux follets), Étincelle arcanique'],
 logp:['Dégâts de zone au sol','Lutins, Taverne, Mercenaires, groupes au sol','Volants (il ne touche pas l\'air), Archer elfe'],
 dron:['Volant de soutien','Garde, Ogre, Rennes : tout le corps à corps','Arbalétrière, Frondeuses, Tour de mage, tours'],
 sond:['Nuée volante','Ogre, Troll, corps à corps','Étincelle arcanique, Dragonnet, Tour de mage'],
 cond:['Kamikaze anti-bâtiment','Tour de mage, Taverne, tour déjà entamée','Garde, Lutins, Étincelle : il saute avant d\'arriver'],
 ampl:['Tank de combat','Garde, troupes au sol isolées','Sorcière, Griffon, Feux follets (il ne touche pas l\'air)'],
 tesl:['Défense de zone','Rennes, Troll, Gnome (elle les détourne), Griffon','Météore, Archer elfe, Ogre'],
 cafe:['Usine à lutins','Pression continue, défense contre les tanks','Gnome artificier, Rennes, Météore'],
 esd:['Petit sort anti-nuée','Lutins, Feux follets, Gnome','Tout ce qui a plus de 175 PV'],
 brou:['Contrôle','Stopper des Rennes ou un Troll, casser la malédiction de la Sorcière','Ne tue rien seul : à enchaîner avec des dégâts'],
 foud:['Gros sort de dégâts','Arbalétrière et Archer groupés, bâtiments, achever une tour','Cher : à garder pour punir un mauvais placement'],
 serr:['Accélérateur','Une poussée de 2 ou 3 troupes','Inutile sans troupes à booster'],
 blin:['Protection','Protéger une nuée d\'une Étincelle, sauver un soutien fragile','Ne soigne pas, le bouclier part vite sous les gros coups'],
 ball:['Tank volant anti-bâtiment','Tours mal défendues, adversaires sans défense aérienne','Arbalétrière, Frondeuses, Tour de mage, Autel de feu'],
 pate:['Dégâts de zone aériens','Nuées au sol et en l\'air, Mercenaires, Lutins','Frondeuses, Arbalétrière, Tour de mage'],
 cari:['Tank à dégâts de zone','Nuées au sol, Lutins, Mercenaires','Sorcière, Autel de feu, volants (il ne touche pas l\'air)'],
 qual:['Soutien à distance pas cher','Volants, Dragon de siège, Griffon','Étincelle arcanique, Bombe incendiaire, Dragonnet'],
 comm:['Groupe de choc au sol','Tanks, Garde, troupes isolées','Bombardier nain, Roi au marteau, Bombe incendiaire'],
 four:['Défense anti-tank','Ogre, Troll, Dragon de siège, Roi','Nuées (Lutins, Feux follets, Mercenaires), Givre'],
 gene:['Petite défense pas chère','Rennes, Troll, Gnome (elle les détourne), troupes au sol','Volants (elle ne tire pas en l\'air), Météore'],
 chau:['Sort de dégâts moyen','Soutiens groupés, Frondeuses, Arbalétrière','Tanks : dégâts trop faibles pour eux'],
 dej:['Soin','Faire tenir une poussée, sauver Mercenaires ou soutiens','Ne marche pas sur les tours, inutile sans troupes']
};
const spdL=v=>v<0.8?'Lente':v<1.3?'Moyenne':v<1.8?'Rapide':'Très rapide';
const frn=v=>String(v).replace('.',',');
function statRows(k){const s=C[k],R=[];
 if(s.ty=='s'){R.push(['Rayon',frn(s.rad)+' cases']);if(s.dmg)R.push(['Dégâts',s.dmg+' (35 % sur les tours)']);if(s.stun)R.push(['Étourdit',frn(s.stun)+' s (moitié sur les tours)']);if(s.boost)R.push(['Boost','+35 % vitesse et cadence, '+s.boost+' s']);if(s.shield)R.push(['Bouclier',s.shield+' PV par allié']);return R}
 R.push(['Points de vie',s.hp+(s.cnt?' × '+s.cnt:'')]);
 if(s.dmg){R.push(['Dégâts par coup',s.dmg+(s.ramp?' au départ, jusqu\'à ×7 en chauffe':'')+(s.kam?' en explosion':'')]);
  if(!s.kam)R.push(['Dégâts / seconde',Math.round(s.dmg/s.hs)+(s.cnt?' × '+s.cnt:'')]);
  R.push(['Cadence',s.kam?'une seule fois':'1 coup toutes les '+frn(s.hs)+' s']);R.push(['Portée',s.rng<1.5?'Corps à corps':frn(s.rng)+' cases']);
  R.push(['Cible',s.tb?'Bâtiments seulement':s.ha?'Sol et air':'Sol seulement'])}
 if(s.spl)R.push(['Zone',frn(s.spl)+' cases de rayon']);
 if(s.spd)R.push(['Vitesse',spdL(s.spd)]);
 R.push(['Type',s.fly?'Volant':s.ty=='b'?'Bâtiment fixe':'Au sol']);
 if(s.life)R.push(['Durée de vie',s.life+' s']);if(s.spawn)R.push(['Produit','1 stagiaire toutes les '+frn(s.si)+' s']);
 return R}
function bars(k){const s=C[k];if(s.ty=='s')return'';const n=s.cnt||1;
 const B=[['PV',s.hp*n/3400],['Dégâts/s',s.dmg&&!s.kam?s.dmg/s.hs*n/190:s.kam?1:0],['Portée',s.dmg?Math.max(0.08,s.rng/6.5):0],['Vitesse',(s.spd||0)/2.1]];
 return '<div class="bars">'+B.map(([l,v])=>`<div class="bar"><span>${l}</span><i><b style="width:${Math.min(100,Math.round(v*100))}%"></b></i></div>`).join('')+'</div>'}
function openFiche(k){if(cur=='game')return;const s=C[k],I=INFO[k],deck=CL.deck||[];
 const cmb=COMBOS.filter(c=>c.a.includes(k));
 $('#fBox').innerHTML=`<div class="fh"><img src="${icon(k)}" alt=""><div><div class="fn bung">${esc(s.n)}</div><div class="muted">${s.fly?'Volant':TYL[s.ty]}${s.cnt?' ×'+s.cnt:''} · <span class="cost">${s.c}</span> mana</div><p style="margin:6px 0 0">${esc(s.d)}</p></div></div>
 ${bars(k)}<table class="st">${statRows(k).map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
 <div class="fr"><b>Rôle</b> ${esc(I[0])}</div><div class="fr good"><b>Bon contre</b> ${esc(I[1])}</div><div class="fr bad"><b>Faible contre</b> ${esc(I[2])}</div>
 ${cmb.map(c=>`<div class="combo${c.a.every(x=>deck.includes(x))?' on':''}"><b>${esc(c.n)}</b> · ${esc(c.d)}${c.a.every(x=>deck.includes(x))?' · actif dans ton deck':''}</div>`).join('')}
 <button class="btn" id="fX" style="width:100%;margin-top:10px">Fermer</button>`;
 $('#fiche').classList.add('on');$('#fX').onclick=()=>$('#fiche').classList.remove('on')}
$('#fiche').onclick=e=>{if(e.target.id=='fiche')$('#fiche').classList.remove('on')};
function renderCat(){
 const order=IDS.slice().sort((a,b)=>C[a].c-C[b].c);
 $('#catG').innerHTML=order.map(k=>`<button class="mini" data-f="${k}"><span class="cost">${C[k].c}</span><img src="${icon(k)}" alt="">${esc(C[k].n)}</button>`).join('');
 $('#catC').innerHTML=COMBOS.map(c=>`<div class="combo"><b>${esc(c.n)}</b> · ${esc(c.d)}</div>`).join('');
}
document.addEventListener('click',e=>{if(cur=='game')return;const b=e.target.closest('[data-f]');if(b){e.stopPropagation();openFiche(b.dataset.f)}},true);

/* ================= AUDIO ================= */
const AU={ctx:null,on:store.snd!==false,last:{},
 init(){if(this.ctx){if(this.ctx.state=='suspended')this.ctx.resume().catch(()=>{});return}
  try{const A=window.AudioContext||window.webkitAudioContext;this.ctx=new A();this.m=this.ctx.createGain();this.m.gain.value=this.on?0.5:0;this.m.connect(this.ctx.destination);
   this.mg=this.ctx.createGain();this.mg.gain.value=0.32;this.mg.connect(this.m);
   const len=this.ctx.sampleRate;this.nb=this.ctx.createBuffer(1,len,len);const d=this.nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
   this.startMusic()}catch(e){this.ctx=null}},
 set(on){this.on=on;store.snd=on;save();if(this.m)this.m.gain.value=on?0.5:0},
 tone(f,d,type,v,f2,when,dest){if(!this.ctx)return;const t=when||this.ctx.currentTime;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v||0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(dest||this.m);o.start(t);o.stop(t+d+0.02)},
 noise(d,v,fc,when,dest,type){if(!this.ctx)return;const t=when||this.ctx.currentTime;const s=this.ctx.createBufferSource();s.buffer=this.nb;const f=this.ctx.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=fc||2000;const g=this.ctx.createGain();g.gain.setValueAtTime(v||0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);s.connect(f);f.connect(g);g.connect(dest||this.m);s.start(t,Math.random()*0.5);s.stop(t+d+0.02)},
 sfx(n){if(!this.ctx||!this.on)return;const tn=now();if(this.last[n]&&tn-this.last[n]<70)return;this.last[n]=tn;const T=this.ctx.currentTime;
  switch(n){
   case'deploy':this.tone(300,0.12,'square',0.12,700);break;
   case'shot':this.noise(0.08,0.12,3000,0,0,'highpass');break;
   case'hit':this.noise(0.07,0.12,900);break;
   case'zap':this.tone(1200,0.25,'sawtooth',0.12,120);this.noise(0.2,0.2,4000,0,0,'highpass');break;
   case'boom':this.noise(0.6,0.5,500);this.tone(120,0.5,'sine',0.4,40);break;
   case'jam':for(let i=0;i<6;i++)this.tone(400+(i%2)*300,0.08,'square',0.08,0,T+i*0.07);break;
   case'slurp':this.tone(200,0.3,'triangle',0.2,700);break;
   case'shield':[660,880,1100].forEach((f,i)=>this.tone(f,0.25,'triangle',0.12,0,T+i*0.06));break;
   case'pop':this.tone(500,0.1,'sine',0.25,250);break;
   case'tower':this.noise(1,0.6,400);this.tone(90,0.9,'sine',0.5,30);[523,392,330,262].forEach((f,i)=>this.tone(f,0.18,'square',0.1,0,T+0.3+i*0.12));break;
   case'emo':this.tone(700,0.08,'sine',0.25,1000);this.tone(1000,0.1,'sine',0.2,1300,T+0.08);break;
   case'click':this.tone(800,0.04,'square',0.06);break;
   case'win':[523,659,784,1047,784,1047].forEach((f,i)=>this.tone(f,0.22,'square',0.14,0,T+i*0.13));break;
   case'lose':[392,370,349,330].forEach((f,i)=>this.tone(f,0.35,'sawtooth',0.1,0,T+i*0.3));break;
  }},
 // musique chiptune : progression la mineur, tempo qui monte en fin de match
 startMusic(){const self=this;let step=0,next=this.ctx.currentTime+0.1;
  const prog=[[50,53,57],[48,52,55],[46,50,53],[45,49,52]];
  const mel=[74,0,76,77,76,0,74,72,74,0,69,0,72,74,0,0, 77,0,76,74,72,0,74,76,77,79,77,76,74,0,0,0];
  const mf=n=>440*Math.pow(2,(n-69)/12);
  setInterval(()=>{if(!self.ctx||!self.on)return;const tempo=self.fast?168:(self.calm?112:136);const sp=60/tempo/4;
   while(next<self.ctx.currentTime+0.25){const bar=Math.floor(step/16)%4,s=step%16,ch=prog[bar],d=self.mg;
    if(s%2==0)self.tone(mf(ch[0]-12),sp*1.8,'triangle',0.35,0,next,d);
    self.tone(mf(ch[s%3]+12),sp*1.2,'triangle',0.09,0,next,d);
    if(!self.calm){if(s%8==0)self.tone(150,0.12,'sine',0.5,40,next,d);if(s%8==4)self.noise(0.1,0.18,3000,next,d);if(s%2==1)self.noise(0.03,0.06,8000,next,d,'highpass');
     const m=mel[step%32];if(m)self.tone(mf(m),sp*1.8,bar%2?'square':'triangle',bar%2?0.05:0.1,0,next,d)}
    next+=sp;step++}},60)}
};

/* ================= RÉSEAU ================= */
const NET={mode:null,send(){},code:''};
function loadScript(src){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
const timeout=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function openRoom(code){
 const room=await timeout(window.claude.use('room'),15000);if(!room)throw new Error('room');
 const r=await room.join('cf-'+code.toLowerCase());
 r.on('m',msg=>{if(msg.sameTab)return;onNet(msg.data)},e=>{toast('Connexion perdue ('+e.code+')')});
 NET.send=m=>{r.emit('m',m).catch(()=>{})};NET.mode='room';
}
async function openPeer(code,host){
 await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js');
 const id='champfort-cem-'+code.toLowerCase();
 const opened=pr=>new Promise((res,rej)=>{pr.on('open',res);pr.on('error',rej);setTimeout(()=>rej(new Error('timeout')),12000)});
 if(host){const peer=new Peer(id);let conns=[];await opened(peer);
  peer.on('connection',c=>{conns.push(c);c.on('data',onNet);c.on('close',()=>conns=conns.filter(x=>x!==c))});
  NET.send=m=>conns.forEach(c=>{if(c.open)c.send(m)});
 }else{const peer=new Peer();await opened(peer);const c=peer.connect(id,{reliable:true});
  await new Promise((res,rej)=>{c.on('open',res);c.on('error',rej);setTimeout(()=>rej(new Error('timeout')),12000)});
  c.on('data',onNet);c.on('close',()=>toast("Connexion à l'hôte perdue"));NET.send=m=>{if(c.open)c.send(m)}}
 NET.mode='peer';
}
async function connect(code,host){
 NET.code=code;
 if(location.hostname=='localhost'&&window.BroadcastChannel){const bc=new BroadcastChannel('cf-'+code);bc.onmessage=e=>onNet(e.data);NET.send=m=>bc.postMessage(m);NET.mode='bc';return true}$('#netInfo').textContent='Connexion…';
 if(window.claude&&window.claude.use){try{await openRoom(code);return true}catch(e){}}
 try{await openPeer(code,host);return true}catch(e){
  $('#netInfo').textContent='';toast(window.claude?"Connexion impossible : la page doit être partagée avec toi avec le droit d'interagir.":'Connexion impossible (réseau ou code).',5000);return false}
}
function onNet(m){if(!m||typeof m!='object')return;if(HOST){if(m.f&&HOSTT[m.t])hostRecv(m)}else if(CLT[m.t])clientRecv(m)}
const HOSTT={hi:1,deck:1,play:1,emo:1},CLT={ros:1,st:1,E:1};
function toHost(m){m.f=PID;if(HOST)hostRecv(m);else NET.send(m)}
function bcast(m){m.h=PID;clientRecv(m);if(NET.mode&&NET.mode!='local')NET.send(m)}

/* ================= HÔTE ================= */
let HOST=null;
function mkHost(code,local){
 HOST={code,local,cfg:{mode:'1v1',dm:'draft',bots:true},pl:[{p:PID,n:myName(),tm:0}],ph:'lobby',match:null,decks:{},sim:null,mid:0,tour:null,res:null,emoT:{},seen:{}};
 HOST.rosI=setInterval(sendRos,1000);
}
function autoTeam(){const n=[0,1].map(t=>HOST.pl.filter(p=>p.tm==t).length);return n[0]<=n[1]?0:1}
function hostRecv(m){
 const H_=HOST;H_.seen[m.f]=now();
 if(m.t=='hi'){let p=H_.pl.find(x=>x.p==m.f);if(!p){if(H_.pl.length>=8)return;H_.pl.push({p:m.f,n:clean(m.n),tm:autoTeam()});sendRos()}else p.n=clean(m.n)}
 else if(m.t=='deck'){const M=H_.match;if(!M||H_.ph!='deck'||m.mid!==M.id||!M.pl.some(p=>p.p==m.f))return;
  const d=Array.isArray(m.deck)?[...new Set(m.deck.filter(k=>C[k]))].slice(0,8):[];if(d.length<8)return;H_.decks[m.f]=d;
  if(M.pl.every(p=>H_.decks[p.p]))hostGame();else sendRos()}
 else if(m.t=='play'){if(H_.sim)H_.sim.q.push({f:m.f,c:m.c|0,x:+m.x,y:+m.y,sq:m.sq|0})}
 else if(m.t=='emo'){const t=now();if(H_.emoT[m.f]&&t-H_.emoT[m.f]<1200)return;H_.emoT[m.f]=t;bcast({t:'E',f:m.f,e:m.e|0})}
}
function sendRos(){if(!HOST)return;const H_=HOST,M=H_.match;
 bcast({t:'ros',code:H_.code,pl:H_.pl.map(p=>({p:p.p,n:p.n,tm:p.tm})),cfg:H_.cfg,ph:H_.ph,
  mt:M?{id:M.id,pl:M.pl.map(p=>({p:p.p,n:p.n,tm:p.tm,bot:p.bot?1:0})),rd:Object.keys(H_.decks)}:null,
  res:H_.res,tour:H_.tour?{done:H_.tour.done,champ:H_.tour.champ,left:H_.tour.pool.length+H_.tour.next.length}:null})}
let botN=0;const BOTN=['Sire Robot','Baron Rouillé','Duc Gargouille','Comte Pantin','Dame Automate'];
function mkBot(tm){return{p:'bot'+(++botN),n:BOTN[botN%BOTN.length],tm,bot:1}}
function hostStart(){
 const H_=HOST,cfg=H_.cfg;let pl=[];
 if(cfg.mode=='tour'){
  const T=H_.tour;if(!T||T.champ){
   let hum=H_.pl.filter(p=>p.tm!=2).map(p=>({p:p.p,n:p.n}));if(hum.length<2){if(!cfg.bots)return toast('Il faut au moins 2 joueurs');while(hum.length<2)hum.push(mkBot(0))}
   H_.tour={pool:shuffle(hum),next:[],done:[],champ:null}}
  const t=H_.tour;
  for(;;){if(t.pool.length>=2)break;if(t.pool.length==1&&t.next.length){t.next.push(t.pool.pop())}
   if(!t.pool.length){if(t.next.length==1){t.champ=t.next[0].n;H_.ph='end';sendRos();return}t.pool=t.next;t.next=[]}}
  const a=t.pool.shift(),b=t.pool.shift();pl=[Object.assign({},a,{tm:0}),Object.assign({},b,{tm:1})];
 }else{
  const need=cfg.mode=='2v2'?2:1;
  for(const tm of [0,1]){const L=H_.pl.filter(p=>p.tm==tm).slice(0,need).map(p=>({p:p.p,n:p.n,tm}));
   while(L.length<need){if(!cfg.bots)return toast(cfg.mode=='2v2'?'Il faut 2 joueurs par équipe (ou active les robots)':'Il faut 1 joueur par équipe (ou active les robots)');L.push(mkBot(tm))}pl.push(...L)}
 }
 H_.match={id:++H_.mid,pl};H_.decks={};H_.res=null;H_.ph='deck';
 for(const p of pl)if(p.bot)H_.decks[p.p]=botDeck();
 sendRos();
}
function hostGame(){
 const H_=HOST,M=H_.match;H_.sim=newSim(M.pl.map(p=>Object.assign({},p,{deck:H_.decks[p.p]})));H_.ph='game';sendRos();
 let last=now(),k=0;clearInterval(H_.loop);
 H_.loop=setInterval(()=>{const S=H_.sim;if(!S)return;let el=Math.min(0.3,(now()-last)/1000);last=now();
  while(el>=0.05){step(S,0.05);el-=0.05;k++}last-=el*1000;
  if(k>=2||S.over){k=0;bcast(snap(S))}
  if(S.over)hostEnd(S.over)},50);
}
function hostEnd(o){
 const H_=HOST,M=H_.match;clearInterval(H_.loop);H_.sim=null;let w=o.w;
 if(H_.cfg.mode=='tour'&&H_.tour){if(w<0)w=Math.random()<0.5?0:1;const win=M.pl.find(p=>p.tm==w);H_.tour.next.push({p:win.p,n:win.n,bot:win.bot});H_.tour.done.push(M.pl.map(p=>p.n).join(' vs ')+' → '+win.n);
  const t=H_.tour;if(!t.pool.length&&t.next.length==1)t.champ=win.n}
 H_.res={w,cr:o.cr,mid:M.id};H_.ph='end';sendRos();
}

/* ================= CLIENT ================= */
const CL={ruins:[],hit:{},face:{},born:{},atk:{},ros:null,mid:null,deck:[],deckDone:false,snaps:[],fx:[],seq:0,pend:[],sel:-1,myTm:0,inMatch:false,lastHost:0,hiI:null,ended:null};
function myName(){return clean($('#nm').value||store.name)}
function clientRecv(m){CL.lastHost=now();if(m.t=='ros')onRos(m);else if(m.t=='st')onSt(m);else if(m.t=='E')onEmo(m)}
function onRos(r){
 CL.ros=r;const inM=r.mt&&r.mt.pl.some(p=>p.p==PID);CL.inMatch=inM;
 if(r.pl.some(p=>p.p==PID)&&CL.hiI){clearInterval(CL.hiI);CL.hiI=null}
 if(r.ph=='lobby'){show('lobby');renderLobby(r)}
 else if(r.ph=='deck'){
  if(inM){if(CL.mid!==r.mt.id){CL.mid=r.mt.id;startDeck(r.cfg.dm)}show('deck');
   if(CL.deckDone){$('#dkWait').textContent='Prêts : '+r.mt.rd.length+'/'+r.mt.pl.length;if(!r.mt.rd.includes(PID))toHost({t:'deck',mid:CL.mid,deck:CL.deck})}}
  else{show('wait');$('#waitT').textContent=r.mt.pl.map(p=>p.n).join(' · ')}
 }else if(r.ph=='game'){if(cur!='game'||CL.gmid!==r.mt.id)enterGame(r)}
 else if(r.ph=='end')showEnd(r);
}
function renderLobby(r){
 $('#lbCode').textContent=r.code;const isH=!!HOST;
 const TN=['Bleus','Rouges','Spectateur'];
 $('#lbPl').innerHTML=r.pl.map((p,i)=>`<div class="pl"><b>${esc(p.n)}${p.p==PID?' (toi)':''}</b>${isH?`<button class="tag t${p.tm}" data-i="${i}">${TN[p.tm]}</button>`:`<span class="tag t${p.tm}">${TN[p.tm]}</span>`}</div>`).join('');
 $('#lbHint').textContent=isH?'(touche une équipe pour la changer)':'';
 const c=r.cfg,MODES=[['1v1','1 contre 1'],['2v2','2 contre 2'],['tour','Tournoi 1v1']],DM=[['draft','Draft'],['rand','100 % aléatoire']];
 const seg=(key,opts,v)=>`<div class="chips">${opts.map(([k,l])=>`<button class="chip${v==k?' on':''}" ${isH?`data-k="${key}" data-v="${k}"`:'disabled'}>${l}</button>`).join('')}</div>`;
 $('#lbCfg').innerHTML=`<span class="lbl">Mode</span>${seg('mode',MODES,c.mode)}<span class="lbl">Decks</span>${seg('dm',DM,c.dm)}<span class="lbl">Places vides</span>${seg('bots',[[true,'Compléter avec des robots'],[false,'Humains seulement']],c.bots)}`;
 const T=r.tour;$('#lbTour').innerHTML=T&&c.mode=='tour'?`<div class="panel"><b>Tournoi</b>${T.champ?'<br>Champion : '+esc(T.champ):''}${T.done.map(d=>'<div class="muted">'+esc(d)+'</div>').join('')}</div>`:'';
 $('#bStart').style.display=isH?'':'none';$('#bStart').textContent=c.mode=='tour'?(T&&!T.champ?'Match suivant du tournoi':'Lancer le tournoi'):'Lancer la partie';
 $('#lbWait').textContent=isH?(HOST.local?'':(NET.mode=='room'?'Connexion établie':'Connexion : pair à pair')):"En attente de l'hôte…";
}
$('#lbPl').onclick=e=>{const b=e.target.closest('button[data-i]');if(!b||!HOST)return;const p=HOST.pl[+b.dataset.i];if(p){p.tm=(p.tm+1)%3;sendRos()}};
$('#lbCfg').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||!HOST)return;let v=b.dataset.v;if(b.dataset.k=='bots')v=v=='true';HOST.cfg[b.dataset.k]=v;if(b.dataset.k=='mode')HOST.tour=null;sendRos()};
$('#bStart').onclick=()=>{AU.init();hostStart()};
$('#bLeave').onclick=()=>location.reload();

/* ---- deck ---- */
const DK={mode:'draft',round:0,offer:[]};
function startDeck(dm){CL.deck=[];CL.deckDone=false;DK.mode=dm;DK.round=0;$('#dkWait').textContent='';
 if(dm=='rand'){CL.deck=botDeck();}else nextOffer();renderDeck()}
function nextOffer(){const pool=IDS.filter(k=>!CL.deck.includes(k));DK.offer=shuffle(pool).slice(0,3)}
function comboHint(k){return COMBOS.filter(c=>c.a.includes(k)&&c.a.some(o=>o!=k&&CL.deck.includes(o))).map(c=>c.n)}
const TYL={u:'Troupe',b:'Bâtiment',s:'Sort'};
function cardBig(k,i){const s=C[k],h=comboHint(k);
 return `<button class="cbig" data-pick="${i}"><img src="${icon(k)}" alt=""><span style="display:flex;gap:6px;align-items:center"><span class="cost">${s.c}</span><span class="nm">${esc(s.n)}</span></span><span class="muted" style="font-size:11px">${s.fly?'Volant':TYL[s.ty]}${s.cnt?' ×'+s.cnt:''}</span><span class="ds">${esc(s.d)}</span><span class="ib2" data-f="${k}">Fiche</span>${h.map(n=>`<span class="cb">Combo : ${esc(n)}</span>`).join('')}</button>`}
function renderDeck(){
 const dr=DK.mode=='draft'&&CL.deck.length<8;
 $('#dkT').textContent=DK.mode=='draft'?'Draft':'Deck aléatoire';
 $('#dkS').textContent=dr?`Choix ${CL.deck.length+1} sur 8 : prends une carte.`:(DK.mode=='draft'?'Ton deck est prêt.':'8 cartes tirées au sort. À toi de tirer le meilleur de ce bazar.');
 $('#dkMain').innerHTML=dr?`<div class="cards3">${DK.offer.map(cardBig).join('')}</div>`:'';
 const avg=CL.deck.length?(CL.deck.reduce((a,k)=>a+C[k].c,0)/CL.deck.length).toFixed(1):'–';
 $('#dkDeck').innerHTML=CL.deck.map(k=>`<div class="mini" data-f="${k}"><span class="cost">${C[k].c}</span><img src="${icon(k)}" alt="">${esc(C[k].n)}</div>`).join('')+Array(8-CL.deck.length).fill('<div class="mini" style="opacity:.25;min-height:60px"></div>').join('');
 const ac=activeCombos(CL.deck);
 $('#dkCombos').innerHTML=`<div class="muted">Coût moyen : ${avg} mana</div>`+ac.map(c=>`<div class="combo"><b>${esc(c.n)}</b> · ${esc(c.d)}</div>`).join('');
 $('#dkGo').style.display=!dr&&!CL.deckDone?'':'none';
}
$('#dkMain').onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;AU.init();AU.sfx('click');CL.deck.push(DK.offer[+b.dataset.pick]);if(CL.deck.length<8)nextOffer();renderDeck();window.scrollTo(0,0)};
$('#dkGo').onclick=()=>{AU.init();AU.sfx('deploy');CL.deckDone=true;renderDeck();$('#dkWait').textContent='En attente des autres joueurs…';toHost({t:'deck',mid:CL.mid,deck:CL.deck})};

/* ---- jeu ---- */
const cv=$('#cv'),ctx=cv.getContext('2d');let VW=0,VH=0,SC=20,OX=0,OY=0,DPR=1,BG=null;
function resize(){const r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);VW=r.width;VH=r.height;cv.width=VW*DPR|0;cv.height=VH*DPR|0;
 SC=Math.min(VW/W,VH/H);OX=(VW-W*SC)/2;OY=(VH-H*SC)/2;BG=null}
window.addEventListener('resize',()=>{if(cur=='game')resize()});
const flip=()=>CL.myTm==1;
const sx=x=>OX+(flip()?W-x:x)*SC,sy=y=>OY+(flip()?H-y:y)*SC;
function drawBG(){
 const b=document.createElement('canvas');b.width=cv.width;b.height=cv.height;const c=b.getContext('2d');c.scale(DPR,DPR);
 c.fillStyle='#16241a';c.fillRect(0,0,VW,VH);
 const AW=W*SC,AH=H*SC;let sd=11;const rn=()=>(sd=(sd*9301+49297)%233280)/233280;
 // prairie
 let g=c.createLinearGradient(0,OY,0,OY+AH);g.addColorStop(0,'#4e8a35');g.addColorStop(0.5,'#5f9c3e');g.addColorStop(1,'#4e8a35');c.fillStyle=g;c.fillRect(OX,OY,AW,AH);
 for(let i=0;i<60;i++){const x=OX+rn()*AW,y=OY+rn()*AH,r=SC*(1+rn()*2.5);g=c.createRadialGradient(x,y,0,x,y,r);const l=rn()<0.5;g.addColorStop(0,l?'rgba(140,200,90,.25)':'rgba(30,70,20,.22)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 c.lineWidth=Math.max(1,SC*0.06);c.lineCap='round';for(let i=0;i<900;i++){const x=OX+rn()*AW,y=OY+rn()*AH,h=SC*(0.15+rn()*0.2);c.strokeStyle=rn()<0.5?'rgba(40,90,25,.55)':'rgba(150,210,100,.45)';c.beginPath();c.moveTo(x,y);c.lineTo(x+(rn()-.5)*SC*0.15,y-h);c.stroke()}
 for(let i=0;i<70;i++){const x=OX+rn()*AW,y=OY+rn()*AH;if(Math.abs((y-OY)/SC-RIV)<1.6)continue;c.fillStyle=['#fff','#ffe14d','#ff8fb1','#b9a6ff'][i%4];for(let k=0;k<4;k++){c.beginPath();c.arc(x+Math.cos(k*1.57)*SC*0.07,y+Math.sin(k*1.57)*SC*0.07,SC*0.06,0,7);c.fill()}c.fillStyle='#f2c230';c.beginPath();c.arc(x,y,SC*0.04,0,7);c.fill()}
 // terre battue autour des tours
 for(const [x,y,r] of [[3.5,26.5,2.3],[14.5,26.5,2.3],[9,29.6,3],[3.5,5.5,2.3],[14.5,5.5,2.3],[9,2.4,3]]){const X=sx(x),Y=sy(y);g=c.createRadialGradient(X,Y,0,X,Y,r*SC);g.addColorStop(0,'rgba(168,130,82,.95)');g.addColorStop(0.7,'rgba(150,115,70,.7)');g.addColorStop(1,'rgba(150,115,70,0)');c.fillStyle=g;c.beginPath();c.arc(X,Y,r*SC,0,7);c.fill();
  for(let k=0;k<6;k++){c.fillStyle='rgba(110,90,70,.6)';c.beginPath();c.arc(X+(rn()-.5)*r*SC*1.4,Y+(rn()-.5)*r*SC*1.2,SC*(0.08+rn()*0.1),0,7);c.fill()}}
 // remparts au fond de chaque camp
 for(const tm of [0,1]){const yw=sy(tm==0?H:0),dir=yw>OY+AH/2?-1:1,top=dir<0?yw-SC*0.9:yw;
  g=c.createLinearGradient(0,top,0,top+SC*0.9);g.addColorStop(0,'#bdb3a2');g.addColorStop(1,'#857b6c');c.fillStyle=g;c.fillRect(OX,top,AW,SC*0.9);
  c.strokeStyle='rgba(60,50,40,.4)';c.lineWidth=1;for(let x=0;x<W*2;x++){c.strokeRect(OX+x*SC*0.5,top+SC*0.45*((x%2)),SC*0.5,SC*0.45)}
  const cy=dir<0?top-SC*0.3:top+SC*0.9;for(let x=0;x<W;x+=1){c.fillStyle='#a89e8d';c.fillRect(OX+x*SC+SC*0.1,cy,SC*0.55,SC*0.3)}
  for(const bx of [1.5,6,12,16.5]){const X=sx(bx);c.fillStyle=TC[tm];c.beginPath();const y0=dir<0?top:top+SC*0.9;c.moveTo(X-SC*0.35,y0);c.lineTo(X+SC*0.35,y0);c.lineTo(X+SC*0.35,y0+dir*SC*1.2);c.lineTo(X,y0+dir*SC*0.95);c.lineTo(X-SC*0.35,y0+dir*SC*1.2);c.closePath();c.fill();c.fillStyle='#f2c230';c.beginPath();c.arc(X,y0+dir*SC*0.5,SC*0.12,0,7);c.fill()}}
 // rivière
 const ry=sy(RIV),rh=SC*2.1;
 c.fillStyle='#7a6a55';c.fillRect(OX,ry-rh/2-SC*0.25,AW,rh+SC*0.5);
 g=c.createLinearGradient(0,ry-rh/2,0,ry+rh/2);g.addColorStop(0,'#2a6f9e');g.addColorStop(0.5,'#3f95c8');g.addColorStop(1,'#245f88');c.fillStyle=g;c.fillRect(OX,ry-rh/2,AW,rh);
 for(let x=0;x<W;x+=0.45){for(const sgn of [-1,1]){const X=OX+(x+rn()*0.2)*SC,Y=ry+sgn*(rh/2+SC*0.05);g=c.createRadialGradient(X-SC*0.05,Y-SC*0.05,0,X,Y,SC*0.26);g.addColorStop(0,'#c9c2b4');g.addColorStop(1,'#6e665a');c.fillStyle=g;c.beginPath();c.ellipse(X,Y,SC*(0.2+rn()*0.1),SC*0.17,0,0,7);c.fill()}}
 for(let i=0;i<14;i++){const x=OX+rn()*AW,y=ry+(rn()<.5?-1:1)*(rh/2-SC*0.1);c.strokeStyle='#3d6e2a';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+k*3,y);c.lineTo(x+k*3+(k-1)*3,y-SC*0.6);c.stroke()}c.fillStyle='#6b4a2b';c.fillRect(x+2,y-SC*0.6,3,SC*0.2)}
 // ponts de bois
 for(const bx of BR){const x=sx(bx),bw=SC*2.1,bh=rh+SC*1.1;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x-bw/2+4,ry-bh/2+5,bw,bh);
  for(let k=0;k<9;k++){const y=ry-bh/2+k*bh/9;g=c.createLinearGradient(0,y,0,y+bh/9);g.addColorStop(0,'#b7844d');g.addColorStop(1,'#7d5530');c.fillStyle=g;c.fillRect(x-bw/2,y+1,bw,bh/9-2);c.fillStyle='rgba(60,35,15,.5)';c.fillRect(x-bw/2+SC*0.15,y+bh/18,SC*0.08,SC*0.08);c.fillRect(x+bw/2-SC*0.23,y+bh/18,SC*0.08,SC*0.08)}
  for(const sd of [-1,1]){const px=x+sd*bw/2;c.strokeStyle='#5a3a1e';c.lineWidth=SC*0.16;c.beginPath();c.moveTo(px,ry-bh/2);c.lineTo(px,ry+bh/2);c.stroke();for(let k=0;k<3;k++){c.fillStyle='#4a2e16';c.beginPath();c.arc(px,ry-bh/2+k*bh/2,SC*0.16,0,7);c.fill()}}}
 // arbres et rochers sur les bords
 const tree=(x,y,r)=>{const X=sx(x),Y=sy(y),R=r*SC;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(X+R*0.2,Y+R*0.7,R*0.9,R*0.35,0,0,7);c.fill();c.fillStyle='#5a3a1e';c.fillRect(X-R*0.12,Y,R*0.24,R*0.7);
  for(const [dx,dy,rr,col] of [[0,-0.2,0.8,'#2f6b25'],[-0.35,0.05,0.55,'#346f28'],[0.35,0.05,0.55,'#2c6322'],[0,-0.45,0.55,'#3d8030']]){g=c.createRadialGradient(X+dx*R-rr*R*0.3,Y+dy*R-rr*R*0.3,0,X+dx*R,Y+dy*R,rr*R);g.addColorStop(0,'#6fb04f');g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.arc(X+dx*R,Y+dy*R,rr*R,0,7);c.fill()}};
 const rock=(x,y,r)=>{const X=sx(x),Y=sy(y),R=r*SC;g=c.createRadialGradient(X-R*0.3,Y-R*0.4,0,X,Y,R);g.addColorStop(0,'#c9c2b4');g.addColorStop(1,'#5e574d');c.fillStyle=g;c.beginPath();c.ellipse(X,Y,R,R*0.75,0,0,7);c.fill()};
 for(const m of [1,-1]){const Y=y=>m>0?y:H-y;tree(0.7,Y(19.6),1.1);tree(17.3,Y(19.6),1.1);tree(0.8,Y(23.5),0.9);tree(17.2,Y(23.5),0.9);rock(6.6,Y(21.8),0.45);rock(11.4,Y(21.8),0.45);rock(1.2,Y(29.2),0.5);rock(16.8,Y(29.2),0.5)}
 // vignette
 g=c.createRadialGradient(OX+AW/2,OY+AH/2,AH*0.32,OX+AW/2,OY+AH/2,AH*0.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,15,5,.5)');c.fillStyle=g;c.fillRect(OX,OY,AW,AH);
 return b;
}
function enterGame(r){
 CL.gmid=r.mt.id;CL.snaps=[];CL.fx=[];CL.ruins=[];CL.hit={};CL.face={};CL.born={};CL.atk={};CL.seq=0;CL.pend=[];CL.sel=-1;CL.ended=null;CL.handKey='';
 const me=r.mt.pl.find(p=>p.p==PID);CL.myTm=me?me.tm:0;CL.spect=!me;
 show('game');$('#endO').classList.remove('on');$('#emoP').classList.remove('on');
 const nm=tm=>r.mt.pl.filter(p=>p.tm==tm).map(p=>esc(p.n)+(p.p==PID?' (toi)':'')).join('<br>');
 $('#nTop').innerHTML=`<span style="color:${TC[1-CL.myTm]}">${nm(1-CL.myTm)}</span>`;$('#nBot').innerHTML=`<span style="color:${TC[CL.myTm]}">${nm(CL.myTm)}</span>`;
 $('#crTop').style.color=TC[1-CL.myTm];$('#hudTop').style.background=`linear-gradient(180deg,${TC[1-CL.myTm]}44,transparent)`;$('#hudBot').style.background=`linear-gradient(0deg,${TC[CL.myTm]}44,transparent)`;$('#crBot').style.color=TC[CL.myTm];
 $('#hand').style.display=$('#elx').style.display=CL.spect?'none':'';
 AU.calm=false;AU.fast=false;resize();
}
function onSt(m){
 if(cur!='game')return;
 m.at=now();const pv=CL.snaps[CL.snaps.length-1];if(pv){const ph=new Map(pv.E.map(e=>[e[0],e[5]]));for(const e of m.E){const o=ph.get(e[0]);if(o!=null&&e[5]<o){CL.hit[e[0]]=now();const k=KINDS[e[1]];if(k=='tP'||k=='tK')CL.fx.push({t:'n',x:e[3]/10,y:e[4]/10,v:o-e[5],t0:now(),d:800})}}}
 CL.snaps.push(m);if(CL.snaps.length>3)CL.snaps.shift();
 const ff=flip();
 for(const f of m.fx||[]){const T=f[0];
  if(T=='p'){if(f[6])CL.atk[f[6]]=now();CL.fx.push({t:'p',x:f[1],y:f[2],x2:f[3],y2:f[4],k:KINDS[f[5]],t0:now(),d:220});AU.sfx(KINDS[f[5]]=='tesl'?'zap':'shot')}
  else if(T=='m'){if(f[3])CL.atk[f[3]]=now();CL.fx.push({t:'m',x:f[1],y:f[2],t0:now(),d:200});AU.sfx('hit')}
  else if(T=='z'){const k=KINDS[f[4]];CL.fx.push({t:'z',x:f[1],y:f[2],r:f[3],k,t0:now(),d:700});AU.sfx({chau:'boom',dej:'shield',esd:'zap',foud:'boom',brou:'jam',serr:'slurp',blin:'shield'}[k]||'zap')}
  else if(T=='x'){CL.fx.push({t:'x',x:f[1],y:f[2],r:f[3],t0:now(),d:500});AU.sfx('boom')}
  else if(T=='d'){CL.fx.push({t:'d',x:f[1],y:f[2],t0:now(),d:450});AU.sfx('pop')}
  else if(T=='D'){CL.fx.push({t:'D',x:f[1],y:f[2],tm:f[3],t0:now(),d:400});AU.sfx('deploy')}
  else if(T=='T'){CL.ruins.push({x:f[1],y:f[2],tm:f[3],k:Math.abs(f[1]-9)<1});CL.fx.push({t:'x',x:f[1],y:f[2],r:2.5,t0:now(),d:900});CL.shake=now();AU.sfx('tower')}
 }
 const X=m.X[PID];if(X){CL.pend=CL.pend.filter(p=>p.sq>X[6])}
 const tl=m.T/10;AU.fast=tl>=120;
 const rem=m.ot?Math.max(0,240-tl):Math.max(0,180-tl);
 $('#timer').innerHTML=`${Math.floor(rem/60)}:${String(Math.floor(rem%60)).padStart(2,'0')}${m.ot?'<small>Prolongation ×3</small>':tl>=120?'<small>Mana ×2</small>':''}`;
 $('#crTop').textContent=m.cr[1-CL.myTm];$('#crBot').textContent=m.cr[CL.myTm];
 renderHand();
}
function renderHand(){
 const s=CL.snaps[CL.snaps.length-1];if(!s||CL.spect)return;const X=s.X[PID];if(!X)return;
 const hand=X.slice(1,5).map(i=>KINDS[i]),nx=KINDS[X[5]];
 const pendC=CL.pend.map(p=>p.c);
 const key=hand.join()+nx+pendC.join()+CL.sel;
 if(key!=CL.handKey){CL.handKey=key;
  $('#hand').innerHTML=hand.map((k,i)=>`<div class="hc t${C[k].c>=7?3:C[k].c>=5?2:C[k].c>=3?1:0}${CL.sel==i?' sel':''}${pendC.includes(i)?' wait':''}" data-c="${i}"><span class="cost">${C[k].c}</span><img src="${icon(k)}" alt=""><div class="nm">${esc(C[k].n)}</div></div>`).join('')+`<div id="nextc">Suivante<img src="${icon(nx)}" alt=""></div>`}
}
function curElx(){const s=CL.snaps[CL.snaps.length-1];if(!s||!s.X[PID])return 0;const tl=s.T/10;const reg=s.ot?3:tl>=120?2:1;return Math.min(10,s.X[PID][0]/10+(now()-s.at)/1000*reg/2.8)}
function handKinds(){const s=CL.snaps[CL.snaps.length-1];return s&&s.X[PID]?s.X[PID].slice(1,5).map(i=>KINDS[i]):[]}
function toWorld(px,py){let x=(px-OX)/SC,y=(py-OY)/SC;if(flip()){x=W-x;y=H-y}return{x,y}}
let drag=null,ghost=null;
$('#hand').addEventListener('pointerdown',e=>{const c=e.target.closest('.hc');if(!c)return;AU.init();const i=+c.dataset.c;
 if(CL.pend.some(p=>p.c==i))return;CL.sel=CL.sel==i&&!drag?-1:i;drag={i,moved:false};AU.sfx('click');renderHand();e.preventDefault()});
window.addEventListener('pointermove',e=>{if(cur!='game')return;const r=cv.getBoundingClientRect();
 if(drag||CL.sel>=0){const inC=e.clientY<r.bottom&&e.clientY>r.top;if(drag&&inC)drag.moved=true;if(inC&&(drag||e.buttons||e.pointerType=='mouse'))ghost=toWorld(e.clientX-r.left,e.clientY-r.top);else if(drag)ghost=null}});
window.addEventListener('pointerup',e=>{clearTimeout(CL.lp);if(cur!='game')return;const r=cv.getBoundingClientRect();const inC=e.clientY<r.bottom&&e.clientY>r.top&&e.clientX>r.left&&e.clientX<r.right;
 if(drag){const d=drag;drag=null;if(d.moved&&inC){play(d.i,toWorld(e.clientX-r.left,e.clientY-r.top))}ghost=null;return}
 if(CL.sel>=0&&inC&&e.target==cv){play(CL.sel,toWorld(e.clientX-r.left,e.clientY-r.top));ghost=null}});
cv.addEventListener('pointerdown',e=>{if(CL.sel>=0){const r=cv.getBoundingClientRect();ghost=toWorld(e.clientX-r.left,e.clientY-r.top)}});
function play(i,p){const k=handKinds()[i];if(!k)return;const s=C[k];
 if(curElx()<s.c){toast('Pas assez de mana');CL.sel=-1;renderHand();return}
 if(s.ty!='s'){p.y=CL.myTm==0?Math.max(p.y,17.3):Math.min(p.y,H-17.3)}
 const m={t:'play',c:i,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,sq:++CL.seq};CL.pend.push({sq:m.sq,c:i,m,t0:now(),last:now()});toHost(m);CL.sel=-1;CL.handKey='';renderHand()}
setInterval(()=>{const t=now();CL.pend=CL.pend.filter(p=>t-p.t0<3000);for(const p of CL.pend)if(t-p.last>350){p.last=t;toHost(Object.assign({},p.m))}
 if(!HOST&&CL.ros&&cur!='home'&&t-CL.lastHost>7000){CL.lastHost=t;toast("L'hôte ne répond plus…",4000)}},150);

function render(){
 requestAnimationFrame(render);if(cur!='game'||!VW)return;
 if(!BG)BG=drawBG();const c=ctx;c.setTransform(DPR,0,0,DPR,0,0);
 let shx=0,shy=0;if(CL.shake&&now()-CL.shake<400){shx=(Math.random()-.5)*8;shy=(Math.random()-.5)*8}
 c.clearRect(0,0,VW,VH);c.drawImage(BG,shx,shy,VW,VH);c.save();c.translate(shx,shy);
 {const tt=now()/1000,ry=sy(RIV);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;for(let i=0;i<14;i++){const u=((tt*0.05+i*0.0714)%1),X=OX+u*W*SC,Y=ry+Math.sin(i*2.3)*SC*0.6;if(BR.some(b=>Math.abs(sx(b)-X)<SC*1.2))continue;c.beginPath();c.arc(X,Y,SC*0.35,Math.PI*1.15,Math.PI*1.85);c.stroke()}
  for(const [x,y] of [[2,24.6],[5,24.6],[13,24.6],[16,24.6],[2,7.4],[5,7.4],[13,7.4],[16,7.4]]){const X=sx(x),Y=sy(y);c.fillStyle='#4a2e16';c.fillRect(X-SC*0.06,Y-SC*0.6,SC*0.12,SC*0.6);c.save();c.globalCompositeOperation='lighter';const fl=1+Math.sin(tt*13+x*3)*0.15;const gg=c.createRadialGradient(X,Y-SC*0.75,0,X,Y-SC*0.75,SC*0.9*fl);gg.addColorStop(0,'rgba(255,220,120,.9)');gg.addColorStop(0.3,'rgba(255,120,30,.5)');gg.addColorStop(1,'rgba(255,80,0,0)');c.fillStyle=gg;c.beginPath();c.arc(X,Y-SC*0.75,SC*0.9*fl,0,7);c.fill();c.restore()}}
 const S=CL.snaps,b=S[S.length-1];if(!b){c.restore();return}const a=S[S.length-2]||b;
 const iv=Math.max(60,b.at-a.at),al=Math.min(1,(now()-b.at)/iv);
 const prev=new Map(a.E.map(e=>[e[0],e]));const t=now()/1000;
 // zone de pose
 if(CL.sel>=0||drag){const k=handKinds()[drag?drag.i:CL.sel];if(k&&C[k].ty!='s'){const y0=CL.myTm==0?0:17.3,y1=CL.myTm==0?H-17.3:H;const ya=sy(y0),yb=sy(y1),top=Math.min(ya,yb),hh=Math.abs(yb-ya);c.save();c.beginPath();c.rect(OX,top,W*SC,hh);c.clip();c.fillStyle='rgba(180,30,20,.28)';c.fillRect(OX,top,W*SC,hh);c.strokeStyle='rgba(255,90,60,.35)';c.lineWidth=SC*0.25;for(let d=-hh;d<W*SC+hh;d+=SC*1.2){c.beginPath();c.moveTo(OX+d,top);c.lineTo(OX+d+hh,top+hh);c.stroke()}c.restore();
  const ly=CL.myTm==0?Math.max(ya,yb):Math.min(ya,yb);c.setLineDash([SC*0.5,SC*0.3]);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(OX,ly);c.lineTo(OX+W*SC,ly);c.stroke();c.setLineDash([])}}
 // ruines des tours détruites
 for(const r of CL.ruins){const X=sx(r.x),Y=sy(r.y),R=SC*(r.k?1.6:1.2);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(X,Y+R*0.4,R,R*0.35,0,0,7);c.fill();
  for(let i=0;i<7;i++){const a=i*0.9+r.x,d=(i%3)*0.3*R;c.fillStyle=i%2?'#7d837f':'#5d625f';c.beginPath();c.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d*0.5,R*(0.22+(i%2)*0.08),0,7);c.fill()}
  c.strokeStyle='#ccc';c.lineWidth=2;c.beginPath();c.moveTo(X-R*0.2,Y);c.lineTo(X+R*0.5,Y-R*0.9);c.stroke();c.fillStyle=TC[r.tm];c.fillRect(X+R*0.5,Y-R*0.9,R*0.35,R*0.2)}
 const list=b.E.map(e=>{const p=prev.get(e[0])||e;const x=(p[3]+(e[3]-p[3])*al)/10,y=(p[4]+(e[4]-p[4])*al)/10;return{e,x,y,mv:Math.abs(e[3]-p[3])+Math.abs(e[4]-p[4])>0,k:KINDS[e[1]]}});
 const air=l=>C[l.k]&&C[l.k].fly;
 list.sort((u,v)=>(air(u)-air(v))||(sy(u.y)-sy(v.y)));
 for(const L of list){const {e,x,y,k}=L;const tm=e[2],fl=e[6];const hit=CL.hit[e[0]]&&now()-CL.hit[e[0]]<160;const X=sx(x)+(hit?(Math.random()-.5)*SC*0.3:0),Y0=sy(y);const s=(SIZE[k]||0.6)*SC;
  const isAir=air(L);const pe=prev.get(e[0]);if(pe&&pe[3]!=e[3])CL.face[e[0]]=(e[3]>pe[3])==!flip()?1:-1;if(!CL.born[e[0]])CL.born[e[0]]=now();const ag=(now()-CL.born[e[0]])/300,pop=k=='tP'||k=='tK'||ag>=1?1:1+(1-ag)*0.9;const Y=Y0-(pop-1)*SC*2-(isAir?SC*0.9:0)+(L.mv&&!isAir?Math.sin(t*14+e[0])*SC*0.05:0);
  if(isAir){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(X,Y0+SC*0.3,s*0.6,s*0.2,0,0,7);c.fill()}
  if(fl&8)c.globalAlpha=0.55;
  if(k!='tP'&&k!='tK'){c.fillStyle=TC[tm];c.globalAlpha*=0.5;c.beginPath();c.ellipse(X,Y0+s*0.8,s*0.75,s*0.25,0,0,7);c.fill();c.globalAlpha=fl&8?0.55:1}
  if(pop>1)c.globalAlpha*=Math.min(1,ag+0.3);const at=CL.atk[e[0]],aph=at&&now()-at<380?(now()-at)/380:0;drawK(c,k,tm,t+e[0]*0.37,X,Y,s*pop,!!(fl&16),L.mv&&!(fl&1)&&!aph,NOFLIP[k]?1:(CL.face[e[0]]||1),aph);c.globalAlpha=1;
  if(hit&&k!='tP'&&k!='tK'){c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(X,Y,s*0.8,0,7);c.fill()}
  if(fl&4){c.strokeStyle='rgba(224,164,60,.9)';c.lineWidth=2;c.beginPath();c.arc(X,Y,s*1.1,0,7);c.stroke()}
  if(fl&1){c.fillStyle='#7cf';c.font=`bold ${SC*0.6}px Rubik`;c.textAlign='center';c.fillText('≈≈',X,Y-s*1.1)}
  if(fl&2){c.fillStyle='#ffb347';c.font=`bold ${SC*0.5}px Rubik`;c.textAlign='center';c.fillText('☕',X+s,Y-s)}
  if(k=='tP'||k=='tK'){const mh=k=='tK'?2600:1500,hp=e[5];if(hp<mh*0.5){for(let i=0;i<3;i++){const q=((t*0.6+i/3+e[0]*0.1)%1);c.fillStyle=`rgba(60,60,60,${0.5*(1-q)})`;c.beginPath();c.arc(X+Math.sin(q*6+i)*SC*0.4,Y0-s*0.8-q*SC*2.5,SC*(0.3+q*0.5),0,7);c.fill()}if(hp<mh*0.25&&Math.random()<0.3){c.fillStyle='#ffd27a';c.fillRect(X+(Math.random()-.5)*s,Y0-s*0.5+(Math.random()-.5)*s*0.5,3,3)}}const w=SC*2.2,bx=X-w/2,by=Y0+s*0.72;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx-1,by-1,w+2,SC*0.45+2);c.fillStyle=TC[tm];c.fillRect(bx,by,w*hp/mh,SC*0.45);c.fillStyle='#fff';c.font=`bold ${Math.max(10,SC*0.42)}px Rubik`;c.textAlign='center';c.fillText(hp,X,by+SC*0.38)}
  else if(e[5]<100){const w=s*1.4;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(X-w/2,Y-s*1.25,w,4);c.fillStyle=TC[tm];c.fillRect(X-w/2,Y-s*1.25,w*e[5]/100,4)}
 }
 // effets
 const tn=now();CL.fx=CL.fx.filter(f=>tn-f.t0<f.d);
 for(const f of CL.fx){const p=(tn-f.t0)/f.d;
  if(f.t=='n'){const X=sx(f.x),Y=sy(f.y)-SC*1.2-p*SC*1.2;c.globalAlpha=1-p;c.font=`800 ${Math.max(12,SC*0.6)}px Rubik`;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000';c.strokeText('-'+f.v,X,Y);c.fillStyle='#ff6b5b';c.fillText('-'+f.v,X,Y);c.globalAlpha=1;continue}
  if(f.t=='p'){const x=f.x+(f.x2-f.x)*p,y=f.y+(f.y2-f.y)*p;const X0=sx(f.x),Y0=sy(f.y)-SC*0.6,X1=sx(f.x2),Y1=sy(f.y2)-SC*0.5;let X=X0+(X1-X0)*p,Y=Y0+(Y1-Y0)*p;const ang=Math.atan2(Y1-Y0,X1-X0);const k=f.k;
   const glow=(col,r)=>{c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(X,Y,0,X,Y,SC*r);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(X-SC*r,Y-SC*r,SC*r*2,SC*r*2);c.restore()};
   if(k=='tesl'||k=='soud'){const col=k=='tesl'?'#d9b3ff':'#9dff7a';c.save();c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineWidth=k=='soud'?4:2.5;c.beginPath();c.moveTo(X0,Y0-SC*(k=='tesl'?1.3:0.6));for(let i=1;i<=6;i++){const q=i/6;c.lineTo(X0+(X1-X0)*q+(i<6?(Math.random()-.5)*SC*0.5:0),Y0-SC*(k=='tesl'?1.3:0.6)*(1-q)+(Y1-Y0)*q+(i<6?(Math.random()-.5)*SC*0.5:0))}c.stroke();c.restore();X=X1;Y=Y1;glow(k=='tesl'?'rgba(200,150,255,.7)':'rgba(150,255,120,.7)',0.7)}
   else if(k=='four'){c.save();c.globalCompositeOperation='lighter';const gg=c.createLinearGradient(X0,Y0,X1,Y1);gg.addColorStop(0,'rgba(255,230,120,.9)');gg.addColorStop(1,'rgba(255,80,0,.9)');c.strokeStyle=gg;c.lineWidth=SC*0.22;c.beginPath();c.moveTo(X0,Y0-SC*0.6);c.lineTo(X1,Y1);c.stroke();c.restore();X=X1;Y=Y1;glow('rgba(255,140,40,.8)',0.8)}
   else if(k=='logp'){Y-=Math.sin(p*Math.PI)*SC*2;c.save();c.translate(X,Y);c.rotate(p*8);c.fillStyle='#5a3a1e';c.fillRect(-SC*0.2,-SC*0.16,SC*0.4,SC*0.32);c.fillStyle='#333';c.fillRect(-SC*0.2,-SC*0.04,SC*0.4,SC*0.08);c.restore();glow('rgba(255,200,60,.5)',0.3)}
   else if(k=='pate'){glow('rgba(255,140,40,.9)',0.7);c.fillStyle='#fff3b0';c.beginPath();c.arc(X,Y,SC*0.16,0,7);c.fill()}
   else if(k=='dron'){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.5;for(let i=0;i<2;i++){c.beginPath();c.arc(X-Math.cos(ang)*i*SC*0.3,Y-Math.sin(ang)*i*SC*0.3,SC*0.35,ang-0.9,ang+0.9);c.stroke()}}
   else if(k=='qual'){c.fillStyle='#8a8378';c.beginPath();c.arc(X,Y,SC*0.12,0,7);c.fill()}
   else{const L=SC*(k=='gene'?1.1:0.7),w=k=='gene'?3:2;c.save();c.translate(X,Y);c.rotate(ang);c.strokeStyle='#7a4a24';c.lineWidth=w;c.beginPath();c.moveTo(-L,0);c.lineTo(0,0);c.stroke();c.fillStyle='#d9dee3';c.beginPath();c.moveTo(SC*0.2,0);c.lineTo(0,-SC*0.09);c.lineTo(0,SC*0.09);c.fill();c.fillStyle=k=='tP'||k=='tK'?'#f2c230':'#fff';c.fillRect(-L,-SC*0.08,SC*0.18,SC*0.16);c.restore()}}
  else if(f.t=='m'){c.strokeStyle='rgba(255,255,255,'+(1-p)+')';c.lineWidth=2;const X=sx(f.x),Y=sy(f.y)-SC*0.4;for(let i=0;i<4;i++){const a=i*1.57+0.6;c.beginPath();c.moveTo(X+Math.cos(a)*SC*0.2,Y+Math.sin(a)*SC*0.2);c.lineTo(X+Math.cos(a)*SC*(0.3+p*0.3),Y+Math.sin(a)*SC*(0.3+p*0.3));c.stroke()}}
  else if(f.t=='z'){const X=sx(f.x),Y=sy(f.y),R=f.r*SC;const col={chau:'255,122,26',dej:'120,230,110',esd:'200,140,255',foud:'255,150,40',brou:'190,240,255',serr:'255,205,80',blin:'255,240,170'}[f.k]||'255,255,255';
   if(f.k=='foud'&&p<0.35){const q=p/0.35,mx=X+R*1.2*(1-q),my=Y-SC*8*(1-q);c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(mx,my,0,mx,my,SC*1.4);gg.addColorStop(0,'rgba(255,220,120,.95)');gg.addColorStop(1,'rgba(255,80,0,0)');c.fillStyle=gg;c.beginPath();c.arc(mx,my,SC*1.4,0,7);c.fill();c.restore();c.fillStyle='#5a3a2a';c.beginPath();c.arc(mx,my,SC*0.6,0,7);c.fill();continue}
   if(f.k=='blin'){c.save();c.globalCompositeOperation='lighter';const gg=c.createLinearGradient(0,Y-SC*8,0,Y);gg.addColorStop(0,'rgba(255,240,180,0)');gg.addColorStop(1,`rgba(255,240,180,${0.5*(1-p)})`);c.fillStyle=gg;c.fillRect(X-R*0.7,Y-SC*8,R*1.4,SC*8);c.restore()}
   if(f.k=='brou'){c.fillStyle=`rgba(230,250,255,${1-p})`;for(let i=0;i<8;i++){const a=i*0.785+p,d=R*(0.3+0.5*((i*37)%10)/10);c.save();c.translate(X+Math.cos(a)*d,Y+Math.sin(a)*d*0.7);c.rotate(a);c.fillRect(-SC*0.05,-SC*0.25,SC*0.1,SC*0.5);c.restore()}}
   if(f.k=='dej'){for(let i=0;i<10;i++){const a=i*0.63,yy=Y+R*0.3-p*SC*2-(i%3)*SC*0.3;c.fillStyle=`rgba(140,255,140,${1-p})`;c.font=`bold ${SC*0.5}px serif`;c.textAlign='center';c.fillText('+',X+Math.cos(a)*R*0.6,yy+Math.sin(a)*R*0.3)}}
   c.fillStyle=`rgba(${col},${0.35*(1-p)})`;c.beginPath();c.arc(X,Y,R*(0.6+p*0.4),0,7);c.fill();c.strokeStyle=`rgba(${col},${1-p})`;c.lineWidth=3;c.stroke();
   if(f.k=='esd'){c.strokeStyle=`rgba(230,200,255,${1-p})`;c.lineWidth=f.k=='foud'?5:3;for(let i=0;i<(f.k=='foud'?4:2);i++){c.beginPath();let x=X+(Math.random()-.5)*R,y=Y-R*2;c.moveTo(x,y);while(y<Y){x+=(Math.random()-.5)*SC;y+=SC*0.6;c.lineTo(x,y)}c.stroke()}}
   if(p<0.6)drawK(c,f.k,0,t,X,Y-R*0.2-p*SC,SC*0.8)}
  else if(f.t=='x'){const X=sx(f.x),Y=sy(f.y),R=f.r*SC*(0.4+p);c.fillStyle=`rgba(255,${140+100*(1-p)|0},40,${1-p})`;c.beginPath();c.arc(X,Y,R,0,7);c.fill();c.fillStyle=`rgba(255,255,200,${(1-p)*0.8})`;c.beginPath();c.arc(X,Y,R*0.5,0,7);c.fill()}
  else if(f.t=='d'){const X=sx(f.x),Y=sy(f.y)-p*SC;c.fillStyle=`rgba(220,220,220,${0.7*(1-p)})`;for(let i=0;i<5;i++){const a=i*1.26;c.beginPath();c.arc(X+Math.cos(a)*SC*0.4*(0.5+p),Y+Math.sin(a)*SC*0.3*(0.5+p),SC*0.22,0,7);c.fill()}
   c.fillStyle=`rgba(255,255,255,${1-p})`;c.font=`bold ${SC*0.5}px Rubik`;c.textAlign='center';c.fillText('pouf',X,Y-SC*0.4)}
  else if(f.t=='x'&&0){}
  else if(f.t=='D'){const X=sx(f.x),Y=sy(f.y);c.strokeStyle=TC[f.tm];c.globalAlpha=1-p;c.lineWidth=3;c.beginPath();c.arc(X,Y,SC*(0.3+p*1.2),0,7);c.stroke();c.globalAlpha=1}
 }
 // fantôme de pose
 if(ghost&&(CL.sel>=0||drag)){const k=handKinds()[drag?drag.i:CL.sel];if(k){const s=C[k];let gy=ghost.y;if(s.ty!='s')gy=CL.myTm==0?Math.max(gy,17.3):Math.min(gy,H-17.3);const X=sx(ghost.x),Y=sy(gy);c.globalAlpha=0.6;
  if(s.ty=='s'){c.fillStyle='rgba(255,255,255,.2)';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(X,Y,s.rad*SC,0,7);c.fill();c.stroke()}
  drawK(c,k,CL.myTm,t,X,Y,(SIZE[k]||0.6)*SC);c.globalAlpha=1}}
 c.restore();
 // watts
 if(!CL.spect){const el=curElx();$('#elxF').style.width=(el*10)+'%';$('#elxT').textContent=Math.floor(el)+' mana';
  const hk=handKinds();document.querySelectorAll('.hc').forEach((h,i)=>h.classList.toggle('low',hk[i]&&C[hk[i]].c>el))}
}
requestAnimationFrame(render);

/* ---- émotes ---- */
$('#emoG').innerHTML=EMO.map((e,i)=>`<button data-e="${i}" class="${e.length>3?'w':''}">${esc(e)}</button>`).join('');
$('#emoQ').innerHTML=PIQ.map((e,i)=>`<button data-e="${EMO.length+i}">${esc(e)}</button>`).join('');
$('#bEmo').onclick=()=>{AU.init();$('#emoP').classList.toggle('on')};
$('#emoP').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;toHost({t:'emo',e:+b.dataset.e});$('#emoP').classList.remove('on')};
function onEmo(m){
 if(cur!='game'&&cur!='deck'&&cur!='wait')return;const r=CL.ros;if(!r)return;const all=r.mt?r.mt.pl:[];const who=all.find(p=>p.p==m.f)||r.pl.find(p=>p.p==m.f);if(!who)return;
 const txt=m.e<EMO.length?EMO[m.e]:PIQ[m.e-EMO.length];if(!txt)return;
 const tm=all.find(p=>p.p==m.f)?all.find(p=>p.p==m.f).tm:2;const mine=tm==CL.myTm;
 const d=document.createElement('div');d.className='bub';d.innerHTML=`<span class="who"></span><span class="${m.e<6?'e':''}"></span>`;d.children[0].textContent=who.n;d.children[1].textContent=txt;
 const g=$('#game');const sameSide=[...g.querySelectorAll('.bub')].length;
 d.style.left=(10+(sameSide%3)*20)+'px';if(mine)d.style.bottom=(170+(sameSide%2)*10)+'px';else d.style.top=(60+(sameSide%2)*10)+'px';
 if(cur=='game')g.appendChild(d);else{d.style.position='fixed';document.body.appendChild(d)}
 AU.sfx('emo');setTimeout(()=>d.remove(),2800);
}
$('#bSnd').onclick=()=>{AU.init();AU.set(!AU.on);$('#bSnd').textContent=AU.on?'🔊':'🔇'};$('#bSnd').textContent=AU.on?'🔊':'🔇';

/* ---- fin ---- */
const WINL=['Le royaume est à toi !','Gloire au vainqueur !','Les bardes chanteront ta victoire.','Couronne bien méritée !'];
const LOSEL=['Ton donjon est en ruines…','Retour à la taverne.','Le dragon a mangé ton plan.','Le roi est furieux.'];
function showEnd(r){
 if(cur!='game'){if(r.tour&&r.tour.champ&&!r.res){show('lobby');renderLobby(r);return}if(!r.mt){show('lobby');renderLobby(r);return}enterGame(r)}
 const o=$('#endO');const key=(r.res?r.res.mid:'')+'|'+(r.tour&&r.tour.champ);
 if(CL.ended!==key){CL.ended=key;
  const w=r.res?r.res.w:-1;const nm=tm=>r.mt.pl.filter(p=>p.tm==tm).map(p=>p.n).join(' & ');
  let T,S;if(CL.spect||w<0){T=w<0?'Égalité':'Victoire '+(w==CL.myTm?'des bleus':'des rouges');S=w<0?'Personne ne passe la norme.':nm(w)+' gagne'+(r.mt.pl.filter(p=>p.tm==w).length>1?'nt':'')+' !'}
  else if(w==CL.myTm){T='Victoire !';S=WINL[Math.random()*WINL.length|0];AU.sfx('win')}else{T='Défaite…';S=LOSEL[Math.random()*LOSEL.length|0];AU.sfx('lose')}
  if(r.res)S+=` (${r.res.cr[CL.myTm]} – ${r.res.cr[1-CL.myTm]} couronnes)`;
  if(r.tour&&r.tour.champ)S+=' · Champion du tournoi : '+r.tour.champ;
  $('#endT').textContent=T;$('#endS').textContent=S;
  const isT=r.cfg.mode=='tour';
  $('#endB').innerHTML=HOST?(isT&&!(r.tour&&r.tour.champ)?'<button class="btn" id="eNext">Match suivant</button>':'<button class="btn" id="eAgain">'+(isT?'Nouveau tournoi':'Revanche')+'</button>')+'<button class="btn ghost" id="eLobby">Salon</button>':'<p class="muted">L\'hôte choisit la suite…</p>';
  o.classList.add('on');AU.calm=true;
  const ag=$('#eAgain')||$('#eNext');if(ag)ag.onclick=()=>{if(isT&&r.tour&&r.tour.champ)HOST.tour=null;hostStart()};
  const lb=$('#eLobby');if(lb)lb.onclick=()=>{HOST.ph='lobby';HOST.match=null;sendRos()};
 }
}

/* ---- accueil ---- */
const QN=['Cyril','Gil','François','Sylvain'];if(store.name=='Gilles')store.name='Gil';
$('#nm').value=store.name||'';
$('#quick').innerHTML=QN.map(n=>`<button class="chip" data-n="${n}">${n}</button>`).join('');
$('#quick').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;$('#nm').value=b.dataset.n;nameSaved()};
$('#nm').oninput=nameSaved;function nameSaved(){store.name=myName();save();document.querySelectorAll('#quick .chip').forEach(c=>c.classList.toggle('on',c.dataset.n==$('#nm').value))}nameSaved();
function needName(){if(!$('#nm').value.trim()){toast("Indique ton prénom d'abord");$('#nm').focus();return false}return true}
const code4=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
$('#bCreate').onclick=async()=>{if(!needName())return;AU.init();const code=code4();if(!await connect(code,true))return;$('#netInfo').textContent='';mkHost(code,false);sendRos()};
$('#bJoin').onclick=async()=>{if(!needName())return;AU.init();const code=$('#joinCode').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(code))return toast('Le code fait 4 lettres');
 if(!await connect(code,false))return;$('#netInfo').textContent="Connecté, en attente de l'hôte…";const hi=()=>toHost({t:'hi',n:myName()});hi();CL.hiI=setInterval(hi,1500)};
function training(mode){if(!needName())return;AU.init();NET.mode='local';mkHost('SOLO',true);HOST.cfg={mode,dm:'draft',bots:true};
 if(mode=='2v2')HOST.pl[0].tm=0;hostStart()}
$('#bT1').onclick=()=>training('1v1');$('#bT2').onclick=()=>training('2v2');
$('#bHelp').onclick=()=>show('help');$('#bCat').onclick=()=>{renderCat();show('cat')};$('#bCatX').onclick=()=>show(HOST||CL.ros?'lobby':'home');$('#bHelpX').onclick=()=>show(HOST||CL.ros?'lobby':'home');

// affiche d'accueil
(function art(){const cvA=$('#homeArt'),c=cvA.getContext('2d');const t=now()/1000;
 let g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,'#2a3f7a');g.addColorStop(0.45,'#e9a25a');g.addColorStop(0.46,'#5f9c3e');g.addColorStop(1,'#3f7a2f');c.fillStyle=g;c.fillRect(0,0,640,440);
 c.fillStyle='rgba(255,240,200,.9)';c.beginPath();c.arc(520,150,34,0,7);c.fill();
 c.fillStyle='#3a4a6a';c.beginPath();c.moveTo(0,200);c.lineTo(90,140);c.lineTo(170,190);c.lineTo(260,120);c.lineTo(360,195);c.lineTo(470,135);c.lineTo(640,200);c.lineTo(640,205);c.lineTo(0,205);c.fill();
 g=c.createLinearGradient(0,250,0,290);g.addColorStop(0,'#2a6f9e');g.addColorStop(1,'#3f95c8');c.fillStyle=g;c.fillRect(0,262,640,34);
 c.fillStyle='#8a5e34';c.fillRect(150,252,70,54);c.fillRect(420,252,70,54);c.strokeStyle='rgba(60,35,15,.5)';for(let i=0;i<6;i++){c.beginPath();c.moveTo(150,252+i*9);c.lineTo(220,252+i*9);c.stroke();c.beginPath();c.moveTo(420,252+i*9);c.lineTo(490,252+i*9);c.stroke()}
 drawK(c,'tK',1,t,320,190,48,true);drawK(c,'tP',1,t,110,210,34,true);drawK(c,'tP',1,t,530,210,34,true);
 drawK(c,'ball',1,t,470,110,40,false,false,-1);drawK(c,'perc',1,t,200,235,28,false,true,1);drawK(c,'soud',1,t,380,240,26,false,true,-1);
 drawK(c,'tK',0,t,320,425,56,true);drawK(c,'cari',0,t,240,360,32,false,false,1,(t*1.2)%1<0.35?((t*1.2)%1)/0.35:0);drawK(c,'tech',0,t,150,375,26,false,true);
 drawK(c,'stag',0,t,410,355,20,false,true);drawK(c,'stag',0,t,440,368,20,false,true);drawK(c,'stag',0,t,418,385,20,false,true);
 drawK(c,'pate',0,t,560,320,30,false,false,-1,(t*0.8)%1<0.4?((t*0.8)%1)/0.4:0);drawK(c,'corn',0,t,90,330,24);
 if(cur=='home')requestAnimationFrame(art);else setTimeout(()=>requestAnimationFrame(art),500)})();
if(location.hostname=='localhost')window.__H=()=>HOST;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&HOST&&HOST.sim&&!HOST.local)toast('Hôte : garde le jeu ouvert, sinon la partie se fige')});
}
