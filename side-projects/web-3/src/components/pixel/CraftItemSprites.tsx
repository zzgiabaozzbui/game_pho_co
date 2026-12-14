// Mặt trước thẻ S3: vật phẩm pixel đặc trưng của từng phố nghề.
const PIXEL = { imageRendering: 'pixelated', shapeRendering: 'crispEdges' } as const;
const OUTLINE = '#252B36';

type R = [x: number, y: number, w: number, h: number, fill: string];
const Rects = ({ items }: { items: R[] }) => (
  <>
    {items.map(([x, y, w, h, fill], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
    ))}
  </>
);

// Hàng Bạc: vòng bạc, nhẫn đính đá và chiếc đe – búa của thợ kim hoàn.
const SilverItems = () => (
  <Rects
    items={[
      // đe
      [8, 58, 44, 4, OUTLINE], [10, 52, 40, 6, '#5B6472'], [4, 46, 52, 6, OUTLINE], [6, 47, 48, 4, '#8A93A1'],
      [6, 47, 48, 1, '#C9CED6'], [22, 62, 16, 14, '#5B6472'], [20, 62, 2, 14, OUTLINE], [38, 62, 2, 14, OUTLINE],
      [14, 76, 32, 4, OUTLINE], [16, 74, 28, 2, '#5B6472'],
      // búa
      [30, 24, 4, 22, '#8B5A2B'], [30, 24, 1, 22, '#B07A45'], [22, 16, 20, 9, OUTLINE], [23, 17, 18, 7, '#9AA3B0'], [23, 17, 18, 2, '#D8DCE2'],
      // vòng bạc
      [66, 30, 24, 4, OUTLINE], [62, 34, 4, 24, OUTLINE], [90, 34, 4, 24, OUTLINE], [66, 58, 24, 4, OUTLINE],
      [66, 34, 24, 3, '#E6E9EE'], [66, 37, 3, 21, '#C9CED6'], [87, 37, 3, 21, '#9AA3B0'], [66, 55, 24, 3, '#9AA3B0'],
      [69, 37, 4, 2, '#FFFFFF'], [76, 33, 2, 2, '#FFFFFF'],
      // nhẫn
      [98, 60, 14, 3, OUTLINE], [96, 63, 3, 12, OUTLINE], [111, 63, 3, 12, OUTLINE], [98, 75, 14, 3, OUTLINE],
      [99, 63, 12, 2, '#E6E9EE'], [99, 73, 12, 2, '#9AA3B0'], [101, 52, 8, 8, OUTLINE], [102, 53, 6, 6, '#C94C3A'], [103, 54, 2, 2, '#F7A08F'],
      // tia lấp lánh
      [56, 18, 2, 6, '#FFF1D0'], [54, 20, 6, 2, '#FFF1D0'], [104, 28, 2, 4, '#FFF1D0'], [103, 29, 4, 2, '#FFF1D0'],
    ]}
  />
);

// Hàng Đồng: lư hương ba chân và mâm đồng.
const BronzeItems = () => (
  <Rects
    items={[
      // mâm đồng phía sau
      [10, 20, 40, 4, OUTLINE], [6, 24, 4, 32, OUTLINE], [50, 24, 4, 32, OUTLINE], [10, 56, 40, 4, OUTLINE],
      [10, 24, 40, 32, '#B07A2A'], [14, 28, 32, 24, '#D9A441'], [18, 32, 24, 16, '#C28A33'], [14, 28, 10, 3, '#F6D27A'],
      // lư hương: nắp
      [72, 8, 8, 4, OUTLINE], [74, 4, 4, 4, '#D9A441'], [64, 12, 24, 4, OUTLINE], [66, 13, 20, 3, '#D9A441'],
      [60, 16, 32, 6, OUTLINE], [62, 17, 28, 4, '#C28A33'], [62, 17, 10, 1, '#F6D27A'],
      // thân
      [56, 22, 40, 4, OUTLINE], [54, 26, 44, 22, OUTLINE], [56, 26, 40, 20, '#B07A2A'], [58, 27, 12, 18, '#D9A441'],
      [60, 28, 4, 14, '#F6D27A'], [70, 32, 12, 8, '#7A4E1C'], [72, 34, 8, 4, '#D9A441'],
      // tai
      [48, 28, 6, 10, OUTLINE], [50, 30, 4, 6, '#C28A33'], [98, 28, 6, 10, OUTLINE], [98, 30, 4, 6, '#C28A33'],
      // chân
      [58, 48, 36, 4, OUTLINE], [58, 52, 6, 14, OUTLINE], [59, 52, 4, 12, '#B07A2A'], [73, 52, 6, 14, OUTLINE], [74, 52, 4, 12, '#B07A2A'],
      [88, 52, 6, 14, OUTLINE], [89, 52, 4, 12, '#B07A2A'],
      // khói hương
      [84, 0, 2, 4, '#FFF1D0'], [86, 4, 2, 4, '#FFF1D0'], [84, 8, 2, 4, '#FFF1D0'],
      // búa gò
      [14, 70, 26, 3, '#8B5A2B'], [36, 64, 10, 14, OUTLINE], [37, 65, 8, 12, '#9AA3B0'],
    ]}
  />
);

// Hàng Mã: đèn lồng đỏ và đèn ông sao.
const PaperItems = () => (
  <>
    <Rects
      items={[
        // dây treo + đèn lồng
        [33, 0, 2, 10, OUTLINE], [26, 10, 16, 4, OUTLINE], [27, 11, 14, 2, '#F4C95D'],
        [18, 14, 32, 4, OUTLINE], [12, 18, 44, 36, OUTLINE], [18, 54, 32, 4, OUTLINE],
        [14, 18, 40, 36, '#C94C3A'], [20, 16, 28, 2, '#C94C3A'], [20, 54, 28, 2, '#C94C3A'],
        [22, 18, 4, 36, '#E06A52'], [42, 18, 4, 36, '#A33A2B'], [32, 18, 2, 36, '#A33A2B'],
        [14, 26, 40, 2, '#F4C95D'], [14, 44, 40, 2, '#F4C95D'], [18, 20, 3, 10, '#F7A08F'],
        [26, 58, 16, 4, OUTLINE], [27, 58, 14, 3, '#F4C95D'],
        // tua
        [30, 62, 8, 4, '#C94C3A'], [30, 66, 2, 14, '#F4C95D'], [33, 66, 2, 16, '#E5A93C'], [36, 66, 2, 13, '#F4C95D'],
        // cán đèn ông sao
        [86, 50, 3, 34, '#8B5A2B'], [86, 50, 1, 34, '#B07A45'],
      ]}
    />
    {/* đèn ông sao */}
    <polygon points="87,8 94,26 113,26 98,37 104,55 87,44 70,55 76,37 61,26 80,26" fill={OUTLINE} />
    <polygon points="87,13 92,28 108,28 95,37 100,51 87,42 74,51 79,37 66,28 82,28" fill="#F4C95D" />
    <polygon points="87,20 90,30 98,30 92,36 94,44 87,39 80,44 82,36 76,30 84,30" fill="#E5A93C" />
    <Rects items={[[85, 24, 4, 4, '#C94C3A'], [70, 56, 4, 12, '#C94C3A'], [100, 56, 4, 12, '#C94C3A'], [72, 66, 2, 8, '#F4C95D'], [102, 66, 2, 8, '#F4C95D']]} />
  </>
);

const ITEMS: Record<string, { el: () => React.JSX.Element; label: string }> = {
  dinh_kim_ngan: { el: SilverItems, label: 'Vòng bạc, nhẫn và chiếc đe của thợ kim hoàn Hàng Bạc' },
  hang_dong: { el: BronzeItems, label: 'Lư hương và mâm đồng của phố Hàng Đồng' },
  hang_ma: { el: PaperItems, label: 'Đèn lồng và đèn ông sao của phố Hàng Mã' },
};

export function CraftItemSprite({ id }: { id: string }) {
  const item = ITEMS[id];
  if (!item) return null;
  const Item = item.el;
  return (
    <svg viewBox="0 0 120 86" role="img" aria-label={item.label} className="w-full h-full max-h-40 block" style={PIXEL}>
      <Item />
    </svg>
  );
}
