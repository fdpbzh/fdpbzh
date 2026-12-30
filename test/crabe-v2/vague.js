/* ===== LA SIMULATION =====
   Aucun dessin ici. Pas de temps fixe, hasard tiré d'une graine, entrées entières :
   un serveur peut rejouer une partie à partir de la graine et de la trace.

   Quatre spots. Sur chacun, une seule et même vague, pour tout le monde et à chaque fois : on apprend à la surfer. L'autre côté du pic est son image dans un miroir,
   au dessin et au doigt. Personne n'a donc d'avantage. Seules les mouettes ne passent jamais deux fois exactement au même moment.

   La vague tube du début à la fin, avec une épaule ouverte devant pour les manœuvres. Puis tout ferme d'un coup, et il finit en longeant la vague
   devant la mousse, sans pouvoir tomber.

   Les commandes : un joystick (haut, bas, vers l'épaule il accélère, vers la mousse c'est le frein à main) et trois boutons, dont l'effet dépend de la place.
                                        F, il tourne dans un sens    D, il tourne dans l'autre    P, le gros virage
     le creux, en haut de vague                alley-oop                   air 360                     snap
     le creux, en bas de vague                 toupie                      reverse                     snap, avec un vrai bottom turn
     le plat, sur l'épaule                     toupie                      reverse                     roundhouse
   Parti d'en bas et frappé là où la lèvre va se jeter, tout paie plus. Dans le tube, rien à tenter : un bouton le fait redescendre.
   Le roundhouse est un huit couché : il monte chercher le haut de la vague (ou il y est déjà), fait la boucle, revient par le bas et va taper la lèvre.
   F ou D pendant qu'il remonte, et il repart de la lèvre en tournant. Le floater n'a pas de bouton : on monte tout en haut et on y reste.
   Quand tout ferme, la dernière figure compte plus que les autres : n'importe lequel des trois boutons, sur la lèvre ou même sur la mousse, une seule fois.

   La lèvre : toute la force de la vague se jette à une certaine hauteur j, autour de 95 % de la vague. Elle
   emporte ce qu'il y a au-dessus et autant en dessous. Plus j est bas, plus la lèvre est épaisse, plus la section est
   creuse, plus on peut s'enfoncer. Et ça tombe par sections de vingt à quarante mètres, qui se chevauchent : la suivante
   part avant que celle d'avant ait touché l'eau, sans jamais s'arrêter. On les voit arriver sur l'épaule.

   Le score, comme en surf : un tube doit être long ET profond. Le bec dehors, ça ne rapporte
   presque rien ; entièrement recouvert, nettement plus ; tout au fond, contre la mousse, le jackpot.
   Les points d'un tube ne comptent que si on en ressort. Les manœuvres paient à la réception, de moins en moins si on refait toujours la même.
   Chaque mouette touchée en l'air ajoute un cran, x2, x3, x4..., sur tout ce qui suit et jusqu'à la fin de la vague.

   Le score : des points, sans plafond. Chaque spot a son tarif pour les tubes et pour les figures, réglé pour qu'une bonne vague y fasse autour de 10 000 : la petite n'est pas perdante, la géante n'est pas donnée. */
const SIM = (() => {
  /* Le sinus, l'exponentielle et la puissance du navigateur n'arrondissent pas pareil d'un téléphone à l'autre. Ceux-ci ne font que des additions, des multiplications et des divisions :
     le téléphone et le serveur trouvent le même score, au point près. */
  const LN2 = 0.6931471805599453, TAU = 6.283185307179586;
  const SIN = x => { x -= TAU*Math.floor(x/TAU+.5); if (x>1.5707963267948966) x=3.141592653589793-x; else if (x<-1.5707963267948966) x=-3.141592653589793-x; const z=x*x;
    return x*(1-z/6*(1-z/20*(1-z/42*(1-z/72*(1-z/110*(1-z/156*(1-z/210))))))); };
  const EXP = x => { if (x<-60) return 0; if (x>60) x=60; const n=Math.floor(x/LN2+.5), z=x-n*LN2; let e=1+z*(1+z/2*(1+z/3*(1+z/4*(1+z/5*(1+z/6*(1+z/7*(1+z/8*(1+z/9*(1+z/10))))))))); for (let i=n;i>0;i--) e*=2; for (let i=n;i<0;i++) e/=2; return e; };
  const LOG = x => { let n=0; while (x>1.5){ x/=2; n++; } while (x<.75){ x*=2; n--; } const z=(x-1)/(x+1), q=z*z; return n*LN2+2*z*(1+q*(1/3+q*(1/5+q*(1/7+q*(1/9+q*(1/11+q*(1/13+q*(1/15+q/17)))))))); };
  const POW = (x,p) => x>1e-300 ? EXP(p*LOG(x)) : 0;
  const DT = 1/120, CORPS = 1.6, APPROCHE = 1.8, DEBOUT = -.10, AMONT = 27, PERIODE = 9.5, ELAN = 1.5, PAS = .5, HAUTEUR = 2.6, POMPE = 5.4, SEUIL = .14, RAGE = 4, STALL = 176, LARGE = 15;
  /* les quatre spots.
     dir : 1, une gauche ; -1, une droite ; 0, un pic qui déroule des deux côtés. taille : 1, c'est une vague d'un mètre quatre-vingts ou deux ; haut : comment elle change en avançant, [instant, part de la taille].
     v : sa vitesse. clos : l'instant où tout ferme. creux : de la section molle (0,25) à la section carrée (1). jet : 1, la lèvre retombe au pied et ça tube ; plus bas, elle s'émiette en haut de la face.
     tient : combien de temps le tube reste ouvert. sec : ses sections, [longueur la plus courte, ce qui peut s'ajouter, à quel point elles se jettent d'un coup]. saut : la hauteur des airs par rapport à la vague.
     T : le tarif des tubes. F : le tarif des figures */
  const SPOTS = [
    /* une petite gauche qui n'en finit pas : elle s'émiette, elle attend, avec deux petites sections qui creusent un peu */
    { cle:'cpoint', dir:1, graine:41, taille:.76, haut:[[0,.94],[30,.98],[60,.90]], v:14.6, clos:56, tient:[[0,.9],[60,.9]], mou:11, saut:1.12, sec:[26,20,.20], T:2.2, F:2.2, creux:[[0,.24],[19,.26],[22,.50],[26,.26],[41,.28],[44,.54],[48,.30],[60,.3]], jet:[[0,.55],[18,.55],[22,.95],[27,.55],[40,.55],[44,1],[49,.6],[60,.8]] },
    /* une longue droite, un mur qui file à perte de vue, coupé de sections qui se jettent d'un coup */
    { cle:'wowbay', dir:-1, graine:7, taille:1.26, haut:[[0,.92],[12,1.0],[34,1.04],[50,.96]], v:20.4, clos:47, tient:[[0,1.0],[14,1.0],[17,1.25],[23,1.2],[26,1.0],[35,1.0],[38,1.3],[60,1.2]], mou:9, saut:.95, sec:[34,16,.42], T:0.6, F:0.5, creux:[[0,.36],[13,.42],[16,.78],[22,.76],[26,.38],[35,.42],[38,.84],[44,.80],[60,.5]], jet:[[0,.90],[12,.92],[15,1],[60,1]] },
    /* une gauche qui part à 70 % et qui grossit tout du long : le plus gros tube est au bout */
    { cle:'scary', dir:1, graine:23, taille:1.34, haut:[[0,.66],[8,.70],[16,.80],[24,.98],[29,1.04],[60,1]], v:17.8, clos:31, tient:[[0,.95],[12,1.05],[22,1.5],[29,1.75],[60,1.5]], mou:7, saut:1, sec:[24,14,.30], T:1.3, F:0.85, creux:[[0,.34],[8,.44],[14,.62],[20,.84],[27,1.0],[60,1]], jet:[[0,.88],[6,.96],[11,1],[60,1]] },
    /* un pic : le plus gros du tube tout de suite, une épaule qui s'effondre dans la passe, et c'est fini */
    { cle:'shack', dir:0, graine:12, taille:1.50, haut:[[0,1.0],[9,1.0],[15,.82],[21,.66],[60,.6]], v:20.8, clos:20, tient:[[0,1.75],[8,1.7],[13,1.1],[60,.9]], mou:6, saut:.9, sec:[22,12,.30], T:0.85, F:1.05, creux:[[0,.92],[8,.96],[12,.60],[16,.40],[60,.4]], jet:[[0,1],[12,1],[17,.88],[60,.88]] }
  ];
  const clamp = (x,a,b) => x<a?a:x>b?b:x;
  const suite = (l,t) => { let i=0; while (i<l.length-2 && t>l[i+1][0]) i++; const a=l[i], b=l[i+1]; return a[1]+(b[1]-a[1])*clamp((t-a[0])/(b[0]-a[0]),0,1); };
  const ease = x => { x = clamp(x,0,1); return x*x*(3-2*x); };
  const lerp = (a,b,k) => a+(b-a)*k;
  function hasard(g){
    let a = g>>>0;
    return () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15,1|a);
      t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  }

  /* ----- La vague, tranche par tranche -----
     Chaque tranche, à d mètres du début, casse à son heure tb(d). Tout en découle : sa lèvre
     tombe, touche l'eau, le tube tient un moment, puis la mousse. La pente de tb est la vitesse
     de déroulement ; le creux c dit si la lèvre retombe en bas (gros tube) ou haut (petite poche). */
  const touche = c => .62*POW(1-clamp(c,0,1),.85);                      // hauteur où la lèvre retombe
  const jet = s => .97-.05*s;                                                // la hauteur où elle se jette, selon le creux s de la section
  const epais = s => 2*(1-jet(s));                                           // ce qu'elle emporte, au-dessus et en dessous
  /* le dessous de la lèvre, k allant de 0 (elle part) à 1 (elle touche l'eau) ; haut est la hauteur d'où il part */
  const levre = (k,bas,haut) => bas+(haut-bas)*POW(1-POW(clamp(k,0,1),2.1),1/1.6);
  const aHauteur = (y,bas,haut) => y>=haut ? 0 : POW(1-POW(clamp((y-bas)/(haut-bas),0,1),1.6),1/2.1);
  const tChute = (c,h) => Math.sqrt(2*HAUTEUR*h*(.74-touche(c))/9.81);       // chute libre depuis le dessous de la lèvre
  const tFerme = (c,h,k,s) => tChute(c,h)+(.10+.44*clamp(c,0,1.1))*(k||1)*(.84+.40*s);     // fin de vie du tube à cet endroit
  const lire = (tab,d) => { const x=clamp(d/PAS,0,tab.length-1.001), i=x|0; return tab[i]+(tab[i+1]-tab[i])*(x-i); };

  function vague(r,n,ta,sp,ecart=0){                                            // ecart : sur l'accueil, les vagues qui passent ne sont pas toutes tout à fait pareilles
    const taille = sp.taille*(1+ecart), v0 = sp.v;
    const clos = sp.clos, fin = clos+3.4, seg = []; let tot = 38+r()*14; seg.push({n:'ligne',l:tot});
    while (tot < fin*v0*1.25){
      const x=r(), nom = x<.40 ? 'rapide' : x<.70 ? 'petit' : 'bol', l = 26+r()*16, m = 30+r()*32;
      seg.push({n:nom,l,k: nom==='rapide' ? 1.10+r()*.10 : nom==='petit' ? .94-r()*.04 : 1.05}, {n:'ligne',l:m}); tot += l+m;
    }
    const tb=[],c=[],h=[]; let t=0, vp=v0, cc=sp.jet[0][1], hh=taille*sp.haut[0][1], i=0, reste=seg[0].l;
    while (t < fin+9){
      while (reste<=0 && i<seg.length-1) reste += seg[++i].l;
      const g=seg[i], presse=1+.0080*Math.min(t,fin), k=1+.004*t, gros=taille*suite(sp.haut,t); let vv=v0*presse, vc=suite(sp.jet,t), vh=gros;
      if (g.n==='rapide') vv*=g.k*Math.min(1.12,k);
      if (g.n==='petit') vv*=.95;                                              // la vitesse respire un peu, la hauteur ne bouge pas
      if (g.n==='bol') vv*=.94;
      tb.push(t); c.push(cc); h.push(hh);
      vp += (vv-vp)*.13; cc += (vc-cc)*.10; hh += (vh-hh)*.10; t += PAS/vp; reste -= PAS;
    }
    /* les sections : tb est l'heure moyenne, ts la vraie heure où chaque tranche se jette */
    const N=tb.length, ts=tb.slice(), cx=new Array(N); let i0=0;
    while (i0<N-1){ const i1=Math.min(N-1,i0+Math.round((sp.sec[0]+r()*sp.sec[1])/PAS)); const s=clamp(suite(sp.creux,tb[i0])+.10*(r()-.5),.2,1);
      const T=tb[i1]-tb[i0], A=sp.sec[2]+.12*s;
      for (let q=i0;q<=i1;q++){ const x=(q-i0)/(i1-i0); cx[q]=s; ts[q]=tb[q]+T*A*SIN(2*Math.PI*x)/(2*Math.PI); } i0=i1; }
    for (let q0=0;q0<N-1;){ const q1=Math.min(N-1,q0+Math.round((4.5+r()*6)/PAS)), T=tb[q1]-tb[q0], A=.05+r()*.07;                   // et des petits bouts dedans, pour que le bord ne soit jamais droit
      for (let q=q0;q<q1;q++) ts[q]+=T*A*SIN(2*Math.PI*(q-q0)/(q1-q0))/(2*Math.PI); q0=q1; }
    for (let q=1;q<N;q++) ts[q]=Math.max(ts[q],ts[q-1]+.004);
    for (let w=0;w<2;w++){ let m=cx[0]; for (let q=0;q<N;q++) cx[q]=m+=(cx[q]-m)*.05; m=cx[N-1]; for (let q=N-1;q>=0;q--) cx[q]=m+=(cx[q]-m)*.05; }
    /* la fin : tout ce qui reste devant lui ferme en moins d'une seconde */
    let Dc=0; while (Dc<N-1 && tb[Dc]<clos) Dc++; const b0=ts[Dc-1]; for (let q=Dc;q<N;q++){ const x=(q-Dc)*PAS; ts[q]=Math.min(ts[q],b0+x/58+(clos-b0)*ease(x/16)+(.09*SIN(x*.34)+.05*SIN(x*.93))*ease(x/9)); } for (let q=Dc;q<N;q++) ts[q]=Math.max(ts[q],ts[q-1]+.001);
    return { n, ta, sp, taille, base:sp.haut[0][1], tient:Float64Array.from(tb,t=>suite(sp.tient,t)), v0, fin, clos, Dc:Dc*PAS, seg, mou:[], tb:Float64Array.from(tb), ts:Float64Array.from(ts), x:Float64Array.from(cx), c:Float64Array.from(c), h:Float64Array.from(h),
      ph:[r()*6.28,r()*6.28,r()*6.28,r()*6.28] };
  }
  /* les mouettes : elles arrivent d'en face, au-dessus de la lèvre, et croisent la vague pour de bon. tm : l'instant où l'une passe à sa hauteur ; vm : à quelle vitesse elle vient ; une sur trois vole haut.
     r est le hasard : au classement c'est celui du serveur, qui garde la liste pour lui et l'annonce au fur et à mesure. En millièmes entiers, pour voyager sans perte */
  function volee(r,sp){
    const l=[], q=x=>Math.round(x*1000), n=sp.mou-1, e=(sp.clos-7.5)/(n-.5); for (let i=0;i<n;i++){ const t=5.2+i*e+(r()-.5)*Math.min(1.6,.4*e); l.push([q(t),q(1+sp.saut*((i%3===1?1.84+.20*r():1.28+.26*r())-1)),q(9+2.5*r()),q(r()*6)]); } l.push([q(sp.clos+.10),q(1+.4*sp.saut),10000,q(r()*6)]); return l;
  }
  /* les jalons : à ces instants de la partie le téléphone envoie ses gestes, qui ne peuvent plus changer, et le serveur annonce les mouettes suivantes, juste avant qu'on puisse les voir */
  const SUITE = ['tube','snap','cut','air','oop','spin'], MOUETTES = 4;      // ce qui fait monter le multiplicateur
  const JALONS = [360,1200,2040,2880,3720,4560,5400,6240], annonce = (vol,k) => { const h=k<JALONS.length ? JALONS[k]*DT-APPROCHE+8 : 99; let n=0; while (n<vol.length && vol[n][0]<h*1000) n++; return n; };
  const front = (v,t) => { let a=0,b=v.tb.length-1; if (t<=0) return AMONT*t; while (b-a>1){ const m=a+b>>1; v.tb[m]<=t ? a=m : b=m; } return (a+clamp((t-v.tb[a])/(v.tb[b]-v.tb[a]),0,1))*PAS; };

  /* l'heure où casse la tranche d ; en amont du départ elle a déjà cassé : c'est une gauche, elle n'arrive que d'un côté */
  const heure = (v,d) => d<0 ? d/AMONT+.07*SIN(d*.29) : lire(v.ts,d);
  /* la lèvre tombe par sections, mais la mousse, elle, avance d'un pas régulier : le tube se referme sur l'heure moyenne */
  const vie = (v,d,cc,hh,cs) => d>=v.Dc-1 ? tFerme(cc,hh,1,cs) : tFerme(cc,hh,lire(v.tient,Math.max(0,d)),cs)+(d<0 ? d/AMONT : lire(v.tb,d))-heure(v,d);
  /* l'inverse : jusqu'où ça a cassé à l'heure t */
  const rompu = (v,t) => { let a=-70, b=(v.ts.length-1)*PAS; for (let i=0;i<17;i++){ const m=(a+b)/2; heure(v,m)<=t ? a=m : b=m; } return a; };
  const mouette = (m,t) => (t-m.tm)*m.vm;                                    // sa place par rapport à la vague : devant (négatif), puis derrière lui
  const suit = (v,t) => t<0 ? v.v0*t : front(v,t);

  /* l'accueil : des vagues qui passent, pour le plaisir des yeux. Rien ici ne compte pour le score */
  function creer(graine,spot){
    const sp = SPOTS[spot], r = hasard(graine), S = { graine, spot, t:0, tic:0, phase:'attente', vagues:[], ev:[], ride:null, cote:0 }; let n=-1;
    const semer = () => {
      while (3.5+n*PERIODE < S.t+64){
        S.vagues.push(vague(r, n, 3.5+n*PERIODE+(r()-.5)*1.2, sp, (r()-.5)*.08)); n++;
      }
    };
    semer();
    /* la prochaine à passer sous lui. Trop tard pour celle qui arrive dans moins d'un tiers de seconde */
    const possible = v => { const q=v.ta-APPROCHE-S.t; return q>.33 && q<40; };
    S.choisir = c => { const v=S.vagues.find(possible); if (sp.dir) c=sp.dir>0?0:1; if (S.phase!=='attente' || !v) return false; S.phase='plonge'; S.choix=v; S.cote=c; S.tPlonge=S.t; S.tEntree=S.t+ELAN; return true; };      // il se couche, il rame
    /* la vraie vague vient d'arriver : elle prend la place de celle qu'on voyait au loin */
    S.prend = v => { const o=S.choix; v.ta=o.ta; v.n=o.n; v.avant=o.taille; v.depuis=S.t; S.vagues[S.vagues.indexOf(o)]=S.choix=v; };
    S.pas = () => { S.tic++; S.t=S.tic*DT; semer(); while (S.t-S.vagues[0].ta>12) S.vagues.shift(); if (S.phase==='plonge' && S.t>=S.tEntree) S.phase='pret'; };
    return S;
  }

  /* une partie : la vague sort de la graine, tout le reste sort des gestes. Mêmes graine, côté, gestes et mouettes : même score, sur le téléphone comme sur le serveur */
  function partie(spot,cote){
    const sp = SPOTS[spot], r = hasard(sp.graine);
    const S = { spot, brutT:0, brutF:0, rates:0, finale:0, ecume:0, lents:0, tic:0, t:0, phase:'vague', trace:[], ev:[], total:0, pts:0, tube:0, dansTube:false, perdu:0, dernier:0, tubes:0, tSorti:-9, cote, mult:1, brut:0, fait:[], mouettes:0, use:{}, ride:null };
    function entrer(){
      const v=vague(r,0,APPROCHE,sp), t=-APPROCHE;                         // on part toujours du début, au moment où elle le soulève
      S.ride = { v, t, te:0, D:suit(v,t), vp:v.v0, vf:v.v0, u:-1.8, uv:0, y:1.05, yv:-.1, tu:-.8, ty:.52, dehors:0, freine:0, f:0, a:-1, tf:.7, tc:1.3, roof:1, sol:0, air:0, crache:0, choc:0, couvert:0, prof:0, taux:0, entre:false, geste:0, elan:0, creux:1, fig:null, apres:9, lance:0, arme:0, bout:false, veut:0, veutT:0, plat:false, neuf:true, noye:0, cache:false, el:0, jx:0, jy:0, stall:0, appui:0, arret:0, relache:true, frein:0, plus:0, flot:0, tombe:0, yh:.8, yb:.05, touche:0, cs:.5, roule:0, mol:0, haut:false, vol:false, fond:1, descend:0 };
      S.ev.push({n:'depart'});
    }
    /* ce que paie une manœuvre : plein tarif quand elle est fraîche. Chaque fois qu'on la refait elle s'use, et elle se refait une santé pendant qu'on fait autre chose */
    /* l'ordre d'une vraie compétition : l'alley-oop et l'air devant, puis le snap pris d'en bas dans la section creuse, le roundhouse, et loin derrière ce qui tourne à plat */
    const PAIE = { snap:f=>24+42*f, air:f=>52+52*f, oop:f=>66+64*f, cut:f=>110+150*f, spin:f=>22+22*f, spinr:f=>22+22*f, fin:f=>120+150*f, flot:f=>90*f }, VOISINE = { air:'oop', oop:'air', spin:'spinr', spinr:'spin' };
    /* bt : le bottom turn, 1 s'il est vraiment parti d'en bas. cr : la section, 1 quand il frappe pile là où la lèvre va se jeter, dans une partie bien creuse, 0 loin devant sur l'épaule.
       L'alley-oop se prend d'en haut : pour lui, seule la section compte */
    /* la taille de la vague à l'endroit où il est : plus elle est grosse, plus tout rapporte, surtout la section critique et le tube */
    const ici = () => lire(S.ride.v.h,S.ride.D-S.ride.u)/.96, g1 = () => POW(ici(),1.5), g2 = () => Math.min(2.6,POW(ici(),2.4)), g3 = () => POW(ici(),3.4);
    const prime = F => { const c=F.cr*g2(); return g1()*(F.demi?1.3*(1+.5*c):F.final?(1+.6*F.bt)*(1+.4*c):F.n==='snap'?(1+1.7*F.cr*Math.min(1.3,g2()))*(1+1.1*F.bt)*(1+.25*F.cr*F.bt):F.n==='air'?(1+1.7*c)*(1+.6*F.bt):F.n==='oop'?1+2.1*c:1+.25*F.cr)*(F.sorti?1.1:1); };      // sorti : le décollage dans la foulée d'un tube
    const force = (n,bt,cr) => cr*(n==='oop'?1:.45+.55*bt);                    // la puissance : à quel point la lèvre le projette
    function paie(n,f,y,bonus=1,F=null){
      const usure=n=>{ const u=S.use[n]; return u?u[0]*EXP(-(S.t-u[1])/10):0; }, moi=usure(n), use=moi+.6*usure(VOISINE[n]); S.use[n]=[moi+1,S.t]; const p=Math.round(PAIE[n](f)/(1+(n==='snap'&&F?.85-.35*F.cr*F.bt:.85)*use)*bonus*sp.F);      // un snap vraiment critique s'use moins : trois de suite, c'est du grand surf
      S.brutF+=p; S.total+=p; S.ev.push({n:'points',p,f:n,d:S.ride.D-S.ride.u,y,F}); neuf(n==='fin'?F.n:n);
    }
    /* la variété : le tube et cinq manœuvres, chacun une fois par vague. La toupie et le reverse, c'est la même */
    function neuf(n){ if (n==='spinr') n='spin'; if (SUITE.indexOf(n)>=0&&S.fait.indexOf(n)<0){ S.fait.push(n); S.ev.push({n:'neuf',quoi:n,k:S.fait.length+S.mouettes}); } }
    function finir(n){ const k=S.fait.length+S.mouettes; S.brut=S.total; S.mult=1+k/5; S.total=Math.round(S.brut*(5+k)/5); S.phase='fin'; S.tFin=S.t; S.issue=n; S.ev.push({n}); }
    function valider(){
      if (S.dansTube){ S.dansTube=false; const p=Math.round(S.pts); if (p>0){ S.brutT+=p; S.total+=p; S.tubes++; S.dernier=p; if (S.tube>.9) S.tSorti=S.t; S.ev.push({n:'sortie',p}); if (S.tube>.9) neuf('tube'); } S.pts=S.tube=0; }
    }

    /* les figures : un snap reste collé à la lèvre (final : la vague ferme, c'est le coup de la fin) ; le 360 et l'alley-oop volent (V : l'élan, G : la chute, tl : quand il touche l'eau) */
    /* le huit couché du roundhouse. Hauteurs : [temps, y]. Puis la place : il file encore un peu vers l'épaule (jusqu'à HD), revient jusqu'à la lèvre (jusqu'à HG), et repart */
    const HUIT=[[0,.45],[.32,.07],[.62,.48],[.88,.90],[1.04,.97],[1.26,.80],[1.56,.44],[1.90,.20],[2.22,.38],[2.50,.84],[2.66,1.0],[2.84,.93],[3.12,.50],[3.46,.32]], HD=1.22, HL=2.66, HG=2.84;
    const huitY=t=>{ let i=0; while (i<HUIT.length-2&&t>HUIT[i+1][0]) i++; const a=HUIT[Math.max(0,i-1)],b=HUIT[i],c=HUIT[i+1],d=HUIT[Math.min(HUIT.length-1,i+2)],h=c[0]-b[0],x=clamp((t-b[0])/h,0,1), m0=(c[1]-a[1])/(c[0]-a[0]||1)*h, m1=(d[1]-b[1])/(d[0]-b[0]||1)*h, x2=x*x,x3=x2*x;
      return (2*x3-3*x2+1)*b[1]+(x3-2*x2+x)*m0+(3*x2-2*x3)*c[1]+(x3-x2)*m1; };
    const huitU=(t,U0,uf)=>{ const s=Math.min(1,t/HD), A=U0-2.4*(1-(1-s)*(1-s)); return t<=HD?A:t<=HG?lerp(A,uf,ease((t-HD)/(HG-HD))):uf-1.9*ease((t-HG)/.62); };
    const compte=(n,q)=>{ const k={snap:'snaps',air:'airs',oop:'oops',cut:'cuts',spin:'spins',spinr:'reverses'}[n]; S[k]=(S[k]||0)+q; };
    const NOYE=1, GROS=.62, LOIN=25+12*Math.max(0,sp.taille-1);                    // jusqu'où il peut reculer dans le tube : assez loin, sur toutes les vagues, pour que la mousse l'attrape s'il ne fait que freiner
    function figure(n,t,f,y0,bt=0,cr=0){
      const P=force(n,bt,cr), F={n,t,f,y0,bt,cr,P,frappe:false}; if (n==='snap'){ F.T=.80+.10*f; return F; } if (n==='spin'||n==='spinr'){ F.T=1.12; F.y1=clamp(y0+.22,.50,.86); return F; }
      if (n==='cut'){                                                         // en haut, il attaque la boucle à cette hauteur-là, et s'il montait il finit sa montée ; en bas, il appuie et il va d'abord chercher le haut
        const vy=S.ride.yv, monte=vy>.25; F.T=3.46; F.haut=y0>.55||monte&&y0>.36; F.t0=F.t=F.haut?(monte?.90:1.02):y0<.22?.32:.14; F.top=F.haut?clamp(y0+Math.max(0,vy)*.16,y0,.98):.97; F.u0=S.ride.u-huitU(F.t0,0,0); F.dy=y0-huitY(F.t0); F.uf=1.5; return F; }
      const h=(.36+.32*f+(n==='oop'?.07:0))*(.82+.95*P)*sp.saut, vol=(.74+.24*f+(n==='oop'?.14:0))*(.94+.34*P); F.V=4*h/vol; F.G=8*h/(vol*vol); F.t1=.12; F.vol=vol; F.y1=1; F.tl=.12+vol; F.T=F.tl+.34; F.gros=P>=GROS; F.sorti=S.t-S.tSorti<1.6; return F;
    }
    function pasVague(){
      const R=S.ride, v=R.v, t=(R.t+=DT); R.te+=DT;
      const av=R.D; R.D=suit(v,t);
      const vp=clamp((R.D-av)/DT,0,20), dv=vp-R.vp; R.vp=vp;
      const vf=R.vf+(vp-R.vf)*DT/.55, df=vf-R.vf; R.vf=vf;
      /* le surfeur : la vague accélère, il a un temps de retard ; elle freine, il file devant */
      const g=1+.018*R.te+.0022*R.te*R.te, [p1,p2,p3,p4]=v.ph, ferme=t>v.clos-.25, calme=ease((R.te-1.6)/1.4);
      const bu=.35*g*(SIN(t*1.13+p1)+.7*SIN(t*2.07+p2)+.3*SIN(t*3.6+p3))*calme;
      const by=.026*g*(SIN(t*1.7+p3)+.6*SIN(t*2.9+p4))*calme;
      if (R.te>.1) R.uv += dv-df;
      /* le joystick. Vers l'épaule, il se penche et il file ; monter et descendre en même temps va encore plus vite. Vers la mousse, il écrase la queue de la planche :
         la première demi-seconde freine très fort, ensuite il traîne la patte tant qu'on tient. Au milieu il ralentit doucement et la vague le rattrape.
         Un pouce qui monte ou qui descend ne va jamais tout droit : tant que c'est surtout vertical, le côté ne compte pas. */
      { const q=-R.u/10*.5-R.a/.5*.5; R.plat=R.entre&&!S.dansTube&&!R.cache&&!R.roule&&(R.plat?q>.95:q>1); }                // le creux et le plat : moitié la distance, moitié le temps qu'il reste avant que la lèvre se jette ici
      const jx=R.jx/16, jy=R.jy/16, droitV=Math.abs(jy)>1.8*Math.abs(jx), lev=q=>droitV?0:ease((q-.22)/.48), vers=(a,b,k)=>a+(b-a)*DT/k, avant=lev(jx); if (jx>-.2) R.relache=true; const arriere=R.relache?lev(-jx):0;
      if (arriere>.12 && R.entre && !R.fig && !R.flot && !R.roule && t>.4){
        { if (!R.stall) S.ev.push({n:'stall'}); R.stall+=DT; }
      } else if (R.stall && !(R.stall<.16&&!R.fig&&(R.stall+=DT))) R.stall=0;
      if (R.stall) R.appui=Math.max(arriere,(R.appui||0)*(arriere>.12?.98:1)); else R.appui=0; const coup=R.stall?Math.min(1,R.stall/.05)*(R.stall<.5?1:.38)*R.appui*(1-.62*R.couvert)*(1-.85*R.prof):0, coupe=R.fig&&R.fig.n==='cut';
      if (R.stall){ R.el*=EXP(-DT*R.appui/.02); R.tu=clamp(Math.max(R.tu,R.u+.4*R.appui),-LARGE,LOIN); }
      /* le frein à main : il a perdu toute sa vitesse (arret). La vague le rattrape, et il n'en retrouve qu'en remettant le joystick vers l'avant */
      if (R.stall>.08) R.arret=Math.max(R.arret,R.appui); else R.arret=Math.max(0,R.arret-DT*(avant>.2?2.4*avant:.28)); if (R.cache||R.fig) R.arret=0;
      R.frein=vers(R.frein,R.stall?R.appui:0,R.stall?.05:.09); R.plus=vers(R.plus,R.entre?avant:0,.07);
      if (R.flot){ R.el-=R.el/1.6*DT; R.tu=clamp(R.tu+(1.1-R.el-2*avant)*DT,Math.max(-LARGE,R.u-5),R.u+3); }
      else if (R.entre && !R.fig){
        const p=(1-R.frein)*(1-.8*R.arret)*(1+.8*R.plus)*.85*Math.max(0,Math.abs(R.yv)-SEUIL)*(R.yv<0?1.15:.85),
          rec=((R.cache?2.0:lerp(1.70,.85-.30*R.prof,R.couvert))-1.1*R.plus*(1-R.couvert))*ease((t+.2)/1.4)+lerp(.45,.55,R.plus)*Math.max(0,-R.u-2.2-2.5*R.plus)+R.arret*lerp(3.4,1.5,R.couvert);
        R.el += (POMPE*p+10.5*R.plus*(1-.45*R.arret)-R.el/.68)*DT; R.tu = clamp(R.tu+(rec-R.el)*DT, Math.max(-LARGE,R.u-5), Math.min(LOIN,R.u+3.4));
      }
      const cu=R.tu+bu-(Math.min(R.y,1)-.45)*1.5*calme+R.freine;
      if (!coupe){ R.uv += (14*(cu-R.u)-6.4*R.uv-(R.cache?RAGE*R.el+70*R.mol*R.plus:0)+STALL*coup-6*R.plus*(1-R.couvert))*DT; R.u += R.uv*DT; }
      /* creux : d'où il est parti. Plus il vient de bas et plus il va vite, plus c'est gros ; un coup de joystick vers le haut en même temps ajoute un peu */
      R.geste*=EXP(-DT/.13); R.elan=Math.max(R.elan*EXP(-DT/.55),R.geste); R.creux=Math.min(R.creux+.30*DT,R.y); R.apres+=DT;
      R.fond=Math.min(R.fond+(R.yv>.2?.10:.60)*DT,R.y);                         // d'où il remonte vraiment : ça s'oublie vite s'il traîne en route
      { const z=R.y+.16*R.yv; R.haut=R.flot>0||(R.haut?z>.50:z>.56); R.vol=R.fig?R.fig.n==='cut'?R.fig.t>1.2&&R.fig.t<HL+.14:R.vol:!R.plat&&(R.haut||t>=v.clos-1.2); }      // en haut de vague ; vol : F et D le feront décoller. En bas, ils le font tourner sur la face
      R.descend=Math.max(0,R.descend-DT); const cri=(R.a<0?ease(clamp(1+R.a/.62,0,1)):1)*lerp(.74,1.10,clamp((R.cs-.34)/.44,0,1));
      if (R.veut && !R.fig && !R.bout && !R.roule && (S.dansTube||R.couvert>.3) && !(R.couvert<.05&&R.a<.36)){ R.veut=0; R.descend=.55; S.ev.push({n:'non'}); }      // rien à tenter dans le tube : il redescend en bas de vague
      const nerf=R.lance?.85:0, bout=t>v.clos-1.6; R.bout=bout&&R.a<.45&&(R.couvert<.6||R.prof<.16)&&!R.cache;                      // bout : tout va fermer
      if (R.veutT>0 && (R.veutT-=DT)<=0){ if (R.veut&&R.couvert>.05&&!R.roule){ R.descend=.55; S.ev.push({n:'non'}); } R.veut=0; }
      const lance=!R.fig&&R.entre&&t>DEBOUT&&(R.bout||R.a<.36&&R.couvert<.05)&&R.a>-2.6&&!R.cache&&(!ferme||t<v.clos+.45);                          // possible tant que la lèvre n'est pas tombée devant lui
      if (R.veut && R.apres>.10 && (R.plat||R.veut<3&&!R.haut&&R.entre&&!R.cache&&R.couvert<.05&&R.a<.22) && t>DEBOUT && !R.fig && t<v.clos-(R.veut===3?2.9:1.2)){ const n=['spin','spinr','cut'][R.veut-1], e=clamp(R.el/6.5,0,1); R.flot=R.lance=R.arme=R.stall=R.veut=0; R.fig=figure(n,0,clamp(n==='cut'?.30+.45*e+.25*clamp((-R.u-8)/6,0,1):.25+.75*e,0,1),R.y); R.fig.creux=!R.plat; R.fig.cr=R.plat?0:cri; }
      if (R.veut && R.apres>.10 && lance && (!R.plat || t>=v.clos-2.9) && (R.veut===3 || R.haut || t>=v.clos-1.2)){ if (S.dansTube) valider(); if (R.flot){ R.flot=0; R.tombe=.2; } if (!R.lance) R.lance=DT; R.arme=['oop','air','snap'][R.veut-1]; R.veut=0; }
      if (R.lance){ R.lance+=DT; if (!lance || R.lance>1) R.lance=R.arme=0; }
      /* la hauteur suit le joystick : au milieu, il tient le milieu de la vague. Après une figure, il faut l'avoir ramené pour remonter */
      if (jy<.35) R.neuf=true; if (!R.fig) R.ty=vers(R.ty,clamp(.45+.60*(R.neuf?jy:Math.min(jy,.2)),-.04,R.plat?.90:1.04),.045); if (R.descend>0&&!R.fig) R.ty=Math.min(R.ty,.13);                     // sur le plat il n'y a pas de crête où monter
      /* le floater : monté tout en haut et resté là avant que la lèvre jette, il glisse sur la crête. Il redescend quand le pouce redescend, quand la crête cède ou au bout de deux secondes */
      R.tombe=Math.max(0,R.tombe-DT);
      if (!R.flot && !R.fig && !R.lance && R.entre && t>.6 && (S.dansTube?R.prof<.30&&R.a<.24:R.a<.16) && !R.plat && R.y>.76 && R.ty>.78 && R.neuf && !ferme && R.apres>.35){ if (S.dansTube) valider(); R.flot=DT; S.ev.push({n:'flot'}); }
      if (R.flot){ R.flot+=DT; R.air=Math.max(0,R.air-DT);
        if (R.ty<.66 || R.flot>2.2 || R.a>.55*R.tf || ferme){ if (R.flot>.45){ S.flots=(S.flots||0)+1; paie('flot',Math.min(1,R.flot/2),1.2*g1()); } if (R.a>.10) R.tu-=2.5; R.flot=0; R.tombe=.42; R.apres=0; R.neuf=false; R.ty=Math.min(R.ty,.34); R.yv=-1.1; S.ev.push({n:'quitte',d:R.D-R.u}); } }
      /* dans le tube, le plafond le repousse un peu : on peut y frotter la tête un instant sans tomber */
      if (S.dansTube && !R.fig && !R.cache) R.ty=clamp(R.ty,R.yb-.03,R.yh+.03);
      const cy=R.roule?.13+.05*SIN(t*5.3)+.03*SIN(t*9.1):R.flot?1.06:R.lance?1.12:R.ty+by+.07*R.f, mou=R.entre?1+1.1*nerf:.34;                      
      if (R.te<.36 && !R.entre) R.yv=-.13; else R.yv += ((R.entre?28:22)*mou*(cy-R.y)-(R.entre?8.6:5.7)*R.yv)*DT;      // au pic : il rame, la vague le soulève, puis il bascule dans la pente
      R.y += R.yv*DT; if (R.y<0){ R.y=0; R.yv=0; }
      if (R.lance && R.y>.78){ R.lance=0; const n=R.arme; R.arme=0;
        const bt=clamp((.48-R.fond)/.32,0,1); R.fig=figure(n,0,n==='oop'?clamp(.30+.35*clamp(R.el/6,0,1)+.35*cri,0,1):clamp(.06+.50*clamp((R.y-R.creux-.10)/.60,0,1)+.34*clamp(R.el/6,0,1)+.10*clamp(R.elan/60,0,1)+(n==='snap'?.08:0),0,1),R.y,bt,cri); if (bout&&!S.finale){ S.finale=1; R.fig.final=true; } }
      /* tout est fermé, il file devant la mousse : une dernière figure dessus, une seule */
      if (R.roule){ R.vol=jy>.2; if (R.veut&&!R.fig&&!S.ecume&&t<v.fin-.15){ S.ecume=1; const k=R.veut-1, n=k===2?'snap':R.vol?['oop','air'][k]:['spin','spinr'][k], F=R.fig=figure(n,0,.70,R.y,.4,.5); R.veut=0; F.ecume=true; F.yb=.15; F.y1=F.tl?.62:.42; if (!S.finale){ S.finale=1; F.final=true; } } }
      if (R.fig){                                                             // la frappe (0,13 s), le pivot où les dérives lâchent (jusqu'à 0,5 s), puis la descente et la réception
        const F=R.fig, haut=F.ecume?.62:.97+.05*F.f, bas=F.ecume?.15:.36-.08*F.f, y=R.y; F.t+=DT;
        if (F.tl){                                                            // il décolle de la lèvre, vole en cloche pendant son tour, puis se reçoit dans la face
          const w=F.t-F.t1, z=clamp((F.t-F.tl)/.34,0,1);
          R.y = F.t<.12 ? lerp(F.y0,F.y1,1-POW(1-F.t/.12,2)) : F.t<F.tl ? F.y1+F.V*w-F.G*w*w/2 : lerp(F.y1,F.yb||.36,1-POW(1-z,1.8));
          if (z>0&&!F.recu){ F.recu=true; S.ev.push({n:'recu',d:R.D-R.u}); paie(F.final?'fin':F.n,F.f,1.35,prime(F)*(F.final?1.15:1),F); }
          if (F.t<F.tl) R.tu=clamp(R.tu-(3.2*jx+(F.demi?3.6:0)+4.6*F.P)*DT,-LARGE,25);                   // en l'air, il se déplace un peu : de quoi aller chercher une mouette
        } else if (F.n==='cut'){                                              // le roundhouse suit son huit
          if (F.t<2.4){ const th=t+HL-F.t; F.uf+=(clamp(suit(v,th)-rompu(v,th-.10),-6,4)-F.uf)*DT/(F.t<HD?.02:.25); }      // il vise l'endroit où la lèvre sera en train de se jeter
          const u=huitU(F.t,F.u0,F.uf); R.uv=clamp((u-R.u)/DT,-16,16); R.u=u; R.tu=u; const yh=huitY(F.t); R.y=Math.max(.03,!F.haut?yh+F.dy*(1-ease((F.t-F.t0)/.28)):F.t<1.04?lerp(F.y0,F.top,ease((F.t-F.t0)/(1.04-F.t0))):F.t<1.90?.20+(yh-.20)*(F.top-.20)/.77:yh);
          if (F.suite&&F.t>HL){                                                // demandé pendant la remontée : au lieu de redescendre, il s'envole. demi : il part le nez vers la mousse, ça fait un tour et demi
            S.ev.push({n:'rebond',f:F.f,d:R.D-R.u,y:1}); paie('cut',F.f,1.25*g1()); const N=figure(F.suite,.12,clamp(.25+.75*F.f,0,1),R.y,.7,Math.min(1,cri)); N.frappe=N.demi=true; N.y1=R.y; R.fig=N; R.el=3.5; R.relache=false; compte(N.n,1); if (N.gros&&S.lents<4) S.lents++; else N.gros=false; S.ev.push({P:N.P,n:N.n,f:N.f,demi:true,d:R.D-R.u});
          } else if (F.t>HL&&!F.tape){ F.tape=true; S.ev.push({n:'rebond',f:F.f,d:R.D-R.u,y:1}); } if (F.t>HL+.16&&!F.paye){ F.paye=true; paie('cut',F.f,1.25*g1()); }
        } else if (F.n==='spin'||F.n==='spinr'){                                             // la toupie : à plat sur la face, les dérives décrochent et il fait un tour complet sans quitter l'eau
          R.y = F.t<.34 ? lerp(F.y0,F.y1,ease(F.t/.34)) : lerp(F.y1,F.yb||.36,ease((F.t-.34)/.74)); if (F.t>.88&&!F.paye){ F.paye=true; paie(F.final?'fin':F.n,F.f,1.05,prime(F)*(F.final?.6:1),F); }
        } else R.y = F.t<.14 ? lerp(F.y0,haut,1-POW(1-F.t/.14,2)) : F.t<.32 ? haut : lerp(haut,bas,ease((F.t-.32)/(F.T-.32))); R.yv=(R.y-y)/DT;
        if (F.t>(F.n==='cut'?1.0:.12)&&!F.frappe){ F.frappe=true; compte(F.n,1); R.air=Math.max(0,R.air-(F.tl?7:5)); if (F.gros&&S.lents<4) S.lents++; else F.gros=false; S.ev.push({n:F.n,f:F.f,final:F.final,ecume:F.ecume,sorti:F.sorti,P:F.P,bt:F.bt||0,cr:F.cr||0,d:R.D-R.u}); }
        if (F.creux) R.tu=clamp(R.tu+(R.tu<-1.4?.9:-2.4)*DT,-LARGE,25); else if (F.n!=='cut'&&F.t>.2&&R.tu<.6) R.tu=Math.min(.6,R.tu+(F.tl?1.4+F.f:2.4+2*F.f)*DT/F.T);        // un snap coûte de la vitesse : il revient vers la poche
        if (F.n==='snap'&&F.t>.40&&!F.paye){ F.paye=true; paie(F.final?'fin':'snap',F.f,1.3,prime(F),F); }
        if (F.t>=F.T){ if (F.n==='cut'){ R.el=3.5; R.relache=false; } R.fig=null; R.apres=0; R.neuf=false; R.ty=R.y; R.elan=R.geste=0; R.creux=R.fond=R.y; }
      }
      if (R.y<.93) R.entre=true;
      if (S.mouettes<MOUETTES&&R.fig&&R.fig.tl&&R.fig.t>.12) for (const m of v.mou) if (!m.pris && S.mouettes<MOUETTES && Math.abs(mouette(m,t)-R.u)<2.3 && Math.abs(m.y+.05*SIN(3*t+m.ph)-R.y-.12)<.32){ m.pris=t; S.mouettes++; S.ev.push({n:'mouette',m:S.mouettes,k:S.fait.length+S.mouettes,d:R.D-R.u,y:R.y}); }

      /* où en est la vague à l'endroit exact du surfeur */
      const d=R.D-R.u, cc=lire(v.c,d), hh=lire(v.h,d), cs=R.cs=lire(v.x,d), ep=epais(cs), haut=1-ep, a=R.a=t-heure(v,d);
      const tf=R.tf=tChute(cc,hh), tc=R.tc=vie(v,d,cc,hh,cs), bas=touche(cc);
      const k=clamp(a/tf,0,1), k2=clamp((a-tf)/(tc-tf),0,1), pointe=levre(k,bas,haut), assez=clamp((hh-.50)/.12,0,1);        // assez : 0 quand la vague est devenue trop petite pour lui
      R.f=clamp((a-.5*tf)/(tc-.5*tf),0,1);
      R.roof = a>0 ? .94+.45*(.12-ep)-.13*k-.13*k2 : 1.3;
      R.sol = a>0 ? (bas+.02)*k+.12*k2 : .02;
      const sous = a>0 && assez>0 && !R.lance && !(R.fig&&(R.fig.tl||R.fig.n==='cut')) && !R.flot && !R.tombe && !R.roule && (k>=1 || pointe<R.y+.10);
      /* à quel point il est recouvert : le bord du rideau à sa hauteur, puis la mousse derrière */
      const bord=R.D-rompu(v,t-tf*aHauteur(R.y,bas,haut)), NEZ=1.9, voile=R.D-rompu(v,t-tf-.16)+NEZ;      // voile : là où même le nez de la planche a disparu dans la mousse
      R.mol=1-ease(clamp((cc-.58)/.30,0,1));
      const cache=assez>.3&&R.entre&&!R.fig&&!R.roule&&t>1&&R.u>voile;
      if (cache!==R.cache){ if (cache) S.ev.push({n:'cache'}); else if (R.noye>.18) S.ev.push({n:'ressort',d}); R.cache=cache; }
      R.noye = cache ? R.noye+DT : Math.max(0,R.noye-2*DT);
      R.couvert = assez*clamp((R.u+CORPS-bord)/(2*CORPS),0,1);
      R.prof = R.couvert<.99 ? 0 : clamp((R.u-CORPS-bord)/Math.max(.8,voile-CORPS-bord),0,1);
      R.critique = !S.dansTube&&!cache ? 0 : cache ? 1 : R.couvert<.99 ? 0 : clamp((R.prof-.80)/.20,0,1);
      R.taux = R.cache ? 0 : R.couvert<.99 ? 16*R.couvert : 40+280*POW(R.prof,1.8); R.taux *= g3();           // points par seconde
      R.freine=clamp(R.freine+(R.y<R.sol?2.4:-1.8)*DT,0,2.5);

      if (!S.dansTube && sous && R.entre){ S.dansTube=true; S.tube=S.pts=0; R.dehors=0; S.ev.push({n:'entree'}); }
      if (S.dansTube){
        S.tube += DT; S.pts += R.taux*sp.T*DT;
        if (!sous){ R.dehors+=DT; if (R.dehors>.45) valider(); } else R.dehors=0;
        if (vp<R.vf-1.8 && t-R.crache>4){ R.crache=t; S.ev.push({n:'crache'}); }
      }
      /* trop profond, la mousse le recouvre : là, plus rien ne rapporte, et au bout d'une seconde il tombe. C'est fini, mais tout ce que le tube a rapporté compte : il y était vraiment.
         Cogné au plafond ou au pied du tube, il se rattrape : le tube s'arrête là, il compte aussi, et un autre peut commencer */
      const cogne = n => { valider(); R.choc=0; R.tombe=.35; R.yv=n==='levre'?-1.4:1.4; S.rates++; S.ev.push({n:'rate',de:n,d:R.D-R.u}); };
      /* dans le tube, ni trop haut ni trop bas : la tête contre le plafond ou la planche dans le bouillon du bas, et c'est la chute. Plus on est profond, plus c'est étroit */
      R.yh=(1-ep-.15)/.86-(.09+.03*SIN(t*1.3+p3))*R.f; R.yb=.05+.09*R.f;
      const dedans=S.dansTube&&assez>.3&&!R.fig&&R.apres>.3&&R.entre&&R.te>1&&a>.3*tf&&cc>.62&&!R.cache, trop=dedans?R.y>R.yh&&jy>.5?1:R.y<R.yb&&jy<-.5?-1:0:0;                            // seulement s'il insiste
      R.touche=trop; R.choc=clamp(R.choc+(trop?1/lerp(1.6,.9,R.prof):-2.5)*DT,0,1);
      /* tout a fermé : il finit devant la mousse, sans pouvoir tomber */
      if (!R.roule && t>v.clos+.55 && !R.fig){ if (S.dansTube) valider(); R.roule=DT; R.flot=0; R.lance=0; S.ev.push({n:'ferme'}); }
      if (R.roule){ R.roule+=DT; R.noye=0; R.choc=0; R.air=0; S.dansTube=false; if (t>v.fin&&!R.fig){ return finir('fini'); } return; }
      if (R.noye>=NOYE+1.5*R.mol || assez>.3&&a>tc+.8+1.8*R.mol&&R.te>1){ valider(); return finir('mousse'); }
      if (R.choc>=1) cogne(trop>0?'levre':'bas');
      R.air = S.dansTube||sous||t<.6 ? 0 : R.air+DT;                                // dehors, il peut y retourner un moment ; sinon il s'envole
      if (t>v.fin){ valider(); return finir('fini'); }
    }

    /* F (0), D (1), P (2) : voir le tableau tout en haut. Appuyé un peu trop tôt, l'ordre attend une demi-seconde. Pendant un snap, F ou D le font décoller */
    S.bouton = k => {
      if (S.phase!=='vague' || (k!==0&&k!==1&&k!==2)) return; S.trace.push([S.tic,2,k]); const R=S.ride, F=R.fig, n=['oop','air'][k];
      if (F && F.n==='cut' && F.t>1.55 && F.t<HL+.14 && n) F.suite=n;
      else if (F && F.n==='snap' && F.t<.30 && !R.plat && n){ const N=R.fig=figure(n,.10,F.f,R.y,F.bt,F.cr); N.frappe=F.frappe; N.vire=.10; if (F.frappe){ compte('snap',-1); compte(n,1); if (N.gros&&S.lents<4) S.lents++; else N.gros=false; S.ev.push({n,f:F.f,P:N.P,bt:F.bt,cr:F.cr,d:R.D-R.u}); } }
      else { R.veut=k+1; R.veutT=F?.9:R.t<DEBOUT?(R.t>DEBOUT-.7?DEBOUT-R.t+.3:0):.55; if (!R.veutT) R.veut=0; }                // un appui un peu en avance est gardé
    };
    /* le joystick, de -16 à 16 : jx vers l'épaule, jy vers le haut */
    S.manche = (jx,jy,pose) => {                                              // pose : le pouce vient d'arriver sur le joystick, ce n'est pas un coup sec
      if (S.phase!=='vague') return; jx=clamp(jx|0,-16,16); jy=clamp(jy|0,-16,16); const R=S.ride; if (jx===R.jx&&jy===R.jy) return;
      S.trace.push(pose?[S.tic,1,jx,jy,1]:[S.tic,1,jx,jy]); const d=jy-R.jy; if (d>0){ if (!pose) R.geste+=d*3.4; } else R.geste=Math.max(0,R.geste+d*5); R.jx=jx; R.jy=jy;
    };
    /* une mouette annoncée par le serveur : i son numéro, m = [tm, y, vm, ph] en millièmes */
    S.mouette = (i,m) => { if (S.phase!=='vague' || S.ride.v.mou.some(o=>o.i===i)) return; S.trace.push([S.tic,3,i]); S.ride.v.mou.push({i,tm:m[0]/1000,y:m[1]/1000,vm:m[2]/1000,ph:m[3]/1000,pris:0}); };
    S.pas = () => { S.tic++; S.t=S.tic*DT; if (S.phase==='vague') pasVague(); else { const R=S.ride; R.t+=DT; R.vp*=.9915; R.D+=R.vp*DT; } };
    entrer(); return S;
  }
  /* le ralenti : au sommet des plus gros airs, le temps passe deux fois moins vite. Quatre par vague au plus, et le serveur sait combien de temps ils ont pris */
  const lenteur = S => { const F=S.phase==='vague'&&S.ride.fig; if (!F || !F.gros || !F.tl || !F.frappe) return 1; const q=(F.t-.12)/F.vol; return q>.18&&q<.62 ? .5 : 1; };
  /* rejouer une partie depuis ses gestes : le serveur le fait pour compter les points, le jeu pour revoir une vague. geste applique ceux de cet instant */
  const geste = (S,trace,k,vol) => { while (k<trace.length && trace[k][0]<=S.tic){ const e=trace[k++]; if (e[1]===1) S.manche(e[2],e[3],e[4]); else if (e[1]===2) S.bouton(e[2]); else if (e[1]===3 && vol[e[2]]) S.mouette(e[2],vol[e[2]]); } return k; };
  function rejouer(spot,cote,trace,vol,max=7600){ const S=partie(spot,cote); let k=0; while (S.phase==='vague' && S.tic<max){ k=geste(S,trace,k,vol); S.pas(); } S.lus=k; return S; }
  return { SPOTS, lenteur, SIN, EXP, POW, heure, vie, rompu, mouette, jet, epais, levre, APPROCHE, ELAN, DEBOUT, DT, PERIODE, volee, SUITE, MOUETTES, JALONS, annonce, partie, geste, PAS, HAUTEUR, creer, rejouer, front, lire, touche, tChute, tFerme, clamp, ease, lerp, hasard };
})();
if (typeof module!=='undefined') module.exports = SIM;
