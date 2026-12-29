# Lucky Altar (Bàn thờ pixel)

Bàn thờ Thần Tài - Ông Địa pixel art 16-bit, làm cho vui: lạy, gõ mõ, thắp nhang, xin quẻ, rung chuông, tích công đức.

## Cấu trúc

- `web/`: **thư mục xuất bản**. Trang tĩnh, không server, không build. Chạy thử: `python3 -m http.server -d web`. Bước Tauri dùng thẳng thư mục này.
- `source/`: ảnh gốc đã chốt (tạo bằng ChatGPT).
- `references/`: ảnh concept và các bản nháp, không dùng trong app.
- `tools/build_sprites.py`: chuẩn hoá ảnh gốc thành sprite (cần Pillow, numpy):
  `python3 tools/build_sprites.py source web/sprites`
- `docs/design/`: ảnh concept đã duyệt và [bảng 32 màu](docs/design/palette.md).

## Bản desktop (Windows, macOS, Linux)

- Chạy thử: `cd desktop && npm ci && npm run dev` (cần Rust và [các thư viện Tauri yêu cầu](https://v2.tauri.app/start/prerequisites/)).
- Đóng gói bằng GitHub Actions: workflow **Desktop**, chạy khi bấm tay, gắn tag `desktop-v*` hoặc đẩy nhánh `desktop-build/*`. File cài nằm ở mục Artifacts của lần chạy.
- File cài **chưa ký số**. Windows: bấm *More info* rồi *Run anyway*. macOS: mở một lần, sau đó vào *System Settings > Privacy & Security* bấm *Open Anyway*.
- Cửa sổ nền trong suốt, kéo ở bảng điểm hoặc chỗ không có nút. Nút X ẩn xuống khay hệ thống (mở app lần nữa cũng hiện lại).
- Linux: trên Wayland, ghim trên cùng và nhớ vị trí có thể không hoạt động.
- Dữ liệu bản desktop lưu riêng, không đồng bộ với bản web.

## Kế hoạch

1. **Asset:** tạo bằng ChatGPT, sau đó chuẩn hoá và ghép sprite. Đã có.
2. **Web demo:** lạy, gõ mõ, thắp nhang, xin quẻ, điểm, chuông. Dữ liệu lưu trên máy. Đã có trong `web/`.
3. **Desktop widget:** bọc bằng Tauri thành cửa sổ nổi trên màn hình. Đã có trong `desktop/`, dùng chung mã `web/`.

## Nguyên tắc

- Miễn phí, không cần server.
- Hình vẽ và lời quẻ của riêng mình. Lời lẽ đời thường, ai đọc cũng hiểu.
- Nếu phát hành công khai: đổi bớt chi tiết, vì bố cục hiện rất sát bản tham khảo.

## Quy chuẩn asset

| Thuộc tính | Quy chuẩn |
| --- | --- |
| Canvas tổng thể | 320 × 320 px (web demo) |
| Icon | 24 × 24 px |
| Phóng to | Bội số nguyên (nearest neighbor) |
| Bảng màu | Tối đa 32 màu dùng chung ([palette](docs/design/palette.md)) |
| Định dạng | PNG RGBA, nền trong suốt |
| Hiệu ứng | Khói, lửa, hào quang và chữ làm bằng code |

## Deploy (Cloudflare Pages)

Chưa deploy. Khi làm: nối repo này với Pages, để trống build command, output directory là `web`, rồi thêm custom domain.
