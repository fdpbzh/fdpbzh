/* Le fond des pages : une feuille imprimée, rien d'autre. Un aplat d'encre, une deuxième encre qui s'y fond en petits points, le grain du papier. Tirée une fois, elle ne bouge pas. */
(function(){
'use strict';
var cv=document.getElementById('fond'); if(!cv||!window.PRESSE) return; var P=PRESSE(cv); if(!P.ok){ cv.remove(); return; }
/* les encres [rose, bleu, jaune] : en haut derrière le titre, au milieu sous le texte, en bas. L'une s'efface quand l'autre arrive : pas d'orange ni de vert, seulement les trois couleurs de l'affiche */
var P0=[0,0,0],R=[1,0,0],B=[0,1,0],J=[0,0,1];
var F={programme:[R,J,R],infos:[B,P0,J],asso:[J,R,J],partenaires:[R,P0,B],contact:[J,P0,R],mentions:[B,P0,P0]}[cv.dataset.page]; if(!F) return;
function s(t){ t=t<0?0:t>1?1:t; return t*t*(3-2*t); }
var vu='';
function tire(){ var w=document.documentElement.clientWidth,pied=document.querySelector('footer'),h=Math.max(pied.offsetTop+pied.offsetHeight,window.innerHeight),k=w+'/'+h; if(k===vu) return; vu=k;
 var d=Math.min(window.devicePixelRatio||1,2.5,4096/h,Math.sqrt(9e6/(w*h))); cv.style.height=h+'px'; cv.width=Math.round(w*d); cv.height=Math.round(h*d);
 var t=document.querySelector('h1'),ht=t.offsetTop+t.offsetHeight+(w>899?95:74),hb=w>899?290:240,W=Math.ceil(w/6),H=Math.ceil(h/6),D=new Uint8Array(W*H*4),x,y,c,i=0,pente=Math.min(120,w*.20);
 for(y=0;y<H;y++) for(x=0;x<W;x++,i+=4){ var X=x/W-.5,Y=y*6,a=s(1.12-(Y+X*pente)/ht),b=s(1.05-(h-Y+X*pente)/hb); for(c=0;c<3;c++) D[i+c]=255*(F[1][c]*(1-a)*(1-b)+F[0][c]*a+F[2][c]*b); D[i+3]=255; }
 var pas=Math.max(4.2,Math.min(6,w/92)); P.tire({width:W,height:H,data:D},null,{encres:true,w:w,h:h,pas:pas,decale:2.2}); }
tire(); if(window.ResizeObserver) new ResizeObserver(tire).observe(document.body); window.addEventListener('resize',tire); window.addEventListener('load',tire);
})();
