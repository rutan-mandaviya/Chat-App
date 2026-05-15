import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { fetchTeam, buyExtension } from "../../store/actions/extensionActions";
import { UserPlus, Phone, Shield, Loader2, AlertCircle } from "lucide-react";

export default function TeamView() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.extensions);
  const { user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    dispatch(fetchTeam());
  }, [dispatch]);

  const onPurchase = async (data) => {
    const result = await dispatch(buyExtension(data));
    if (buyExtension.fulfilled.match(result)) {
      reset();
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase">
            Team Extensions
          </h1>
          <p className="text-slate-400 text-sm font-bold">
            Manage your organization's SIP endpoints
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Available Balance
          </p>
          <p className="text-xl font-black text-indigo-600">${user?.balance}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm h-fit">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserPlus size={18} className="text-indigo-600" />
            Add New Extension
          </h3>
          <form onSubmit={handleSubmit(onPurchase)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                Extension Number
              </label>
              <input
                {...register("extNumber", {
                  required: "Required",
                  pattern: /^[0-9]+$/,
                })}
                placeholder="e.g. 8001"
                className="w-full p-3.5 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-50"
              />
            </div>
            <button className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-all">
              Purchase ($5.00)
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <Loader2 className="animate-spin text-slate-200" size={40} />
          ) : (
            items.map((ext) => (
              <div
                key={ext.id}
                className="bg-white p-5 rounded-[2rem] border border-slate-100 flex items-center gap-4 hover:border-indigo-100 transition-colors"
              >
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <Phone size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-tighter">
                    Extension
                  </p>
                  <p className="text-lg font-black text-slate-900">
                    {ext.extNumber}
                  </p>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${ext.status === "online" ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"}`}
                >
                  {ext.status}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
