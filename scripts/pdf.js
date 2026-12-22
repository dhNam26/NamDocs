import reader from "./bamidoc_print.js";

import {downloadSharePoint} from "./sharepoint.js";

export function exportUrl(id, raw) {
  const current=new URL(raw);
  const type={googleDocs:"document",googleSheets:"spreadsheets",googleSlides:"presentation"}[id];
  if(!type || current.origin!=="https://docs.google.com") return null;
  const match=current.pathname.match(/^\/(document|spreadsheets|presentation)(\/u\/\d+)?\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/);
  if(!match || match[1]!==type || match[3]==="e")return null;
  const base=current.origin+"/"+type+(match[2]||"")+"/d/"+match[3];
  const out=new URL(base+(type==="presentation"?"/export/pdf":"/export?format=pdf"));
  if(type==="spreadsheets"){
    const gid=new URLSearchParams(current.hash.slice(1)).get("gid") || current.searchParams.get("gid");
    if(gid && /^\d+$/.test(gid))out.searchParams.set("gid",gid);
    out.searchParams.set("fitw","true");
  }
  for(const key of ["resourcekey","authuser"]){
    const value=current.searchParams.get(key);
    if(value)out.searchParams.set(key,value);
  }
  return out.href;
}

export function drivePdf(){
  if(location.hostname!=="drive.google.com" || !/\.pdf(?:\s*[-–—|]\s*Google Drive)?\s*$/i.test(document.title))
    return "Hãy mở riêng tệp có đuôi .pdf trong trình xem Google Drive.";
  const download=[...document.querySelectorAll('button,[role="button"]')].find(el=>{
    const labels=["aria-label","data-tooltip","title"].map(k=>el.getAttribute(k)||"");
    return labels.some(s=>/^(download|tải xuống|tải về)(\s*\(.*\))?$/i.test(s.trim())) &&
      el.getClientRects().length && !el.disabled && el.getAttribute("aria-disabled")!=="true" &&
      el.checkVisibility({visibilityProperty:true,opacityProperty:true});
  });
  if(!download)return "Không thấy nút Tải xuống khả dụng. Hãy kiểm tra quyền tải và thanh công cụ của Drive.";
  download.click();
  return "Đã chọn Tải xuống trên Drive. Kiểm tra thông báo của Google hoặc danh sách tải xuống.";
}

const rows=[
  ["sharePoint","Tải tệp SharePoint","Lưu tệp SharePoint hoặc OneDrive","down",/\.sharepoint\.com$/,
    "Mở riêng tệp trên SharePoint hoặc OneDrive cơ quan, trường học (*.sharepoint.com). Chờ PDF hiện ra rồi chọn Tải tệp SharePoint để lưu bản PDF đang xem. Nếu đã đổi tệp, hãy tải lại trang trước. Với các tệp khác, tiện ích yêu cầu SharePoint tải bản gốc trong tab mới. Nếu bị từ chối, hãy xin chủ sở hữu cấp quyền tải."],
  ["studocu","PDF Studocu","In các trang đã hiển thị","book",/(^|\.)studocu\.(com|vn)$/,
    "Mở tài liệu trên Studocu.com hoặc Studocu.vn. Chọn PDF Studocu và giữ tab ở phía trước để trang web tải nội dung khi cuộn. Đối chiếu số trang và cảnh báo ảnh. Chọn In / Lưu PDF, sau đó chọn Lưu dưới dạng PDF. Trang chưa hiển thị sẽ không được tự mở khóa."],
  ["scribd","PDF Scribd","Ghép các lớp chữ và ảnh","book",/(^|\.)scribd\.com$/,
    "Mở tài liệu Scribd và giữ tab ở phía trước. Tiện ích lấy ngay các trang đã hiện và tải song song các trang còn lại. Kiểm tra số trang và chờ ảnh tải đủ trước khi chọn In / Lưu PDF."],
  ["slideshare","PDF SlideShare","Mỗi slide một trang PDF","play",/(^|\.)slideshare\.net$/,
    "Mở bài trình chiếu trên SlideShare ở chế độ cuộn dọc. Chờ ảnh lớn của từng slide tải xong rồi chọn In / Lưu PDF. Bản in lấy tỷ lệ của slide đầu tiên. Chữ nằm trong ảnh có thể không tìm kiếm được."],
  ["googleDocs","PDF Google Docs","Xuất văn bản thành PDF","text",/^docs\.google\.com$/,
    "Mở tài liệu ở docs.google.com/document. Chọn PDF Google Docs để yêu cầu Google xuất bản PDF trong tab mới bằng tài khoản hiện tại. Nếu Google không cho tải, kiểm tra Tệp → Tải xuống → Tài liệu PDF hoặc liên hệ chủ sở hữu."],
  ["drivePdf","PDF Google Drive","Tải tệp PDF gốc","down",/^drive\.google\.com$/,
    "Mở riêng tệp có tên kết thúc bằng .pdf trên drive.google.com, chờ thanh công cụ hiện ra rồi chọn PDF Google Drive. Tiện ích bấm nút Tải xuống sẵn có của Drive khi nút này khả dụng bằng tiếng Việt hoặc tiếng Anh. Kiểm tra mục Tệp đã tải xuống. Không chuyển đổi tệp khác sang PDF."],
  ["googleSheets","PDF Google Sheets","Xuất trang tính đang chọn","table",/^docs\.google\.com$/,
    "Chọn một trang tính trong Google Sheets. Khi đường dẫn có gid, chỉ trang tính đó được xuất, vừa chiều ngang trang giấy. Nếu không có gid, Google có thể xuất cả sổ. Dùng Tệp → In nếu cần chọn vùng dữ liệu, khổ giấy hoặc lề."],
  ["googleSlides","PDF Google Slides","Xuất cả bộ trình chiếu","play",/^docs\.google\.com$/,
    "Mở bộ trình chiếu trên docs.google.com/presentation. Chọn PDF Google Slides để Google xuất tệp PDF cho cả bộ slide. Video, âm thanh và hiệu ứng chuyển động không phát trong PDF."],
  ["webToPDF","In trang web","Lưu trang này thành PDF","print",null,
    "Mở một trang web thông thường rồi chọn In trang web. Trong hộp thoại in, chọn Lưu dưới dạng PDF, kiểm tra số trang, khổ giấy, lề và hình nền trước khi lưu. Không áp dụng cho trang nội bộ của Chrome."],
  ["printInk","In tối giản","Ẩn phần phụ khi in","print",null,
    "Bật In tối giản trước khi dùng In trang web. Tiện ích ẩn một số thanh điều hướng, đầu và cuối trang khi in. Kiểm tra xem trước vì mỗi website có bố cục khác nhau. Chạy lại để khôi phục."]
];
export function pdfTools(pageAction){
  return rows.map(([id,name,hint,icon,host,detail])=>{
    const isReader=["studocu","scribd","slideshare"].includes(id);
    const isExport=id.startsWith("google");
    const func=id==="sharePoint"?downloadSharePoint:isReader?reader.contentScript.onClick:id==="drivePdf"?drivePdf:isExport?exportUrl:pageAction;
    const aliases={sharePoint:"tải file share point onedrive microsoft 365 download",studocu:"trình đọc PDF studocu",scribd:"trình đọc PDF scribd",slideshare:"trình đọc PDF slideshare",drivePdf:"gg pdf gg drive google pdf ggdrive_downloadPdf",googleDocs:"gg docs ggdrive_downloadDoc",googleSlides:"gg slides",googleSheets:"gg sheets"};
    return {id,name,hint,icon,detail,host,isReader,isExport,aliases:aliases[id]||"",group:"Tải và in PDF",func,args:func===pageAction?[id]:[]};
  });
}
