
import React, { useState, useMemo } from 'react';
import { NotificationItem, NotificationType } from '../types';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onClear: () => void;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, onClear, onClose, onMarkAsRead }) => {
  const [activeTab, setActiveTab] = useState<'recent' | 'history'>('recent');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);

  const filteredNotifications = useMemo(() => {
    let list = [...notifications].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Tab logic
    if (activeTab === 'recent') {
      list = list.filter(n => !n.isRead);
    }

    // Type filter
    if (typeFilter !== 'all') {
      list = list.filter(n => n.type === typeFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const weekAgo = today - (7 * 24 * 60 * 60 * 1000);

      list = list.filter(n => {
        const d = new Date(n.timestamp).getTime();
        if (dateFilter === 'today') return d >= today;
        if (dateFilter === 'week') return d >= weekAgo;
        return true;
      });
    }

    return list;
  }, [notifications, activeTab, typeFilter, dateFilter]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = (notif: NotificationItem) => {
    onMarkAsRead(notif.id);
    setSelectedNotification(notif);
  };

  return (
    <>
      <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 flex flex-col">
        <div className="p-4 bg-indigo-600 text-white">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">Notifications</h3>
            <div className="flex items-center gap-3">
              <button onClick={onClear} className="text-xs hover:bg-white/20 px-2 py-1 rounded transition-colors" title="Clear all history">Clear All</button>
              <button onClick={onClose} className="hover:opacity-70"><i className="fas fa-times text-xl"></i></button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-indigo-700/50 rounded-xl">
            <button 
              onClick={() => setActiveTab('recent')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'recent' ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-100'}`}
            >
              Recent {unreadCount > 0 && `(${unreadCount})`}
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'history' ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-100'}`}
            >
              History
            </button>
          </div>
        </div>

        {/* Filters (only for History) */}
        {activeTab === 'history' && (
          <div className="p-3 bg-gray-50 border-b border-gray-100 flex gap-2">
            <select 
              value={typeFilter} 
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="flex-1 bg-white border border-gray-200 rounded-lg text-[10px] font-bold py-1 px-2 outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Types</option>
              <option value="reminder">Reminders</option>
              <option value="system">System</option>
              <option value="update">Updates</option>
            </select>
            <select 
              value={dateFilter} 
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="flex-1 bg-white border border-gray-200 rounded-lg text-[10px] font-bold py-1 px-2 outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
            </select>
          </div>
        )}

        {/* Content */}
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-bell-slash text-2xl text-gray-300"></i>
              </div>
              <p className="text-sm font-medium">No notifications found</p>
              <p className="text-[10px] mt-1">Try changing your filters or check back later.</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div 
                key={notif.id} 
                onClick={() => handleNotificationClick(notif)}
                className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group relative ${!notif.isRead ? 'bg-indigo-50/30' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${notif.type === 'reminder' ? 'bg-amber-400' : notif.type === 'system' ? 'bg-indigo-400' : 'bg-emerald-400'}`}></span>
                    <h4 className={`font-bold text-sm ${!notif.isRead ? 'text-indigo-900' : 'text-gray-700'}`}>{notif.title}</h4>
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{notif.message}</p>
                {!notif.isRead && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
                )}
                <div className="mt-2 text-[9px] text-gray-400 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>{new Date(notif.timestamp).toLocaleDateString()}</span>
                  {notif.isRead ? (
                    <span className="text-indigo-500 font-bold uppercase tracking-widest">View Details</span>
                  ) : (
                    <span className="text-indigo-500 font-bold uppercase tracking-widest">Mark as Read</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        
        {activeTab === 'recent' && unreadCount > 5 && (
          <button 
            onClick={() => setActiveTab('history')}
            className="p-3 text-center text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
          >
            View all in history
          </button>
        )}
      </div>

      {/* Full Detail Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200] p-4" onClick={() => setSelectedNotification(null)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className={`p-6 text-white flex justify-between items-center ${selectedNotification.type === 'reminder' ? 'bg-amber-500' : selectedNotification.type === 'system' ? 'bg-indigo-600' : 'bg-emerald-500'}`}>
              <div className="flex items-center gap-3">
                <i className={`fas ${selectedNotification.type === 'reminder' ? 'fa-clock' : 'fa-info-circle'} text-xl`}></i>
                <h2 className="text-lg font-bold">{selectedNotification.title}</h2>
              </div>
              <button onClick={() => setSelectedNotification(null)} className="text-white/80 hover:text-white transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            
            <div className="p-8">
              <div className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <i className="fas fa-calendar-alt"></i>
                {new Date(selectedNotification.timestamp).toLocaleString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
              
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap font-medium">
                  {selectedNotification.message}
                </p>
              </div>

              <div className="mt-8">
                <button 
                  onClick={() => setSelectedNotification(null)}
                  className="w-full py-3.5 bg-gray-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition-all shadow-lg"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NotificationCenter;
