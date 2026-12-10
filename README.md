# Thiệp báo hỷ Quốc Khánh và Thu Trang

## Chạy trên máy

```powershell
npm install
npm run dev
```

Chạy `npm run build` để kiểm tra TypeScript và tạo bản web tĩnh trong `dist/`.
Chạy `npm run preview` để mở bản build trên máy.

## Chỉnh sửa thiệp

- Nội dung, liên kết chỉ đường và các khung ảnh nằm trong `index.html`.
- Màu sắc và bố cục nằm trong `src/styles.css`. Các khung có lớp `photo-frame`.
- Hai PNG bìa gốc nằm trong `public/cover/`. Hiệu ứng cuộn nằm trong `src/cover.ts`.
  [Nguồn hai bìa](https://thieponline.org/tran-quoc-khanh-phan-thi-thu-trang)
- Khi đổi lịch lễ, cập nhật cả ngày trên thiệp và sự kiện trong `public/le-bao-hy.ics`.
- Khi chưa kết nối Google Sheets, xác nhận được lưu trên trình duyệt và bảng lời chúc chạy với dữ liệu mẫu.

## Kết nối Google Sheets

1. Mở bảng đích và chọn **Extensions → Apps Script**. Thêm nội dung [Code.gs](apps-script/Code.gs) vào dự án Apps Script của bảng, lưu rồi chạy hàm `setup`. Hàm này tạo hai tab **Hồi âm từ thiệp** và **Lời chúc từ thiệp**. Cột **Mã hồi âm** liên kết lời chúc với lượt xác nhận.
2. Chọn **Deploy → New deployment → Web app**. Đặt **Execute as Me** và **Who has access Anyone** để khách gửi hồi âm mà không cần đăng nhập. Nếu muốn giới hạn người xem bảng, có thể đặt quyền chia sẻ của Google Sheet thành **Restricted** riêng. Sao chép URL Web App kết thúc bằng `/exec`.
3. Để chạy cục bộ, thêm `VITE_RSVP_API_URL=<URL Web App>` vào `.env.local` và khởi động lại Vite. Với GitHub Pages, tạo repository variable `RSVP_API_URL` có cùng giá trị rồi chạy lại quy trình deploy.

API đọc công khai chỉ trả về mã lời chúc, tên hiển thị và lời chúc. Bảng lời chúc kiểm tra cập nhật mỗi 10 giây khi khách đang xem. Hồi âm và lời chúc chỉ được ghi khi khách bấm gửi.
