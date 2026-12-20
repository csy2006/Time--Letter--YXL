import * as T from 'three';
const dialog=document.querySelector('#viewer'), stage=dialog.querySelector('.display'), toy=dialog.querySelector('.toy'), tip=dialog.querySelector('.rotateHint');
const slow=matchMedia('(prefers-reduced-motion: reduce)');
let source,draw,spin=0,tilt=0,drag;
function bear(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setSize(Math.min(1100,Math.round(toy.clientWidth*devicePixelRatio)),Math.min(1100,Math.round(toy.clientWidth*devicePixelRatio)),false);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.06,2.06,2.06,-2.06,.1,50);
 camera.position.set(0,.65,10);camera.lookAt(0,0,0);
 const root=new T.Group();scene.add(root);
 const light=new T.DirectionalLight(0xffebc9,2.15);light.position.set(-4,6,5);
 const rim=new T.DirectionalLight(0xffc87f,2.6);rim.position.set(3,3,-5);
 scene.add(light,rim,new T.HemisphereLight(0xfff7ee,0xc58c70,1.42));
 const cloth=new T.MeshStandardMaterial({color:0xdcb083,roughness:1});
 const eye=new T.MeshStandardMaterial({color:0x130f0b,roughness:.2});
 const dark=new T.MeshStandardMaterial({color:0x482619,roughness:1});
 const sphere=new T.SphereGeometry(1,56,38);
 const fur=[],colors=[];
 function part(parent,pos,r,rot=0,mat=cloth){
   const m=new T.Mesh(sphere,mat);m.position.set(...pos);m.scale.set(...r);m.rotation.z=rot;parent.add(m);
   if(mat!==cloth)return m;
   m.updateWorldMatrix(true,false);
   const count=Math.floor((r[0]*r[1]+r[1]*r[2]+r[2]*r[0])*14500);
   const v=new T.Vector3(),n=new T.Vector3(),t=new T.Vector3(),col=new T.Color();
   for(let i=0;i<count;i++){
     v.randomDirection();n.copy(v).divide(m.scale).normalize().transformDirection(parent.matrixWorld);
     v.applyMatrix4(m.matrixWorld);
     t.copy(v).addScaledVector(n,.009+Math.random()*.024);
     t.y-=.013;t.x+=(Math.random()-.5)*.021;
     fur.push(v.x,v.y,v.z,t.x,t.y,t.z);
     const shade=(.68+Math.random()*.51)*(.83+.19*n.y-.11*n.x+.12*n.z);
     col.set(0xe5b98c).multiplyScalar(shade);
     colors.push(col.r,col.g,col.b,col.r*1.14,col.g*1.14,col.b*1.14);
   }
   return m;
 }
 part(root,[0,-.47,0],[.88,1.05,.76]);
 for(const s of [-1,1]){
   part(root,[s*.93,-.38,.09],[.34,.74,.35],s*.42);
   part(root,[s*.69,-1.12,.55],[.55,.55,.8],s*.14).rotation.x=0;
 }
 part(root,[0,-.98,-.69],[.24,.24,.23]);
 const band=document.createElement('canvas');band.width=band.height=128;
 const ctx=band.getContext('2d');ctx.fillStyle='#93c9ce';ctx.fillRect(0,0,128,128);
 for(let i=0;i<2;i++){
   ctx.fillStyle='#f7edce88';ctx.fillRect(0,0,128,40);ctx.fillStyle='#25455c99';ctx.fillRect(0,15,128,6);ctx.fillRect(0,65,128,3);
   ctx.translate(128,0);ctx.rotate(Math.PI/2);
 }
 const tex=new T.CanvasTexture(band);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(12,2);
 const collar=new T.Mesh(new T.TorusGeometry(.672,.136,32,96),new T.MeshStandardMaterial({map:tex}));
 collar.rotation.x=Math.PI/2;collar.position.y=.34;root.add(collar);
 const head=new T.Group();root.add(head);head.position.set(0,.98,.105);head.rotation.set(.12,.14,-.12);
 part(head,[0,0,0],[.91,.825,.765]);
 for(const s of [-1,1]){
   part(head,[s*.748,.481,-.05],[.294,.32,.17],s*-.5);
   part(head,[s*.344,.015,.742],[.063,.088,.055],0,eye);
   part(head,[s*.344-.017,.044,.79],[.012,.012,.009],0,new T.MeshBasicMaterial({color:0xffefcc}));
 }
 part(head,[0,-.278,.635],[.54,.395,.381]);
 part(head,[0,-.213,1.032],[.225,.166,.094],0,dark);
 const stitch=new T.CatmullRomCurve3([new T.Vector3(0,-.29,1.018),new T.Vector3(0,-.44,.989),new T.Vector3(0,-.573,.9)]);
 head.add(new T.Mesh(new T.TubeGeometry(stitch,16,.012,8,false),dark));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(fur,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 root.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.54})));
 toy.append(renderer.domElement);
 return ()=>{root.rotation.set(tilt,spin,0,'YXZ');renderer.render(scene,camera)};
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
     try{draw ||= bear();spin=.2;tilt=.02;draw();dialog.classList.add('ready')}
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
