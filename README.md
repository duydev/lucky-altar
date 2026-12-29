# Lucky Altar (Bàn thờ pixel)

[English](README.en.md)

Bàn thờ Thần Tài - Ông Địa pixel art, làm cho vui: thắp nhang, gõ mõ, lạy, xin quẻ, rung chuông, tích công đức. Chơi trên trình duyệt hoặc để nổi trên màn hình máy tính như một widget.

**Chơi thử:** https://lucky-altar.pages.dev

![Bàn thờ pixel](web/og.png)

- Không quảng cáo, không tài khoản, không server. Điểm lưu ngay trên máy bạn.
- Bản web là HTML, CSS, JavaScript thuần, không cần bước build.
- Bản desktop dùng [Tauri 2](https://tauri.app), nhúng lại chính bản web.

## Bản desktop

- **Kéo:** nắm chỗ nào trên bàn thờ cũng được.
- **Hàng nút:** hiện khi đưa chuột vào. Đinh ghim bật/tắt luôn nổi trên cùng, +/− đổi cỡ, X ẩn xuống khay.
- **Cài đặt:** nhấp phải vào bàn thờ để bật/tắt luôn nổi trên cùng, khởi động cùng máy và tự tìm bản mới (mỗi ngày hỏi GitHub một lần).
- **Khay hệ thống:** nhấp trái để gọi bàn thờ lên; nhấp phải để mở menu, đổi nền trong suốt, xem giới thiệu hoặc thoát.

**Tải về:** [bản mới nhất](https://github.com/duydev/lucky-altar/releases/latest) cho Windows, Ubuntu/Linux và macOS.

Đã dùng thử kỹ trên Windows 10. Trên Linux và macOS mới kiểm tra tự động là app mở được, nên rất cần người dùng hai hệ này [báo kết quả](https://github.com/duydev/lucky-altar/issues).

## Chạy từ mã nguồn

Bản web cần [Node.js](https://nodejs.org) 22 trở lên:

```sh
npm start
```

Mở http://localhost:8000. Lệnh này không cần `npm install`.

Bản desktop cần [Rust](https://rustup.rs) và [thư viện hệ thống của Tauri](https://tauri.app/start/prerequisites/):

```sh
cargo run --release --manifest-path src-tauri/Cargo.toml
```

## Cấu trúc

| Thư mục      | Nội dung                                        |
| ------------ | ----------------------------------------------- |
| `web/`       | Trò chơi, cũng là thư mục được xuất bản lên web |
| `src-tauri/` | Cửa sổ desktop, viết bằng Rust                  |
| `source/`    | Ảnh gốc cỡ lớn, dùng để tạo sprite              |
| `tools/`     | Server chạy thử và script tạo sprite            |
| `tests/`     | Test cho phần JavaScript                        |
| `packaging/` | File đi kèm bản phát hành                       |

Chi tiết hơn: [kiến trúc](docs/ARCHITECTURE.md), [bảng màu](docs/design/palette.md), [cách phát hành](docs/RELEASING.md), [lịch sử thay đổi](CHANGELOG.md).

## Đóng góp

Thêm quẻ, sửa lời, vẽ đồ mới hay báo lỗi đều được. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

[MIT](LICENSE). Ảnh gốc trong `source/` được tạo bằng ChatGPT rồi chuẩn hoá bằng script trong repo. Font [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) tải từ Google Fonts, theo giấy phép riêng (SIL OFL). Bản desktop có kèm các thư viện mã nguồn mở khác; danh sách và giấy phép nằm trong file `THIRD_PARTY_LICENSES.txt` của mỗi bản phát hành.
