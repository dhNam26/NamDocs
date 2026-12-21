---
name: namdocs-development
description: Maintain the NamDocs (formerly DocTools) Manifest V3 extension. Use when porting features from Useful Scripts, changing the popup or PDF reader, adapting browser API handlers, or testing and packaging NamDocs.
---

# Phát triển NamDocs

## Xác định repo và điểm sửa

- `UsefulDocs/` là thư mục extension và có Git riêng. Xác định thư mục này qua `manifest.json`, chạy Git tại đây và kiểm tra thay đổi có sẵn trước khi sửa. Trong workspace đầy đủ, `../useful-scripts/` là repo nguồn riêng, `../bamidoc/` là bản thử trình đọc cũ, còn `../checks/` và `../release/` chứa kiểm thử và tài liệu phát hành.
- Tra các nhóm mặc định trong `catalog.js`, nhóm **Công cụ khác** trong `scripts/extra.js` và mục PDF trong `scripts/pdf.js`. Danh sách, tìm kiếm và lọc đều dùng catalog. Giữ ID ổn định vì Yêu thích, Gần đây và thống kê lưu theo ID.

## Tích hợp từ Useful Scripts

1. Đối chiếu ID và chức năng với catalog NamDocs trước khi đưa một mục vào. Nếu đã có cùng chức năng, dùng alias tìm kiếm. Dùng `../useful-scripts/scripts/@metadata.js` để tra nhóm chức năng rồi đọc module tương ứng cùng các phụ thuộc trực tiếp.
2. Port theo chức năng thay vì merge cả repo. Giữ ghi công và giấy phép của mã tái sử dụng. Kiểm tra module có cần ngữ cảnh trang, popup, background, quyền trình duyệt hay dịch vụ ngoài hay không trước khi chọn cách tích hợp.
3. Đăng ký mục mới với tên, tên nhóm, gợi ý, biểu tượng và hướng dẫn tiếng Việt. Dùng nhóm **Công cụ khác** cho tiện ích bổ sung và nối các biến thể PDF vào nhóm PDF hiện có. Giới hạn công cụ theo đúng website và khai báo hành vi thực tế nếu bản port chỉ xử lý phần đang hiển thị hoặc mở dịch vụ ngoài.

## Popup và logic trình duyệt

- `popup.html`, `popup.css` và `popup.js` điều khiển popup. Tận dụng bộ lọc, nút yêu thích, hộp thoại, trạng thái và biến màu đang có. Kiểm tra tìm kiếm tiếng Việt có và không dấu, điều hướng bàn phím và giao diện sáng/tối khi thay đổi luồng popup. Ghi tùy chọn bằng `chrome.storage.local`.
- Kiến trúc hiện tại chạy logic trong popup và các hàm chèn vào tab. Chọn `launch` cho thao tác cần ngữ cảnh popup, API trình duyệt hoặc hộp thoại NamDocs. Chọn `func` và `args` cho thao tác DOM trên tab. `popup.js` chèn hàm qua `chrome.scripting.executeScript` trong `ISOLATED`. Biến ở phạm vi module không đi theo hàm, nên hàm phải tự chứa mọi phụ thuộc.
- Dùng hợp đồng kết quả hiện có. Trả chuỗi để báo trạng thái, `{text, links}` để hiện dữ liệu trong popup, hoặc tự xử lý giao diện trên tab. Render dữ liệu lấy từ website bằng nội dung văn bản và kiểm tra URL trước khi hiển thị liên kết.
- Dùng `activeTab` cho thao tác người dùng khởi chạy. Tái sử dụng mẫu quyền tùy chọn của chức năng xuất dấu trang nếu tính năng mới thực sự cần xin quyền. Giữ JS, CSS và thư viện cần thực thi trong gói Manifest V3.

## Trình đọc và in PDF

- `scripts/pdf.js` chọn công cụ theo miền và điều phối URL xuất Google. `scripts/bamidoc_print.js` chứa trình đọc Studocu, Scribd và SlideShare. Tối ưu trên phần nội dung website đã cấp cho phiên hiện tại và kiểm tra bằng tài liệu có quyền xem.
- Lấy ngay trang đã sẵn sàng, giữ giới hạn tải đồng thời, và chỉ cuộn lại các trang còn thiếu. Kiểm tra thứ tự trang, kích thước in, cảnh báo ảnh, hủy giữa chừng và khôi phục vị trí cuộn. Khi đo tốc độ, dùng cùng mẫu và tính tới lúc ảnh sẵn sàng để in. Ghi rõ kết quả mô phỏng và kết quả trên website thật.
- Tách phần trình bày khỏi logic tải. Giữ đầu ra in, khả năng hủy và kiểm tra trang hoặc ảnh bị thiếu khi đổi DOM trình đọc.

## Kiểm thử và đóng gói

- Thử qua điểm vào thật. Nạp unpacked thư mục extension, reload sau khi sửa và chạy mục bị ảnh hưởng từ popup. Bản xem popup trên trang web thông thường chỉ kiểm tra được giao diện. Khi đổi tên hiển thị, kiểm tra `manifest.json`, tiêu đề popup, hộp Hướng dẫn và thanh trình đọc.
- Trong workspace đầy đủ, chạy từ thư mục cha bằng Node.js 26 và Python 3. Dùng lệnh kiểm thử để xác minh thay đổi mà không tạo lại gói.

  ```powershell
  node --test checks/reader.test.mjs checks/package.test.mjs
  ```

- Khi cần tạo bản phát hành, chạy `python checks/build.py` từ thư mục cha. Script kiểm thử, cập nhật danh mục trong `release/`, kiểm tra cú pháp và tạo ZIP theo danh sách tệp cho phép. Phải có `manifest.json` ở gốc ZIP. Nếu thêm tệp runtime ngoài các đường dẫn build đã gom, cập nhật danh sách đóng gói. Nếu chỉ có checkout NamDocs, kiểm tra cú pháp và dùng bản unpacked. Các script build và tài liệu phát hành được lưu trong workspace cha.
