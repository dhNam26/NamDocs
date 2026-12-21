import {guide} from "./guide.js";
import {pageAction} from "./scripts/actions.js";
import {pdfTools} from "./scripts/pdf.js";
import {extras} from "./scripts/extra.js";
import hide from "./scripts/removeImages.js";
import gray from "./scripts/removeColours.js";
import styles from "./scripts/removeStylesheet.js";
import size from "./scripts/getWindowSize.js";
import links from "./scripts/internalOrExternalLink.js";
import edit from "./scripts/toggleEditPage.js";
import light from "./scripts/youtube_toggleLight.js";
import sort from "./scripts/table_addSortTable.js";
import number from "./scripts/table_addNumberColumn.js";
import swap from "./scripts/table_swapRowAndColumn.js";

const modules={removeImages:hide,removeColours:gray,removeStylesheet:styles,
  getWindowSize:size,internalOrExternalLink:links,toggleEditPage:edit,youtube_toggleLight:light,
  table_addSortTable:sort,table_addNumberColumn:number,table_swapRowAndColumn:swap};
const groups={
  "Đọc & in":[
    ["focus","Đọc tập trung","Ẩn thanh và cột phụ","book"],
    ["textToSpeech","Đọc thành tiếng","Đọc đoạn chữ đã chọn","sound"],
    ["headings","Mục lục trang","Đi đến nhanh từng tiêu đề","list"],
    ["count","Đếm từ","Số ký tự và thời gian đọc","text"],
    ["find","Tìm trong trang","Tìm cụm từ trong văn bản","search"],
    ["outline","Đánh dấu văn bản","Bỏ chọn rồi chạy lại để xóa dấu","edit"],
    ["top","Về đầu trang","Cuộn lên đầu tài liệu","up"],
    ["scrollToVeryEnd","Đến cuối trang","Cuộn xuống cuối tài liệu","down"]
  ],
  "Hiển thị":[
    ["darkModePDF","Chế độ đọc tối","Đảo màu nền sáng","moon"],
    ["enlarge","Tăng cỡ chữ","Đặt cỡ chữ nội dung thành 20 px","text"],
    ["spacing","Giãn dòng","Tăng khoảng cách giữa các dòng","list"],
    ["medium_fixVietnameseFont","Phông chữ tiếng Việt","Đổi nội dung bài viết sang Arial","text"],
    ["removeImages","Ẩn hình ảnh","Chạy lại để hiện ảnh","image"],
    ["removeColours","Đọc đen trắng","Chạy lại để khôi phục màu","moon"],
    ["removeStylesheet","Bật hoặc tắt CSS","Xem cấu trúc trang không định dạng","code"],
    ["toggleEditPage","Sửa chữ tạm thời","Tải lại trang để bỏ thay đổi","edit"],
    ["underlines","Gạch chân liên kết","Làm nổi bật đường dẫn","link"],
    ["internalOrExternalLink","Phân loại liên kết","Đỏ cùng trang web, xanh khác trang web","link"]
  ],
  "Bảng":[
    ["table_addSortTable","Sắp xếp bảng","Thêm nút sắp xếp theo cột","table"],
    ["table_addNumberColumn","Đánh số hàng","Thêm cột số thứ tự","list"],
    ["table_swapRowAndColumn","Chuyển vị bảng","Hoán đổi hàng và cột","table"],
    ["csv","Lưu bảng thành CSV","Lưu bảng được chọn","down"]
  ],
  "Đa phương tiện":[
    ["listAllImagesInWeb","Danh sách ảnh","Xem liên kết ảnh","image"],
    ["pictureInPicture","Video nổi","Cửa sổ phát thu nhỏ","play"],
    ["youtube_toggleLight","Tập trung trên YouTube","Ẩn nội dung ngoài trình phát","play"],
    ["showTheVideos","Danh sách video","Liệt kê nguồn video HTTP trên trang","play"],
    ["showTheAudios","Danh sách âm thanh","Liệt kê nguồn âm thanh HTTP","sound"]
  ],
  "Tra cứu":[
    ["viewAllLinks","Danh sách liên kết","Liệt kê liên kết trên trang","link"],
    ["whatFont","Kiểm tra phông chữ","Phông và cỡ chữ của phần đã chọn","text"],
    ["viewWebMetaInfo","Thông tin trang","Tiêu đề, mô tả và thẻ meta","info"],
    ["detect_zeroWidthCharacters","Kiểm tra ký tự ẩn","Đếm các ký tự không có độ rộng","search"],
    ["getWindowSize","Kích thước cửa sổ","Chiều rộng và chiều cao theo pixel","table"],
    ["getFavicon","Biểu tượng website","Tìm đường dẫn favicon","image"],
    ["viewStylesUsed","Danh sách CSS","Xem địa chỉ tệp định dạng","code"],
    ["viewScriptsUsed","Danh sách JavaScript","Xem địa chỉ tệp mã nguồn","code"]
  ]
};
const otherTools=Object.entries(groups).flatMap(([group,rows])=>rows.map(([id,name,hint,icon])=>{
  const script=modules[id]?.contentScript;
  const func=script?.onClick||script?.onClick_||pageAction;
  return {id,name,hint,guide:guide[id],group,icon,func,args:script?[]:[id]};
}));
export const tools=[...pdfTools(pageAction),...otherTools,...extras];
export const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("đ","d").trim();
export const supports=host=>/(^|\.)(studocu\.(vn|com)|scribd\.com|slideshare\.net)$/.test(host);
export const match=(tool,q)=>{
  const text=normalize([tool.name,tool.hint,tool.id,tool.group,tool.aliases].join(" "));
  return normalize(q).split(/\s+/).every(word=>text.includes(word));
};
