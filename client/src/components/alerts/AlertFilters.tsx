import React, { useState } from 'react';
import { Search, RotateCcw, Save, Sparkles, Filter, ChevronDown, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface AlertFilterState {
  search: string;
  severity: string; // 'ALL' | 'Critical' | 'High' | 'Medium' | 'Low'
  status: string; // 'ALL' | 'Active' | 'Investigating' | 'Resolved'
  type: string; // 'ALL' | ...
  camera: string; // 'ALL' | ...
  station: string; // 'ALL' | ...
  platform: string; // 'ALL' | ...
  officer: string; // 'ALL' | 'Assigned' | 'Unassigned'
  minConfidence: number;
}

interface AlertFiltersProps {
  filters: AlertFilterState;
  onChange: (filters: AlertFilterState) => void;
  onReset: () => void;
  cameraOptions: string[];
  stationOptions: string[];
  platformOptions: string[];
  typeOptions: string[];
  onSavePreset: (name: string) => void;
  presets: { name: string; filters: AlertFilterState }[];
  onLoadPreset: (filters: AlertFilterState) => void;
}

export const AlertFilters: React.FC<AlertFiltersProps> = ({
  filters,
  onChange,
  onReset,
  cameraOptions,
  stationOptions,
  platformOptions,
  typeOptions,
  onSavePreset,
  presets,
  onLoadPreset,
}) => {
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  const handleFilterChange = (key: keyof AlertFilterState, value: any) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const handleSavePresetLocal = () => {
    if (!presetNameInput.trim()) return;
    onSavePreset(presetNameInput.trim());
    setPresetNameInput('');
    setShowSaveInput(false);
  };

  const activeFiltersCount = [
    filters.search,
    filters.severity !== 'ALL' ? filters.severity : '',
    filters.status !== 'ALL' ? filters.status : '',
    filters.type !== 'ALL' ? filters.type : '',
    filters.camera !== 'ALL' ? filters.camera : '',
    filters.station !== 'ALL' ? filters.station : '',
    filters.platform !== 'ALL' ? filters.platform : '',
    filters.officer !== 'ALL' ? filters.officer : '',
    filters.minConfidence > 75 ? filters.minConfidence : '',
  ].filter(Boolean).length;

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-2xs space-y-3.5">
      {/* Top Search & Presets Line */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search alerts by ID, Camera, Event details, or Officers..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9.5 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 transition-all font-sans"
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Preset & Reset Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Preset Selector */}
          <div className="relative">
            <button
              onClick={() => setShowPresetsMenu(!showPresetsMenu)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl transition cursor-pointer shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>Presets ({presets.length})</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPresetsMenu && (
              <div className="absolute right-0 mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-30 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                  Saved Filter Presets
                </div>
                {presets.length === 0 ? (
                  <div className="px-3 py-2 text-slate-400">No saved presets</div>
                ) : (
                  presets.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onLoadPreset(preset.filters);
                        setShowPresetsMenu(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition"
                    >
                      {preset.name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Save Preset Button */}
          {showSaveInput ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="Preset Name..."
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              />
              <button
                onClick={handleSavePresetLocal}
                className="px-2.5 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer transition"
              >
                Save
              </button>
              <button
                onClick={() => setShowSaveInput(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowSaveInput(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl transition cursor-pointer shadow-2xs"
            >
              <Save className="w-3.5 h-3.5 text-emerald-500" />
              <span>Save Preset</span>
            </button>
          )}

          {/* Reset Filters */}
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/70 bg-white rounded-xl transition cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
          </button>
        </div>
      </div>

      {/* Grid of Select Dropdowns */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2.5 items-end">
        {/* Severity Selector Tabs */}
        <div className="col-span-2 space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Severity</label>
          <div className="flex items-center bg-slate-100 border border-slate-200/80 rounded-xl p-0.5 w-full text-xs">
            {['ALL', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
              <button
                key={sev}
                onClick={() => handleFilterChange('severity', sev)}
                className={cn(
                  'flex-1 py-1 text-center rounded-lg font-semibold text-[11px] transition cursor-pointer',
                  filters.severity === sev
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                {sev === 'ALL' ? 'All' : sev}
              </button>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Alert Type */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alert Type</label>
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs truncate"
          >
            <option value="ALL">All Types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Camera */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Camera</label>
          <select
            value={filters.camera}
            onChange={(e) => handleFilterChange('camera', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs truncate"
          >
            <option value="ALL">All Cameras</option>
            {cameraOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Station */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Station</label>
          <select
            value={filters.station}
            onChange={(e) => handleFilterChange('station', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs truncate"
          >
            <option value="ALL">All Stations</option>
            {stationOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Platform */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Platform</label>
          <select
            value={filters.platform}
            onChange={(e) => handleFilterChange('platform', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs"
          >
            <option value="ALL">All Platforms</option>
            {platformOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Officer */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Officer</label>
          <select
            value={filters.officer}
            onChange={(e) => handleFilterChange('officer', e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer shadow-2xs"
          >
            <option value="ALL">All Roles</option>
            <option value="Assigned">Assigned Only</option>
            <option value="Unassigned">Unassigned Only</option>
          </select>
        </div>
      </div>

      {/* AI Confidence Range Slider */}
      <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/70 px-3.5 py-2 rounded-xl">
        <Filter className="w-3.5 h-3.5 text-blue-500 shrink-0" />
        <span className="text-xs font-semibold text-slate-700 shrink-0">
          AI Confidence Threshold:
        </span>
        <div className="flex-1 flex items-center gap-3">
          <input
            type="range"
            min="50"
            max="95"
            step="5"
            value={filters.minConfidence}
            onChange={(e) => handleFilterChange('minConfidence', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md shrink-0">
            &ge; {filters.minConfidence}%
          </span>
        </div>
      </div>
    </div>
  );
};
