/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Radio, HeartPulse, AlertTriangle, RefreshCw } from 'lucide-react';

interface SOSButtonProps {
  onSOSTriggered: (coords: { x: number; y: number }) => void;
  onSOSCancelled: () => void;
  isSOSActive: boolean;
}

export default function SOSButton({
  onSOSTriggered,
  onSOSCancelled,
  isSOSActive,
}: SOSButtonProps) {
  const [clickState, setClickState] = useState<'idle' | 'countdown' | 'broadcasting'>('idle');
  const [countdown, setCountdown] = useState<number>(3);
  const [buttonPos, setButtonPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Safe helper to trigger device haptic validation checks
  const triggerVibrate = (pattern: number | number[]) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        console.warn('Haptic feedback is not supported or was blocked:', e);
      }
    }
  };

  // Update button position on screen to coordinate shockwaves on canvas
  const updateButtonPosition = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    setButtonPos({ x, y });
  };

  useEffect(() => {
    if (isSOSActive) {
      setClickState('broadcasting');
    } else {
      setClickState('idle');
    }
  }, [isSOSActive]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (clickState === 'countdown') {
      // Gentle brief tick on every countdown count decrease
      triggerVibrate(50);
      if (countdown > 0) {
        timer = setTimeout(() => {
          setCountdown((prev) => prev - 1);
        }, 1000);
      } else {
        setClickState('broadcasting');
        // Heavy high-intensity visual-physical reinforcement pulse
        triggerVibrate([400, 200, 400]);
        onSOSTriggered(buttonPos);
      }
    }
    return () => clearTimeout(timer);
  }, [clickState, countdown, onSOSTriggered, buttonPos]);

  // Continuous background heartbeat pulse vibration during active distress state
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (clickState === 'broadcasting') {
      // Periodically alert the user that beacon remains hot
      interval = setInterval(() => {
        triggerVibrate([100, 100, 100]);
      }, 2500);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [clickState]);

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    updateButtonPosition(e);
    if (clickState === 'idle') {
      setCountdown(3);
      setClickState('countdown');
      triggerVibrate(80); // Confirm start click
    } else if (clickState === 'countdown') {
      // Cancel
      setClickState('idle');
      onSOSCancelled();
      triggerVibrate([30, 30, 30]); // Confirm cancellation click
    } else if (clickState === 'broadcasting') {
      // Disarm
      setClickState('idle');
      onSOSCancelled();
      triggerVibrate([30, 30, 30]); // Confirm disarmed state click
    }
  };

  return (
    <div id="sos-trigger-container" className="flex flex-col items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 hover:border-white/15 transition-all duration-300 shadow-xl shadow-red-950/10">
      <div className="text-center mb-6">
        <h3 className="font-display text-lg font-bold text-white tracking-wide">
          {clickState === 'idle' && 'Emergency Distress SOS'}
          {clickState === 'countdown' && 'PREPARING EMERGENCY SIGNAL'}
          {clickState === 'broadcasting' && 'EMERGENCY BROADCAST ACTIVE'}
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed font-sans">
          {clickState === 'idle' && 'Single click triggers a local 3s countdown and broadcasts emergency beacon to trained certified responders in your 500m area.'}
          {clickState === 'countdown' && 'Broadcasting beacon immediately. Click again to cancel if accidental.'}
          {clickState === 'broadcasting' && 'Distress signal active. Medical responder GPS coordinate locks are loading.'}
        </p>
      </div>

      <div className="relative flex items-center justify-center w-52 h-52">
        {/* Breathing halo glows */}
        <AnimatePresence>
          {clickState === 'broadcasting' && (
            <>
              <motion.div
                initial={{ scale: 0.9, opacity: 0.8 }}
                animate={{ scale: 1.6, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1.8, ease: 'easeOut' }}
                className="absolute inset-0 bg-red-600 rounded-full z-0 pointer-events-none"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0.5 }}
                animate={{ scale: 2.1, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2.2, delay: 0.5, ease: 'easeOut' }}
                className="absolute inset-0 bg-red-500 rounded-full z-0 pointer-events-none"
              />
            </>
          )}

          {clickState === 'countdown' && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0.6 }}
              animate={{ scale: 1.3, opacity: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.0, ease: 'easeInOut' }}
              className="absolute inset-0 bg-amber-500 rounded-full z-0 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Dynamic Inner Button */}
        <motion.button
          id="sos-pinger-button"
          onClick={handlePress}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={`absolute select-none z-10 w-44 h-44 rounded-full flex flex-col items-center justify-center border-4 text-center cursor-pointer transition-all duration-300 shadow-2xl ${
            clickState === 'idle'
              ? 'bg-red-600 border-red-500 hover:bg-red-500 text-white shadow-red-600/30'
              : clickState === 'countdown'
              ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-amber-500/20'
              : 'bg-slate-950 border-red-500 text-red-500 shadow-red-500/10'
          }`}
        >
          {clickState === 'idle' && (
            <>
              <HeartPulse className="w-16 h-16 animate-bounce text-white" />
              <span className="font-display font-extrabold text-2xl tracking-widest uppercase mt-2">SOS</span>
              <span className="text-[10px] font-semibold text-red-100 tracking-wider">TAP TO BEACON</span>
            </>
          )}

          {clickState === 'countdown' && (
            <>
              <AlertTriangle className="w-12 h-12 text-slate-950 animate-pulse mb-1" />
              <motion.span
                id="countdown-digit"
                key={countdown}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-display font-extrabold text-5xl text-slate-950"
              >
                {countdown}
              </motion.span>
              <span className="text-[9px] font-bold text-slate-800 tracking-widest uppercase mt-1">CANCEL AT ONCE</span>
            </>
          )}

          {clickState === 'broadcasting' && (
            <>
              <Radio className="w-14 h-14 text-red-500 animate-pulse mb-1" />
              <span className="font-display font-black text-lg text-red-400 tracking-wider uppercase">BROADCASTING</span>
              <span className="text-[10px] font-bold text-red-300 mt-1 flex items-center gap-1.5 uppercase tracking-widest bg-red-950/40 px-3 py-1 rounded-full border border-red-900/50">
                <SpinnerSmall /> SIGNAL ACTIVED
              </span>
            </>
          )}
        </motion.button>
      </div>

      {clickState === 'broadcasting' && (
        <motion.button
          id="sos-disarm-button"
          onClick={(e) => {
            updateButtonPosition(e);
            setClickState('idle');
            onSOSCancelled();
            triggerVibrate([30, 30, 30]); // Confirm disarmed clicked
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex items-center gap-2 select-none px-4 py-2 bg-slate-950 text-slate-300 hover:text-white rounded-full border border-white/10 hover:border-white/15 text-xs font-semibold tracking-wide transition-all duration-200"
        >
          <RefreshCw className="w-3.5 h-3.5 text-red-500" /> DISARM BROADCAST SIGNAL
        </motion.button>
      )}
    </div>
  );
}

function SpinnerSmall() {
  return (
    <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-red-500 border-t-transparent animate-spin" />
  );
}
