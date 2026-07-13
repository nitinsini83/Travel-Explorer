import { contentAPI } from '../services/api';

const STORAGE_KEY = 'te_post_views_session';

function getViewedSet() {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

/** Records one view per post per browser session (avoids spam while scrolling). */
export function recordViewOnce(postId) {
  if (!postId) return Promise.resolve(null);
  const id = String(postId);
  const set = getViewedSet();
  if (set.has(id)) return Promise.resolve(null);
  set.add(id);
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  return contentAPI.recordView(id).then((res) => res.data).catch(() => null);
}
