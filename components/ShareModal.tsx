
import React, { useState } from 'react';

interface ShareModalProps {
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);
  const appUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Faculty Class Notification System',
          text: 'Check out our personalized class notification system!',
          url: appUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200] p-4" onClick={onClose}>
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <i className="fas fa-share-nodes text-xl"></i>
            <h2 className="text-lg font-bold">Share System</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <div className="p-8 text-center">
          <p className="text-sm text-gray-500 font-medium mb-6">
            Let other faculty members scan this to access their personalized schedule.
          </p>

          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm inline-block mb-6">
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(appUrl)}`} 
              alt="QR Code"
              className="w-32 h-32"
            />
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={handleCopy}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${copied ? 'bg-emerald-500 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
            >
              <i className={`fas ${copied ? 'fa-check' : 'fa-link'}`}></i>
              {copied ? 'Link Copied!' : 'Copy System Link'}
            </button>

            {navigator.share && (
              <button 
                onClick={handleNativeShare}
                className="w-full py-3.5 bg-gray-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <i className="fas fa-paper-plane"></i>
                Send via WhatsApp/Other
              </button>
            )}
          </div>

          <p className="mt-6 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            Faculty Monitoring Hub v3.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
