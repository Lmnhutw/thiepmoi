---
name: "Thiệp báo hỷ Quốc Khánh & Thu Trang"
description: "Thiệp báo hỷ với nền Mint Candy, chữ xanh khuynh diệp và giấy ngà."
colors:
  primary: "#556255"
  on-primary: "#FFFFFF"
  primary-container: "#E1EFDE"
  on-primary-container: "#273328"
  secondary: "#5B6059"
  accent: "#879486"
  surface: "#FBF9F6"
  surface-low: "#F6F3F1"
  surface-lowest: "#FFFFFF"
  on-surface: "#1B1C1B"
  outline: "#747872"
  outline-variant: "#C4C8C0"
typography:
  cover-name:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.75rem, 2.35vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-.02em"
  cover-copy:
    fontFamily: "Raleway, sans-serif"
  cover-date:
    fontFamily: "Red Hat Mono, monospace"
    fontWeight: 500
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
  control: ".5rem"
  round: "50%"
  cover-arch: "50% 50% 0 0 / 40% 40% 0 0"
spacing:
  gutter: "clamp(1.125rem, 5vw, 4.25rem)"
  section: "clamp(3.5rem, 8vw, 7rem)"
components:
  action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: ".68rem 1.1rem"
  action-outline:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: ".68rem 1.1rem"
  music-toggle:
    backgroundColor: "{colors.surface-lowest}"
    textColor: "{colors.primary}"
    rounded: "{rounded.round}"
    size: "2.75rem"
  rsvp-field:
    backgroundColor: "{colors.surface-lowest}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: ".65rem .75rem"
  cover-frame:
    backgroundColor: "{colors.surface-lowest}"
    rounded: "{rounded.cover-arch}"
  calendar-date:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.round}"
    size: "2.15rem"
---

# Thiết kế thiệp báo hỷ

## Overview

Thiệp mở ra trên nền giấy xanh bạc hà, với chân dung cô dâu chú rể trong khung vòm và tên đầy đủ đặt hai bên. Một đường kẻ mảnh dẫn mắt đến ngày giờ, địa điểm và nút “Xem thư mời”.

## Colors

Mint Candy tạo nền phong bì, bìa thiệp và lời cảm ơn. Xanh khuynh diệp dành cho tiêu đề, khung vòm và nút chính. Nền giấy ngà, giấy ngà trầm và trắng chia các lớp nội dung. Xanh sage và xám xanh dành cho viền, đường kẻ và chữ phụ.

## Typography

Trên bìa, Playfair Display dành cho tên, Raleway cho lời mời, thứ trong tuần và địa điểm, Red Hat Mono cho chữ số. Các phần bên dưới dùng Cormorant Garamond Variable cho tiêu đề và Be Vietnam Pro cho nội dung và biểu mẫu. Các phông chữ được phục vụ cùng trang.

## Layout

Các phần chính giới hạn ở 72rem và nội dung bìa ở 90rem. Phần giới thiệu hai gia đình giới hạn ở 64rem, đặt ảnh trên thông tin trong hai cột và xếp các hồ sơ thành một cột từ 37rem trở xuống. Phần Lễ Báo Hỷ mở bằng bộ đếm ngược và ảnh minh họa toàn chiều rộng. Khung thông tin và lịch nằm chồng lên chân ảnh. Từ 43rem trở xuống, ngày giờ và địa điểm trên bìa xuống hai dòng, chân dung nằm trên hai tên. Màn hình ngang thấp dùng bố cục ba cột thu gọn. Khung thông tin lễ, xác nhận và lời cảm ơn chuyển thành một cột ở chiều rộng tối đa 43rem. Album trình bày ảnh dọc trên vòng xoay 3D và dùng lưới ảnh khi JavaScript không chạy.

## Shapes

Khung ảnh thường có tỷ lệ 2:3. Khung bìa và khung lời cảm ơn dùng tỷ lệ 4:5. Bìa dùng khung vòm có viền xanh mảnh và lót trắng quanh ảnh. Hai khung chân dung ở phần giới thiệu có tỷ lệ 10:9, bo góc và có lớp khung nghiêng ra ngoài.

## Components

Các nút chính dùng nền xanh khuynh diệp và chữ trắng, còn nút thêm vào lịch dùng viền xanh. Nút nhạc và ngày lễ được đánh dấu bằng hình tròn. Ô nhập và danh sách chọn dùng nền giấy, viền mảnh và góc bo 8px. Khi điều hướng bằng bàn phím, viền chỉ báo dày 2px và cách mép 4px.
