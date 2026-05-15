import { memo } from 'react';
import { X } from 'lucide-react';

const UserProfilePanel = memo(({ other, onClose }) => {
  const userName = other?.name || other?.email?.split('@')[0] || 'Unknown';
  const userAvatar = userName.substring(0, 2).toUpperCase();
console.log("other",other)
  return (
    <>
      {/* Mobile Overlay - Sirf mobile par black transparent background dikhega */}
      <div
        className="fixed inset-0 bg-black/40 z-20 md:hidden"
        onClick={onClose}
      />

      {/* Profile Panel - Mobile me full screen, desktop me fixed right side */}
      <div className="fixed md:absolute inset-y-0 right-0 z-30 w-full sm:w-80 md:w-64 lg:w-80 bg-white border-l border-slate-200 p-4 md:p-6 flex flex-col items-center shadow-2xl transform transition-transform duration-300 ease-in-out">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="self-end p-1.5 mb-3 md:mb-2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={18} className="md:w-5 md:h-5" />
        </button>

        {/* Avatar */}
        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-purple-700 text-white flex items-center justify-center text-xl md:text-2xl font-bold mb-3 md:mb-4 shadow-lg shrink-0">
          {other?.avatar ? (
            <img
              src={other.avatar}
              alt={userName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            userAvatar
          )}
        </div>

        {/* Name */}
        <h4 className="font-bold text-base md:text-lg text-slate-800 text-center break-all px-2">
          {userName}
        </h4>

        {/* Email */}
        <p className="text-xs md:text-sm text-slate-500 mb-4 md:mb-6 text-center break-all px-2">
          {other?.email}
        </p>

        {/* Status Card */}
        <div className="w-full px-2">
          <div className="p-3 md:p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] md:text-xs text-slate-400 uppercase font-black mb-1 md:mb-2">
              Status
            </p>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${other?.isOnline ? 'bg-green-500' : 'bg-slate-400'}`} />
              <p className={`text-xs md:text-sm font-bold ${other?.isOnline ? 'text-green-600' : 'text-slate-400'}`}>
                {other?.isOnline ? 'Available' : 'Offline'}
              </p>
            </div>
          </div>
        </div>

        {/* Bio (if exists) */}
        {other?.bio && (
          <div className="w-full px-2 mt-4">
            <div className="p-3 md:p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] md:text-xs text-slate-400 uppercase font-black mb-1 md:mb-2">
                About
              </p>
              <p className="text-xs md:text-sm text-slate-700">
                {other.bio}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
});

export default UserProfilePanel;