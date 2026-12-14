// Xem trạng thái code file KyHoaPhoNghe.tsx trên Framer (exports, lỗi typecheck/lint).
import { connect } from 'framer-api';
const framer = await connect(process.env.FRAMER_PROJECT, process.env.FRAMER_API_KEY);
try {
  for (let i = 0; i < 6; i++) {
    const f = (await framer.getCodeFiles()).find((x) => x.name === 'KyHoaPhoNghe.tsx');
    console.log('try', i, f ? `${f.content.length} chars, exports ${JSON.stringify(f.exports)}` : 'chưa có file');
    if (f?.exports.length) break;
    if (i === 5 && f) {
      for (const m of ['typecheck', 'lint']) {
        try { console.log(m, JSON.stringify(await (m === 'lint' ? f.lint?.() : f.typecheck?.()))?.slice(0, 1500)); } catch (e) { console.log(m, 'err', e.message); }
      }
      console.log('methods', Object.getOwnPropertyNames(Object.getPrototypeOf(f)).join(', '));
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
} finally {
  await framer.disconnect();
}
