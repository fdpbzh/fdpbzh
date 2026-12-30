/* En haut de chaque page, la mer vue de la plage, à une heure différente. Elle vient lécher le papier, et le texte est posé sur le sable.
   On compte les encres (rose, bleu, jaune) point par point, et la presse les imprime. */
(function(){
'use strict';
var cv=document.getElementById('mer'); if(!cv||!window.PRESSE) return; var P=PRESSE(cv); if(!P.ok){ cv.remove(); return; }
/* ciel : du haut vers l'horizon ; soleil : [place, hauteur au-dessus de l'horizon, taille, encres] ; mer : de l'horizon au bord */
var H={
 programme:{ciel:[[.30,.42,0],[.42,.12,0],[.26,0,.34]],astre:[.74,.02,.15,[.16,0,1]],mer:[[.30,.30,.16],[.10,.66,0],[0,.92,0]],eclat:[.10,0,.85]},
 infos:{ciel:[[0,.62,0],[0,.34,0],[0,.08,.04]],astre:[.76,.58,.12,[0,0,1]],mer:[[0,.70,0],[0,.96,0],[0,.80,0]],eclat:[0,0,.80]},
 asso:{ciel:[[.46,.06,.10],[.40,0,.42],[.22,0,.72]],astre:[.24,.20,.14,[.62,0,1]],mer:[[.34,.24,.20],[.16,.72,0],[0,.90,0]],eclat:[.40,0,.90]},
 partenaires:{ciel:[[.60,.42,0],[.88,.06,.04],[.62,0,.62]],astre:[.70,.06,.19,[.40,0,1]],mer:[[.72,.20,.16],[.46,.72,0],[.10,.94,0]],eclat:[.34,0,.95]},
 contact:{ciel:[[.72,.98,0],[.70,.86,0],[.74,.34,0]],astre:[.74,.52,.10,[0,0,.16]],mer:[[.62,.66,0],[.46,.96,0],[.10,.94,0]],eclat:[0,0,.10]},
 mentions:{ciel:[[.16,.34,0],[.12,.18,0],[.04,.05,.04]],astre:[-1,0,0,[0,0,0]],mer:[[.10,.42,0],[.06,.72,0],[0,.86,0]],eclat:[0,.10,0]}
}[cv.dataset.heure]||null; if(!H) return;
var W=0,h=0,im=null,D,HO=0,RND=new Float32Array(4096),s=7; for(var i=0;i<4096;i++){ s=(Math.imul(s,1664525)+1013904223)>>>0; RND[i]=s/4294967296; }
function br(x,y){ var X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y; u=u*u*(3-2*u); v=v*v*(3-2*v); var a=RND[(X+Y*57)&4095],b=RND[(X+1+Y*57)&4095],c=RND[(X+Y*57+57)&4095],d=RND[(X+58+Y*57)&4095]; return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
function mel(L,t,o){ var k=t<.5?0:1,u=k?t*2-1:t*2,A=L[k],B=L[k+1]; o[0]=A[0]+(B[0]-A[0])*u; o[1]=A[1]+(B[1]-A[1])*u; o[2]=A[2]+(B[2]-A[2])*u; }
function taille(){ var r=cv.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2.5); cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); var f=r.width>700?3:2; W=Math.round(r.width/f); h=Math.round(r.height/f); D=new Uint8Array(W*h*4); im={width:W,height:h,data:D}; HO=Math.round(h*.44); }
function peint(t){ var o=[0,0,0],x,y,i=0,a=H.astre,ax=a[0]*W,R=a[2]*Math.min(W,h*1.5),ay=HO-a[1]*HO,E=H.eclat,B=new Float32Array(W),bb=h*.90;
 for(x=0;x<W;x++) B[x]=bb+Math.sin(t*.55)*h*.026+(br(x*.022+t*.10,3)-.5)*h*.10+(br(x*.09-t*.16,9)-.5)*h*.028;                               // le bord de l'eau, qui avance et se retire
 for(y=0;y<h;y++){ var ciel=y<HO,u=ciel?y/HO:(y-HO)/(h-HO); mel(ciel?H.ciel:H.mer,Math.min(1,u),o); var p0=o[0],b0=o[1],y0=o[2],lar=ciel?0:R*(.30+1.15*u),ec=ciel?0:.035+.10*u,fy=ciel?0:(1/(ec*.42))/18;
  for(x=0;x<W;x++,i+=4){ var p=p0,b=b0,j=y0;
   if(ciel){ var n=br(x*.013+t*.012,y*.060+5)*.62+br(x*.034+t*.02,y*.13+11)*.38, v=Math.max(0,n-.52)*1.9*(1-.5*u); p*=1-v; b*=1-v; j*=1-v*.6; if(a[0]>=0){ var dx=x-ax,dy=y-ay,q=Math.sqrt(dx*dx+dy*dy); if(q<R){ p=a[3][0]*(.55+.45*(dy/R*.5+.5)); b=a[3][1]; j=a[3][2]; } else { var ha=Math.max(0,1-(q-R)/(R*1.5)); ha*=ha; p*=1-.55*ha; b*=1-.8*ha; j+=(a[3][2]*.5-j)*ha*.6; } } }
   else { var w=br(x*.030/(.25+u)+t*.05,(y-HO)*.62/(.35+u*1.7)-t*.35), w2=br(x*.075/(.25+u)-t*.08,(y-HO)*1.15/(.35+u*1.7)-t*.5+40), c=(w-.5)*.75+(w2-.5)*.45; b=b+c*.42*(.4+u*.6); p=p*(1-c*.5);
     if(c>.20){ var k=Math.min(1,(c-.20)*5)*.8; b*=1-k; p*=1-k; j*=1-k; }                                                                    // l'écume et les reflets : du papier nu
     if(a[0]>=0){ var g=1-Math.abs(x-ax+(w-.5)*lar*.9)/lar; if(g>0&&w2>.60-.30*g){ p=E[0]; b=E[1]; j=E[2]; } }
     var e=B[x]-y; if(e<0){ p=0; b=0; j=0; if(e>-h*.045) b=.10*(1+e/(h*.045)); } else { var m=h*.030; if(e<m*(.55+br(x*.16+t*.3,21)*.9)){ p=b=j=0; } else if(e<h*.24){ var z=e/(h*.24); b*=.34+.66*z; p*=z; } } }
   D[i]=p<0?0:p>1?255:p*255; D[i+1]=b<0?0:b>1?255:b*255; D[i+2]=j<0?0:j>1?255:j*255; D[i+3]=255; } }
 var r=cv.width/W; P.tire(im,null,{encres:true,pas:Math.max(3.8,Math.min(5.4,cv.clientWidth/98))*(W/cv.clientWidth),decale:2.1*W/cv.clientWidth}); }
var T0=performance.now()-Math.random()*4e4,calme=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,dern=0;
taille(); peint((performance.now()-T0)/1000);
window.addEventListener('resize',function(){ taille(); peint((performance.now()-T0)/1000); });
if(!calme) (function b(t){ requestAnimationFrame(b); if(document.hidden||t-dern<66||cv.getBoundingClientRect().bottom<0) return; dern=t; peint((t-T0)/1000); })(0);
})();
