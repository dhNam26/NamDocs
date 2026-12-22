// Runs in the active tab. Keep temporary Microsoft resource URLs in this context.
export async function downloadSharePoint(){
  const current=new URL(location.href);
  const help="Hãy mở riêng một tệp trên SharePoint hoặc OneDrive cơ quan, trường học.";
  if(current.protocol!=="https:" || !/\.sharepoint\.com$/.test(current.hostname))return help;
  const file=current.searchParams.get("id")?.split("/").pop();
  if(/\.pdf$/i.test(file)){
    const reload="Hãy tải lại trang, chờ PDF hiển thị rồi thử lại.";
    const nav=performance.getEntriesByType("navigation")[0];
    if(!nav || new URL(nav.name).searchParams.get("id")!==current.searchParams.get("id"))return reload;
    const sources=new Map();
    for(const entry of performance.getEntriesByType("resource")){
      if(!entry.name.includes("/transform/passthrough"))continue;
      const url=new URL(entry.name);
      if(url.protocol!=="https:" || !/\.svc\.ms$/.test(url.hostname) ||
         url.pathname!=="/transform/passthrough" || url.searchParams.get("inputFormat")!=="pdf")continue;
      const doc=url.searchParams.get("docid");
      if(!URL.canParse(doc) || new URL(doc).origin!==current.origin)continue;
      sources.set(doc,url);
    }
    if(sources.size>1)return reload;
    if(sources.size===1){
      try{
        const response=await fetch(sources.values().next().value,{redirect:"error",credentials:"omit"});
        if(response.status!==200)return reload;
        const blob=await response.blob();
        if(await blob.slice(0,5).text()!=="%PDF-" || !(await blob.slice(-1024).text()).includes("%%EOF"))
          return "Dữ liệu PDF chưa đầy đủ. Hãy tải lại trang và thử lại.";
        if(location.href!==current.href)return reload;
        const link=document.createElement("a");
        link.download=file;
        link.href=URL.createObjectURL(blob.slice(0,blob.size,"application/pdf"));
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
        link.click();
        return "Đã gửi PDF tới trình duyệt. Kiểm tra mục Tệp đã tải xuống.";
      }catch{return reload}
    }
  }

  // Ask SharePoint for the original file when there is no PDF preview stream.
  const viewer=current.pathname.match(/^(.*)\/_layouts\/15\/(?:onedrive|doc|stream)\.aspx$/i);
  const library=current.pathname.match(/^(.*?)\/[^/]+\/Forms\/AllItems\.aspx$/i);
  if(!viewer && !library)return help;
  const out=new URL((viewer||library)[1]+"/_layouts/15/download.aspx",current.origin);
  if(out.origin!==current.origin)return help;
  const guid=current.searchParams.get("sourcedoc")?.replace(/^\{|\}$/g,"");
  if(/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(guid||"")){
    out.searchParams.set("UniqueId",guid);
  }else{
    const path=current.searchParams.get("id")||current.searchParams.get("SourceUrl");
    if(!path || !/^\/(?!\/)/.test(path) || !/\/[^/]+\.[^/.]+$/.test(path))return help;
    out.searchParams.set("SourceUrl",path);
  }
  window.open(out.href,"_blank","noopener,noreferrer");
  return "Đã yêu cầu SharePoint tải tệp. Nếu bị từ chối, hãy kiểm tra quyền tải.";
}
