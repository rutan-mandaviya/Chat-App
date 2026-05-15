import React, { useState, useEffect } from "react";
import { Mic, MicOff, PhoneOff, Pause, Play, User } from "lucide-react";
import { cn } from "../../utils";

export default function ActiveCallBar({ callData, onEndCall }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl z-[110] animate-in slide-in-from-bottom-8 duration-500">
      <div className="bg-slate-900 text-white rounded-3xl p-4 shadow-2xl flex items-center justify-between border border-slate-700/50 backdrop-blur-xl bg-opacity-95">
        <div className="flex items-center gap-4 pl-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <User size={20} fill="currentColor" />
          </div>
          <div>
            <p className="text-sm font-bold truncate w-32">
              {callData.name || "Unknown User"}
            </p>
            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest leading-none">
              {isOnHold ? "On Hold" : `Connected • ${formatTime(seconds)}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              "w-11 h-11 rounded-2xl flex items-center justify-center transition-all",
              isMuted
                ? "bg-rose-500 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700",
            )}
          >
            {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <button
            onClick={() => setIsOnHold(!isOnHold)}
            className={cn(
              "w-11 h-11 rounded-2xl flex items-center justify-center transition-all",
              isOnHold
                ? "bg-amber-500 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700",
            )}
          >
            {isOnHold ? (
              <Play size={18} fill="currentColor" />
            ) : (
              <Pause size={18} fill="currentColor" />
            )}
          </button>

          <button
            onClick={onEndCall}
            className="w-14 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 transition-all ml-2 shadow-lg shadow-rose-900/20"
          >
            <PhoneOff size={20} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}
