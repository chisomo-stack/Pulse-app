/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HeartPulse, ShieldAlert, LifeBuoy, BookOpen, ChevronRight, Play, Square, Volume2, VolumeX, Timer, ChevronDown } from 'lucide-react';
import { FirstAidGuide } from '../types';
import { FIRST_AID_GUIDES } from '../data';

interface FirstAidManualProps {
  className?: string;
}

export default function FirstAidManual({ className = '' }: FirstAidManualProps) {
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  
  // Metronome states for CPR
  const [isPlayingMetronome, setIsPlayingMetronome] = useState<boolean>(false);
  const [cprCycleSeconds, setCprCycleSeconds] = useState<number>(0);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(false);
  const [compressPhase, setCompressPhase] = useState<'PRESS' | 'RELEASE'>('PRESS');

  const audioContextRef = useRef<AudioContext | null>(null);
  const metronomeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const stopwatchIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const activeGuide = FIRST_AID_GUIDES.find((g) => g.id === activeGuideId);

  // Play sine-wave click using Web Audio API
  const playClickSound = () => {
    if (!isSoundEnabled) return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Low woodblock-like click or standard pitch
      osc.frequency.setValueAtTime(880, ctx.currentTime); 

      // Ultra-short envelope
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {
      console.warn('Web Audio metronome failed:', e);
    }
  };

  // Handle metronome loops (110 BPM = 545.45 ms per beat)
  useEffect(() => {
    if (isPlayingMetronome) {
      const intervalMs = (60 / 110) * 1000; // ~545ms
      
      // Start stopwatch
      stopwatchIntervalRef.current = setInterval(() => {
        setCprCycleSeconds((prev) => prev + 1);
      }, 1000);

      // Metronome beat loop
      let phase: 'PRESS' | 'RELEASE' = 'PRESS';
      metronomeIntervalRef.current = setInterval(() => {
        phase = phase === 'PRESS' ? 'RELEASE' : 'PRESS';
        setCompressPhase(phase);
        playClickSound();
      }, intervalMs);

    } else {
      // Clear interval
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
      if (stopwatchIntervalRef.current) clearInterval(stopwatchIntervalRef.current);
      setCprCycleSeconds(0);
    }

    return () => {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
      if (stopwatchIntervalRef.current) clearInterval(stopwatchIntervalRef.current);
    };
  }, [isPlayingMetronome, isSoundEnabled]);

  // Clean Audio on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const getGuideIcon = (iconName: string, active: boolean) => {
    const sizeClasses = "w-5 h-5 transition-transform duration-200";
    const colorClass = active ? 'text-red-500' : 'text-slate-400';

    switch (iconName) {
      case 'HeartHandshake':
        return <HeartPulse className={`${sizeClasses} ${colorClass}`} />;
      case 'ShieldAlert':
        return <ShieldAlert className={`${sizeClasses} ${colorClass}`} />;
      case 'LifeBuoy':
        return <LifeBuoy className={`${sizeClasses} ${colorClass}`} />;
      default:
        return <BookOpen className={`${sizeClasses} ${colorClass}`} />;
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mm = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const ss = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  return (
    <div id="first-aid-pocket-guide" className={`p-5 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 hover:border-white/15 transition-all duration-300 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-red-950/40 border border-red-900/30">
          <BookOpen className="w-4 h-4 text-red-500" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-white tracking-wide uppercase">
            Active First Aid Pocket Manual
          </h3>
          <p className="text-[10px] text-slate-400 font-sans mt-0.5">
            Paramedic-approved step-by-step instructions for emergency relief
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {FIRST_AID_GUIDES.map((guide) => {
          const isActive = guide.id === activeGuideId;
          return (
            <button
              key={guide.id}
              onClick={() => {
                setActiveGuideId(isActive ? null : guide.id);
                setIsPlayingMetronome(false); // turn off metronome on switch
              }}
              className={`p-3 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-all duration-300 ${
                isActive
                  ? 'bg-slate-950 border-red-600/60 shadow-md shadow-red-950/20'
                  : 'bg-slate-950/40 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                {getGuideIcon(guide.iconName, isActive)}
                <div>
                  <h4 className="font-sans font-bold text-xs text-white leading-tight">{guide.title}</h4>
                  <p className="text-[9px] text-slate-500 line-clamp-1 mt-0.5">{guide.shortDesc}</p>
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-300 transform ${
                isActive ? 'rotate-180 text-red-400' : ''
              }`} />
            </button>
          );
        })}
      </div>

      {/* Guide details panel */}
      <AnimatePresence mode="wait">
        {activeGuide && (
          <motion.div
            key={activeGuide.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-white/5 pt-4"
          >
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              {/* Left steps side */}
              <div className="lg:col-span-3 space-y-3.5">
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Immediate Action Routine:</h5>
                <ol className="space-y-3">
                  {activeGuide.steps.map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-xs text-slate-300 leading-relaxed font-sans">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-950 border border-white/10 text-red-400 font-mono font-bold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Right tips & tools side */}
              <div className="lg:col-span-2 space-y-4">
                {/* Advanced toolkit item: Metronome for CPR */}
                {activeGuide.id === 'guide-cpr' ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-red-950 flex flex-col items-center text-center shadow-inner relative overflow-hidden">
                    <div className="absolute top-1.5 right-2 bg-red-950/30 border border-red-900/40 px-1.5 py-0.2 rounded text-[8px] font-mono font-bold text-red-400 text-center uppercase tracking-widest">CPR PACING TOOL</div>
                    
                    <h6 className="text-[11px] font-bold text-slate-300 font-mono flex items-center gap-1 mt-1 mb-2">
                       Dynamic Compression Timer
                    </h6>

                    <div className="relative w-20 h-20 flex items-center justify-center my-1.5">
                      {/* Metronome visually pulsing circle */}
                      <AnimatePresence>
                        {isPlayingMetronome && (
                          <motion.div
                            key={compressPhase}
                            initial={{ scale: 0.6, opacity: 0.8 }}
                            animate={{ scale: compressPhase === 'PRESS' ? 1.4 : 0.8, opacity: 0 }}
                            transition={{ duration: (60 / 110), ease: 'easeOut' }}
                            className="absolute inset-0 bg-red-500 rounded-full"
                          />
                        )}
                      </AnimatePresence>

                      <div className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-150 ${
                        isPlayingMetronome
                          ? compressPhase === 'PRESS'
                            ? 'bg-red-600/25 border-red-500 text-white scale-105 shadow-md shadow-red-500/20'
                            : 'bg-slate-950 border-slate-700 text-slate-400'
                          : 'bg-slate-900 border-white/10 text-slate-500'
                      }`}>
                        <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-center block">
                          {isPlayingMetronome ? compressPhase : 'OFF'}
                        </span>
                        {isPlayingMetronome && (
                          <span className="text-[8px] font-mono text-center text-slate-300 tracking-tighter uppercase font-bold">Chest Press</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-4 items-center justify-center mb-3 text-xs w-full">
                      <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1 rounded-lg border border-white/5 font-mono text-xs">
                        <Timer className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-white font-bold">{formatTime(cprCycleSeconds)}</span>
                      </div>

                      <div className="text-[10px] font-mono text-slate-400 font-semibold bg-slate-900 px-1.5 py-1 rounded border border-white/5">
                        110 BPM
                      </div>
                    </div>

                    <div className="flex gap-2 w-full justify-center">
                      <button
                        onClick={() => setIsPlayingMetronome((prev) => !prev)}
                        className={`flex-1 max-w-[120px] py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 ${
                          isPlayingMetronome
                            ? 'bg-red-600 hover:bg-red-500 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {isPlayingMetronome ? (
                          <>
                            <Square className="w-3 h-3 fill-current" /> Stop Pace
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" /> Start Pace
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setIsSoundEnabled((prev) => !prev)}
                        className="p-2 bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-slate-300 rounded-lg transition-colors cursor-pointer"
                        title={isSoundEnabled ? 'Sound Enabled' : 'Mute Click Sound'}
                      >
                        {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5 text-red-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Practical rescue-oriented tips list */}
                <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5">
                  <h6 className="text-[10px] font-bold text-red-400 tracking-wider uppercase font-mono mb-2">PRO ESCORT TIPS:</h6>
                  <ul className="space-y-2">
                    {activeGuide.tips.map((tip, idx) => (
                      <li key={idx} className="text-[11px] text-slate-400 leading-normal font-sans italic flex items-start gap-1.5">
                        <span className="text-red-500">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
