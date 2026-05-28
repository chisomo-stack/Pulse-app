/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusCircle, Radio, Users, ShieldAlert, Sparkles, Navigation, Layers, Info } from 'lucide-react';
import PulseCanvas from './components/PulseCanvas';
import SOSButton from './components/SOSButton';
import IncidentCard from './components/IncidentCard';
import ResponderList from './components/ResponderList';
import FirstAidManual from './components/FirstAidManual';
import ReportIncidentModal from './components/ReportIncidentModal';
import { Incident, FirstResponder } from './types';
import { INITIAL_INCIDENTS, INITIAL_RESPONDERS } from './data';

export default function App() {
  const [isSplashActive, setIsSplashActive] = useState<boolean>(true);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [responders, setResponders] = useState<FirstResponder[]>(INITIAL_RESPONDERS);
  const [selfRespondingIds, setSelfRespondingIds] = useState<Set<string>>(new Set());
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [sosLocation, setSosLocation] = useState<{ x: number; y: number } | null>(null);
  const [isSOSActive, setIsSOSActive] = useState<boolean>(false);
  const [mockDispatchedResponders, setMockDispatchedResponders] = useState<number>(0);

  // Auto trigger canvas shockwave on click/trigger
  useEffect(() => {
    if (sosLocation) {
      // Clear after cycle to allow re-fire
      const timer = setTimeout(() => {
        setSosLocation(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [sosLocation]);

  // Simulate active dispatch updates if the user's SOS is broadcasting
  useEffect(() => {
    let dispatchTimer: NodeJS.Timeout;
    if (isSOSActive) {
      // Step Up responding assistance
      dispatchTimer = setInterval(() => {
        setMockDispatchedResponders((prev) => {
          if (prev < 3) return prev + 1;
          return prev;
        });
      }, 5000);
    } else {
      setMockDispatchedResponders(0);
    }

    return () => clearInterval(dispatchTimer);
  }, [isSOSActive]);

  const handleSplashFinished = () => {
    setIsSplashActive(false);
  };

  const handleSOSTriggered = (coords: { x: number; y: number }) => {
    setSosLocation(coords);
    setIsSOSActive(true);
    setMockDispatchedResponders(1);
  };

  const handleSOSCancelled = () => {
    setIsSOSActive(false);
    setMockDispatchedResponders(0);
  };

  // Toggling user's responder role on high priority incidents
  const handleSelfRespondToggle = (id: string) => {
    setSelfRespondingIds((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });
  };

  // Action for submitting a newly reported incident from local scene
  const handleReportIncident = (details: Omit<Incident, 'id' | 'timeElapsed' | 'respondersAssigned' | 'status'>) => {
    const newIncident: Incident = {
      ...details,
      id: `inc-${Date.now()}`,
      timeElapsed: 'Just reported',
      status: 'reported',
      respondersAssigned: 0,
    };

    setIncidents((current) => [newIncident, ...current]);
    setIsReportModalOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#07070F] text-slate-100 overflow-x-hidden font-sans select-none selection:bg-red-500/30 selection:text-white">
      {/* Dynamic interactive background canvas */}
      <PulseCanvas
        onSplashComplete={handleSplashFinished}
        sosPulseLocation={sosLocation}
        isSplashActive={isSplashActive}
      />

      <AnimatePresence>
        {!isSplashActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 min-h-screen flex flex-col pointer-events-none"
          >
            {/* Header: Controls are pointer-events-auto */}
            <header className="px-6 py-4 border-b border-white/5 bg-slate-950/20 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between pointer-events-auto">
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping absolute" />
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 relative" />
                </div>
                <div>
                  <h1 className="font-display font-extrabold text-xl tracking-widest text-white flex items-center gap-1">
                    PULSE
                  </h1>
                  <p className="text-[10px] text-slate-400 font-sans tracking-wide">
                    COMMUNITY CO-ACTION RESPONDER HUBNET
                  </p>
                </div>
              </div>

              {/* Tagline showing only on wider displays */}
              <div className="hidden md:flex items-center gap-2 bg-slate-950/40 px-3 py-1 rounded-full border border-white/5">
                <span className="text-xs text-slate-400 font-medium font-sans">
                  "Local help. Real fast. <span className="text-red-500 font-semibold">Saving lives together</span>."
                </span>
              </div>

              {/* Primary Actions */}
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-500 border border-red-500 text-white hover:text-white rounded-xl text-xs font-bold font-sans tracking-wide transition-all duration-300 shadow-lg shadow-red-600/15 flex items-center gap-1.5 cursor-pointer hover:scale-[1.03]"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Report Incident
              </button>
            </header>

            {/* Main Application Cockpit grids */}
            <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6 pointer-events-auto">
              {/* Mobile alerts ticker */}
              <AnimatePresence>
                {isSOSActive && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-red-950/30 border border-red-800 rounded-3xl text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-red-950/20"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <Radio className="w-5 h-5 text-red-500 animate-pulse mt-0.5 sm:mt-0" />
                      <div>
                        <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">
                          Distress Beacon Active In Area
                        </h4>
                        <p className="text-[11px] text-red-300 mt-0.5 font-sans">
                          {mockDispatchedResponders < 3
                            ? `Broadcast received by local cells. Locking GPS responders. Current lock: ${mockDispatchedResponders} active.`
                            : 'All nearby certified units notified. GPS target vectors locked. Please stand by.'}
                        </p>
                      </div>
                    </div>
                    {/* Live response ticker display */}
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-mono text-red-300 bg-red-950/50 px-2.5 py-1 rounded-lg border border-red-900">
                        GPS LOCKED ({mockDispatchedResponders} ACTIVE)
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Primary Layout grids */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: SOS Trigger and Quick status */}
                <div className="space-y-6">
                  {/* SOS Command Dial */}
                  <SOSButton
                    onSOSTriggered={handleSOSTriggered}
                    onSOSCancelled={handleSOSCancelled}
                    isSOSActive={isSOSActive}
                  />

                  {/* Operational Telemetry Card */}
                  <div className="p-5 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 space-y-4">
                    <h4 className="font-display text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-500" /> System Telemetry
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col">
                        <span className="text-slate-500 text-[10px] font-semibold font-mono uppercase">Local Net</span>
                        <span className="font-display font-bold text-slate-200 mt-0.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active (2.4km)
                        </span>
                      </div>
                      <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col">
                        <span className="text-slate-500 text-[10px] font-semibold font-mono uppercase">Ready Staff</span>
                        <span className="font-display font-bold text-emerald-400 mt-0.5">3 Available</span>
                      </div>
                      <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col">
                        <span className="text-slate-500 text-[10px] font-semibold font-mono uppercase">Active Alarms</span>
                        <span className="font-display font-bold text-red-400 mt-0.5">{incidents.filter(i => i.status !== 'resolved').length} Emergencies</span>
                      </div>
                      <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col">
                        <span className="text-slate-500 text-[10px] font-semibold font-mono uppercase">Avg Speed</span>
                        <span className="font-display font-bold text-slate-200 mt-0.5">2.2 Minutes</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/30 rounded-xl border border-white/5 flex gap-2">
                      <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                      <p className="text-[10px] text-slate-400 leading-normal font-sans italic">
                        Click on blank space on the particle universe background at any time to initiate custom physical wave shock pulses.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Middle Desk: Live Active Incidents feed */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="p-5 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 hover:border-white/15 transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-red-500" /> Live Local Incidents Feed
                        </h3>
                        <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                          Real-time emergencies submitted in your immediate responsive zone
                        </p>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-slate-950 px-2.5 py-1 rounded-full text-slate-400 border border-white/5">
                        {incidents.length} Reported Incidents
                      </span>
                    </div>

                    {incidents.length === 0 ? (
                      <div className="p-8 text-center bg-slate-950/30 rounded-2xl border border-dashed border-white/10 flex flex-col items-center">
                        <ShieldAlert className="w-8 h-8 text-slate-600 mb-2" />
                        <h4 className="text-xs font-bold text-white">No Active Incidents</h4>
                        <p className="text-[10px] text-slate-500 mt-1 max-w-xs font-sans">
                          A clean pulse feed means there are currently no reported community incidents. Feel free to report if a situation develops.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {incidents.map((incident) => (
                          <IncidentCard
                            key={incident.id}
                            incident={incident}
                            onSelfRespondToggle={handleSelfRespondToggle}
                            isSelfResponding={selfRespondingIds.has(incident.id)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Responders layout display inside middle area */}
                  <ResponderList responders={responders} />
                </div>
              </div>

              {/* Bottom CPR and Interactive Guide Tools */}
              <FirstAidManual />
            </main>

            {/* Footer overlay */}
            <footer className="mt-auto px-6 py-4 border-t border-white/5 bg-slate-950/20 text-center text-[10px] text-slate-500 font-sans tracking-wider">
              Pulse Incident Dispatch and Coordination Applet. All systems operational. Connected to secure telemetry cells.
            </footer>

            {/* Report modal form popup */}
            <AnimatePresence>
              {isReportModalOpen && (
                <ReportIncidentModal
                  onClose={() => setIsReportModalOpen(false)}
                  onSubmit={handleReportIncident}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
