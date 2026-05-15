import React, { useState } from "react";
import { User, Lock, Server, Bell, Save, Eye, EyeOff } from "lucide-react";
import { cn } from "../../utils";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [showSipSecret, setShowSipSecret] = useState(false);

  const tabs = [
    { id: "profile", label: "General", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "sip", label: "SIP Credentials", icon: Server },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
          System Settings
        </h1>
        <p className="text-sm text-slate-400">
          Manage your Sonimo account and technical configurations
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                  : "text-slate-500 hover:bg-white hover:text-slate-800",
              )}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
          {activeTab === "profile" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    defaultValue="Admin User"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue="admin@sonimo.app"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                  Timezone
                </label>
                <select className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-semibold outline-none">
                  <option>UTC +05:30 (Mumbai, Kolkata)</option>
                  <option>UTC +00:00 (GMT)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "sip" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700 text-xs font-medium leading-relaxed">
                <strong>Warning:</strong> Keep these credentials private. Anyone
                with your SIP Secret can make calls on your account.
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    SIP Server
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="pbx.sonimo.app"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-mono text-indigo-600 font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    SIP Port
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="5060"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    SIP Secret
                  </label>
                  <div className="relative">
                    <input
                      type={showSipSecret ? "text" : "password"}
                      readOnly
                      value="snm_882931_kXp99"
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-mono pr-12"
                    />
                    <button
                      onClick={() => setShowSipSecret(!showSipSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showSipSecret ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-slate-50 flex justify-end">
            <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
              <Save size={18} />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
