// Gắn Google Analytics 4 vào site Framer (cuối <head>) rồi publish.
//   FRAMER_PROJECT=<link project> FRAMER_API_KEY=<key> GA_ID=G-XXXXXXXXXX node framer/analytics.mjs
import { connect } from 'framer-api';

const { FRAMER_PROJECT, FRAMER_API_KEY, GA_ID } = process.env;
if (!FRAMER_PROJECT || !FRAMER_API_KEY || !/^G-[A-Z0-9]+$/.test(GA_ID ?? '')) throw new Error('Thiếu FRAMER_PROJECT, FRAMER_API_KEY hoặc GA_ID dạng G-XXXX');

const html = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GA_ID}');
</script>`;

const framer = await connect(FRAMER_PROJECT, FRAMER_API_KEY);
try {
  await framer.setCustomCode({ html, location: 'headEnd' });
  console.log('customCode', JSON.stringify(await framer.getCustomCode()).slice(0, 300));
  const { hostnames } = await framer.publish();
  console.log('published', hostnames.map((h) => h.hostname ?? h).join(', '));
} finally {
  await framer.disconnect();
}
