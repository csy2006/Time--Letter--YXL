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
      "点点滴滴还是挺有意思的",
      "好吧进入正文。我一开始给你打平安顺遂四个字，你还不乐意，切，行吧，丰富一下。祝你年年欢喜，岁岁平安，早日看上tjc演唱会。再过一星期我的贵人卡就失效了，希望你未来一路贵人，一帆风顺哦。也希望你以后遇到的事情都能顺顺利利，开心的时候有人分享，难过的时候也有人陪伴。",
      "感觉好像没什么了  鹅鹅  还有，明年不许随便生我气，不准冷暴力我，我写这个的时候你就在冷暴力我，哼！就这样吧，新年快乐生日快乐端午节快乐儿童节快乐中秋节快乐  再见"
    ],
    signature: ""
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

  // true = 跳过时间判断，直接显示正文（调试/预览用；想按时解锁改回 false）
  forceUnlock: false,

  // 是否禁止访客复制 / 长按选中信件文字（true = 禁止）
  disableCopy: true,

  footerNote: "解锁时间按你设备的本地时间计算 · 每年 12 月 24 日 23:00"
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
    $("footerTip").textContent = CONFIG.footerNote || "";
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
    const total = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${days} 天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  // ---------- 拆封 / 收封（可反复切换） ----------
  // body.is-open 决定状态：加上=拆封并抽出信纸，移除=信纸缩回、翻盖合上
  function openLetter() {
    document.body.classList.add("is-open");
  }

  function closeLetter() {
    document.body.classList.remove("is-open");
  }

  function bindMailInteraction() {
    const envelope = $("envelope");
    const foldBtn = $("foldBtn");
    // 点信封拆封
    envelope.addEventListener("click", openLetter);
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLetter();
      }
    });
    // 点「收回信件」把信纸收回信封
    foldBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeLetter();
    });
  }

  // ---------- 解锁状态控制 ----------
  let unlocked = false;
  let timer = null;

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-unlocked");
    const content = $("letterContent");
    if (content) content.removeAttribute("aria-hidden");
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function init() {
    renderLetter();
    applyCopyProtection();

    const unlockDate = getUnlockDate();
    // 本地预览用：?preview=unlocked 看解锁效果，?preview=locked 看遮罩效果
    const preview = new URLSearchParams(location.search).get("preview");

    $("lockTime").textContent = `可查看时间：${formatUnlockTime(unlockDate)}（本地时间）`;

    function tick() {
      const diff = unlockDate.getTime() - Date.now();
      if (preview === "unlocked" || CONFIG.forceUnlock || diff <= 0) {
        unlock();
      } else {
        $("lockCountdown").textContent = formatCountdown(diff);
      }
    }

    tick();
    // 每秒检测：即使页面长时间开着，跨过解锁时刻也会自动移除遮罩
    timer = setInterval(tick, 1000);
    // 从后台切回前台时立即补一次检测（后台标签页定时器会被浏览器节流）
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });

    bindMailInteraction();
    // 首屏自动拆封：下一帧再加 class，确保初始样式已应用、过渡才会播放
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!document.body.classList.contains("is-open")) openLetter();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
