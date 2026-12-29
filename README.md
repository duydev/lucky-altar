# Bàn thờ pixel

Bàn thờ Thần Tài - Ông Địa vẽ pixel art: lạy, gõ mõ, thắp nhang, xin quẻ, rung chuông, tích công đức.

- `web/`: **thư mục xuất bản**. Trang tĩnh, không server, không build. Chạy thử: `python3 -m http.server -d web`.
- `source/`: ảnh gốc đã chốt (tạo bằng AI).
- `references/`: ảnh concept và các bản nháp, không dùng trong app.
- `tools/build_sprites.py`: chuẩn hoá ảnh gốc thành sprite (cần Pillow, numpy):
  `python3 tools/build_sprites.py source web/sprites`

## Deploy (Cloudflare Pages)

Nối repo này với Pages, để trống build command, output directory là `web`, rồi thêm custom domain.
