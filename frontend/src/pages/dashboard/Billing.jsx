import React from "react";
import {
  CreditCard,
  History,
  Plus,
  ArrowUpRight,
  Download,
  DollarSign,
} from "lucide-react";
import { cn } from "../../utils";

const TRANSACTIONS = [
  {
    id: 1,
    desc: "Account Refill - Stripe",
    amount: "+$50.00",
    date: "Apr 28, 2026",
    status: "Success",
  },
  {
    id: 2,
    desc: "Monthly Subscription - 5 Ext",
    amount: "-$25.00",
    date: "Apr 01, 2026",
    status: "Success",
  },
  {
    id: 3,
    desc: "Outbound Call Charges",
    amount: "-$12.40",
    date: "Mar 25, 2026",
    status: "Success",
  },
];

export default function Billing() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
          Billing & Finance
        </h1>
        <p className="text-sm text-slate-400">
          Manage your credits and view payment history
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">
                Available Balance
              </p>
              <h2 className="text-4xl font-black mb-6 tracking-tighter">
                $142.50
              </h2>
              <div className="flex items-center gap-2 text-xs font-bold bg-white/10 w-fit px-3 py-1.5 rounded-full">
                <CreditCard size={14} />
                <span>Auto-refill: Enabled</span>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          </div>

          <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4">
              Quick Refill
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {["$10", "$20", "$50", "$100"].map((amount) => (
                <button
                  key={amount}
                  className="py-3 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl font-bold text-sm transition-all active:scale-95 border border-transparent hover:border-indigo-100"
                >
                  {amount}
                </button>
              ))}
            </div>
            <button className="w-full mt-4 py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all">
              <Plus size={16} />
              Custom Amount
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <History size={18} className="text-indigo-600" />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                  Recent Activity
                </h3>
              </div>
              <button className="text-[10px] font-bold text-indigo-600 hover:underline uppercase tracking-widest">
                View All
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {TRANSACTIONS.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-6 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        tx.amount.startsWith("+")
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-500",
                      )}
                    >
                      {tx.amount.startsWith("+") ? (
                        <ArrowUpRight size={18} />
                      ) : (
                        <DollarSign size={18} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {tx.desc}
                      </p>
                      <p className="text-[10px] font-medium text-slate-400">
                        {tx.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "text-sm font-black",
                        tx.amount.startsWith("+")
                          ? "text-emerald-600"
                          : "text-slate-800",
                      )}
                    >
                      {tx.amount}
                    </p>
                    <button className="text-slate-300 hover:text-indigo-600">
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
