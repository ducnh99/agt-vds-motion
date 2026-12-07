# VDS Motion — Agent-Executable Setup Guide

Tài liệu này được thiết kế để **bất kỳ AI Agent nào** (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, hoặc **Generic AI Agent**) có thể đọc trực tiếp và tự động cài đặt toàn bộ môi trường chạy **VDS Motion** + **Video Production Engine** cho người dùng mới tải mã nguồn về.

---

## Dành Cho Người Dùng Mới (1 Lệnh Duy Nhất)

Sau khi tải hoặc `git clone` dự án về máy, hãy mở thư mục gốc dự án trong công cụ AI của bạn (**Antigravity**, **Claude Code**, **OpenAI Codex**, Cursor, v.v.) và gửi đúng câu sau:

> `Hãy đọc file SETUP.md và kiểm tra, cài đặt toàn bộ môi trường cần thiết để chạy VDS Motion trên máy này giúp tôi.`

---

## Quy Tắc An Toàn Cho AI Agent Khi Thực Hiện Cài Đặt

1. **Không phá hủy môi trường có sẵn**: Kiểm tra trước khi cài; nếu công cụ đã có và đạt phiên bản yêu cầu thì bỏ qua.
2. **Không dùng API AI trả phí**: Toàn bộ hệ thống (Remotion, FFmpeg, VieNeu-TTS, VDS Motion Web Studio) chạy 100% local & miễn phí.
3. **Không làm hỏng FFmpeg nội bộ của Remotion**: Chỉ cài FFmpeg global vào `PATH` hệ thống.
4. **Trung thực khi báo cáo**: Chỉ đánh dấu bước nào là **Hoàn tất** sau khi thực sự chạy lệnh kiểm tra và nhận mã thoát `0`. Nếu thiếu quyền admin/internet hoặc cần người dùng mở lại terminal để nhận `PATH` mới, hãy báo rõ.

---

## Checklist Cài Đặt Tự Động (6 Bước)

### Bước 1 — Kiểm tra Node.js, npm & Git
Chạy kiểm tra:
```bash
node -v
npm -v
git --version
```
- **Yêu cầu**: `Node.js >= 20.x` (khuyên dùng 20 LTS hoặc 22 LTS) và `npm >= 10`.
- Nếu chưa có Node.js, đề nghị cài qua `winget install OpenJS.NodeJS.LTS` (Windows), `brew install node` (macOS), hoặc NodeSource/nvm (Linux), sau đó mở lại terminal.

---

### Bước 2 — Kiểm tra & Cài đặt FFmpeg + FFprobe (Global)
Chạy kiểm tra:
```bash
ffmpeg -version
ffprobe -version
```
- Nếu đã có cả `ffmpeg` và `ffprobe`, chuyển sang Bước 3.
- Nếu chưa có:
  - **Windows**: `winget install Gyan.FFmpeg` (hoặc `scoop install ffmpeg`). Sau khi cài, cập nhật `PATH` hoặc mở lại terminal rồi kiểm tra lại `ffmpeg -version` và `ffprobe -version`.
  - **macOS**: `brew install ffmpeg`
  - **Linux (Ubuntu/Debian)**: `sudo apt-get update && sudo apt-get install -y ffmpeg`

---

### Bước 3 — Cài đặt Dependencies cho Video Engine & VDS Motion Studio
Chạy từ thư mục gốc dự án:
```bash
npm install
npm run studio:install
```
- `npm install`: cài Remotion, React, TypeScript, D3-geo, TopoJSON, Zod, Vitest, ESLint cho Video Production Engine.
- `npm run studio:install`: cài tách biệt dependencies cho giao diện web & local backend trong `studio/` (Express, Chokidar, Vite, Tailwind CSS, React).

---

### Bước 4 — Cài đặt Giọng Đọc Tiếng Việt Miền Bắc Offline (`VieNeu-TTS`)
Kiểm tra Python (`>= 3.10`, khuyên dùng `3.11` hoặc `3.12`):
```bash
python --version
```
Nếu đã có thư mục `.venv-vieneu` và lệnh kiểm tra chạy thành công, bỏ qua bước tạo mới:
- **Windows (PowerShell)**:
  ```powershell
  python -m venv .venv-vieneu
  .\.venv-vieneu\Scripts\python.exe -m pip install --upgrade pip
  .\.venv-vieneu\Scripts\python.exe -m pip install vieneu
  npm run vieneu:voices
  ```
- **macOS / Linux**:
  ```bash
  python3 -m venv .venv-vieneu
  ./.venv-vieneu/bin/python -m pip install --upgrade pip
  ./.venv-vieneu/bin/python -m pip install vieneu
  ./.venv-vieneu/bin/python scripts/vieneu_worker.py --list-voices
  ```
- **Xác minh**: Output cần hiển thị danh sách giọng đọc miền Bắc (bao gồm giọng mặc định **`Thanh Bình`**).
- *Lưu ý*: Lần đầu chạy `vieneu` sẽ tự tải model Apache-2.0 về cache local (không cần API key). Nếu máy người dùng chưa cài Python hoặc không đủ dung lượng đĩa, báo rõ cho người dùng và tiếp tục sang Bước 5 (Web Studio và Render video vẫn hoạt động bình thường).

---

### Bước 5 — Chạy Bộ Kiểm Tra Sức Khỏe Toàn Hệ Thống
Chạy lần lượt các lệnh sau để xác nhận 0 lỗi:
```bash
npm run typecheck
npm run validate:episodes
npm run test
npm --prefix studio run typecheck
npm --prefix studio run build
```
- Tất cả lệnh trên cần trả về mã thoát `0`.

---

### Bước 6 — Khởi Chạy VDS Motion & Xác Minh
Khởi chạy bằng 1 lệnh duy nhất (tự động mở trình duyệt tại `http://localhost:3001`):
```bash
npm start
```
Hoặc người dùng chỉ cần **nhấp đúp (double-click)** trực tiếp vào file khởi chạy ở thư mục gốc:
- **Windows**: `START.bat`
- **macOS**: `START.command`
- **Linux / Git Bash**: `./start.sh`
- **Web UI (VDS Motion)**: `http://localhost:3001`
- **Local Backend API**: `http://localhost:3002` (kiểm tra nhanh `GET http://127.0.0.1:3002/api/health` trả về `{"ok": true, ...}`).

---

## Hướng Dẫn Kết Nối Theo Từng AI Agent

Không cần API key hay cấu hình mạng bổ sung — mọi AI Agent giao tiếp với **VDS Motion** thông qua hệ thống file trong `studio-projects/<project-id>/`:

| AI Agent | Entrypoint tự động đọc | Ghi chú sử dụng |
| --- | --- | --- |
| **Google Antigravity** *(mặc định)* | `AGENTS.md` + `.agents/skills/*` | Mở thư mục dự án trong Antigravity. Trên web VDS Motion, tạo dự án → bấm **Copy hướng dẫn cho Antigravity** → dán vào chat. |
| **Claude Code** | `CLAUDE.md` → `AGENTS.md` + `docs/production/PRODUCTION_PROTOCOL.md` | Chạy `claude` tại thư mục gốc dự án. Trên web VDS Motion chọn Agent **Claude Code** → copy hướng dẫn dán vào chat. |
| **OpenAI Codex** | `AGENTS.md` + `docs/production/PRODUCTION_PROTOCOL.md` | Mở dự án bằng Codex CLI/App. Trên web VDS Motion chọn Agent **OpenAI Codex** → copy hướng dẫn dán vào chat. |
| **AI Agent khác** | `docs/production/PRODUCTION_PROTOCOL.md` | Chọn **Other AI Agent** trên web VDS Motion → copy hướng dẫn (đã đính kèm sẵn đường dẫn protocol & file dự án) dán vào chat. |

---

## Mẫu Báo Cáo Sau Khi Cài Đặt (Dành Cho AI Agent)

Sau khi hoàn tất 6 bước, AI Agent hãy báo cáo ngắn gọn cho người dùng:
1. Phiên bản thực tế của **Node.js**, **npm**, **FFmpeg / FFprobe**, **Python** và **VieNeu-TTS**.
2. Kết quả chạy `typecheck`, `validate:episodes`, `test`, và `studio build`.
3. Xác nhận **VDS Motion** đã sẵn sàng tại `http://localhost:3001` (chạy bằng `npm start`).
4. Các bước còn thiếu (nếu có) cần người dùng tự thao tác.
