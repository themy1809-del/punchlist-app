# Bộ kiểm app Punch List (thêm ở pl-v58)

Chạy với máy chủ GIẢ (không gọi Apps Script thật, không có dữ liệu thật). Cần Node + Playwright.

```
python3 -m http.server 8801 &                      # tại gốc repo
node kiem_tra/kiem_v58.js   http://localhost:8801/beta/                         # chức năng mới + bản vá → "DAT HET"
node kiem_tra/kiem_v59.js   http://localhost:8801/beta/                         # tự lấy ảnh dán tay → "DAT HET"
node kiem_tra/kiem_v60.js   http://localhost:8801/beta/                         # bỏ ảnh gốc sau khi gửi · gửi từ RAM khi máy không lưu được → "DAT HET"
node kiem_tra/kiem_v61.js   http://localhost:8801/beta/ [thư mục ảnh]          # thanh Section nhiều section: xếp hàng, thu gọn section đã xong, chip trung tính → "DAT HET"
node kiem_tra/so_sanh.js    <URL bản cũ>/ http://localhost:8801/beta/           # KPI, thẻ báo cáo, bản in PDF, tóm tắt, dữ liệu gửi đi → "LECH 0"
UA_AUDIT=<đường dẫn ui_audit.js của repo dashboard QC> node kiem_tra/chup_va_do.js http://localhost:8801/beta/ anh_chup   # chụp 12 màn + đo tương phản / nhãn / emoji / nút nhỏ
```

`so_sanh.js` cần 2 bản app chạy song song (bản cũ: `git archive <commit> | tar -x -C <thư mục>` rồi mở cổng khác).
Phải đạt cả 5 trước khi chép `beta/` sang app chính.
