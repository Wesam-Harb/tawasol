import NodeCache from "node-cache";

// stdTTL: default time-to-live in seconds (e.g., 300s = 5 minutes)
export const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

/**
 * Reusable helper to get from cache or execute a database query and store it.
 */
export async function getOrSetCache<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds?: number,
): Promise<T> {
  const cachedData = cache.get<T>(key);
  if (cachedData !== undefined) {
    return cachedData;
  }

  const result = await fetchFn();
  if (ttlSeconds) {
    cache.set(key, result, ttlSeconds);
  } else {
    cache.set(key, result);
  }
  return result;
}
