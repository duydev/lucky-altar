# Phát hành

## Web

Cloudflare Pages tự xuất bản thư mục `web/` mỗi khi `main` có commit mới. Không có lệnh build. Nếu dùng tên miền khác, sửa các URL trong `web/index.html`.

## Desktop

1. Sửa phiên bản ở `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` và `package.json`, rồi chạy `cargo check` trong `src-tauri/` để cập nhật `Cargo.lock`.
2. Ghi thay đổi vào `CHANGELOG.md` và commit.
3. Gắn tag trùng phiên bản và push:

   ```sh
   git tag v0.1.0
   git push origin v0.1.0
   ```

[Workflow Desktop](../.github/workflows/desktop.yml) sẽ build và tạo GitHub Release với các gói:

| Hệ điều hành                   | Gói         |
| ------------------------------ | ----------- |
| Windows                        | `.zip`      |
| Ubuntu, Debian                 | `.deb`      |
| Linux khác                     | `.AppImage` |
| macOS (Intel và Apple Silicon) | `.dmg`      |

Muốn thử mà chưa phát hành thì bấm **Run workflow** trong tab Actions, hoặc push lên nhánh `ci/...`, rồi lấy file ở mục Artifacts.

Các gói chưa có chữ ký số nên Windows và macOS sẽ cảnh báo khi mở lần đầu. Cách mở nằm trong [ghi chú phát hành](../packaging/release-notes.md).
