// Narrative copy follows the approved P02/P03 story map; historical details await P05.
export const STORY = {
  s1: {
    headline: 'Một ngày, ba lớp thời gian',
    lead: 'Một con phố Hà Nội cất giữ bao nhiêu thế kỷ?',
    instruction: 'Cuộn để bắt đầu ngày dạo phố',
    catDialogue: 'Một con phố Hà Nội cất giữ bao nhiêu thế kỷ?',
  },
  s2: {
    headline: 'Ba lớp thời gian',
    lead: 'Thăng Long cổ · Giao thoa Á–Âu · Hôm nay',
    instruction: 'Chạm một lớp để nhìn bản đồ theo thời gian',
  },
  s3: {
    headline: 'Lớp Thăng Long cổ',
    lead: 'Tín ngưỡng, thành quách, sự tôn nghiêm',
    instruction: 'Lật thẻ để đọc chuyện',
  },
  s4: {
    headline: 'Lớp giao thoa Á–Âu',
    lead: 'Các lớp nằm cạnh nhau trên cùng con phố',
    instruction: 'Kéo thanh so sánh xưa và nay',
  },
  s5: {
    headline: 'Đêm phố cổ',
    lead: 'Cả ba lớp cùng sống trong một đêm phố cổ hôm nay',
    instruction: 'Dạo phố và nhặt ba kỷ vật',
  },
  s6: {
    headline: 'Sổ tay ký ức',
    lead: 'Lần tới ra phố cổ, hãy nhìn xem mình đang đứng ở lớp thời gian nào.',
    instruction: 'Xem bộ sưu tập và nguồn tư liệu',
    closing: 'Lần tới ra phố cổ, hãy nhìn xem mình đang đứng ở lớp thời gian nào.',
  },
} as const;

export const DAY_PHASES = ['Sáng', 'Trưa', 'Chiều', 'Đêm'] as const;
export const PROGRESS_LABEL = 'Tiến độ câu chuyện';
