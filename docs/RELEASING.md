# Phát hành

## Web

Cloudflare Pages tự xuất bản thư mục `web/` mỗi khi `main` có commit mới. Lệnh build duy nhất là `node tools/stamp.js`, ghi mã commit vào `web/js/build.js` để hiện ở chân trang. Nếu dùng tên miền khác, sửa các URL trong `web/index.html`.

## Desktop

Số phiên bản theo [Semantic Versioning](https://semver.org/lang/vi/):

| Tăng    | Khi nào                                 | Ví dụ         |
| ------- | --------------------------------------- | ------------- |
| `patch` | Sửa lỗi, sửa chữ                        | 0.1.0 → 0.1.1 |
| `minor` | Thêm quẻ, đồ, tính năng                 | 0.1.1 → 0.2.0 |
| `major` | Thay đổi làm bản lưu cũ không dùng được | 0.2.0 → 1.0.0 |

Trong lúc làm, ghi thay đổi vào mục **Unreleased** của [CHANGELOG.md](../CHANGELOG.md). Khi phát hành:

```sh
npm run version:bump -- minor
git commit -am "Release v0.2.0"
git tag v0.2.0
git push origin main v0.2.0
```

Lệnh đầu tiên đổi số phiên bản ở mọi file và chuyển mục Unreleased thành phiên bản mới, rồi in ra các lệnh tiếp theo. [Workflow Desktop](../.github/workflows/desktop.yml) build và tạo GitHub Release. Phiên bản như `0.3.0-beta.1` thành bản thử nghiệm, app đã cài sẽ không tự cập nhật lên đó.

| Gói                           | Tự cập nhật                           |
| ----------------------------- | ------------------------------------- |
| Windows `-setup.exe`          | Có                                    |
| Linux `.AppImage`             | Có                                    |
| macOS `.dmg`                  | Có                                    |
| Windows `.zip`, Ubuntu `.deb` | Chỉ báo có bản mới, người dùng tự tải |

Muốn thử mà chưa phát hành thì bấm **Run workflow** trong tab Actions, hoặc push lên nhánh `ci/...`, rồi lấy file ở mục Artifacts.

## Khoá ký bản cập nhật

App chỉ cài bản cập nhật được ký bằng khoá của dự án. Làm **một lần** trước bản phát hành đầu tiên:

1. Tạo khoá, đặt mật khẩu khi được hỏi:

   ```sh
   npx @tauri-apps/cli@2 signer generate -w ~/.tauri/lucky-altar.key
   ```

2. Chép nội dung `~/.tauri/lucky-altar.key.pub` vào `plugins.updater.pubkey` trong `src-tauri/tauri.conf.json` và commit. Đây là khoá công khai.
3. Trong repo, vào **Settings → Secrets and variables → Actions**, thêm hai secret:
   - `TAURI_SIGNING_PRIVATE_KEY`: nội dung file `~/.tauri/lucky-altar.key`
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: mật khẩu vừa đặt

**Cất khoá bí mật và mật khẩu ở nơi an toàn, đừng commit.** Mất khoá thì các app đã cài không cập nhật được nữa, người dùng phải tự tải bản mới. Lộ khoá thì người khác có thể ký bản cập nhật giả.

Khoá này khác với chữ ký số của Windows và macOS. Các gói chưa có chữ ký số nên vẫn bị cảnh báo khi mở lần đầu, xem [ghi chú phát hành](../packaging/release-notes.md).
