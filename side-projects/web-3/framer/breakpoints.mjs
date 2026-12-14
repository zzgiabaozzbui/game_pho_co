// Thêm breakpoint Tablet/Phone cho trang chủ Framer (chỉ có Desktop 1200 thì Framer xuất viewport width=1200,
// điện thoại sẽ thấy bản desktop thu nhỏ). Breakpoint mới nhân bản frame Desktop (cùng code component), rồi publish.
//   FRAMER_PROJECT=<link project> FRAMER_API_KEY=<key> node framer/breakpoints.mjs
import { connect } from 'framer-api';

const framer = await connect(process.env.FRAMER_PROJECT, process.env.FRAMER_API_KEY);
try {
  const [home] = (await framer.getNodesWithType('WebPageNode')).filter((p) => p.path === '/');
  const frames = await home.getChildren();
  const primary = frames.find((f) => f.isPrimaryBreakpoint) ?? frames[0];
  const names = frames.map((f) => f.name);
  console.log('breakpoints hiện có', names.join(', '), '| primary', primary.name, primary.width);
  for (const bp of [{ name: 'Tablet', width: 810 }, { name: 'Phone', width: 390 }]) {
    if (names.includes(bp.name)) continue;
    const node = await home.addBreakpoint(primary.id, bp);
    console.log('đã thêm', node.name, node.width);
  }
  const { hostnames } = await framer.publish();
  console.log('published', hostnames.map((h) => h.hostname ?? h).join(', '));
} finally {
  await framer.disconnect();
}
