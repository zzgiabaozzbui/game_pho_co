// ==========================================
// 4. ULTRA-DETAILED PIXEL ART FOOD SPRITES
// ==========================================
const FoodPixelSprite = ({ id, size = 110 }) => {
  switch (id) {
    // 1. BÚN CHẢ
    case 'old_bun_cha':
      return (
        <svg
          viewBox="0 0 64 64"
          width={size}
          height={size}
          style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
        >
          <path
            d="M12 12 h40 v4 h6 v6 h4 v18 h-4 v8 h-6 v6 h-8 v4 h-24 v-4 h-8 v-6 h-6 v-8 h-4 v-18 h4 v-6 h6 z"
            fill="#FFFFFF"
          />
          <path
            d="M14 16 h36 v4 h6 v6 h2 v14 h-2 v8 h-6 v6 h-8 v2 h-20 v-2 h-8 v-6 h-6 v-8 h-2 v-14 h2 v-6 h6 z"
            fill="#4A2508"
          />
          <path
            d="M16 18 h32 v4 h6 v14 h-4 v8 h-6 v4 h-24 v-4 h-6 v-8 h-4 v-14 h6 z"
            fill="#B46522"
          />
          <path d="M12 36 h40 v6 h-6 v6 h-28 v-6 h-6 z" fill="#8C4A15" />
          <path d="M16 42 h32 v4 h-6 v4 h-20 v-4 h-6 z" fill="#6E370B" />
          <rect x="22" y="45" width="12" height="3" fill="#C87A32" />

          {/* Fresh Green Lettuce & Cucumber Slices */}
          <path d="M8 18 h18 v4 h4 v14 h-18 v-4 h-4 z" fill="#2D5A18" />
          <path d="M10 16 h14 v4 h4 v12 h-16 v-4 h-2 z" fill="#559E2A" />
          <rect x="12" y="18" width="8" height="6" fill="#84CC3B" />
          <rect x="18" y="20" width="8" height="6" fill="#6AB42F" />
          <rect x="12" y="25" width="10" height="5" fill="#2D5A18" />
          <rect x="13" y="26" width="8" height="3" fill="#D9F99D" />
          <rect x="13" y="29" width="11" height="5" fill="#2D5A18" />
          <rect x="14" y="30" width="9" height="3" fill="#ECFCCB" />

          {/* Coiled White Rice Vermicelli */}
          <path d="M28 18 h20 v4 h6 v14 h-24 v-14 z" fill="#D6D3CD" />
          <path d="M30 19 h18 v4 h4 v10 h-22 z" fill="#F8FAFC" />
          <rect x="32" y="21" width="12" height="2" fill="#E2E8F0" />
          <rect x="35" y="24" width="14" height="2" fill="#CBD5E1" />
          <rect x="31" y="27" width="16" height="2" fill="#E2E8F0" />
          <rect x="36" y="30" width="12" height="2" fill="#CBD5E1" />

          {/* Glossy Caramelized Grilled Pork Patties */}
          <path d="M16 32 h10 v8 h-10 z" fill="#3B1506" />
          <rect x="17" y="33" width="8" height="6" fill="#7C2D12" />
          <rect x="19" y="34" width="3" height="2" fill="#FDBA74" />
<path d="M25 28 h10 v7 h-10 z" fill="#3B1506" />
          <rect x="26" y="29" width="8" height="5" fill="#9A3412" />
          <rect x="28" y="30" width="3" height="2" fill="#FED7AA" />
          <path d="M26 35 h11 v8 h-11 z" fill="#3B1506" />
          <rect x="27" y="36" width="9" height="6" fill="#7C2D12" />
          <rect x="30" y="37" width="3" height="2" fill="#FDBA74" />
          <path d="M36 31 h10 v9 h-10 z" fill="#3B1506" />
          <rect x="37" y="32" width="8" height="7" fill="#9A3412" />
          <rect x="39" y="33" width="3" height="2" fill="#FED7AA" />

          {/* Pickled Carrots & Green Papaya */}
          <rect x="45" y="33" width="6" height="5" fill="#EA580C" />
          <rect x="46" y="36" width="5" height="4" fill="#FDE68A" />
        </svg>
      );

    // 2. PHỞ BÒ
    case 'bun_cha':
      return (
        <svg
          viewBox="0 0 64 64"
          width={size}
          height={size}
          style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
        >
          <path
            d="M10 16 h44 v6 h4 v14 h-4 v8 h-8 v6 h-6 v4 h-16 v-4 h-6 v-6 h-8 v-8 h-4 v-14 h4 z"
            fill="#64748B"
          />
          <path
            d="M11 17 h42 v5 h4 v13 h-4 v7 h-8 v6 h-26 v-6 h-8 v-7 h-4 v-13 h4 z"
            fill="#F8FAFC"
          />
          <path d="M15 41 h34 v5 h-6 v4 h-22 v-4 h-6 z" fill="#E2E8F0" />

          <path d="M12 20 h40 v18 h-40 z" fill="#D97706" />

          {/* Bean Sprouts & Scallions */}
          <rect x="34" y="17" width="16" height="8" fill="#FEFCE8" />
          <rect x="36" y="15" width="12" height="4" fill="#22C55E" />

          {/* Pink Rare Beef Slices */}
          <path d="M11 25 h12 v12 h-12 z" fill="#991B1B" />
          <rect x="12" y="26" width="10" height="3" fill="#F472B6" />
          <rect x="13" y="27" width="6" height="1" fill="#FBCFE8" />
          <rect x="13" y="30" width="10" height="3" fill="#EC4899" />
          <rect x="14" y="33" width="10" height="3" fill="#F472B6" />

          {/* White Shredded Tripe */}
          <path d="M25 21 h16 v9 h-16 z" fill="#E2E8F0" />
          <rect x="26" y="22" width="14" height="7" fill="#FFFFFF" />
          <rect x="28" y="24" width="4" height="1" fill="#CBD5E1" />
          <rect x="33" y="26" width="5" height="1" fill="#CBD5E1" />

          {/* Brown Cooked Brisket Slices */}
          <path d="M21 29 h18 v10 h-18 z" fill="#451A03" />
          <rect x="22" y="30" width="5" height="8" fill="#854D0E" />
          <rect x="28" y="30" width="5" height="8" fill="#713F12" />
          <rect x="34" y="30" width="5" height="8" fill="#854D0E" />

          {/* Round Beef Meatballs */}
          {[19, 27, 35].map((bx) => (
            <g key={bx}>
              <rect x={bx} y="36" width="7" height="6" fill="#57534E" />
              <rect x={bx + 1} y="37" width="5" height="4" fill="#D6D3D1" />
<rect x={bx + 2} y="38" width="2" height="1" fill="#78716C" />
            </g>
          ))}

          {/* Translucent Golden Tendon */}
          <rect x="40" y="29" width="11" height="9" fill="#CA8A04" />
          <rect x="41" y="30" width="4" height="4" fill="#FDE047" />
          <rect x="46" y="31" width="4" height="4" fill="#FEF08A" />
          <rect x="42" y="35" width="6" height="3" fill="#FACC15" />

          {/* Green Lime Wedge */}
          <path d="M43 22 h8 v6 h-8 z" fill="#15803D" />
          <path d="M44 23 h6 v4 h-6 z" fill="#BEF264" />

          {/* Fresh Thai Basil Sprig */}
          <path d="M20 8 h5 v10 h-5 z" fill="#14532D" />
          <rect x="21" y="9" width="3" height="8" fill="#22C55E" />
          <path d="M25 14 h9 v5 h-9 z" fill="#14532D" />
          <rect x="26" y="15" width="7" height="3" fill="#4ADE80" />
          <path d="M14 19 h9 v5 h-9 z" fill="#14532D" />
          <rect x="15" y="20" width="7" height="3" fill="#22C55E" />
        </svg>
      );

    // 3. CÀ PHÊ TRỨNG
    case 'ca_phe_dinh':
    case 'ca_phe_trung':
      return (
        <svg
          viewBox="0 0 64 64"
          width={size}
          height={size}
          style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
        >
          {/* White Porcelain Warm-Water Bowl */}
          <path
            d="M12 24 h34 v6 h2 v8 h-4 v6 h-6 v4 h-18 v-4 h-6 v-6 h-4 v-8 h2 z"
            fill="#64748B"
          />
          <path
            d="M13 25 h32 v5 h2 v7 h-4 v6 h-6 v3 h-16 v-3 h-6 v-6 h-4 v-7 h2 z"
            fill="#F1F5F9"
          />
          <path d="M16 38 h26 v5 h-6 v3 h-14 v-3 h-6 z" fill="#CBD5E1" />

          {/* Metal Spoon Leaning on Left */}
          <path d="M12 14 h3 v4 h2 v4 h2 v6 h2 v6 h-4 v-6 h-2 v-6 h-2 v-4 h-1 z" fill="#475569" />
          <rect x="13" y="15" width="2" height="5" fill="#E2E8F0" />
          <rect x="19" y="29" width="6" height="5" fill="#94A3B8" />

          {/* Ribbed Glass Cup in Center of Bowl */}
          <path d="M20 11 h20 v24 h-20 z" fill="#25201E" />
          <rect x="21" y="28" width="18" height="6" fill="#29150C" />
          <rect x="21" y="16" width="18" height="12" fill="#F59E0B" />
          {[23, 27, 31, 35].map((rx) => (
            <g key={rx}>
              <rect x={rx} y="17" width="2" height="11" fill="#FDE68A" />
              <rect x={rx} y="28" width="2" height="6" fill="#452212" />
            </g>
          ))}
          <rect x="21" y="12" width="18" height="5" fill="#FDE047" />
          <rect x="24" y="13" width="12" height="3" fill="#F59E0B" />
          <rect x="26" y="14" width="6" height="1" fill="#FEF9C3" />

          {/* 3 Brown Eggs Beside the Bowl */}
          <path d="M12 45 h9 v2 h2 v5 h-2 v2 h-9 v-2 h-2 v-5 h2 z" fill="#7C2D12" />
          <rect x="12" y="46" width="9" height="7" fill="#D97706" />
          <rect x="14" y="47" width="4" height="2" fill="#FDE68A" />
<path d="M42 36 h9 v2 h2 v5 h-2 v2 h-9 v-2 h-2 v-5 h2 z" fill="#7C2D12" />
          <rect x="42" y="37" width="9" height="7" fill="#B45309" />
          <rect x="44" y="38" width="4" height="2" fill="#FCD34D" />

          <path d="M46 41 h10 v2 h2 v6 h-2 v2 h-10 v-2 h-2 v-6 h2 z" fill="#7C2D12" />
          <rect x="46" y="42" width="10" height="8" fill="#D97706" />
          <rect x="48" y="43" width="4" height="2" fill="#FDE68A" />
        </svg>
      );

    case 'banh_mi':
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M10 24 h44 v4 h4 v12 h-4 v6 h-44 v-6 h-4 v-12 h4 z" fill="#252B36" />
          <rect x="12" y="20" width="38" height="6" fill="#22C55E" />
          <rect x="18" y="18" width="10" height="4" fill="#15803D" />
          <rect x="34" y="18" width="10" height="4" fill="#15803D" />
          <rect x="12" y="25" width="40" height="7" fill="#F59E0B" />
          <rect x="16" y="26" width="8" height="2" fill="#FEF08A" />
          <rect x="30" y="26" width="8" height="2" fill="#FEF08A" />
          <rect x="10" y="32" width="44" height="5" fill="#991B1B" />
          <rect x="14" y="34" width="12" height="3" fill="#F97316" />
          <rect x="32" y="34" width="14" height="3" fill="#FDE047" />
          <rect x="12" y="37" width="40" height="7" fill="#D97706" />
        </svg>
      );

    case 'cha_ca':
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <rect x="4" y="28" width="8" height="4" fill="#1E293B" />
          <rect x="52" y="28" width="8" height="4" fill="#1E293B" />
          <path d="M10 22 h44 v20 h-6 v6 h-32 v-6 h-6 z" fill="#1E293B" />
          <rect x="14" y="24" width="36" height="16" fill="#334155" />
          <rect x="16" y="22" width="32" height="16" fill="#15803D" />
          <rect x="18" y="24" width="28" height="12" fill="#22C55E" />
          <rect x="20" y="25" width="8" height="6" fill="#EAB308" />
          <rect x="32" y="24" width="9" height="6" fill="#FACC15" />
          <rect x="25" y="31" width="10" height="6" fill="#CA8A04" />
          <rect x="38" y="31" width="7" height="5" fill="#EAB308" />
        </svg>
      );

    case 'bun_thang':
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M10 18 h44 v20 h-8 v8 h-28 v-8 h-8 z" fill="#252B36" />
          <rect x="12" y="20" width="40" height="16" fill="#F8FAFC" />
          <rect x="14" y="20" width="12" height="8" fill="#FACC15" />
          <rect x="26" y="20" width="12" height="8" fill="#F472B6" />
          <rect x="38" y="20" width="12" height="8" fill="#FEF08A" />
          <rect x="16" y="28" width="14" height="6" fill="#78350F" />
<rect x="30" y="28" width="18" height="6" fill="#22C55E" />
        </svg>
      );

    case 'banh_tom':
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M8 26 h48 v16 h-8 v4 h-32 v-4 h-8 z" fill="#15803D" />
          <rect x="14" y="20" width="18" height="14" fill="#D97706" />
          <rect x="16" y="22" width="14" height="10" fill="#FBBF24" />
          <rect x="30" y="22" width="18" height="14" fill="#B45309" />
          <rect x="32" y="24" width="14" height="10" fill="#F59E0B" />
          <rect x="18" y="23" width="10" height="5" fill="#DC2626" />
          <rect x="34" y="25" width="10" height="5" fill="#EA580C" />
        </svg>
      );

    case 'com_ha_noi':
    default:
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M8 22 h48 v18 h-8 v8 h-32 v-8 h-8 z" fill="#14532D" />
          <rect x="12" y="24" width="40" height="14" fill="#166534" />
          <rect x="28" y="38" width="8" height="10" fill="#FACC15" />
          <rect x="18" y="18" width="28" height="16" fill="#65A30D" />
          <rect x="20" y="20" width="24" height="12" fill="#84CC16" />
          <rect x="24" y="22" width="14" height="6" fill="#BEF264" />
        </svg>
      );
  }
};


export { FoodPixelSprite };
