(()=>{
'use strict';
const $=s=>document.querySelector(s), room=$('.room'), body=document.body, viewer=$('#viewer');
const compact=matchMedia('(max-aspect-ratio:1/1)'), still=matchMedia('(prefers-reduced-motion:reduce)');
const el=(tag,parent,cls='',text='')=>{
 const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;
};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('atelier:'+key))??fallback}catch{return fallback}};
function store(key,value){
 try{localStorage.setItem('atelier:'+key,JSON.stringify(value));return true}
 catch{alert('本机存储空间不足或已禁用，未能保存。');return false}
}
const visits=read('visits',0)+1;
try{localStorage.setItem('atelier:visits',visits)}catch{}
const motion=(n,frames,duration=800)=>{if(n.classList.contains("fragment")){n.classList.add("playing");setTimeout(()=>n.classList.remove("playing"),duration)}return n.animate(frames,{duration:still.matches?0:duration,easing:'cubic-bezier(.24,.72,.26,1)'})}
const button=(parent,label,fn,cls='')=>{const b=el('button',parent,cls,label);b.onclick=fn;return b};
const panel=el('dialog',body,'atelier'), title=el('header',panel), heading=el('strong',title);
const content=el('section',panel);
button(title,'×',()=>panel.close()).ariaLabel='关闭';
panel.onclick=e=>{if(e.target===panel)panel.close()};
function page(name,theme=''){
 panel.ariaLabel=name;
 heading.textContent=name;panel.className='atelier '+theme;content.replaceChildren();
 if(!panel.open)panel.showModal();
 content.scrollTop=0;motion(content,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],320);
}
const line=t=>el('p',content,'',t), act=(label,fn)=>button(content,label,fn);
const focusItem=selector=>{panel.close();$(selector).click()};
const zone=(name,label,wide,tall,action)=>{
 const b=button(room,'',action,'touchZone '+name);b.ariaLabel=label;
 const set=()=>{const [x,y,w,h]=compact.matches?tall:wide;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})};
 set();compact.addEventListener('change',set);return b
};
const layer=(name,path,mobile)=>{
 const node=el('div',room,'fragment '+name);
 const set=()=>node.style.clipPath=compact.matches?mobile:path;
 set();compact.addEventListener('change',set);return node
};
function message(t){
 const m=el('div',room,'whisper',t);setTimeout(()=>m.remove(),2800)
}
// The chair is already in the room image. Move the viewpoint only.
zone('sit','拉开椅子或起身',[24,89,23,11],[7,86,29,14],()=>{
 body.classList.add('sitting');
});
const wool=el('div',room,'fragment wool');
const blanket=zone('blanket','拖动毛毯',[49,88,18,12],[41,85,43,15],null);
blanket.onpointerdown=e=>{
 wool.getAnimations().forEach(a=>a.cancel());
 blanket.setPointerCapture(e.pointerId);const x=e.clientX,y=e.clientY;
 blanket.onpointermove=p=>{wool.style.translate=Math.tanh((p.clientX-x)/80)*5+'px '+Math.tanh((p.clientY-y)/80)*7+'px'};
 blanket.onlostpointercapture=()=>{
  motion(wool,[{translate:wool.style.translate||'0 -4px'},{translate:'1px 2px'},{translate:'0 -1px'},{translate:'0 0'}],960);
  wool.style.translate='';blanket.onpointermove=null
 }
};
function future(){
 page('写给未来的自己');const letter=read('letter',null);
 if(letter){
  line(letter.when.replace('T',' ')+' · 本机时间');
  if(Date.now()<Date.parse(letter.when)){line('信封已封好，到那一天再来拆吧。');return}
  act('拆开信封',()=>{page('来自过去的你');line(letter.text)});return
 }
 line('仅保存在此浏览器，清除网站数据会丢失。时间锁不加密。');
 const note=el('textarea',content);note.placeholder='等你读到这里的时候……';note.maxLength=5000;
 const label=el('label',content,'openDate','开信时间（本地时间）');
 label.htmlFor='openDate';
 const date=el('input',content);date.type='datetime-local';date.id=label.htmlFor;
 const tomorrow=new Date();
 tomorrow.setDate(tomorrow.getDate()+1);
 date.value=new Date(tomorrow.getTime()-tomorrow.getTimezoneOffset()*60000).toISOString().slice(0,16);
 const status=line('');
 act('封好这封信',()=>{
  if(!note.value.trim()||!(Date.parse(date.value)>Date.now())){status.textContent='写点什么，再选一个未来的时间吧。';return}
  if(store('letter',{when:date.value,text:note.value}))future()
 })
}
// Reveal the drawer from the desk lip as the viewpoint follows the pull.
const tray=el('section',room,'deskDrawer');
tray.ariaLabel='书桌抽屉';
const well=el('div',tray,'well');
const contents=[
 ['牛皮纸信封',future],['星星玻璃瓶',wishes],
 ['黄铜钥匙',()=>{page('钥匙背面的刻字');line('翻开书，看看夹在书页里的贵人卡。钥匙就是卡上的四位编号。')}],
 ['恢复摆放',()=>{resetLayout();settle(false)}]
];
contents.forEach(([name,fn])=>button(well,name,fn));
const handle=zone('pull','拉开抽屉',[69,86,30,13],[83,77,17,9],null);
const front=button(tray,'',null,'drawerFront');
front.ariaLabel='推回抽屉';
let amount=0,opened=false,frameId;
function slide(value){
 amount=value;
 room.style.setProperty('--pull',value);
 body.style.setProperty('--follow',(-value*(compact.matches?12:18))+'dvh');
 tray.style.visibility=value>0?'visible':'hidden';
 handle.style.visibility=value>0?'hidden':'visible';
}
function settle(next){
 cancelAnimationFrame(frameId);
 opened=next;well.inert=!next;handle.setAttribute('aria-expanded',String(next));
 const from=amount,start=performance.now(),duration=still.matches?0:260+460*Math.abs(+next-from);
 function tick(now){
  const t=duration?Math.min(1,(now-start)/duration):1;
  slide(from+(+next-from)*t*t*(3-2*t));
  if(t<1)frameId=requestAnimationFrame(tick);
 }
 frameId=requestAnimationFrame(tick)
}
for(const grip of [front,handle]){
 grip.onclick=e=>{if(!e.detail)settle(!opened)};
 grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(frameId);
  const from=amount,start=e.clientY;
  room.setPointerCapture(e.pointerId);
  let dragged=false;
  room.onpointermove=p=>{
   const distance=p.clientY-start;
   if(Math.abs(distance)>5)dragged=true;
   if(dragged)slide(Math.max(0,Math.min(1,from+distance/Math.min(innerHeight*.18,116))))
  };
  room.onlostpointercapture=()=>{
   room.onpointermove=room.onlostpointercapture=null;
   settle(dragged?amount>.5:!opened)
  }
 }
}
slide(0);
const seated=el('nav',body,'seatControls');
button(seated,'起身',()=>body.classList.remove('sitting'));
button(seated,'拉开抽屉',()=>{
 body.classList.remove('sitting');
 settle(true)
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!$('dialog[open]'))settle(false)});
document.addEventListener('pointerdown',e=>{
 if(opened&&!tray.contains(e.target)&&!$('dialog[open]'))settle(false)
},true);
compact.addEventListener('change',()=>slide(amount));
function wishes(){
 page('星星玻璃瓶');const list=read('stars',[]);if(!list.length)line('等一颗流星划过窗前，轻轻碰它一下。');
 list.forEach(w=>line('✧  '+w))
}
function wish(){
 page('接住了一颗星');const input=el('textarea',content);input.maxLength=300;input.placeholder='写下一个愿望，放进抽屉的小瓶子里……';
 act('放入瓶中',()=>{if(input.value.trim()&&store('stars',[input.value,...read('stars',[])]))wishes()})
}
function comet(){
 if(document.hidden||$('.lifted')||panel.open)return;
 const glass=viewer.open&&viewer.dataset.kind==='window';
 if(viewer.open&&!glass)return;
 const s=button(glass?$('#glass'):room,'✦',()=>{s.remove();wish()},'comet');s.ariaLabel='向流星许愿';
 setTimeout(()=>s.remove(),5400)
}
setTimeout(comet,12500);setInterval(comet,53000);
const breeze=button($('#glass'),'推开窗',()=>{
 const open=room.classList.toggle('airy');$('#glass').classList.toggle('airy',open);
 breeze.textContent=open?'关上窗':'推开窗';if(open){sway();comet()}
},'breeze');
const vines=layer('leaves','polygon(72% 0,94% 0,88% 22%,79% 49%,74% 44%,79% 15%)','polygon(83% 0,100% 0,89% 28%,78% 27%)');
function sway(){
 for(const node of [vines,$('.bulbs')])motion(node,[{translate:'0 0'},{translate:'4px 1px'},{translate:'-2px 0'},{translate:'1px 0'},{translate:'0 0'}],1650)
}
let last=0;room.addEventListener('pointermove',e=>{
 if(e.clientY<innerHeight*.4&& (e.clientX>innerWidth*.76||e.clientX<innerWidth*.24)&&performance.now()-last>1300){last=performance.now();sway()}
});
zone('ivy','拨动藤蔓',[75,19,6,22],[79,18,7,16],sway);
const flowers=layer('flowers','ellipse(4.6% 7% at 85.4% 20%)','ellipse(6% 5% at 93% 31%)');
zone('petals','轻碰花枝',[81,13,9,13],[88,26,12,11],()=>{
 motion(flowers,[{rotate:'0deg'},{rotate:'4deg'},{rotate:'-2deg'},{rotate:'0deg'}],1240);
 const petal=el('i',room,'petal');setTimeout(()=>petal.remove(),8400)
});
zone('lantern','开关架子上的小灯',[94,21,6,11],[89,15,11,10],()=>room.classList.toggle('dimShelf'));
el('div',room,'shelfShade');
el('div',room,'secretLight','还好，在这么大的世界里遇见你。');
const cards=[
 ['雪糕','某人说：不开心的时候吃雪糕，就能把眼泪冻住','memory-1.jpg',1555],
 ['太阳雨','#今天是太阳雨\nSunshine through the rain','memory-2.jpg',816],
 ['陈盐粥 & 蒸鱼','陈盐粥 & 蒸鱼','memory-3.jpg',563]
];
function postcard(i){
 const [name,caption,src,height]=cards[i];
 page('照片背面有字');
 const pic=button(content,'',()=>pic.classList.toggle('reverse'),'postcard');
 pic.ariaLabel='翻转照片 · '+name;
 el('span',pic,'',caption);
 pic.style.backgroundImage='url('+src+')';
 pic.style.aspectRatio='1179/'+height;
}
const places=[
 [[14,14.5,4.6,8.1],[15.1,32.8,7.3,6.5]],
 [[83.2,36.1,6.7,8.6],[77.8,35.3,8.8,4]],
 [[78.8,45.3,6.6,4.9],[78.9,40.5,9.8,4.2]]
];
places.forEach(([w,t],i)=>{
 const pin=zone('snap',cards[i][0],w,t,()=>postcard(i));
 pin.style.backgroundImage='url('+cards[i][2]+')';
 pin.style.rotate=['0deg','9deg','2deg'][i]
});
const phone=button(room,'',pickUp,'handset');
phone.ariaLabel='拿起檀健次的手机';
const device=el('dialog',body,'phoneView');
device.ariaLabel='檀健次的手机';
const screen=el('div',device,'screen');
const clock=el('time',screen);
el('small',screen,'','JC-T   /   THE LINES');
const link=el('a',screen,'notification');
link.href='https://m.weibo.cn/c/wbox?id=qdnngm3u8g&wbox_sharehash=1ca55e1ac821cee4814870387f6f1b18';
link.target='_blank';link.rel='noopener noreferrer';
el('small',link,'','微博　·　坐标之外');
el('strong',link,'','檀健次的手机　↗');
el('span',link,'','轻触进入活动，需微博 App 体验');
button(screen,'放回桌面',()=>device.close());
let tickPhone;
function updateClock(){clock.textContent=new Date().toTimeString().slice(0,5)}
function pickUp(){
 if(body.classList.contains('lifted'))return;
 updateClock();tickPhone=setInterval(updateClock,15000);
 const a=phone.getBoundingClientRect();
 device.showModal();phone.style.visibility='hidden';
 const b=device.getBoundingClientRect();
 motion(device,[{transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) perspective(700px) rotateX(45deg) rotate(-8deg) scale('+a.width/b.width+')'},{transform:'none'}],630)
}
device.onclose=()=>{clearInterval(tickPhone);phone.style.visibility=''};
device.onclick=e=>{if(e.target===device)device.close()};
const stories=[['色彩','把今天最喜欢的颜色，留在纸上吧。'],['冬日手记','有张卡片夹在旧书里。'],['夜空','流星落下时，愿望会被好好收藏。'],['雪国','去窗边，写下自己的名字。'],['未寄出的信','想象一年后的今天，你会在哪里？'],['展览','每一张画，都值得有自己的画框。']];
function shelf(){
 page('书架','library');
 stories.forEach(([name,text],i)=>button(content,name,()=>{
  page(name);line(text);act(['拿起画笔','翻开手记','看愿望','去窗边','写一封信','看画稿'][i],[brushes,()=>focusItem('.books'),wishes,()=>focusItem('.window'),future,gallery][i]);act('放回书架',shelf)
 },'spine'))
}
zone('shelf','抽出一本书',[88,47,12,16],[85,46,15,8],shelf);
const monitor=$('#monitor'),tour=monitor.onclick;
function desktop(){
 page('YXL  /  第 '+visits+' 次来访','desktop');
 const apps=[
  ['演出资讯',()=>{panel.close();tour()}],['我的画稿',gallery],['雪景相册',()=>focusItem('.hanging')],
  ['回收站',()=>{page('回收站');['好像又写太多了。','想了想，还是希望你每天都开心。'].forEach((t,i)=>act('草稿 0'+(i+1),()=>{page('未发送');line(t);act('回到桌面',desktop)}))}],
  ['上锁文件夹',()=>{
   page('上锁的文件夹');line('钥匙放在抽屉里。');const input=el('input',content);input.inputMode='numeric';input.maxLength=4;input.placeholder='四位数字';
   const status=line('');act('打开',()=>{if(input.value!=='0222'){status.textContent='再看看黄铜钥匙背面的刻字。';return}
    opening()})
  }],['房间记忆',()=>{page('房间记忆');line('来访 '+visits+' 次　画稿 '+works.length+' 张　星愿 '+read('stars',[]).length+' 颗');line('长按小熊、相框、苹果或杯子可以挪动。小熊也可以坐到椅子上。');act('恢复桌面摆放',resetLayout);act('回到桌面',desktop)}]
 ];
 apps.forEach(([t,fn])=>act(t,fn))
}
monitor.onclick=desktop;
const saver=el('div',$('.bezel'),'screensaver');
for(let i=0;i<20;i++){
 const f=el('i',saver);f.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*7+'s'
}
let idle;
function awake(){
 monitor.classList.remove('idle');clearTimeout(idle);
 idle=setTimeout(()=>monitor.classList.add('idle'),45000)
}
['pointerdown','keydown'].forEach(t=>addEventListener(t,awake,true));awake();
let works=read('works',[]), placements=read('art',{}), dirty=false;
const paper=$('#pad canvas'),frame=$('.portrait'),original=$('.photo').src,cover=$('.cloth img');
const thumb=el('canvas',room,'reference');thumb.width=180;thumb.height=200;$('#pad').append(thumb);
function showArt(){
 const photo=placements.frame;
 frame.style.setProperty('--art',photo?'url('+photo+')':'url('+original+')');
 $('.photo').src=photo||original;$('.photo').alt=photo?'我的作品':'星空下的羊';
 if(placements.wall)cover.src=placements.wall;
 const sample=$('.study canvas');
 if(works.length&&sample.hidden){
  const img=new Image();img.onload=()=>{sample.getContext('2d').drawImage(img,0,0,480,560);sample.hidden=false;$('.study svg').style.display='none'};
  img.src=works[0]
 }
}
showArt();
$('.hanging').addEventListener('click',e=>{
 if(!placements.wall||e.target.closest('#rollToggle')||$('#scrollArt').classList.contains('folded'))return;
 e.stopImmediatePropagation();exhibit(placements.wall)
},true);
function exhibit(src){
 page('我的作品');const img=el('img',content,'painting');img.src=src;img.alt='画稿';
 for(const [key,name] of [['frame','放进相框'],['wall','挂到墙上']])act(name,()=>{
  placements[key]=src;store('art',placements);showArt();panel.close()
 });
 act('返回画稿',gallery)
}
function gallery(){
 page('我的画稿');
 if(!works.length)line('在画纸上画几笔，收起后会自动保存在这里。');
 for(const src of works){const img=el('img',act('',()=>exhibit(src)),'mini');img.src=src;img.alt='查看作品'}
 act('拿起画笔',brushes);act('恢复原画',()=>{placements={};store('art',{});cover.src=$('.album img').src;showArt();panel.close()});act('返回桌面',desktop)
}
function archive(){
 if(!dirty)return;dirty=false;
 const c=document.createElement('canvas');c.width=600;c.height=700;
 c.getContext('2d').drawImage(paper,0,0,600,700);
 const src=c.toDataURL('image/jpeg',.93);
 if(src!==works[0]){works.unshift(src);store('works',works)}
}
paper.addEventListener('pointerdown',()=>dirty=true);
$('#wipe').addEventListener('click',()=>dirty=false);
$('#save').addEventListener('click',archive);
viewer.addEventListener('close',()=>{
 if(['studio','fountain'].includes(viewer.dataset.kind)){archive();thumb.hidden=true}
});
thumb.hidden=true;
function brushes(){
 page('从笔筒里挑一支','brushes');
 [['炭笔',0,7],['朱砂色铅笔',1,4],['松绿扁笔',5,22],['群青排刷',6,36]].forEach(([name,i,w])=>act(name,()=>{
  focusItem('.studio');$('.pigments').children[i].click();$('.tools input').value=w;
  thumb.hidden=!$('.apple').classList.contains('moved')
 }));
 act('苹果写生',()=>{focusItem('.studio');thumb.hidden=false})
}
zone('brush','取一支画笔',[21,53,5,14],[14,51,9,11],brushes);
$('.studio').addEventListener('click',()=>thumb.hidden=!$('.apple').classList.contains('moved'));
const reference=new Image();
function loadReference(){
 reference.onload=()=>{
  const [x,y,w,h]=compact.matches?[.799,.615,.09,.06]:[.82,.642,.07,.11];
  thumb.getContext('2d').drawImage(reference,x*reference.width,y*reference.height,w*reference.width,h*reference.height,0,0,180,200)
 };
 reference.src=compact.matches?'tall.svg':'wide.svg'
}
loadReference();compact.addEventListener('change',loadReference);
thumb.onclick=()=>thumb.classList.toggle('small');
const bear=$('.teddy');
let sleep;
function lullaby(){
 clearTimeout(sleep);bear.classList.remove('asleep');
 if(body.classList.contains('lightsOff'))sleep=setTimeout(()=>bear.classList.add('asleep'),24000)
}
new MutationObserver(lullaby).observe($('#lamp'),{attributes:true,attributeFilter:['aria-pressed']});
bear.addEventListener('click',e=>{if(bear.classList.contains('asleep')){e.stopImmediatePropagation();lullaby()}},true);
const positions=read('layout',{}),items=[];
function resetLayout(){
 for(const item of items){delete positions[item.name];place(item)}
 store('layout',positions);panel.close()
}
function place(item){
 const {name,node,cut,patch}=item,p=positions[name];
 for(const part of new Set([node,cut])){part.style.translate='';part.classList.toggle('moved',!!p)}
 if(patch)patch.hidden=!p;
 node.classList.toggle('perched',!!p?.seat);
 if(!p)return;
 const r=node.getBoundingClientRect(),bounds=room.getBoundingClientRect();
 const targetX=p.seat?Math.max(compact.matches ? .17:.30,Math.min(compact.matches ? .79:.60,p.x)):p.x;
 const x=Math.max(r.width/2,Math.min(bounds.width-r.width/2,targetX*bounds.width));
 const y=p.seat?bounds.height*(compact.matches ? .928 : .884):Math.max(bounds.height*(compact.matches ? .586 : .64),Math.min(bounds.height*(compact.matches ? .735 : .795),p.y*bounds.height));
 const value=(x+bounds.left-r.left-r.width/2)*innerWidth/bounds.width+'px '+(y+bounds.top-r.top-r.height/2)*innerHeight/bounds.height+'px';
 for(const part of new Set([node,cut]))part.style.translate=value
}
function movable(name,cut,patch){
 const node=$('.'+name);cut||=node;
 const item={name,node,cut,patch};items.push(item);place(item);
 node.classList.add('movable');node.ondragstart=node.oncontextmenu=e=>e.preventDefault();
 let suppress=false;
 node.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();suppress=false}},true);
 node.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  suppress=false;node.setPointerCapture(e.pointerId);
  const old=positions[name],r=node.getBoundingClientRect(),bounds=room.getBoundingClientRect();
  const timer=setTimeout(()=>{
   suppress=true;node.classList.add('carrying');cut.classList.add('carrying');lullaby();
   message(name==='teddy'?'拖到椅子上也可以坐下':'松手放下 · 抽屉里可以复原')
  },410);
  node.onpointermove=p=>{
   if(!suppress)return;
   const x=(r.left+r.width/2+p.clientX-e.clientX-bounds.left)/bounds.width,y=(r.top+r.height/2+p.clientY-e.clientY-bounds.top)/bounds.height;
   positions[name]={x,y,seat:name==='teddy'&&y>.825};place(item)
  };
  node.onlostpointercapture=()=>{
   clearTimeout(timer);node.onpointermove=null;
   if(!suppress)return;
   for(const part of [node,cut])part.classList.remove('carrying');

   place(item);store('layout',positions);
   motion(cut,[{translate:(cut.style.translate||'0px 0px').replace(/(-?[.0-9]+)px$/,(_,y)=>(Number(y)-5)+'px')},{translate:cut.style.translate||'none'}],280)
  };
  node.onpointercancel=()=>{positions[name]=old;place(item)}
 })
}
movable('teddy');
const appleCut=layer('appleCut','polygon(82.9% 73%,83.3% 68%,84.5% 65.8%,85.8% 65.2%,87.6% 66%,88.4% 70%,88% 73%,89.1% 74.5%,88% 76%,83% 76%,82% 74%)','polygon(80.2% 64%,81% 63%,82.5% 62.3%,84% 62.1%,86% 62.2%,87.2% 62.9%,88% 63.9%,88% 65%,87% 66.4%,86% 66.9%,82.5% 67%,81% 66.3%)');
const patches=['apple','cup','portrait'].map(n=>{const patch=el('div',room,'repair '+n+'Patch');$('.drink').before(patch);return patch});
movable('apple',appleCut,patches[0]);movable('cup',$('.drink'),patches[1]);movable('portrait',null,patches[2]);
function reposition(){items.forEach(place)}
addEventListener('resize',reposition);
room.addEventListener('transitionend',e=>{if(e.target===room&&e.propertyName==='scale')reposition()});
function hint(){if(!viewer.open&&!panel.open&&!$('.lifted')&&!$('#concert').open)room.classList.add('glint')}
setTimeout(hint,7300);setInterval(hint,30000);
room.addEventListener('animationend',e=>{if(e.animationName==='glint')room.classList.remove('glint')});

// The exhibition uses the same photographs and artwork collection as the desk.
const hall=el('dialog',body,'museum');
hall.ariaLabel='坐标之内 · 私人画展';
const foyer=el('header',hall);
el('span',foyer,'','坐标之内　 /　 YXL');
button(foyer,'回到书桌',()=>hall.close());
const stageWall=el('section',hall);
const steps=el('footer',hall);
let unfinished=null;
let introTimer,stopArt=()=>{},lastPrint=read('print130',null);
const stub=el('span',bear,'admit','0130');
stub.hidden=!lastPrint;
stub.addEventListener('pointerdown',e=>e.stopPropagation());
stub.onclick=e=>{e.stopPropagation();if(lastPrint){hall.showModal();receipt(lastPrint)}};
hall.onclose=()=>{
 clearTimeout(introTimer);stopArt();body.classList.remove('opening130');
 hall.className='museum';stageWall.replaceChildren();steps.replaceChildren()
};
function opening(){
 panel.close();hall.showModal();
 body.classList.add('opening130');
 $('.bulbs').querySelectorAll('i').forEach((n,i)=>n.style.setProperty('--shine',i*55+'ms'));
 hall.className='museum entry';
 const intro=el('div',stageWall,'intro130');
 el('small',intro,'','YXL    /    0130');
 el('h1',intro,'','坐标之内');
 el('p',intro,'','正在加载第 130 天的记忆……');
 const enter=()=>{clearTimeout(introTimer);if(hall.open)roomArt(0)};
 button(steps,'进入展厅  →',enter);
 if(lastPrint)button(steps,'上次的收藏',()=>{clearTimeout(introTimer);receipt(lastPrint)});
 if(unfinished)button(steps,'继续画画',()=>{clearTimeout(introTimer);paint130()});
 if(!lastPrint&&!unfinished)introTimer=setTimeout(enter,still.matches?500:3100)
}
function clearHall(name){
 stopArt();stopArt=()=>{};body.classList.remove('opening130');
 hall.className='museum '+name;stageWall.replaceChildren();steps.replaceChildren();stageWall.scrollTop=0;
}
const extraPhotos=[
 ['jct-paw.jpg','击个掌','檀健次举起小狗的爪子'],
 ['jct-hug.jpg','靠近一点','檀健次抱着小狗贴脸'],
 ['jct-sketch.jpg','COMING SOON','画笔、星星和雪糕等六件物品的铅笔画']
];
function roomArt(i){
 if(i>=3){
  clearHall('prints130');
  const [src,title,alt]=extraPhotos[i-3];
  const img=el('img',el('div',stageWall,'mount130'));
  img.src=src;img.alt=alt;
  const label=el('div',stageWall,'label130');
  el('small',label,'','0'+(i+1)+'    /    07');
  el('h2',label,'',title);
  button(steps,'←  上一幅',()=>roomArt(i-1));
  button(steps,i===5?'最后一幅  →':'下一幅  →',()=>i===5?paint130():roomArt(i+1));
  return
 }
 clearHall(['ice130','rain130','night130'][i]);
 const mount=el('div',stageWall,'mount130');
 const art=el('img',mount);art.src=cards[i][2];art.alt=cards[i][0];art.draggable=false;
 const label=el('div',stageWall,'label130');
 el('small',label,'','0'+(i+1)+'    /    07');
 el('h2',label,'',['把眼泪冻住','太阳雨','陈盐粥 & 蒸鱼'][i]);
 el('p',label,'',cards[i][1]);
 const trigger=button(label,['轻触雪糕，让这里下雪','划开雨幕，让阳光照进来','轻触照片，点亮聚光灯'][i],()=>effect(.5,.5));
 if(i)button(steps,'←  上一幅',()=>roomArt(i-1));
 button(steps,'下一幅  →',()=>roomArt(i+1));
 const fx=el('canvas',mount);fx.ariaHidden='true';
 const ctx=fx.getContext('2d');let raf,until=0,lit=false,last=0;
 const points=[],drops=Array.from({length:95},()=>({x:Math.random(),y:Math.random(),v:.38+Math.random()*.45}));
 function effect(x,y){
  if(i===2){
   lit=!lit;hall.classList.toggle('lit',lit);
   trigger.textContent=lit?'轻触照片，收起灯光':'轻触照片，点亮聚光灯';return
  }
  const now=performance.now();until=now+5000;
  if(!i)for(let n=0;n<46;n++){
   const a=Math.random()*Math.PI*2,v=30+Math.random()*140;
   points.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,born:now})
  }
  else points.push({x,y,born:now});
  if(points.length>240)points.splice(0,points.length-240);
  hall.classList.add('lit');if(!raf)render(now)
 }
 function render(now){
  raf=0;if(!hall.open)return;
  const w=fx.clientWidth,h=fx.clientHeight;
  if(!w||!h){raf=requestAnimationFrame(render);return}
  if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}
  ctx.clearRect(0,0,w,h);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(i===1||until>now){
   ctx.fillStyle=i?'#456c8638':'#fff';if(i)ctx.fillRect(0,0,w,h);
   for(const d of drops){
    if(!still.matches)d.y=(d.y+dt*d.v*(i?1.8:.32))%1;
    ctx.beginPath();const x=d.x*w,y=d.y*h;
    if(i){ctx.strokeStyle='#effaff88';ctx.moveTo(x,y);ctx.lineTo(x-3,y+18*d.v);ctx.stroke()}
    else{ctx.arc(x,y,d.v*2,0,Math.PI*2);ctx.fill()}
   }
  }
  ctx.save();
  for(const p of points){
   const t=(now-p.born)/1000;
   if(t>2.5)continue;
   ctx.globalAlpha=Math.min(1,2.5-t);
   if(i){ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(p.x*w,p.y*h,46,0,Math.PI*2);ctx.fill()}
   else{ctx.fillStyle='white';ctx.font='14px serif';ctx.fillText('✧',p.x*w+p.vx*t,p.y*h+p.vy*t+120*t*t)}
  }
  ctx.restore();
  if(now>until)hall.classList.remove('lit');
  if((i===1&&!still.matches)||now<until)raf=requestAnimationFrame(render)
 }
 function touch(e){
  const r=fx.getBoundingClientRect();effect((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height)
 }
 fx.onpointerdown=e=>{fx.setPointerCapture(e.pointerId);touch(e)};
 fx.onpointermove=e=>{if(i===1&&e.buttons)touch(e)};
 if(i===1)render(performance.now());
 stopArt=()=>cancelAnimationFrame(raf)
}
function paint130(){
 clearHall('paint130');
 const desk=el('div',stageWall,'easel');
 el('small',desk,'','07    /    07');
 el('h2',desk,'','最后一笔，留给你');
 el('p',desk,'','这幅画还没有完成。想了很久，还是觉得，应该把最后一笔留给你。');
 const sheet=el('canvas',desk);sheet.width=800;sheet.height=900;sheet.ariaLabel='在这里画画';
 const c=sheet.getContext('2d'),strokes=unfinished?.strokes||[];
 function redraw(){
  c.fillStyle='#fffaeb';c.fillRect(0,0,800,900);
  c.lineCap=c.lineJoin='round';
  for(const stroke of strokes){
   c.lineWidth=stroke.width;c.strokeStyle=stroke.ink;c.beginPath();
   for(const [x,y] of stroke.points)c.lineTo(x,y);
   c.stroke()
  }
 }
 redraw();
 const tools=el('div',desk,'paints');
 let ink='#30202a',current;
 for(const [name,color] of [['墨','#30202a'],['珊瑚','#d96148'],['金','#e4a02d'],['绿','#347563'],['蓝','#4265ab'],['粉','#df86a0']]){
  const dot=button(tools,'',()=>{ink=color;tools.querySelectorAll('[aria-pressed]').forEach(d=>d.ariaPressed=String(d===dot))});
  dot.style.background=color;dot.ariaLabel=name;dot.ariaPressed=String(color===ink)
 }
 button(tools,'撤销',()=>{strokes.pop();redraw()});
 const size=el('input',desk);size.type='range';size.min=2;size.max=44;size.value=9;size.ariaLabel='笔触粗细';
 const sign=el('input',desk);sign.placeholder='在这里署名';sign.maxLength=18;sign.ariaLabel='画家署名';sign.value=unfinished?.name||'';
 stopArt=()=>{unfinished=strokes.length||sign.value?{strokes,name:sign.value}:null};
 const warning=el('div',desk,'warning');warning.role='status';
 function point(e){
  const r=sheet.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*900/r.height]
 }
 sheet.onpointerdown=e=>{
  if(!e.isPrimary)return;
  sheet.setPointerCapture(e.pointerId);const [x,y]=point(e);
  current={ink,width:Number(size.value),points:[[x,y],[x+.01,y]]};strokes.push(current);redraw()
 };
 sheet.onpointermove=e=>{
  if(!current||!sheet.hasPointerCapture(e.pointerId))return;
  const a=current.points.at(-1),b=point(e);current.points.push(b);
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
 };
 sheet.onlostpointercapture=()=>current=null;
 button(steps,'←  上一幅',()=>roomArt(5));
 button(steps,'完成并装裱',()=>{
  const artist=sign.value.trim();
  if(!strokes.length||!artist){warning.textContent='请画下几笔，再签上你的名字。';return}
  redraw();c.font='italic 34px serif';c.textAlign='right';c.fillStyle='#482e24';c.fillText(artist,762,858,490);
  const record={artist,date:new Date().toLocaleDateString('zh-CN'),image:sheet.toDataURL('image/jpeg',.93)};
  lastPrint=record;stub.hidden=false;store('print130',record);
  placements.frame=record.image;store('art',placements);works.unshift(record.image);store('works',works);
  stopArt=()=>{};unfinished=null;showArt();receipt(record)
 })
}
function receipt(record){
 clearHall('receipt130');
 const cert=el('canvas',stageWall);cert.width=1080;cert.height=1480;cert.ariaLabel='坐标之内 · 私人收藏证书';
 const c=cert.getContext('2d');c.fillStyle='#fff5dc';c.fillRect(0,0,1080,1480);
 c.strokeStyle='#a9743e';c.lineWidth=3;c.strokeRect(35,35,1010,1410);c.strokeRect(44,44,992,1392);
 c.textAlign='center';c.fillStyle='#472c24';
 function write(s,y,size){c.font=size+'px serif';c.fillText(s,540,y,890)}
 write('坐 标 之 内     /     私 人 收 藏',135,34);write('作品收藏证书',242,70);
 c.fillStyle='#a26a35';write('YXL     ·     No. 0130',312,34);
 c.fillStyle='#472c24';write('创作人　'+record.artist,1235,41);write(record.date,1310,30);
 write('这间房间，收藏了你的最后一笔。',1380,30);
 const img=new Image();
 img.onload=()=>{
  c.drawImage(img,188,365,704,792);c.strokeRect(188,365,704,792);
  if(!cert.isConnected)return;
  const save=el('a',steps,'','保存证书 ↓');save.href=cert.toDataURL();save.download='坐标之内-0130.png';
  button(steps,'回去看画',()=>hall.close())
 };
 img.src=record.image
}
})();
