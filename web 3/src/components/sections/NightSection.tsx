'use client';
import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { FOODS_DATA } from '@/content/foods';
import { FoodPixelSprite } from '@/components/pixel/FoodPixelSprite';
import { SectionHeading } from '@/components/ui/SectionHeading';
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
                {selectedDish.enName}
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


export { FoodMarketSection };
