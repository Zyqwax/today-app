export interface FavoriteItem {
  id: string;
  date: string;
  locale: string;
  routeLocale: string;
  category: string;
  title: string;
  subtitle: string;
  body: string;
  savedAt: string;
}

const STORAGE_KEY = 'today:favorites:v1';

export function loadFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items: FavoriteItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function isFavorited(id: string): boolean {
  return loadFavorites().some((item) => item.id === id);
}

export function toggleFavorite(item: Omit<FavoriteItem, 'savedAt'>): boolean {
  const list = loadFavorites();
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    list.splice(idx, 1);
    saveFavorites(list);
    return false;
  }
  list.unshift({ ...item, savedAt: new Date().toISOString() });
  saveFavorites(list);
  return true;
}

export function removeFavorite(id: string) {
  const list = loadFavorites().filter((x) => x.id !== id);
  saveFavorites(list);
}
