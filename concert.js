(()=>{
 const id=s=>document.getElementById(s);
 const monitor=id('monitor'),box=id('concert'),body=box.querySelector('.tourBody'),ticket=box.querySelector('.keepsake');
 const dates=box.querySelectorAll('.dates button');
 const sale=Date.parse('2026-12-26T13:18:00+08:00');
 let day=22;
 function update(){
   const now=new Date();
   monitor.querySelector('time').textContent=now.toTimeString().slice(0,5);
   if(!box.open)return;
   const remaining=Math.ceil((sale-now)/1000);
   const pad=n=>String(n).padStart(2,'0');
   id('tourClock').textContent=remaining>0?
    '距预售　'+Math.floor(remaining/86400)+' 天 '+[Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60].map(pad).join(':'):
    '预售时间已过，场次信息以大麦为准';
   id('calendar').hidden=remaining<=0;
 }
 update();setInterval(update,1000);
 monitor.onclick=()=>{
   if(document.body.classList.contains('lifted'))return;
   body.hidden=false;ticket.hidden=true;box.showModal();box.scrollTop=0;update();
   const a=monitor.getBoundingClientRect(),b=box.getBoundingClientRect();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box.animate([{transform:'translateY('+(a.top+a.height/2-innerHeight/2)+'px) scale('+a.width/b.width+')'},{transform:'none'}],{duration:440,easing:'cubic-bezier(.23,.8,.32,1)'});
 };
 box.querySelector('header button').onclick=()=>box.close();
 box.onclick=e=>{const r=box.getBoundingClientRect();if(e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))box.close()};
 dates.forEach((btn,i)=>btn.onclick=()=>{
   day=22+i;dates.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
 });
 id('calendar').onclick=()=>{
   const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Time Letter//Tour//CN','BEGIN:VEVENT','UID:jct-shenzhen-20261226@csy2006.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:20261226T051800Z','DTEND:20261226T053300Z','SUMMARY:檀健次「坐标之外」深圳站预售','LOCATION:大麦 App','BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:深圳站预售还有十分钟','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));a.download='深圳站预售.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 id('goBack').onclick=()=>{body.hidden=false;ticket.hidden=true;box.scrollTop=0;id('souvenir').focus()};
 id('souvenir').onclick=async()=>{
   const img=box.querySelector('.bill img');await img.decode();
   const canvas=ticket.querySelector('canvas'),c=canvas.getContext('2d');
   c.fillStyle='#100c0b';c.fillRect(0,0,1320,660);c.drawImage(img,233,0,1070,948,0,0,738,660);
   c.fillStyle='#f1dfbd';c.fillRect(738,0,582,660);
   c.fillStyle='#c73622';c.fillRect(738,0,582,14);
   function print(s,y,size,color='#24150f'){c.fillStyle=color;c.font='600 '+size+'px system-ui';c.fillText(s,788,y)}
   print('SHENZHEN    /    2027',86,30,'#ab3021');
   print('檀健次「坐标之外」',181,52);print('深圳大运中心体育馆',245,31);
   print('01 . '+day+'    '+(day===22?'FRI':'SAT'),356,68,'#b62f20');
   c.setLineDash([8,10]);c.strokeStyle='#906e50';c.beginPath();c.moveTo(780,408);c.lineTo(1280,408);c.stroke();
   print('TO   YXL                 No. 0130',479,33);print('愿你想听的歌，都能在现场听到。',551,28);
   print('个人纪念 · 非入场凭证',619,23,'#855539');
   id('keep').href=canvas.toDataURL();body.hidden=true;ticket.hidden=false;box.scrollTop=0;id('keep').focus();
 };
})();
