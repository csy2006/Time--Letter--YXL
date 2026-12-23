/* ================================================================
 * 唯一需要修改的配置文件
 * ----------------------------------------------------------------
 * 1) 信件文字：改 letter 里的 title / paragraphs / signature
 * 2) 解锁时间：改 unlock。默认「当前年份的 12 月 24 日 23:00:00」，
 *    按访问者设备的本地时间判断。想锁定某一年，把 year 改成数字。
 * ================================================================ */
const CONFIG = {
  letter: {
    title: "",
    paragraphs: [
      "对  我又开始性感了  平安夜快乐呢  嗯  记得吃苹果。今天还是我迈入二开头的倒数第二天，虽然我还是小孩，嗯，但我还是好伤心，算了，不说这个",
      "你知道吧  今天（平安夜）是认识你的第130天，嗯，挺长了。我大一的时候还不认识你，那时我还是迫于压力才去加你们两的，以为说会和我大一团学那边部门的人一样，又是冷冰冰的，有任务了才联系。所以我加你后发给你的第二句话就是以后相互帮忙咯～嗯  然后就不知道怎么的  和你一直聊到了现在  你自己且聊且珍惜吧，哪天你要是抛弃我了，我就达斯你！",
      "有时候感觉，和你相处还是和我们计算机专业的人不一样的。我们专业的人，诶，要是不认识的话，我都感觉有点冷冰冰的，哎，说不出那种感觉，很难接触吧（虽然我也是）。嗯，你成功认识我了yxl，别得意  诶，怎么说呢，感觉你还是很有生活气息的，鹅鹅鹅，虽然有时候会怼我，嗯，都怪你，但还是感觉很开心的。优点的话就是定期给我更新表情包，以后继续吧嘻嘻不客气",
      "好吧进入正文。我一开始给你打平安顺遂四个字，你还不乐意，切，行吧，丰富一下。祝你年年欢喜，岁岁平安，早日看上tjc演唱会。再过一星期我的贵人卡就失效了，希望你未来一路贵人，一帆风顺哦。也希望你以后遇到的事情都能顺顺利利，开心的时候有人分享，难过的时候也有人陪伴。",
      "感觉好像没什么了  鹅鹅  还有，明年不许随便生我气，不准冷暴力我，我写这个的时候你就在冷暴力我，哼！就这样吧，新年快乐生日快乐端午节快乐儿童节快乐中秋节快乐  再见"
    ],
    signature: "——Young__Yang"
  },

  // month 用 1~12（1 = 一月），hour 用 0~23
  unlock: {
    year: null,   // null = 每年自动取当前年份；填数字则固定该年，如 2026
    month: 12,
    day: 24,
    hour: 23,
    minute: 0,
    second: 0
  },


  // 是否禁止访客复制 / 长按选中信件文字（true = 禁止）
  disableCopy: true
};

/* ================================================================
 * 以下为实现逻辑，一般无需修改
 * ================================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, "0");

  // ---------- 渲染信件文字 ----------
  function renderLetter() {
    const { title, paragraphs, signature } = CONFIG.letter;
    const titleEl = $("letterTitle");
    titleEl.textContent = title || "";
    titleEl.style.display = title ? "" : "none";

    const body = $("letterBody");
    body.replaceChildren();
    (paragraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.appendChild(p);
    });

    const sign = $("letterSign");
    sign.textContent = signature || "";
    sign.style.display = signature ? "" : "none";
  }

  // ---------- 禁止复制 / 长按选中 ----------
  function applyCopyProtection() {
    if (!CONFIG.disableCopy) return;
    document.body.classList.add("no-copy");
    // 拦截右键菜单、复制、剪切、选中、拖拽
    ["contextmenu", "copy", "cut", "selectstart", "dragstart"].forEach((type) => {
      document.addEventListener(type, (e) => e.preventDefault());
    });
  }

  // ---------- 计算解锁时间（设备本地时间） ----------
  function getUnlockDate() {
    const now = new Date();
    const u = CONFIG.unlock;
    const year = u.year === null || u.year === undefined
      ? now.getFullYear()
      : Number(u.year);
    // JS 的月份从 0 开始，所以这里减 1
    return new Date(
      year,
      Number(u.month) - 1,
      Number(u.day),
      Number(u.hour),
      Number(u.minute),
      Number(u.second)
    );
  }

  function formatUnlockTime(date) {
    return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日 `
      + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function formatCountdown(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${days} 天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const deadline = getUnlockDate();
  const content = $("letterContent");
  let opened = false, unlocked = false, attempts = 0, notice, timer;
  let audio;

  function sound() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ||= new Context();
    audio.resume().catch(() => {});
    return audio;
  }

  function rustle() {
    if (!sound()) return;
    const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * .42), audio.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = .82 * last + .18 * (Math.random() - .5);
      data[i] = last * .46 * Math.sin(Math.PI * i / data.length) ** 2;
    }
    const src = audio.createBufferSource();
    src.buffer = buffer;
    src.connect(audio.destination);
    src.start();
  }

  function notify(message) {
    clearTimeout(notice);
    $("note").textContent = message;
    notice = setTimeout(() => $("note").textContent = "",2100);
  }

  const letter = $("letter"), envelope = $("envelope");
  const flap = envelope.querySelector(".env-flap");
  const seal = envelope.querySelector(".env-seal");
  let progress = 0, frame, model, panels;

  // Capture the same scroll position on all three folds, even halfway through a paragraph.
  function makeSheet() {
    model?.remove();
    model = document.createElement("div");
    model.className = "sheet-model";
    model.inert = true;
    model.setAttribute("aria-hidden","true");
    const w = letter.offsetWidth, h = letter.offsetHeight;
    Object.assign(model.style,{width:w+"px",height:h+"px"});
    $("mail").append(model);
    panels = [0,1,2].map(i => {
      const panel = document.createElement("div");
      panel.className = "panel";
      const face = document.createElement("div");
      face.className = "face";
      const paper = letter.firstElementChild.cloneNode(true);
      paper.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      Object.assign(paper.style,{height:h+"px",top:-i*h/3+"px"});
      face.append(paper);
      panel.append(face);
      model.append(panel);
      paper.querySelector(".letter-content").scrollTop = content.scrollTop;
      return panel;
    });
    letter.classList.add("moving");
  }

  function phase(a,b) {
    const x = Math.max(0,Math.min(1,(progress-a)/(b-a)));
    return x*x*(3-2*x);
  }

  function pose() {
    const hinge = phase(.035,.34), pull = phase(.29,.64);
    const spread = phase(.62,1), lift = phase(.55,.84);
    const h = envelope.offsetHeight;
    const drop = h*.54*pull + (innerHeight*.42-h*.54)*spread;
    envelope.style.top = drop+"px";

    flap.style.transform = `perspective(1000px) rotateX(${-178*hinge}deg)`;
    flap.style.zIndex = hinge < .51 ? 8 : 2;
    flap.style.filter = `brightness(${1-.18*hinge}) drop-shadow(0 4px 3px #70421540)`;
    seal.style.visibility = hinge > .5 ? "hidden" : "visible";
    seal.style.scale = 1-.07*phase(0,.06)+.07*phase(.06,.16);
    if (!model) return;
    const sx = envelope.offsetWidth*.92/model.offsetWidth;
    const sy = Math.min(1,h*2.52/model.offsetHeight);
    const y = (drop-h*1.04*pull)*(1-spread);
    model.style.zIndex = progress < .635 ? 4 : 7;
    model.style.transform = `translate(-50%,-50%) translateY(${y}px) rotate(${-1.4*Math.sin(Math.PI*pull)}deg) scale(${sx+(1-sx)*lift},${sy+(1-sy)*lift})`;
    const upper = phase(.62,.92), lower = phase(.71,1);
    panels[0].style.zIndex = 3;
    panels[2].style.zIndex = 2;
    panels[0].style.transform = `perspective(1300px) rotateX(${-179.8*(1-upper)}deg)`;
    panels[2].style.transform = `perspective(1300px) rotateX(${179.6*(1-lower)}deg)`;
  }

  function moveSheet() {
    cancelAnimationFrame(frame);
    if (!reduced.matches) makeSheet();
    let last = performance.now();
    function advance(now) {
      const before = progress;
      const step = Math.max(0,now-last)/(opened ? 2050 : 1780);
      last = now;
      progress = reduced.matches ? Number(opened) : Math.max(0,Math.min(1,progress+(opened ? step : -step)));
      if ((before < .42) !== (progress < .42)) rustle();
      pose();
      if (progress !== Number(opened)) {
        frame = requestAnimationFrame(advance);
        return;
      }
      model?.remove();
      model = null;
      letter.classList.remove("moving");
      if (!opened) body.classList.remove("lifted");
      if (opened) $("foldBtn").focus({preventScroll:true});
    }
    advance(last);
  }

  window.addEventListener("resize",() => {
    if (model) makeSheet();
    pose();
  });

  function show(open) {
    if (open === opened) return;
    if (open && !model) content.scrollTop = 0;
    opened = open;
    moveSheet();
    rustle();
    body.classList.toggle("is-open",open);
    $("letter").inert = !open;
    $("envelope").inert = open;
    $("envelope").setAttribute("aria-expanded",String(open));
    $(open ? "foldBtn" : "envelope").focus({preventScroll:true});
    if (!open) {
      body.classList.remove("reveal");
      clearTimeout(notice);
      $("note").textContent = "";
    } else {

      if (!unlocked && ++attempts >= 3)
        notify(attempts % 2 ? "都说了还没到时间！" : "又来偷看啦？");
      if (unlocked) {
        try {
          if (localStorage.getItem("read-" + deadline.getTime())) notify("你又来看这封信啦");
          localStorage.setItem("read-" + deadline.getTime(),"1");
        } catch {}
      }
    }
  }

  let flying = false;
  function sizeMail(){
    const w = innerWidth, h = innerHeight;
    const plane = w <= h ? Math.min(w*.37,h*.23) : Math.min(w*.17,h*.30);
    $("mail").style.setProperty("--desk-scale",plane/$("mail").offsetWidth);
  }
  sizeMail();
  window.addEventListener("resize",sizeMail);
  function collect() {
    if (opened || flying || progress) return;
    flying = true;
    rustle();
    body.classList.add("lifted");
    setTimeout(() => {
      flying = false;
      show(true);
    },reduced.matches ? 0 : 970);
  }
  $("envelope").onclick = collect;
  $("envelope").onkeydown = e => {
    if (["Enter"," "].includes(e.key)) {
      e.preventDefault();
      collect();
    }
  };
  document.addEventListener("keydown",e => { if (e.key === "Escape") show(false); });
  const fold = $("foldBtn");
  fold.onclick = () => show(false);
  let y;
  fold.onpointerdown = e => {
    y = e.clientY;
    fold.setPointerCapture(e.pointerId);
  };
  fold.onpointerup = e => { if (e.clientY - y > 45) show(false); };

  function tick() {
    if (unlocked) return;
    const diff = deadline.getTime() - Date.now();
    if (diff > 0) {
      const display = $("lockCountdown");
      const next = formatCountdown(diff);
      if ($("entryClock") && $("entryClock").textContent !== next) {
        $("arrival").classList.add("waiting");
        $("entryLabel").textContent = "平安夜 "+pad(deadline.getHours())+":"+pad(deadline.getMinutes())+" 开启";
        $("entryClock").textContent = next;
      }
      if (next !== display.textContent) {
        display.textContent = next;
        model?.querySelectorAll(".lock-countdown strong").forEach(el => el.textContent = next);
        if (opened && !reduced.matches && display.animate)
          display.animate([{transform:"translateY(2px)",opacity:.75},{transform:"none",opacity:1}],240);
      }
      body.classList.toggle("soon",diff <= 10000);
      return;
    }
    unlocked = true;
    clearInterval(timer);
    renderLetter();
    content.removeAttribute("aria-hidden");
    content.tabIndex = 0;
    body.classList.remove("is-locked","soon");
    body.classList.add("is-unlocked");
    if ($("entryClock")) {
      $("entryClock").textContent = "";
      $("entryLabel").textContent = "正在点亮书桌";
      $("arrival").classList.remove("waiting");
    }
    document.dispatchEvent(new Event("letter-unlocked"));
    if (model) makeSheet();
    if (opened) {
      body.classList.add("reveal");
      notify("好啦，现在可以看了。");
    }
    if ("IntersectionObserver" in window && !reduced.matches) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (opened && entry.isIntersecting) {
          entry.target.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],1250);
          observer.disconnect();
        }
      },{root:content,threshold:.8});
      observer.observe($("letterSign"));
    }
  }

  for (let n=0;n<36;n++) {
    const flake = document.createElement("i");
    const size = 2 + Math.random()*4;
    Object.assign(flake.style,{
      width:size+"px",height:size+"px",left:Math.random()*100+"%",
      opacity:.3+Math.random()*.65,animationDuration:10+Math.random()*16+"s",
      animationDelay:-Math.random()*24+"s"
    });
    $("snow").append(flake);
  }
  applyCopyProtection();
  $("lockTime").textContent = `可查看时间：${formatUnlockTime(deadline)}`;
  window.addEventListener("pageshow",tick);
  timer = setInterval(tick, 250);
  tick();
  document.addEventListener("visibilitychange",() => { if (!document.hidden) tick(); });
})();
