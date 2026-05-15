import { memo } from 'react';

const NewUserItem = memo(({ usr, onSelect }) => {
  const name = usr.email?.split('@')[0] || 'Unknown';
  const avatar = name.substring(0, 2).toUpperCase();

  return (
    <button
      onClick={() => onSelect(usr.id)}
      className="w-full flex items-center gap-3 p-3 rounded-md transition-all border-l-4 border-transparent hover:bg-slate-50"
    >
      <div className="relative shrink-0">
        {usr.avatar ? (
          <img
            src={usr.avatar}
            alt={name}
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
            {avatar}
          </div>
        )}
        <div className={`absolute bottom-0 right-0 w-3 h-3 ${
          usr.isOnline ? 'bg-green-500' : 'bg-slate-300'
        } border-2 border-white rounded-full shadow-sm`} />
      </div>

      <div className="flex-1 text-left overflow-hidden">
        <p className="text-sm font-semibold text-slate-800 truncate">
          {name}
        </p>
        <p className="text-xs text-slate-500 truncate">
          {usr.email}
        </p>
      </div>

      {usr.isOnline && (
        <span className="text-xs text-green-600 font-medium shrink-0">
          Online
        </span>
      )}
    </button>
  );
});

export default NewUserItem;