import * as T from 'three';
import skinURL from './bear.png';
const dialog=document.querySelector('#viewer'), stage=dialog.querySelector('.display'), toy=dialog.querySelector('.toy'), tip=dialog.querySelector('.rotateHint');
const slow=matchMedia('(prefers-reduced-motion: reduce)');
let source,draw,spin=0,tilt=0,drag;
const skin=new Image();skin.src=skinURL;
function bear(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const size=Math.min(1200,Math.round(toy.clientWidth*devicePixelRatio));
 renderer.setSize(size,size,false);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-278,278,278,-278,1,2000);
 camera.position.z=1000;
 const root=new T.Group();scene.add(root);
 const texture=new T.Texture(skin);texture.needsUpdate=true;
 const front=new T.WebGLRenderTarget(768,768);
 front.depthTexture=new T.DepthTexture(768,768);
 const material=new T.ShaderMaterial({
 uniforms:{depthMap:{value:front.depthTexture},skin:{value:texture}},
 vertexShader:`varying vec3 p,n,v;
 void main(){p=position;n=normal;v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D skin,depthMap;
 varying vec3 p,n,v;
 float hash(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.54);}
 void main(){
 vec2 uv=vec2((p.x+215.)/430.,(p.y+260.)/520.);
 vec4 tex=texture2D(skin,uv);
 float frontZ=999.-1999.*texture2D(depthMap,p.xy/556.+.5).r;
 float edge=smoothstep(.01,.21,n.z)*tex.a*(1.-smoothstep(2.,6.,frontZ-p.z));
 float l=dot(normalize(v),normalize(vec3(-.55,.8,.65)));
 // Sample the actual pile on the tummy in three directions, including the back.
 vec3 axis=pow(abs(normalize(n)),vec3(4.));
 axis/=max(dot(axis,vec3(1.)),.001);
 vec3 coord=(p+vec3(5.*sin(p.y*.09),7.*sin(p.x*.05),5.*sin(p.z*.12)))/vec3(147.,117.,153.);
 vec3 f=1.-abs(fract(coord)*2.-1.);
 vec2 mid=vec2(.465,.434);
 vec2 span=vec2(.205,.119);
 vec3 pile=texture2D(skin,mid+(f.xy-.5)*span).rgb*axis.z
          +texture2D(skin,mid+(f.zy-.5)*span).rgb*axis.x
          +texture2D(skin,mid+(f.xz-.5)*span).rgb*axis.y;
 float occlusion=1.-.19*exp(-pow(abs(p.y-36.)/17.,2.))-.12*exp(-pow(abs(p.y+126.)/22.,2.));
 float tailDistance=distance(p,vec3(-23.,-112.,-116.));
 if(p.z<0. && tailDistance>39.2)occlusion*=1.-.42*exp(-max(tailDistance-39.,0.)/13.);
 vec3 fur=pile*(.94+.26*l)*occlusion;
 if(p.y>40.&&p.y<75.&&p.z<0.&&abs(p.x)<98.){
   float stripe=step(.83,fract((p.x+p.z)*.035))+step(.87,fract(p.y*.09));
   fur*=vec3(.54,.91,1.12)*(1.-.19*stripe);
 }
 gl_FragColor=vec4(mix(fur,tex.rgb*(.96+.04*l),edge),1.);
 }`
 });
 // Horizontal cross-sections in reference-photo pixels: y, left, right, centre depth, radius.
 function solid(rows,muzzle=false){
   const curve=new T.CatmullRomCurve3(rows.map(([y,a,b])=>new T.Vector3(a,b,y)),false,'catmullrom',.45);
   const depth=new T.CatmullRomCurve3(rows.map(([y,a,b,c,d])=>new T.Vector3(c,d,y)),false,'catmullrom',.45);
   const pts=[],idx=[],cols=128,steps=100;
   for(let i=0;i<=steps;i++){
     const {x:a,y:b,z:y}=curve.getPoint(i/steps),{x:c,y:d}=depth.getPoint(i/steps);
     for(let j=0;j<cols;j++){
       const t=2*Math.PI*j/cols,x=(a+b)/2+Math.max(.1,b-a)/2*Math.sin(t);
       let z=c+Math.max(.1,d)*Math.cos(t);
       if(muzzle) z+=Math.max(0,Math.cos(t))*(51*Math.exp(-(((x-251)/69)**2+((y-186)/49)**2))+14*Math.exp(-(((x-266)/25)**2+((y-181)/18)**2)));
       pts.push(x-215,260-y,z);
       const k=i*cols+j,m=i*cols+(j+1)%cols;
       if(i)idx.push(k-cols,k,m,m,m-cols,k-cols);
     }
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));geometry.setIndex(idx);geometry.computeVertexNormals();
   root.add(new T.Mesh(geometry,material));
 }
 solid([[158,197,197,0,0],[190,116,284,0,72],[253,81,300,0,102],[342,65,312,0,120],[399,87,297,0,96],[438,190,190,0,0]]);
 solid([[187,126,126,0,0],[204,80,157,0,34],[247,42,132,5,45],[316,8,88,20,41],[360,6,70,37,32],[380,31,31,45,0]]);
 solid([[206,294,294,0,0],[231,267,340,0,28],[281,298,376,16,36],[349,324,402,22,39],[385,377,377,30,0]]);
 solid([[357,83,83,96,0],[372,37,130,99,61],[416,12,179,111,94],[470,19,195,128,82],[506,60,171,133,52],[518,112,112,133,0]]);
 solid([[349,307,307,95,0],[367,254,363,99,59],[419,213,390,110,92],[474,215,368,128,80],[508,250,321,128,46],[516,282,282,128,0]]);
 solid([[1,155,155,-24,0],[16,114,184,-24,26],[65,89,175,-24,34],[102,95,142,-24,23],[116,117,117,-24,0]]);
 solid([[31,322,322,-41,0],[47,291,352,-41,27],[92,294,366,-41,30],[128,328,328,-41,0]]);
 solid([[147,213,213,0,0],[174,118,305,0,100],[205,132,288,0,98],[228,211,211,0,0]]);
 solid([[20,220,220,18,0],[34,163,276,18,54],[73,122,320,18,93],[127,112,333,20,112],[178,134,318,28,99],[210,172,307,42,73],[237,242,242,67,0]],true);
 // Bake into the same coordinate space so the tail shares the coat shader.
 const tail=new T.SphereGeometry(39,56,36);
 tail.translate(-23,-112,-116);
 root.add(new T.Mesh(tail,material));
 scene.overrideMaterial=new T.MeshBasicMaterial();
 renderer.setRenderTarget(front);renderer.render(scene,camera);renderer.setRenderTarget(null);
 scene.overrideMaterial=null;
 toy.append(renderer.domElement);
 return ()=>{root.rotation.set(tilt,spin,0,'YXZ');renderer.render(scene,camera);dialog.classList.toggle('ready',Math.abs(Math.sin(spin/2))>.005||Math.abs(tilt)>.01)};
}
function travel(back){
 const a=source.getBoundingClientRect(),b=stage.getBoundingClientRect();
 const small={transform:'translate('+(a.left+a.width/2-innerWidth/2)+'px,'+(a.top+a.height/2-innerHeight/2)+'px) scale('+Math.min(a.width/b.width,a.height/b.height)+')'};
 const full={transform:'none'};
 return stage.animate(back?[full,small]:[small,full],{duration:slow.matches?0:back?400:600,easing:'cubic-bezier(.23,.73,.22,1)',fill:'both'});
}
function close(){
 if(dialog.classList.contains('returning'))return;
 drag=null;dialog.classList.add('returning');dialog.classList.remove('ready');
 travel(true).onfinish=()=>{dialog.close();source.style.visibility='';source.focus({preventScroll:true});dialog.classList.remove('returning');source=null};
}
dialog.oncancel=e=>{e.preventDefault();close()};
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.dismiss'))close()};
for(const kind of ['portrait','hanging','teddy']){
 const el=document.querySelector('.room .'+kind);
 el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',{portrait:'查看相框',hanging:'查看羊画',teddy:'旋转查看小熊'}[kind]);
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}};
 el.onclick=()=>{
   if(source||document.body.classList.contains('lifted'))return;
   source=el;dialog.dataset.kind=kind;dialog.showModal();
   stage.getAnimations().forEach(a=>a.cancel());
   source.style.visibility='hidden';
   travel(false).onfinish=()=>{
     if(!dialog.open||kind!=='teddy'||dialog.classList.contains('returning'))return;
     try{draw ||= bear();spin=0;tilt=0;draw()}
     catch(err){tip.textContent='当前设备无法显示三维模型';console.warn(err)}
   };
 };
}
toy.onpointerdown=e=>{e.preventDefault();toy.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,spin,tilt]};
toy.onpointermove=e=>{
 if(!drag||!draw)return;
 spin=drag[2]+(e.clientX-drag[0])*5/toy.clientWidth;
 tilt=Math.max(-.58,Math.min(.58,drag[3]+(e.clientY-drag[1])*.006));draw();
};
toy.onlostpointercapture=()=>drag=null;
dialog.onkeydown=e=>{if(draw&&dialog.dataset.kind==='teddy'&&['ArrowLeft','ArrowRight'].includes(e.key)){spin+=e.key==='ArrowLeft'?-.23:.23;draw()}};

const toggle=document.querySelector('#rollToggle'),roll=toggle.parentNode;
toggle.onkeydown=e=>e.stopPropagation();
toggle.onclick=e=>{
 e.stopPropagation();
 const h=roll.getBoundingClientRect().height;
 roll.style.animation='none';
 roll.style.height=h+'px';
 roll.getBoundingClientRect();
 const folded=roll.classList.toggle('folded');
 roll.style.height=folded?'10px':'100%';
 toggle.setAttribute('aria-expanded',String(!folded));
 toggle.setAttribute('aria-label',folded?'展开画轴':'卷起画轴');
};
document.querySelector('.hint').onclick=()=>document.getElementById('envelope').click();
