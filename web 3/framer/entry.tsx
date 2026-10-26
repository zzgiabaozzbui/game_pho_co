// Bản đóng gói 1 file cho Framer Embed: render đúng trang chính của web 3.
import { createRoot } from 'react-dom/client';
import App from '@/app/page';

createRoot(document.getElementById('root')!).render(<App />);
