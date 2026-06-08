# pge-create

Trình tạo hóa đơn điện mô phỏng mẫu **PG&E Energy Statement**.

Web app tĩnh (HTML/CSS/JS thuần, không cần build) cho phép nhập thông tin và xem trước hóa đơn trực tiếp, kèm chức năng in / lưu PDF.

## Tính năng
- Chỉnh sửa trực tiếp (live preview): mọi thay đổi trong form cập nhật ngay trên hóa đơn.
- Biểu đồ "Electric Monthly Billing History" tự vẽ từ dữ liệu nhập.
- Dữ liệu (tên, địa chỉ, số tiền, ngày đến hạn) tự lặp xuống cuống thanh toán và chân trang.
- Nút **In / Lưu PDF** (khổ Letter) và **Đặt lại**.
- Responsive.

## Cách chạy
Mở thẳng `index.html` bằng trình duyệt, hoặc chạy một server tĩnh:

```bash
python3 -m http.server 4599
# rồi mở http://localhost:4599
```

## Cấu trúc
- `index.html` — bố cục form + bản xem trước hóa đơn
- `style.css` — thiết kế khớp mẫu PG&E
- `app.js` — logic cập nhật trực tiếp, vẽ biểu đồ, in PDF
