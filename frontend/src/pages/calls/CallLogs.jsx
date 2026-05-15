import React from "react";
import {
  PhoneIncoming,
  PhoneOutgoing,
  Play,
  Download,
  MoreHorizontal,
  Calendar,
  ArrowUpDown,
} from "lucide-react";
import { cn } from "../../utils";

const MOCK_LOGS = [
  {
    id: 1,
    type: "inbound",
    from: "+1 415 555 0101",
    to: "8001 (Pratik)",
    duration: "04:12",
    status: "Completed",
    date: "2026-04-28 10:30 AM",
  },
  {
    id: 2,
    type: "outbound",
    from: "8002 (Dharmik)",
    to: "+44 20 7946 0958",
    duration: "00:45",
    status: "Failed",
    date: "2026-04-28 09:15 AM",
  },
  {
    id: 3,
    type: "inbound",
    from: "+1 212 555 0199",
    to: "8005 (Gibstan)",
    duration: "00:00",
    status: "Missed",
    date: "2026-04-27 05:40 PM",
  },
  {
    id: 4,
    type: "outbound",
    from: "8001 (Pratik)",
    to: "+1 650 555 0111",
    duration: "12:30",
    status: "Completed",
    date: "2026-04-27 02:10 PM",
  },
];

const StatusBadge = ({ status }) => {
  const styles = {
    Completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
    Failed: "bg-rose-50 text-rose-600 border-rose-100",
    Missed: "bg-amber-50 text-amber-600 border-amber-100",
  };
  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
        styles[status],
      )}
    >
      {status}
    </span>
  );
};

export default function CallLogs() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Call Intelligence
          </h1>
          <p className="text-sm text-slate-400">
            Detailed logs and recordings of all system traffic
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <Calendar size={14} />
            Last 7 Days
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-100 hover:bg-purple-700 transition-all">
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                Type
              </th>
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                Direction
              </th>
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                Duration
              </th>
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                Status
              </th>
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                Date & Time
              </th>
              <th className="p-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {MOCK_LOGS.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-slate-50/50 transition-colors group"
              >
                <td className="p-5">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      log.type === "inbound"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-purple-50 text-purple-600",
                    )}
                  >
                    {log.type === "inbound" ? (
                      <PhoneIncoming size={18} />
                    ) : (
                      <PhoneOutgoing size={18} />
                    )}
                  </div>
                </td>
                <td className="p-5">
                  <p className="text-sm font-bold text-slate-800">{log.from}</p>
                  <p className="text-[10px] text-slate-400 font-medium tracking-tight">
                    To: {log.to}
                  </p>
                </td>
                <td className="p-5">
                  <p className="text-sm font-bold text-slate-700 font-mono">
                    {log.duration}
                  </p>
                </td>
                <td className="p-5">
                  <StatusBadge status={log.status} />
                </td>
                <td className="p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    {log.date}
                  </p>
                </td>
                <td className="p-5 text-right">
                  <div className="flex justify-end gap-2">
                    {log.status === "Completed" && (
                      <button className="p-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-all shadow-sm shadow-purple-100">
                        <Play size={14} fill="currentColor" />
                      </button>
                    )}
                    <button className="p-2 text-slate-300 hover:text-slate-600 rounded-lg transition-all">
                      <MoreHorizontal size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
