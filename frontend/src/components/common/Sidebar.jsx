  import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { 
  MessageSquare, Users2, 
  Settings, Globe, History, Contact2, LogOut, Activity
} from "lucide-react";
import { cn } from "../../utils";
import { logout } from "../../store/slices/authSlice"; // Make sure this path is correct

const navItems = [
  { icon: Users2, label: "teams", path: "/team" },
  { icon: MessageSquare, label: "Chat", path: "/chats" },
  { icon: History, label: "Call logs", path: "/logs" },
  { icon: Contact2, label: "Contacts", path: "/" },
  { icon: Globe, label: "billing", path: "/billing" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    setIsOpen(false);
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 md:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed md:relative flex flex-col h-[100dvh] w-[74px] bg-[#3F337B] border-r border-white/10 transition-transform duration-300 z-50",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex items-center justify-center h-16 shrink-0">
          <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
             <Activity className="text-white" size={20} />
          </div>
        </div>

        <nav className="flex-1 flex flex-col items-center py-2 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                cn(
                  "group relative flex flex-col items-center justify-center w-[90%] py-2.5 transition-all",
                  isActive ? "text-white" : "text-white/50 hover:text-white hover:bg-white/5"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 w-[2px] h-10 bg-white rounded-r-full" />
                  )}
                  <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  <span className={cn(
                    "text-[11px] mt-1 font-medium text-center tracking-tight capitalize",
                    isActive ? "opacity-100" : "opacity-80"
                  )}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="pb-6 flex flex-col items-center space-y-4 shrink-0">
          <button 
            onClick={handleLogout}
            className="flex flex-col items-center text-white/50 hover:text-white transition-colors"
          >
            <LogOut size={20} />
            <span className="text-[10px] mt-1">Exit</span>
          </button>
        </div>
      </aside>
    </>
  );
}