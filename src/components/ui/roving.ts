/** Next enabled index for a roving-focus list (radiogroup / listbox). Returns null if the key isn't navigation. */
export function nextIndex(key: string, current: number, disabled: boolean[]): number | null {
  const n = disabled.length;
  if (n === 0) return null;
  const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;
  let i = key === "Home" ? -1 : key === "End" ? n : current;
  const dir = key === "Home" ? 1 : key === "End" ? -1 : step;
  if (!dir) return null;
  for (let k = 0; k < n; k++) {
    i = key === "Home" || key === "End" ? i + dir : (i + dir + n) % n; // arrows wrap, Home/End don't
    if (i < 0 || i >= n) return null;
    if (!disabled[i]) return i;
  }
  return null;
}
