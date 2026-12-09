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
- RSVP là bản xem thử. Trình duyệt lưu một xác nhận gần nhất trên thiết bị đang dùng.
