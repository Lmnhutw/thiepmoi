---
name: "Thiệp báo hỷ Quốc Khánh & Thu Trang"
description: "Thiệp báo hỷ với sắc mận và khung ảnh hồng nhạt."
colors:
  plum: "#401b32"
  rose: "#f1d1c9"
  blush: "#f4e7e5"
  paper: "#fffaf6"
  ink: "#351e30"
  muted: "#705665"
  line: "#ad858f"
typography:
  display:
    fontFamily: "Cormorant Garamond Variable, Georgia, serif"
    fontSize: "clamp(4.25rem, 8.6vw, 8rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-.037em"
  headline:
    fontFamily: "Cormorant Garamond Variable, Georgia, serif"
    fontSize: "clamp(2.75rem, 6.25vw, 5.25rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-.025em"
  body:
    fontFamily: "Be Vietnam Pro, sans-serif"
    lineHeight: 1.65
  action-label:
    fontFamily: "Be Vietnam Pro, sans-serif"
    fontSize: ".875rem"
    fontWeight: 600
    lineHeight: 1.65
rounded:
  control: ".25rem"
  round: "50%"
  cover-arch: "50% 50% 0 0 / 34% 34% 0 0"
spacing:
  gutter: "clamp(1.125rem, 5vw, 4.25rem)"
  section: "clamp(3.5rem, 8vw, 7rem)"
components:
  action:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.paper}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: ".68rem 1.1rem"
  action-cover:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.plum}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: ".68rem 1.1rem"
  action-outline:
    backgroundColor: "transparent"
    textColor: "{colors.plum}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: ".68rem 1.1rem"
  music-toggle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.plum}"
    rounded: "{rounded.round}"
    size: "2.75rem"
  rsvp-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: ".65rem .75rem"
  cover-frame:
    backgroundColor: "{colors.rose}"
    rounded: "{rounded.cover-arch}"
  calendar-date:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.paper}"
    rounded: "{rounded.round}"
    size: "2.15rem"
---

# Thiết kế thiệp báo hỷ

## Overview

**Creative North Star: "Thiệp in màu mận"**

Thiệp gợi chất in letterpress bằng nền màu mận, khoảng trắng rộng và đường viền mảnh. Khung chân dung hồng nhạt để trống. Bản này giữ các phần ở trạng thái tĩnh.

## Colors

Màu mận tạo nền cho bìa, lời cảm ơn và các nút chính. Hồng đào làm sáng chi tiết trên nền mận, còn nền giấy ngà và hồng phấn xen kẽ giữa các phần. Chữ dùng màu mực hoặc màu trầm. Đường kẻ và mép khung dùng hồng xám.

## Typography

Cormorant Garamond Variable dành cho tên cô dâu chú rể, tiêu đề và ngày lễ. Be Vietnam Pro dành cho nội dung, điều hướng và biểu mẫu. Cả hai phông đều có bộ ký tự tiếng Việt. Ở chiều rộng tối đa 43rem, tên trên bìa dùng `clamp(2.75rem, 12vw, 5.25rem)`.

## Layout

Các phần chính giới hạn ở 72rem, với lề ngang và khoảng cách dọc thay đổi theo chiều rộng. Bìa rộng tối đa 88rem. Từ 55rem trở xuống, ảnh và thông tin xếp dọc trong từng hồ sơ gia đình. Từ 43rem trở xuống, bìa, thông tin lễ, xác nhận và lời cảm ơn chuyển thành một cột, còn album chuyển từ bốn cột xuống hai.

## Shapes

Khung ảnh thường có tỷ lệ 2:3. Khung bìa và khung lời cảm ơn dùng tỷ lệ 4:5. Dùng vòm ở bìa, chân dung gia đình và khung giữa cụm ảnh lễ. Khung bìa có viền kép và một đường viền ngoài để gợi mép giấy in.

## Components

Các nút dùng nền mận ở phần sáng, nền hồng ở bìa và viền mận ở lịch. Nút nhạc và ngày lễ được đánh dấu bằng hình tròn. Ô nhập và danh sách chọn dùng nền giấy, viền mảnh và góc bo nhẹ. Khi điều hướng bằng bàn phím, viền chỉ báo dày 2px và cách mép 4px.
