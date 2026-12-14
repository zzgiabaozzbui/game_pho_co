/** Offline game rules. Simulated check-ins never grant real-world rewards. */
export const STATION_COUNT = 36;
const validIndex = (index) => Number.isInteger(index) && index >= 0 && index < STATION_COUNT;
export function newGame() {
  return { version: 1, checked: [], solved: [], attempts: {}, hints: [], claimed: [], time: 0 };
}
export function checkIn(state, index) {
  if (!validIndex(index) || state.checked.includes(index)) return state;
  return { ...state, checked: [...state.checked, index] };
}
export function answer(state, index, option, stations) {
  const station = stations[index];
  if (!validIndex(index) || !station || !state.checked.includes(index) || state.solved.includes(index)
      || !Number.isInteger(option) || option < 0 || option >= station.options.length) return state;
  if (option === station.correctIndex) return { ...state, solved: [...state.solved, index] };
  return { ...state, attempts: { ...state.attempts, [index]: (state.attempts[index] || 0) + 1 } };
}
export function useHint(state, index) {
  if (!state.solved.includes(index) || state.hints.includes(index)) return state;
  return { ...state, hints: [...state.hints, index] };
}
export function stationPoints(state, index) {
  return Math.max(50, 100 - (state.attempts[index] || 0) * 10 - (state.hints.includes(index) ? 20 : 0));
}
export function score(state) {
  return state.solved.reduce((total, index) => total + stationPoints(state, index), 0);
}
export function claimChest(state) {
  if (state.solved.length !== STATION_COUNT || state.claimed.includes('final')) return state;
  return { ...state, claimed: [...state.claimed, 'final'] };
}
export function rewards(state) {
  const result = [];
  for (const count of [6, 18, 36]) if (state.solved.length >= count) result.push(`stations_${count}`);
  let streak = 0, best = 0;
  for (const index of state.solved) {
    streak = (state.attempts[index] || 0) === 0 ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  if (best >= 5) result.push('perfect_5');
  if (score(state) >= 2000) result.push('score_2000');
  return result;
}
/** Recover only coherent local progress; old or malformed saves start fresh. */
export function restoreGame(raw) {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!value || value.version !== 1 || !Array.isArray(value.checked) || !Array.isArray(value.solved)) return newGame();
    const indices = (values) => [...new Set((Array.isArray(values) ? values : []).filter(validIndex))];
    const checked = indices(value.checked);
    const solved = indices(value.solved).filter((index) => checked.includes(index));
    const hints = indices(value.hints).filter((index) => solved.includes(index));
    const attempts = {};
    if (value.attempts && typeof value.attempts === 'object') {
      for (const [key, count] of Object.entries(value.attempts)) {
        if (validIndex(Number(key)) && String(Number(key)) === key && checked.includes(Number(key))
            && Number.isSafeInteger(count) && count >= 0) attempts[key] = count;
      }
    }
    const claimed = solved.length === STATION_COUNT && Array.isArray(value.claimed) && value.claimed.includes('final') ? ['final'] : [];
    return { version: 1, checked, solved, attempts, hints, claimed,
      time: Number.isFinite(value.time) && value.time >= 0 ? value.time : 0 };
  } catch { return newGame(); }
}
