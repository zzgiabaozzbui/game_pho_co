import fs from 'node:fs';
import path from 'node:path';
import { kiemLoTrinh } from './kiem-lo-trinh.mjs';

/** @param {object} data @returns {object} */
export function migrateLoTrinh(data) {
  let number = 0;
  const criteria = (items = []) => items.map((item) => ({
    id: `TC-${String(++number).padStart(2, '0')}`,
    noi_dung: item.noi_dung,
    kiem: item.kiem,
    diem: item.dat_luc ? 1 : null,
    dat_luc: item.dat_luc ?? null,
    bang_chung: item.bang_chung ?? null,
  }));
  return {
    schemaVersion: 2,
    module: data.module.map((item) => ({ ...item })),
    dich: data.dich.map((item) => ({
      id: item.id,
      ten: item.ten,
      loai: item.loai,
      trang_thai: item.trang_thai,
      chu: null,
      han: item.han ?? null,
      doi_han: [],
      nguong: 1,
      thay_the: item.thay_the ?? null,
      adr: item.adr ?? null,
      khong_lam: [],
      tieu_chi: criteria(item.tieu_chi),
    })),
    hang_muc: data.hang_muc.map((item) => ({
      id: item.id,
      dich: item.dich,
      ten: item.ten,
      loai: item.loai,
      module: item.module ?? null,
      trang_thai: item.trang_thai,
      pha: null,
      chu: null,
      han: item.han ?? null,
      doi_han: [],
      khong_lam: [],
      tieu_chi: criteria(item.tieu_chi),
    })),
  };
}

if (path.basename(process.argv[1] ?? '') === 'migrate-lo-trinh.mjs') {
  const args = process.argv.slice(2);
  const root = args.find((arg) => arg !== '--write') ?? process.cwd();
  const result = kiemLoTrinh(root);
  if (!result.coFile) { console.error('LỖI · chưa có docs/du-an/lo-trinh.json'); process.exitCode = 1; }
  else if (result.loi.length) {
    for (const item of result.loi) console.error(`LỖI · ${item}`);
    process.exitCode = 1;
  } else if (result.phienBan === 2) console.log('đã là schemaVersion 2');
  else {
    const output = JSON.stringify(migrateLoTrinh(result.loTrinh), null, 2) + '\n';
    if (args.includes('--write')) {
      fs.writeFileSync(path.join(root, 'docs/du-an/lo-trinh.json'), output);
      console.log('đã migrate lên schemaVersion 2');
    } else process.stdout.write(output);
  }
}
