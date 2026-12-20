import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Plus,
  Edit3,
  Trash2,
  MapPin,
  Sparkles,
  CheckCircle2,
  Eye,
  X,
  FlaskConical
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { CROP_NAMES } from '../data/crops';
import { SOIL_NAMES, IRRIGATION_NAMES, GROWTH_STAGES } from '../data/soils';
import { validateFarm } from '../utils/validators';
import { formatDate, daysSince } from '../utils/formatters';
import EmptyState from '../components/EmptyState';

const EMPTY_FORM = {
  name: '',
  location: '',
  area: '',
  areaUnit: 'acres',
  crop: 'Rice',
  soil: 'Loamy',
  plantingDate: new Date().toISOString().split('T')[0],
  irrigationType: 'Drip',
  growthStage: 'Vegetative'
};

export default function FarmsPage() {
  const {
    farms,
    activeFarmId,
    setActiveFarmId,
    addFarm,
    updateFarm,
    deleteFarm,
    loadSampleFarm
  } = useFarm();

  const [formOpen, setFormOpen] = useState(farms.length === 0);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [viewingFarm, setViewingFarm] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (farm) => {
    setEditingId(farm.id);
    setForm({
      name: farm.name,
      location: farm.location,
      area: String(farm.area),
      areaUnit: farm.areaUnit || 'acres',
      crop: farm.crop,
      soil: farm.soil,
      plantingDate: farm.plantingDate,
      irrigationType: farm.irrigationType,
      growthStage: farm.growthStage
    });
    setErrors({});
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateFarm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (editingId) {
      updateFarm(editingId, { ...form, name: form.name.trim(), location: form.location.trim() });
    } else {
      addFarm({ ...form, name: form.name.trim(), location: form.location.trim() });
    }
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(false);
  };

  const handleDelete = (farm) => {
    if (window.confirm(`Delete "${farm.name}"? Your past simulation snapshots will remain in History.`)) {
      deleteFarm(farm.id);
      if (editingId === farm.id) {
        setEditingId(null);
        setFormOpen(false);
      }
    }
  };

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Create &amp; Manage Farms</h1>
          <p className="section-desc">
            Add multiple virtual farm plots, edit growth stages, or select the active plot for live
            weather and simulation comparisons.
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-accent" onClick={loadSampleFarm}>
            <Sparkles size={16} /> Load Sample Farm
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Farm
          </button>
        </div>
      </div>

      {/* Create / Edit Form */}
      {formOpen && (
        <div className="card" style={{ borderColor: 'var(--color-leaf)' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">{editingId ? 'Edit Virtual Farm' : 'Create New Virtual Farm'}</h2>
              <p className="card-subtitle">All fields are validated and saved locally in browser storage.</p>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              aria-label="Close form"
            >
              <X size={17} />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="farm-name">Farm Name *</label>
                <input
                  id="farm-name"
                  type="text"
                  className={`form-input ${errors.name ? 'invalid' : ''}`}
                  placeholder="e.g., Green Valley North Plot"
                  value={form.name}
                  onChange={(e) => handleField('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-location">Location (City / District) *</label>
                <input
                  id="farm-location"
                  type="text"
                  className={`form-input ${errors.location ? 'invalid' : ''}`}
                  placeholder="e.g., Coimbatore, India"
                  value={form.location}
                  onChange={(e) => handleField('location', e.target.value)}
                />
                {errors.location ? (
                  <span className="form-error">{errors.location}</span>
                ) : (
                  <span className="form-hint">Used for Open-Meteo geocoding &amp; 7-day forecast lookup.</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-area">Area *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="farm-area"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className={`form-input ${errors.area ? 'invalid' : ''}`}
                    placeholder="e.g., 4.5"
                    value={form.area}
                    onChange={(e) => handleField('area', e.target.value)}
                  />
                  <select
                    className="form-select"
                    style={{ width: 130, flexShrink: 0 }}
                    value={form.areaUnit}
                    onChange={(e) => handleField('areaUnit', e.target.value)}
                    aria-label="Area unit"
                  >
                    <option value="acres">acres</option>
                    <option value="hectares">hectares</option>
                  </select>
                </div>
                {errors.area && <span className="form-error">{errors.area}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-date">Planting Date *</label>
                <input
                  id="farm-date"
                  type="date"
                  className={`form-input ${errors.plantingDate ? 'invalid' : ''}`}
                  value={form.plantingDate}
                  onChange={(e) => handleField('plantingDate', e.target.value)}
                />
                {errors.plantingDate && <span className="form-error">{errors.plantingDate}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-crop">Crop *</label>
                <select
                  id="farm-crop"
                  className={`form-select ${errors.crop ? 'invalid' : ''}`}
                  value={form.crop}
                  onChange={(e) => handleField('crop', e.target.value)}
                >
                  {CROP_NAMES.map((crop) => (
                    <option key={crop} value={crop}>{crop}</option>
                  ))}
                </select>
                {errors.crop && <span className="form-error">{errors.crop}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-soil">Soil Type *</label>
                <select
                  id="farm-soil"
                  className={`form-select ${errors.soil ? 'invalid' : ''}`}
                  value={form.soil}
                  onChange={(e) => handleField('soil', e.target.value)}
                >
                  {SOIL_NAMES.map((soil) => (
                    <option key={soil} value={soil}>{soil}</option>
                  ))}
                </select>
                {errors.soil && <span className="form-error">{errors.soil}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-irrigation">Irrigation Type *</label>
                <select
                  id="farm-irrigation"
                  className={`form-select ${errors.irrigationType ? 'invalid' : ''}`}
                  value={form.irrigationType}
                  onChange={(e) => handleField('irrigationType', e.target.value)}
                >
                  {IRRIGATION_NAMES.map((ir) => (
                    <option key={ir} value={ir}>{ir}</option>
                  ))}
                </select>
                {errors.irrigationType && <span className="form-error">{errors.irrigationType}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="farm-stage">Growth Stage *</label>
                <select
                  id="farm-stage"
                  className={`form-select ${errors.growthStage ? 'invalid' : ''}`}
                  value={form.growthStage}
                  onChange={(e) => handleField('growthStage', e.target.value)}
                >
                  {GROWTH_STAGES.map((stage) => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
                {errors.growthStage && <span className="form-error">{errors.growthStage}</span>}
              </div>
            </div>

            <div className="row" style={{ marginTop: 22, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Create Virtual Farm'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Farms Grid */}
      {farms.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="No farms saved yet"
          description="Use the form above to add a farm, or click Load Sample Farm for an instant demo setup."
          action={
            <button type="button" className="btn btn-accent" onClick={loadSampleFarm}>
              <Sparkles size={16} /> Load Sample Farm
            </button>
          }
        />
      ) : (
        <div className="grid grid-3">
          {farms.map((farm) => {
            const isActive = farm.id === activeFarmId;
            const days = daysSince(farm.plantingDate);
            return (
              <div
                key={farm.id}
                className="card"
                style={{
                  borderColor: isActive ? 'var(--color-leaf)' : 'var(--color-border-light)',
                  boxShadow: isActive ? '0 8px 24px rgba(82, 183, 136, 0.16)' : undefined
                }}
              >
                <div className="row-between" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.08rem' }}>{farm.name}</h3>
                    <div className="row" style={{ gap: 4, fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 3 }}>
                      <MapPin size={13} /> {farm.location}
                    </div>
                  </div>
                  {isActive && (
                    <span className="badge badge-low">
                      <CheckCircle2 size={12} /> Active
                    </span>
                  )}
                </div>

                <div style={{ margin: '12px 0', borderTop: '1px solid var(--color-border-light)', paddingTop: 10 }}>
                  <div className="kv-row" style={{ padding: '5px 0', border: 'none' }}>
                    <span className="kv-key">Crop</span>
                    <span className="kv-val">{farm.crop}</span>
                  </div>
                  <div className="kv-row" style={{ padding: '5px 0', border: 'none' }}>
                    <span className="kv-key">Soil</span>
                    <span className="kv-val">{farm.soil}</span>
                  </div>
                  <div className="kv-row" style={{ padding: '5px 0', border: 'none' }}>
                    <span className="kv-key">Area</span>
                    <span className="kv-val">
                      {farm.area} {farm.areaUnit}
                    </span>
                  </div>
                  <div className="kv-row" style={{ padding: '5px 0', border: 'none' }}>
                    <span className="kv-key">Irrigation</span>
                    <span className="kv-val">{farm.irrigationType}</span>
                  </div>
                  <div className="kv-row" style={{ padding: '5px 0', border: 'none' }}>
                    <span className="kv-key">Growth Stage</span>
                    <span className="kv-val">
                      {farm.growthStage}
                      {days !== null && days >= 0 ? ` (Day ${days})` : ''}
                    </span>
                  </div>
                </div>

                <div className="row-between" style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--color-border-light)' }}>
                  <div className="row" style={{ gap: 6 }}>
                    {!isActive && (
                      <button
                        type="button"
                        className="btn btn-sm btn-accent"
                        onClick={() => setActiveFarmId(farm.id)}
                      >
                        Set Active
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setViewingFarm(farm)}
                      title="View farm details"
                      aria-label="View farm details"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(farm)}
                      title="Edit farm"
                      aria-label="Edit farm"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => handleDelete(farm)}
                      title="Delete farm"
                      aria-label="Delete farm"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <Link
                    to="/simulation"
                    onClick={() => setActiveFarmId(farm.id)}
                    className="btn btn-sm btn-secondary"
                  >
                    <FlaskConical size={13} /> Lab
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Detail Modal */}
      {viewingFarm && (
        <div className="modal-overlay" onClick={() => setViewingFarm(null)}>
          <div className="modal-card" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h2 className="card-title">{viewingFarm.name}</h2>
                <p className="card-subtitle">{viewingFarm.location}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setViewingFarm(null)}>
                <X size={17} />
              </button>
            </div>
            <div>
              <div className="kv-row">
                <span className="kv-key">Crop</span>
                <span className="kv-val">{viewingFarm.crop}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Soil Type</span>
                <span className="kv-val">{viewingFarm.soil}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Area</span>
                <span className="kv-val">
                  {viewingFarm.area} {viewingFarm.areaUnit}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Irrigation Type</span>
                <span className="kv-val">{viewingFarm.irrigationType}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Growth Stage</span>
                <span className="kv-val">{viewingFarm.growthStage}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Planting Date</span>
                <span className="kv-val">{formatDate(viewingFarm.plantingDate)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Created</span>
                <span className="kv-val">{formatDate(viewingFarm.createdAt)}</span>
              </div>
            </div>
            <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setViewingFarm(null)}>
                Close
              </button>
              <Link
                to="/virtual-farm"
                className="btn btn-primary"
                onClick={() => {
                  setActiveFarmId(viewingFarm.id);
                  setViewingFarm(null);
                }}
              >
                Open Virtual Twin
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
