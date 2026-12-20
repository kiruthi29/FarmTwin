import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { storage } from '../services/storage';
import { fetchWeatherForLocation } from '../services/weather';
import { generateId } from '../utils/formatters';
import { SAMPLE_FARM } from '../utils/constants';

const FarmContext = createContext(null);

export function FarmProvider({ children }) {
  const [farms, setFarms] = useState(() => storage.getFarms());
  const [activeFarmId, setActiveFarmIdState] = useState(() => {
    const saved = storage.getActiveFarmId();
    const initialFarms = storage.getFarms();
    if (saved && initialFarms.some((f) => f.id === saved)) return saved;
    return initialFarms[0]?.id || null;
  });
  const [simulations, setSimulations] = useState(() => storage.getSimulations());
  const [latestSimId, setLatestSimIdState] = useState(() => storage.getLatestSimId());

  const [weatherState, setWeatherState] = useState({
    data: null,
    loading: false,
    error: null,
    locationKey: null
  });

  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Persist changes through storage abstraction
  useEffect(() => {
    storage.saveFarms(farms);
  }, [farms]);

  useEffect(() => {
    storage.setActiveFarmId(activeFarmId);
  }, [activeFarmId]);

  useEffect(() => {
    storage.saveSimulations(simulations);
  }, [simulations]);

  useEffect(() => {
    storage.setLatestSimId(latestSimId);
  }, [latestSimId]);

  const activeFarm = useMemo(
    () => farms.find((f) => f.id === activeFarmId) || farms[0] || null,
    [farms, activeFarmId]
  );

  const latestSimulation = useMemo(() => {
    if (latestSimId) {
      const found = simulations.find((s) => s.id === latestSimId);
      if (found) return found;
    }
    return simulations[0] || null;
  }, [simulations, latestSimId]);

  const setActiveFarmId = useCallback((id) => {
    setActiveFarmIdState(id);
  }, []);

  const addFarm = useCallback(
    (farmData) => {
      const newFarm = {
        ...farmData,
        id: generateId('farm'),
        area: Number(farmData.area),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setFarms((prev) => [newFarm, ...prev]);
      setActiveFarmIdState(newFarm.id);
      showToast(`Created farm "${newFarm.name}"`);
      return newFarm;
    },
    [showToast]
  );

  const updateFarm = useCallback(
    (id, updates) => {
      setFarms((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                ...updates,
                area: updates.area !== undefined ? Number(updates.area) : f.area,
                updatedAt: new Date().toISOString()
              }
            : f
        )
      );
      showToast('Farm updated successfully');
    },
    [showToast]
  );

  const deleteFarm = useCallback(
    (id) => {
      setFarms((prev) => {
        const next = prev.filter((f) => f.id !== id);
        if (activeFarmId === id) {
          setActiveFarmIdState(next[0]?.id || null);
        }
        return next;
      });
      showToast('Farm removed');
    },
    [activeFarmId, showToast]
  );

  const loadSampleFarm = useCallback(() => {
    return addFarm(SAMPLE_FARM);
  }, [addFarm]);

  const saveSimulation = useCallback(
    (simRecord) => {
      const record = {
        ...simRecord,
        id: generateId('sim'),
        createdAt: new Date().toISOString()
      };
      setSimulations((prev) => [record, ...prev]);
      setLatestSimIdState(record.id);
      showToast('Simulation saved to history');
      return record;
    },
    [showToast]
  );

  const deleteSimulation = useCallback(
    (id) => {
      setSimulations((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (latestSimId === id) {
          setLatestSimIdState(next[0]?.id || null);
        }
        return next;
      });
      showToast('Simulation deleted');
    },
    [latestSimId, showToast]
  );

  const selectSimulationForAnalysis = useCallback((id) => {
    setLatestSimIdState(id);
  }, []);

  const loadWeather = useCallback(async (locationName, { forceRefresh = false } = {}) => {
    if (!locationName || !locationName.trim()) {
      setWeatherState({ data: null, loading: false, error: null, locationKey: null });
      return null;
    }
    const key = locationName.trim().toLowerCase();
    setWeatherState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      locationKey: key
    }));
    try {
      const data = await fetchWeatherForLocation(locationName, { forceRefresh });
      setWeatherState({ data, loading: false, error: null, locationKey: key });
      return data;
    } catch (err) {
      setWeatherState({
        data: null,
        loading: false,
        error: err.message || 'Unable to load weather data.',
        locationKey: key
      });
      return null;
    }
  }, []);

  // Automatically fetch weather when active farm location changes
  useEffect(() => {
    if (!activeFarm?.location) {
      setWeatherState({ data: null, loading: false, error: null, locationKey: null });
      return;
    }
    const nextKey = activeFarm.location.trim().toLowerCase();
    if (weatherState.locationKey === nextKey && (weatherState.data || weatherState.loading)) {
      return;
    }
    loadWeather(activeFarm.location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFarm?.location]);

  const value = {
    farms,
    activeFarm,
    activeFarmId: activeFarm?.id || null,
    setActiveFarmId,
    addFarm,
    updateFarm,
    deleteFarm,
    loadSampleFarm,
    simulations,
    latestSimulation,
    saveSimulation,
    deleteSimulation,
    selectSimulationForAnalysis,
    weatherState,
    loadWeather,
    showToast,
    toasts
  };

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}

export function useFarm() {
  const ctx = useContext(FarmContext);
  if (!ctx) throw new Error('useFarm must be used within a FarmProvider');
  return ctx;
}
