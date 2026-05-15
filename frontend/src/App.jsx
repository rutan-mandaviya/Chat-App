import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";

import { getProfile } from "./store/actions/authActions";

import { useSocketManager } from "./hooks/useSocketManager";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const dispatch = useDispatch();
  const { token, user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getProfile());

  }, [dispatch,token]);

  useSocketManager(token, user);



  return <div className="">{loading ?<div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#F7F8FA] p-4">
      <div className="relative flex items-center justify-center shrink-0">
        <div className="absolute w-20 h-20 border-4 border-indigo-100 rounded-full"></div>
        <div className="absolute w-20 h-20 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <Loader2 className="text-indigo-600 animate-pulse" size={32} />
      </div>

      <h2 className="mt-6 text-sm font-black text-slate-900 uppercase tracking-[0.3em]">
        Sonimo
      </h2>
    </div> : <AppRoutes />}</div>
}

export default App;