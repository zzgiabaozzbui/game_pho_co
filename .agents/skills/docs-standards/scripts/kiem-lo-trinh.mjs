import fs from 'node:fs';
import path from 'node:path';

/** @typedef {{ id: string, title: string, trang_thai: 'done'|'archived'|null, hang_muc: string|null, module: string|null, xong_luc: string|null, tieu_chi: string[] }} MissionMeta */
/** @typedef {{ dat: number, datIds: string[], tong: number, diemTB: number|null, quaHan: boolean }} TongHop */
/** @typedef {{ coFile: boolean, phienBan: 1|2|null, loi: string[], quaHan: string[], canhBao: string[], loTrinh: object|null, tongHop: Record<string, TongHop>, mission: MissionMeta[] }} KetQua */

function missionOf(repoRoot) {
  const dir = path.join(repoRoot, 'docs/artifact');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    .filter((id) => fs.existsSync(path.join(dir, id, 'intent.md'))).map((id) => {
      const text = fs.readFileSync(path.join(dir, id, 'intent.md'), 'utf8');
      const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
      const meta = Object.fromEntries(fm.split(/\r?\n/).map((line) => /^([^ :][^:]*):\s*(.*)$/.exec(line)).filter(Boolean)
        .map((m) => [m[1].trim(), m[2].trim().replace(/^(["'])(.*)\1$/, '$2')]));
      const title = /^# (.+)$/m.exec(text)?.[1].trim() || id;
      return { id, title, trang_thai: ['done', 'archived'].includes(meta.trang_thai) ? meta.trang_thai : null,
        hang_muc: meta.hang_muc || null, module: meta.module || null, xong_luc: meta.xong_luc || null,
        tieu_chi: meta.tieu_chi ? meta.tieu_chi.split(',').map((x) => x.trim()).filter(Boolean) : [], sprint: meta.sprint || null };
    });
}

/** Ngày kết thúc sprint = `batDau` + `soNgay` − 1, định dạng YYYY-MM-DD. */
export function ketThuc(batDau, soNgay) {
  return new Date(Date.parse(`${batDau}T00:00:00Z`) + (soNgay - 1) * 86400000).toISOString().slice(0, 10);
}

/**
 * @param {string} repoRoot
 * @param {string} [today]
 * @returns {KetQua}
 */
export function kiemLoTrinh(repoRoot, today = new Date().toLocaleDateString('sv-SE')) {
  const result = { coFile: false, phienBan: null, loi: [], quaHan: [], canhBao: [], loTrinh: null, tongHop: {}, mission: missionOf(repoRoot), nhip: null, sprint: [] };
  const file = path.join(repoRoot, 'docs/du-an/lo-trinh.json');
  if (!fs.existsSync(file)) return result;
  result.coFile = true;
  try { result.loTrinh = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { result.loi.push('lo-trinh.json · JSON không đọc được'); return result; }
  const data = result.loTrinh;
  const error = (where, why) => result.loi.push(`${where} · ${why}`);
  const warn = (where, why) => result.canhBao.push(`${where} · ${why}`);
  if (!data || typeof data !== 'object' || Array.isArray(data)) { error('lo-trinh.json', 'phải là object'); return result; }
  if (![1, 2].includes(data.schemaVersion)) error('lo-trinh.json', 'schemaVersion phải là 1 hoặc 2');
  else result.phienBan = data.schemaVersion;
  for (const key of ['module', 'dich', 'hang_muc']) if (!Array.isArray(data[key])) error('lo-trinh.json', `${key} phải là mảng`);
  if (result.loi.length) return result;
  const v2 = data.schemaVersion === 2;
  if (!v2) warn('lo-trinh.json', 'schemaVersion 1 — chạy migrate-lo-trinh.mjs để lên bản 2');

  const date = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const line = (value) => typeof value === 'string' && !!value.trim() && !/[\r\n]/.test(value);
  const reached = (criterion, threshold) => v2 ? (criterion.diem ?? 0) >= threshold : criterion.dat_luc != null;
  const overdue = (item) => !!item?.han && item.han < today && !['DONE', 'SKIP'].includes(item.trang_thai);
  const criterionIds = new Set();

  const ids = new Set();
  const validId = (item, kind, pattern) => {
    const id = item?.id;
    const where = `lo-trinh.json ${id || kind}`;
    if (typeof id !== 'string' || !pattern.test(id)) error(where, 'id không hợp lệ');
    if (ids.has(id)) error(where, 'id trùng');
    ids.add(id);
    if (typeof item?.ten !== 'string' || !item.ten.trim() || /[\r\n]/.test(item.ten)) error(where, 'thiếu ten hoặc ten không phải một dòng');
    return where;
  };
  const validStatus = (item, where) => {
    if (!item || typeof item !== 'object') { error(where, 'thiếu mục'); return; }
    if (!['TODO', 'DOING', 'DONE', 'SKIP'].includes(item.trang_thai)) error(where, 'trang_thai ngoài danh sách');
    if (item.han != null && !date(item.han)) error(where, 'han không hợp lệ');
    else if (overdue(item)) (v2 ? result.quaHan : result.canhBao).push(`${where} · quá han${v2 ? ` ${item.han} — đổi han kèm doi_han, hoặc SKIP` : ''}`);
    if (v2) {
      if (!Object.hasOwn(item, 'chu') || (item.chu != null && (!line(item.chu) || item.chu.includes('@')))) error(where, 'chu không hợp lệ');
      if (!Object.hasOwn(item, 'doi_han') || !Array.isArray(item.doi_han)) error(where, 'doi_han không phải mảng');
      else for (const [i, change] of item.doi_han.entries()) {
        if (!change || !date(change.han_cu) || !line(change.ly_do)) error(`${where} doi_han[${i}]`, 'thiếu han_cu hoặc ly_do');
      }
      if (Array.isArray(item.doi_han) && item.doi_han.length && date(item.han) && item.han <= item.doi_han.at(-1)?.han_cu) warn(where, 'han không sau han_cu cuối của doi_han');
      if (!Object.hasOwn(item, 'khong_lam') || !Array.isArray(item.khong_lam)) error(where, 'khong_lam không phải mảng');
      else for (const [i, value] of item.khong_lam.entries()) {
        const at = `${where} khong_lam[${i}]`;
        if (typeof value === 'string' ? !line(value) : !value || typeof value !== 'object' || !line(value.noi_dung) || !line(value.ly_do)) error(at, 'phải là chuỗi một dòng hoặc object có noi_dung, ly_do một dòng');
        else if (typeof value === 'object') {
          if (value.ngay != null && !date(value.ngay)) error(at, 'ngay không hợp lệ');
          if (value.adr != null && !line(value.adr)) error(at, 'adr không phải một dòng');
        }
      }
      if (item.ly_do_bo != null && !line(item.ly_do_bo)) error(where, 'ly_do_bo không phải một dòng');
    }
    if (v2 ? !Array.isArray(item.tieu_chi) : item.tieu_chi !== undefined && !Array.isArray(item.tieu_chi)) error(where, 'tieu_chi không phải mảng');
    else for (const [i, criterion] of (item.tieu_chi ?? []).entries()) {
      const at = `${where} tieu_chi[${i}]`;
      if (!criterion || typeof criterion.noi_dung !== 'string' || !criterion.noi_dung.trim()
        || typeof criterion.kiem !== 'string' || !criterion.kiem.trim()) error(at, 'thiếu noi_dung hoặc kiem');
      for (const key of ['dat_luc', 'bang_chung']) if (criterion?.[key] != null && typeof criterion[key] !== 'string') error(at, `${key} không hợp lệ`);
      if (criterion?.dat_luc != null && !date(criterion.dat_luc)) error(at, 'dat_luc không hợp lệ');
      if (v2) {
        if (typeof criterion?.id !== 'string' || !/^TC-\d+$/.test(criterion.id)) error(at, 'id không hợp lệ');
        else if (criterionIds.has(criterion.id)) error(at, 'id trùng');
        else criterionIds.add(criterion.id);
        if (!Object.hasOwn(criterion ?? {}, 'diem') || (criterion.diem != null && (typeof criterion.diem !== 'number' || !Number.isFinite(criterion.diem) || criterion.diem < 0 || criterion.diem > 1))) error(at, 'diem ngoài [0, 1]');
      }
    }
  };
  for (const item of data.module) validId(item, 'module', /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for (const item of data.dich) {
    const where = validId(item, 'dich', /^DICH-\d+$/);
    if (!['xay_moi', 'nang_cap', 'van_hanh'].includes(item?.loai)) error(where, 'loai ngoài danh sách');
    validStatus(item, where);
    if (['xay_moi', 'nang_cap'].includes(item?.loai) && !item.tieu_chi?.length) error(where, 'Đích thiếu tiêu chí');
    if (v2 && (!Object.hasOwn(item ?? {}, 'nguong') || typeof item.nguong !== 'number' || !Number.isFinite(item.nguong) || item.nguong <= 0 || item.nguong > 1)) error(where, 'nguong ngoài (0, 1]');
  }
  for (const item of data.hang_muc) {
    const where = validId(item, 'hang_muc', /^HM-\d+$/);
    if (!['module', 'giai_doan'].includes(item?.loai)) error(where, 'loai ngoài danh sách');
    validStatus(item, where);
    if (v2 && (!Object.hasOwn(item ?? {}, 'pha') || ![null, 'do', 'lam'].includes(item.pha))) error(where, 'pha không hợp lệ');
    if (v2 && item?.adr != null && !line(item.adr)) error(where, 'adr không phải một dòng');
    if (v2 && item?.trang_thai === 'DOING' && item.pha == null) warn(where, 'DOING chưa có pha');
  }
  const dichIds = new Set(data.dich.map((x) => x?.id));
  const moduleIds = new Set(data.module.map((x) => x?.id));
  const hangMucIds = new Set(data.hang_muc.map((x) => x?.id));
  for (const item of data.dich) if (item?.thay_the != null && !dichIds.has(item.thay_the)) error(`lo-trinh.json ${item.id}`, 'thay_the trỏ id không có');
  const replaced = new Set(data.dich.map((x) => x?.thay_the).filter((x) => x != null));
  if (v2) for (const item of [...data.dich.filter((x) => !replaced.has(x?.id)), ...data.hang_muc]) if (item?.trang_thai === 'SKIP' && item.ly_do_bo == null) warn(`lo-trinh.json ${item.id}`, 'SKIP chưa có ly_do_bo');
  for (const item of data.hang_muc) {
    const where = `lo-trinh.json ${item?.id || 'hang_muc'}`;
    if (!dichIds.has(item?.dich)) error(where, 'dich trỏ id không có');
    if (item?.module != null && !moduleIds.has(item.module)) error(where, 'module trỏ id không có');
    if (item?.trang_thai === 'DONE' && result.mission.some((m) => m.hang_muc === item.id && m.trang_thai === null)) warn(where, 'DONE còn mission chưa xong');
  }
  const doing = data.dich.filter((x) => x?.trang_thai === 'DOING' && x.loai !== 'van_hanh');
  if (doing.length > 1) warn('lo-trinh.json', `hơn một Đích DOING không phải van_hanh (${doing.map((x) => x.id).join(', ')}) — để một Đích chính DOING, Đích kia TODO hoặc SKIP`);
  const positive = (n) => Number.isInteger(n) && n >= 1;
  const nhip = data.nhip ?? null;
  const sprintList = data.sprint ?? [];
  if (nhip !== null && (typeof nhip !== 'object' || Array.isArray(nhip)
    || !(nhip.kieu === 'kanban' ? positive(nhip.wip) : nhip.kieu === 'sprint' && positive(nhip.so_ngay)))) error('lo-trinh.json nhip', 'sai dạng — { kieu: "kanban", wip: số nguyên ≥ 1 } hoặc { kieu: "sprint", so_ngay: số nguyên ≥ 1 }');
  else result.nhip = nhip === null ? null : nhip.kieu === 'kanban' ? { kieu: 'kanban', wip: nhip.wip } : { kieu: 'sprint', so_ngay: nhip.so_ngay };
  if (!Array.isArray(sprintList)) error('lo-trinh.json sprint', 'phải là mảng');
  else {
    if (sprintList.length && result.nhip?.kieu !== 'sprint') error('lo-trinh.json sprint', 'có mục khi không có nhip.kieu sprint');
    const sprintIds = new Set();
    const loiTruoc = result.loi.length;
    for (const item of sprintList) {
      const where = `lo-trinh.json ${item?.id || 'sprint'}`;
      if (typeof item?.id !== 'string' || !/^S-\d{2,}$/.test(item.id)) error(where, 'id không hợp lệ');
      else if (sprintIds.has(item.id)) error(where, 'id trùng');
      else sprintIds.add(item.id);
      if (!line(item?.muc_tieu)) error(where, 'muc_tieu không phải một dòng');
      if (!date(item?.bat_dau) || Number.isNaN(Date.parse(item.bat_dau)) || ketThuc(item.bat_dau, 1) !== item.bat_dau) error(where, 'bat_dau không hợp lệ');
      if (!['TODO', 'DOING', 'DONE'].includes(item?.trang_thai)) error(where, 'trang_thai ngoài danh sách');
    }
    if (result.loi.length === loiTruoc && sprintList.length && result.nhip?.kieu === 'sprint') {
      result.sprint = sprintList.map((x) => ({ id: x.id, muc_tieu: x.muc_tieu, bat_dau: x.bat_dau, trang_thai: x.trang_thai, ket_thuc: ketThuc(x.bat_dau, result.nhip.so_ngay) }));
      const doingSprints = result.sprint.filter((x) => x.trang_thai === 'DOING');
      if (doingSprints.length > 1) warn('lo-trinh.json', `hơn một sprint DOING (${doingSprints.map((x) => x.id).join(', ')})`);
      for (const x of doingSprints) if (today > x.ket_thuc) warn(`lo-trinh.json ${x.id}`, `DOING đã hết hạn ${x.ket_thuc}`);
      for (const [i, a] of result.sprint.entries()) for (const b of result.sprint.slice(i + 1)) {
        if (a.bat_dau <= b.ket_thuc && b.bat_dau <= a.ket_thuc) warn('lo-trinh.json', `${a.id} và ${b.id} trùng ngày`);
      }
    }
  }
  const sprintIdSet = new Set(Array.isArray(sprintList) ? sprintList.map((x) => x?.id) : []);
  for (const mission of result.mission) {
    const where = `docs/artifact/${mission.id}/intent.md`;
    if (mission.sprint && !sprintIdSet.has(mission.sprint)) warn(where, `sprint ${mission.sprint} không có`);
    if (mission.hang_muc && !hangMucIds.has(mission.hang_muc)) warn(where, `hang_muc ${mission.hang_muc} không có`);
    if (mission.module && !moduleIds.has(mission.module)) warn(where, `module ${mission.module} không có`);
    if (v2 && mission.hang_muc) {
      const item = data.hang_muc.find((x) => x?.id === mission.hang_muc);
      const parent = data.dich.find((x) => x?.id === item?.dich);
      const allowed = new Set([...(item?.tieu_chi ?? []), ...(parent?.tieu_chi ?? [])].map((x) => x?.id));
      for (const id of mission.tieu_chi) {
        if (!criterionIds.has(id)) warn(where, `tieu_chi ${id} không có`);
        else if (!allowed.has(id)) warn(where, `tieu_chi ${id} không thuộc hạng mục hoặc Đích cha`);
      }
    }
  }
  if (result.loi.length) return result;
  for (const item of [...data.dich, ...data.hang_muc]) {
    const parent = data.dich.find((x) => x.id === (item.dich ?? item.id));
    const threshold = v2 && typeof parent?.nguong === 'number' && parent.nguong > 0 && parent.nguong <= 1 ? parent.nguong : 1;
    const criteria = item.tieu_chi ?? [];
    const achieved = criteria.filter((x) => reached(x, threshold));
    const dat = achieved.length;
    const datIds = v2 ? achieved.map((x) => x.id) : [];
    const average = v2 && criteria.length ? criteria.reduce((sum, x) => sum + (x.diem ?? 0), 0) / criteria.length : null;
    const diemTB = average == null ? null : Math.round(average * 100) / 100;
    result.tongHop[item.id] = { dat, datIds, tong: criteria.length, diemTB, quaHan: overdue(item) };
    const where = `lo-trinh.json ${item.id}`;
    if (data.dich.includes(item) && item.trang_thai === 'DONE') {
      if (v2 && average != null && average < threshold) warn(where, 'DONE có điểm trung bình dưới nguong');
      if (!v2 && criteria.some((x) => !x.dat_luc)) warn(where, 'DONE còn tiêu chí chưa có dat_luc');
    }
    if (data.hang_muc.includes(item) && item.trang_thai === 'DONE' && dat < criteria.length) warn(where, 'DONE còn tiêu chí chưa đạt');
    if (!['DONE', 'SKIP'].includes(item.trang_thai)) for (const criterion of criteria) {
      if (!date(criterion.dat_luc)) continue;
      const days = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${criterion.dat_luc}T00:00:00Z`)) / 86400000);
      if (days > 90) warn(where, `tiêu chí ${v2 ? criterion.id : criterion.noi_dung} đạt từ ${criterion.dat_luc} (${days} ngày) — nên kiểm lại`);
    }
  }
  return result;
}

if (path.basename(process.argv[1] ?? '') === 'kiem-lo-trinh.mjs') {
  const args = process.argv.slice(2);
  const result = kiemLoTrinh(args.find((arg) => arg !== '--json') ?? process.cwd());
  if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else if (!result.coFile) console.log('chưa có docs/du-an/lo-trinh.json');
  else {
    for (const item of result.loi) console.log(`LỖI · ${item}`);
    for (const item of result.quaHan) console.log(`QUÁ HẠN · ${item}`);
    for (const item of result.canhBao) console.log(`CẢNH BÁO · ${item}`);
  }
  process.exitCode = result.loi.length || result.quaHan.length ? 1 : 0;
}
