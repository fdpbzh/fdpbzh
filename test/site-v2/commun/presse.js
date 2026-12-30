/* La presse : n'importe quelle image du site passe dessous et ressort imprimée comme l'affiche 2027.
   L'image est séparée en trois encres (rose, bleu, jaune), chacune avec sa trame de points et son petit décalage, posées l'une sur l'autre sur du papier.
   PRESSE(canvas) -> { tire(image, masque, options) } ; le masque dit où sont les personnages : trame fine, et un liseré de papier autour. */
window.PRESSE=function(vue){
'use strict';
var E={rose:[255,116,190],bleu:[44,164,201],jaune:[255,241,74],papier:[251,250,245]};
var VERT='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var FRAG=[
'precision highp float; varying vec2 v; uniform sampler2D I,M,G; uniform vec2 T,Q,Z; uniform float P,S,R,A,O,N; uniform vec3 E0,E1,E2,E3,J;',
'float trame(vec2 q,float c,float s,float pas){ vec2 u=vec2(q.x*c+q.y*s,q.y*c-q.x*s)*6.28318/pas; return .5-.25*(cos(u.x)+cos(u.y)); }',
// une couleur -> combien de rose, de bleu, de jaune
'vec3 lit(vec2 q){ vec4 t=texture2D(I,clamp(q/T,0.,1.)); if(N<.5) return t.rgb; vec3 c=t.rgb; c=mix(vec3(J.x),vec3(1.),pow(c,vec3(J.y))); vec3 L=-log(clamp(c/E3,.03,1.));',
'  float b=clamp(L.r/1.757,0.,1.); float r=clamp((L.g-.441*b)/.788,0.,1.), j=clamp((L.b-.238*b-.294*r)/1.237,0.,1.); r=clamp((L.g-.441*b-.056*j)/.788,0.,1.); float v=max(0.,min(b,j)-r)*J.z; return vec3(r+v*.42,b-v*.8,j-v*.25); }',
'float ma(vec2 q){ return A>.5?texture2D(M,clamp(q/T,0.,1.)).a:0.; }',
'float encre(float d,float a,vec2 q,float c,float s,float g){ float t=trame(q,c,s,P), t2=trame(q,c,s,P*.56), l=1.9/P*R, l2=1.9/(P*.56)*R;',
'  float x=clamp(d*1.06-.03,0.,1.), k=mix(smoothstep(-l,l,x-t),mix(smoothstep(-l2,l2,x-t2),d,.72),a); k=mix(k,1.,smoothstep(.84,.97,d)); k*=smoothstep(.004,.10,d); return k*(1.-g*mix(.42,.16,a)); }',
'void main(){ vec2 q=vec2(v.x,1.-v.y)*T, m=vec2(S,S*.8); float a=ma(q); m*=mix(1.,.35,a);',
'  vec3 c0=lit(q+m*vec2(-.55,-.45)), c1=lit(q+m*vec2(.55,.45)), c2=lit(q+m*vec2(-.1,.6));',
'  if(A>.5&&a<.5){ float w=0.; w=max(w,ma(q+vec2(O,0.))); w=max(w,ma(q-vec2(O,0.))); w=max(w,ma(q+vec2(0.,O))); w=max(w,ma(q-vec2(0.,O))); vec2 e=vec2(O,O)*.72; w=max(w,ma(q+e)); w=max(w,ma(q-e)); e.x=-e.x; w=max(w,ma(q+e)); w=max(w,ma(q-e)); if(w>.5){ c0=c1=c2=vec3(0.); } }',
'  vec3 g=texture2D(G,q/(P*52.)+Z).rgb, h=texture2D(G,q/(P*19.)+Z+.37).rgb, z=smoothstep(.60,.95,h)*.9+smoothstep(.62,.92,g)*.45;',
'  float a0=encre(c0.r,a,q,.7071,.7071,z.r), a1=encre(c1.g,a,q,.9239,.3827,z.g), a2=encre(c2.b,a,q,.3090,.9511,z.b);',
'  vec3 o=E3*mix(vec3(1.),E0,a0)*mix(vec3(1.),E1,a1)*mix(vec3(1.),E2,a2); gl_FragColor=vec4(o*(.985+.03*h.g),1.); }'].join('\n');
var gl=null,U={},tI,tM,c2=null;
function comp(t,s){ var o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function tex(u,f,w){ var t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+u); gl.bindTexture(gl.TEXTURE_2D,t); [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q,w);}); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q,f);}); return t; }
function prepare(){ var p=gl.createProgram(); gl.attachShader(p,comp(gl.VERTEX_SHADER,VERT)); gl.attachShader(p,comp(gl.FRAGMENT_SHADER,FRAG)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); var a=gl.getAttribLocation(p,'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  ['I','M','G','T','Q','Z','P','S','R','A','O','N','E0','E1','E2','E3','J'].forEach(function(n){U[n]=gl.getUniformLocation(p,n);});
  var N=256,b=new Uint8Array(N*N*4),s=9,c,x,y,u,w,i; function r(){ s=(Math.imul(s,1103515245)+12345)>>>0; return ((s>>>8)&65535)/65535; }      // le grain : l'encre ne prend jamais tout à fait partout
  for(c=0;c<3;c++){ var B=new Float32Array(N*N),L=new Float32Array(N*N),mi=9,mx=-9; for(i=0;i<N*N;i++) B[i]=r(); for(y=0;y<N;y++)for(x=0;x<N;x++){ var t=0; for(w=-1;w<2;w++)for(u=-1;u<2;u++) t+=B[((y+w)&255)*N+((x+u)&255)]*(u||w?.5:1.6); L[y*N+x]=t; mi=Math.min(mi,t); mx=Math.max(mx,t); } for(i=0;i<N*N;i++) b[i*4+c]=255*(L[i]-mi)/(mx-mi); }
  tex(2,gl.LINEAR,gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,b); tM=tex(1,gl.NEAREST,gl.CLAMP_TO_EDGE); tI=tex(0,gl.LINEAR,gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.I,0); gl.uniform1i(U.M,1); gl.uniform1i(U.G,2); ['rose','bleu','jaune','papier'].forEach(function(n,i){gl.uniform3fv(U['E'+i],E[n].map(function(q){return q/255;}));}); }
try{ gl=vue.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:!!window.RISO_GARDE}); if(gl) prepare(); }catch(e){ console.warn('presse',e.message); gl=null; }
if(gl){ vue.addEventListener('webglcontextlost',function(e){e.preventDefault();}); vue.addEventListener('webglcontextrestored',prepare); }
/* o : pas (écart entre deux points de trame), decale, lisere, en points de l'image ; encres : l'image contient déjà des quantités d'encre ; ton : [remontée des noirs, courbe, du vert vers le rose] */
function tire(im,mq,o){ if(!gl) return false; var W=o.w||im.width,H=o.h||im.height; gl.viewport(0,0,vue.width,vue.height);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tI); if(im.data) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,im.width,im.height,0,gl.RGBA,gl.UNSIGNED_BYTE,im.data); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  if(mq){ gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tM); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mq); }
  gl.uniform2f(U.T,W,H); gl.uniform2f(U.Z,o.gx||0,o.gy||0); gl.uniform1f(U.P,o.pas); gl.uniform1f(U.S,o.decale); gl.uniform1f(U.R,Math.max(.5,W/vue.width)); gl.uniform1f(U.A,mq?1:0); gl.uniform1f(U.O,o.lisere||0); gl.uniform1f(U.N,o.encres?0:1); var j=o.ton||[0,1]; gl.uniform3f(U.J,j[0],j[1],j[2]||0); gl.drawArrays(gl.TRIANGLES,0,3); return true; }
return {tire:tire,ENCRES:E,ok:!!gl};
};
