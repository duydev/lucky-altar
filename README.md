# Lucky Altar (Bàn thờ pixel)

Bàn thờ Thần Tài - Ông Địa pixel art 16-bit, làm cho vui: lạy, gõ mõ, thắp nhang, xin quẻ.

## Kế hoạch

1. **Asset:** tạo bằng ChatGPT, mỗi lượt 1-2 món, sau đó chuẩn hoá và ghép sprite.
2. **Web demo:** lạy, gõ mõ, thắp nhang, xin quẻ, điểm, chuông. Dữ liệu lưu trên máy.
3. **Desktop widget:** ưng demo thì bọc bằng Tauri thành cửa sổ nổi trên màn hình.

## Nguyên tắc

- Miễn phí, không cần server.
- Hình vẽ và lời quẻ của riêng mình. Quẻ pha chất dân dev.
- Nếu phát hành công khai: đổi bớt chi tiết, vì bố cục hiện rất sát bản tham khảo.

## Quy chuẩn asset

| Thuộc tính | Quy chuẩn |
| --- | --- |
| Canvas tổng thể | 256 × 256 px |
| Icon | 24 × 24 px |
| Phóng to | 2×, 3×, 4× (nearest neighbor) |
| Bảng màu | Tối đa 32 màu dùng chung ([palette](docs/design/palette.md)) |
| Định dạng | PNG RGBA, nền trong suốt |
| Hiệu ứng | Khói, lửa, hào quang và chữ làm bằng code |

## Trạng thái

Đã có ảnh concept: [docs/design/concept-v1.png](docs/design/concept-v1.png). Đây là bản duyệt mỹ thuật, chưa chuẩn hoá về lưới pixel và 32 màu, chưa phải sprite để dùng trong app.

Chưa có code.
