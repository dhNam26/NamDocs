import {tools,match,supports} from "./catalog.js";
const $=s=>document.querySelector(s);
const paths={
  book:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  arrow:"M3 12h17m-7-7 7 7-7 7",
  star:"M12 2.8l2.9 6 6.6 1-4.8 4.6 1.2 6.6-5.9-3.2L6.1 21l1.2-6.6-4.8-4.6 6.6-1Z",
  recent:"M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l4 2",
  filter:"M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  moon:"M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z",
  sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  info:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5",
  close:"M6 6l12 12M6 18 18 6",
  print:"M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6ZM17 11.5h1",
  sound:"M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q5 7 0 14",
  list:"M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
  text:"M3 8V5h18v3m-9-3v14m-4 0h8",
  table:"M3 4h18v16H3ZM3 9h18M3 15h18M9 9v11",
  image:"M3 4h18v16H3ZM3 16l5-5 6 6 4-4 3 3M16 8h.2",
  link:"M9 15l6-6M13 6l2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-5 0m-1 4-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 5 0",
  code:"M7 6l-5 6 5 6m10-12 5 6-5 6M14 4l-4 16",
  edit:"M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4",
  play:"M6 4v16l14-8Z",down:"M12 3v17m-7-7 7 7 7-7",up:"M12 21V4m-7 7 7-7 7 7"
};
function icon(key){
  const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
  for(const [k,v] of Object.entries({viewBox:"0 0 24 24",stroke:"currentColor","stroke-linecap":"round","stroke-linejoin":"round","stroke-width":"1.8",fill:"none","aria-hidden":"true"}))svg.setAttribute(k,v);
  path.setAttribute("d",paths[key]);svg.append(path);return svg;
}
function el(tag,text,cls){
  const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;
}
const api=globalThis.chrome?.scripting && location.protocol==="chrome-extension:" ? chrome:null;
const prefs=api?await api.storage.local.get(["fav","recent","dark","uses"]):JSON.parse(localStorage.getItem("preview")||"{}");
const save=()=>api?api.storage.local.set(prefs):localStorage.setItem("preview",JSON.stringify(prefs));
prefs.fav??=[];prefs.recent??=[];
let view="all",group="",timer;
const out=$("#results"),input=$("#q"),panel=$("#panel"),details=$("#details");
input.placeholder="Tìm trong "+tools.length+" công cụ…";
function notify(text){
  clearTimeout(timer);$("#notice").textContent=text;$("#notice").hidden=!text;
  timer=setTimeout(()=>$("#notice").hidden=true,5000);
}
function modal(title,...children){
  $("dialog h2").textContent=title;details.replaceChildren(...children);panel.showModal();
}
function theme(){
  document.documentElement.classList.toggle("dark",!!prefs.dark);
  $("#theme").replaceChildren(icon(prefs.dark?"sun":"moon"));
  $("#theme").setAttribute("aria-pressed",String(!!prefs.dark));
}
theme();
$("#theme").onclick=()=>{prefs.dark=!prefs.dark;theme();save()};
$("#close").onclick=()=>panel.close();
function explain(tool){
  const parts=[el("p",tool.detail||tool.guide||tool.hint)];
  if(tool.isExport||tool.id==="drivePdf")parts.push(el("p","Chỉ tải được khi tài khoản Google có quyền."));
  modal(tool.name,...parts);
}
$("#help").onclick=()=>modal("Hướng dẫn DocTools",el("p","Chọn tên công cụ để xem từng bước. Gõ từ khóa vào ô tìm kiếm trước khi mở Hướng dẫn để thu gọn danh sách."),...tools.filter(t=>match(t,input.value)).map(t=>{
  const box=el("details");box.append(el("summary",t.name),el("p",t.detail||t.guide));return box;
}),...[
  "Chọn công cụ để chạy trên tab đang mở. Dùng / để tìm kiếm và bấm ngôi sao để ưu tiên công cụ trong Truy cập nhanh vào lần mở sau.",
  "Trình đọc hỗ trợ Studocu, Scribd và SlideShare. Đợi các trang hiển thị, rồi chọn In / Lưu PDF. Với trang khác, dùng In trang web.",
  "Danh sách yêu thích, giao diện, số lượt chọn và 12 công cụ gần nhất được lưu trên máy. Một số công cụ mở dịch vụ ngoài theo lựa chọn của bạn.",
  "Phát triển từ Useful Scripts của Hoang Tran · MIT."
].map(t=>el("p",t)),clearButton());
function clearButton(){
  const btn=el("button","Xóa danh sách gần đây và thống kê");btn.onclick=()=>{prefs.recent=[];prefs.uses={};save();render();panel.close()};return btn;
}
for(const [selector,key] of Object.entries({"#help":"info","#close":"close","#glass":"search","#filter":"filter","[data-view=fav]":"star","[data-view=recent]":"recent"}))$(selector).prepend(icon(key));
$("#filter").onclick=()=>modal("Lọc theo nhóm",...["",...new Set(tools.map(t=>t.group))].map(g=>{
  const b=el("button",g||"Tất cả nhóm");b.setAttribute("aria-pressed",String(g===group));
  b.onclick=()=>{group=g;panel.close();render()};return b;
}));
let pending=false;
async function run(t,button){
  if(pending)return;
  if(!api)return explain(t);
  pending=true;button.disabled=true;
  try{
    const [tab]=await api.tabs.query({active:true,currentWindow:true});
    if(!t.standalone && !/^https?:\/\//.test(tab?.url||""))return notify("Hãy mở một trang web HTTP hoặc HTTPS.");
    const host=tab?.url ? new URL(tab.url).hostname : "";
    if(t.host && (!t.host.test(host)||!tab.url.startsWith("https://")))return explain(t);
    const exportLink=t.isExport?t.func(t.id,tab.url):null;
    if(t.isExport && !exportLink)return explain(t);
    if(t.id==="youtube_toggleLight"&&!/(^|\.)youtube\.com$/.test(host))return notify("Mở một video trên YouTube trước.");
    if(t.id.startsWith("table_")){
      const [check]=await api.scripting.executeScript({target:{tabId:tab.id},func:()=>!!document.querySelector("table")});
      if(!check.result)return notify("Không tìm thấy bảng trên trang.");
    }
    prefs.recent=[t.id,...prefs.recent.filter(x=>x!==t.id)].slice(0,12);
    prefs.uses??={};
    prefs.uses[t.id]=(prefs.uses[t.id]||0)+1;
    await save();
    if(t.launch){
      const result=await t.launch({api,tab,prefs,modal,el,notify,tools});
      if(typeof result==="string")notify(result);
      return;
    }
    if(exportLink){await api.tabs.create({url:exportLink});window.close();return}
    if(t.isReader)notify("Đang chuẩn bị trình đọc trên tab hiện tại…");
    const [response]=await api.scripting.executeScript({target:{tabId:tab.id},world:"ISOLATED",func:t.func,args:t.args});
    if(response?.result?.text || response?.result?.links){
      const parts=[];
      if(response.result.text){
        const data=el("textarea");
        data.readOnly=true;
        data.value=response.result.text;
        parts.push(data);
      }
      for(const [label,url] of response.result.links||[]){
        if(!/^https?:\/\//i.test(url))continue;
        const link=el("a",label);
        link.href=url;link.target="_blank";link.rel="noopener noreferrer";parts.push(link);
      }
      modal(t.name,...parts);
    }
    else if(typeof response?.result==="string")notify(response.result);
    else window.close();
  }catch{notify("Không chạy được trên trang này. Hãy thử tab web thông thường đã tải xong.")}
  finally{button.disabled=false;pending=false}
}
const shortcuts=["focus","darkModePDF","textToSpeech","table_addSortTable","csv","table_addNumberColumn","listAllImagesInWeb","pictureInPicture","viewAllLinks"];
function render(reset=true){
  const q=input.value.trim();
  const list=view==="recent"?prefs.recent.map(id=>tools.find(t=>t.id===id)).filter(Boolean):tools;
  const shown=list.filter(t=>(view!=="fav"||prefs.fav.includes(t.id))&&(!group||group===t.group)&&match(t,q));
  const hero=!q && !group && view==="all";
  document.body.classList.toggle("searching",!hero);
  document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));
  $("#filter").setAttribute("aria-pressed",String(!!group));
  const frag=document.createDocumentFragment();
  const quick=hero?[...new Set([...prefs.fav,...shortcuts])]
    .map(id=>shown.find(t=>t.id===id)).filter(t=>t && !t.detail).slice(0,9):[];
  const ordered=hero?[...shown.filter(t=>t.detail),...quick,...shown.filter(t=>!t.detail && !quick.includes(t))]:shown;
  const section=t=>quick.includes(t)?"Truy cập nhanh":view==="recent"?"Vừa sử dụng":t.group;
  let last="";
  for(const t of ordered){
    const label=section(t);
    if(label!==last){
      last=label;const h=el("h2",label,"group");
      h.append(el("span",String(ordered.filter(x=>section(x)===label).length)));frag.append(h);
    }
    const row=el("div","","row"),btn=el("button","","run"),star=el("button","","star"),badge=el("span","","symbol");
    badge.dataset.tone=tools.indexOf(t)%4;
    if(t.detail)row.className="row pdf";badge.append(icon(t.icon));
    const title=el("span");title.append(el("b",t.name),el("small",t.hint));btn.append(badge,title);
    btn.title=t.detail||t.guide||t.hint;btn.setAttribute("aria-description",t.hint);
    btn.onclick=()=>run(t,btn);
    star.append(icon("star"));star.setAttribute("aria-label","Yêu thích "+t.name);
    star.setAttribute("aria-pressed",String(prefs.fav.includes(t.id)));
    star.onclick=()=>{
      const saved=prefs.fav.includes(t.id);
      prefs.fav=saved?prefs.fav.filter(x=>x!==t.id):[...prefs.fav,t.id];save();
      if(view==="fav"){render(false);out.querySelector(".star")?.focus()}
      else star.setAttribute("aria-pressed",String(!saved));
    };
    row.append(btn,star);frag.append(row);
  }
  if(!shown.length)frag.append(el("p",q||group?"Không tìm thấy công cụ. Thử đổi từ khóa hoặc bộ lọc.":view==="fav"?"Bấm ngôi sao bên cạnh công cụ để lưu vào đây.":"Các công cụ vừa sử dụng sẽ xuất hiện ở đây.","empty"));
  out.replaceChildren(frag);if(reset)out.scrollTop=0;
}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{view=b.dataset.view;group="";input.value="";render()});
input.oninput=()=>render();
document.onkeydown=e=>{
  if(panel.open)return;
  if(e.key==="/"&&document.activeElement!==input){e.preventDefault();input.focus()}
  if(e.key==="Enter"&&document.activeElement===input)out.querySelector(".run")?.click();
};
render();
