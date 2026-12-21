export default {
  icon: '<i class="fa-solid fa-file-pdf"></i>',
  name: { vi: "Studocu, Scribd, SlideShare · Đọc và in PDF", en: "Studocu, Scribd, SlideShare · Read and print PDF" },
  description: {
    vi: "Duyệt từng trang đang đọc được, kiểm tra ảnh và mở bản in theo kích thước gốc.",
    en: "Collect rendered pages, check images and print at the original page size."
  },
  whiteList: ["https://*.studocu.com/*", "https://*.studocu.vn/*", "https://*.scribd.com/*", "https://*.slideshare.net/*"],
  contentScript: {
    onClick: async function () {
      const slides = /(^|\.)slideshare\.net$/.test(location.hostname);
      const scribd = /(^|\.)scribd\.com$/.test(location.hostname);
      if(location.protocol !== "https:" || !(slides || scribd || /(^|\.)studocu\.(vn|com)$/.test(location.hostname))) return;
      const id = "ufs-doc-reader";
      if (document.getElementById(id)) return;
      if (document.querySelector("#clean-viewer-container")) return alert("Hãy bấm Back trong BamiDoc trước.");
      const slots = [...document.querySelectorAll(slides ? ".vertical-player > .slide-item" : scribd ? ".outer_page_container .outer_page" : "#document-wrapper #page-container > [data-page-index]")];
      if (!slots.length) return alert("Không tìm thấy trang tài liệu.");
      const origin = [window.scrollX, window.scrollY];
      const offsets = [];
      for(let el=slots[0].parentElement; el && el!==document.body; el=el.parentElement){
        if(el.scrollHeight>el.clientHeight) offsets.push([el,el.scrollTop,el.scrollLeft]);
      }
      const restore = () => {
        for(const [el,top,left] of offsets) el.scrollTo({top,left,behavior:"instant"});
        window.scrollTo({left:origin[0],top:origin[1],behavior:"instant"});
      };
      const original = document.activeElement;
      const root = document.createElement("section");
      root.id = id;
      root.setAttribute("role","dialog");
      root.setAttribute("aria-label","Đọc tài liệu");
      const make = (tag, parent, label = "") => {
        const el = document.createElement(tag);
        el.textContent = label;
        parent.append(el);
        return el;
      };
      const bar = make("div",root);
      const info = make("span",bar);
      info.setAttribute("role","status");
      const theme = make("button",bar,"Nền sáng");
      const print = make("button",bar,"In / Lưu PDF");
      const close = make("button",bar,"Quay lại");
      const stack = make("div",root);
      stack.className = slides || scribd ? "ufs-pages" : "p2hv";
      const css = make("style",root);
      css.textContent = `
        #ufs-doc-reader {position:fixed; inset:0; z-index:2147483647; overflow:auto; overscroll-behavior:contain; background:#101e21; color:#f8fafc}
        #ufs-doc-reader.light {background:#eff5f3;color:#142338}
        #ufs-doc-reader > div:first-child {display:flex; flex-wrap:wrap; gap:10px; align-items:center; position:sticky; top:0; z-index:100; background:inherit; padding:12px 4%; font:15px system-ui; box-shadow:0 1px 8px #0002}
        #ufs-doc-reader span[role=status] {margin-right:auto;font-weight:600}
        #ufs-doc-reader button {font:600 14px system-ui; background:#284b49; color:white; min-height:44px; padding:10px 16px; border:0; border-radius:8px; cursor:pointer}
        #ufs-doc-reader button:nth-of-type(2) {background:#086b56}
        #ufs-doc-reader > div:first-child::before {content:"DocTools";font:750 19px system-ui;letter-spacing:-.6px;border-right:1px solid #719d91;padding-right:18px;margin-right:8px}
        #ufs-doc-reader button:focus-visible {outline:3px solid #ffb779;outline-offset:3px}
        #ufs-doc-reader button:hover {filter:brightness(1.18)}
        #ufs-doc-reader button:disabled {opacity:.45;cursor:wait}
        #ufs-doc-reader [data-reader-page] {position:relative!important; margin:18px auto!important; background:white; color:black; overflow:hidden; transform:none!important;box-sizing:border-box}
        #ufs-doc-reader img.ufs-slide {display:block;width:100%;height:100%;object-fit:contain}
        @media print {
          html:has(#ufs-doc-reader),body:has(#ufs-doc-reader) {margin:0!important;padding:0!important;height:auto!important;overflow:visible!important}
          body:has(#ufs-doc-reader) > :not(#ufs-doc-reader),#ufs-doc-reader > div:first-child {display:none!important}
          #ufs-doc-reader,#ufs-doc-reader > div:last-of-type {position:static!important;overflow:visible!important;background:white!important;height:auto!important}
          #ufs-doc-reader [data-reader-page] {margin:0!important;break-inside:avoid;break-after:page;box-shadow:none!important}
          #ufs-doc-reader [data-reader-page]:last-child {break-after:auto}
        }`;
      if(scribd) css.textContent += `@media print {
        #ufs-doc-reader [data-reader-page] {contain:strict!important;clip-path:inset(0)}
        html:has(#ufs-doc-reader),body:has(#ufs-doc-reader) {min-height:0!important;display:block!important;overflow:clip!important}
      }`;
      print.disabled = true;
      document.body.append(root);
      const onKey = e => {if(e.key === "Escape") dispose()};
      const dispose = () => {
        document.removeEventListener("keydown",onKey);
        root.remove();
        restore();
        original?.focus?.({preventScroll:true});
      };
      close.onclick = dispose;
      document.addEventListener("keydown",onKey);
      theme.onclick = () => {theme.textContent = root.classList.toggle("light") ? "Nền tối" : "Nền sáng"};
      close.focus({preventScroll:true});
      const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
      // Let the browser paint and deliver intersection events before the next scroll.
      const nextFrame = () => document.hidden ? sleep(32) :
        new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      const missing = [];
      const copies = new Array(slots.length);
      const lazyImages = new Set();
      let width, height;
      let next = 0;
      let collected = 0;

      const slideSelector = "img[data-testid=vertical-slide-image],img[id^=slide-image]";

      function visibleScribdPage(slot) {
        const doc = slot.querySelector(".newpage");
        if (!doc?.offsetWidth || !doc.offsetHeight || doc.closest('[class*="blur"],[inert]') ||
            getComputedStyle(doc).filter.includes("blur") ||
            !doc.checkVisibility({opacityProperty:true,visibilityProperty:true})) return null;
        return doc;
      }

      function readPage(slot, allowPartial) {
        if (!slot.isConnected) throw Error("Tài liệu đã thay đổi.");
        if (slides) {
          const img = slot.querySelector(slideSelector);
          return img?.complete && img.naturalWidth && img.offsetWidth ? img : null;
        }
        if (scribd) {
          const doc = visibleScribdPage(slot);
          if (!doc) return null;
          const images = [...doc.querySelectorAll("img")];
          if (!images.length) return doc.innerText.trim() ? doc : null;
          const loaded = img => img.complete && img.naturalWidth;
          if (images.every(loaded) || (allowPartial && images.some(loaded))) return doc;
          return null;
        }
        const pc = slot.querySelector(".pf .page-content .pc");
        if (!pc?.offsetWidth || !pc.offsetHeight) return null;
        const images = [...pc.querySelectorAll("img")];
        if (!images.length && !pc.innerText.trim()) return null;
        if (!allowPartial && images.some(img => !img.currentSrc && !img.getAttribute("src"))) return null;
        return pc.closest(".pf");
      }

      // Snapshot rendered pages before scrolling can recycle their DOM nodes.
      function capture(index, allowPartial = false) {
        if (copies[index]) return true;
        const page = readPage(slots[index], allowPartial);
        if (!page) return false;
        const copy = slides ? document.createElement("div") : page.cloneNode(true);
        if (slides) {
          const image = make("img",copy);
          image.className = "ufs-slide";
          image.src = page.currentSrc || page.src;
          image.alt = "Slide " + (index + 1);
        } else {
          copy.querySelectorAll("script,iframe,object,embed,form,style,link,base,meta").forEach(el => el.remove());
          for (const el of [copy,...copy.querySelectorAll("*")]) {
            for (const attr of el.getAttributeNames()) {
              if (/^on|^id$|^href$|^xlink:href$/i.test(attr)) el.removeAttribute(attr);
            }
          }
          for (const img of copy.querySelectorAll("img")) img.loading = "eager";
        }
        copy.dataset.readerPage = String(index + 1);
        copies[index] = {
          copy,
          width: slides ? page.naturalWidth : page.offsetWidth,
          height: slides ? page.naturalHeight : page.offsetHeight
        };
        collected++;
        return true;
      }

      // A later page may finish first. The first printable page sets the paper size.
      function appendReady() {
        while (next < copies.length && copies[next] !== undefined) {
          const item = copies[next++];
          if (!item) continue;
          width ??= slides ? Math.min(item.width, 1024) : item.width;
          height ??= slides ? Math.round(width * item.height / item.width) : item.height;
          if (slides) {
            item.copy.style.width = width + "px";
            item.copy.style.height = height + "px";
          }
          stack.append(item.copy);
        }
        info.textContent = "Đã đọc " + collected + "/" + slots.length + " trang";
      }

      function startImages(slot) {
        const images = slides ? slot.querySelectorAll(slideSelector) :
          visibleScribdPage(slot)?.querySelectorAll("img[src]") ?? [];
        let started = false;
        for (const image of images) {
          if (image.loading !== "lazy" || image.complete) continue;
          lazyImages.add(image);
          image.loading = "eager";
          started = true;
        }
        return started;
      }

      function scrollToPage(index, block) {
        slots[index].scrollIntoView({behavior:"instant",block});
        if (scribd && block !== "center") {
          window.scrollBy({top:(block === "start" ? -1 : 1) * window.innerHeight * 0.2,behavior:"instant"});
        }
      }

      async function retry(index) {
        info.textContent = "Đang chờ trang " + (index + 1) + "/" + slots.length;
        // Tall Scribd pages can lazy-load the top and bottom images independently.
        const attempts = scribd ? [["start", 64], ["end", 64], ["center", 800], ["start", 800], ["end", 4000]]
          : [["center", slides ? 3200 : 1200]];
        for (const [block, timeout] of attempts) {
          if (!root.isConnected || capture(index)) return;
          scrollToPage(index, block);
          const deadline = Date.now() + timeout;
          while (Date.now() < deadline) {
            await nextFrame();
            if (!root.isConnected || capture(index)) return;
          }
        }
        if (!capture(index, true)) {
          copies[index] = null;
          missing.push(index + 1);
        }
      }

      try {
        const pending = [];
        let lastYield = Date.now();
        for (let index = 0; index < slots.length; index++) {
          if (!root.isConnected) return;
          if (!capture(index)) pending.push(index);
          if (Date.now() - lastYield >= 16) {
            appendReady();
            await sleep(0);
            lastYield = Date.now();
          }
        }
        if (!root.isConnected) return;
        appendReady();

        // Keep a rolling window. Capture short-lived nodes before the site unloads them.
        const active = new Set();
        const maxActive = 8;
        function collectActive() {
          for (const index of active) {
            if (capture(index)) active.delete(index);
          }
          if (copies[next] !== undefined) appendReady();
        }

        async function waitForImages(limit) {
          const deadline = Date.now() + 180;
          while (active.size >= limit && Date.now() < deadline) {
            await nextFrame();
            if (!root.isConnected) return;
            collectActive();
          }
        }

        for (const index of pending) {
          if (!root.isConnected) return;
          if (capture(index)) continue;
          if (active.size >= maxActive) {
            await waitForImages(maxActive);
            if (!root.isConnected) return;
            if (active.size >= maxActive) {
              const oldest = active.values().next().value;
              await retry(oldest);
              if (!root.isConnected) return;
              active.delete(oldest);
              collectActive();
            }
            if (capture(index)) continue;
          }
          active.add(index);
          if ((slides || scribd) && startImages(slots[index])) continue;
          scrollToPage(index, "center");
          await nextFrame();
          if (!root.isConnected) return;
          collectActive();
        }

        // Give the last requests a chance to finish together before scrolling back.
        if (active.size) await waitForImages(1);
        if (!root.isConnected) return;
        for (const index of active) {
          if (!capture(index)) await retry(index);
          if (!root.isConnected) return;
          appendReady();
        }
        appendReady();
        if(!stack.children.length) throw Error("Không có trang hiển thị để in.");
        css.textContent += "@media print { @page { size: " + width + "px " + height + "px; margin:0 } }";
        const incomplete = new Set();
        function status() {
          info.textContent = stack.children.length + "/" + slots.length + " trang" +
            (missing.length ? " · Thiếu trang " + missing.join(", ") : "") +
            (incomplete.size ? " · " + incomplete.size + " ảnh chưa sẵn sàng" : "");
          return missing.length || incomplete.size;
        }
        function checkImages() {
          incomplete.clear();
          for (const img of stack.querySelectorAll("img")) {
            if (!img.complete || !img.naturalWidth) incomplete.add(img);
          }
          return status();
        }
        function updateImage({target}) {
          if (target.tagName !== "IMG") return;
          if (target.complete && target.naturalWidth) incomplete.delete(target);
          else incomplete.add(target);
          status();
        }
        stack.addEventListener("load",updateImage,true);
        stack.addEventListener("error",updateImage,true);
        checkImages();
        print.disabled = false;
        print.onclick = async () => {
          await document.fonts.ready;
          if(root.isConnected && (!checkImages() || confirm(info.textContent + ". Vẫn mở bản in?"))) window.print();
        };
      } catch (error) {
        info.textContent = error.message;
      } finally {
        for (const image of lazyImages) {
          if (image.loading === "eager") image.loading = "lazy";
        }
        if(root.isConnected) restore();
      }
    }
  }
};

