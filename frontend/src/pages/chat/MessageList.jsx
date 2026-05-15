import { memo, useRef, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, FileText, Check, CheckCheck } from 'lucide-react';
import { addReaction } from '../../services/socket';


const MessageItem = memo(({ msg, isMe, userName, currentUserId }) => {

  const dispatch = useDispatch();
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const downloadFile = (url, filename) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReaction = (emoji) => {
    addReaction({
      messageId: msg.id,
      roomId: msg.roomId,
      userId: currentUserId,
      emoji,
    });
    setShowReactionPicker(false);
  };

  const time = new Date(msg.createdAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).toLowerCase();

  const renderContent = () => {
    // Image
    if (msg.type === 'image' && msg.fileUrl) {
      console.log("message status",msg)
      return (
       <div className="relative w-full max-w-[240px] sm:max-w-[280px] md:max-w-[270px]">
      
      <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100">
        <img
          src={msg.fileUrl}
          alt={msg.fileName || "Image"}
          onClick={() => window.open(msg.fileUrl, "_blank")}
          className="
            w-full
            h-auto
            max-h-[420px]
            object-cover
            cursor-pointer
            transition-opacity
            hover:opacity-95
          "
        />
      </div>
          {msg.content && (
            <div className="text-xs md:text-sm leading-relaxed">
              <span className="break-all ">
                {msg.content}
              </span>

              <span className="float-right  ml-2 text-[9px] md:text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                {time}
                {isMe && (
                  msg.status === 'read' ? (
                    <CheckCheck size={11} className="md:w-3 md:h-3 text-blue-500" strokeWidth={3} />
                  ) : (
                    <Check size={11} className="md:w-3 md:h-3 text-slate-400" strokeWidth={3} />
                  )
                )}
              </span>
            </div>
          )}
          {!msg.content && (
            <div className="absolute bottom-1 right-1 bg-black/50 px-1.5 py-0.5 rounded flex items-center gap-1">
              <span className="text-[9px] md:text-[10px] text-white">{time}</span>
              {isMe && (
                msg.status === 'read' ? (
                  <CheckCheck size={11} className="md:w-3 md:h-3 text-blue-500" strokeWidth={3} />
                ) : (
                  <Check size={11} className="md:w-3 md:h-3 text-white" strokeWidth={3} />
                )
              )}
            </div>
          )}
        </div>
      );
    }

    // Document
    if (msg.type === 'file' && msg.fileUrl) {
      return (
        <div>
          <div className="flex items-center gap-2 md:gap-3 p-2 md:p-3 bg-slate-50 rounded-lg border border-slate-100 min-w-[180px] md:min-w-[220px]">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 rounded flex items-center justify-center shrink-0">
              <FileText size={16} className="md:w-5 md:h-5 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs md:text-sm font-medium text-slate-800 truncate">
                {msg.fileName || 'Document'}
              </p>
              <p className="text-[10px] md:text-xs text-slate-500">
                {formatFileSize(msg.fileSize)}
              </p>
            </div>
            <button
              onClick={() => downloadFile(msg.fileUrl, msg.fileName)}
              className="w-7 h-7 md:w-8 md:h-8 bg-indigo-600 rounded flex items-center justify-center hover:bg-indigo-700 transition-colors shrink-0"
            >
              <Download size={12} className="md:w-[14px] md:h-[14px] text-white" />
            </button>
          </div>
          {msg.content && (
            <div className="mt-2">
              <p className="text-xs md:text-sm leading-relaxed break-words overflow-wrap-anywhere whitespace-pre-wrap inline">
                {msg.content}
              </p>
              {/* Time + Status */}
              <span className="text-[9px] md:text-[10px] text-slate-400 ml-2 inline-flex items-center gap-1">
                {time}
                {isMe && (
                  msg.status === 'read' ? (
                    <CheckCheck size={11} className="md:w-3 md:h-3 text-blue-500" strokeWidth={3} />
                  ) : (
                    <Check size={11} className="md:w-3 md:h-3 text-slate-400" strokeWidth={3} />
                  )
                )}
              </span>
            </div>
          )}
          {!msg.content && (
            <div className="flex justify-end mt-1">
              <span className="text-[9px] md:text-[10px] text-slate-400 inline-flex items-center gap-1">
                {time}
                {isMe && (
                  msg.status === 'read' ? (
                    <CheckCheck size={11} className="md:w-3 md:h-3 text-blue-500" strokeWidth={3} />
                  ) : (
                    <Check size={11} className="md:w-3 md:h-3 text-slate-400" strokeWidth={3} />
                  )
                )}
              </span>
            </div>
          )}
        </div>
      );
    }
    return (
      <div className="text-[15px] md:text-sm leading-relaxed">
        <span className="break-all">
          {msg.content}
        </span>

        <span className="float-right  ml-4 text-[9px] md:text-[10px] text-slate-400 flex items-center gap-1 mt-2">
          {time}
          {isMe && (
            msg.status === 'read' ? (
              <CheckCheck size={11} className="md:w-3 md:h-3 text-blue-500" strokeWidth={3} />
            ) : (
              <Check size={11} className="md:w-3 md:h-3 text-slate-400" strokeWidth={3} />
            )
          )}
        </span>
      </div>
    );
  };

  return (
    <div className={`flex group px-3 md:px-6 py-2 hover:bg-slate-50/50 transition-colors relative ${isMe ? 'justify-end' : 'justify-start'
      }`}>
      {/* Reaction Picker (Hover) */}
      <div className={`absolute -top-2 z-10 hidden group-hover:flex items-center bg-white shadow-xl border border-slate-200 rounded-lg px-2 py-1 gap-1 animate-in zoom-in-50 duration-150 ${isMe ? 'right-8 md:right-25' : 'left-8 md:left-25'
        }`}>
        {['❤️', '👍', '😂', '🔥', '😮'].map(emoji => (
          <button
            key={emoji}
            onClick={() => handleReaction(emoji)}
            className="hover:scale-125 transition-transform text-xs md:text-sm p-0.5"
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className={`flex gap-1  items-end md:gap-3 max-w-[85%] md:max-w-[75%] lg:max-w-[70%] ${isMe ? 'flex-row-reverse' : 'flex-row'
        }`}>

        {!isMe && (
          <div className="w-5 h-5 md:w-8 md:h-8 rounded-full bg-slate-800 flex items-end justify-center text-[9px] md:text-[10px] font-bold shrink-0 mt-1 border border-slate-300">
            <img
              src={userName.avatar}
              alt={userName}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        )}


        <div className={`flex flex-col min-w-0 ${isMe ? 'items-end' : 'items-start'}`}>
          {/* Name */}
          {/* <div className="flex items-end gap-1 mb-0.5">
           
            <span className="text-[10px] md:text-[12px] ml-1 font-bold text-slate-700">
              {!isMe ? 'You' : userName.name?.split('@')[0]}
            </span>
          </div> */}

          {/* Message Bubble */}
          <div className={`rounded-md  min-w-0 max-w-full relative ${msg.type === 'image' || msg.type === 'file' ? 'p-1' : 'px-2.5 md:px-3 py-1.5'
            } ${isMe
              ? 'bg-slate-200 text-slate-800'
              : 'bg-white border border-slate-200 text-slate-800'
            }`}>
            {renderContent()}

            {/* Reaction Badges */}
            {msg.reactions?.length > 0 && (
              <div className={`absolute -bottom-3 flex gap-0.5 flex-wrap max-w-full ${isMe ? 'right-0' : 'left-0'
                }`}>
                {msg.reactions.map((r, i) => (
                  <span
                    key={i}
                    className="text-[10px] md:text-xs bg-white px-1 rounded-full border border-slate-200 shadow-sm"
                  >
                    {r.emoji}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});



const MessageList = memo(({ messages, currentUserId, otherUser }) => {
  const scrollRef = useRef(null);


  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'auto' ,block: 'end'});
  }, [messages.length]);
  // 1. Messages ko reverse karo takki newest bottom me rahe (column-reverse ke liye)
  const reversedMessages = [...messages].reverse();

  return (
    /* 
       flex-col-reverse: Ye magic hai. 
       Isse scroll hamesha niche se shuru hota hai aur keyboard khulne par 
       content automatically upar "push" hota hai.
    */
    <div  className="flex-1 flex flex-col-reverse overflow-y-auto custom-scrollbar bg-white py-4">
      
      {/* 2. Niche wala dummy div (scrollRef) ab upar (visual bottom) ki zarurat nahi padegi */}
      <div className='' ref={scrollRef} />
      
      {reversedMessages.length === 0 ? (
        <div className="flex flex-col-reverse items-center justify-center h-full">
          {/* ✅ NEW: Better empty state */}
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-3 mx-auto shadow-sm border border-slate-200">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-slate-300">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-sm text-slate-400 font-medium">No messages yet</p>
            <p className="text-xs text-slate-400 mt-1">Start the conversation!</p>
          </div>
        </div>
      ) : (
        reversedMessages.map((msg) => (
          <MessageItem
            key={msg.id || msg.tempId}
            msg={msg}
            isMe={msg.senderId === currentUserId}
            userName={otherUser}
            currentUserId={currentUserId}
          />
        ))
      )}
    </div>
  );
});

export default MessageList;