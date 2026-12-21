export async function mediaTool(id) {
  const all = selector => [...document.querySelectorAll(selector)];
  const visible = el => el.offsetWidth && el.offsetHeight;
  const videos = all("video");
  const current = videos.find(v=>!v.paused) || videos.find(visible) || videos[0];
  if (id==="ggDrive_downloadAllVideosInFolder") {
    const links = new Map();
    for (const row of all("[role=main] [data-id]")) {
      const name = row.querySelector(".KL4NAf")?.innerText || row.innerText;
      if (!/\.(mp4|mov|m4v|avi|webm|mkv|wmv)(\s|$)/i.test(name)) continue;
      const url = "https://drive.google.com/uc?export=download&id="+encodeURIComponent(row.dataset.id);
      links.set(url,name.trim());
    }
    if (!links.size) return "Mở thư mục Drive ở chế độ danh sách và cuộn để hiển thị tệp video.";
    return {links:[...links].map(([url,name])=>[name,url]),text:[...links.keys()].join("\n")};
  }
  if (id==="tailieu_vn") {
    const links = all('a[download],a[href*=".pdf"],a[href*="/download/"]').filter(a=>/^https?:/.test(a.href))
      .map(a=>[a.innerText.trim() || "Tải tài liệu",a.href]);
    return links.length ? {links} : "Trang hiện tại chưa có liên kết tải công khai.";
  }
  if (id==="changeAudioOutput") {
    const players = all("audio,video").filter(el=>el.setSinkId);
    if (!players.length) return "Không tìm thấy trình phát hỗ trợ đổi loa.";
    const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audiooutput");
    if (!devices.length) return "Chưa có đầu ra âm thanh khả dụng.";
    const index = prompt(devices.map((d,i)=>i+" · "+(d.label||"Đầu ra mặc định")).join("\n"),"0");
    if (!index || !devices[index]) return;
    await Promise.all(players.map(player=>player.setSinkId(devices[index].deviceId)));
    return "Đã đổi đầu ra âm thanh.";
  }
  if (id==="pip_canvas") {
    const canvas = all("canvas").find(visible);
    if (!canvas) return "Trang chưa có canvas đang hiển thị.";
    const player = document.createElement("video");
    player.srcObject=canvas.captureStream(24);
    player.muted=true;
    const stop = () => player.srcObject.getTracks().forEach(track=>track.stop());
    player.addEventListener("leavepictureinpicture",stop,{once:true});
    try {
      await player.play();
      await player.requestPictureInPicture();
    } catch {
      stop();
      return "Trình duyệt không cho phép mở canvas này.";
    }
    return;
  }
  if (id==="pip_anything" || id==="pip_fullWebsite") {
    if (!window.documentPictureInPicture) return "Trình duyệt chưa hỗ trợ cửa sổ nổi cho HTML.";
    const source=id==="pip_fullWebsite" ? document.body :
      getSelection().anchorNode?.parentElement?.closest("article,main,section,div,p") || document.querySelector("article,main");
    if (!source) return "Hãy chọn nội dung cần mở nổi.";
    const win = await window.documentPictureInPicture.requestWindow({width:520,height:520});
    const copy = source.cloneNode(true);
    copy.querySelectorAll("script,iframe,object,embed,form,meta,base,link,style").forEach(el=>el.remove());
    for (const el of [copy,...copy.querySelectorAll("*")]) {
      for (const attr of el.getAttributeNames()) {
        if (/^on|^href$|^xlink:href$/i.test(attr)) el.removeAttribute(attr);
      }
    }
    const style = win.document.createElement("style");
    style.textContent = "body{font:16px/1.55 system-ui;margin:16px;overflow-wrap:anywhere}img,video{max-width:100%}";
    win.document.head.append(style);
    win.document.body.append(...copy.childNodes);
    return;
  }
  if (id==="youtube_getVideoCaption") {
    const track = [...(current?.textTracks || [])].find(t=>t.cues?.length);
    const lines = track ? [...track.cues].map(cue=>cue.text) :
      all("ytd-transcript-segment-renderer .segment-text, transcript-segment-view-model").map(el=>el.innerText);
    if (!lines.length) return "Mở Bản chép lời trong phần mô tả video rồi thử lại.";
    const link = document.createElement("a");
    link.download="phu-de.txt";
    link.href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    return;
  }
  const selectors = {
    auto_redirectLargestImageSrc:"img",
    insta_getAllUserMedia:"article img,article video,main img,main video",
    insta_injectDownloadBtn:"article img,article video",
    twitter_downloadButton:'[data-testid="tweet"] img[src*="media"],[data-testid="tweet"] video',
    fb_storySaver:'[role="main"] img, [role="main"] video',
    douyin_batchDownload:"video, a[href*='/video/']",
    douyin_downloadAllVideoUser:"a[href*='/video/'],video",
    tiktok_batchDownload:"a[href*='/video/'],video",
    soundcloud_downloadMusic:"audio, audio source, a[download]",
    spotify_downloadButton:"a[href*='/track/']",
    zingmp3_downloadMusic:"audio, audio source, a[download]",
    nhaccuatui_downloader:"audio, audio source, a[download]"
  };
  if (["download_watchingVideo","douyin_downloadWachingVideo","fb_downloadWatchingVideo","tiktok_downloadWatchingVideo"].includes(id)) {
    const url = current?.currentSrc || current?.src;
    if (!/^https?:/i.test(url)) return "Trình phát chưa có liên kết video HTTP trực tiếp.";
    return {links:[["Mở video đang phát",url]]};
  }
  if (!Object.hasOwn(selectors,id)) return "Không có nguồn phù hợp.";
  const items=all(selectors[id]);
  if (id==="auto_redirectLargestImageSrc") {
    const image = items.filter(img=>img.naturalWidth && /^https?:/i.test(img.currentSrc))
      .sort((a,b)=>b.naturalWidth*b.naturalHeight-a.naturalWidth*a.naturalHeight)[0];
    if (!image) return "Không tìm thấy ảnh đã tải.";
    return {links:[[image.naturalWidth+" × "+image.naturalHeight+" · Mở ảnh lớn nhất",image.currentSrc]]};
  }
  const urls = new Set();
  for (const item of items) {
    const url = item.currentSrc || item.src || item.href;
    if (/^https?:/i.test(url)) urls.add(url);
  }
  if (!urls.size) return "Chưa thấy nguồn trực tiếp. Hãy phát nội dung hoặc cuộn để trang tải thêm.";
  if (id==="insta_injectDownloadBtn" || id==="twitter_downloadButton" || id==="spotify_downloadButton") {
    document.querySelectorAll(".doctools-media-link").forEach(el=>el.remove());
    for (const item of items) {
      const url = item.currentSrc || item.src || item.href;
      if (!urls.has(url)) continue;
      const link=document.createElement("a");
      link.className="doctools-media-link";
      link.href=id==="spotify_downloadButton" ? "https://spotify-downloader.com/?link="+encodeURIComponent(url) : url;
      link.textContent="↗ Mở nguồn tải";
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.style.cssText="position:relative;z-index:100;background:#155e55;color:white;padding:6px;display:inline-block";
      (item.closest("a")||item).after(link);
    }
    return "Đã thêm nút cạnh nội dung khả dụng.";
  }
  const links = [...urls].map((url,i)=>["Mở nguồn "+(i+1),url]);
  return {text:[...urls].join("\n"),links};
}

export function socialTool(id) {
  const nodes = selector => [...document.querySelectorAll(selector)];
  const text = values => {
    const lines = [...new Set(values.filter(Boolean))];
    return lines.length ? {text:lines.join("\n")} : "Không tìm thấy dữ liệu phù hợp trong nội dung đã tải.";
  };
  const anchors = nodes("a[href]").filter(a=>a.hostname===location.hostname);
  if (id==="fb_autoLike" || id==="fb_autoRemoveSpamPostGroup") {
    const spam = id==="fb_autoRemoveSpamPostGroup";
    if (spam && !/^\/groups\/[^/]+\/(?:manage\/)?(?:potential_)?spam(?:_posts)?(?:\/|$)/.test(location.pathname)) {
      return "Hãy mở mục bài viết spam của nhóm bạn quản lý.";
    }
    const choice = spam ? prompt("Nhập 1 để phê duyệt hoặc 2 để từ chối bài spam.") : "like";
    if (!["like","1","2"].includes(choice)) return;
    const actions = {like:/^(Like|Thích)$/i,1:/^(Approve|Phê duyệt|Chấp nhận)$/i,2:/^(Decline|Từ chối)$/i};
    const buttons = new Set();
    for (const post of nodes('[role="article"]')) {
      if (post.parentElement.closest('[role="article"]')) continue;
      const button = [...post.querySelectorAll('button,[role="button"]')].find(el=>{
        const rect = el.getBoundingClientRect();
        return rect.bottom>0 && rect.top<innerHeight && rect.width && rect.height &&
          el.getAttribute("aria-pressed")!=="true" && actions[choice].test((el.ariaLabel || el.innerText).trim());
      });
      if (button) buttons.add(button);
    }
    if (!buttons.size) return "Không tìm thấy nút phù hợp trên bài đang hiện.";
    const verb = {like:"Thích",1:"Duyệt",2:"Từ chối"}[choice];
    if (!confirm(verb+" "+buttons.size+" bài đang hiện trên màn hình?")) return;
    let clicked = 0;
    for (const button of buttons) {
      if (button.isConnected && actions[choice].test((button.ariaLabel || button.innerText).trim())) {
        button.click();
        clicked++;
      }
    }
    return "Đã bấm "+clicked+" nút. Kiểm tra kết quả trên Facebook.";
  }
  if (id==="fb_moreReactionStory") {
    if (!location.pathname.startsWith("/stories/")) return "Hãy mở Story Facebook trước.";
    const field = nodes('[role="textbox"][contenteditable="true"]').find(el=>el.offsetWidth && /reply|trả lời/i.test(el.ariaLabel||el.dataset.placeholder||""));
    if (!field) return "Mở ô trả lời Story trước.";
    const emojis = ["💗","🥰","🥹","🤗","👏","✨","🔥","🎉"];
    const choice = prompt(emojis.map((emoji,index)=>index+" "+emoji).join("   "),"0");
    if (!/^[0-7]$/.test(choice)) return;
    field.focus();
    if (!document.execCommand("insertText",false,emojis[choice])) return {text:emojis[choice]};
    return "Đã chèn emoji vào bản nháp.";
  }
  const urls = [location.href,...anchors.map(a=>a.href)];
  const album = value => value.match(/(?:set=oa?\.|set=a\.|\/photos\/a\.)(\d+)/)?.[1];
  const user = value => value.match(/(?:[?&]id=|\/user\/|\/people\/[^/]+\/|facebook\.com\/)(\d+)(?:[/?&#]|$)/)?.[1];
  if (id==="fb_getGroupId") return text(urls.map(url=>url.match(/\/groups\/(\d+)/)?.[1]).filter(Boolean).slice(0,1));
  if (id==="fb_getAlbumId") return text(urls.map(album).filter(Boolean).slice(0,1));
  if (id==="fb_getAllAlbumIdFromCurrentWebsite") return text(urls.map(album));
  if (id==="fb_getAllAlbumInformation") return text(anchors.filter(a=>album(a.href)).map(a=>[album(a.href),a.innerText,a.href].join("\t")));
  if (id==="fb_getUidFromUrl") {
    const url=prompt("Link Facebook có ID số",location.href);
    if (!url) return;
    return text([user(url)]);
  }
  if (id==="fb_getUid" || id==="fb_getPageId") {
    const owner = document.querySelector('meta[property="al:android:url"],meta[property="al:ios:url"]')?.content;
    return text([user(location.href) || owner?.match(/(?:profile|page)\/(\d+)/)?.[1]]);
  }
  if (id==="fb_getAllUidFromFbSearch" || id==="fb_getAllUidOfGroupMembers") return text(anchors.map(a=>user(a.href)));
  if (id==="fb_getAvatarFromUid") {
    const url=nodes("image").map(el=>el.getAttribute("href")||el.getAttribute("xlink:href"))
      .find(src=>/^https?:/.test(src)) || document.querySelector('meta[property="og:image"]')?.content;
    return /^https?:/.test(url) ? {links:[["Mở ảnh đại diện của trang",url]]} : "Hãy mở trang cá nhân có ảnh đại diện.";
  }
  if (id==="fb_getPostReactionCount") {
    return text(nodes('[aria-label*="reaction" i],[aria-label*="cảm xúc" i],[aria-label*="lượt thích" i]').map(el=>el.ariaLabel).filter(s=>/\d/.test(s)));
  }
  if (id==="fb_exportSaved") return text(anchors.filter(a=>a.closest('[role="main"]') && a.innerText.trim()).map(a=>a.innerText.trim()+"\t"+a.href));
  if (id==="fb_searchGroupForOther") return text(anchors.filter(a=>a.pathname.startsWith("/groups/")).map(a=>a.innerText+" "+a.href));
  if (id==="fb_searchPageForOther") {
    const userName=location.pathname.split("/")[1];
    if (!userName) return "Hãy mở trang cá nhân của người cần xem.";
    const url = userName==="profile.php" ? location.origin+location.pathname+location.search+"&sk=likes" : location.origin+"/"+userName+"/likes";
    return {links:[["Mở các lượt thích công khai",url]]};
  }
  if (id==="insta_getFollowForOther") return text(anchors.filter(a=>a.closest('[role="dialog"]') && /^\/[^/]+\/$/.test(a.pathname)).map(a=>a.href));
  if (id==="insta_getUserInfo") return text([document.title,document.querySelector("main header")?.innerText,document.querySelector('meta[property="og:description"]')?.content,document.querySelector('meta[property="og:image"]')?.content]);
  if (id==="shopee_topVariation") {
    const counts = new Map();
    for (const match of document.body.innerText.matchAll(/(?:phân loại hàng|phân loại sản phẩm|variation)\s*:\s*([^\n|]+)/gi)) {
      const variant = match[1].trim();
      counts.set(variant, (counts.get(variant)||0)+1);
    }
    return text([...counts].sort((a,b)=>b[1]-a[1]).map(([name,count])=>count+" × "+name));
  }
  if (!["shopee_totalSpendMoney","shopee_totalSpendMoney_excel","tiki_totalSpendMoney"].includes(id)) return;
  const amounts = document.body.innerText.matchAll(/(?:thành tiền|tổng tiền|tổng cộng|tổng thanh toán)\s*:?\s*(?:₫|đ)?\s*(\d[\d.,]*)/gi);
  const totals = Array.from(amounts,match=>Number(match[1].replace(/\D/g,"")));
  if (!totals.length) return "Mở lịch sử đơn hàng có dòng tổng tiền và cuộn để tải các đơn cần tính.";
  if (id==="shopee_totalSpendMoney_excel") {
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob(["\ufeffSTT,Thành tiền\r\n"+totals.map((n,i)=>(i+1)+","+n).join("\r\n")],{type:"text/csv;charset=utf-8"}));
    link.download="don-hang.csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  return totals.length+" dòng tổng tiền đang hiển thị · "+totals.reduce((sum,n)=>sum+n,0).toLocaleString("vi")+" ₫";
}
