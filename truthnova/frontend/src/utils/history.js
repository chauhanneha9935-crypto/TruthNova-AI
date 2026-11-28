const STORAGE_KEY = 'tn_scan_history_v1';

export function saveLocalScan(entry) {
  try {
    const existing = getLocalScans();
    const compact = { ...entry };
    delete compact.heatmap_b64; // avoid exceeding localStorage quota
    const updated = [compact, ...existing.filter(item => item.id !== compact.id)].slice(0, 60);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    // Ignore storage quota issues
  }
}

export function getLocalScans() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function removeLocalScan(id) {
  try {
    const updated = getLocalScans().filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
}
