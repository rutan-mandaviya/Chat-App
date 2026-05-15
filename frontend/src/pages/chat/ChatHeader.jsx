import { memo, useState } from 'react';
import { 
  Phone, Video, MoreVertical, ChevronDown, 
  ChevronLeft, Info, Trash2 
} from 'lucide-react';

const ChatHeader = memo(({ 
  user, 
  isTyping, 
  onBack, 
  onClearChat, 
  onViewProfile 
}) => {
  const [showCallMenu, setShowCallMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const name = user?.name || user?.email?.split('@')[0] || 'Unknown';
  const avatar = name.substring(0, 2).toUpperCase();

  return (
    // FIX: Changed height to h-16 to perfectly fit the w-12 h-12 avatar
    <header className="sticky top-0 z-30 h-16 px-4 md:px-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
      
      {/* LEFT SECTION: Back Button & User Info */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        
      

        {/* EXACT SAME AVATAR SIZING AS SIDEBAR (w-12 h-12) */}
        <div className="relative shrink-0">
          {user?.avatar ? (
            <img 
              src={user.avatar} 
              alt={name}
              className="w-11 h-11 rounded-full object-cover shadow-sm border border-slate-50"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shadow-sm">
              {avatar}
            </div>
          )}
          <div 
            className={`absolute bottom-0 right-0 w-3 h-3 ${
              user?.isOnline ? 'bg-green-500' : 'bg-slate-300'
            } border-2 border-white rounded-full shadow-sm`}
          />
        </div>

        {/* User Name & Typing Status */}
        <div className="flex flex-col min-w-0 justify-center">
          {/* Text size increased slightly to match the larger avatar perfectly */}
          <h3 className="font-semibold text-slate-800 text-sm md:text-[15px] truncate leading-tight">
            {name}
          </h3>
          {isTyping ? (
            <span className="text-[11px] md:text-xs text-purple-600 font-medium animate-pulse mt-0.5">
              typing...
            </span>
          ) : (
            <span className={`text-[11px] md:text-xs mt-0.5 ${user?.isOnline ? 'text-green-600 font-medium' : 'text-slate-400'}`}>
              {user?.isOnline ? 'Online' : 'Offline'}
            </span>
          )}
        </div>
      </div>

      {/* RIGHT SECTION: Action Buttons & Menus */}
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        
        {/* Call Action & Dropdown */}
        <div className="relative">
          <div className="flex items-center rounded-lg bg-slate-50 border border-slate-100">
            <button 
              aria-label="Voice Call"
              className="p-2 md:p-2.5 text-slate-600 hover:text-purple-700 transition-colors"
            >
              <Phone size={18} className="md:w-5 md:h-5" />
            </button>
            <button
              aria-label="Call Options"
              onClick={() => {
                setShowCallMenu(!showCallMenu);
                setShowMoreMenu(false);
              }}
              className="p-1.5 md:p-2 text-slate-400 hover:text-purple-700 border-l border-slate-200 transition-colors"
            >
              <ChevronDown size={14} className="md:w-4 md:h-4" />
            </button>
          </div>

          {showCallMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowCallMenu(false)} />
              <div className="absolute top-[calc(100%+8px)] right-0 w-44 md:w-48 bg-white border border-slate-200 shadow-xl rounded-xl py-1.5 z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-right">
                <button className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-50 text-slate-700 transition-colors">
                  <Video size={16} className="text-purple-600" />
                  Video Call
                </button>
                <button className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-50 text-green-600 transition-colors">
                  <Phone size={16} />
                  Voice Call
                </button>
              </div>
            </>
          )}
        </div>

        {/* More Options Menu */}
        <div className="relative ml-1">
          <button
            aria-label="More Options"
            onClick={() => {
              setShowMoreMenu(!showMoreMenu);
              setShowCallMenu(false);
            }}
            className={`p-2 rounded-full transition-all ${
              showMoreMenu ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <MoreVertical size={20} className="md:w-6 md:h-6" />
          </button>

          {showMoreMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMoreMenu(false)} />
              <div className="absolute top-[calc(100%+8px)] right-0 w-44 md:w-48 bg-white border border-slate-200 shadow-xl rounded-xl py-1.5 z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-right">
                <button
                  onClick={() => {
                    onViewProfile();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-50 text-slate-700 transition-colors"
                >
                  <Info size={16} />
                  View Profile
                </button>
                <button
                  onClick={() => {
                    onClearChat();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-rose-50 text-rose-600 border-t border-slate-50 transition-colors mt-1"
                >
                  <Trash2 size={16} />
                  Clear Chat
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
});

export default ChatHeader;