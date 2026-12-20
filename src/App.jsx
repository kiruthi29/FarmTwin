import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FarmProvider } from './context/FarmContext';
import ErrorBoundary from './components/ErrorBoundary';
import AppLayout from './components/AppLayout';

import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import FarmsPage from './pages/FarmsPage';
import VirtualFarmPage from './pages/VirtualFarmPage';
import SimulationLabPage from './pages/SimulationLabPage';
import RiskAnalysisPage from './pages/RiskAnalysisPage';
import InsightsPage from './pages/InsightsPage';
import WeatherPage from './pages/WeatherPage';
import HistoryPage from './pages/HistoryPage';
import ReportsPage from './pages/ReportsPage';
import MLModelPage from './pages/MLModelPage';
import LimitationsPage from './pages/LimitationsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <FarmProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/farms" element={<FarmsPage />} />
              <Route path="/virtual-farm" element={<VirtualFarmPage />} />
              <Route path="/simulation" element={<SimulationLabPage />} />
              <Route path="/risk-analysis" element={<RiskAnalysisPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/ml-model" element={<MLModelPage />} />
              <Route path="/limitations" element={<LimitationsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </FarmProvider>
    </ErrorBoundary>
  );
}
