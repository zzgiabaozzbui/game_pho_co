// Bốn khung giờ của lịch trình 1 ngày (tài liệu 23GT2); chạm một mốc để xem nhóm điểm tương ứng trên bản đồ.
export const TIMELINE = [
  { id: 'sang', label: 'Sáng 08:30', layer: 'co', verified: true, sourceIds: [] },
  { id: 'trua', label: 'Trưa 11:00', layer: 'nay', verified: true, sourceIds: [] },
  { id: 'chieu', label: 'Chiều 13:00', layer: 'a_au', verified: true, sourceIds: [] },
  { id: 'toi', label: 'Tối 17:00', layer: 'nay', verified: true, sourceIds: [] },
] as const;
