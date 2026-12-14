import { LANDMARKS_DATA } from '@/content/landmarks';

// ==========================================
// 3. ULTRA-DETAILED PIXEL ART LANDMARKS
// ==========================================

// 1. CỘT CỜ HÀ NỘI
const PixelCotCoHaNoi = ({ isNightMode, className = '' }) => {
  const winGlow = isNightMode ? '#F4C95D' : '#1E1412';
  return (
    <svg
      viewBox="0 0 110 175"
      className={`w-full h-auto block ${className}`}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* Flagpole & Vietnamese Flag at Top */}
      <rect x="52" y="6" width="2" height="24" fill="#25201E" />
      <rect x="53" y="6" width="1" height="24" fill="#5A524C" />
      <path d="M54 7 h12 v1 h8 v18 h-8 v-1 h-12 z" fill="#25201E" />
      <path d="M55 8 h10 v1 h8 v16 h-8 v-1 h-10 z" fill="#D63229" />
      <rect x="65" y="9" width="7" height="15" fill="#BF261E" />
      {/* Golden Star on Flag */}
      <path
        d="M63 12 h2 v2 h3 v2 h-2 v2 h1 v2 h-2 v-1 h-2 v1 h-2 v-2 h1 v-2 h-2 v-2 h3 z"
        fill="#F4C95D"
      />
{/* Top Observation Pavilion */}
      <path d="M44 28 h22 v2 h4 v3 h-30 v-3 h4 z" fill="#25201E" />
      <rect x="45" y="29" width="20" height="2" fill="#8C4B3B" />
      <rect x="42" y="31" width="26" height="2" fill="#6E3529" />
      <rect x="43" y="33" width="24" height="10" fill="#25201E" />
      <rect x="44" y="34" width="6" height="8" fill="#A65A46" />
      <rect x="50" y="34" width="10" height="8" fill="#924A39" />
      <rect x="60" y="34" width="6" height="8" fill="#78392B" />
      {/* Pavilion Windows */}
      <rect x="46" y="35" width="2" height="5" fill={winGlow} />
      <rect x="53" y="35" width="4" height="5" fill={winGlow} />
      <rect x="62" y="35" width="2" height="5" fill={winGlow} />
      {/* Corbel ring under pavilion */}
      <rect x="41" y="43" width="28" height="3" fill="#25201E" />
      <rect x="42" y="44" width="26" height="1" fill="#B5654D" />
      <rect x="43" y="46" width="24" height="3" fill="#5E2B20" />

      {/* Octagonal Tapered Brick Tower Shaft */}
      <path d="M43 49 L39 108 L71 108 L67 49 Z" fill="#25201E" />
      <path d="M44 50 L41 107 L49 107 L50 50 Z" fill="#B6634E" />
      <path d="M51 50 L50 107 L60 107 L59 50 Z" fill="#9E4F3D" />
      <path d="M60 50 L61 107 L69 107 L66 50 Z" fill="#7D3B2C" />

      {/* Brick Texture Details & Tiny Ventilation Windows on Shaft */}
      {[55, 65, 75, 85, 95].map((yPos, idx) => (
        <g key={idx}>
          <rect x="54" y={yPos} width="2" height="3" fill="#D8B8A8" />
          <rect x="54" y={yPos + 1} width="2" height="1" fill={winGlow} />
          <rect x="45" y={yPos + 2} width="2" height="2" fill={winGlow} />
          <rect x="63" y={yPos + 2} width="2" height="2" fill={winGlow} />
          <rect x="46" y={yPos - 3} width="3" height="1" fill="#823E2F" />
          <rect x="52" y={yPos + 5} width="4" height="1" fill="#7A3628" />
          <rect x="62" y={yPos - 2} width="3" height="1" fill="#5E291E" />
        </g>
      ))}

      {/* Upper Terrace Balustrade (Tier 2 Top) */}
      <rect x="26" y="106" width="58" height="6" fill="#25201E" />
      <rect x="27" y="107" width="56" height="1" fill="#D5B29C" />
      {[29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81].map((bx) => (
        <rect key={bx} x={bx} y="109" width="2" height="2" fill="#D5B29C" />
      ))}

      {/* Middle Brick Tier */}
      <path d="M26 112 L22 136 L88 136 L84 112 Z" fill="#25201E" />
      <path d="M27 113 L24 135 L86 135 L83 113 Z" fill="#7E3B2E" />
      {[115, 119, 123, 127, 131].map((by, i) => (
        <g key={by}>
          <rect x={28 - i} y={by} width="54" height="2" fill="#682F24" />
          <rect x={30} y={by} width="6" height="2" fill="#9A4E3E" />
          <rect x={42} y={by} width="5" height="2" fill="#52231A" />
          <rect x={64} y={by} width="7" height="2" fill="#8C4334" />
          <rect x={74} y={by} width="5" height="2" fill="#4D2017" />
        </g>
      ))}
<rect x="50" y="124" width="10" height="12" fill="#25201E" />
      <rect x="51" y="125" width="8" height="11" fill="#DFD3C3" />
      <rect x="53" y="127" width="4" height="9" fill="#3B231E" />

      {/* Lower Terrace Balustrade (Tier 1 Top) */}
      <rect x="12" y="135" width="86" height="7" fill="#25201E" />
      <rect x="13" y="136" width="84" height="1" fill="#D5B29C" />
      {Array.from({ length: 20 }).map((_, idx) => (
        <rect key={idx} x={15 + idx * 4} y="138" width="2" height="2" fill="#D5B29C" />
      ))}

      {/* Bottom Grand Brick Base */}
      <path d="M12 142 L9 173 L101 173 L98 142 Z" fill="#25201E" />
      <path d="M13 143 L11 172 L99 172 L97 143 Z" fill="#5C2D24" />
      {[145, 149, 153, 157, 161, 165, 169].map((by, rIdx) => (
        <g key={by}>
          <rect x="14" y={by} width="82" height="2" fill={rIdx % 2 === 0 ? '#4D241D' : '#69342A'} />
          <rect x={16 + (rIdx % 3) * 4} y={by} width="8" height="2" fill="#7D4034" />
          <rect x={30 + (rIdx % 2) * 5} y={by} width="6" height="2" fill="#3B1A15" />
          <rect x={68 + (rIdx % 3) * 3} y={by} width="9" height="2" fill="#854437" />
          <rect x={82 - (rIdx % 2) * 4} y={by} width="6" height="2" fill="#3B1A15" />
        </g>
      ))}

      {/* Central Arched Tunnel Gate at Base */}
      <rect x="46" y="150" width="18" height="23" fill="#25201E" />
      <rect x="47" y="151" width="16" height="22" fill="#8C4839" />
      <path d="M51 153 h8 v2 h2 v18 h-12 v-18 h2 z" fill="#25201E" />
      <path d="M52 154 h6 v2 h2 v17 h-10 v-17 h2 z" fill="#44221C" />
      <rect x="4" y="172" width="102" height="3" fill="#25201E" />
    </svg>
  );
};

// 2. LĂNG CHỦ TỊCH HỒ CHÍ MINH
const PixelLangBac = ({ className = '', isNightMode: _isNightMode = false }) => {
  return (
    <svg
      viewBox="0 0 150 175"
      className={`w-full h-auto block ${className}`}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* Top Stepped Roof Crown */}
      <rect x="36" y="64" width="78" height="5" fill="#25201E" />
      <rect x="37" y="65" width="76" height="3" fill="#9E978B" />
      <rect x="28" y="68" width="94" height="5" fill="#25201E" />
      <rect x="29" y="69" width="92" height="3" fill="#B5AFA3" />

      {/* Main Frieze / Entablature with Inscription */}
      <path d="M18 72 L21 86 L129 86 L132 72 Z" fill="#25201E" />
      <path d="M20 73 L22 84 L128 84 L130 73 Z" fill="#ABA498" />
      <rect x="23" y="75" width="104" height="8" fill="#9C9589" />

      <text
        x="75"
        y="78"
        textAnchor="middle"
        fill="#2B211E"
        fontSize="3.3"
        fontWeight="bold"
        fontFamily="monospace"
      >
        CHỦ TỊCH
      </text>
      <text
        x="75"
        y="82.5"
        textAnchor="middle"
        fill="#3A1D1A"
        fontSize="5.2"
        fontWeight="bold"
        fontFamily="monospace"
        letterSpacing="0.5"
      >
        HỒ-CHÍ-MINH
      </text>
{/* Middle Colonnade Section */}
      <rect x="24" y="86" width="102" height="40" fill="#25201E" />
      <rect x="32" y="87" width="86" height="38" fill="#523428" />
      <rect x="36" y="89" width="78" height="34" fill="#6E4636" />

      {/* 6 Thick Square Beige-Grey Granite Pillars */}
      {[25, 42, 59, 76, 93, 110].map((px) => (
        <g key={px}>
          <rect x={px} y="86" width="15" height="40" fill="#25201E" />
          <rect x={px + 1} y="87" width="13" height="38" fill="#B5AFA3" />
          <rect x={px + 1} y="87" width="3" height="38" fill="#C7C1B6" />
          <rect x={px + 11} y="87" width="3" height="38" fill="#969084" />
          {[93, 100, 107, 114, 121].map((py) => (
            <rect key={py} x={px + 1} y={py} width="13" height="1" fill="#8A8479" />
          ))}
        </g>
      ))}

      {/* Stepped Dark Slate-Grey Granite Podium Base */}
      <rect x="18" y="125" width="114" height="7" fill="#25201E" />
      <rect x="19" y="126" width="112" height="5" fill="#4F5A5E" />
      <rect x="11" y="131" width="128" height="8" fill="#25201E" />
      <rect x="12" y="132" width="126" height="6" fill="#465054" />
      <rect x="4" y="138" width="142" height="35" fill="#25201E" />
      <rect x="5" y="139" width="140" height="33" fill="#525D61" />

      {[145, 151, 157, 163, 169].map((gy) => (
        <rect key={gy} x="5" y={gy} width="140" height="1" fill="#3B4447" />
      ))}
      {[20, 38, 56, 94, 112, 130].map((gx) => (
        <rect key={gx} x={gx} y="139" width="1" height="33" fill="#3B4447" />
      ))}

      {/* Central Entrance Alcove & Double Brown Doors */}
      <rect x="48" y="150" width="54" height="22" fill="#25201E" />
      <rect x="49" y="151" width="52" height="21" fill="#3D2622" />
      <rect x="66" y="153" width="18" height="19" fill="#25201E" />
      <rect x="67" y="154" width="8" height="18" fill="#633D31" />
      <rect x="76" y="154" width="7" height="18" fill="#543328" />
      <rect x="73" y="162" width="1" height="2" fill="#F4C95D" />
      <rect x="76" y="162" width="1" height="2" fill="#F4C95D" />

      {/* Two Honor Guards in White Uniforms (Tiêu Binh) */}
      {[60, 87].map((gx, idx) => (
        <g key={idx}>
          <rect x={gx} y="159" width="3" height="1" fill="#FFFFFF" />
          <rect x={gx} y="160" width="3" height="1" fill="#C94C3A" />
          <rect x={gx + 0.5} y="161" width="2" height="2" fill="#F3C6A5" />
          <rect x={gx} y="163" width="3" height="5" fill="#FFFFFF" />
          <rect x={gx + 0.5} y="168" width="2" height="3" fill="#E2E8F0" />
          <rect x={gx - 0.5} y="171" width="4" height="1" fill="#CBD5E1" />
        </g>
      ))}

      {/* Ceremonial Wreaths & Red Ribbons */}
      {[42, 103].map((wx, idx) => (
        <g key={idx}>
          <rect x={wx} y="161" width="5" height="6" fill="#25201E" />
          <rect x={wx + 1} y="162" width="3" height="4" fill="#C94C3A" />
<rect x={wx + 1} y="163" width="3" height="1" fill="#F4C95D" />
          <rect x={wx + 1} y="167" width="3" height="4" fill="#3B4447" />
        </g>
      ))}

      {/* 4 Potted Green Bonsai Trees */}
      {[12, 26, 118, 131].map((tx, idx) => (
        <g key={idx}>
          <rect x={tx} y="166" width="8" height="6" fill="#25201E" />
          <rect x={tx + 1} y="167" width="6" height="4" fill="#D8D4CC" />
          <rect x={tx + 3} y="161" width="2" height="5" fill="#4A3228" />
          <rect x={tx} y="159" width="8" height="3" fill="#25201E" />
          <rect x={tx + 1} y="160" width="6" height="2" fill="#4F8A62" />
          <rect x={tx + 2} y="156" width="5" height="3" fill="#25201E" />
          <rect x={tx + 3} y="157" width="3" height="2" fill="#68A87B" />
        </g>
      ))}

      <rect x="0" y="172" width="150" height="3" fill="#25201E" />
    </svg>
  );
};

// 3. THÁP RÙA HỒ GƯƠM
const PixelThapRua = ({ isNightMode, className = '' }) => {
  const spotlightGlow = isNightMode ? '#F4C95D' : '#75C9C3';
  return (
    <svg
      viewBox="0 0 160 175"
      className={`w-full h-auto block ${className}`}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* Lush Green Oval Grass Island at Bottom */}
      <path d="M24 156 h112 v3 h14 v6 h-8 v4 h-124 v-4 h-8 v-6 h14 z" fill="#252B36" />
      <path d="M26 157 h108 v3 h12 v4 h-132 v-4 h12 z" fill="#689F62" />
      <path d="M18 162 h124 v3 h-124 z" fill="#4F824B" />
      <rect x="34" y="156" width="92" height="3" fill="#82B87A" />

      {/* Top Roof: Twin Dragon Ridges & Curved Tile Roof */}
      <rect x="78" y="28" width="4" height="6" fill="#3A3542" />
      <rect x="79" y="29" width="2" height="4" fill="#9E96A6" />
      <path d="M62 31 h4 v3 h4 v2 h-6 v-2 h-2 z" fill="#3A3542" />
      <rect x="63" y="32" width="4" height="2" fill="#B8AEB8" />
      <path d="M90 31 h4 v3 h-2 v2 h-6 v-2 h4 z" fill="#3A3542" />
      <rect x="89" y="32" width="4" height="2" fill="#B8AEB8" />

      {/* Upper Curved Roof Tier */}
      <path d="M64 35 h32 v3 h4 v3 h-40 v-3 h4 z" fill="#3A3542" />
      <rect x="66" y="36" width="28" height="2" fill="#7D7587" />
      <rect x="63" y="38" width="34" height="2" fill="#5E5668" />

      {/* Top Pavilion Body */}
      <rect x="66" y="41" width="28" height="10" fill="#3A3542" />
      <rect x="68" y="42" width="16" height="8" fill="#B8AEB8" />
      <rect x="84" y="42" width="9" height="8" fill="#968C99" />
      <rect x="86" y="44" width="5" height="6" fill="#45424F" />

      {/* Second Curved Roof Tier */}
      <path d="M58 50 h38 v3 h4 v4 h-46 v-4 h4 z" fill="#3A3542" />
      <rect x="60" y="51" width="34" height="2" fill="#7D7587" />
      <rect x="57" y="53" width="40" height="3" fill="#5E5668" />
      <rect x="62" y="52" width="6" height="3" fill="#689F62" />
      <rect x="76" y="54" width="8" height="3" fill="#4F824B" />
{/* Bunting Flags & Small Green Pennants on Terrace */}
      <rect x="50" y="57" width="2" height="11" fill="#3A3542" />
      <rect x="104" y="57" width="2" height="11" fill="#3A3542" />
      <rect x="106" y="58" width="5" height="3" fill="#689F62" />
      <rect x="52" y="59" width="24" height="1" fill="#3A3542" />
      <rect x="54" y="60" width="2" height="3" fill="#E07A5F" />
      <rect x="58" y="60" width="2" height="3" fill="#F4C95D" />
      <rect x="62" y="60" width="2" height="3" fill="#81B29A" />
      <rect x="66" y="60" width="2" height="3" fill="#E07A5F" />
      <rect x="70" y="60" width="2" height="3" fill="#F4C95D" />

      {/* Top Tier Balustrade */}
      <rect x="48" y="66" width="60" height="6" fill="#3A3542" />
      <rect x="50" y="67" width="38" height="4" fill="#B8AEB8" />
      <rect x="88" y="67" width="18" height="4" fill="#8E8491" />
      <rect x="62" y="64" width="9" height="6" fill="#689F62" />
      <rect x="64" y="65" width="5" height="4" fill="#82B87A" />

      {/* Middle Tier (3 Front Gothic Arches + 2 Side Arches) */}
      <rect x="48" y="72" width="60" height="36" fill="#3A3542" />
      <rect x="50" y="73" width="38" height="34" fill="#C4BAC4" />
      <rect x="88" y="73" width="18" height="34" fill="#9E94A0" />

      <path d="M54 81 h4 v2 h2 v18 h-8 v-18 h2 z" fill="#3A3542" />
      <path d="M55 83 h2 v2 h2 v15 h-6 v-15 h2 z" fill="#F8F9FA" />
      <path d="M66 79 h6 v3 h2 v19 h-10 v-19 h2 z" fill="#3A3542" />
      <path d="M67 81 h4 v2 h2 v17 h-8 v-17 h2 z" fill="#45424F" />
      <path d="M79 81 h4 v2 h2 v18 h-8 v-18 h2 z" fill="#3A3542" />
      <path d="M80 83 h2 v2 h2 v15 h-6 v-15 h2 z" fill="#45424F" />

      <path d="M91 82 h3 v18 h-5 v-16 h2 z" fill="#3A3542" />
      <path d="M99 82 h3 v18 h-5 v-16 h2 z" fill="#3A3542" />

      {/* Hanging Pixel Lanterns on Middle Tier */}
      <rect x="44" y="80" width="3" height="6" fill="#3A3542" />
      <rect x="45" y="81" width="1" height="4" fill={isNightMode ? '#F4C95D' : '#E2D8CE'} />
      <rect x="109" y="80" width="3" height="6" fill="#3A3542" />
      <rect x="110" y="81" width="1" height="4" fill={isNightMode ? '#F4C95D' : '#E2D8CE'} />

      {/* Middle Cornice & Mossy Ledge */}
      <rect x="44" y="106" width="68" height="6" fill="#3A3542" />
      <rect x="46" y="107" width="42" height="4" fill="#B59B94" />
      <rect x="88" y="107" width="22" height="4" fill="#8C7672" />
      <rect x="58" y="103" width="10" height="8" fill="#689F62" />
      <rect x="60" y="104" width="6" height="5" fill="#92C48A" />
      <rect x="82" y="105" width="7" height="6" fill="#4F824B" />
      <rect x="96" y="106" width="10" height="5" fill="#689F62" />

      {/* Bottom Tier (3 Grand Front Pointed Arches + 2 Side Arches) */}
      <rect x="46" y="112" width="64" height="44" fill="#3A3542" />
      <rect x="48" y="113" width="40" height="42" fill="#CFC6D0" />
<rect x="88" y="113" width="20" height="42" fill="#A49AA6" />

      <path d="M52 121 h4 v3 h2 v26 h-8 v-26 h2 z" fill="#3A3542" />
      <path d="M53 124 h2 v2 h2 v23 h-6 v-23 h2 z" fill="#F8FAFC" />
      <path d="M64 119 h8 v4 h2 v27 h-12 v-27 h2 z" fill="#3A3542" />
      <path d="M65 122 h6 v3 h2 v24 h-10 v-24 h2 z" fill="#45424F" />
      <path d="M78 121 h4 v3 h2 v26 h-8 v-26 h2 z" fill="#3A3542" />
      <path d="M79 124 h2 v2 h2 v23 h-6 v-23 h2 z" fill="#45424F" />

      <path d="M91 123 h4 v27 h-6 v-24 h2 z" fill="#3A3542" />
      <path d="M100 123 h4 v27 h-6 v-24 h2 z" fill="#3A3542" />

      {/* Base Stone Plinth */}
      <rect x="44" y="152" width="68" height="6" fill="#3A3542" />
      <rect x="46" y="153" width="42" height="4" fill="#B8AEB8" />
      <rect x="88" y="153" width="22" height="4" fill="#8E8491" />

      {/* Ground Spotlights Around the Grass Island */}
      {[36, 48, 74, 98, 114, 122].map((sx, idx) => (
        <g key={idx}>
          <rect x={sx} y="151" width="6" height="7" fill="#252B36" />
          <rect x={sx + 1} y="152" width="4" height="4" fill="#484C62" />
          <rect x={sx + 2} y="153" width="2" height="2" fill={spotlightGlow} />
        </g>
      ))}
      {[42, 82, 120].map((lx, idx) => (
        <rect key={idx} x={lx} y="160" width="3" height="4" fill="#252B36" />
      ))}
    </svg>
  );
};

// 4. NHÀ THỜ LỚN HÀ NỘI
const PixelNhaThoLon = ({ isNightMode, className = '' }) => {
  const roseGlow = isNightMode ? '#F4C95D' : '#3E4246';
  return (
    <svg
      viewBox="0 0 130 175"
      className={`w-full h-auto block ${className}`}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* Left & Right Symmetrical Gothic Bell Towers */}
      {[8, 86].map((tx, tIdx) => (
        <g key={tIdx}>
          <rect x={tx} y="16" width="3" height="6" fill="#25201E" />
          <rect x={tx + 33} y="16" width="3" height="6" fill="#25201E" />
          <rect x={tx} y="19" width="36" height="8" fill="#25201E" />
          <rect x={tx + 1} y="20" width="34" height="6" fill="#7E8285" />
          {[3, 7, 11, 15, 19, 23, 27, 31].map((cx) => (
            <rect key={cx} x={tx + cx} y="21" width="2" height="4" fill="#E8E4DC" />
          ))}

          <rect x={tx} y="27" width="36" height="145" fill="#25201E" />
          <rect x={tx + 2} y="28" width="32" height="143" fill="#828689" />

          {/* Weathered Dark Moss / Patina Patches on Stone */}
          <rect x={tx + 4} y="30" width="8" height="12" fill="#5A6058" />
          <rect x={tx + 22} y="55" width="9" height="16" fill="#525750" />
          <rect x={tx + 5} y="88" width="10" height="18" fill="#5A6058" />
          <rect x={tx + 20} y="122" width="11" height="15" fill="#525750" />

          {/* 3 Stories of Paired Gothic Pointed Lancet Windows */}
          {[34, 64, 96].map((wy, wIdx) => (
            <g key={wIdx}>
<rect x={tx} y={wy - 4} width="36" height="2" fill="#25201E" />
              {[6, 20].map((wx) => (
                <g key={wx}>
                  <path d={`M${tx + wx + 2} ${wy} h6 v3 h2 v18 h-10 v-18 h2 z`} fill="#25201E" />
                  <path
                    d={`M${tx + wx + 3} ${wy + 2} h4 v2 h2 v16 h-8 v-16 h2 z`}
                    fill={isNightMode && wIdx === 2 ? '#C29B48' : '#3C4044'}
                  />
                  {[4, 8, 12, 16].map((ly) => (
                    <rect key={ly} x={tx + wx + 2} y={wy + ly} width="6" height="1" fill="#25201E" />
                  ))}
                </g>
              ))}
            </g>
          ))}

          {/* Ground Floor Pointed Side Portal Door */}
          <rect x={tx} y="126" width="36" height="2" fill="#25201E" />
          <path d={`M${tx + 12} 142 h12 v4 h2 v25 h-16 v-25 h2 z`} fill="#25201E" />
          <path d={`M${tx + 14} 145 h8 v3 h2 v22 h-12 v-22 h2 z`} fill="#5C382C" />
        </g>
      ))}

      {/* Central Gabled Bay */}
      <rect x="63" y="42" width="4" height="14" fill="#25201E" />
      <rect x="59" y="46" width="12" height="4" fill="#25201E" />
      <rect x="64" y="43" width="2" height="12" fill="#A69F91" />
      <rect x="60" y="47" width="10" height="2" fill="#A69F91" />

      <path d="M62 55 L44 72 L86 72 L68 55 Z" fill="#25201E" />
      <path d="M63 57 L46 72 L84 72 L67 57 Z" fill="#7E8285" />
      <rect x="44" y="72" width="42" height="100" fill="#25201E" />
      <rect x="45" y="73" width="40" height="98" fill="#828689" />
      <rect x="47" y="95" width="8" height="18" fill="#5A6058" />
      <rect x="75" y="102" width="8" height="16" fill="#525750" />

      {/* Circular White Clock Face */}
      <rect x="60" y="64" width="10" height="10" fill="#25201E" />
      <rect x="61" y="65" width="8" height="8" fill="#F4F1EA" />
      <rect x="64" y="66" width="1" height="4" fill="#25201E" />
      <rect x="64" y="69" width="3" height="1" fill="#25201E" />

      {/* White Statue in Pointed Niche */}
      <path d="M62 79 h6 v14 h-6 z" fill="#25201E" />
      <rect x="63" y="81" width="4" height="10" fill="#F1EFEA" />

      {/* Central Circular Rose Window */}
      <path d="M58 97 h14 v2 h2 v14 h-2 v2 h-14 v-2 h-2 v-14 h2 z" fill="#25201E" />
      <rect x="59" y="99" width="12" height="14" fill={roseGlow} />
      <rect x="64" y="98" width="2" height="16" fill="#25201E" />
      <rect x="57" y="105" width="16" height="2" fill="#25201E" />
      <rect x="62" y="103" width="6" height="6" fill={isNightMode ? '#FFF1D0' : '#64686B'} />

      {[48, 55, 62, 69, 76].map((ax) => (
        <rect key={ax} x={ax} y="120" width="5" height="9" fill="#25201E" />
      ))}

      {/* Grand Central Pointed Portal & Wooden Double Doors */}
      <path d="M56 135 h18 v5 h3 v31 h-24 v-31 h3 z" fill="#25201E" />
      <path d="M58 138 h14 v4 h2 v28 h-18 v-28 h2 z" fill="#5C382C" />
<rect x="64" y="138" width="2" height="32" fill="#25201E" />

      {/* 2 Green Shrubs Flanking Central Door */}
      {[44, 79].map((bx, idx) => (
        <g key={idx}>
          <rect x={bx} y="157" width="7" height="7" fill="#25201E" />
          <rect x={bx + 1} y="158" width="5" height="5" fill="#5A874B" />
          <rect x={bx + 1} y="164" width="5" height="4" fill="#6E6A63" />
        </g>
      ))}

      {/* Continuous Wrought-Iron Pixel Fence Across Front Bottom */}
      <rect x="4" y="163" width="122" height="2" fill="#25201E" />
      <rect x="4" y="171" width="122" height="3" fill="#25201E" />
      {Array.from({ length: 40 }).map((_, idx) => (
        <rect key={idx} x={6 + idx * 3} y="163" width="1" height="9" fill="#25201E" />
      ))}
    </svg>
  );
};

// 5. TRÀNG TIỀN PLAZA
const PixelTrangTienPlaza = ({ isNightMode, className = '' }) => {
  const winPane = isNightMode ? '#F4C95D' : '#6B7E87';
  return (
    <svg
      viewBox="0 0 130 175"
      className={`w-full h-auto block ${className}`}
      style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
    >
      {/* Top Spire & Dark Charcoal Ribbed Dome */}
      <rect x="63" y="34" width="2" height="10" fill="#25201E" />
      <rect x="61" y="43" width="6" height="5" fill="#25201E" />
      <path d="M46 48 h36 v4 h6 v6 h4 v10 h-56 v-10 h4 v-6 h6 z" fill="#25201E" />
      <path d="M48 50 h32 v3 h6 v6 h4 v8 h-52 v-8 h4 v-6 h6 z" fill="#3C4046" />
      <rect x="52" y="50" width="6" height="17" fill="#50555C" />
      <rect x="63" y="49" width="2" height="18" fill="#25201E" />
      <rect x="74" y="50" width="8" height="17" fill="#2B2E33" />

      {/* Curved White Pediment with "TRANG TIEN PLAZA" */}
      <path d="M36 65 h56 v4 h4 v9 h-64 v-9 h4 z" fill="#25201E" />
      <path d="M38 67 h52 v3 h4 v7 h-60 v-7 h4 z" fill="#F4EFE6" />
      <text
        x="64"
        y="73"
        textAnchor="middle"
        fill="#25201E"
        fontSize="5.2"
        fontWeight="bold"
        fontFamily="monospace"
      >
        TRANG TIEN
      </text>
      <text
        x="64"
        y="77"
        textAnchor="middle"
        fill="#25201E"
        fontSize="3.8"
        fontWeight="bold"
        fontFamily="monospace"
      >
        PLAZA
      </text>

      {/* Upper Golden-Ochre Facade & Side Wings */}
      <rect x="14" y="78" width="102" height="72" fill="#25201E" />
      <rect x="16" y="79" width="98" height="70" fill="#D99B4E" />
      <rect x="98" y="79" width="16" height="70" fill="#B87A32" />

      <rect x="46" y="82" width="36" height="18" fill="#25201E" />
      <rect x="48" y="84" width="32" height="14" fill="#9E8C7A" />
      {[24, 90].map((px) => (
        <g key={px}>
          <rect x={px} y="92" width="10" height="56" fill="#25201E" />
          <rect x={px + 2} y="94" width="6" height="52" fill="#F4EFE6" />
        </g>
      ))}

      {/* Projecting Central Balcony with White Balustrade */}
<rect x="34" y="102" width="60" height="8" fill="#25201E" />
      <rect x="36" y="103" width="56" height="6" fill="#F4EFE6" />
      {[39, 44, 49, 54, 59, 64, 69, 74, 79, 84, 89].map((bx) => (
        <rect key={bx} x={bx} y="105" width="2" height="3" fill="#25201E" />
      ))}

      {/* 3 Tall Blue-Grey Multi-Pane Windows in Central Bay */}
      <rect x="36" y="110" width="56" height="38" fill="#E8B268" />
      {[40, 54, 76].map((wx, idx) => {
        const wWidth = idx === 1 ? 18 : 10;
        return (
          <g key={wx}>
            <rect x={wx} y="114" width={wWidth} height="30" fill="#25201E" />
            <rect x={wx + 1} y="115" width={wWidth - 2} height="28" fill={winPane} />
            <rect x={wx + Math.floor(wWidth / 2)} y="115" width="1" height="28" fill="#25201E" />
            <rect x={wx + 1} y="124" width={wWidth - 2} height="2" fill="#D99B4E" />
          </g>
        );
      })}

      {/* Broad White Cornice Above Ground Colonnade */}
      <rect x="6" y="146" width="120" height="7" fill="#25201E" />
      <rect x="8" y="147" width="116" height="5" fill="#F4EFE6" />
      <rect x="10" y="150" width="112" height="2" fill="#D8CFC2" />

      {/* Ground Floor Colonnade */}
      <rect x="10" y="153" width="110" height="20" fill="#25201E" />
      <rect x="12" y="154" width="106" height="18" fill="#DCD4C6" />
      <rect x="24" y="157" width="14" height="15" fill="#322729" />
      <rect x="46" y="156" width="24" height="16" fill="#261D1F" />
      <rect x="78" y="157" width="14" height="15" fill="#322729" />
      <rect x="102" y="157" width="5" height="15" fill="#261D1F" />
      <rect x="110" y="157" width="5" height="15" fill="#261D1F" />

      <rect x="2" y="172" width="126" height="3" fill="#25201E" />
    </svg>
  );
};

// Dedicated Compact Pixel Illustration for each Landmark Card in the Deck
const LandmarkCardSprite = ({ id, isNightMode }) => {
  switch (id) {
    case 'cot_co':
      return <PixelCotCoHaNoi isNightMode={isNightMode} className="max-h-28 w-auto mx-auto" />;
    case 'lang_bac':
      return <PixelLangBac isNightMode={isNightMode} className="max-h-28 w-auto mx-auto" />;
    case 'hoan_kiem':
      return <PixelThapRua isNightMode={isNightMode} className="max-h-28 w-auto mx-auto" />;
    case 'nha_tho_lon':
      return <PixelNhaThoLon isNightMode={isNightMode} className="max-h-28 w-auto mx-auto" />;
    case 'trang_tien':
      return <PixelTrangTienPlaza isNightMode={isNightMode} className="max-h-28 w-auto mx-auto" />;
    case 'cau_the_huc':
      return (
        <svg viewBox="0 0 96 64" className="h-24 w-auto mx-auto" style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <rect x="4" y="46" width="88" height="12" fill="#4F8A62" />
          <rect x="10" y="50" width="76" height="4" fill="#75C9C3" />
          <path d="M8 42 h14 v-4 h16 v-3 h20 v3 h16 v4 h14 v6 h-80 z" fill="#252B36" />
<path d="M10 41 h14 v-4 h16 v-3 h16 v3 h16 v4 h14 v4 h-76 z" fill="#C94C3A" />
          {[14, 26, 38, 50, 62, 74].map((px) => (
            <g key={px}>
              <rect x={px} y="28" width="4" height="14" fill="#C94C3A" />
              <rect x={px + 1} y="25" width="2" height="3" fill="#F4C95D" />
            </g>
          ))}
          {[18, 34, 60, 76].map((wx) => (
            <rect key={wx} x={wx} y="44" width="4" height="10" fill="#5C2D24" />
          ))}
        </svg>
      );
    case 'ta_hien':
      return (
        <svg viewBox="0 0 96 64" className="h-24 w-auto mx-auto" style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <rect x="14" y="10" width="32" height="48" fill="#252B36" />
          <rect x="16" y="12" width="28" height="44" fill="#E5A93C" />
          <rect x="48" y="14" width="34" height="44" fill="#252B36" />
          <rect x="50" y="16" width="30" height="40" fill="#C94C3A" />
          <rect x="20" y="18" width="8" height="12" fill="#4F8A62" />
          <rect x="32" y="18" width="8" height="12" fill="#4F8A62" />
          <rect x="56" y="22" width="8" height="10" fill="#FFF1D0" />
          <rect x="68" y="22" width="8" height="10" fill="#FFF1D0" />
          <rect x="22" y="34" width="20" height="6" fill="#252B36" />
          <rect x="24" y="35" width="16" height="4" fill="#F4C95D" />
          <rect x="54" y="36" width="22" height="6" fill="#252B36" />
          <rect x="56" y="37" width="18" height="4" fill="#75C9C3" />
          <rect x="24" y="50" width="6" height="6" fill="#E05368" />
          <rect x="34" y="50" width="6" height="6" fill="#75C9C3" />
          <rect x="60" y="50" width="6" height="6" fill="#F4C95D" />
        </svg>
      );
    case 'cho_dong_xuan':
      return (
        <svg viewBox="0 0 96 64" className="h-24 w-auto mx-auto" style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M10 26 L26 12 L42 26 V56 H10 Z" fill="#252B36" />
          <path d="M12 27 L26 15 L40 27 V54 H12 Z" fill="#E5A93C" />
          <path d="M32 22 L48 8 L64 22 V56 H32 Z" fill="#252B36" />
          <path d="M34 23 L48 11 L62 23 V54 H34 Z" fill="#F4C95D" />
          <path d="M54 26 L70 12 L86 26 V56 H54 Z" fill="#252B36" />
          <path d="M56 27 L70 15 L84 27 V54 H56 Z" fill="#E5A93C" />
          <rect x="23" y="22" width="6" height="6" fill="#252B36" />
          <rect x="44" y="18" width="8" height="8" fill="#252B36" />
          <rect x="46" y="20" width="4" height="4" fill="#FFF1D0" />
          <rect x="67" y="22" width="6" height="6" fill="#252B36" />
          <rect x="18" y="38" width="14" height="16" fill="#252B36" />
          <rect x="40" y="34" width="16" height="20" fill="#252B36" />
          <rect x="64" y="38" width="14" height="16" fill="#252B36" />
        </svg>
      );
    case 'nha_co_ma_may':
      return (
<svg viewBox="0 0 96 64" className="h-24 w-auto mx-auto" style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M16 20 L24 10 H72 L80 20 Z" fill="#252B36" />
          <path d="M19 19 L25 12 H71 L77 19 Z" fill="#8C4839" />
          <rect x="20" y="20" width="56" height="36" fill="#252B36" />
          <rect x="22" y="22" width="52" height="32" fill="#FFF1D0" />
          <rect x="26" y="25" width="44" height="12" fill="#5C382C" />
          <rect x="30" y="27" width="12" height="8" fill="#E5A93C" />
          <rect x="54" y="27" width="12" height="8" fill="#E5A93C" />
          <rect x="28" y="40" width="5" height="6" fill="#C94C3A" />
          <rect x="63" y="40" width="5" height="6" fill="#C94C3A" />
          <rect x="36" y="40" width="24" height="14" fill="#5C382C" />
        </svg>
      );
    case 'den_bach_ma':
      return (
        <svg viewBox="0 0 96 64" className="h-24 w-auto mx-auto" style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}>
          <path d="M12 24 h72 v4 h-8 v4 h-56 v-4 h-8 z" fill="#252B36" />
          <rect x="16" y="22" width="64" height="4" fill="#C94C3A" />
          <rect x="44" y="16" width="8" height="6" fill="#F4C95D" />
          <rect x="20" y="28" width="56" height="28" fill="#252B36" />
          <rect x="22" y="30" width="52" height="24" fill="#8C4839" />
          <rect x="26" y="30" width="4" height="24" fill="#F4C95D" />
          <rect x="66" y="30" width="4" height="24" fill="#F4C95D" />
          <rect x="38" y="34" width="20" height="16" fill="#FFF1D0" />
          <rect x="42" y="38" width="12" height="8" fill="#C94C3A" />
        </svg>
      );
    default: {
      const landmark = LANDMARKS_DATA.find((item) => item.id === id);
      const photo = landmark?.photo;
      return <div className="h-24 w-24 mx-auto border-2 border-[#252B36] bg-[#FFF1D0] overflow-hidden flex items-center justify-center">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="h-full w-full object-cover" />
        )}
        {!photo && <span className="px-1 text-center font-pixel text-sm text-[#252B36]">{landmark?.viName ?? id}</span>}
      </div>;
    }
  }
};


export { PixelCotCoHaNoi, PixelLangBac, PixelThapRua, PixelNhaThoLon, PixelTrangTienPlaza, LandmarkCardSprite };
