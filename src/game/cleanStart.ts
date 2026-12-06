/** Reset only this app's browser data once for the new Praxis Ward release. */
export function cleanStart(): void {
  try {
    const marker = 'praxisward:clean-start-v1';
    if (localStorage.getItem(marker) === '1') return;
    const keys = Object.keys(localStorage).filter(
      (key) => key.startsWith('praxisward:') || key.startsWith('praxisward.'),
    );
    for (const key of keys) localStorage.removeItem(key);
    localStorage.setItem(marker, '1');
  } catch {
    // Private browsing can deny storage; the app still starts in memory.
  }
}
