/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { HeartPulse, Flame, AlertTriangle, ShieldAlert, Users, Navigation, CheckCircle } from 'lucide-react';
import { Incident } from '../types';

interface IncidentCardProps {
  key?: React.Key;
  incident: Incident;
  onSelfRespondToggle: (id: string) => void;
  isSelfResponding: boolean;
}

export default function IncidentCard({
  incident,
  onSelfRespondToggle,
  isSelfResponding,
}: IncidentCardProps) {
  const getIcon = () => {
    switch (incident.type) {
      case 'cardiac':
        return <HeartPulse className="w-5 h-5 text-red-500" />;
      case 'fire':
        return <Flame className="w-5 h-5 text-orange-500" />;
      case 'hazard':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default:
        return <ShieldAlert className="w-5 h-5 text-blue-500" />;
    }
  };

  const getSeverityBadge = () => {
    switch (incident.severity) {
      case 'critical':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-red-950/50 border border-red-800 text-red-400 rounded-full font-mono uppercase">Critical</span>;
      case 'moderate':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-950/50 border border-amber-800 text-amber-400 rounded-full font-mono uppercase">Moderate</span>;
      default:
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-950/50 border border-blue-800 text-blue-400 rounded-full font-mono uppercase">Normal</span>;
    }
  };

  const getStatusText = () => {
    switch (incident.status) {
      case 'dispatching':
        return 'Dispatching Help';
      case 'active':
        return 'Active Relief';
      case 'resolved':
        return 'Resolved';
      default:
        return 'Awaiting Contact';
    }
  };

  return (
    <motion.div
      layout
      id={`incident-card-${incident.id}`}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      className={`relative p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
        isSelfResponding
          ? 'bg-blue-950/20 border-blue-500 shadow-lg shadow-blue-500/5'
          : incident.severity === 'critical'
          ? 'bg-slate-900/50 border-white/10 hover:border-red-900/40 shadow-md shadow-black/10'
          : 'bg-slate-900/40 border-white/5 hover:border-white/10'
      }`}
    >
      {/* Top Details bar */}
      <div>
        <div className="flex items-start justify-between gap-4 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-950/80 border border-white/5">
              {getIcon()}
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white line-clamp-1">
                {incident.title}
              </h4>
              <p className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Navigation className="w-2.5 h-2.5 text-slate-400" /> {incident.locationName} ({incident.distance}m away)
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {getSeverityBadge()}
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-sans mb-4 min-h-[32px]">
          {incident.description}
        </p>
      </div>

      {/* Bottom status and respond trigger */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px]">
        <div className="flex items-center gap-4 text-slate-400">
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-slate-300 font-mono">
              {incident.respondersAssigned + (isSelfResponding ? 1 : 0)}
            </span>
            <span className="text-[9px] text-slate-500">active</span>
          </div>

          <div className="flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${
              incident.status === 'dispatching' ? 'bg-orange-500 animate-pulse' :
              incident.status === 'active' ? 'bg-red-500 animate-ping' : 'bg-green-500'
            }`} />
            <span className="font-mono text-[10px] uppercase text-slate-400 font-semibold">
              {isSelfResponding ? 'Responding' : getStatusText()}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onSelfRespondToggle(incident.id)}
          className={`px-3 py-1.5 rounded-lg font-semibold tracking-wide cursor-pointer transition-all duration-200 ${
            isSelfResponding
              ? 'bg-blue-600 hover:bg-blue-500 text-white'
              : 'bg-slate-950 hover:bg-slate-900 border border-white/5 hover:border-white/10 text-white'
          }`}
        >
          {isSelfResponding ? (
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-white" /> En Route
            </span>
          ) : (
            'I Can Assist'
          )}
        </button>
      </div>
    </motion.div>
  );
}
