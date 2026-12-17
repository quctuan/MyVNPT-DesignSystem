import { renderToString } from 'react-dom/server';
import App from './App';

// Smoke test: render toàn bộ showcase ở server để bắt lỗi runtime trong lúc render.
const html = renderToString(<App />);
const checks = [
  'Primary',
  'Chọn phương thức thanh toán',
  'Quản lý gói cước',
  'Xem tất cả',
];
for (const needle of checks) {
  if (!html.includes(needle)) {
    throw new Error(`Smoke render thiếu nội dung: ${needle}`);
  }
}
console.log(`smoke ok — rendered ${html.length} chars`);
