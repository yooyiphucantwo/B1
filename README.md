# Khánh Vy — Trải nghiệm sinh nhật 3D

Bản dựng nền tảng (Build 1/3) của trải nghiệm kể chuyện 3D dành cho Khánh Vy.

## Công nghệ

- Three.js 0.187.0: dựng và hiển thị thế giới 3D.
- Cannon-es 0.20.0: vật lý cơ bản, trọng lực và va chạm.
- Vite 8.4.5: máy chủ phát triển và đóng gói tệp tĩnh.
- HTML/CSS: lớp giao diện tiếng Việt.
- GitHub Pages: nơi lưu trữ bản build tĩnh; không cần backend và không cần GitHub Actions.

## Yêu cầu môi trường

- Node.js 20.19+ hoặc 22.12+ (khuyến nghị Node.js 22 LTS).
- npm 10+.
- Trình duyệt desktop hỗ trợ WebGL và Pointer Lock.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Nhấn **Bắt đầu khám phá** để khóa chuột vào khung trò chơi.

## Đóng gói GitHub Pages

```bash
npm install
npm run test
npm run build
```

Vite sẽ tạo thư mục `docs/`. Đưa cả mã nguồn và thư mục `docs/` lên nhánh `main`, sau đó:

1. Mở **Settings → Pages** trong repository.
2. Chọn **Deploy from a branch**.
3. Chọn nhánh `main` và thư mục `/docs`.
4. Lưu cấu hình. Không tạo workflow GitHub Actions.

`base: './'` trong `vite.config.js` giúp các tài nguyên dùng đường dẫn tương đối khi chạy ở GitHub Pages dạng `/<ten-repository>/`.

## Điều khiển

- **W / A / S / D** hoặc phím mũi tên: di chuyển.
- **Chuột**: quan sát.
- **Space**: nhảy.
- **E**: tương tác khi tâm ngắm hướng vào vật thể có thể tương tác.
- **Esc**: thả chuột; nhấn lại vào khung trò chơi để tiếp tục điều khiển.

## Đồng hồ trong game

- Bắt đầu lúc **23:00:00, Chủ Nhật 24/01/2027**.
- Tốc độ: **2,5 giây trong game / 1 giây thực**.
- Đồng hồ chỉ chạy sau khi người chơi bắt đầu trải nghiệm.

## Cấu trúc thư mục

```text
.
├── public/
│   └── assets/
│       ├── models/       # Mô hình .glb/.gltf
│       ├── textures/     # Texture PBR
│       ├── videos/       # Video local (mp4/webm)
│       ├── audio/        # Âm thanh local
│       └── images/       # Ảnh, poster, UI art
├── src/
│   ├── game/
│   │   ├── core/         # Game clock, input, physics, asset loaders
│   │   ├── systems/      # Raycaster và hệ thống tương tác
│   │   ├── ui/           # Giao diện tiếng Việt
│   │   └── world/        # Nhà, nhà kho, môi trường, ánh sáng
│   ├── main.js
│   └── style.css
├── docs/                 # Được tạo bởi npm run build; GitHub Pages publish từ đây
├── tests/                # Kiểm thử đồng hồ game
├── BUILD_1_STATUS.md
├── index.html
├── package.json
└── vite.config.js
```

Tệp `happy-birthday-to-you.m4a` đã được đặt tại `public/assets/audio/` và sẽ được sao chép sang bản build. Build 1 chưa tự phát tệp này.

## Phạm vi và giới hạn của Build 1

- Nhà một tầng có phòng khách, hai phòng ngủ, phòng tắm và bếp; nhà kho nằm ngoài nhà.
- Hình học hiện tại là blockout procedural bằng Three.js để kiểm tra bố cục, va chạm và luồng di chuyển. Đây chưa phải bộ model GLB/PBR hoàn thiện.
- Điều khiển là góc nhìn thứ nhất; camera và input được tách module để có thể bổ sung chế độ góc nhìn thứ ba.
- Các tương tác mẫu hiện phản hồi bằng thông báo tiếng Việt. Nội dung TV, điện thoại mô phỏng, NPC và sự kiện cốt truyện chưa thuộc Build 1.
- Môi trường thị giác giới hạn quanh bán kính 20 m; vòng biên vật lý ngăn người chơi đi quá xa.

## Ghi chú kiến trúc

Các hệ thống gameplay được ghép tại `src/game/Game.js`. Không đặt logic nghiệp vụ vào DOM hoặc vào các mesh riêng lẻ. Các tương tác phát sự kiện `game:interaction`; có thể thay phần thông báo bằng các system chuyên biệt mà không cần viết lại raycaster.
