/**
 * Page suspension (Stage 11). While an overlay such as the case-study modal is open, homepage media and section
 * animations pause; they resume exactly as they were when it closes. Sections subscribe; overlays set the flag.
 * CSS-driven motion reads `html.is-suspended`.
 */
let suspended = false;
const subs = new Set<(s: boolean) => void>();
export const isSuspended = () => suspended;
export const onSuspendChange = (fn: (s: boolean) => void) => { subs.add(fn); return () => subs.delete(fn); };
export function setSuspended(s: boolean) {
  if (s === suspended) return;
  suspended = s;
  document.documentElement.classList.toggle('is-suspended', s);
  subs.forEach(fn => fn(s));
}
