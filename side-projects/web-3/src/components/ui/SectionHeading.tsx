// ==========================================
// 3B. STANDARDIZED SECTION HEADING COMPONENT
// ==========================================
const SectionHeading = ({
  badgeText = '',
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


export { SectionHeading };
