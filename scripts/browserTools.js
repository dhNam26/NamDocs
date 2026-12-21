export function saveFile(name, content, type) {
  const download = document.createElement("a");
  download.download = name;
  download.href = URL.createObjectURL(new Blob([content], {type}));
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 30000);
}

export async function bookmarks({api}) {
  if (!await api.permissions.request({permissions:["bookmarks"]})) return "Cần quyền đọc dấu trang để xuất tệp.";
  const tree = await api.bookmarks.getTree();
  saveFile("bookmarks.json", JSON.stringify(tree,null,2), "application/json");
  return "Đã xuất cây thư mục và dấu trang.";
}

export function generatePassword({modal,el}) {
  const box = el("input");
  box.readOnly = true;
  const generate = () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    box.value = Array.from(bytes, n => alphabet[n % alphabet.length]).join("");
    box.select();
  };
  const again = el("button","Tạo mật khẩu khác");
  again.onclick = generate;
  modal("Mật khẩu ngẫu nhiên", box, again);
  generate();
}

export async function qrCode({tab,modal,el}) {
  const {default:QRCode} = await import("./qrcode.js");
  const input = el("input");
  input.value = /^https?:/.test(tab.url) ? tab.url : "";
  input.placeholder = "Nhập liên kết hoặc văn bản";
  const output = el("div","","qr");
  const save = el("button","Lưu PNG");
  save.onclick = () => {
    const link = el("a");
    link.download = "QR.png";
    link.href = output.querySelector("canvas").toDataURL();
    link.click();
  };
  input.oninput = () => {
    output.replaceChildren();
    save.disabled = true;
    if (!input.value.trim()) return;
    try {
      new QRCode(output, {text:input.value, width:232, height:232, correctLevel:QRCode.CorrectLevel.M});
      save.disabled = !output.querySelector("canvas");
    } catch {
      output.textContent = "Hãy rút ngắn nội dung.";
    }
  };
  modal("Tạo mã QR",input,output,save);
  input.oninput();
  input.select();
}

export function cleanLink({tab,api,el,modal}) {
  const url = new URL(tab.url);
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_.+|fbclid|gclid|msclkid|mc_cid|mc_eid|igshid|igsh|yclid|twclid|ttclid|_ga|_gl)$/i.test(key)) {
      url.searchParams.delete(key);
    }
  }
  if (url.href === tab.url) return "Không tìm thấy tham số theo dõi quen thuộc.";
  const input = el("textarea");
  input.readOnly = true;
  input.value = url.href;
  const open = el("button","Mở liên kết đã làm sạch");
  open.onclick = () => api.tabs.create({url:url.href});
  modal("Liên kết đã làm sạch",input,open);
  input.select();
}

export function googleShortcuts({el,modal,api}) {
  const sites = {doc:"Tài liệu",sheet:"Trang tính",slide:"Trang trình bày",form:"Biểu mẫu",site:"Trang web",keep:"Ghi chú",calendar:"Sự kiện"};
  modal("Tạo mới trong Google",...Object.entries(sites).map(([domain,name]) => {
    const button = el("button",name);
    button.onclick = () => api.tabs.create({url:"https://"+domain+".new/"});
    return button;
  }));
}

export function statistics({prefs,modal,el,tools}) {
  const rows = tools.filter(t => prefs.uses?.[t.id]).sort((a,b)=>prefs.uses[b.id]-prefs.uses[a.id]);
  modal("Lượt chọn trên thiết bị này",...rows.map(t => el("p",t.name+" · "+prefs.uses[t.id])));
}

export async function screenshot({api,tab,notify}, full) {
  async function capture() {
    const [current] = await api.tabs.query({active:true,windowId:tab.windowId});
    if (current?.id !== tab.id) throw Error("Tab đã thay đổi.");
    return api.tabs.captureVisibleTab(tab.windowId,{format:"png"});
  }
  const link = document.createElement("a");
  link.download = "anh-trang-web.png";
  if (!full) {
    link.href = await capture();
    link.click();
    return "Đã lưu ảnh vùng đang xem.";
  }
  const run = async (func,...args) => {
    const [response] = await api.scripting.executeScript({target:{tabId:tab.id},func,args});
    return response.result;
  };
  const view = await run(() => ({
    x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,height:document.scrollingElement.scrollHeight
  }));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const scroll = (x,y) => {
    window.scrollTo({left:x,top:y,behavior:"instant"});
    return scrollY;
  };
  try {
    let scale;
    for (let y=0; y<view.height; y+=view.h) {
      notify("Đang chụp toàn trang · "+Math.floor(y/view.height*100)+"%");
      const top = await run(scroll,0,y);
      await new Promise(resolve => setTimeout(resolve,y ? 560 : 140));
      const image = new Image();
      image.src = await capture();
      await image.decode();
      if (y===0) {
        scale = image.height/view.h;
        canvas.width = image.width;
        canvas.height = Math.round(scale*view.height);
        if (canvas.height>32767 || canvas.width*canvas.height>100000000) return "Trang quá dài để ghép thành một ảnh. Hãy dùng In trang web.";
      }
      const offset = Math.round((y-top)*scale);
      if (offset<0 || offset>=image.height) return "Trang đã đổi vị trí khi chụp. Hãy thử lại.";
      context.drawImage(image,0,offset,image.width,image.height-offset,0,Math.round(y*scale),image.width,image.height-offset);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    if (!blob) return "Không tạo được ảnh PNG.";
    saveFile(link.download,blob,"image/png");
    return "Đã lưu ảnh toàn trang.";
  } finally {
    await run(scroll,view.x,view.y);
  }
}
