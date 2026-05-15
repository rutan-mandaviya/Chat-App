import { memo } from 'react';
import { Search, Plus, ArrowLeft } from 'lucide-react';

const SidebarHeader = memo(({ 
  showNewChat, 
  search, 
  onSearchChange, 
  onNewChatClick, 
  onBackClick 
}) => {
  return (
    <div className="p-4 space-y-4 shrink-0">
      <div className="flex items-center justify-between px-1">
        {showNewChat ? (
          <div className="w-full flex justify-between items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">
              New Chat
            </h2>
            <button
              onClick={onBackClick}
              className="text-slate-500 hover:bg-slate-100 p-1.5 rounded-md transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">
              All Messages
            </h2>
            <button
              onClick={onNewChatClick}
              className="text-purple-700 bg-purple-50 hover:bg-purple-100 p-1.5 rounded-md transition-colors"
              title="Start New Chat"
            >
              <Plus size={20} />
            </button>
          </>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
        <input
          type="text"
          placeholder={showNewChat ? 'Search all users...' : 'Search conversations...'}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-slate-100 border-none rounded-lg py-2 pl-9 pr-4 text-xs focus:ring-1 focus:ring-purple-500 outline-none transition-all"
        />
      </div>
    </div>
  );
});

export default SidebarHeader;