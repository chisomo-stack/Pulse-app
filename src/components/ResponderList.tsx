/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, MessageSquare, Star, Wifi, WifiOff, PhoneCall } from 'lucide-react';
import { FirstResponder } from '../types';

interface ResponderListProps {
  responders: FirstResponder[];
}

export default function ResponderList({ responders }: ResponderListProps) {
  const [pingState, setPingState] = useState<{ [id: string]: 'idle' | 'pinging' | 'replied' }>({});
  const [replies, setReplies] = useState<{ [id: string]: string }>({});

  const MOCK_REPLIES = [
    'Copy that, moving out! Equipped with full AED kit and trauma bag.',
    'Understood! I am in the area, heading over immediately.',
    'Acknowledged. On-site in roughly 3 minutes. Keep chest compressions steady!',
    'Received. ETA 2 minutes. Clear airway if possible.',
  ];

  const handlePing = (id: string) => {
    if (pingState[id] === 'pinging') return;

    // Set pinging state
    setPingState((prev) => ({ ...prev, [id]: 'pinging' }));

    // Simulate network delay and reply
    setTimeout(() => {
      const randomReply = MOCK_REPLIES[Math.floor(Math.random() * MOCK_REPLIES.length)];
      setPingState((prev) => ({ ...prev, [id]: 'replied' }));
      setReplies((prev) => ({ ...prev, [id]: randomReply }));

      // Return to idle after 6 seconds
      setTimeout(() => {
        setPingState((prev) => ({ ...prev, [id]: 'idle' }));
      }, 7000);
    }, 1200);
  };

  return (
    <div id="responder-list-container" className="p-5 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/10 hover:border-white/15 transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display text-sm font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Nearby Certified Responders
          </h3>
          <p className="text-[10px] text-slate-400 font-sans mt-0.5">
            Trained good samaritans and medical staff online in your area
          </p>
        </div>
        <div className="flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded-full border border-white/5">
          <Wifi className="w-3 h-3 text-emerald-500 animate-pulse" />
          <span className="text-[8px] font-bold text-emerald-400 font-mono uppercase">ONLINE</span>
        </div>
      </div>

      <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
        {responders.map((resp) => {
          const isPinging = pingState[resp.id] === 'pinging';
          const isReplied = pingState[resp.id] === 'replied';

          return (
            <div
              key={resp.id}
              id={`responder-row-${resp.id}`}
              className="p-3.5 bg-slate-950/40 border border-white/5 hover:border-white/10 rounded-xl transition-all duration-300 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-4">
                {/* Avatar and description */}
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center font-display font-black text-sm text-red-400">
                      {resp.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
                      resp.status !== 'offline' ? 'bg-emerald-500' : 'bg-slate-600'
                    }`} />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-sans font-bold text-xs text-white">{resp.name}</h4>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 bg-red-950/30 text-red-400 border border-red-900/20 rounded">
                        {resp.certification}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-semibold text-slate-400 font-mono">{resp.distance} away</span>
                      <span className="text-[8px] text-slate-600 border-l border-white/10 pl-2 flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> {resp.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Response Button */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handlePing(resp.id)}
                    disabled={resp.status === 'offline' || isPinging}
                    className={`p-2 rounded-lg text-slate-300 transition-all select-none cursor-pointer duration-200 ${
                      resp.status === 'offline'
                        ? 'opacity-30 cursor-not-allowed bg-slate-950'
                        : isPinging
                        ? 'bg-amber-500/20 text-amber-400 animate-pulse border border-amber-500/30'
                        : isReplied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-slate-100'
                    }`}
                    title="Ping emergency responder"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>

                  <a
                    href={`tel:${resp.contactNumber}`}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white transition-all duration-200"
                    title="Click to simulate call"
                  >
                    <PhoneCall className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Collapsible live reply message bubble */}
              <AnimatePresence>
                {isPinging && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-[10px] text-amber-400 font-mono flex items-center gap-1.5 py-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    Pinging responder radio frequency...
                  </motion.div>
                )}

                {isReplied && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-2.5 bg-emerald-950/20 border border-emerald-900/50 rounded-lg text-[11px] text-emerald-300 font-sans italic relative leading-normal"
                  >
                    <div className="absolute top-[-4px] left-4 w-2 h-2 bg-slate-950 border-t border-l border-emerald-900/50 transform rotate-45" />
                    "{replies[resp.id]}"
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
