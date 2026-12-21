// Injected into the isolated world. Each handler is self-contained.
export function pageUtility(id) {
  const selected = String(getSelection()).trim();
  const styleRules = {
    removeBloat:"iframe,embed,applet,object{display:none!important}",
    simpleAllowCopy:"html,body,body *{user-select:text!important;-webkit-user-select:text!important}",
    smoothScroll:"html,body,body *{scroll-behavior:smooth!important}",
    fb_toggleNewFeed:'[role="feed"]{display:none!important}',
    fb_toggleLight:'[role="navigation"],[role="complementary"],[role="banner"]{visibility:hidden!important}'
  };
  const key = "doctools-"+id;
  const existing = document.getElementById(key);
  if (existing) {
    existing.remove();
    return "Đã tắt.";
  }
  if (Object.hasOwn(styleRules,id)) {
    const style = document.createElement("style");
    style.id = key;
    style.textContent = styleRules[id];
    document.head.append(style);
    return "Đã bật. Chạy lại để tắt.";
  }
  if (id==="getAllEmailsInWeb") {
    const emails = document.body.innerText.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) || [];
    return emails.length ? {text:[...new Set(emails)].join("\n")} : "Không tìm thấy địa chỉ email trong văn bản.";
  }
  if (id==="createInvisibleText") {
    const text = prompt("Nhập nội dung cần chuyển thành ký tự ẩn hoặc dán chuỗi ẩn để đọc",selected);
    if (!text) return;
    if (/^[\u200b\u200c]+$/.test(text)) {
      if (text.length%8) return "Chuỗi chưa đủ một byte.";
      const bytes = text.match(/.{8}/g).map(byte=>parseInt(byte.replaceAll("\u200b","0").replaceAll("\u200c","1"),2));
      return {text:new TextDecoder().decode(new Uint8Array(bytes))};
    }
    const binary = Array.from(new TextEncoder().encode(text), byte=>byte.toString(2).padStart(8,"0")).join("");
    return {text:binary.replaceAll("0","\u200b").replaceAll("1","\u200c")};
  }
  if (id==="performanceAnalyzer") {
    const entry = performance.getEntriesByType("navigation")[0];
    if (!entry) return "Không có dữ liệu tải trang.";
    return {text:["Phản hồi đầu tiên · "+Math.round(entry.responseStart)+" ms",
      "DOM sẵn sàng · "+Math.round(entry.domContentLoadedEventEnd)+" ms",
      "Tải xong · "+Math.round(entry.loadEventEnd)+" ms",
      "Tài nguyên · "+performance.getEntriesByType("resource").length].join("\n")};
  }
  if (id==="showHiddenFields") {
    const names = [...document.querySelectorAll('input[type="hidden"]')].map(el=>el.name || el.id || "(không tên)");
    return names.length ? {text:names.join("\n")} : "Không có trường ẩn.";
  }
  if (id==="toggle_passwordField") {
    const fields = document.querySelectorAll('input[type="password"],input[data-doctools-visible]');
    if (!fields.length) return "Không có ô mật khẩu.";
    for (const field of fields) {
      field.type = field.toggleAttribute("data-doctools-visible") ? "text" : "password";
    }
    return;
  }
  if (id==="viewCookies" || id==="removeCookies") {
    const names = document.cookie.split(";").map(pair=>pair.split("=")[0].trim()).filter(Boolean);
    if (!names.length) return "Trang không có cookie đọc được bằng JavaScript.";
    if (id==="viewCookies") return {text:names.join("\n")};
    if (!confirm("Xóa cookie có thể truy cập của "+location.hostname+"? Bạn có thể bị đăng xuất.")) return;
    for (const name of names) {
      document.cookie = name+"=; Max-Age=0; path=/";
      document.cookie = name+"=; Max-Age=0";
    }
    return "Đã yêu cầu xóa cookie ở đường dẫn hiện tại và gốc.";
  }
  if (id==="visualEvent") {
    const matches = [];
    for (const element of document.querySelectorAll("*")) {
      const events = element.getAttributeNames().filter(name=>name.startsWith("on"));
      if (events.length) matches.push(element.localName+(element.id ? "#"+element.id : "")+" · "+events.join(", "));
    }
    return matches.length ? {text:matches.join("\n")} : "Trang không khai báo sự kiện trực tiếp trong HTML.";
  }
  if (id==="auto_lockWebsite") {
    const password = prompt("Tạo mã tạm để che tab đến khi tải lại. Dùng mã riêng cho lần này.");
    if (!password) return;
    const cover = document.createElement("dialog");
    cover.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;background:#233143;color:white;text-align:center;padding:30vh 0 0;border:none";
    const button = document.createElement("button");
    button.textContent = "Hiện trang";
    button.onclick = () => {
      if (prompt("Mã mở tab")===password) cover.remove();
    };
    cover.oncancel = e=>e.preventDefault();
    cover.append(button);
    document.body.append(cover);
    cover.showModal();
    return;
  }
  if (id==="letItSnow") {
    const snow = document.createElement("div");
    snow.id = key;
    snow.style.cssText="position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2147483646;color:#bae6fd;text-shadow:0 0 3px #52738a";
    document.body.append(snow);
    for (let i=0;i<44;i++) {
      const flake = document.createElement("span");
      flake.textContent="❄";
      flake.style.cssText="position:absolute;top:-42px;left:"+Math.random()*100+"%;font-size:"+(12+Math.random()*20)+"px";
      snow.append(flake);
      flake.animate([{transform:"translateY(0)"},{transform:"translate(60px,110vh) rotate(180deg)"}],
        {duration:6000+Math.random()*7500,iterations:Infinity,delay:-Math.random()*10000});
    }
    return;
  }

  const previous = globalThis[key];
  if (previous) {
    previous();
    return "Đã tắt.";
  }
  const abort = new AbortController();
  const label = document.createElement("div");
  label.style.cssText="position:fixed;right:16px;top:16px;z-index:2147483647;max-width:70vw;padding:10px 14px;background:#233143;color:white;font:14px/1.5 system-ui;border-radius:9px;pointer-events:none;overflow-wrap:anywhere";
  const stop = () => {
    abort.abort();
    label.remove();
    delete globalThis[key];
  };
  globalThis[key] = stop;
  document.addEventListener("keydown",e=>{if(e.key==="Escape")stop()},{signal:abort.signal});
  if (id==="fb_preventFeedRefresh") {
    document.addEventListener("visibilitychange",event=>event.stopImmediatePropagation(),{capture:true,signal:abort.signal});
    return "Đã chặn thông báo chuyển tab cho trang này. Esc để tắt.";
  }
  if (id==="fb_stopNewFeed") {
    const feed=document.querySelector('[role="feed"]');
    if (!feed) {
      stop();
      return "Hãy mở bảng tin trước.";
    }
    const paused = new Set();
    const observer = new MutationObserver(records=>{
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType!==1 || node.hidden) continue;
          paused.add(node);
          node.hidden=true;
        }
      }
    });
    observer.observe(feed,{childList:true});
    abort.signal.addEventListener("abort",()=>{
      observer.disconnect();
      for (const node of paused) node.hidden=false;
    });
    return "Đã tạm ẩn bài mới trong bảng tin. Esc để tiếp tục.";
  }
  document.body.append(label);
  if (id==="fb_whoIsTyping") {
    label.textContent="Đang theo dõi chỉ báo nhập · Esc để tắt";
    const timer=setInterval(()=>{
      const status = document.querySelector('[aria-label*="đang nhập" i],[aria-label*="is typing" i]');
      label.hidden=!status;
      if (status) label.textContent=status.ariaLabel;
    },1000);
    abort.signal.addEventListener("abort",()=>clearInterval(timer));
    return;
  }
  if (id==="showFPS" || id==="showFps_v2" || id==="web_timer") {
    let previousTime = performance.now();
    let frames = 0;
    const tick = now => {
      if (abort.signal.aborted) return;
      frames++;
      if (id==="web_timer") {
        const seconds = Math.floor(now/1000);
        label.textContent = Math.floor(seconds/60)+" phút "+(seconds%60)+" giây";
      } else if (now-previousTime>=500) {
        const rate = Math.round(frames*1000/(now-previousTime));
        label.textContent = rate+" FPS"+(id==="showFps_v2" ? " · "+((now-previousTime)/frames).toFixed(1)+" ms/khung" : "");
        previousTime=now;
        frames=0;
      }
      if (id==="web_timer") setTimeout(()=>tick(performance.now()),1000);
      else requestAnimationFrame(tick);
    };
    tick(previousTime);
    return;
  }
  if (id==="cssSelectorViewer") {
    label.textContent="Di chuột để xem CSS · Esc để đóng";
    document.addEventListener("pointerover",({target})=>{
      const style = getComputedStyle(target);
      label.textContent=target.localName+(target.id ? "#"+target.id : "")+[...target.classList].map(c=>"."+c).join("")+
        " · "+style.width+" × "+style.height+" · "+style.color+" · "+style.font;
    },{signal:abort.signal});
    return;
  }
  if (id==="showImageOnHoverLink" || id==="magnify_image") {
    const img = new Image();
    img.style.cssText="max-width:56vw;max-height:76vh";
    label.append(img);
    label.hidden=true;
    document.addEventListener("pointerover",({target})=>{
      const url = id==="magnify_image" ? target.closest("img")?.currentSrc : target.closest("a")?.href;
      label.hidden = !url || !/^https?:/i.test(url) || (id==="showImageOnHoverLink" && !/\.(png|jpe?g|gif|webp|avif)([?#]|$)/i.test(url));
      if (!label.hidden) img.src=url;
    },{signal:abort.signal});
    return "Di chuột lên ảnh hoặc liên kết ảnh. Esc để đóng.";
  }
  if (id==="youtube_nonstop") {
    label.remove();
    const handle = setInterval(()=>{
      const dialog=document.querySelector("yt-confirm-dialog-renderer");
      if (/continue watching|tiếp tục xem/i.test(dialog?.innerText||"")) dialog.querySelector("#confirm-button button")?.click();
    },2000);
    abort.signal.addEventListener("abort",()=>clearInterval(handle));
    return "Đã bật tiếp tục xem. Chạy lại hoặc nhấn Esc để tắt.";
  }
  stop();
}
