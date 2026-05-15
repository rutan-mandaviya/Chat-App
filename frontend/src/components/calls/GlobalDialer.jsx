import React, { useState } from "react";
import { Phone, X, Delete, Grid3X3 } from "lucide-react";
import { cn } from "../../utils";

export default function GlobalDialer({ isOpen, onClose, onStartCall }) {
  const [number, setNumber] = useState("");
  const handleCallInitiated = () => {
    if (number.length > 0) {
      onStartCall({ name: number, ext: "Outgoing..." });
      setNumber("");
    }
  };

  if (!isOpen) return null;

  const handleKeypad = (val) => setNumber((prev) => prev + val);

  return (
    <div className="fixed bottom-8 right-8 w-72 bg-white rounded-[2rem] shadow-2xl border border-slate-100 z-[100] overflow-hidden animate-in fade-in zoom-in duration-300">
      <div className="bg-purple-600 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Grid3X3 size={16} />
          <span className="text-xs font-bold uppercase tracking-widest">
            Dialer
          </span>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-white/20 rounded-full p-1 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-6 text-center">
        <input
          type="text"
          value={number}
          readOnly
          className="text-3xl font-black text-slate-800 w-full text-center focus:outline-none mb-2"
          placeholder="0000"
        />
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Ready to Call
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 px-8 pb-8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((key) => (
          <button
            key={key}
            onClick={() => handleKeypad(key)}
            className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-600 font-bold text-xl flex items-center justify-center hover:bg-purple-50 hover:text-purple-600 transition-all active:scale-90"
          >
            {key}
          </button>
        ))}
      </div>

      <div className="px-8 pb-8 flex gap-3">
        <button
          onClick={handleCallInitiated}
          className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100 transition-all active:scale-95"
        >
          <Phone size={24} fill="currentColor" />
        </button>
        <button
          onClick={() => setNumber(number.slice(0, -1))}
          className="w-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 transition-all"
        >
          <Delete size={20} />
        </button>
      </div>
    </div>
  );
}
