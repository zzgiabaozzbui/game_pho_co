'use client';

import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';

// ==========================================
// 1. CONSTANTS & CULTURAL DATA
// ==========================================
const PALETTE = {
  midnight: '#17213B',
  brick: '#C94C3A',
  gold: '#F4C95D',
  leaf: '#4F8A62',
  cream: '#FFF1D0',
  turquoise: '#75C9C3',
  outline: '#252B36',
};

const LANDMARKS_DATA = [
  {
    id: 'cot_co',
    code: '01',
    viName: 'Cột Cờ Hà Nội',
    enName: 'Hanoi Flag Tower',
    cardColor: '#C94C3A',
    culturalTag: 'Di tích lịch sử',
    areaTag: 'Hoàng Thành',
    x: 16,
    y: 52,
    shortDesc: 'Kỳ đài hơn 200 năm tuổi với 3 tầng đế gạch đỏ trầm mặc và lá Quốc kỳ tung bay kiêu hãnh.',
    history: 'Xây dựng từ năm 1805 đến 1812 dưới triều Nguyễn, Cột cờ Hà Nội (Kỳ đài) là một trong số ít công trình trong khu vực Hoàng thành Thăng Long còn giữ nguyên vẹn kiến trúc gốc qua bao biến cố lịch sử.',
    memoryTitle: 'Huy Hiệu Kỳ Đài Đỏ',
    heroLandmark: true,
  },
  {
    id: 'lang_bac',
    code: '02',
    viName: 'Lăng Chủ Tịch Hồ Chí Minh',
    enName: 'Ho Chi Minh Mausoleum',
    cardColor: '#5B63B7',
    culturalTag: 'Di tích quốc gia',
    areaTag: 'Quảng trường Ba Đình',
    x: 12,
    y: 28,
    shortDesc: 'Công trình đá hoa cương uy nghiêm giữa Quảng trường Ba Đình lịch sử cùng hàng tiêu binh trang nghiêm.',
    history: 'Khánh thành năm 1975 tại Quảng trường Ba Đình, nơi Chủ tịch Hồ Chí Minh từng đọc bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa năm 1945.',
    memoryTitle: 'Sao Vàng Ba Đình',
    heroLandmark: true,
  },
  {
    id: 'hoan_kiem',
    code: '03',
    viName: 'Tháp Rùa — Hồ Hoàn Kiếm',
    enName: 'Turtle Tower & Hoan Kiem Lake',
    cardColor: '#4F8A62',
    culturalTag: 'Biểu tượng Thủ đô',
    areaTag: 'Quận Hoàn Kiếm',
    x: 52,
    y: 66,
    shortDesc: 'Tháp cổ rêu phong trên gò đảo xanh biếc giữa lòng Hồ Gươm, trái tim ngàn năm của Thủ đô.',
    history: 'Được xây dựng vào cuối thế kỷ 19 trên gò Rùa, công trình giao thoa độc đáo giữa kiến trúc vòm nhọn Gothic phương Tây và mái đao cong truyền thống Việt Nam, gắn liền với truyền thuyết vua Lê Thái Tổ trả gươm báu.',
    memoryTitle: 'Tháp Rùa Lục Bảo',
    heroLandmark: true,
  },
  {
    id: 'nha_tho_lon',
    code: '04',
    viName: 'Nhà Thờ Lớn Hà Nội',
    enName: "St. Joseph's Cathedral",
    cardColor: '#D96B43',
    culturalTag: 'Kiến trúc Gothic',
    areaTag: 'Phố Nhà Chung',
    x: 34,
    y: 68,
    shortDesc: 'Kiến trúc Gothic đá xám nhuốm màu thời gian với hai tháp chuông cao vút và nhịp sống trà chanh vỉa hè.',
    history: 'Khánh thành vào dịp Giáng sinh năm 1886, Nhà thờ Lớn được thiết kế phỏng theo mẫu Nhà thờ Đức Bà Paris với những bức tường đá trát vữa rêu phong đặc trưng và khung cửa sổ kính màu lộng lẫy.',
    memoryTitle: 'Chuông Đồng Nhà Thờ',
    heroLandmark: true,
  },
  {
    id: 'trang_tien',
    code: '05',
viName: 'Tràng Tiền Plaza',
    enName: 'Trang Tien Plaza',
    cardColor: '#E5A93C',
    culturalTag: 'Kiến trúc Pháp',
    areaTag: 'Phố Tràng Tiền',
    x: 64,
    y: 82,
    shortDesc: 'Vẻ đẹp tân cổ điển Pháp rực rỡ sắc vàng kem bên góc Hồ Gươm và hương vị kem Tràng Tiền tuổi thơ.',
    history: 'Tiền thân là nhà bách hóa Godard xây dựng năm 1901 bởi người Pháp, sau trở thành Bách hóa Tổng hợp Hà Nội và nay là Tràng Tiền Plaza — biểu tượng phồn hoa ngay góc phố Hàng Khay - Tràng Tiền.',
    memoryTitle: 'Kem Ốc Quế Tràng Tiền',
    heroLandmark: true,
  },
  {
    id: 'cau_the_huc',
    code: '06',
    viName: 'Cầu Thê Húc & Đền Ngọc Sơn',
    enName: 'The Huc Bridge & Ngoc Son Temple',
    cardColor: '#E05368',
    culturalTag: 'Di sản văn hóa',
    areaTag: 'Đảo Ngọc Hồ Gươm',
    x: 62,
    y: 54,
    shortDesc: 'Dải lụa đỏ son uốn cong nơi ánh ban mai đọng lại, dẫn lối vào đảo Ngọc linh thiêng.',
    history: 'Do danh sĩ Nguyễn Văn Siêu xây dựng năm 1865. Tên cầu mang ý nghĩa "Nơi tụ hội của ánh sáng mặt trời buổi sớm", nối liền bờ Hồ Gươm với Tháp Bút, Đài Nghiên và Đền Ngọc Sơn.',
    memoryTitle: 'Thẻ Gỗ Cầu Thê Húc',
    heroLandmark: false,
  },
  {
    id: 'ta_hien',
    code: '07',
    viName: 'Phố Cổ Tạ Hiện',
    enName: 'Ta Hien Beer Street',
    cardColor: '#8B5CF6',
    culturalTag: 'Phố cổ về đêm',
    areaTag: 'Phường Hàng Buồm',
    x: 56,
    y: 28,
    shortDesc: 'Ngã tư quốc tế sôi động với những dãy nhà cổ hai tầng kiểu Á - Âu và văn hóa bia hơi vỉa hè.',
    history: 'Xưa kia thuộc khu phố Quảng Lạc nổi tiếng với rạp hát tuồng cổ. Ngày nay Tạ Hiện là điểm giao thoa văn hóa nhộn nhịp bậc nhất về đêm của khu vực 36 phố phường.',
    memoryTitle: 'Cốc Bia Hơi Tạ Hiện',
    heroLandmark: false,
  },
  {
    id: 'cho_dong_xuan',
    code: '08',
    viName: 'Chợ Đồng Xuân',
    enName: 'Dong Xuan Market',
    cardColor: '#2A9D8F',
    culturalTag: 'Chợ cổ trăm năm',
    areaTag: 'Phố Đồng Xuân',
    x: 45,
    y: 14,
    shortDesc: 'Khu chợ đầu mối lớn nhất khu phố cổ với 5 mái vòm hoa thị lịch sử và hẻm ẩm thực trứ danh.',
    history: 'Được thành lập năm 1889 khi chính quyền quy tập hai chợ cổ Cầu Đông và Bạch Mã. Trải qua hơn một thế kỷ, chợ vẫn giữ mặt tiền hình vòm đặc trưng cùng nhịp buôn bán tấp nập.',
    memoryTitle: 'Túi Quà Đồng Xuân',
    heroLandmark: false,
  },
  {
    id: 'nha_co_ma_may',
    code: '09',
    viName: 'Nhà Cổ 87 Mã Mây',
    enName: 'Ma May Ancient House',
    cardColor: '#B5654D',
    culturalTag: 'Nhà ống cổ truyền',
    areaTag: 'Phố Mã Mây',
    x: 72,
    y: 32,
    shortDesc: 'Ngôi nhà ống truyền thống cuối thế kỷ 19 với sân giếng trời, gỗ lim chạm khắc và nếp sống Hà thành xưa.',
    history: 'Là một trong 14 ngôi nhà cổ tiêu biểu được bảo tồn nguyên trạng tại Hà Nội, thể hiện rõ nét kiến trúc "trước buôn bán, sau sinh hoạt" với các lớp nhà nối nhau qua giếng trời thoáng đãng.',
    memoryTitle: 'Đèn Lồng Phố Mã Mây',
heroLandmark: false,
  },
  {
    id: 'den_bach_ma',
    code: '10',
    viName: 'Đền Bạch Mã (Hàng Buồm)',
    enName: 'Bach Ma Temple',
    cardColor: '#D97706',
    culturalTag: 'Thăng Long Tứ Trấn',
    areaTag: '76 Hàng Buồm',
    x: 68,
    y: 22,
    shortDesc: 'Ngôi đền cổ nhất Thăng Long trấn giữ hướng Đông trong "Thăng Long Tứ Trấn".',
    history: 'Được xây dựng từ thế kỷ thứ 9 để thờ thần Long Đỗ. Tương truyền khi vua Lý Thái Tổ dời đô về Thăng Long năm 1010, ngựa trắng từ đền bước ra chỉ đường xây thành vững chắc.',
    memoryTitle: 'Ấn Ngựa Trắng Thăng Long',
    heroLandmark: false,
  },
];

const FOODS_DATA = [
  {
    id: 'bun_cha',
    viName: 'Bún Chả Hà Nội',
    enName: 'Hanoi Grilled Pork & Vermicelli',
    category: 'Món chính',
    priceTag: '45.000đ',
    shortDesc: 'Bát gỗ ấm áp đầy ắp chả viên, chả miếng nướng than hoa óng ả, bún rối trắng ngần, xà lách và dưa góp.',
    cultureNote: 'Bún chả là thức quà trưa kinh điển của người Hà Nội. Thịt ba chỉ và thịt băm ướp nước mắm, đường, hành tỏi rồi kẹp vỉ tre nướng trên than hồng cho đến khi xém cạnh thơm lừng, ăn kèm nước chấm chua ngọt có đu đủ xanh và cà rốt.',
  },
  {
    id: 'pho_bo',
    viName: 'Phở Bò Gia Truyền',
    enName: 'Traditional Beef Noodle Soup',
    category: 'Món chính',
    priceTag: '55.000đ',
    shortDesc: 'Tô phở đầy đặn với thịt bò tái hồng, nạm gầu chín mềm, bò viên, sách bò, gân trong veo, giá đỗ, chanh và húng quế.',
    cultureNote: 'Tinh hoa của Phở Hà Nội nằm ở nồi nước dùng ninh từ xương ống bò suốt nhiều giờ cùng thảo quả, quế thanh, gừng nướng và hành khô nướng thơm dịu, tạo nên vị ngọt thanh tao.',
  },
  {
    id: 'ca_phe_trung',
    viName: 'Cà Phê Trứng Phố Cổ',
    enName: 'Hanoi Egg Coffee',
    category: 'Đồ uống',
    priceTag: '35.000đ',
    shortDesc: 'Ly thủy tinh có khía đựng lớp kem trứng vàng óng béo ngậy trên nền cà phê đen đậm, đặt trong bát nước ấm.',
    cultureNote: 'Ra đời vào những năm 1940 tại Hà Nội bởi cụ Nguyễn Văn Giảng, cà phê trứng sử dụng lòng đỏ trứng gà tươi đánh bông mịn như kem tiramisu, giữ ấm trong chén nước nóng để thưởng thức trọn vẹn hương vị.',
  },
  {
    id: 'banh_mi',
    viName: 'Bánh Mì Sốt Tiêu & Pate',
    enName: 'Hanoi Crispy Baguette',
    category: 'Ăn nhẹ',
    priceTag: '25.000đ',
    shortDesc: 'Ổ bánh mì vỏ giòn rụm phết pate gan béo bùi, xá xíu, dưa chuột, rau mùi và chút tương ớt cay nồng.',
    cultureNote: 'Bánh mì Hà Nội mang nét riêng với lớp vỏ mỏng giòn tan, ruột đặc vừa phải, kẹp nhân truyền thống gồm bơ, pate gan thơm ngậy, thịt nguội, chả lụa và dưa góp chua dịu.',
  },
  {
    id: 'cha_ca',
    viName: 'Chả Cá Lã Vọng',
    enName: 'Turmeric Fish with Dill',
    category: 'Món chính',
    priceTag: '120.000đ',
    shortDesc: 'Cá lăng tẩm nghệ vàng ươm đảo nóng trên chảo gang cùng ngập tràn thì là, hành hoa, ăn kèm bún và lạc rang.',
cultureNote: 'Món ăn danh tiếng đến mức một con phố trong khu phố cổ được đổi tên thành phố Chả Cá. Khi ăn, thực khách gắp miếng cá nóng hổi quyện cùng thì là, bún rối và chút mắm tôm đánh sủi bọt với chanh ớt.',
  },
  {
    id: 'bun_thang',
    viName: 'Bún Thang Phố Cổ',
    enName: 'Hanoi Royal Vermicelli Soup',
    category: 'Món chính',
    priceTag: '50.000đ',
    shortDesc: 'Bức tranh ngũ sắc tinh tế với trứng tráng mỏng thái chỉ, lườn gà xé, giò lụa hồng, nấm hương và tôm bông.',
    cultureNote: 'Được mệnh danh là món ăn cầu kỳ bậc nhất đất Kinh kỳ, bún thang đòi hỏi sự tỉ mỉ trong cách thái chỉ gần 20 nguyên liệu xếp đều như cánh hoa trên mặt bát bún sợi nhỏ.',
  },
  {
    id: 'banh_tom',
    viName: 'Bánh Tôm Hồ Tây',
    enName: 'West Lake Crispy Shrimp Cake',
    category: 'Ăn nhẹ',
    priceTag: '40.000đ',
    shortDesc: 'Tôm nước ngọt tươi nguyên vỏ chiên giòn rụm cùng khoai lang thái sợi vàng ươm, cuốn rau sống chấm nước mắm.',
    cultureNote: 'Thức quà chiều gắn liền với những cơn gió mát lành bên đường Thanh Niên giữa Hồ Tây và hồ Trúc Bạch.',
  },
  {
    id: 'com_ha_noi',
    viName: 'Cốm Non Làng Vòng',
    enName: 'Young Green Sticky Rice',
    category: 'Ăn nhẹ',
    priceTag: '30.000đ',
    shortDesc: 'Hạt lúa nếp cái hoa vàng non dẻo thơm màu ngọc bích, gói trong hai lớp lá ráy và lá sen buộc rơm nếp.',
    cultureNote: 'Thức quà thanh nhã báo hiệu mùa thu Hà Nội về, thường được nhâm nhi chậm rãi cùng chuối tiêu trứng cuốc hoặc chén trà sen thơm ngát.',
  },
];

// ==========================================
// 2. CONTEXT & PERSISTENT STATE
// ==========================================
const QuestContext = createContext();

const QuestProvider = ({ children }) => {
  const [isNightMode, setIsNightMode] = useState(false);
  const [collectedLandmarks, setCollectedLandmarks] = useState(['hoan_kiem']);
  const [collectedFoods, setCollectedFoods] = useState(['pho_bo']);
  const [collectedTokens, setCollectedTokens] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    try {
      const savedL = localStorage.getItem('hpq_landmarks_v3');
      const savedF = localStorage.getItem('hpq_foods_v3');
      const savedT = localStorage.getItem('hpq_tokens_v3');
      const savedTheme = localStorage.getItem('hpq_theme_v3');
      if (savedL) setCollectedLandmarks(JSON.parse(savedL));
      if (savedF) setCollectedFoods(JSON.parse(savedF));
      if (savedT) setCollectedTokens(JSON.parse(savedT));
      if (savedTheme === 'night') setIsNightMode(true);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hpq_landmarks_v3', JSON.stringify(collectedLandmarks));
      localStorage.setItem('hpq_foods_v3', JSON.stringify(collectedFoods));
      localStorage.setItem('hpq_tokens_v3', JSON.stringify(collectedTokens));
      localStorage.setItem('hpq_theme_v3', isNightMode ? 'night' : 'day');
    } catch (e) {
console.error(e);
    }
  }, [collectedLandmarks, collectedFoods, collectedTokens, isNightMode]);

  const showNotification = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const toggleLandmark = (id, name) => {
    if (!collectedLandmarks.includes(id)) {
      setCollectedLandmarks((prev) => [...prev, id]);
      showNotification(`+1 Ký ức địa danh: ${name}!`);
    }
  };

  const toggleFood = (id, name) => {
    if (collectedFoods.includes(id)) {
      setCollectedFoods((prev) => prev.filter((item) => item !== id));
      showNotification(`Đã gỡ "${name}" khỏi sổ tay ẩm thực.`);
    } else {
      setCollectedFoods((prev) => [...prev, id]);
      showNotification(`+1 Món ngon Hà Nội: ${name}!`);
    }
  };

  const unlockToken = (id, name) => {
    if (!collectedTokens.includes(id)) {
      setCollectedTokens((prev) => [...prev, id]);
      showNotification(`★ Mở khóa kỷ vật phố cổ: ${name}!`);
    }
  };

  const resetAllProgress = () => {
    setCollectedLandmarks([]);
    setCollectedFoods([]);
    setCollectedTokens([]);
    localStorage.removeItem('hpq_landmarks_v3');
    localStorage.removeItem('hpq_foods_v3');
    localStorage.removeItem('hpq_tokens_v3');
    showNotification('Đã đặt lại toàn bộ sổ tay hành trình!');
  };

  const totalPossible = LANDMARKS_DATA.length + FOODS_DATA.length + 3;
  const totalCollected = collectedLandmarks.length + collectedFoods.length + collectedTokens.length;
  const completionPct = Math.round((totalCollected / totalPossible) * 100);

  return (
    <QuestContext.Provider
      value={{
        isNightMode,
        setIsNightMode,
        collectedLandmarks,
        collectedFoods,
        collectedTokens,
        toggleLandmark,
        toggleFood,
        unlockToken,
        resetAllProgress,
        completionPct,
        toastMsg,
        showNotification,
      }}
    >
      {children}
    </QuestContext.Provider>
  );
};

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
const PixelLangBac = ({ className = '' }) => {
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
    default:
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
  }
};

// ==========================================
// 3B. STANDARDIZED SECTION HEADING COMPONENT
// ==========================================
const SectionHeading = ({
  badgeText,
  badgeBg = '#C94C3A',
  badgeTextColor = '#FFF1D0',
  title,
  subtitle,
  align = 'center',
  isNightMode = false,
  rightSlot = null,
}) => {
  const isCenter = align === 'center';
  return (
    <div
      className={`mb-10 ${
        isCenter
          ? 'text-center flex flex-col items-center'
          : 'flex flex-col lg:flex-row lg:items-end justify-between gap-6'
      }`}
    >
      <div className={isCenter ? 'max-w-3xl mx-auto' : 'max-w-3xl'}>
        {badgeText && (
          <div
            className="inline-block px-4 py-1 rounded-full border-2 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[18px] sm:text-[20px] leading-none tracking-[0.03em] font-normal uppercase mb-3"
            style={{ backgroundColor: badgeBg, color: badgeTextColor }}
          >
            ★ {badgeText}
          </div>
        )}
        <h2
          className="font-pixel text-[32px] sm:text-[42px] md:text-[52px] leading-[1.1] tracking-[0.03em] font-normal uppercase"
          style={{
            color: isNightMode ? '#FFF1D0' : '#252B36',
textShadow: isNightMode
              ? '3px 3px 0px #252B36, 0px 4px 0px #C94C3A'
              : '2px 2px 0px #FFF1D0, 4px 4px 0px rgba(37,43,54,0.22)',
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="font-pixel text-[20px] sm:text-[24px] leading-[1.25] font-normal opacity-90 mt-2">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};

// ==========================================
// 4. ULTRA-DETAILED PIXEL ART FOOD SPRITES
// ==========================================
const FoodPixelSprite = ({ id, size = 110 }) => {
  switch (id) {
    // 1. BÚN CHẢ
    case 'bun_cha':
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
    case 'pho_bo':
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

// ==========================================
// 5. FLOATING LOTUS STARRY BACKGROUND
//    (Hidden on Hero section, fades in on scroll)
// ==========================================
const LotusBackground = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.62;
      setVisible(window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const lotuses = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.5 + (i % 5) * 3) % 98}%`,
      delay: `${(i * 0.7) % 14}s`,
      duration: `${13 + (i % 7) * 2.5}s`,
      twinkleDelay: `${(i * 0.4) % 4}s`,
      scale: 0.65 + (i % 4) * 0.25,
      variant: i % 3,
    }));
  }, []);

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-1000 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {lotuses.map((l) => (
        <div
          key={l.id}
          className="absolute bottom-[-40px] lotus-particle"
          style={{
            left: l.left,
            animationDelay: `${l.delay}, ${l.twinkleDelay}`,
            animationDuration: `${l.duration}, 3.2s`,
            '--lotus-scale': l.scale,
          }}
        >
          <svg
            viewBox="0 0 16 16"
width="22"
            height="22"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="7" y="2" width="2" height="8" fill={l.variant === 0 ? '#F472B6' : '#F4C95D'} />
            <rect x="6" y="4" width="4" height="6" fill={l.variant === 0 ? '#F9A8D4' : '#FDE047'} />
            <rect x="4" y="5" width="2" height="5" fill="#F472B6" />
            <rect x="10" y="5" width="2" height="5" fill="#F472B6" />
            <rect x="2" y="7" width="2" height="4" fill="#EC4899" />
            <rect x="12" y="7" width="2" height="4" fill="#EC4899" />
            <rect x="3" y="11" width="10" height="2" fill="#4F8A62" />
            <rect x="5" y="13" width="6" height="1" fill="#252B36" />
          </svg>
        </div>
      ))}
    </div>
  );
};

// ==========================================
// 6. ANIMATED BACKPACKER & CHUBBY CAT SPRITE
// ==========================================
const BackpackerAndCatSprite = ({ size = 68, onClick }) => (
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
// 7. HEADER & NAVIGATION
// ==========================================
const Header = () => {
  const { isNightMode, setIsNightMode, completionPct } = useContext(QuestContext);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b-4 border-[#252B36] transition-colors duration-500"
      style={{
        backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
        color: isNightMode ? '#FFF1D0' : '#252B36',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <a href="#hero" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-[#4F8A62] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] flex items-center justify-center text-[#FFF1D0] font-pixel text-[26px] leading-none font-normal group-hover:scale-105 transition-transform">
            H
          </div>
          <div>
            <div className="font-pixel text-[24px] md:text-[30px] leading-none tracking-[0.03em] font-normal uppercase">
              HANOI PIXEL QUEST
            </div>
            <div className="font-pixel text-[16px] md:text-[18px] opacity-80 leading-none mt-0.5">
              Một Hà Nội — Ngàn ô ký ức
            </div>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-2">
          {[
            { href: '#deck', label: '36 Phố Phường' },
            { href: '#map', label: 'Bản Đồ Pixel' },
            { href: '#food', label: 'Hương Vị' },
            { href: '#game', label: 'Dạo Bước Phố Cổ' },
            { href: '#memories', label: 'Sổ Tay Ký Ức' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-1.5 rounded-full border-2 border-[#252B36] bg-white/90 text-[#252B36] font-pixel text-[20px] leading-none font-normal hover:bg-[#F4C95D] hover:-translate-y-0.5 transition-all shadow-[2px_2px_0px_#252B36]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#memories"
className="px-3.5 py-1.5 rounded-full border-2 border-[#252B36] bg-[#F4C95D] text-[#252B36] font-pixel text-[18px] md:text-[20px] leading-none font-normal shadow-[2px_2px_0px_#252B36] flex items-center gap-1.5"
          >
            <span>★</span>
            <span>{completionPct}% KÝ ỨC</span>
          </a>

          <button
            onClick={() => setIsNightMode(!isNightMode)}
            className="px-3.5 py-1.5 rounded-full border-2 border-[#252B36] font-pixel text-[18px] md:text-[20px] leading-none font-normal shadow-[2px_2px_0px_#252B36] hover:-translate-y-0.5 active:translate-y-0.5 transition-all flex items-center gap-1.5"
            style={{
              backgroundColor: isNightMode ? '#F4C95D' : '#17213B',
              color: isNightMode ? '#252B36' : '#FFF1D0',
            }}
          >
            <span>{isNightMode ? '☀ NGÀY' : '☾ ĐÊM'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

// ==========================================
// 8. SECTION A — HERO: PIXEL OLD QUARTER SKYLINE
// ==========================================
const HeroSection = ({ onSelectLandmark }) => {
  const { isNightMode, toggleLandmark } = useContext(QuestContext);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const dialogues = [
    'Đợi xí Phượt thủ mí Mèo dẫn đi dạo Hà Nội nha ♥',
    'Chạm vào Cột Cờ, Lăng Bác, Tháp Rùa hay Nhà Thờ Lớn để mở khóa ký ức!',
    'Cuộn xuống dưới để ngắm bầu trời hoa sen và thưởng thức Phở bò, Bún chả nhé!',
  ];

  const heroLandmarks = [
    {
      id: 'cot_co',
      name: 'Cột Cờ Hà Nội',
      widthClass: 'w-[17%] min-w-[95px] max-w-[195px]',
      Component: PixelCotCoHaNoi,
    },
    {
      id: 'lang_bac',
      name: 'Lăng Chủ Tịch Hồ Chí Minh',
      widthClass: 'w-[22%] min-w-[125px] max-w-[260px]',
      Component: PixelLangBac,
    },
    {
      id: 'hoan_kiem',
      name: 'Tháp Rùa Hồ Gươm',
      widthClass: 'w-[24%] min-w-[135px] max-w-[280px] z-20',
      Component: PixelThapRua,
    },
    {
      id: 'nha_tho_lon',
      name: 'Nhà Thờ Lớn Hà Nội',
      widthClass: 'w-[19%] min-w-[110px] max-w-[230px]',
      Component: PixelNhaThoLon,
    },
    {
      id: 'trang_tien',
      name: 'Tràng Tiền Plaza',
      widthClass: 'w-[19%] min-w-[110px] max-w-[230px]',
      Component: PixelTrangTienPlaza,
    },
  ];

  const handleHeroBuildingClick = (id) => {
    const found = LANDMARKS_DATA.find((l) => l.id === id);
    if (found) {
      toggleLandmark(found.id, found.viName);
      onSelectLandmark(found);
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-20 flex flex-col justify-between overflow-hidden transition-colors duration-700 select-none"
      style={{
        backgroundColor: isNightMode ? '#212946' : '#D5D0C5',
      }}
    >
      {/* Sky Twinkles & Pixel Clouds + Moon/Sun */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
{[
          { top: '14%', left: '8%' },
          { top: '22%', left: '22%' },
          { top: '12%', left: '45%' },
          { top: '26%', left: '72%' },
          { top: '16%', left: '88%' },
          { top: '38%', left: '12%' },
          { top: '36%', left: '84%' },
        ].map((pos, idx) => (
          <div
            key={idx}
            className="absolute font-pixel text-2xl animate-pulse"
            style={{
              top: pos.top,
              left: pos.left,
              color: isNightMode ? '#F4C95D' : '#8C857B',
            }}
          >
            +
          </div>
        ))}

        {/* Golden Pixel Moon / Sun with Clouds */}
        <div className="absolute top-16 right-[8%] md:right-[12%]">
          <svg
            viewBox="0 0 48 48"
            width="110"
            height="110"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="14" y="6" width="20" height="4" fill="#F4C95D" />
            <rect x="10" y="10" width="28" height="6" fill="#F4C95D" />
            <rect x="8" y="16" width="32" height="16" fill="#F4C95D" />
            <rect x="10" y="32" width="28" height="6" fill="#E5A93C" />
            <rect x="14" y="38" width="20" height="4" fill="#E5A93C" />
            <rect x="16" y="14" width="6" height="4" fill="#E5A93C" />
            <rect x="26" y="22" width="8" height="6" fill="#E5A93C" />
            <rect x="2" y="26" width="26" height="8" fill={isNightMode ? '#17213B' : '#FFF1D0'} />
            <rect x="6" y="22" width="16" height="4" fill={isNightMode ? '#17213B' : '#FFF1D0'} />
          </svg>
        </div>

        {/* Floating Pixel Lantern Mascot above title */}
        <div className="absolute top-20 left-[44%] animate-bounce">
          <svg
            viewBox="0 0 16 16"
            width="38"
            height="38"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="5" y="2" width="6" height="2" fill="#252B36" />
            <rect x="4" y="4" width="8" height="8" fill="#C94C3A" />
            <rect x="6" y="5" width="4" height="6" fill="#F4C95D" />
            <rect x="6" y="12" width="4" height="2" fill="#252B36" />
          </svg>
        </div>
      </div>

      {/* HERO CENTER HEADING */}
      <div className="relative z-30 max-w-5xl mx-auto px-4 pt-6 md:pt-10 text-center flex flex-col items-center">
        <div className="inline-block -rotate-2 mb-3 px-5 py-1.5 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[18px] sm:text-[22px] leading-none tracking-[0.04em] font-normal uppercase">
          ★ HANOI OLD QUARTER INTERACTIVE HUB ★
        </div>

        <h1
          className="font-pixel text-[44px] sm:text-[60px] md:text-[76px] leading-[1.05] tracking-[0.04em] font-normal uppercase mb-4"
          style={{
            color: '#FFF1D0',
textShadow:
              '4px 4px 0px #252B36, -2px -2px 0px #252B36, 2px -2px 0px #252B36, -2px 2px 0px #252B36, 0px 7px 0px #C94C3A',
          }}
        >
          HANOI PIXEL QUEST
        </h1>

        <p
          className="font-pixel text-[20px] sm:text-[26px] leading-[1.2] font-normal max-w-3xl mx-auto mb-6 px-5 py-2 rounded-2xl border-2 border-[#252B36] shadow-[4px_4px_0px_#252B36]"
          style={{
            backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
            color: isNightMode ? '#FFF1D0' : '#252B36',
          }}
        >
          Chạm vào từng góc phố, khám phá ngàn câu chuyện văn hóa & ẩm thực Hà Nội
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-4">
          <a
            href="#deck"
            className="px-7 py-2.5 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-4 border-[#252B36] shadow-[5px_5px_0px_#252B36] font-pixel text-[22px] sm:text-[26px] leading-none tracking-[0.02em] font-normal uppercase hover:-translate-y-1 active:translate-y-0.5 transition-all"
          >
            BẮT ĐẦU KHÁM PHÁ ►
          </a>
          <a
            href="#map"
            className="px-7 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-4 border-[#252B36] shadow-[5px_5px_0px_#252B36] font-pixel text-[22px] sm:text-[26px] leading-none tracking-[0.02em] font-normal uppercase hover:-translate-y-1 active:translate-y-0.5 transition-all"
          >
            KHÁM PHÁ BẢN ĐỒ
          </a>
        </div>
      </div>

      {/* HERO SKYLINE: 5 ULTRA-DETAILED PIXEL LANDMARKS SIDE-BY-SIDE */}
      <div className="relative z-20 w-full mt-auto pt-6">
        <div className="max-w-7xl mx-auto px-2 flex items-end justify-center gap-0">
          {heroLandmarks.map((item) => {
            const BuildingSvg = item.Component;
            return (
              <div
                key={item.id}
                onClick={() => handleHeroBuildingClick(item.id)}
                className={`${item.widthClass} -mx-1 sm:-mx-1.5 relative group cursor-pointer transition-transform duration-200 hover:-translate-y-2`}
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-11 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap px-3.5 py-1 rounded-xl bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[18px] sm:text-[20px] leading-none font-normal uppercase pointer-events-none">
                  🔍 {item.name}
                </div>
                <BuildingSvg isNightMode={isNightMode} />
              </div>
            );
          })}
        </div>

        {/* Grass Strip */}
        <div className="relative w-full h-14 bg-[#4F8A62] border-t-4 border-[#252B36] overflow-hidden flex items-center">
          <div className="w-full flex justify-around opacity-50 pointer-events-none">
            {Array.from({ length: 18 }).map((_, i) => (
<div key={i} className="w-4 h-1.5 bg-[#FFF1D0]" />
            ))}
          </div>
        </div>

        {/* Animated Backpacker & Chubby Cat with Speech Bubble */}
        <div className="absolute bottom-4 left-0 w-full pointer-events-none overflow-hidden h-36 z-30">
          <div className="hero-walker-track pointer-events-auto inline-flex flex-col items-center">
            <div
              onClick={() => setDialogueIdx((prev) => (prev + 1) % dialogues.length)}
              className="mb-1 px-3.5 py-1 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-lg md:text-xl whitespace-nowrap cursor-pointer hover:bg-[#F4C95D]"
            >
              {dialogues[dialogueIdx]}
            </div>
            <BackpackerAndCatSprite
              size={54}
              onClick={() => setDialogueIdx((prev) => (prev + 1) % dialogues.length)}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 9. STREET DECK CARDS SECTION
// ==========================================
const StreetDeckSection = ({ onSelectLandmark, onJumpToMap }) => {
  const { isNightMode, collectedLandmarks } = useContext(QuestContext);
  const [selectedNumber, setSelectedNumber] = useState(0);
  const [pageStart, setPageStart] = useState(0);

  const visibleLandmarks =
    selectedNumber === 0
      ? LANDMARKS_DATA.slice(pageStart, pageStart + 4)
      : [LANDMARKS_DATA[selectedNumber - 1]];

  const handlePrevDeck = () => {
    setSelectedNumber(0);
    setPageStart((prev) => (prev - 4 < 0 ? Math.max(0, LANDMARKS_DATA.length - 4) : prev - 4));
  };

  const handleNextDeck = () => {
    setSelectedNumber(0);
    setPageStart((prev) => (prev + 4 >= LANDMARKS_DATA.length ? 0 : prev + 4));
  };

  return (
    <section id="deck" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="HÀNH TRÌNH 36 PHỐ PHƯỜNG"
        badgeBg="#4F8A62"
        badgeTextColor="#FFF1D0"
        title="KHÁM PHÁ PHỐ PHƯỜNG HÀ NỘI"
        subtitle="Chạm vào từng thẻ bài địa danh để xem câu chuyện lịch sử và lưu dấu vào Sổ Tay Ký Ức."
        align="center"
        isNightMode={isNightMode}
      />

      {/* 3 Horizontal Quick Action Pills */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {[
          {
            badge: '►',
            badgeBg: '#E05368',
            title: 'KHÁM PHÁ 10 ĐỊA DANH BIỂU TƯỢNG',
            href: '#map',
          },
          {
            badge: '★',
            badgeBg: '#F4C95D',
            title: 'THƯỞNG THỨC HƯƠNG VỊ PHỐ CỔ',
            href: '#food',
          },
          {
            badge: '♦',
            badgeBg: '#75C9C3',
            title: 'CHƠI MINIGAME DẠO BƯỚC PHỐ CỔ',
            href: '#game',
          },
        ].map((btn, idx) => (
          <a
            key={idx}
href={btn.href}
            className="flex items-center justify-between px-5 py-4 rounded-2xl bg-[#FFFDF7] text-[#252B36] border-3 border-[#252B36] shadow-[5px_5px_0px_#252B36] hover:-translate-y-1 transition-all group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 shrink-0 rounded-xl border-2 border-[#252B36] flex items-center justify-center font-pixel text-[22px] leading-none font-normal text-[#252B36]"
                style={{ backgroundColor: btn.badgeBg }}
              >
                {btn.badge}
              </span>
              <span className="font-pixel text-[22px] sm:text-[24px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate">
                {btn.title}
              </span>
            </div>
            <span className="font-pixel text-[26px] leading-none group-hover:translate-x-1 transition-transform ml-2">
              →
            </span>
          </a>
        ))}
      </div>

      {/* Number Selector Bar */}
      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-6 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase">
              THẺ BÀI PHỐ PHƯỜNG
            </h3>
            <span className="px-3.5 py-1 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none font-normal uppercase">
              10 ĐỊA ĐIỂM
            </span>
          </div>
          <span className="font-pixel text-[20px] text-[#4F8A62] underline">
            Đã mở khóa {collectedLandmarks.length}/10 địa danh →
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-pixel text-[20px] opacity-80 mr-2 uppercase">Chọn phố:</span>
          <button
            onClick={() => setSelectedNumber(0)}
            className={`px-4 py-1.5 rounded-xl border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase transition-all ${
              selectedNumber === 0
                ? 'bg-[#F4C95D] shadow-[2px_2px_0px_#252B36]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            THEO NHÓM (4 THẺ)
          </button>
          {LANDMARKS_DATA.map((lm, index) => (
            <button
              key={lm.id}
              onClick={() => setSelectedNumber(index + 1)}
              className={`w-11 h-10 rounded-xl border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal transition-all ${
                selectedNumber === index + 1
                  ? 'bg-[#F4C95D] shadow-[3px_3px_0px_#252B36] -translate-y-0.5'
: collectedLandmarks.includes(lm.id)
                  ? 'bg-[#D1FAE5] text-[#065F46]'
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              {lm.code}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-banner & Carousel Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3
            className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase"
            style={{ color: isNightMode ? '#F4C95D' : '#252B36' }}
          >
            BỘ THẺ ĐỊA DANH NỔI BẬT
          </h3>
          <span className="px-4 py-1 rounded-full bg-[#4F8A62] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase shadow-[3px_3px_0px_#252B36]">
            GIAO DIỆN THẺ PIXEL
          </span>
        </div>

        {selectedNumber === 0 && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrevDeck}
              className="px-4 py-1.5 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              ◄ TRƯỚC
            </button>
            <span className="font-pixel text-[20px] px-2">
              {pageStart + 1}–{Math.min(pageStart + 4, LANDMARKS_DATA.length)} / {LANDMARKS_DATA.length}
            </span>
            <button
              onClick={handleNextDeck}
              className="px-4 py-1.5 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              TIẾP ►
            </button>
          </div>
        )}
      </div>

      {/* Colorful Rounded Pixel Cards (Without visitor count, featuring pixel illustration & cultural tag) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleLandmarks.map((lm) => {
          const isSaved = collectedLandmarks.includes(lm.id);
          return (
            <div
              key={lm.id}
              style={{ backgroundColor: lm.cardColor }}
              className="rounded-3xl border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-5 text-[#FFF1D0] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-2 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-3 relative z-10">
                <span className="w-10 h-10 rounded-full bg-white/25 border-2 border-white/60 flex items-center justify-center font-pixel text-[22px] leading-none font-normal">
                  {lm.code}
                </span>
                <span
className={`px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-[18px] leading-none font-normal uppercase flex items-center gap-1 ${
                    isSaved
                      ? 'bg-[#4F8A62] text-[#FFF1D0]'
                      : 'bg-[#FFF1D0] text-[#252B36]'
                  }`}
                >
                  <span>{isSaved ? '✓ ĐÃ LƯU' : '★ MỚI'}</span>
                </span>
              </div>

              <div className="relative z-10 mb-2">
                <h3
                  className="font-pixel text-[24px] sm:text-[28px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate mb-0.5"
                  style={{ textShadow: '2px 2px 0px #252B36' }}
                  title={lm.viName}
                >
                  {lm.viName}
                </h3>
                <div className="font-pixel text-[18px] leading-tight opacity-90 truncate">
                  {lm.enName}
                </div>
              </div>

              <div
                onClick={() => onSelectLandmark(lm)}
                className="my-2 h-32 rounded-2xl bg-black/20 border-2 border-white/25 flex items-center justify-center p-2 cursor-pointer group-hover:scale-[1.03] transition-transform relative z-10 overflow-hidden"
              >
                <LandmarkCardSprite id={lm.id} isNightMode={isNightMode} />
              </div>

              <div className="my-2.5 py-1.5 px-3 rounded-xl bg-black/25 border border-white/20 font-pixel text-[18px] leading-none flex items-center justify-between gap-2 relative z-10">
                <span className="truncate">🏛 {lm.culturalTag}</span>
                <span className="px-2 py-0.5 rounded-md bg-white/20 text-[#FFF1D0] shrink-0">
                  {lm.areaTag}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 relative z-10 mt-1">
                <button
                  onClick={() => onSelectLandmark(lm)}
                  className="py-2 px-3 rounded-full bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] font-pixel text-[19px] leading-none font-normal uppercase hover:bg-[#F4C95D] transition-all"
                >
                  CHI TIẾT
                </button>
                <button
                  onClick={() => onJumpToMap(lm)}
                  className="py-2 px-3 rounded-full bg-[#252B36] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[19px] leading-none font-normal uppercase hover:bg-black transition-all"
                >
                  BẢN ĐỒ →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// ==========================================
// 10. SECTION B — INTERACTIVE ILLUSTRATED PIXEL MAP
// ==========================================
const InteractiveMapSection = ({ onSelectLandmark, highlightedMapId }) => {
const { isNightMode, collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPan({
      x: Math.max(-220, Math.min(220, e.clientX - dragStart.x)),
      y: Math.max(-160, Math.min(160, e.clientY - dragStart.y)),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      setDragging(true);
      setDragStart({ x: t.clientX - pan.x, y: t.clientY - pan.y });
    }
  };

  const handleTouchMove = (e) => {
    if (!dragging || e.touches.length !== 1) return;
    const t = e.touches[0];
    setPan({
      x: Math.max(-220, Math.min(220, t.clientX - dragStart.x)),
      y: Math.max(-160, Math.min(160, t.clientY - dragStart.y)),
    });
  };

  const resetMap = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section id="map" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="BẢN ĐỒ TƯƠNG TÁC 2D"
        badgeBg="#C94C3A"
        badgeTextColor="#FFF1D0"
        title="BẢN ĐỒ PHỐ CỔ HÀ NỘI"
        subtitle="Kéo chuột hoặc chạm để di chuyển bản đồ, thu phóng và nhấn vào 10 địa danh lịch sử."
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))}
              className="px-4 py-2 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              + PHÓNG TO
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)))}
              className="px-4 py-2 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              - THU NHỎ
            </button>
            <button
              onClick={resetMap}
              className="px-4 py-2 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase"
            >
              ĐẶT LẠI GÓC NHÌN
            </button>
          </div>
        }
      />

      {/* Illustrated Map Viewport */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        className="relative w-full h-[540px] rounded-3xl border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{
          backgroundColor: isNightMode ? '#1E2D3D' : '#E9DEC5',
        }}
      >
        <div
          className="w-full h-full relative transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            viewBox="0 0 1000 540"
            className="w-full h-full"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            {/* Grid Lines */}
            {Array.from({ length: 20 }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={i * 50}
                y1="0"
                x2={i * 50}
                y2="540"
                stroke="#252B36"
                strokeOpacity="0.08"
                strokeWidth="2"
              />
            ))}
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={`h-${i}`}
                x1="0"
                y1={i * 50}
                x2="1000"
                y2={i * 50}
                stroke="#252B36"
                strokeOpacity="0.08"
                strokeWidth="2"
              />
            ))}

            {/* Historic Street Roads */}
            <rect x="80" y="130" width="820" height="24" fill="#D5C7AA" />
            <rect x="80" y="270" width="820" height="26" fill="#D5C7AA" />
            <rect x="80" y="420" width="820" height="26" fill="#D5C7AA" />
            <rect x="160" y="40" width="28" height="460" fill="#D5C7AA" />
            <rect x="450" y="40" width="28" height="460" fill="#D5C7AA" />
            <rect x="680" y="40" width="28" height="460" fill="#D5C7AA" />

            {/* Hoan Kiem Lake Emerald Water */}
            <rect x="450" y="250" width="230" height="190" rx="24" fill="#252B36" />
            <rect x="456" y="256" width="218" height="178" rx="20" fill="#4F8A62" />
            <rect x="470" y="270" width="190" height="150" rx="14" fill="#75C9C3" />
            <rect x="595" y="290" width="52" height="12" fill="#C94C3A" />
            <rect x="520" y="340" width="50" height="32" rx="10" fill="#4F8A62" />
          </svg>

          {/* Interactive Landmark Hotspots */}
          {LANDMARKS_DATA.map((lm) => {
            const isVisited = collectedLandmarks.includes(lm.id);
            const isHighlighted = highlightedMapId === lm.id;
            return (
              <button
                key={lm.id}
                onClick={(e) => {
                  e.stopPropagation();
toggleLandmark(lm.id, lm.viName);
                  onSelectLandmark(lm);
                }}
                style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none ${
                  isHighlighted ? 'z-30 animate-bounce' : 'z-20'
                }`}
              >
                <div
                  className={`px-3 py-1.5 rounded-2xl border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] flex items-center gap-2 transition-transform group-hover:scale-110 ${
                    isHighlighted ? 'ring-4 ring-[#F4C95D] scale-110' : ''
                  }`}
                  style={{
                    backgroundColor: isVisited ? '#4F8A62' : lm.cardColor,
                    color: '#FFF1D0',
                  }}
                >
                  <span className="px-1.5 py-0.5 rounded-md bg-black/30 font-pixel text-[17px] leading-none">
                    {lm.code}
                  </span>
                  <span className="font-pixel text-[19px] md:text-[21px] leading-none uppercase whitespace-nowrap">
                    {lm.viName}
                  </span>
                  {isVisited && <span>✓</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 11. SECTION C — PIXEL FOOD MARKET ("HƯƠNG VỊ HÀ NỘI")
// ==========================================
const FoodMarketSection = () => {
  const { isNightMode, collectedFoods, toggleFood } = useContext(QuestContext);
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [selectedDish, setSelectedDish] = useState(null);

  const categories = ['Tất cả', 'Món chính', 'Ăn nhẹ', 'Đồ uống'];
  const filteredFoods =
    activeCategory === 'Tất cả'
      ? FOODS_DATA
      : FOODS_DATA.filter((f) => f.category === activeCategory);

  return (
    <section id="food" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="CHỢ ẨM THỰC PIXEL"
        badgeBg="#F4C95D"
        badgeTextColor="#252B36"
        title="HƯƠNG VỊ HÀ NỘI"
        subtitle="Mỗi món ăn là một mảnh ghép của ký ức phố phường — Bún chả, Phở bò, Cà phê trứng được vẽ pixel chi tiết."
        align="center"
        isNightMode={isNightMode}
      />

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-2 rounded-2xl border-3 border-[#252B36] font-pixel text-[22px] leading-none font-normal uppercase transition-all ${
              activeCategory === cat
                ? 'bg-[#C94C3A] text-[#FFF1D0] shadow-[4px_4px_0px_#252B36] -translate-y-0.5'
                : 'bg-[#FFFDF7] text-[#252B36] hover:bg-[#F4C95D]'
}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Food Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredFoods.map((dish) => {
          const isCollected = collectedFoods.includes(dish.id);
          return (
            <div
              key={dish.id}
              onClick={() => setSelectedDish(dish)}
              className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-5 flex flex-col justify-between cursor-pointer group hover:-translate-y-2 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase">
                    {dish.category}
                  </span>
                  <span className="font-pixel text-[22px] leading-none text-[#C94C3A]">
                    {dish.priceTag}
                  </span>
                </div>

                <div className="h-36 rounded-2xl bg-[#FFF1D0]/70 border-2 border-dashed border-[#252B36]/40 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <FoodPixelSprite id={dish.id} size={115} />
                </div>

                <h3
                  className="font-pixel text-[24px] sm:text-[28px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate mb-1"
                  title={dish.viName}
                >
                  {dish.viName}
                </h3>
                <div className="font-pixel text-[18px] leading-tight text-gray-600 truncate mb-2">
                  {dish.enName}
                </div>
                <p className="font-pixel text-[18px] leading-[1.25] opacity-90 line-clamp-3 h-[68px] mb-4">
                  {dish.shortDesc}
                </p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFood(dish.id, dish.viName);
                }}
                className={`w-full py-2.5 rounded-2xl border-3 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase shadow-[3px_3px_0px_#252B36] transition-all ${
                  isCollected
                    ? 'bg-[#4F8A62] text-[#FFF1D0]'
                    : 'bg-[#F4C95D] text-[#252B36] hover:bg-[#C94C3A] hover:text-[#FFF1D0]'
                }`}
              >
                {isCollected ? '✓ ĐÃ LƯU SỔ TAY (BỎ LƯU)' : '+ THÊM VÀO SỔ TAY ẨM THỰC'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Food Detail Modal */}
      {selectedDish && (
        <div
          onClick={() => setSelectedDish(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-3xl bg-[#FFF1D0] text-[#252B36] border-4 border-[#252B36] shadow-[10px_10px_0px_#252B36] p-6 relative"
          >
            <button
              onClick={() => setSelectedDish(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[24px] leading-none"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="p-4 rounded-2xl bg-white border-3 border-[#252B36] mb-4">
                <FoodPixelSprite id={selectedDish.id} size={140} />
              </div>
              <h3 className="font-pixel text-[28px] sm:text-[34px] leading-[1.15] tracking-[0.02em] font-normal uppercase mb-1">
                {selectedDish.viName}
              </h3>
              <p className="font-pixel text-[20px] text-[#C94C3A] mb-3">
                {selectedDish.enName} • {selectedDish.priceTag}
              </p>
              <p className="font-pixel text-[20px] leading-[1.3] bg-white/80 p-4 rounded-2xl border-2 border-[#252B36] mb-5 text-left">
                {selectedDish.cultureNote}
              </p>
              <button
                onClick={() => {
                  toggleFood(selectedDish.id, selectedDish.viName);
                  setSelectedDish(null);
                }}
                className="w-full py-3 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase"
              >
                {collectedFoods.includes(selectedDish.id)
                  ? 'GỠ KHỎI SỔ TAY ẨM THỰC'
                  : 'THÊM VÀO SỔ TAY ẨM THỰC'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

// ==========================================
// 12. SECTION D — 2D STREET EXPLORATION GAME
// ==========================================
const StreetGameSection = () => {
  const { isNightMode, collectedTokens, unlockToken } = useContext(QuestContext);
  const [playerX, setPlayerX] = useState(14);
  const [activePrompt, setActivePrompt] = useState(null);

  const stops = [
    {
      id: 'token_pho_co',
      x: 22,
      title: 'Quầy Phở Gia Truyền',
      fact: 'Bạn ghé quán phở sáng bên vỉa hè phố cổ, hương quế hồi thơm nức mũi!',
    },
    {
      id: 'token_xich_lo',
      x: 52,
      title: 'Bác Xích Lô Hồ Gươm',
      fact: 'Xích lô dạo quanh 36 phố phường là trải nghiệm thanh bình bậc nhất Hà Nội.',
    },
    {
      id: 'token_ganh_hoa',
      x: 82,
      title: 'Xe Hoa Mùa Thu Hà Nội',
      fact: 'Những chiếc xe đạp chở đầy cúc họa mi và sen hồng đi qua phố Phan Đình Phùng.',
    },
  ];

  const movePlayer = (delta) => {
    setPlayerX((prev) => {
const next = Math.max(5, Math.min(92, prev + delta));
      const nearby = stops.find((s) => Math.abs(s.x - next) < 8);
      setActivePrompt(nearby || null);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') movePlayer(-4);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') movePlayer(4);
      if ((e.key === ' ' || e.key === 'Enter') && activePrompt) {
        e.preventDefault();
        unlockToken(activePrompt.id, activePrompt.title);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePrompt]);

  return (
    <section id="game" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="MINIGAME DẠO PHỐ 2D"
        badgeBg="#75C9C3"
        badgeTextColor="#252B36"
        title="DẠO BƯỚC PHỐ CỔ"
        subtitle="Dùng phím A / D, Mũi tên Trái / Phải hoặc nút điều khiển bên dưới để đi dạo và thu thập 3 Kỷ Vật Phố Cổ."
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="px-5 py-2.5 rounded-2xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none uppercase">
            KỶ VẬT ĐÃ TÌM: {collectedTokens.length} / 3
          </div>
        }
      />

      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-6">
        <div className="relative h-64 rounded-2xl bg-[#17213B] border-4 border-[#252B36] overflow-hidden">
          <div className="absolute bottom-12 inset-x-0 flex items-end justify-around opacity-85 pointer-events-none">
            <div className="w-24 h-36 bg-[#C94C3A] border-2 border-[#252B36]" />
            <div className="w-28 h-44 bg-[#E5A93C] border-2 border-[#252B36]" />
            <div className="w-24 h-32 bg-[#4F8A62] border-2 border-[#252B36]" />
            <div className="w-32 h-40 bg-[#5B63B7] border-2 border-[#252B36]" />
            <div className="w-28 h-36 bg-[#D96B43] border-2 border-[#252B36]" />
          </div>

          {stops.map((st) => {
            const unlocked = collectedTokens.includes(st.id);
            return (
              <div
                key={st.id}
                style={{ left: `${st.x}%` }}
                className="absolute bottom-14 -translate-x-1/2 flex flex-col items-center"
              >
                <div
                  className={`px-3 py-1 rounded-xl border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase mb-1 whitespace-nowrap ${
                    unlocked ? 'bg-[#4F8A62] text-white' : 'bg-[#F4C95D] text-[#252B36] animate-bounce'
                  }`}
                >
                  {unlocked ? `✓ ${st.title}` : `★ ${st.title}`}
                </div>
<div className="w-5 h-5 rounded-full bg-[#F4C95D] border-2 border-[#252B36]" />
              </div>
            );
          })}

          <div
            style={{ left: `${playerX}%` }}
            className="absolute bottom-11 -translate-x-1/2 transition-all duration-100"
          >
            <BackpackerAndCatSprite size={48} />
          </div>

          <div className="absolute bottom-0 inset-x-0 h-12 bg-[#475569] border-t-4 border-[#252B36] flex items-center justify-around">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-8 h-1 bg-[#F4C95D]" />
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => movePlayer(-6)}
              className="px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase active:translate-y-0.5"
            >
              ◄ TRÁI
            </button>
            <button
              onClick={() => movePlayer(6)}
              className="px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase active:translate-y-0.5"
            >
              PHẢI ►
            </button>
          </div>

          {activePrompt ? (
            <div className="flex-1 flex flex-wrap items-center justify-between gap-3 bg-[#FFF1D0] p-3.5 rounded-2xl border-2 border-[#252B36]">
              <div>
                <h3 className="font-pixel text-[24px] sm:text-[28px] leading-[1.15] font-normal uppercase text-[#C94C3A]">
                  {activePrompt.title}
                </h3>
                <div className="font-pixel text-[19px] leading-snug">{activePrompt.fact}</div>
              </div>
              <button
                onClick={() => unlockToken(activePrompt.id, activePrompt.title)}
                className="px-5 py-2.5 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase"
              >
                {collectedTokens.includes(activePrompt.id)
                  ? '✓ ĐÃ THU THẬP'
                  : 'THU THẬP KỶ VẬT (SPACE)'}
              </button>
            </div>
          ) : (
            <div className="font-pixel text-[20px] opacity-80">
              Di chuyển nhân vật đến gần các ngôi sao vàng trên phố để khám phá!
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 13. SECTION E — SỔ TAY KÝ ỨC (MEMORY COLLECTION)
// ==========================================
const MemoryCollectionSection = () => {
  const {
    isNightMode,
    collectedLandmarks,
    collectedFoods,
resetAllProgress,
    completionPct,
  } = useContext(QuestContext);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section id="memories" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="HÀNH TRANG KÝ ỨC"
        badgeBg="#F4C95D"
        badgeTextColor="#252B36"
        title="SỔ TAY KÝ ỨC HÀ NỘI"
        subtitle="Bộ sưu tập các địa danh, món ăn và kỷ vật phố cổ bạn đã mở khóa (lưu tự động trên trình duyệt)."
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-4 py-2 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none uppercase">
              HOÀN THÀNH: {completionPct}%
            </span>
            <button
              onClick={() => {
                if (confirmReset) {
                  resetAllProgress();
                  setConfirmReset(false);
                } else {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3500);
                }
              }}
              className={`px-4 py-2 rounded-2xl border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase transition-colors ${
                confirmReset
                  ? 'bg-[#C94C3A] text-[#FFF1D0]'
                  : 'bg-[#FFFDF7] text-[#252B36] hover:bg-gray-200'
              }`}
            >
              {confirmReset ? 'NHẤN LẦN NỮA ĐỂ XÁC NHẬN XÓA!' : 'ĐẶT LẠI TIẾN TRÌNH'}
            </button>
          </div>
        }
      />

      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-6 md:p-8">
        <div className="w-full h-6 rounded-full bg-gray-200 border-3 border-[#252B36] overflow-hidden mb-8">
          <div
            className="h-full bg-[#4F8A62] transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase mb-4">
          1. BỘ SƯU TẬP KÝ ỨC ĐỊA DANH ({collectedLandmarks.length}/{LANDMARKS_DATA.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-8">
          {LANDMARKS_DATA.map((lm) => {
            const unlocked = collectedLandmarks.includes(lm.id);
            return (
              <div
                key={lm.id}
                className={`p-3.5 rounded-2xl border-2 border-[#252B36] flex items-center gap-3 min-w-0 ${
                  unlocked ? 'bg-[#FFF1D0]' : 'bg-gray-100 opacity-55 grayscale'
                }`}
              >
                <span
className="w-9 h-9 shrink-0 rounded-lg border-2 border-[#252B36] flex items-center justify-center font-pixel text-[20px] leading-none text-white"
                  style={{ backgroundColor: lm.cardColor }}
                >
                  {unlocked ? '★' : '?'}
                </span>
                <div className="min-w-0 flex-1">
                  <h4
                    className="font-pixel text-[20px] sm:text-[22px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate"
                    title={lm.viName}
                  >
                    {lm.viName}
                  </h4>
                  <div className="font-pixel text-[16px] leading-none opacity-75 truncate mt-0.5">
                    {lm.memoryTitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase mb-4">
          2. BỘ SƯU TẬP ẨM THỰC HÀ NỘI ({collectedFoods.length}/{FOODS_DATA.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FOODS_DATA.map((f) => {
            const unlocked = collectedFoods.includes(f.id);
            return (
              <div
                key={f.id}
                className={`p-3.5 rounded-2xl border-2 border-[#252B36] flex items-center gap-3 min-w-0 ${
                  unlocked ? 'bg-[#FFF1D0]' : 'bg-gray-100 opacity-55 grayscale'
                }`}
              >
                <div className="shrink-0">
                  <FoodPixelSprite id={f.id} size={48} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4
                    className="font-pixel text-[22px] sm:text-[24px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate"
                    title={f.viName}
                  >
                    {f.viName}
                  </h4>
                  <div className="font-pixel text-[17px] leading-none opacity-75 mt-0.5">
                    {unlocked ? '✓ ĐÃ THƯỞNG THỨC' : 'CHƯA LƯU'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 14. LANDMARK DETAIL MODAL
// ==========================================
const LandmarkModal = ({ landmark, onClose }) => {
  const { collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  if (!landmark) return null;

  const isSaved = collectedLandmarks.includes(landmark.id);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
className="max-w-xl w-full rounded-3xl bg-[#FFF1D0] text-[#252B36] border-4 border-[#252B36] shadow-[10px_10px_0px_#252B36] p-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[24px] leading-none"
        >
          ✕
        </button>

        <div className="flex items-center gap-3 mb-3 pr-10">
          <span
            className="px-3.5 py-1.5 rounded-xl border-2 border-[#252B36] text-white font-pixel text-[22px] leading-none font-normal"
            style={{ backgroundColor: landmark.cardColor }}
          >
            #{landmark.code}
          </span>
          <div className="min-w-0">
            <h3 className="font-pixel text-[28px] sm:text-[34px] leading-[1.15] tracking-[0.02em] font-normal uppercase">
              {landmark.viName}
            </h3>
            <div className="font-pixel text-[20px] leading-tight text-[#C94C3A]">
              {landmark.enName}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-[#252B36] font-pixel text-[20px] leading-[1.3] mb-4">
          <p className="mb-2 text-[#252B36]">{landmark.shortDesc}</p>
          <p className="opacity-90">{landmark.history}</p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => toggleLandmark(landmark.id, landmark.viName)}
            className="flex-1 py-2.5 rounded-2xl bg-[#4F8A62] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase"
          >
            {isSaved ? '✓ ĐÃ LƯU TRONG SỔ TAY' : '+ THU THẬP KÝ ỨC NÀY'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase"
          >
            ĐÓNG
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 15. MAIN APPLICATION SHELL
// ==========================================
const MainContent = () => {
  const { isNightMode, toastMsg, toggleLandmark, showNotification } = useContext(QuestContext);
  const [selectedLandmark, setSelectedLandmark] = useState(null);
  const [highlightedMapId, setHighlightedMapId] = useState(null);

  const handleJumpToMap = (landmark) => {
    toggleLandmark(landmark.id, landmark.viName);
    setHighlightedMapId(landmark.id);
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth' });
    }
    showNotification(`Đang định vị "${landmark.viName}" trên Bản đồ Phố cổ!`);
  };

  return (
    <div
className="min-h-screen font-pixel transition-colors duration-700 relative overflow-x-hidden"
      style={{
        backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
        color: isNightMode ? '#FFF1D0' : '#252B36',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=VT323&subset=vietnamese&display=swap');
            .font-pixel,
            .font-pixel-title {
              font-family: 'VT323', monospace !important;
              font-variant-ligatures: none;
              -webkit-font-smoothing: none;
              text-rendering: geometricPrecision;
            }
            html {
              scroll-behavior: smooth;
            }
            @keyframes lotusFloatUp {
              0% {
                transform: translateY(105vh) scale(var(--lotus-scale, 1)) rotate(-8deg);
              }
              50% {
                transform: translateY(45vh) scale(var(--lotus-scale, 1)) rotate(8deg);
              }
              100% {
                transform: translateY(-15vh) scale(var(--lotus-scale, 1)) rotate(-8deg);
              }
            }
            @keyframes lotusTwinkleStar {
              0%, 100% {
                opacity: 0.25;
                filter: brightness(0.95);
              }
              50% {
                opacity: 0.85;
                filter: brightness(1.35) drop-shadow(0 0 6px #F472B6);
              }
            }
            .lotus-particle {
              animation-name: lotusFloatUp, lotusTwinkleStar;
              animation-timing-function: linear, ease-in-out;
              animation-iteration-count: infinite, infinite;
            }
            @keyframes heroWalkAcross {
              0% { transform: translateX(-180px); }
              100% { transform: translateX(calc(100vw + 180px)); }
            }
            .hero-walker-track {
              animation: heroWalkAcross 28s linear infinite;
            }
            .hero-walker-track:hover {
              animation-play-state: paused;
            }
            @keyframes walkerBob {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-2px); }
            }
            .walker-bob {
              animation: walkerBob 0.45s steps(2) infinite;
            }
            @keyframes stepLegA {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-3px); }
            }
            @keyframes stepLegB {
              0%, 100% { transform: translateY(-3px); }
              50% { transform: translateY(0px); }
            }
            .step-leg-a { animation: stepLegA 0.45s steps(2) infinite; }
            .step-leg-b { animation: stepLegB 0.45s steps(2) infinite; }
            @keyframes catTailWag {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(18deg); }
            }
            .cat-tail-anim {
transform-origin: right center;
              animation: catTailWag 0.35s steps(2) infinite;
            }
          `,
        }}
      />

      <LotusBackground />
      <Header />

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#F4C95D] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] font-pixel text-2xl font-bold animate-bounce">
          {toastMsg}
        </div>
      )}

      <main>
        <HeroSection onSelectLandmark={setSelectedLandmark} />
        <StreetDeckSection
          onSelectLandmark={setSelectedLandmark}
          onJumpToMap={handleJumpToMap}
        />
        <InteractiveMapSection
          onSelectLandmark={setSelectedLandmark}
          highlightedMapId={highlightedMapId}
        />
        <FoodMarketSection />
        <StreetGameSection />
        <MemoryCollectionSection />
      </main>

      <LandmarkModal
        landmark={selectedLandmark}
        onClose={() => setSelectedLandmark(null)}
      />

      <footer className="relative z-10 py-12 bg-[#17213B] text-[#FFF1D0] border-t-4 border-[#252B36] text-center px-4">
        <div className="max-w-4xl mx-auto">
          <div className="font-pixel text-[30px] sm:text-[36px] leading-none tracking-[0.04em] font-normal uppercase text-[#F4C95D] mb-2">
            HANOI PIXEL QUEST
          </div>
          <p className="font-pixel text-[22px] opacity-90 mb-6">
            “Được tạo nên từ tình yêu dành cho Hà Nội — Một Hà Nội, Ngàn ô ký ức.”
          </p>
          <a
            href="#hero"
            className="inline-block px-6 py-2.5 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#FFF1D0] font-pixel text-[22px] leading-none font-normal uppercase hover:bg-[#F4C95D] hover:text-[#252B36] transition-colors"
          >
            ▲ LÊN ĐẦU TRANG
          </a>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <QuestProvider>
      <MainContent />
    </QuestProvider>
  );
}
