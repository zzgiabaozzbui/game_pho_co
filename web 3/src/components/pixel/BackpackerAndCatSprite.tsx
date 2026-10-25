// ==========================================
// 6. ANIMATED BACKPACKER & CHUBBY CAT SPRITE
// ==========================================
const BackpackerAndCatSprite = ({ size = 68, onClick = undefined }) => (
  <div
    onClick={onClick}
    className="cursor-pointer group inline-flex items-end select-none"
    title="Nhấn để trò chuyện cùng Phượt thủ & Mèo Béo!"
  >
    <svg
      viewBox="0 0 68 36"
      width={size * 1.9}
      height={size}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* CHUBBY GREY-AND-WHITE CAT */}
      <g transform="translate(4, 17)" className="walker-bob">
        <rect x="-4" y="5" width="4" height="2" fill="#94A3B8" className="cat-tail-anim" />
        <rect x="0" y="6" width="12" height="7" fill="#252B36" />
        <rect x="1" y="7" width="10" height="5" fill="#CBD5E1" />
        <rect x="3" y="10" width="6" height="2" fill="#FFFFFF" />
        <rect x="8" y="2" width="8" height="7" fill="#252B36" />
        <rect x="9" y="3" width="6" height="5" fill="#94A3B8" />
        <rect x="10" y="6" width="4" height="2" fill="#FFFFFF" />
        <rect x="8" y="0" width="2" height="2" fill="#252B36" />
        <rect x="14" y="0" width="2" height="2" fill="#252B36" />
        <rect x="13" y="4" width="2" height="2" fill="#252B36" />
        <rect x="2" y="13" width="2" height="3" fill="#F8FAFC" className="step-leg-a" />
        <rect x="9" y="13" width="2" height="3" fill="#F8FAFC" className="step-leg-b" />
      </g>

      {/* BACKPACKER TRAVELER */}
      <g transform="translate(26, 2)" className="walker-bob">
        <rect x="11" y="2" width="10" height="3" fill="#252B36" />
        <rect x="12" y="3" width="11" height="2" fill="#C94C3A" />
        <rect x="11" y="5" width="9" height="7" fill="#252B36" />
        <rect x="12" y="6" width="7" height="5" fill="#FCD34D" />
        <rect x="17" y="7" width="2" height="2" fill="#252B36" />
        <rect x="3" y="11" width="8" height="12" fill="#252B36" />
        <rect x="4" y="12" width="6" height="10" fill="#75C9C3" />
        <rect x="5" y="14" width="4" height="3" fill="#F4C95D" />
<rect x="11" y="12" width="9" height="10" fill="#252B36" />
        <rect x="12" y="13" width="7" height="8" fill="#FFF1D0" />
        <rect x="14" y="13" width="3" height="7" fill="#C94C3A" />
        <rect x="12" y="22" width="4" height="8" fill="#1E3A8A" className="step-leg-a" />
        <rect x="16" y="22" width="4" height="8" fill="#172554" className="step-leg-b" />
        <rect x="12" y="30" width="5" height="2" fill="#252B36" className="step-leg-a" />
        <rect x="16" y="30" width="5" height="2" fill="#252B36" className="step-leg-b" />
      </g>
    </svg>
  </div>
);

// ==========================================

export { BackpackerAndCatSprite };
