import { memo } from 'react';
import { Image as ImageIcon, FileText } from 'lucide-react';

// Date formatter moved inside the component file to keep main file clean
const formatDateTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
};

const ChatListItem = memo(({ room, currentUser, isActive, onSelect }) => {
  const other = room.participants?.find(p => p.userId !== currentUser?.id)?.user;
  const name = other?.name || other?.email?.split('@')[0] || 'Unknown';
  const avatar = name.substring(0, 2).toUpperCase();
  
  const unreadCount = room.unreadCount || 0;
  const hasUnread = unreadCount > 0;
  
  const lastMessage = room.lastMessage || null;
  let lastMessageText = 'No messages yet';
  let isPhoto = false;
  let isDocument = false;

  if (lastMessage) {
    if (lastMessage.type === 'image') {
      lastMessageText = 'Photo';
      isPhoto = true;
    } else if (lastMessage.type === 'file') {
      lastMessageText = 'Document';
      isDocument = true;
    } else {
      lastMessageText = lastMessage.content || '';
    }
  }

  const timeDisplay = formatDateTime(room.updatedAt);

  return (
    <button
      onClick={() => onSelect(room)}
      className={`w-full flex items-center gap-3 p-3 rounded-md transition-all ${
        isActive
          ? 'bg-slate-100 border-l-4 border-purple-700 shadow-sm'
          : 'border-l-4 border-transparent hover:bg-slate-50'
      }`}
    >
      <div className="relative shrink-0">
        {other?.avatar ? (
          <img src={other.avatar} alt={name} className="w-12 h-12 rounded-full object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
            {avatar}
          </div>
        )}
        <div className={`absolute bottom-0 right-0 w-3 h-3 ${
          other?.isOnline ? 'bg-green-500' : 'bg-slate-300'
        } border-2 border-white rounded-full shadow-sm`} />
      </div>

      <div className="flex-1 text-left overflow-hidden min-w-0">
        <div className="flex justify-between items-center gap-2">
          <p className="text-sm font-medium text-slate-800 truncate flex-1">{name}</p>
          <span className="text-[10px] text-slate-500 shrink-0">{timeDisplay}</span>
        </div>

        <div className="flex justify-between items-center gap-2">
          <p className={`text-xs truncate flex items-center gap-1 flex-1 min-w-0 ${
            hasUnread ? 'text-slate-900 font-medium' : 'text-slate-500'
          }`}>
            <span className="font-medium text-slate-700 shrink-0">
              {lastMessage?.senderId === currentUser?.id && 'You: '}
            </span>
            <span className="flex items-center gap-1 truncate min-w-0 overflow-hidden">
              {isPhoto ? (
                <><ImageIcon size={12} className="text-purple-500 shrink-0" /><span>Photo</span></>
              ) : isDocument ? (
                <><FileText size={12} className="text-blue-500 shrink-0" /><span>Document</span></>
              ) : (
                <span className="truncate">{lastMessageText}</span>
              )}
            </span>
          </p>

          {hasUnread && (
            <div className="min-w-[20px] h-[20px] px-1.5 bg-purple-400 rounded-full flex items-center justify-center shrink-0 shadow-sm">
              <span className="text-[10px] font-bold text-white leading-none">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
});

export default ChatListItem;