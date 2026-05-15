import { memo, useState, useRef, useEffect } from 'react';
import { Paperclip, Send, Smile, X, Loader2, FileText, Plus, Image as ImageIcon } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

const FilePreview = memo(({ file, preview, onClear }) => {
  const isImage = file?.type?.startsWith('image/');

  return (
    <div className="absolute bottom-[calc(100%+8px)] left-2 sm:left-4 z-20 animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="relative bg-white p-2 rounded-xl border border-slate-200 shadow-lg inline-block max-w-[calc(100vw-1rem)] sm:max-w-xs">
        
        <button
          onClick={onClear}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-all active:scale-90 z-10 border-2 border-white"
        >
          <X size={14} strokeWidth={2.5} />
        </button>

        <div className="flex items-center gap-2 sm:gap-3 pr-4">
          <div className="relative shrink-0">
            {isImage && preview ? (
              <img
                src={preview}
                alt="preview"
                className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-lg border border-slate-100"
              />
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-50 flex items-center justify-center rounded-lg border border-blue-100">
                <FileText size={20} className="text-blue-500 sm:w-6 sm:h-6" />
              </div>
            )}
          </div>

          <div className="flex flex-col min-w-[100px] max-w-[150px] sm:max-w-[180px] overflow-hidden">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
              {file?.name || 'Attachment'}
            </p>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">
              {file?.size ? (file.size / 1024).toFixed(1) : 'Unknown'} KB
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

const ChatFooter = memo(({ 
  value, 
  onChange, 
  onSend, 
  onFileSelect, 
  selectedFile, 
  filePreview, 
  onClearFile,
  disabled 
}) => {
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false); // Naya state Dropup ke liye
  const [pickerSize, setPickerSize] = useState({ width: 320, height: 380 });
  
  // Refs
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);
  const textInputRef = useRef(null); // Naya ref Auto-focus ke liye

  // Resize handler for Emoji Picker
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setPickerSize({ width: window.innerWidth - 20, height: 320 }); 
      } else {
        setPickerSize({ width: 320, height: 380 });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

 
  const handleSend = () => {
    if ((value.trim() || selectedFile) && !disabled) {
      onSend();
      setShowEmoji(false);
      setShowAttachMenu(false); // Send karne par popup band karo
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <footer className="w-full px-2 sm:px-4 py-2 sm:py-3  bg-white relative shrink-0">
      <div className="w-full max-w-5xl mx-auto relative flex flex-col justify-end">
        
        {selectedFile && (
          <FilePreview
            file={selectedFile}
            preview={filePreview}
            onClear={onClearFile}
          />
        )}

        {/* ATTACHMENT DROPUP MENU (Teams jaisa) */}
       {showAttachMenu && (
  <>
    <div
      className="fixed inset-0 z-40"
      onClick={() => setShowAttachMenu(false)}
    />

    <div className="absolute bottom-[calc(100%+10px)] left-2 sm:left-4 z-50 w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5">

      <button
        onClick={() => {
          imageInputRef.current?.click();
          setShowAttachMenu(false);
        }}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 transition-colors text-sm text-slate-700"
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 text-purple-600 shrink-0">
          <ImageIcon size={18} />
        </div>

        <div className="flex flex-col items-start">
          <span className="font-medium">Photos & Videos</span>
          <span className="text-xs text-slate-500">
            Share media files
          </span>
        </div>
      </button>

      <button
        onClick={() => {
          docInputRef.current?.click();
          setShowAttachMenu(false);
        }}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 transition-colors text-sm text-slate-700"
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 text-purple-600 shrink-0">
          <FileText size={18} />
        </div>

        <div className="flex flex-col items-start">
          <span className="font-medium">Document</span>
          <span className="text-xs text-slate-500">
            PDF, DOC, TXT files
          </span>
        </div>
      </button>

    </div>
  </>
)}

        {/* INPUT CONTAINER (Aapka design exact same rakha hai) */}
        <div className="flex items-center w-full bg-white rounded-lg border border-slate-300 transition-colors duration-200 pl-1 pr-1 py-1.5 sm:pl-2 sm:pr-1.5 sm:py-1 shadow-sm relative z-10">
          
          {/* File Attach Button with Rotation Animation */}
          <button
            type="button"
            onClick={() => {
              setShowAttachMenu(!showAttachMenu);
              setShowEmoji(false);
            }}
            disabled={disabled}
            className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-md shrink-0 transition-all duration-300 disabled:opacity-50 ${
              showAttachMenu 
                ? 'bg-slate-100 text-purple-500 ' // Rotate-45 makes '+' look like 'x'
                : 'text-slate-400 hover:text-purple-600 hover:bg-slate-50'
            }`}
          >
            <Plus size={22} className="sm:w-6 sm:h-6" /> 
          </button>

          {/* Hidden Inputs (Ab 2 alag inputs hain filtering ke liye) */}
          <input
            type="file"
            ref={imageInputRef}
            onChange={onFileSelect}
            className="hidden"
            accept="image/*,video/*"
          />
          <input
            type="file"
            ref={docInputRef}
            onChange={onFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
          />

          {/* Text Input */}
          <input
            ref={textInputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            autoComplete="off"
            className="flex-1 bg-transparent px-1.5 sm:px-2 text-[16px] sm:text-[16px] focus:outline-none min-w-0 text-black placeholder-slate-400 disabled:opacity-50"
            placeholder={selectedFile ? 'Add caption...' : 'Type a message...'}
          />

          {/* Emoji Button */}
          <button
            type="button"
            onClick={() => {
              setShowEmoji(!showEmoji);
              setShowAttachMenu(false);
            }}
            disabled={disabled}
            className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center shrink-0 transition-all duration-200 disabled:opacity-50 rounded-full mr-1 sm:mr-1 ${
              showEmoji ? 'text-purple-600 bg-purple-50 scale-95' : 'text-slate-400 hover:text-purple-600 hover:bg-slate-50'
            }`}
          >
            <Smile size={22} className="sm:w-5 sm:h-5" />
          </button>

          {/* Send Button */}
          <button
            onClick={handleSend}
            onMouseDown={(e) => e.preventDefault()}
            disabled={(!value.trim() && !selectedFile) || disabled}
            className={`w-9 h-9 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all shrink-0 ${
              (value.trim() || selectedFile) && !disabled
                ? 'bg-purple-600 text-white hover:bg-purple-600 active:scale-95 '
                : 'text-slate-300 bg-slate-100 cursor-not-allowed'
            }`}
          >
            {disabled ? (
              <Loader2 size={20} className="animate-spin text-purple-600 sm:w-4 sm:h-4" />
            ) : (
              <Send size={20} className="sm:w-4 md:w-5 md:h-5 sm:h-4 mr-0.5" /> 
            )}
          </button>
        </div>

        {/* Emoji Picker */}
        {showEmoji && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowEmoji(false)} />
            <div className="absolute bottom-[calc(100%+8px)] right-0 sm:right-auto z-40 shadow-2xl rounded-xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200 origin-bottom-right">
              <EmojiPicker
                onEmojiClick={(e) => onChange(value + e.emoji)}
                width={pickerSize.width}
                height={pickerSize.height}
                skinTonesDisabled
                searchDisabled={window.innerWidth < 640}
                previewConfig={{ showPreview: false }}
              />
            </div>
          </>
        )}
      </div>
    </footer>
  );
});

export default ChatFooter;