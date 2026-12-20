import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  Eye,
  FlaskConical,
  ShieldAlert,
  Sparkles,
  CloudSun,
  History,
  FileDown,
  BrainCircuit,
  AlertCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Home,
  MapPin
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import ToastContainer from './ToastContainer';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/farms', label: 'Manage Farms', icon: Sprout },
      { to: '/virtual-farm', label: 'Virtual Farm View', icon: Eye }
    ]
  },
  {
    label: 'Simulation & Analysis',
    items: [
      { to: '/simulation', label: 'Simulation Lab', icon: FlaskConical },
      { to: '/risk-analysis', label: 'Risk Analysis', icon: ShieldAlert },
      { to: '/insights', label: 'AI Insights', icon: Sparkles },
      { to: '/weather', label: 'Weather Dashboard', icon: CloudSun }
    ]
  },
  {
    label: 'Records & Transparency',
    items: [
      { to: '/history', label: 'Simulation History', icon: History },
      { to: '/reports', label: 'PDF Reports', icon: FileDown },
      { to: '/ml-model', label: 'ML Model Pipeline', icon: BrainCircuit },
      { to: '/limitations', label: 'Limitations', icon: AlertCircle }
    ]
  }
];

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/farms': 'Create & Manage Farms',
  '/virtual-farm': 'Virtual Farm View',
  '/simulation': 'Simulation Lab',
  '/risk-analysis': 'Risk Analysis',
  '/insights': 'AI Insights (Decision Assistant)',
  '/weather': 'Weather Dashboard',
  '/history': 'Simulation History',
  '/reports': 'Report Generation',
  '/ml-model': 'ML Model & Roadmap',
  '/limitations': 'Scope & Limitations'
};

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { farms, activeFarm, setActiveFarmId } = useFarm();

  const currentTitle = ROUTE_TITLES[location.pathname] || 'FarmTwin Lab';

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <Link to="/" className="brand-mark" title="Back to Landing Page">
            <Sprout size={22} color="#122E22" strokeWidth={2.4} />
          </Link>
          <div className="brand-text">
            <div className="brand-name">FarmTwin</div>
            <div className="brand-tag">Virtual Farming Lab</div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen(false)}
              style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none' }}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <NavLink
            to="/"
            end
            className="sidebar-link"
            onClick={() => setMobileOpen(false)}
          >
            <Home size={18} />
            <span>Landing Home</span>
          </NavLink>

          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div style={{ fontWeight: 700, color: '#FEFAE0', marginBottom: 3 }}>Browser-Only Prototype</div>
            <div>Rule-based simulation • No backend • Open-Meteo weather.</div>
          </div>
          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            {!collapsed && <span>Collapse Sidebar</span>}
          </button>
        </div>
      </aside>

      <div className={`app-main ${collapsed ? 'collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title">{currentTitle}</div>
          </div>

          <div className="topbar-right">
            {farms.length > 0 ? (
              <div className="farm-switcher" title="Active Digital Farm">
                <MapPin size={14} style={{ color: 'var(--color-leaf)' }} />
                <select
                  value={activeFarm?.id || ''}
                  onChange={(e) => setActiveFarmId(e.target.value)}
                  aria-label="Select active farm"
                >
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name} ({farm.crop})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <Link to="/farms" className="btn btn-sm btn-accent">
                <Sprout size={14} /> Create Farm
              </Link>
            )}
            <Link to="/simulation" className="btn btn-sm btn-primary hide-xs">
              <FlaskConical size={14} /> Run Lab
            </Link>
          </div>
        </header>

        <main className="page-content page-enter" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav" aria-label="Quick mobile navigation">
        {[
          { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
          { to: '/farms', label: 'Farms', icon: Sprout },
          { to: '/simulation', label: 'Lab', icon: FlaskConical },
          { to: '/risk-analysis', label: 'Risk', icon: ShieldAlert },
          { to: '/weather', label: 'Weather', icon: CloudSun }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <ToastContainer />
    </div>
  );
}
