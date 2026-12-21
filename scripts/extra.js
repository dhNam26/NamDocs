import {pageUtility} from "./extraActions.js";
import {mediaTool,socialTool} from "./siteTools.js";
import {bookmarks,generatePassword,qrCode,cleanLink,googleShortcuts,statistics,screenshot} from "./browserTools.js";

export const extras = [];
const group = "Công cụ khác";
function browser(id,name,hint,icon,launch,standalone=false,guide="Chọn "+name+" trên thanh công cụ. "+hint+".") {
  extras.push({group,id,name,hint,icon,launch,standalone,guide});
}
function page(func,icon,rows,domain) {
  for (const [id,name,hint,site=domain] of rows) {
    const host = site ? new RegExp("(^|\\.)"+site.replaceAll(".","\\.")+"$","i") : null;
    const guide = (site ? "Mở "+site+" trên tab hiện tại. " : "Chọn công cụ trên trang đang mở. ")+hint+".";
    extras.push({id,name,hint,group,icon,host,guide,func,args:[id]});
  }
}

browser("screenshotVisiblePage","Chụp vùng đang xem","Lưu ảnh PNG của tab","image",ctx=>screenshot(ctx,false));
browser("screenshotFullPage","Chụp toàn trang","Giữ popup mở khi cuộn và ghép ảnh PNG","image",ctx=>screenshot(ctx,true));
browser("bookmark_exporter","Xuất dấu trang","Lưu cây thư mục ra JSON","down",bookmarks,true);
browser("textToQrCode","Tạo mã QR","Từ văn bản hoặc URL, lưu ảnh PNG","image",qrCode,true);
browser("remove_tracking_in_url","Xóa tham số theo dõi","Xem và sao chép URL đã làm sạch","link",cleanLink);
browser("passwordGenerator","Tạo mật khẩu","24 ký tự ngẫu nhiên trên máy","edit",generatePassword,true);
browser("googleShortcuts","Tạo nhanh với Google","Tài liệu, bảng tính, lịch và biểu mẫu","edit",googleShortcuts,true);
browser("ufs_statistic","Thống kê sử dụng","Lượt chọn từng công cụ trên máy","list",statistics,true);
browser("prevent_closeBrowser_lastTab","Giữ cửa sổ mở","Tạo một tab ghim dự phòng. Đóng tab ghim để bỏ","table",async ({api})=>{
  await api.tabs.create({url:"about:blank",pinned:true,active:false,index:0});
  return "Đã ghim tab trống ở đầu cửa sổ.";
},true);

page(pageUtility,"code",[
  ["cssSelectorViewer","Kiểm tra CSS","Di chuột xem bộ chọn, màu và phông. Esc để tắt"],
  ["visualEvent","Sự kiện HTML","Liệt kê thuộc tính sự kiện khai báo trực tiếp"],
  ["showHiddenFields","Trường ẩn","Xem tên các trường ẩn của biểu mẫu"],
  ["performanceAnalyzer","Hiệu suất trang","Đo thời gian tải và số tài nguyên"],
  ["showFPS","Đếm FPS","Hiện số khung hình mỗi giây. Esc để tắt"],
  ["showFps_v2","FPS và độ trễ","Thêm thời gian mỗi khung. Esc để tắt"],
  ["web_timer","Thời gian trên trang","Đếm từ khi tải trang. Esc để tắt"],
  ["viewCookies","Danh sách cookie","Chỉ liệt kê tên cookie trang đọc được"],
  ["removeCookies","Xóa cookie trang","Yêu cầu xác nhận trước khi xóa"],
  ["toggle_passwordField","Hiện hoặc ẩn mật khẩu","Đổi cách hiển thị các ô nhập trên trang"],
  ["auto_lockWebsite","Che tab tạm thời","Đặt mã để hiện lại, hết hiệu lực khi tải lại"],
  ["getAllEmailsInWeb","Tìm địa chỉ email","Lọc trùng trong văn bản hiển thị"],
  ["createInvisibleText","Tin nhắn ẩn","Chuyển chữ sang ký tự ẩn hoặc đọc lại"],
  ["simpleAllowCopy","Bật chọn văn bản","Cho phép chọn chữ bằng CSS. Chạy lại để tắt"],
  ["smoothScroll","Cuộn mượt","Bật hoặc tắt cuộn mượt cho liên kết nội trang"],
  ["removeBloat","Ẩn nội dung nhúng","Ẩn iframe và đối tượng nhúng. Chạy lại để hiện"],
  ["letItSnow","Tuyết rơi","Bật hoặc tắt hiệu ứng trên trang"],
  ["magnify_image","Phóng to ảnh","Di chuột lên ảnh để xem lớn. Esc để tắt"],
  ["showImageOnHoverLink","Xem trước ảnh","Di chuột lên liên kết ảnh. Esc để tắt"],
  ["youtube_nonstop","YouTube liên tục","Xác nhận tiếp tục xem khi được hỏi. Esc để tắt","youtube.com"],
  ["fb_toggleNewFeed","Ẩn bảng tin Facebook","Chạy lại để hiện bảng tin","facebook.com"],
  ["fb_stopNewFeed","Dừng bảng tin","Ẩn các bài Facebook mới thêm. Esc để tiếp tục","facebook.com"],
  ["fb_preventFeedRefresh","Giữ vị trí bảng tin","Hạn chế tự làm mới khi đổi tab. Esc để tắt","facebook.com"],
  ["fb_whoIsTyping","Thông báo đang nhập","Theo dõi chỉ báo nhập trong cuộc trò chuyện đang hiện. Esc để tắt","facebook.com"],
  ["fb_toggleLight","Tập trung Facebook","Ẩn thanh bên và điều hướng. Chạy lại để tắt","facebook.com"]
]);

page(mediaTool,"play",[
  ["changeAudioOutput","Đổi đầu ra âm thanh","Chọn loa cho trình phát đang mở"],
  ["pip_anything","Nội dung nổi","Chọn chữ để mở bản sao vùng xung quanh"],
  ["pip_fullWebsite","Trang web nổi","Mở bản sao tĩnh của trang trong cửa sổ nổi"],
  ["pip_canvas","Canvas nổi","Phát canvas đang hiển thị trong cửa sổ nổi"],
  ["auto_redirectLargestImageSrc","Xem ảnh lớn nhất","Mở ảnh đã tải có nhiều điểm ảnh nhất"],
  ["download_watchingVideo","Video đang xem","Mở nguồn trực tiếp của trình phát"],
  ["youtube_getVideoCaption","Phụ đề YouTube","Lưu bản chép lời đang mở thành TXT","youtube.com"],
  ["ggDrive_downloadAllVideosInFolder","Video trong thư mục Drive","Liệt kê link tải video đã hiện trong danh sách","drive.google.com"],
  ["tailieu_vn","Tệp trên TaiLieu.vn","Tìm liên kết tải công khai trên trang tài liệu","tailieu.vn"],
  ["douyin_downloadWachingVideo","Video Douyin","Mở nguồn video đang phát","douyin.com"],
  ["douyin_downloadAllVideoUser","Video trang Douyin","Lấy liên kết video đã tải trong hồ sơ","douyin.com"],
  ["douyin_batchDownload","Danh sách Douyin","Thu thập nguồn và liên kết video trên trang","douyin.com"],
  ["fb_downloadWatchingVideo","Video Facebook","Mở nguồn video trực tiếp đang phát","facebook.com"],
  ["fb_storySaver","Story Facebook","Liệt kê nguồn ảnh và video đã tải trong vùng chính","facebook.com"],
  ["insta_getAllUserMedia","Media Instagram","Lấy nguồn ảnh và video đã hiện","instagram.com"],
  ["insta_injectDownloadBtn","Nút tải Instagram","Thêm nút mở nguồn cạnh ảnh và video","instagram.com"],
  ["tiktok_downloadWatchingVideo","Video TikTok","Mở nguồn trực tiếp đang phát","tiktok.com"],
  ["tiktok_batchDownload","Danh sách TikTok","Lấy liên kết video đã hiện trên trang","tiktok.com"],
  ["twitter_downloadButton","Nút tải trên X","Thêm nút mở nguồn ảnh và video trong bài","x.com"],
  ["nhaccuatui_downloader","Nhạc Của Tui","Liệt kê nguồn âm thanh tải được trên trang","nhaccuatui.com"],
  ["soundcloud_downloadMusic","Nhạc SoundCloud","Tìm nguồn âm thanh và liên kết tải công khai","soundcloud.com"],
  ["spotify_downloadButton","Nút tải Spotify","Thêm liên kết Spotify Downloader cạnh bài hát","spotify.com"],
  ["zingmp3_downloadMusic","Nhạc Zing MP3","Tìm nguồn âm thanh và liên kết tải","zingmp3.vn"]
]);

page(socialTool,"list",[
  ["fb_autoLike","Thích bài Facebook","Xác nhận các nút Thích trên bài đang hiển thị"],
  ["fb_autoRemoveSpamPostGroup","Duyệt spam nhóm","Chọn duyệt hoặc từ chối bài trong hàng đợi spam"],
  ["fb_moreReactionStory","Emoji cho Story","Chèn biểu tượng vào ô trả lời Story để bạn tự gửi"],
  ["fb_getGroupId","ID nhóm Facebook","Tìm ID số trong liên kết nhóm"],
  ["fb_getUid","ID người dùng Facebook","Đọc ID số từ hồ sơ hiện tại"],
  ["fb_getUidFromUrl","ID từ URL Facebook","Nhập liên kết hồ sơ có ID số"],
  ["fb_getPageId","ID trang Facebook","Tìm mã trang từ URL và thẻ mô tả"],
  ["fb_getAlbumId","ID album Facebook","Lấy mã album đầu tiên tìm thấy"],
  ["fb_getAllAlbumIdFromCurrentWebsite","Các ID album","Liệt kê mã album trên trang Facebook"],
  ["fb_getAllAlbumInformation","Thông tin album","Tên, mã và liên kết album đã hiện"],
  ["fb_getAvatarFromUid","Ảnh đại diện Facebook","Mở ảnh trên hồ sơ đang xem"],
  ["fb_getAllUidFromFbSearch","ID từ tìm kiếm","Liệt kê ID số trên trang kết quả Facebook"],
  ["fb_getAllUidOfGroupMembers","ID thành viên","Mở mục thành viên nhóm và tải các dòng cần lấy"],
  ["fb_exportSaved","Mục đã lưu Facebook","Liệt kê tiêu đề và URL trong vùng chính của mục Đã lưu"],
  ["fb_getPostReactionCount","Lượt cảm xúc","Đọc số lượt hiển thị trên bài viết"],
  ["fb_searchGroupForOther","Nhóm Facebook","Liệt kê nhóm công khai trên hồ sơ đang xem"],
  ["fb_searchPageForOther","Trang đã thích","Mở mục lượt thích công khai của hồ sơ"]
],"facebook.com");
page(socialTool,"list",[
  ["insta_getUserInfo","Hồ sơ Instagram","Xem thông tin đầu trang và URL ảnh hồ sơ","instagram.com"],
  ["insta_getFollowForOther","Theo dõi Instagram","Liệt kê hồ sơ trong hộp theo dõi đang mở","instagram.com"],
  ["shopee_totalSpendMoney","Chi tiêu Shopee","Cộng dòng tổng tiền đơn đã tải, gồm cả đơn hủy nếu có","shopee.vn"],
  ["shopee_topVariation","Phân loại Shopee","Đếm phân loại trong các đánh giá đã tải","shopee.vn"],
  ["shopee_totalSpendMoney_excel","Xuất đơn Shopee","Lưu các dòng tổng tiền đang hiện ra CSV cho Excel","shopee.vn"],
  ["tiki_totalSpendMoney","Chi tiêu Tiki","Cộng dòng tổng tiền đang hiện trong danh sách đơn","tiki.vn"]
]);

const destinations = [
  ["dino_hack","Dino tự chơi","Mở chế độ bot trên elgooG","https://elgoog.im/t-rex/?bot"],
  ["fb_allInOne","Facebook All In One","Mở bảng công cụ tại FBAIO","https://fbaio.org/"],
  ["google_downloadAllYourData","Google Takeout","Xuất dữ liệu tài khoản Google","https://takeout.google.com/settings/takeout"],
  ["google_mirror","Google Mirror","Mở elgooG và các hiệu ứng tìm kiếm","https://elgoog.im/"],
  ["search_paperWhere","Tìm sách và bài báo","Mở danh sách nguồn tra cứu học thuật","https://docs.google.com/spreadsheets/d/1SluMr5tylO4n8Fx5cygYohxwRI3zWe0PYTC_fqdqbxo/edit?usp=sharing"],
  ["search_hopamchuan","Tra hợp âm guitar","Mở Hợp Âm Chuẩn","https://hopamchuan.com/"],
  ["send_shareFiles","Chia sẻ tệp","Chọn tệp tại Send","https://send.zcyph.cc/"],
  ["vuiz_createLogo","Tạo logo tại Vuiz","Mở trình tạo logo online","https://m.vuiz.net/logo/"],
  ["vuiz_getLink","Liên kết media Vuiz","Mở công cụ tra nhạc, video và album","https://m.vuiz.net/"],
  ["saveAllVideo","Save All Video","Dán liên kết vào SaveAllVideo","https://saveallvideo.net/"],
  ["savevideo_me","SaveVideo","Dán URL vào SaveVideo.me","https://savevideo.me/en/"],
  ["unshorten","Mở rộng URL","Kiểm tra link rút gọn tại Unshorten.it","https://unshorten.it/"],
  ["chongLuaDao","Chống Lừa Đảo","Tra cứu trang web tại Chống Lừa Đảo","https://chongluadao.vn/"]
];
for (const [id,name,hint,url] of destinations) {
  browser(id,name,hint,"link",async ({api})=>{await api.tabs.create({url})},true,hint+". Trang đích mở trong tab mới trên "+new URL(url).hostname+".");
}

function fromUrl(id,name,hint,build,host) {
  browser(id,name,hint,"link",async ({api,tab})=>{
    const url = new URL(tab.url);
    if (host && url.hostname!==host && !url.hostname.endsWith("."+host)) return "Hãy mở "+host+" trước.";
    const target = build(url);
    if (target===null) return;
    if (!target) return "Địa chỉ hiện tại chưa phù hợp. "+hint;
    await api.tabs.create({url:target});
  },false,hint+". Chạy trên "+(host || "trang web cần tra cứu")+" để mở kết quả trong tab mới.");
}

const encode = encodeURIComponent;
fromUrl("checkWebDie","Website có hoạt động?","Tra tên miền trên Down for Everyone",url=>"https://downforeveryoneorjustme.com/"+url.hostname);
fromUrl("downDetector","Thống kê sự cố","Tra cứu trên Downdetector",url=>"https://downdetector.com/search/?q="+encode(url.hostname.split(".").at(-2)));
fromUrl("whois","WHOIS","Tra tên miền tại Who.is",url=>"https://who.is/whois/"+url.hostname);
fromUrl("similarWeb","Website tương tự","Tìm trang cùng lĩnh vực tại Similarweb",url=>"https://www.similarweb.com/website/"+url.hostname+"/#competitors");
fromUrl("search_totalIndexedPages","Trang đã lập chỉ mục","Tìm tên miền trên Google",url=>"https://www.google.com/search?q="+encode("site:"+url.hostname));
fromUrl("search_googleSite","Tìm trong website","Nhập từ khóa để tìm bằng Google",url=>{
  const term=prompt("Tìm trong "+url.hostname);
  return term ? "https://www.google.com/search?q="+encode("site:"+url.hostname+" "+term) : null;
});
fromUrl("youglish_search","Tra cách phát âm","Nhập từ tiếng Anh để nghe trên YouGlish",()=>{
  const word=prompt("Từ hoặc cụm từ tiếng Anh");
  return word ? "https://youglish.com/pronounce/"+encode(word)+"/english" : null;
});
fromUrl("fb_searchPostsForOther","Tìm bài Facebook","Tìm bài theo tên và từ khóa",()=>{
  const term=prompt("Nhập tên và từ khóa cần tìm");
  return term ? "https://www.facebook.com/search/posts/?q="+encode(term) : null;
});
fromUrl("youtube_changeCountry","Khu vực YouTube","Nhập mã quốc gia gồm hai chữ cái",url=>{
  const code=prompt("Mã quốc gia, ví dụ VN hoặc US","VN");
  if (!code) return null;
  if (!/^[a-z]{2}$/i.test(code)) return;
  url.searchParams.set("gl",code.toUpperCase());
  return url.href;
},"youtube.com");
const videoId = url=>url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
fromUrl("youtube_getVideoThumbnail","Ảnh bìa YouTube","Mở ảnh xem trước của video",url=>{
  const id=videoId(url);
  return id && "https://i.ytimg.com/vi/"+encode(id)+"/hqdefault.jpg";
},"youtube.com");
fromUrl("youtube_viewDislikes","Lượt không thích","Xem số liệu Return YouTube Dislike",url=>{
  const id=videoId(url);
  return id && "https://returnyoutubedislikeapi.com/votes?videoId="+encode(id);
},"youtube.com");

const repo = url=>url.pathname.match(/^\/([\w.-]+)\/([\w.-]+)/);
fromUrl("githubdev","GitHub.dev","Mở kho trong trình soạn thảo GitHub",url=>repo(url) && "https://github.dev"+url.pathname,"github.com");
fromUrl("github1s","GitHub1s","Duyệt mã nguồn tại GitHub1s",url=>repo(url) && "https://github1s.com"+url.pathname,"github.com");
fromUrl("github_HTMLPreview","Xem trước HTML","Xem tệp HTML GitHub trên HTMLPreview",url=>/\.html?$/i.test(url.pathname) && "https://htmlpreview.github.io/?"+url.origin+url.pathname,"github.com");
fromUrl("github_openRepoPages","GitHub Pages","Mở website của kho GitHub",url=>{
  const match=repo(url);
  if (!match) return;
  const [,owner,project]=match;
  return "https://"+owner+".github.io/"+(project===owner+".github.io" ? "" : project+"/");
},"github.com");
fromUrl("github_goToAnyCommit","Mở commit GitHub","Nhập mã commit trong kho hiện tại",url=>{
  const match=repo(url);
  if (!match) return;
  const sha=prompt("Mã commit Git");
  if (!sha) return null;
  return /^[a-f\d]{4,64}$/i.test(sha) && url.origin+match[0]+"/commit/"+sha;
},"github.com");
fromUrl("ggdrive_copySheetText","Xem trước Sheets","Mở chế độ xem để chọn chữ",url=>url.pathname.startsWith("/spreadsheets/") && url.href.replace(/\/edit\b/,"/preview"),"docs.google.com");
fromUrl("ggdrive_downloadPresentation","Xuất PowerPoint","Lưu Google Slides dạng PPTX",url=>{
  const match=url.pathname.match(/^\/presentation\/(?:u\/\d+\/)?d\/[\w-]+/);
  return match && url.origin+match[0]+"/export/pptx";
},"docs.google.com");
function driveLink(url) {
  const id=url.pathname.match(/\/d\/([\w-]+)/)?.[1] || url.searchParams.get("id");
  if (!id) return;
  const target=new URL("https://drive.google.com/uc?export=download");
  target.searchParams.set("id",id);
  if (url.searchParams.has("resourcekey")) target.searchParams.set("resourcekey",url.searchParams.get("resourcekey"));
  return target.href;
}
fromUrl("ggdrive_generateDirectLink","Link tải Drive","Mở liên kết tải trực tiếp của tệp",driveLink,"drive.google.com");
fromUrl("ggdrive_downloadVideo","Video Google Drive","Tải video đang mở bằng Google Drive",driveLink,"drive.google.com");

// Show the exact destination before handing a document or media URL to a service.
const services = [
  ["archiveToday","Lưu trang trực tuyến","archive.today",url=>"https://archive.today/?run=1&url="+encode(url)],
  ["openWaybackUrl","Lịch sử trang web","Wayback Machine",url=>"https://web.archive.org/web/*/"+url],
  ["shortenURL","Rút gọn URL","TinyURL",url=>"https://tinyurl.com/api-create.php?url="+encode(url)],
  ["vimeo_downloader","Tải video Vimeo","SaveTheVideo",url=>"https://www.savethevideo.com/vimeo-downloader?url="+encode(url),"vimeo.com"],
  ["youtube_downloadVideo","Tải video YouTube","10Downloader",url=>"https://10downloader.com/download?v="+encode(url),"youtube.com"],
  ["tiktok_downloadVideo","Tải TikTok từ link","9xbuddy",url=>"https://9xbuddy.com/process?url="+encode(url),"tiktok.com"],
  ["fb_videoDownloader","Tải Facebook từ link","9xbuddy",url=>"https://9xbuddy.com/process?url="+encode(url),"facebook.com"],
  ["scribd_downloadDocuments","Tải Scribd qua web","Scribd Downloader",url=>"https://scribd.downloader.tips"+new URL(url).pathname,"scribd.com"],
  ["studocu_downs","Tải Studocu qua web","DownStudocu",url=>"https://www.downstudocu.com"+new URL(url).pathname,"studocu.com"],
  ["medium_readFullArticle","Đọc bài Medium","ReadMedium",url=>"https://readmedium.com/"+url,"medium.com"]
];
for (const [id,name,service,build,host] of services) {
  browser(id,name,"Mở qua "+service,"link",({api,tab,el,modal})=>{
    const field=el("input");
    field.type="url";
    field.required=true;
    field.value=tab.url;
    const go=el("button","Gửi URL đến "+service);
    const error=el("p");
    go.onclick=async ()=>{
      if (!field.reportValidity()) return;
      const url=new URL(field.value);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) {
        error.textContent="Hãy nhập liên kết web HTTP hoặc HTTPS.";
        return;
      }
      if (host && url.hostname!==host && !url.hostname.endsWith("."+host)) {
        error.textContent="Hãy nhập liên kết từ "+host+".";
        return;
      }
      await api.tabs.create({url:build(url.href)});
    };
    modal(name,el("p","Kiểm tra liên kết trước khi gửi đến "+service+"."),field,error,go);
  },false,"Kiểm tra URL công khai rồi chọn gửi đến "+service+". Kết quả phụ thuộc vào dịch vụ ngoài.");
}
