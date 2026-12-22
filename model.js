import * as T from 'three';
import skinURL from './bear.png';
const dialog=document.querySelector('#viewer'), stage=dialog.querySelector('.display'), toy=dialog.querySelector('.toy'), tip=dialog.querySelector('.rotateHint');
const slow=matchMedia('(prefers-reduced-motion: reduce)');
let source,draw,spin=0,tilt=0,drag;
const skin=new Image();skin.src=skinURL;
let hold=0,nod=0,motionFrame;
function bear(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const size=Math.min(1200,Math.round((toy.clientWidth||600)*devicePixelRatio));
 renderer.setSize(size,size,false);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-278,278,278,-278,1,2000);
 camera.position.z=1000;
 const root=new T.Group();scene.add(root);
 const texture=new T.Texture(skin);texture.needsUpdate=true;
 const front=new T.WebGLRenderTarget(768,768);
 front.depthTexture=new T.DepthTexture(768,768);
 const material=new T.ShaderMaterial({
 uniforms:{depthMap:{value:front.depthTexture},skin:{value:texture}},
 vertexShader:`attribute vec3 restPos,restNorm;varying vec3 p,n,v;
 void main(){p=restPos;n=restNorm;v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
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
 root.children.forEach(({geometry:g})=>{
   g.setAttribute('restPos',g.attributes.position.clone());g.setAttribute('restNorm',g.attributes.normal.clone());
 });
 scene.overrideMaterial=new T.MeshBasicMaterial();
 renderer.setRenderTarget(front);renderer.render(scene,camera);renderer.setRenderTarget(null);
 scene.overrideMaterial=null;
 // Preserve each ring of the original arm mesh and bend it along a shoulder-to-paw curve.
 const arms=[root.children[1],root.children[2]].map((mesh,index)=>{
   const geo=mesh.geometry,pos=geo.attributes.position,rest=pos.clone(),side=index?1:-1;
   const rings=[];
   for(let i=0;i<=100;i++){
     const a=i*128;
     const center=new T.Vector3((rest.getX(a+32)+rest.getX(a+96))/2,rest.getY(a),(rest.getZ(a)+rest.getZ(a+64))/2);
     rings.push(center);
   }
   const axis=new T.Vector3(0,-1,0),rotation=new T.Quaternion(),point=new T.Vector3(),center=new T.Vector3();
   const path=new T.CatmullRomCurve3([
    rings[0],new T.Vector3(-20+side*112,20,35),new T.Vector3(-20+side*142,-12,105),
    new T.Vector3(-20+side*131,-39,170),new T.Vector3(-20+side*92,-46,181),new T.Vector3(-20+side*53,-46,181)
   ]);
   // Round the ends of the arms by easing the last rings over the palm.
   const palms=rings.map((p,i)=>{
     const u=Math.max(0,(i-80)/20)*Math.PI/2;
     const center=i<80?path.getPoint(i/100):new T.Vector3(-20+side*(92-39*Math.sin(u)),-46,181);
     const tangent=i<80?path.getTangent(i/100):new T.Vector3(-side,0,0);
     const radius=i<80?Math.min(41,Math.sqrt(i)*9):39*Math.cos(u);
     const q=new T.Quaternion().setFromUnitVectors(axis,tangent);
     return {center,q,radius};
   });
   return fraction=>{
    rings.forEach((old,i)=>{
     const {center:dest,q,radius}=palms[i];
     center.lerpVectors(old,dest,fraction);
     center.x+=side*30*Math.sin(Math.PI*fraction)*i/100;
     rotation.identity().slerp(q,fraction);
     for(let j=i*128;j<(i+1)*128;j++){
       point.fromBufferAttribute(rest,j).sub(old);
       const t=2*Math.PI*(j%128)/128;
       point.x+=(Math.sin(t)*radius-point.x)*fraction;
       point.z+=(Math.cos(t)*radius-point.z)*fraction;
       point.applyQuaternion(rotation).add(center);
       pos.setXYZ(j,point.x,point.y,point.z);
     }
    });
    pos.needsUpdate=true;geo.computeVertexNormals();mesh.frustumCulled=false;
   };
 });
 const neck=new T.Group();neck.position.set(0,45,0);root.add(neck);
 for(const m of [root.children[5],root.children[6],root.children[8]]){neck.add(m);m.position.y-=45}
 const mail=new T.Group();root.add(mail);
 const paper=new T.Mesh(new T.BoxGeometry(178,108,4),new T.MeshStandardMaterial({color:0xf5d499}));
 mail.add(paper);
 const flapGeo=new T.BufferGeometry();
 flapGeo.setAttribute('position',new T.Float32BufferAttribute([-89,54,2.4,0,-9,4,89,54,2.4],3));flapGeo.computeVertexNormals();
 mail.add(new T.Mesh(flapGeo,new T.MeshStandardMaterial({color:0xffe8ba,side:T.DoubleSide})));
 const wax=document.createElement('canvas');wax.width=wax.height=192;
 const stamp=wax.getContext('2d');stamp.fillStyle='#972d1c';stamp.fillRect(0,0,192,192);
 stamp.strokeStyle='#ffcc86';stamp.lineWidth=3;stamp.beginPath();stamp.arc(96,96,80,0,7);stamp.stroke();
 stamp.fillStyle='#ffe0ae';stamp.font='italic 56px Georgia';stamp.textAlign='center';stamp.fillText('YXL',96,115);
 const waxMap=new T.CanvasTexture(wax);waxMap.colorSpace=T.SRGBColorSpace;
 const seal=new T.Mesh(new T.CircleGeometry(18,48),new T.MeshBasicMaterial({map:waxMap}));seal.position.z=6;mail.add(seal);
 const keepsake=document.createElement('canvas');keepsake.width=534;keepsake.height=324;
 const map=new T.CanvasTexture(keepsake);map.colorSpace=T.SRGBColorSpace;
 const print=new T.Mesh(new T.PlaneGeometry(178,108),new T.MeshBasicMaterial({map,transparent:true}));
 print.position.z=7;mail.add(print);
 const original=mail.children.slice(0,3);
 function gift(value){
  original.forEach(m=>m.visible=!value);print.visible=!!value;
  if(!value)return;
  const c=keepsake.getContext('2d');c.clearRect(0,0,534,324);
  if(value==='flower'){
   c.save();c.translate(267,162);c.rotate(-.29);c.fillStyle='#59753d';c.fillRect(-6,-54,12,204);
   for(const side of [-1,1]){c.beginPath();c.ellipse(side*86,54,100,26,side*-.35,0,Math.PI*2);c.fill()}
   c.translate(0,-59);for(let n=0;n<10;n++){c.rotate(Math.PI/5);c.fillStyle=n%2?'#fff4cb':'#ffcc96';c.beginPath();c.ellipse(0,50,25,52,0,0,Math.PI*2);c.fill()}
   c.fillStyle='#da8423';c.beginPath();c.arc(0,0,36,0,Math.PI*2);c.fill();c.restore()
  }else{
   c.fillStyle='#fff1d4';c.fillRect(0,0,534,324);
   if(typeof value==='string'){c.fillStyle='#823420';c.font='76px serif';c.textAlign='center';c.fillText(value,267,190,500)}
   else{const k=Math.min(500/value.width,300/value.height);c.drawImage(value,(534-value.width*k)/2,(324-value.height*k)/2,value.width*k,value.height*k)}
  }
  map.needsUpdate=true
 }
 let present;
 document.addEventListener('present130',e=>{
  if(source)return;
  present=e.detail;gift(present);hold=1;spin=tilt=nod=0;draw();
  const seat=document.querySelector('.teddy');seat.classList.add('hug');seat.querySelector('img').src=renderer.domElement.toDataURL()
 });
 dialog.addEventListener('close',()=>{if(!document.querySelector('.teddy').classList.contains('hug')){present=null;gift(null)}});
 gift(null);
 const fill=new T.HemisphereLight(0xfff6e4,0xc39072,1.5),key=new T.DirectionalLight(0xffe9cc,1.6);
 key.position.set(-2,4,6);scene.add(fill,key);
 let prior=-1;
 function poseHug(){
   if(prior!==hold){
    prior=hold;
    arms.forEach(bend=>bend(hold));
    const lift=Math.min(1,hold*1.65);
    mail.visible=hold>.001;
    mail.position.set(-20,-390+355*lift,139+105*(1-lift));
    mail.rotation.set(-.08*lift,0,-.18*(1-lift));
   }
   neck.rotation.z=nod-.065*hold;
 }
 toy.append(renderer.domElement);
 return ()=>{poseHug();root.rotation.set(tilt,spin,0,'YXZ');renderer.render(scene,camera);dialog.classList.toggle('ready',hold>0||nod!==0||Math.abs(Math.sin(spin/2))>.005||Math.abs(tilt)>.01)};
}
function travel(back){
 const a=source.getBoundingClientRect(),b=stage.getBoundingClientRect();
 const small={transform:'translate('+(a.left+a.width/2-innerWidth/2)+'px,'+(a.top+a.height/2-innerHeight/2)+'px) scale('+Math.min(a.width/b.width,a.height/b.height)+')'};
 const full={transform:'none'};
 return stage.animate(back?[full,small]:[small,full],{duration:slow.matches?0:back?400:600,easing:'cubic-bezier(.23,.73,.22,1)',fill:'both'});
}
function close(){
 if(dialog.classList.contains('returning'))return;
 stopActivity();
 drag=null;dialog.classList.add('returning');dialog.classList.remove('ready');
 travel(true).onfinish=()=>{dialog.close();source.style.visibility='';source.focus({preventScroll:true});dialog.classList.remove('returning');source=null};
}
dialog.oncancel=e=>{e.preventDefault();close()};
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.dismiss'))close()};
for(const kind of ['portrait','hanging','teddy','window','books','studio','fountain','apple']){
 const el=document.querySelector('.room .'+kind);
 el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',el.getAttribute('aria-label')||{studio:'打开彩铅',fountain:'用钢笔写字',portrait:'查看相框',hanging:'查看雪景人像',teddy:'旋转查看小熊'}[kind]);
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}};
 el.onclick=()=>{
   if(source||document.body.classList.contains('lifted'))return;
   source=el;dialog.dataset.kind=kind;dialog.showModal();
   stage.getAnimations().forEach(a=>a.cancel());
   if(!el.classList.contains('spot'))source.style.visibility='hidden';
   startActivity(kind);
   travel(false).onfinish=()=>{
     if(!dialog.open||kind!=='teddy'||dialog.classList.contains('returning'))return;
     try{draw ||= bear();spin=0;tilt=0;draw()}
     catch(err){tip.querySelector('small').textContent='当前设备无法显示三维模型';tip.dataset.held='true';console.warn(err)}
   };
 };
}
toy.onpointerdown=e=>{e.preventDefault();toy.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,spin,tilt]};
toy.onpointermove=e=>{
 if(!drag||!draw)return;
 spin=drag[2]+(e.clientX-drag[0])*5/toy.clientWidth;
 dialog.classList.toggle('backView',Math.cos(spin)<-.35);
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

const $=selector=>document.querySelector(selector);
const room=$('.room');
let messageTimer;
function say(text){
 clearTimeout(messageTimer);
 $('#note').textContent=text;
 messageTimer=setTimeout(()=>$('#note').textContent='',2100);
}
const animate=(el,frames,ms)=>el.animate(frames,{duration:slow.matches?0:ms,easing:'ease-in-out'});
const bulbs=$('.bulbs');
const shade=document.createElement('div');shade.className='shade';bulbs.before(shade);
function positionLights(){
 const points=innerWidth<=innerHeight?[[91,5],[84,9],[90,14],[15,9],[14,16],[16,20],[12,25]]:[[80,9],[86,14],[91,13],[96,10],[79,29],[83,35],[87,39],[95,36]];
 bulbs.replaceChildren();
 points.forEach(([x,y],i)=>{
  const bulb=document.createElement('i');
  bulb.style.cssText='left:'+x+'%;top:'+y+'%;--delay:-'+(i*.27)+'s';
  bulbs.append(bulb);
 });
}
positionLights();addEventListener('resize',positionLights);
let mode=0;
$('.lights').onclick=()=>{
 mode=(mode+1)%4;room.dataset.light=mode;
 say(['暖光常亮','呼吸灯','星星闪烁','灯带已熄灭'][mode]);
};
$('.lightLeft').onclick=()=>$('.lights').click();
let tissues=0;
function transient(el,css,duration){
 const particle=document.createElement('i');
 particle.style.cssText=css;el.append(particle);
 setTimeout(()=>particle.remove(),duration);
}
$('.tissue').onclick=()=>{
 transient($('.tissue'),'',1900);
 if(++tissues%3===0)say('省着点用！');
};
const cup=$('.cup');
// Move the full cup silhouette, independent of the touch target.
const drink=document.createElement('div');
drink.className='drink';
room.insertBefore(drink, cup);
let lastSip=-Infinity;
cup.onclick=()=>{
 const now=performance.now();
 if(now-lastSip<900)return;
 lastSip=now;
 animate(drink,[{transform:'none'},{transform:'rotate(-2.6deg)',offset:.28},
   {transform:'rotate(1.45deg)',offset:.56},{transform:'rotate(-.55deg)',offset:.8},{transform:'none'}],880);
 for(let i=0;i<5;i++)transient(cup,'left:'+(16+i*10)+'%;animation-delay:'+i*.2+'s',3800);
};
const card=$('#renew');
function renew(){
 card.classList.add('renewed');$('#validity').textContent='有效期：永久';
 $('#action').hidden=true;card.querySelector('strong').textContent='续期成功';
}
try{if(localStorage.getItem('yxl-pass-130-v2'))renew()}catch{}
card.onclick=()=>{
 if(card.classList.contains('renewed'))return;
 animate(card,[{rotate:'y 0deg'},{rotate:'y 90deg'},{rotate:'y 0deg'}],720);
 setTimeout(renew,slow.matches?0:360);
 try{localStorage.setItem('yxl-pass-130-v2','1')}catch{}
};
function flip(){
 if(stage.getAnimations().some(a=>a.playState==='running'))return;
 animate(stage,[{rotate:'y 0deg'},{rotate:'y 90deg'},{rotate:'y 0deg'}],660);
 setTimeout(()=>dialog.classList.toggle('turned'),slow.matches?0:330);
}
$('.photo').onclick=$('.inscription').onclick=$('.flipPhoto').onclick=flip;
const sky=$('.sky');
function fly(){
 if(slow.matches||sky.querySelector('svg'))return;
 sky.insertAdjacentHTML('beforeend','<svg viewBox="0 0 80 38" style="top:21%"><path d="M0 5Q22 2 39 20Q57 0 80 6Q54 10 40 30Q25 11 0 5Z"/></svg>');
 const bird=sky.querySelector('svg');
 bird.animate([{scale:'1 1'},{scale:'1 -.38'},{scale:'1 1'}],{duration:750,iterations:8});
 setTimeout(()=>bird.remove(),6200);
}
for(const [x,y] of [[15,16],[35,6],[65,18],[78,9],[50,25]]){
 const star=document.createElement('i');star.textContent='✦';
 star.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+x/17+'s';
 sky.append(star);
}
sky.onclick=e=>{
 const r=sky.getBoundingClientRect();
 const s=document.createElement('i');s.textContent='✦';sky.append(s);
 s.style.cssText='left:'+(e.clientX-r.left-10)+'px;top:'+(e.clientY-r.top-10)+'px;animation:none';
 animate(s,[{scale:1},{scale:3,filter:'brightness(2)'},{scale:0}],850).onfinish=()=>s.remove();
 fly();
};
let taps=0,lastTap=0,downAt,resetHint;
function bearHint(count=0,held=false){
 clearTimeout(resetHint);
 tip.querySelector('small').textContent=held?'轻点放下信封':'连点三下，让小熊抱信';
 tip.dataset.held=String(held);
 tip.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('lit',i<count));
 if(count&&!held)resetHint=setTimeout(()=>{taps=0;bearHint()},1800);
}
toy.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
toy.addEventListener('pointerup',e=>{
 if(!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>9)return;
 const r=toy.getBoundingClientRect();
 taps=Date.now()-lastTap<1800?taps+1:1;lastTap=Date.now();
 if(!draw)return;
 bearHint(taps,hold>.9);
 if(taps>=3||hold>.9){
   taps=0;cancelAnimationFrame(motionFrame);
   const from=hold,to=from>.9?0:1,start=performance.now();
   nod=0;
   const move=now=>{
    const u=slow.matches?1:Math.min(1,(now-start)/1050);
    hold=from+(to-from)*u*u*(3-2*u);draw();
    if(u<1)motionFrame=requestAnimationFrame(move);else bearHint(0,to===1);
   };
   move(start);
 }else if(e.clientY<r.top+r.height*.55&&!slow.matches&&hold===0){
   cancelAnimationFrame(motionFrame);
   const start=performance.now();
   const pet=now=>{
    const u=Math.min(1,(now-start)/840);
    nod=u===1?0:Math.sin(u*Math.PI*2)*.23*(1-u);draw();
    if(u<1)motionFrame=requestAnimationFrame(pet);
   };
   pet(start);
 }
});
const flakes=$('.flakes');
for(let i=0;i<92;i++){
 const f=document.createElement('i');
 f.style.cssText='width:'+(2+Math.random()*4)+'px;aspect-ratio:1;left:'+Math.random()*100+'%;animation-duration:'+(6+Math.random()*11)+'s;animation-delay:-'+18*Math.random()+'s;opacity:'+(Math.random()*.6+.25);
 flakes.append(f);
}
const paper=$('#pad canvas'),fog=$('#glass canvas'),ink=paper.getContext('2d'),mist=fog.getContext('2d');
const palette=['#2c2520','#993829','#dc6b2d','#eaa924','#93ac54','#245740','#30658d','#473a76','#b66881','#fffaec'];
let drafts={studio:[],fountain:[]},kind='studio',color=palette[0],line=null,fading;
function swatch(i){
 color=palette[i];
 [...$('.pigments').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
}
palette.forEach((c,i)=>{
 const button=document.createElement('button');
 button.setAttribute('aria-label',['墨黑','深红','橘色','金黄','浅绿','松绿','蓝色','紫色','粉色','橡皮擦'][i]);
 button.style.setProperty('--ink',c);button.onclick=()=>swatch(i);$('.pigments').append(button);
});
function stroke(ctx,l){
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=l.width;ctx.strokeStyle=l.color;
 ctx.beginPath();ctx.moveTo(...l.points[0]);for(const pt of l.points.slice(1))ctx.lineTo(...pt);ctx.stroke();
}
function redraw(){
 ink.fillStyle='#fffaec';ink.fillRect(0,0,paper.width,paper.height);
 for(const l of drafts[kind])stroke(ink,l);
}
function condense(alpha){
 mist.globalCompositeOperation='source-over';mist.fillStyle='rgba(213,228,239,'+alpha+')';mist.fillRect(0,0,fog.width,fog.height);
}
for(const canvas of [paper,fog]){
 const glass=canvas===fog,ctx=glass?mist:ink;
 function point(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return;
   canvas.setPointerCapture(e.pointerId);
   const [x,y]=point(e);
   line={width:glass?42:Number($('.tools input').value),color:glass?'#000':color,points:[[x,y],[x+.1,y]]};
   if(glass){mist.globalCompositeOperation='destination-out';$('#glass small').hidden=true}
   else drafts[kind].push(line);
   stroke(ctx,line);
 };
 canvas.onpointermove=e=>{
   if(!line||!canvas.hasPointerCapture(e.pointerId))return;
   const pt=point(e);
   stroke(ctx,{...line,points:[line.points.at(-1),pt]});line.points.push(pt);
 };
 canvas.onlostpointercapture=()=>line=null;
}
$('#undo').onclick=()=>{drafts[kind].pop();redraw()};
$('#wipe').onclick=()=>{drafts[kind]=[];redraw()};
$('#save').onclick=()=>{
 const a=document.createElement('a');a.download=kind==='studio'?'冬日画稿.png':'手写信.png';
 a.href=paper.toDataURL();a.click();
};
function openGlass(){
 mist.clearRect(0,0,fog.width,fog.height);condense(.52);
 $('#glass small').hidden=false;
 fading=setInterval(()=>{
   if(line)return;
   mist.globalCompositeOperation='destination-out';mist.fillStyle='rgba(0,0,0,.038)';mist.fillRect(0,0,fog.width,fog.height);condense(.043);
 },180);
}
const orb=$('#orb');
let rotateFruit,angle=0,press,clicks=0;
function buildFruit(){
 const r=new T.WebGLRenderer({antialias:true,alpha:true});
 const size=Math.min(960,2*orb.offsetWidth);
 r.setSize(size,size,false);orb.append(r.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,30);
 camera.position.set(0,.65,4.45);camera.lookAt(0,.08,0);
 const fruit=new T.Group();scene.add(fruit);
 const skin=document.createElement('canvas');skin.width=1024;skin.height=512;
 const c=skin.getContext('2d');
 const w=skin.width,h=skin.height;
 // Periodic noise avoids seams where the two edges of the apple skin meet.
 let seed=130;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function field(nx,ny){
   const a=Float32Array.from({length:nx*(ny+1)},()=>rand()-.5);
   return (x,y)=>{
     x*=nx/w;y*=ny/h;
     let i=x|0,j=y|0,u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
     const p=j*nx+i,q=j*nx+(i+1)%nx;
     return (a[p]*(1-u)+a[q]*u)*(1-v)+(a[p+nx]*(1-u)+a[q+nx]*u)*v;
   };
 }
 const broad=field(11,6),fine=field(140,64),streak=field(128,5),thin=field(412,13),mottle=field(43,22);
 const data=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(x+y*w)*4,t=y/h;
   const b=broad(x,y),v=mottle(x,y),s=streak(x,y),f=fine(x,y);
   const pale=Math.max(0,Math.min(1,Math.pow(Math.abs(t-.49)*1.95,5)*1.4+b*.32+s*.22+v*.16));
   const blush=45*b+24*v+12*f+19*s+thin(x,y)*9+(rand()-.5)*9;
   data.data[k]=158+blush+51*pale;
   data.data[k+1]=12+blush*.25+126*pale;
   data.data[k+2]=24+blush*.26+43*pale;data.data[k+3]=255;
 }
 c.putImageData(data,0,0);
 c.scale(.5,.5);
 const relief=document.createElement('canvas');relief.width=w;relief.height=h;
 const bump=relief.getContext('2d');bump.scale(.5,.5);bump.fillStyle='#aaa';bump.fillRect(0,0,w*2,h*2);
 for(let i=0;i<8700;i++){
   const x=rand()*w*2,y=rand()*h*2,size=.35+rand()**3*2.6;
   c.fillStyle='rgba(255,218,140,'+(.15+rand()*.46)+')';
   c.beginPath();c.ellipse(x,y,size,size*.68,0,0,7);c.fill();
   bump.fillStyle='#888';bump.fillRect(x,y,size,size);
 }
 for(const ctx of [c,bump]){
   ctx.textAlign='center';ctx.font='bold 108px "Kaiti SC",KaiTi,serif';
   ctx.fillStyle=ctx===c?'#630f09':'#333';ctx.fillText('平安喜乐',1024,549,460);
 }
 c.fillStyle='#f4ca80';c.fillText('平安喜乐',1025,546,460);
 const map=new T.CanvasTexture(skin);map.colorSpace=T.SRGBColorSpace;
 const g=new T.SphereGeometry(1,176,112),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),radius=Math.hypot(x,z);
   const a=Math.atan2(z,x),ripple=Math.cos(5*a+.3*y)*Math.min(1,4*radius);
   const k=1+.135*y+.055*y*y+.035*ripple*(.23+y*y)+.014*Math.sin(3*a)*radius;
   pos.setXYZ(i,x*k+.032*y*y,.965*y-.33*y*Math.exp(-radius*radius*13)+.052*ripple*y**5+.02*x,z*k*.974);
 }
 g.computeVertexNormals();
 const apple=new T.Mesh(g,new T.MeshPhysicalMaterial({map,bumpMap:new T.CanvasTexture(relief),bumpScale:.038,roughness:.44,clearcoat:.31,clearcoatRoughness:.32}));
 apple.rotation.y=Math.PI/2;fruit.add(apple);
 const twig=new T.CatmullRomCurve3([new T.Vector3(0,.58,0),new T.Vector3(.012,.78,.01),new T.Vector3(.066,.92,.012),new T.Vector3(.15,1.08,.02)]);
 const stem=new T.Mesh(new T.TubeGeometry(twig,24,.035,10),new T.MeshStandardMaterial({color:0x593315,roughness:.92}));
 fruit.add(stem);
 const leafMap=document.createElement('canvas');leafMap.width=384;leafMap.height=160;
 const lc=leafMap.getContext('2d'),green=lc.createLinearGradient(0,0,0,160);
 green.addColorStop(0,'#344318');green.addColorStop(.49,'#9baf49');green.addColorStop(.51,'#58672c');green.addColorStop(1,'#273d15');
 lc.fillStyle=green;lc.fillRect(0,0,384,160);lc.strokeStyle='#b6ba6a99';
 for(let i=0;i<350;i+=26)for(const y of [0,160]){
  lc.beginPath();lc.moveTo(i,80);lc.quadraticCurveTo(i+60,66,i+94,y);lc.stroke();
 }
 lc.fillStyle='#c5bb65';lc.fillRect(0,79,384,2);
 const leafTex=new T.CanvasTexture(leafMap);leafTex.colorSpace=T.SRGBColorSpace;
 const leafGeo=new T.PlaneGeometry(1,1,48,12),leafPos=leafGeo.attributes.position;
 for(let i=0;i<leafPos.count;i++){
   const t=leafPos.getX(i)+.5,u=leafPos.getY(i),width=Math.sin(t*Math.PI)**.85;
   leafPos.setXYZ(i,.101-.63*t,1+.11*Math.sin(3*t)-.08*t+u*.285*width-.055*Math.abs(u)*width,.012+.19*t+.15*width*u+.04*width);
 }
 leafGeo.computeVertexNormals();
 fruit.add(new T.Mesh(leafGeo,new T.MeshStandardMaterial({map:leafTex,side:T.DoubleSide,roughness:.67})));
 scene.add(new T.HemisphereLight(0xffe9cd,0x692927,1.17));
 const light=new T.DirectionalLight(0xffecc9,2.25);light.position.set(-5,6,3);scene.add(light);
 const glow=new T.DirectionalLight(0xffc58a,3);glow.position.set(3,4,-6);scene.add(glow);
 const env=new T.Scene();
 env.background=new T.Color(0x3b2519);
 for(const [x,y,z,width,height,tone] of [[-4,4,4,3,5,0xffe2b0],[4,1,2,1,4,0xb1c9ef],[1,3,-3,3,2,0xffb574]]){
   const pane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color:new T.Color(tone).multiplyScalar(4)}));
   pane.position.set(x,y,z);pane.lookAt(0,0,0);env.add(pane);
 }
 const probe=new T.WebGLCubeRenderTarget(64);
 const capture=new T.CubeCamera(.1,24,probe);capture.update(r,env);scene.environment=probe.texture;
 return a=>{fruit.rotation.y=a;r.render(scene,camera)};
}
function paintFruit(){
 rotateFruit(angle);$('#turnFruit').textContent=Math.cos(angle)>0?'翻到背面 ↻':'翻回正面 ↻';
}
let raf;
function turn(){
 cancelAnimationFrame(raf);
 const start=angle,end=(Math.round(start/Math.PI)+1)*Math.PI,t=performance.now();
 function step(now){
  angle=start+(end-start)*(1-Math.pow(1-(slow.matches?1:Math.min(1,(now-t)/760)),3));paintFruit();
  if(now-t<760&&!slow.matches)raf=requestAnimationFrame(step);
 }
 step(t);
 $('#fruit p').textContent=++clicks%2?'记得吃苹果，听到没有？':'不吃我就达斯你。';
}
orb.onpointerdown=e=>{cancelAnimationFrame(raf);press=[e.clientX,angle];orb.setPointerCapture(e.pointerId)};
orb.onpointermove=e=>{if(press){angle=press[1]+(e.clientX-press[0])*6/orb.clientWidth;paintFruit()}};
orb.onpointerup=e=>{if(press&&Math.abs(press[0]-e.clientX)<6)turn();press=null};
orb.onpointercancel=()=>press=null;
orb.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();turn()}};
$('#turnFruit').onclick=turn;
let flightTimer;
function startActivity(k){
 if(k==="hanging"){swipe=null;changePhoto(0);}
 if(k==='teddy'){hold=room.querySelector('.teddy').classList.contains('hug')?1:0;bearHint(0,!!hold)}
 if(k==='apple'){
  try{rotateFruit ||= buildFruit()}catch{
   orb.classList.add('flat');rotateFruit=a=>orb.classList.toggle('back',Math.cos(a)<0);
  }
  angle=0;paintFruit();$('#fruit p').textContent=++clicks%2?'记得吃苹果，听到没有？':'不吃我就达斯你。';
 }
 if(k==='portrait'){flightTimer=setInterval(fly,12500);setTimeout(()=>{if(dialog.open&&dialog.dataset.kind==='portrait')fly()},1000)}
 if(k==='window')openGlass();
 if(k==='studio'||k==='fountain'){
   kind=k;swatch(k==='studio'?6:0);$('.tools input').value=k==='studio'?12:5;redraw();
 }
}
function stopActivity(){
 if(dialog.dataset.kind==='teddy'&&draw){
  const seat=$('.teddy');
  seat.classList.toggle('hug',hold>.5);
  if(hold>.5){
   hold=1;spin=0;tilt=0;draw();
   seat.querySelector('img').src=toy.querySelector('canvas').toDataURL();
  }else seat.querySelector('img').src=skinURL;
 }
 if(dialog.dataset.kind==='hanging'){
  const cover=$('.cloth img');
  cover.src=photos[slide].src;cover.alt=photos[slide].alt;
 }
 if(dialog.dataset.kind==="studio")displayDraft();

 clearTimeout(resetHint);clearInterval(fading);clearInterval(flightTimer);cancelAnimationFrame(raf);
 cancelAnimationFrame(motionFrame);hold=nod=0;taps=0;line=null;press=null;
 dialog.classList.remove('turned','hugging','backView');
}

const album=$('.album'), photos=[...album.querySelectorAll('img')];
let slide=0,swipe=null;
function changePhoto(delta){
 slide=(slide+delta+photos.length)%photos.length;
 photos.forEach((img,index)=>img.hidden=index!==slide);
 album.querySelector('output').textContent=(slide+1)+' / '+photos.length;
 if(delta)animate(photos[slide],[{opacity:.5},{opacity:1}],220);
}
album.querySelector('button:first-child').onclick=()=>changePhoto(-1);
album.querySelector('button:last-child').onclick=()=>changePhoto(1);
album.onpointerdown=e=>{
 if(!e.isPrimary||e.target.tagName!=='IMG')return;
 album.setPointerCapture(e.pointerId);
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
};
album.onpointercancel=()=>swipe=null;
album.onpointerup=e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 swipe=null;
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))changePhoto(dx<0?1:-1);
};
dialog.addEventListener('keydown',e=>{
 if(dialog.dataset.kind==='hanging'&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();changePhoto(e.key==='ArrowLeft'?-1:1);
 }
});

// The tin stays in front of the original study sheet.
const sample=document.createElement('canvas');
sample.width=480;sample.height=560;sample.hidden=true;
$('.study').append(sample);
function displayDraft(){
 sample.hidden=!drafts.studio.length;
 $('.study svg').style.display=sample.hidden?'':'none';
 if(!sample.hidden)sample.getContext('2d').drawImage(paper,0,0,480,560);
}

document.addEventListener('gift130',async e=>{
 try{
  await skin.decode();
  if(source)return;
  draw ||= bear();
  document.dispatchEvent(new CustomEvent('present130',{detail:e.detail}))
 }catch{document.querySelector('.teddy').dataset.gift=typeof e.detail==='string'&&e.detail!=='flower'?e.detail:'❀'}
});
let pokes=0,pokeTime=0;
toy.addEventListener('pointerup',e=>{
 if(!draw||slow.matches||!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>9)return;
 pokes=Date.now()-pokeTime<800?pokes+1:1;pokeTime=Date.now();
 if(pokes!==6)return;
 pokes=0;cancelAnimationFrame(motionFrame);hold=0;nod=0;
 const start=performance.now();
 function peek(now){
  if(!dialog.open||source!==document.querySelector('.teddy'))return;
  const u=Math.min(1,(now-start)/2200);
  spin=Math.PI*(1-Math.cos(Math.PI*Math.min(1,Math.min(u,1-u)*2.7)))/2;
  tilt=-.12*Math.sin(Math.PI*u);draw();if(u<1)motionFrame=requestAnimationFrame(peek)
 }
 motionFrame=requestAnimationFrame(peek)
});
