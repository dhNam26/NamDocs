// Every dependency of this function must travel with it to the isolated world.
export function pageAction(id) {
  const selected = String(getSelection()).trim();
  const nodes = q => [...document.querySelectorAll(q)];
  const styles = {
    darkModePDF: "html{filter:invert(.94) hue-rotate(180deg)!important;background:#fff}img,video,canvas,svg{filter:invert(1) hue-rotate(180deg)!important}",
    medium_fixVietnameseFont: "article,article p,main p,article li,main li{font-family:Arial,sans-serif!important;line-height:1.75!important}",
    focus: "body>nav,body>footer,body>header,aside:not(:has(main,article)),[role=navigation]{display:none!important}article{max-width:74ch!important;margin-inline:auto!important}",
    spacing: "p,li,blockquote{line-height:1.9!important;word-spacing:.1em!important;letter-spacing:.02em!important}",
    printInk: "@media print{body>nav,body>header,body>footer,aside,[role=navigation]{display:none!important}p,h1,h2,h3,li{color:black!important}img,table{break-inside:avoid;max-width:100%!important}}",
    enlarge: "p,li,blockquote,td{font-size:20px!important;line-height:1.65!important}",
    underlines: "a[href]{text-decoration:underline!important;text-underline-offset:3px!important}"
  };
  if(Object.hasOwn(styles,id)){
    const key="doctools-"+id, old=document.getElementById(key);
    if(old){old.remove();return "Đã tắt."}
    const el=document.createElement("style");
    el.id=key;el.textContent=styles[id];document.head.append(el);
    return "Đã bật. Chạy lại để tắt.";
  }
  if(id==="webToPDF"){setTimeout(()=>window.print(),100);return}
  if(id==="scrollToVeryEnd" || id==="top"){window.scrollTo({top:id==="top"?0:document.documentElement.scrollHeight,behavior:"instant"});return}
  if(id==="textToSpeech"){
    if(speechSynthesis.speaking){speechSynthesis.cancel();return "Đã dừng đọc."}
    const text=selected || document.querySelector("article,main")?.innerText;
    if(!text) return "Hãy chọn đoạn văn bản cần nghe.";
    const voice=speechSynthesis.getVoices().find(v=>v.localService && v.lang.startsWith(document.documentElement.lang.slice(0,2)||"vi"))
      || speechSynthesis.getVoices().find(v=>v.localService);
    if(!voice) return "Chưa có giọng đọc cục bộ. Hãy thử lại.";
    const speech=new SpeechSynthesisUtterance(text.slice(0,4000));
    speech.voice=voice;speechSynthesis.speak(speech);return;
  }
  if(id==="pictureInPicture"){
    if(document.pictureInPictureElement) return document.exitPictureInPicture().then(()=>null);
    const video=nodes("video").find(e=>e.readyState>=2 && !e.disablePictureInPicture);
    if(!video) return "Không có video sẵn sàng.";
    return video.requestPictureInPicture().then(()=>null);
  }
  if(id==="whatFont"){
    const el=getSelection().anchorNode?.parentElement || document.querySelector("article p,main p,p") || document.body;
    const css=getComputedStyle(el);
    return css.fontFamily+" · "+css.fontSize+" · "+css.fontWeight;
  }
  if(id==="count"){
    const text=selected||document.querySelector("article,main")?.innerText||document.body.innerText;
    const n=text.match(/\S+/gu)?.length||0;
    return n.toLocaleString("vi")+" từ · "+text.length.toLocaleString("vi")+" ký tự · "+Math.ceil(n/220)+" phút đọc";
  }
  if(id==="detect_zeroWidthCharacters"){
    return "Ký tự vô hình tìm thấy: "+((selected||document.body.innerText).match(/[\u200b-\u200d\ufeff]/g)||[]).length;
  }
  if(id==="find"){
    const q=prompt("Tìm cụm từ trên trang",selected.slice(0,128));
    if(q && !window.find(q,false,false,true)) return "Không tìm thấy cụm từ.";
    return;
  }
  if(id==="outline"){
    const marks=nodes("mark[data-doctools]");
    if(!selected && marks.length){marks.forEach(m=>m.replaceWith(m.textContent));return "Đã xóa đánh dấu."}
    if(!selected || !getSelection().rangeCount)return "Hãy chọn phần văn bản cần đánh dấu.";
    const range=getSelection().getRangeAt(0);
    if(range.startContainer!==range.endContainer) return "Hãy chọn trong cùng một đoạn văn.";
    const mark=document.createElement("mark");mark.dataset.doctools="true";
    range.surroundContents(mark);getSelection().removeAllRanges();return;
  }
  if(id==="csv"){
    const table=getSelection().anchorNode?.parentElement?.closest("table") || document.querySelector("table");
    if(!table)return "Không có bảng trên trang.";
    const csv=[...table.rows].map(row=>[...row.cells].map(c=>{
      const v=c.innerText.replace(/"/g,'""');
      return '"'+(/^\s*[=+@-]/.test(v)?"'":"")+v+'"';
    }).join(",")).join("\r\n");
    const a=document.createElement("a");a.download="bang.csv";
    a.href=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);return;
  }
  const lists={
    headings:["Mục lục","h1,h2,h3,h4"],
    viewAllLinks:["Liên kết","a[href]"],
    listAllImagesInWeb:["Hình ảnh","img"],
    showTheVideos:["Video","video"],
    showTheAudios:["Âm thanh","audio"],
    viewWebMetaInfo:["Thông tin trang","title,meta[name][content],meta[property][content]"],
    viewStylesUsed:["Biểu định kiểu","link[rel=stylesheet]"],
    viewScriptsUsed:["Tệp JavaScript","script[src]"],
    getFavicon:["Biểu tượng trang","link[rel~=icon]"]
  };
  if(!Object.hasOwn(lists,id))return "Công cụ không khả dụng.";
  const [title,query]=lists[id],items=nodes(query);
  if(!items.length)return "Không có dữ liệu phù hợp trên trang.";
  const dialog=document.createElement("dialog");
  const shadow=document.createElement("div");
  dialog.append(shadow);
  const box=shadow.attachShadow({mode:"closed"});
  const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;box.append(el);return el};
  make("style","*{font:15px/1.5 system-ui;color:#143631}button,a,p{display:block;text-align:left;padding:10px;width:100%;border:0;border-bottom:1px solid #dce8e2;background:white;overflow-wrap:anywhere;box-sizing:border-box}button,a{cursor:pointer;color:#006554}button:hover,a:hover{background:#e2f9f1}h2{font-size:20px;font-weight:700}button:first-of-type{float:right;width:auto}");
  dialog.style.cssText="border:0;border-radius:20px;padding:24px;background:white;width:min(520px,85vw);max-height:75vh;overflow:auto";
  make("button","Đóng ×").onclick=()=>dialog.close();
  make("h2",title+" · "+items.length);
  for(const e of items.slice(0,500)){
    if(id==="headings"){
      const btn=make("button",e.innerText||"Không có tiêu đề");
      btn.onclick=()=>{dialog.close();e.scrollIntoView({block:"center"})};
    }else if(e.tagName==="META")make("p",(e.name||e.getAttribute("property"))+" · "+e.content);
    else if(e.tagName==="TITLE")make("p",e.textContent);
    else {
      const url=e.href||e.currentSrc||e.src;
      if(!/^https?:\/\//i.test(url))continue;
      const a=make("a",(e.innerText||e.alt||"").slice(0,70)+" "+url);
      a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    }
  }
  if(items.length>500)make("p","Hiển thị tối đa 500 mục.");
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
}

