# Quy ước frontend

- Web tĩnh dùng Vite, TypeScript và CSS. Nội dung thiệp nằm trong `index.html`, hành vi trong `src/` và kiểu trình bày trong `src/styles.css`.
- Đặt tên lớp theo BEM. Dùng `__` cho phần tử thuộc khối và `--` cho biến thể. Không lồng tên phần tử theo cây HTML.
- Định kiểu bằng selector theo trách nhiệm của khối. Dùng thuộc tính HTML hoặc `data-*` khi JavaScript cần tìm phần tử.
- Dùng các khối `cover`, `families`, `ceremony`, `calendar`, `album` và `rsvp` cho các phần tương ứng. `photo-frame` và `action` dùng chung.
- Khối `cover-sequence` quản lý hai bìa. Tỷ lệ mở được cập nhật bằng biến CSS theo vị trí cuộn.
