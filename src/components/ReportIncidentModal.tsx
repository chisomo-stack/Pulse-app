/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, AlertTriangle, Disc } from 'lucide-react';
import { Incident } from '../types';

interface ReportIncidentModalProps {
  onClose: () => void;
  onSubmit: (incident: Omit<Incident, 'id' | 'timeElapsed' | 'respondersAssigned' | 'status'>) => void;
}

export default function ReportIncidentModal({
  onClose,
  onSubmit,
}: ReportIncidentModalProps) {
  const [type, setType] = useState<Incident['type']>('medical');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [distance, setDistance] = useState<number>(100);
  const [severity, setSeverity] = useState<Incident['severity']>('moderate');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!title.trim()) newErrors.title = 'Title or emergency type specification is required';
    if (!locationName.trim()) newErrors.locationName = 'Precise location descriptor is required';
    if (!description.trim()) newErrors.description = 'Brief scene details are required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit({
      type,
      title: title.trim(),
      description: description.trim(),
      locationName: locationName.trim(),
      distance: Number(distance) || 120,
      severity,
    });
  };

  return (
    <div id="report-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <motion.div
        id="report-modal-content"
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-950/40">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
            <h3 className="font-display font-bold text-lg text-white">Report Active Emergency</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-[5px] rounded-lg bg-slate-900 border border-white/5 hover:border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Incident Type Selector */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-2">
              Emergency Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['cardiac', 'medical', 'fire', 'hazard'] as Incident['type'][]).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setType(cat)}
                  className={`py-2 text-center rounded-xl text-xs font-bold border transition-all duration-200 capitalize cursor-pointer ${
                    type === cat
                      ? 'bg-red-950/40 text-red-400 border-red-500/80 shadow shadow-red-500/10'
                      : 'bg-slate-950/40 text-slate-400 border-white/5 hover:border-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-1.5">
                Incident Label / Type
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="e.g. Unconscious Choking"
                className={`w-full px-4 py-2 bg-slate-950/80 text-white rounded-xl border text-xs focus:ring-1 focus:ring-red-500 hover:border-white/10 transition-colors focus:outline-none ${
                  errors.title ? 'border-red-500' : 'border-white/5'
                }`}
              />
              {errors.title && <p className="text-[10px] text-red-400 mt-1 font-mono font-bold">{errors.title}</p>}
            </div>

            {/* Location */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-1.5">
                Location Coordinates/Description
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => {
                  setLocationName(e.target.value);
                  setErrors((prev) => ({ ...prev, locationName: '' }));
                }}
                placeholder="e.g. 3rd Floor Coffee area"
                className={`w-full px-4 py-2 bg-slate-950/80 text-white rounded-xl border text-xs focus:ring-1 focus:ring-red-500 hover:border-white/10 transition-colors focus:outline-none ${
                  errors.locationName ? 'border-red-500' : 'border-white/5'
                }`}
              />
              {errors.locationName && <p className="text-[10px] text-red-400 mt-1 font-mono font-bold">{errors.locationName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Severity */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-1.5">
                Severity Index
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Incident['severity'])}
                className="w-full px-4 py-2 bg-slate-950 text-white rounded-xl border border-white/5 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-colors"
              >
                <option value="critical">Critical (Immediate danger)</option>
                <option value="moderate">Moderate (Urgent help needed)</option>
                <option value="low">Low (Non-life threatening)</option>
              </select>
            </div>

            {/* Estimated distance */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-1.5">
                Estimated Distance (Meters)
              </label>
              <input
                type="number"
                min="10"
                max="5000"
                value={distance}
                onChange={(e) => setDistance(Math.max(10, Number(e.target.value)))}
                className="w-full px-4 py-2 bg-slate-950 text-white rounded-xl border border-white/5 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Details */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono mb-1.5">
              Scene observations & Victim condition
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((prev) => ({ ...prev, description: '' }));
              }}
              rows={3}
              placeholder="e.g. Victim fell suddenly; chest rise is flat. Community CPR started. Has no inhaler."
              className={`w-full px-4 py-2 bg-slate-950/80 text-white rounded-xl border text-xs focus:ring-1 focus:ring-red-500 hover:border-white/10 transition-colors focus:outline-none resize-none ${
                errors.description ? 'border-red-500' : 'border-white/5'
              }`}
            />
            {errors.description && <p className="text-[10px] text-red-400 mt-1 font-mono font-bold">{errors.description}</p>}
          </div>

          {/* Instructions disclaimer */}
          <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-[10px] text-red-300 font-sans italic flex gap-2">
            <Disc className="w-4 h-4 text-red-500 animate-spin flex-shrink-0" />
            <span>Reporting triggers a silent alert. Please ensure you have tried dialing formal dispatcher networks in parallel if they are accessible.</span>
          </div>

          {/* Form Actions */}
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold hover:bg-slate-950 text-slate-300 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-red-600/20 hover:shadow-red-500/30 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Broadcast Alert
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
