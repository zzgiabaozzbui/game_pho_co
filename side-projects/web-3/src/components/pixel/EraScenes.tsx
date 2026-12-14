// S4: cảnh pixel "xưa ↔ nay" cho thanh kéo so sánh.
import { PixelThapRua } from '@/components/pixel/LandmarkSprites';

const PIXEL = { imageRendering: 'pixelated', shapeRendering: 'crispEdges' } as const;
const O = '#252B36';

type R = [x: number, y: number, w: number, h: number, fill: string];
const Rects = ({ items }: { items: R[] }) => (
  <>
    {items.map(([x, y, w, h, fill], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
    ))}
  </>
);

// Nhà ống mặt tiền hẹp, mái ngói nghiêng ra phố (Nhân Dân, ZNews); biển hiệu treo dọc là nét trang trí.
const LowHouse = ({ x, wall }: { x: number; wall: string }) => (
  <Rects
    items={[
      [x - 4, 52, 64, 6, O], [x - 2, 46, 60, 6, '#6B4A3A'], [x, 42, 56, 4, O], [x + 2, 43, 52, 2, '#8C6450'],
      [x - 4, 52, 64, 2, '#4E3428'], [x, 58, 56, 46, O], [x + 2, 58, 52, 44, wall],
      // cửa bức bàn
      [x + 8, 70, 40, 32, O], [x + 10, 72, 36, 30, '#7A4E2A'],
      ...[0, 1, 2, 3].map((i): R => [x + 10 + i * 9, 72, 1, 30, '#5A3820']),
      // biển hiệu dọc
      [x + 3, 60, 6, 22, O], [x + 4, 61, 4, 20, '#C94C3A'], [x + 5, 64, 2, 2, '#F4C95D'], [x + 5, 70, 2, 2, '#F4C95D'], [x + 5, 76, 2, 2, '#F4C95D'],
    ]}
  />
);

export const HangBacXua = () => (
  <svg viewBox="0 0 200 120" className="w-full h-auto block" style={PIXEL} role="img" aria-label="Phố Hàng Bạc khoảng năm 1900: nhà ống thấp mái ngói, cửa gỗ, biển hiệu treo dọc">
    <rect width="200" height="120" fill="#E8D9B5" />
    <Rects items={[[0, 104, 200, 16, '#B9A27A'], [0, 104, 200, 2, '#8C7650']]} />
    <LowHouse x={6} wall="#E8E0C8" />
    <LowHouse x={72} wall="#DCCFA8" />
    <LowHouse x={138} wall="#E8E0C8" />
    {/* người gánh hàng */}
    <Rects items={[[96, 86, 6, 6, '#C9A27A'], [92, 84, 14, 3, '#C9B27A'], [95, 92, 8, 12, '#5A5048'], [82, 96, 34, 2, '#8B5A2B'], [80, 98, 6, 6, '#6B4A3A'], [112, 98, 6, 6, '#6B4A3A']]} />
  </svg>
);

// Nhà ống nhiều tầng, ban công, biển hiệu ngang.
const TallHouse = ({ x, wall, floors, sign }: { x: number; wall: string; floors: number; sign: string }) => {
  const top = 104 - floors * 18 - 4;
  return (
    <>
      <Rects
        items={[
          [x, top, 60, 104 - top, O], [x + 2, top + 2, 56, 102 - top, wall], [x - 2, top, 64, 3, O],
          ...Array.from({ length: floors - 1 }, (_, f): R[] => {
            const y = top + 6 + f * 18;
            return [
              [x + 8, y, 14, 10, O], [x + 9, y + 1, 12, 8, '#75C9C3'], [x + 38, y, 14, 10, O], [x + 39, y + 1, 12, 8, '#75C9C3'],
              [x + 4, y + 11, 52, 2, O], [x + 4, y + 9, 2, 2, O], [x + 54, y + 9, 2, 2, O],
            ];
          }).flat(),
          // tầng trệt: cửa hàng
          [x + 4, 80, 52, 24, O], [x + 6, 82, 48, 22, '#F4C95D'], [x + 8, 84, 44, 14, '#FFF1D0'],
          ...[0, 1, 2, 3, 4].map((i): R => [x + 11 + i * 9, 88, 4, 4, '#9AA3B0']),
          [x + 2, 70, 56, 9, O], [x + 3, 71, 54, 7, '#C94C3A'],
        ]}
      />
      <text x={x + 30} y={77} textAnchor="middle" fontSize="6" fontFamily="monospace" fontWeight="bold" fill="#FFF1D0">{sign}</text>
    </>
  );
};

export const HangBacNay = () => (
  <svg viewBox="0 0 200 120" className="w-full h-auto block" style={PIXEL} role="img" aria-label="Phố Hàng Bạc hôm nay: nhà cổ mái ngói xen nhà nhiều tầng, cửa hàng vàng bạc, xe máy">
    <rect width="200" height="120" fill="#BFE3F0" />
    <Rects items={[[0, 104, 200, 16, '#7C8594'], [0, 104, 200, 2, '#5B6472'], [0, 112, 200, 1, '#FFF1D0']]} />
    <TallHouse x={4} wall="#F4C95D" floors={4} sign="VÀNG BẠC" />
    <LowHouse x={72} wall="#DCCFA8" />
    <TallHouse x={136} wall="#E5A93C" floors={3} sign="KIM HOÀN" />
    {/* dây điện + xe máy */}
    <Rects items={[[0, 20, 200, 1, O], [0, 24, 200, 1, '#45424F'], [30, 106, 22, 6, '#C94C3A'], [28, 110, 6, 6, O], [48, 110, 6, 6, O], [36, 100, 8, 6, '#3A3542'], [150, 106, 22, 6, '#4F8A62'], [148, 110, 6, 6, O], [168, 110, 6, 6, O]]} />
  </svg>
);

// Tháp Rùa 1890–1896 có tượng "bà đầm xòe" trên đỉnh (Nhân Dân); tượng dời đi năm 1896.
export const ThapRuaXua = () => (
  <div className="relative w-full max-w-[220px] mx-auto">
    <PixelThapRua isNightMode={false} />
    <svg viewBox="0 0 160 175" className="absolute inset-0 w-full h-auto" style={PIXEL} aria-hidden="true">
      <Rects
        items={[
          [76, 22, 8, 6, O], [77, 23, 6, 4, '#9AA3B0'], [77, 10, 6, 12, O], [78, 11, 4, 11, '#C9CED6'], [78, 6, 4, 5, O], [79, 7, 2, 3, '#C9CED6'],
          [82, 2, 2, 10, O], [83, 0, 2, 3, '#F4C95D'], [72, 14, 5, 2, O],
        ]}
      />
    </svg>
  </div>
);

export const ThapRuaNay = ({ isNightMode }: { isNightMode: boolean }) => (
  <div className="w-full max-w-[220px] mx-auto">
    <PixelThapRua isNightMode={isNightMode} />
  </div>
);
