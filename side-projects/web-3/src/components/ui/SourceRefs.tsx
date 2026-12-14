import { SOURCES } from '@/content/sources';

// "Nguồn: [n]" trỏ vào danh sách Nguồn tư liệu đánh số ở cuối trang.
export const SourceRefs = ({ ids, className }: { ids: readonly string[]; className?: string }) =>
  ids.length ? (
    <p className={className}>
      Nguồn: {ids.map((sid) => `[${SOURCES.findIndex((src) => src.id === sid) + 1}]`).join(' ')}
    </p>
  ) : null;
