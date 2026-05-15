import React from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../store/actions/authActions";
import {
  Activity,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-[440px] space-y-8">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Activity className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
            Sonimo
          </h1>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <header className="mb-8">
            <h2 className="text-xl font-bold text-slate-800">Sign In</h2>
            <p className="text-sm text-slate-400 font-medium">
              Enter credentials to continue
            </p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-4 bg-rose-50 rounded-2xl text-rose-600 text-xs font-bold border border-rose-100 animate-in fade-in zoom-in duration-300">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">
                Email
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                  size={18}
                />
                <input
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-xl text-sm font-semibold focus:ring-2 transition-all ${
                    errors.email
                      ? "focus:ring-rose-100"
                      : "focus:ring-indigo-50"
                  }`}
                  placeholder="admin@sonimo.app"
                />
              </div>
              {errors.email && (
                <p className="text-[10px] text-rose-500 font-bold ml-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                  size={18}
                />
                <input
                  type="password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Minimum 6 characters" },
                  })}
                  className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-xl text-sm font-semibold focus:ring-2 transition-all ${
                    errors.password
                      ? "focus:ring-rose-100"
                      : "focus:ring-indigo-50"
                  }`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="text-[10px] text-rose-500 font-bold ml-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full mt-4 py-4 bg-slate-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  Access Dashboard <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <footer className="mt-8 text-center">
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-tighter">
              New to Sonimo?{" "}
              <Link to="/register" className="text-indigo-600 hover:underline">
                Create Account
              </Link>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
