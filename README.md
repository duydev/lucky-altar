# Bàn thờ pixel - mã nguồn và asset

- `web/`: bản web tĩnh, không server, không build. Chạy thử: `python3 -m http.server -d web`.
- `source/`: ảnh gốc đã chốt (tạo bằng AI).
- `references/`: ảnh concept và các bản nháp, không dùng trong app.
- `tools/build_sprites.py`: chuẩn hoá ảnh gốc thành sprite (cần Pillow, numpy):
  `python3 tools/build_sprites.py source web/sprites`
