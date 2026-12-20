/**
 * Storage Service Abstraction
 * Wraps browser localStorage so a REST/GraphQL backend can later replace
 * these methods without modifying UI components or simulation logic.
 */

const KEYS = {
  FARMS: 'farmtwin_farms_v1',
  ACTIVE_FARM_ID: 'farmtwin_active_farm_id_v1',
  SIMULATIONS: 'farmtwin_simulations_v1',
  WEATHER_CACHE: 'farmtwin_weather_cache_v1',
  LATEST_SIM_ID: 'farmtwin_latest_sim_id_v1'
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed to read key "${key}":`, err);
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[storage] Failed to write key "${key}":`, err);
    return false;
  }
}

export const storage = {
  // Farms
  getFarms() {
    const farms = safeRead(KEYS.FARMS, []);
    return Array.isArray(farms) ? farms : [];
  },
  saveFarms(farms) {
    return safeWrite(KEYS.FARMS, farms);
  },

  // Active farm selection
  getActiveFarmId() {
    return safeRead(KEYS.ACTIVE_FARM_ID, null);
  },
  setActiveFarmId(id) {
    return safeWrite(KEYS.ACTIVE_FARM_ID, id);
  },

  // Simulations
  getSimulations() {
    const list = safeRead(KEYS.SIMULATIONS, []);
    return Array.isArray(list) ? list : [];
  },
  saveSimulations(simulations) {
    return safeWrite(KEYS.SIMULATIONS, simulations);
  },
  getLatestSimId() {
    return safeRead(KEYS.LATEST_SIM_ID, null);
  },
  setLatestSimId(id) {
    return safeWrite(KEYS.LATEST_SIM_ID, id);
  },

  // Weather cache (keyed by lowercase location string)
  getWeatherCache() {
    const cache = safeRead(KEYS.WEATHER_CACHE, {});
    return cache && typeof cache === 'object' ? cache : {};
  },
  getCachedWeather(locationKey, maxAgeMs = 30 * 60 * 1000) {
    const cache = this.getWeatherCache();
    const entry = cache[locationKey.toLowerCase().trim()];
    if (!entry || !entry.fetchedAt) return null;
    const age = Date.now() - new Date(entry.fetchedAt).getTime();
    return {
      ...entry,
      isStale: age > maxAgeMs
    };
  },
  setCachedWeather(locationKey, data) {
    const cache = this.getWeatherCache();
    cache[locationKey.toLowerCase().trim()] = {
      data,
      fetchedAt: new Date().toISOString()
    };
    return safeWrite(KEYS.WEATHER_CACHE, cache);
  },

  clearAll() {
    Object.values(KEYS).forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }
};
