(function(g){
const W=18,H=32,RIV=16,BR=[3.5,14.5];
// ty: u=troupe, b=bâtiment, s=sort ; ha=touche l'air ; tb=ne vise que les bâtiments
const C={
 stag:{n:'Stagiaires',c:2,ty:'u',cnt:3,hp:115,dmg:40,hs:1,rng:0.5,spd:1.7,r:0.35,d:"Trois stagiaires pleins d'entrain. Rapides, nombreux, fragiles."},
 tech:{n:'Technicien',c:3,ty:'u',hp:600,dmg:85,hs:1.1,rng:0.6,spd:1.15,r:0.45,d:'Le pro du tournevis. Solide au corps à corps.'},
 perc:{n:'Perceuse',c:4,ty:'u',hp:800,dmg:150,hs:1.4,rng:0.7,spd:1.9,r:0.5,tb:1,d:'Fonce sur les bâtiments et les perce. Ignore les troupes.'},
 chef:{n:'Chef de projet',c:6,ty:'u',hp:2700,dmg:170,hs:1.5,rng:0.7,spd:0.7,r:0.7,tb:1,d:'Énorme réservoir de PV. Ne vise que les bâtiments, ne lâche jamais son planning.'},
 soud:{n:'Fer à souder',c:4,ty:'u',hp:620,dmg:32,hs:0.4,rng:2.4,spd:1.0,r:0.45,ha:1,ramp:1,d:'Chauffe sur la même cible : les dégâts grimpent. Fond les gros.'},
 anal:{n:'Analyseur de spectre',c:4,ty:'u',hp:430,dmg:115,hs:1.3,rng:5.5,spd:1.0,r:0.5,ha:1,d:'Tire à distance, au sol comme en l\'air. Rien n\'échappe à son spectre.'},
 corn:{n:'Antenne cornet',c:5,ty:'u',hp:480,dmg:270,hs:1.9,rng:6.5,spd:0.9,r:0.5,ha:1,d:'Sniper : très longue portée, gros dégâts, tir lent.'},
 logp:{n:'Antenne log-périodique',c:5,ty:'u',hp:660,dmg:115,hs:1.5,rng:4.5,spd:0.9,r:0.55,spl:1.7,d:'Rayonne en zone sur les troupes au sol. Anti-essaim.'},
 dron:{n:'Drone de mesure',c:3,ty:'u',fly:1,ha:1,hp:340,dmg:75,hs:1.0,rng:3,spd:1.4,r:0.45,d:"Volant. Les troupes de corps à corps ne l'atteignent pas."},
 sond:{n:'Essaim de sondes',c:3,ty:'u',fly:1,ha:1,cnt:4,hp:85,dmg:40,hs:0.9,rng:0.7,spd:1.9,r:0.3,d:'Quatre sondes volantes et rapides. Craignent les dégâts de zone.'},
 cond:{n:'Condo inversé',c:2,ty:'u',hp:190,dmg:340,hs:0.1,rng:0.5,spd:2.1,r:0.4,tb:1,kam:1,spl:2,d:"Monté à l'envers. Court vers un bâtiment et explose."},
 ampl:{n:'Ampli GaN 1 kW',c:7,ty:'u',hp:3400,dmg:300,hs:1.7,rng:0.8,spd:0.65,r:0.8,d:'Le monstre du labo. Lent, increvable, cogne fort au sol.'},
 tesl:{n:'Bobine Tesla',c:4,ty:'b',hp:950,dmg:115,hs:0.9,rng:5.5,r:0.8,life:30,ha:1,d:'Bâtiment défensif : arcs électriques sur sol et air. Se décharge en 30 s.'},
 cafe:{n:'Machine à café',c:5,ty:'b',hp:850,r:0.8,life:35,spawn:'stag',si:3.5,d:'Bâtiment : sort un stagiaire toutes les 3,5 s pendant 35 s.'},
 esd:{n:'Décharge ESD',c:2,ty:'s',rad:2.5,dmg:175,stun:0.5,d:'Petite décharge en zone : dégâts et micro-étourdissement.'},
 brou:{n:'Brouillage CEM',c:4,ty:'s',rad:3,dmg:60,stun:3,d:'Brouille la zone : ennemis figés 3 s.'},
 foud:{n:'Onde de choc',c:6,ty:'s',rad:3,dmg:650,d:'Test foudre grandeur nature : gros dégâts en zone.'},
 serr:{n:'Café serré',c:2,ty:'s',rad:4,boost:6,d:'Alliés dans la zone : +35 % de vitesse et de cadence pendant 6 s.'},
 blin:{n:'Blindage cuivre',c:3,ty:'s',rad:3.5,shield:300,d:'Alliés dans la zone : bouclier de 300 PV.'},
 ball:{n:'Ballon-sonde',c:5,ty:'u',fly:1,hp:1150,dmg:400,hs:2.6,rng:0.5,spd:1.0,r:0.7,tb:1,d:'Tank volant : file droit sur les bâtiments et lâche de lourdes mesures.'},
 pate:{n:'Drone pâte thermique',c:4,ty:'u',fly:1,ha:1,hp:560,dmg:90,hs:1.6,rng:2.2,spd:1.2,r:0.55,spl:1.5,d:'Volant qui arrose de pâte thermique en zone, au sol comme en l\'air.'},
 cari:{n:'Cariste',c:5,ty:'u',hp:1550,dmg:170,hs:1.5,rng:0.8,spd:0.95,r:0.75,spl:1.3,d:'Tank sur chariot élévateur : ses fourches balaient tout autour de lui.'},
 qual:{n:'Contrôleurs qualité',c:3,ty:'u',cnt:2,ha:1,hp:260,dmg:62,hs:1.1,rng:5,spd:1.1,r:0.4,d:'Deux tireurs à distance, sol et air. Rien ne passe le contrôle.'},
 comm:{n:'Commerciaux',c:5,ty:'u',cnt:4,hp:460,dmg:80,hs:1.4,rng:0.6,spd:1.15,r:0.42,d:'Quatre commerciaux qui foncent au contact. Solides et nombreux.'},
 four:{n:'Four de refusion',c:5,ty:'b',hp:1250,dmg:30,hs:0.4,rng:6,r:0.85,life:30,ha:1,ramp:1,d:'Bâtiment : rayon qui chauffe de plus en plus sur la même cible. Fait fondre les tanks.'},
 gene:{n:'Générateur de signaux',c:3,ty:'b',hp:720,dmg:95,hs:0.9,rng:5.5,r:0.75,life:25,d:'Petit bâtiment défensif pas cher. Tire au sol seulement.'},
 chau:{n:'Surchauffe',c:4,ty:'s',rad:2.5,dmg:390,d:'Boule de chaleur : dégâts moyens en zone.'},
 dej:{n:'Pause déjeuner',c:3,ty:'s',rad:3.5,heal:450,d:'Alliés dans la zone : rendent jusqu\'à 450 PV.'}
};
const IDS=Object.keys(C);
const KINDS=[...IDS,'tP','tK'];
const KI={};KINDS.forEach((k,i)=>KI[k]=i);
const COMBOS=[
 {id:'banc',n:'Banc de mesure',a:['anal','corn'],d:'Analyseur + Cornet : portée +20 %'},
 {id:'outil',n:'Caisse à outils',a:['tech','perc'],d:'Technicien + Perceuse : PV +25 %'},
 {id:'pause',n:'Pause café',a:['cafe','serr'],d:'Machine à café + Café serré : un stagiaire toutes les 2,5 s'},
 {id:'faraday',n:'Cage de Faraday',a:['blin','brou'],d:'Blindage + Brouillage : bouclier +150, brouillage +1 s'},
 {id:'ht',n:'Haute tension',a:['tesl','foud'],d:'Tesla + Onde de choc : dégâts +30 %'},
 {id:'esc',n:'Escadrille',a:['dron','sond'],d:'Drone + Sondes : vitesse +25 %, dégâts +15 %'},
 {id:'chauffe',n:'Ça chauffe !',a:['soud','ampl'],d:'Fer à souder + Ampli : chauffe 2× plus vite, ampli +15 % dégâts'},
 {id:'retard',n:'Projet en retard',a:['chef','stag'],d:'Chef + Stagiaires : 4 stagiaires, chef +15 % vitesse'},
 {id:'cms',n:'Ligne CMS',a:['four','pate'],d:'Four de refusion + Pâte thermique : four chauffe 2× plus vite, pâte +20 % dégâts'},
 {id:'livr',n:'Livraison express',a:['cari','ball'],d:'Cariste + Ballon-sonde : ballon +25 % vitesse, cariste +20 % PV'},
 {id:'after',n:'Afterwork',a:['comm','dej'],d:'Commerciaux + Pause déjeuner : soin +50 %, commerciaux +10 % vitesse'},
 {id:'audit',n:'Audit complet',a:['qual','anal'],d:'Contrôleurs + Analyseur : portée +1 case'}
];
const TXT={
 stag:['Lutins chapardeurs',"Trois lutins vifs et voleurs. Rapides, nombreux, fragiles."],
 tech:['Garde du château',"Épée, bouclier et sens du devoir. Solide au corps à corps."],
 perc:['Rennes de guerre',"Chargent tête baissée vers les bâtiments. Ignorent les troupes."],
 chef:['Troll des collines',"Montagne de PV. Ne vise que les bâtiments et ne s'arrête jamais."],
 soud:['Sorcière du marais',"Sa malédiction s'intensifie sur la même cible. Fait fondre les gros."],
 anal:['Arbalétrière',"Tire à distance, au sol comme en l'air."],
 corn:['Archer elfe',"Tireur d'élite : très longue portée, gros dégâts, tir lent."],
 logp:['Bombardier nain',"Lance des barils de poudre qui explosent en zone, au sol."],
 dron:['Griffon',"Volant. Ses rafales frappent à distance. Le corps à corps ne l'atteint pas."],
 sond:['Feux follets',"Quatre esprits volants et rapides. Craignent les dégâts de zone."],
 cond:['Gnome artificier',"Pousse un tonneau de poudre jusqu'au premier bâtiment… et boum."],
 ampl:['Ogre cuirassé',"Lent, increvable, son marteau écrase tout au sol."],
 tesl:['Tour de mage',"Bâtiment défensif : éclairs arcaniques sur sol et air. Disparaît en 30 s."],
 cafe:['Taverne',"Bâtiment : un lutin en sort toutes les 3,5 s pendant 35 s."],
 esd:['Étincelle arcanique',"Petite explosion magique : dégâts et micro-étourdissement."],
 brou:['Souffle de givre',"Gèle la zone : ennemis figés 3 s."],
 foud:['Météore',"Un rocher en flammes tombe du ciel : gros dégâts en zone."],
 serr:['Cor de guerre',"Alliés dans la zone : +35 % de vitesse et de cadence pendant 6 s."],
 blin:['Bénédiction',"Alliés dans la zone : bouclier sacré de 300 PV."],
 ball:['Dragon de siège',"Tank volant : file droit sur les bâtiments et les écrase."],
 pate:['Dragonnet',"Petit dragon volant qui crache du feu en zone, au sol comme en l'air."],
 cari:['Roi au marteau',"Le Roi en personne : tank dont le marteau frappe tout autour de lui."],
 qual:['Frondeuses',"Deux tireuses à distance, sol et air. Pas chères et précises."],
 comm:['Mercenaires',"Quatre mercenaires à la hache qui foncent au contact."],
 four:['Autel de feu',"Bâtiment : rayon de flammes qui chauffe de plus en plus sur la même cible."],
 gene:['Baliste',"Petite défense pas chère. Tire au sol seulement."],
 chau:['Bombe incendiaire',"Fiole explosive : dégâts moyens en zone."],
 dej:['Potion de soin',"Alliés dans la zone : rendent jusqu'à 450 PV."]
};
for(const k in TXT){C[k].n=TXT[k][0];C[k].d=TXT[k][1]}
const CTXT={banc:['Compagnie d\'archers','Arbalétrière + Archer elfe : portée +20 %'],outil:['Cavalerie','Garde + Rennes : PV +25 %'],pause:['Tournée générale','Taverne + Cor de guerre : un lutin toutes les 2,5 s'],faraday:['Hiver béni','Bénédiction + Givre : bouclier +150, gel +1 s'],ht:['Haute magie','Tour de mage + Météore : dégâts +30 %'],esc:['Ciel ensorcelé','Griffon + Feux follets : vitesse +25 %, dégâts +15 %'],chauffe:['Ogre envoûté','Sorcière + Ogre : malédiction 2× plus rapide, ogre +15 % dégâts'],retard:['Troll et sa bande','Troll + Lutins : 4 lutins, troll +15 % vitesse'],cms:['Nid de dragon','Autel de feu + Dragonnet : autel chauffe 2× plus vite, dragonnet +20 % dégâts'],livr:['Monture royale','Roi + Dragon de siège : dragon +25 % vitesse, roi +20 % PV'],after:['Festin','Mercenaires + Potion : soin +50 %, mercenaires +10 % vitesse'],audit:['Tir groupé','Frondeuses + Arbalétrière : portée +1 case']};
for(const c of COMBOS)if(CTXT[c.id]){c.n=CTXT[c.id][0];c.d=CTXT[c.id][1]}
const EMO=['👍','✌️','💪','😡','😂','👌','⚽ Allez l\'OM !'];
const PIQ=["Retourne à ta taverne !","Même un lutin fait mieux","Mon dragon a faim…","Ton roi pleure","Rends ta couronne !","Abracadabra… raté !","Va nettoyer les écuries","Pour le Roi !"];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function activeCombos(deck){return COMBOS.filter(c=>c.a.every(k=>deck.includes(k)))}
function stat(k,cm){
 const s=Object.assign({},C[k]);const h=n=>cm.includes(n);
 if(h('banc')&&(k=='anal'||k=='corn'))s.rng*=1.2;
 if(h('outil')&&(k=='tech'||k=='perc'))s.hp*=1.25;
 if(h('pause')&&k=='cafe')s.si=2.5;
 if(h('faraday')){if(k=='blin')s.shield+=150;if(k=='brou')s.stun+=1}
 if(h('ht')&&(k=='tesl'||k=='foud'))s.dmg*=1.3;
 if(h('esc')&&(k=='dron'||k=='sond')){s.spd*=1.25;s.dmg*=1.15}
 if(h('chauffe')){if(k=='soud')s.rampK=2;if(k=='ampl')s.dmg*=1.15}
 if(h('retard')){if(k=='stag')s.cnt=4;if(k=='chef')s.spd*=1.15}
 if(h('cms')){if(k=='four')s.rampK=2;if(k=='pate')s.dmg*=1.2}
 if(h('livr')){if(k=='ball')s.spd*=1.25;if(k=='cari')s.hp*=1.2}
 if(h('after')){if(k=='dej')s.heal*=1.5;if(k=='comm')s.spd*=1.1}
 if(h('audit')&&(k=='qual'||k=='anal'))s.rng+=1;
 return s;
}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const r1=v=>Math.round(v*10)/10;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function addTower(S,tm,x,y,k){
 const T=k=='tK'?{hp:2600,dmg:70,hs:1,rng:7,r:1.5}:{hp:1500,dmg:55,hs:0.8,rng:7.5,r:1.1};
 S.ents.push({id:S.nid++,k,tm,x,y,hp:T.hp,mhp:T.hp,sh:0,r:T.r,air:false,bld:true,tw:true,spd:0,rng:T.rng,dmg:T.dmg,hs:T.hs,cd:0,ha:true,spl:0,stun:0,boost:0,dep:0,act:k=='tP',cm:[]});
}
function newSim(players){
 const S={t:0,ents:[],nid:1,pl:{},cr:[0,0],fx:[],over:null,q:[],ot:false,m:new Map()};
 for(const p of players){
  const d=shuffle(p.deck);
  S.pl[p.p]={p:p.p,n:p.n,tm:p.tm,bot:!!p.bot,el:5,hand:d.slice(0,4),queue:d.slice(4),cm:activeCombos(p.deck).map(c=>c.id),seq:0,ai:1+Math.random()};
 }
 for(const tm of [0,1]){const Y=y=>tm?H-y:y;addTower(S,tm,3.5,Y(26.5),'tP');addTower(S,tm,14.5,Y(26.5),'tP');addTower(S,tm,9,Y(29.6),'tK')}
 return S;
}
function spawn(S,k,tm,x,y,ow,cm,dep){
 const s=stat(k,cm);
 const e={id:S.nid++,k,tm,x:clamp(x,0.4,W-0.4),y:clamp(y,0.4,H-0.4),hp:s.hp,mhp:s.hp,sh:0,r:s.r||0.45,air:!!s.fly,bld:s.ty=='b',spd:s.spd||0,rng:s.rng||0,dmg:s.dmg||0,hs:s.hs||1,cd:0.3,tb:!!s.tb,ha:!!s.ha,spl:s.spl||0,kam:!!s.kam,ramp:!!s.ramp,rampK:s.rampK||1,rh:0,rt:0,life:s.life||0,spawn:s.spawn||null,si:s.si||0,st:1.5,stun:0,boost:0,dep:dep==null?1:dep,ow,cm,tgt:0};
 S.ents.push(e);return e;
}
function canHit(e,t){
 if(t.tm==e.tm||t.hp<=0)return false;
 if(e.tb&&!t.bld)return false;
 if(t.air&&!e.ha)return false;
 return true;
}
function findTarget(S,e,sight){
 let best=null,bd=1e9;
 for(const t of S.ents){if(!canHit(e,t))continue;const d=dist(e,t)-t.r;if(d<bd&&d<=sight){bd=d;best=t}}
 return best;
}
function defaultGoal(S,e){
 let best=null,bd=1e9;
 for(const t of S.ents){if(!t.tw||t.tm==e.tm||t.hp<=0)continue;const d=dist(e,t);if(d<bd){bd=d;best=t}}
 return best;
}
function hurt(S,t,d){if(t.sh>0){const a=Math.min(t.sh,d);t.sh-=a;d-=a}t.hp-=d;if(t.k=='tK')t.act=true}
function boom(S,tm,x,y,rad,dmg,layer,twm){
 for(const t of S.ents){if(t.tm==tm||t.hp<=0)continue;if(layer==0&&t.air)continue;
  if(Math.hypot(t.x-x,t.y-y)<=rad+t.r*0.5)hurt(S,t,t.tw?dmg*twm:dmg)}
}
function attack(S,e,t){
 let dmg=e.dmg;
 if(e.ramp){if(e.rt!==t.id){e.rt=t.id;e.rh=0}e.rh++;dmg*=Math.min(7,1+0.3*e.rh*e.rampK)}
 if(e.kam){boom(S,e.tm,t.x,t.y,e.spl,dmg,0,1);e.hp=0;e.kx=1;S.fx.push(['x',r1(t.x),r1(t.y),e.spl]);return}
 if(e.rng>1.5||e.tw)S.fx.push(['p',r1(e.x),r1(e.y),r1(t.x),r1(t.y),KI[e.k],e.id]);
 else S.fx.push(['m',r1(t.x),r1(t.y),e.id]);
 if(e.spl)boom(S,e.tm,t.x,t.y,e.spl,dmg,t.air?1:0,1);else hurt(S,t,dmg);
}
function nearestBridge(x,gx){return BR.reduce((a,b)=>Math.abs(x-b)+Math.abs(gx-b)<Math.abs(x-a)+Math.abs(gx-a)?b:a)}
function move(S,e,t,dt){
 let g=t||defaultGoal(S,e);if(!g)return;
 let gx=g.x,gy=g.y;
 if(!e.air){
  const inBand=Math.abs(e.y-RIV)<1.3;
  const cross=(e.y-RIV)*(gy-RIV)<0;
  if(cross||(inBand&&Math.abs(gy-RIV)>=1.3)){
   const b=nearestBridge(e.x,gx);
   if(Math.abs(e.x-b)>0.35&&!inBand){gx=b;gy=RIV+Math.sign(e.y-RIV)*1.4}
   else{gx=b;gy=RIV+Math.sign(gy-RIV||1)*1.6}
  }
 }
 const dx=gx-e.x,dy=gy-e.y,d=Math.hypot(dx,dy);if(d<0.01)return;
 const sp=Math.min(e.spd*dt,d);e.x+=dx/d*sp;e.y+=dy/d*sp;
}
function deploy(S,p,k,x,y){
 const s=stat(k,p.cm);
 if(s.ty=='s'){
  S.fx.push(['z',r1(x),r1(y),s.rad,KI[k]]);
  for(const t of S.ents){if(t.hp<=0)continue;if(Math.hypot(t.x-x,t.y-y)>s.rad+t.r*0.5)continue;
   if(t.tm!=p.tm){if(s.dmg)hurt(S,t,t.tw?s.dmg*0.35:s.dmg);if(s.stun)t.stun=Math.max(t.stun,t.tw?s.stun*0.5:s.stun)}
   else if(!t.tw){if(s.boost)t.boost=s.boost;if(s.shield)t.sh=Math.max(t.sh,s.shield);if(s.heal)t.hp=Math.min(t.mhp,t.hp+s.heal)}}
  return;
 }
 const n=s.cnt||1;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2+0.4,rr=n>1?0.55:0;spawn(S,k,p.tm,x+Math.cos(a)*rr,y+Math.sin(a)*rr,p.p,p.cm)}
 S.fx.push(['D',r1(x),r1(y),p.tm]);
}
function doPlay(S,m){
 const p=S.pl[m.f];if(!p)return;
 if(m.sq!=null){if(m.sq<=p.seq)return;p.seq=m.sq}
 const k=p.hand[m.c];if(!k)return;const s=C[k];
 if(p.el<s.c)return;
 let x=clamp(+m.x||0,0.5,W-0.5),y=clamp(+m.y||0,0.5,H-0.5);
 if(s.ty!='s')y=p.tm==0?Math.max(y,17.3):Math.min(y,H-17.3);
 p.el-=s.c;p.hand[m.c]=p.queue.shift();p.queue.push(k);
 deploy(S,p,k,x,y);
}
function botThink(S,p){
 const tm=p.tm,mine=y=>tm==0?y>RIV:y<RIV;
 const aff=p.hand.map((k,i)=>({k,i,s:C[k]})).filter(o=>o.s.c<=p.el);
 if(!aff.length)return;
 const play=(o,x,y)=>S.q.push({f:p.p,c:o.i,x,y});
 const own=y=>tm==0?y:H-y;
 const threats=S.ents.filter(e=>e.tm!=tm&&!e.tw&&e.hp>0&&mine(e.y));
 if(threats.length){
  const t=threats.reduce((a,b)=>(tm==0?b.y>a.y:b.y<a.y)?b:a);
  const near=threats.filter(e=>dist(e,t)<3);
  const air=near.some(e=>e.air);
  const hpSum=near.reduce((a,e)=>a+e.hp,0);
  const sp=aff.find(o=>o.s.ty=='s'&&o.s.dmg&&(near.length>=3||(o.k=='foud'&&hpSum>900)||(o.k=='brou'&&hpSum>1500)));
  if(sp&&Math.random()<0.8)return play(sp,t.x,t.y);
  let cands=aff.filter(o=>o.s.ty!='s'&&!o.s.tb&&!o.s.spawn&&(!air||o.s.ha));
  if(near.length>=3){const z=cands.filter(o=>o.s.spl||o.k=='tesl');if(z.length)cands=z}
  if(cands.length){const o=cands[Math.random()*cands.length|0];let y=t.y+(tm==0?2.5:-2.5);y=tm==0?Math.max(17.5,y):Math.min(H-17.5,y);return play(o,clamp(t.x,1,W-1),y)}
  return;
 }
 if(p.el>=8.5||Math.random()<0.1){
  const units=aff.filter(o=>o.s.ty=='u'||o.s.spawn);
  if(units.length){const o=units[Math.random()*units.length|0];const lane=BR[Math.random()*2|0];const big=o.s.hp>1500||o.s.spawn;return play(o,lane+(Math.random()-.5),own(big?29:18.5))}
  if(p.el>=9.5){const o=aff[0];
   if(o.s.ty=='s'&&o.s.dmg){const tw=S.ents.find(e=>e.tw&&e.tm!=tm&&e.hp>0);if(tw)return play(o,tw.x,tw.y)}
   const mineU=S.ents.filter(e=>e.tm==tm&&!e.tw&&!e.bld);if(mineU.length){const u=mineU[0];return play(o,u.x,u.y)}
   if(o.s.ty=='b')return play(o,9,own(22));
  }
 }
}
function end(S,w){S.over={w,cr:S.cr.slice()}}
function step(S,dt){
 if(S.over)return;
 S.t+=dt;
 const reg=S.ot?3:S.t>=120?2:1;
 for(const p of Object.values(S.pl))p.el=Math.min(10,p.el+dt*reg/2.8);
 for(const m of S.q.splice(0))doPlay(S,m);
 for(const p of Object.values(S.pl))if(p.bot){p.ai-=dt;if(p.ai<=0){p.ai=0.7+Math.random()*0.9;botThink(S,p)}}
 const E=S.ents;S.m=new Map(E.map(e=>[e.id,e]));S.tick=(S.tick||0)+1;
 for(const e of (S.tick%2?E:E.slice().reverse())){
  if(e.hp<=0)continue;
  if(e.dep>0){e.dep-=dt;continue}
  if(e.life)e.hp-=e.mhp/e.life*dt;
  if(e.stun>0){e.stun-=dt;continue}
  const bm=e.boost>0?1.35:1;if(e.boost>0)e.boost-=dt;
  if(e.spawn){e.st-=dt;if(e.st<=0){e.st=e.si;spawn(S,e.spawn,e.tm,e.x+(Math.random()-.5),e.y+(e.tm?1.2:-1.2),e.ow,e.cm,0.3)}}
  if(e.tw&&!e.act)continue;
  if(!e.dmg)continue;
  const sight=e.bld?e.rng:Math.max(e.rng+0.5,5.5);
  let t=e.tgt?S.m.get(e.tgt):null;
  if(t&&(t.hp<=0||dist(e,t)-t.r>(e.bld?e.rng+e.r:sight+1.5)))t=null;
  if(t&&!e.bld&&!t.bld&&e.rng<1.5){const n=findTarget(S,e,sight);if(n&&dist(e,n)<dist(e,t)-1)t=n}
  if(!t){t=findTarget(S,e,e.bld?e.rng+e.r:sight);e.tgt=t?t.id:0}
  e.cd-=dt*bm;
  if(t&&dist(e,t)<=e.rng+e.r+t.r){if(e.cd<=0){e.cd=e.hs;attack(S,e,t)}}
  else{if(e.cd<0)e.cd=0;if(e.spd)move(S,e,t,dt*bm)}
 }
 // séparation
 const M=E.filter(e=>e.hp>0);
 for(let i=0;i<M.length;i++){const a=M[i];for(let j=i+1;j<M.length;j++){const b=M[j];
  if(a.air!=b.air||(a.bld&&b.bld))continue;
  let dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r;if(Math.abs(dx)>R||Math.abs(dy)>R)continue;
  let d=Math.hypot(dx,dy);if(d>=R)continue;if(d<1e-3){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}
  const ov=(R-d)*0.5,nx=dx/d,ny=dy/d;
  if(a.bld){b.x+=nx*ov*2;b.y+=ny*ov*2}else if(b.bld){a.x-=nx*ov*2;a.y-=ny*ov*2}
  else{const ma=a.r*a.r,mb=b.r*b.r,f=2*ov/(ma+mb);a.x-=nx*f*mb;a.y-=ny*f*mb;b.x+=nx*f*ma;b.y+=ny*f*ma}
 }}
 for(const e of M){if(e.bld)continue;e.x=clamp(e.x,0.4,W-0.4);e.y=clamp(e.y,0.4,H-0.4);
  if(!e.air&&Math.abs(e.y-RIV)<1){const b=BR[0]+BR[1]>2*e.x?BR[0]:BR[1];e.x=clamp(e.x,b-0.9,b+0.9)}}
 for(const e of E){if(e.hp<=0&&!e.dead){e.dead=1;
  if(e.tw){const en=1-e.tm;S.fx.push(['T',r1(e.x),r1(e.y),e.tm]);
   if(e.k=='tK'){S.cr[en]=3;end(S,en)}else{S.cr[en]++;for(const k of E)if(k.tw&&k.tm==e.tm&&k.k=='tK')k.act=true}}
  else if(!e.kx)S.fx.push(['d',r1(e.x),r1(e.y)])}}
 S.ents=E.filter(e=>!e.dead);
 if(!S.over){
  if(!S.ot&&S.t>=180){if(S.cr[0]!=S.cr[1])end(S,S.cr[0]>S.cr[1]?0:1);else S.ot=true}
  else if(S.ot){if(S.cr[0]!=S.cr[1])end(S,S.cr[0]>S.cr[1]?0:1);
   else if(S.t>=240){const h=[0,1].map(tm=>Math.min(...S.ents.filter(e=>e.tw&&e.tm==tm).map(e=>e.hp/e.mhp)));end(S,Math.abs(h[0]-h[1])<1e-6?-1:h[0]>h[1]?0:1)}}
 }
}
function snap(S){
 const E=S.ents.map(e=>[e.id,KI[e.k],e.tm,Math.round(e.x*10),Math.round(e.y*10),e.tw?Math.max(0,Math.ceil(e.hp)):Math.max(1,Math.ceil(e.hp/e.mhp*100)),(e.stun>0?1:0)|(e.boost>0?2:0)|(e.sh>0?4:0)|(e.dep>0?8:0)|(e.act?16:0)]);
 const X={};for(const p of Object.values(S.pl))X[p.p]=[Math.round(p.el*10),...p.hand.map(k=>KI[k]),KI[p.queue[0]],p.seq];
 const m={t:'st',T:Math.round(S.t*10),E,X,cr:S.cr.slice(),ot:S.ot?1:0,fx:S.fx.splice(0,30)};
 if(JSON.stringify(m).length>3800)m.fx=m.fx.filter(f=>f[0]=='T'||f[0]=='z'||f[0]=='x');
 return m;
}
function botDeck(){return shuffle(IDS).slice(0,8)}
g.CF={W,H,RIV,BR,C,IDS,KINDS,KI,COMBOS,EMO,PIQ,shuffle,activeCombos,stat,newSim,step,snap,botDeck};
})(typeof window!='undefined'?window:globalThis);
