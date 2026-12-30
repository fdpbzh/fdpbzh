/* L'impression : le jeu dit, pour chaque point, combien il faut de rose, de bleu et de jaune ; ici on tire l'affiche.
   Trois encres, chacune avec sa trame de points et son petit décalage, posées l'une sur l'autre sur du papier. */
const RISO=(()=>{
const ENCRES={rose:[255,116,190],bleu:[44,164,201],jaune:[255,241,74],papier:[251,250,245]};
const VERT='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG=`precision highp float; varying vec2 v; uniform sampler2D I,G; uniform vec2 T,D; uniform float P,F,S,R; uniform vec3 E0,E1,E2,E3; uniform vec2 K;
float trame(vec2 q,float c,float s,float pas){ vec2 u=vec2(q.x*c+q.y*s,q.y*c-q.x*s)*6.28318/pas; return .5-.25*(cos(u.x)+cos(u.y)); }
vec4 lit(vec2 q){ q=q/T; if(F<0.) q.x=1.-q.x; return texture2D(I,q); }
float encre(float d,float a,vec2 q,float c,float s,float g){
  float t=trame(q,c,s,P), t2=trame(q,c,s,P*.56), l=1.9/P*R, l2=1.9/(P*.56)*R;
  float x=clamp(d*1.06-.03,0.,1.), A=smoothstep(-l,l,x-t), B=mix(smoothstep(-l2,l2,x-t2),d,.72), k=mix(A,B,a);
  k=mix(k,1.,smoothstep(.84,.97,d)); k*=step(.012,d);
  return k*(1.-g*mix(.42,.16,a)); }
void main(){
  vec2 q=vec2(v.x,1.-v.y)*T+K, m=vec2(S,S*.8);
  m*=mix(1.,.40,smoothstep(.2,.9,lit(q).a)); vec4 c0=lit(q+m*vec2(-.55,-.45)), c1=lit(q+m*vec2(.55,.45)), c2=lit(q+m*vec2(-.1,.6));
  vec3 g=texture2D(G,q/(P*52.)).rgb, h=texture2D(G,q/(P*19.)+.37).rgb;
  vec3 z=smoothstep(.60,.95,h)*.9+smoothstep(.62,.92,g)*.45;
  float a0=encre(c0.r,c0.a,q,.7071,.7071,z.r), a1=encre(c1.g,c1.a,q,.9239,.3827,z.g), a2=encre(c2.b,c2.a,q,.3090,.9511,z.b);
  vec3 o=E3*mix(vec3(1.),E0,a0)*mix(vec3(1.),E1,a1)*mix(vec3(1.),E2,a2);
  gl_FragColor=vec4(o*(.985+.03*h.g),1.); }`;
let gl=null,prog,tex,U={},tw=0,th=0,vue,c2=null,im2;
const compile=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
function prepare(){ prog=gl.createProgram(); gl.attachShader(prog,compile(gl.VERTEX_SHADER,VERT)); gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); const p=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  for(const n of ['I','G','T','D','P','F','S','R','K','E0','E1','E2','E3']) U[n]=gl.getUniformLocation(prog,n);
  const N=256,b=new Uint8Array(N*N*4); let s=9; const r=()=>(s=Math.imul(s,1103515245)+12345>>>0,(s>>>8&65535)/65535);      // le grain : l'encre ne prend jamais tout à fait partout
  const brut=[0,1,2].map(()=>Float32Array.from({length:N*N},r)); for(let c=0;c<3;c++){ const B=brut[c], L=new Float32Array(N*N); let mi=9,ma=-9; for(let y=0;y<N;y++)for(let x=0;x<N;x++){ let t=0; for(let v=-1;v<2;v++)for(let u=-1;u<2;u++) t+=B[((y+v)&255)*N+((x+u)&255)]*(u||v?.5:1.6); L[y*N+x]=t; mi=Math.min(mi,t); ma=Math.max(ma,t); } for(let i=0;i<N*N;i++) b[i*4+c]=255*(L[i]-mi)/(ma-mi); }
  const g=gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,g); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,b); for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,q,gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  tex=gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex); for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.uniform1i(U.I,0); gl.uniform1i(U.G,1); ['rose','bleu','jaune','papier'].forEach((n,i)=>gl.uniform3fv(U['E'+i],ENCRES[n].map(q=>q/255))); tw=th=0; }
function init(canvas){ vue=canvas; try{ gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:!!window.RISO_GARDE}); if(gl) prepare(); }catch(e){ console.warn('riso',e.message); gl=null; }
  if(!gl){ const n=canvas.cloneNode(); if(canvas.parentNode) canvas.replaceWith(n); vue=n; c2=n.getContext('2d',{alpha:false}); return n; }
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault()); canvas.addEventListener('webglcontextrestored',prepare); return canvas; }
/* W,H : l'image du jeu ; e : la taille d'un de ses points à l'écran ; pas : l'écart entre deux points de trame */
function taille(W,H,e){ const d=Math.min(window.devicePixelRatio||1,2.5), f=Math.min(1,Math.sqrt(3.2e6/(W*H*e*e*d*d))); vue.style.width=W*e+'px'; vue.style.height=H*e+'px'; if(gl){ vue.width=Math.round(W*e*d*f); vue.height=Math.round(H*e*d*f); } else { vue.width=W; vue.height=H; } }
function tire(enc,W,H,o){
  if(!gl){ if(!im2||im2.width!==W||im2.height!==H) im2=c2.createImageData(W,H); const D=im2.data,{rose:A,bleu:B,jaune:C,papier:P}=ENCRES; for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){ const j=o.miroir?(y*W+W-1-x)*4:i; for(let c=0;c<3;c++) D[i+c]=P[c]*(1-enc[j]/255*(1-A[c]/255))*(1-enc[j+1]/255*(1-B[c]/255))*(1-enc[j+2]/255*(1-C[c]/255)); D[i+3]=255; } c2.putImageData(im2,0,0); return; }
  gl.viewport(0,0,vue.width,vue.height); gl.activeTexture(gl.TEXTURE0); if(tw!==W||th!==H){ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,enc); tw=W; th=H; } else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,enc);
  gl.uniform2f(U.T,W,H); gl.uniform1f(U.P,o.pas); gl.uniform1f(U.F,o.miroir?-1:1); gl.uniform1f(U.S,o.decale); gl.uniform1f(U.R,Math.max(.5,W/vue.width)*1.0); gl.uniform2f(U.K,o.dx||0,o.dy||0); gl.drawArrays(gl.TRIANGLES,0,3); }
return {init,taille,tire,ENCRES,get gl(){return gl}};
})();
