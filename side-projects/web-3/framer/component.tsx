// Entry cho Framer Code Component: trang chính web 3 + CSS Tailwind (chèn lúc đóng gói).
import App from '@/app/page';

declare const __TAILWIND_CSS__: string;

export function FramerRoot() {
  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `@import url('https://fonts.googleapis.com/css2?family=VT323&subset=vietnamese&display=swap');\n${__TAILWIND_CSS__}\nhtml{scroll-behavior:smooth}`,
        }}
      />
      <div className="antialiased font-pixel">
        <App />
      </div>
    </>
  );
}
