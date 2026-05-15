import { Search, Bell, Grid3X3, Menu } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import ProfileModal from "./ProfileModal";

export default function Header({ onDialerClick, setIsOpen }) {

     const { user ,viewedProfile} = useSelector((state) => state.auth);
     console.log("user ande viewprofile",user,viewedProfile)
     const [showProfile, setShowProfile] = useState(false);
     
  return (
    <header className="h-16 bg-white flex justify-between items-center px-4 md:px-8 border-b-[2px] border-slate-200 shrink-0">
      <div className="flex items-center gap-3 flex-1">
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg md:hidden transition-colors"
        >
          <Menu size={22} />
        </button>

        <div className="relative w-full max-w-xs md:max-w-md hidden sm:block">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search Sonimo..."
            className="w-full pl-11 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3F337B]/20 shadow-sm transition-all text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onDialerClick}
          className="flex items-center gap-2 px-4 py-2 bg-[#3F337B] text-white rounded-xl hover:bg-[#2d245a] transition-all font-bold text-[10px] uppercase tracking-widest shadow-md shadow-purple-100"
        >
          <Grid3X3 size={16} />
          <span className="hidden xs:block">Dialpad</span>
        </button>

        <button className="p-2.5 bg-slate-50 rounded-full text-slate-500 border border-slate-100 relative hover:bg-slate-100 transition-colors">
          <Bell size={20} />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
        </button>

          <button
          onClick={() => setShowProfile(true)}
          className="flex items-center gap-2 px-3 py-2 hover:bg-[#F5F5F5] rounded transition-colors"
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt="Avatar"
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#6264A7] flex items-center justify-center">
              <span className="text-white text-[11px] font-semibold uppercase">
                {user?.name?.substring(0, 2) || user?.email?.substring(0, 2)}
              </span>
            </div>
          )}
          <span className="text-[14px] text-[#242424]">{user?.name || user?.email?.split('@')[0]}</span>
        </button>
      </div>
       <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} />
    </header>
  );
}