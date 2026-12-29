# Đóng góp / Contributing

Viết issue và pull request bằng tiếng Việt hoặc tiếng Anh đều được. _Issues and pull requests are welcome in Vietnamese or English._

## Việc dễ bắt đầu

- **Thêm quẻ, lời thoại hoặc món đồ:** chỉ cần sửa `web/js/content.js`. Thêm quẻ mới vào **cuối** danh sách, vì bản lưu của người chơi nhớ quẻ theo số thứ tự.
- **Báo lỗi trên Linux hoặc macOS:** hai hệ này chưa được chạy thử nhiều.

## Trước khi gửi pull request

```sh
npm install
npm run check      # định dạng, lint, test phần JavaScript
npm run format     # tự sửa định dạng
```

Nếu có sửa `src-tauri/`:

```sh
cd src-tauri
cargo fmt
cargo clippy --all-targets -- -D warnings
cargo test
```

Khi gửi đóng góp, bạn đồng ý phát hành phần đó theo [giấy phép MIT](LICENSE) của dự án và tuân theo [quy tắc ứng xử](CODE_OF_CONDUCT.md).

Thay đổi người chơi nhìn thấy được thì ghi một dòng vào mục Unreleased của [CHANGELOG.md](CHANGELOG.md).

## Quy ước

- Chữ người chơi nhìn thấy: tiếng Việt đời thường, nhẹ nhàng, ai đọc cũng hiểu. Không giễu cợt tín ngưỡng.
- Tên biến, chú thích trong code: tiếng Anh.
- Bản web không có bước build và không thêm thư viện chạy kèm.
- Bản web và bản desktop dùng chung code. Chỗ nào khác nhau thì đặt trong `web/js/platform/`.
- Đừng đổi tên các trường trong `web/js/state.js`: đó là định dạng bản lưu của người chơi.

## Hình vẽ

| Thuộc tính | Quy chuẩn                                      |
| ---------- | ---------------------------------------------- |
| Khung cảnh | 320 × 320 px                                   |
| Icon       | 24 × 24 px                                     |
| Màu        | Trong [bảng màu chung](docs/design/palette.md) |
| Định dạng  | PNG RGBA, nền trong suốt                       |
| Hiệu ứng   | Khói, lửa, hào quang và chữ vẽ bằng code       |

Đặt ảnh lớn vào `source/`, khai báo trong `SPRITES` của `tools/build_sprites.py`, rồi chạy:

```sh
pip install -r tools/requirements.txt
python tools/build_sprites.py
```

Chỉ gửi hình bạn tự làm hoặc có quyền chia sẻ theo giấy phép MIT.
