# Math Family – Nhiệm vụ cùng Bố

Website game giáo dục Toán lớp 9 (GDPT 2018 – chủ đề *Giải bài toán bằng cách lập hệ phương trình bậc nhất hai ẩn*) xây dựng bằng React 19, TypeScript, Vite, Tailwind CSS v4, Motion, KaTeX và Express backend tích hợp Google Gemini API (`@google/genai`).

## 1. Cấu trúc triển khai độc lập

- `package.json` đặt tại thư mục gốc dự án (yêu cầu Node.js `>=22.18.0`, xem `.node-version`).
- `server.ts`: Express server phục vụ API (`/api/ai-status`, `/api/ask-dad`, `/api/practice-question`) và phục vụ giao diện từ `dist/` ở môi trường production trên cổng `process.env.PORT || 3000`.
- `src/`: Mã nguồn React SPA và tài nguyên hình ảnh tại `src/assets/images/`.
- `.env.example`: Mẫu biến môi trường (`GEMINI_API_KEY`, `NODE_ENV`, `APP_URL`). Không đưa API key thật vào mã nguồn công khai.

## 2. Chạy và kiểm tra cục bộ

```bash
npm install
npm run lint
npm run build
NODE_ENV=production npm start
```

Môi trường phát triển (Vite middleware + Express tại cổng `3000`):

```bash
npm run dev
```

## 3. Hướng dẫn đưa mã nguồn lên GitHub

1. Tải toàn bộ mã nguồn dự án dưới dạng ZIP và giải nén sao cho file `package.json` nằm trực tiếp ở thư mục gốc của thư mục dự án (không lồng thêm thư mục cha dư thừa).
2. Đẩy toàn bộ các tệp và thư mục (`package.json`, `server.ts`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.env.example`, `.gitignore`, `.node-version`, `render.yaml`, `src/`, `public/`, `README.md`) lên nhánh `main` của repository GitHub của bạn:
   ```bash
   git add .
   git commit -m "Deploy Math Family full source"
   git push -u origin main
   ```

## 4. Hướng dẫn deploy lên Render (Web Service)

Vì ứng dụng có backend Express phục vụ API Gemini (`/api/ask-dad`, `/api/practice-question`), hãy tạo **Web Service** trên Render:

- **Branch:** `main`
- **Root Directory:** để **trống**
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `GEMINI_API_KEY` = *(API Key Gemini của bạn)*
