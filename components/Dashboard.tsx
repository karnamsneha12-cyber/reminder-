
import React, { useState, useEffect, useMemo } from 'react';
import { ClassEntry, NotificationItem, User } from '../types';
import { getTimetable, saveTimetable, getSubjects, saveSubjects, getNotifications, saveNotifications } from '../services/storage';
import { DEFAULT_TIME_SLOTS } from '../constants';
import TimetableGrid from './TimetableGrid';
import AddEntryModal from './AddEntryModal';
import NotificationCenter from './NotificationCenter';
import ShareModal from './ShareModal';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [entries, setEntries] = useState<ClassEntry[]>(getTimetable());
  const [subjects, setSubjects] = useState<string[]>(getSubjects());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ClassEntry | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(getNotifications());
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [viewMode, setViewMode] = useState<'my' | 'full'>('my');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(Notification.permission);
  
  // Selection Mode State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Room Update Modal States
  const [roomUpdateEntry, setRoomUpdateEntry] = useState<ClassEntry | null>(null);
  const [bulkUpdateOpen, setBulkUpdateOpen] = useState(false);
  const [newRoomNumber, setNewRoomNumber] = useState("");
  const [updateAllInstances, setUpdateAllInstances] = useState(true);

  // Success Toast State
  const [showToast, setShowToast] = useState<string | null>(null);

  // Track notified classes to prevent duplicates
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(new Set());

  // Multi-tab Sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'faculty_timetable_data') {
        setEntries(getTimetable());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(setNotifPermission);
    }
  }, []);

  // Notification Engine
  useEffect(() => {
    const checkUpcomingClasses = () => {
      const now = new Date();
      const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
      const todayDateStr = now.toDateString(); 
      
      entries.forEach(entry => {
        if (entry.day !== currentDay || !user.selectedSubjects.includes(entry.subject)) return;

        const slot = DEFAULT_TIME_SLOTS.find(s => s.id === entry.slotId);
        if (!slot) return;

        const [startHours, startMinutes] = slot.startTime.split(':').map(Number);
        const startTimeDate = new Date();
        startTimeDate.setHours(startHours, startMinutes, 0, 0);

        const diffMinutes = (startTimeDate.getTime() - now.getTime()) / (1000 * 60);
        const notificationKey = `${entry.id}-${todayDateStr}`;

        if (diffMinutes <= 11 && diffMinutes >= 8.5 && !notifiedIds.has(notificationKey)) {
          triggerNotification(entry, slot);
          setNotifiedIds(prev => new Set(prev).add(notificationKey));
        }
      });
    };

    const intervalId = setInterval(checkUpcomingClasses, 5000);
    return () => clearInterval(intervalId);
  }, [entries, notifiedIds, user.selectedSubjects]);

  const triggerNotification = (entry: ClassEntry, slot: any) => {
    const title = `Class starting soon: ${entry.subject}`;
    const body = `Room: ${entry.classroom}\nTime: ${slot.label}\nStarts in 10 minutes.`;

    const newNotif: NotificationItem = {
      id: 'rem-' + Date.now(),
      title,
      message: body,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: 'reminder'
    };
    setNotifications(prev => [newNotif, ...prev]);

    if (Notification.permission === 'granted') {
      try {
        new Notification(title, { 
          body, 
          icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
          tag: entry.id,
          requireInteraction: true 
        });
      } catch (e) {
        console.error("Native notification failed", e);
      }
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkRoomUpdate = () => {
    if (selectedIds.size === 0) return;
    setNewRoomNumber("");
    setBulkUpdateOpen(true);
  }

  const saveBulkRoomUpdate = () => {
    if (!newRoomNumber.trim()) return;

    const updated = entries.map(e => 
      selectedIds.has(e.id) ? { ...e, classroom: newRoomNumber.trim() } : e
    );

    setEntries(updated);
    saveTimetable(updated);
    setBulkUpdateOpen(false);
    setSelectedIds(new Set());
    setIsSelectionMode(false);
    
    setShowToast(`Updated room for ${selectedIds.size} sessions!`);
    setTimeout(() => setShowToast(null), 3000);

    const updateNotif: NotificationItem = {
      id: 'sys-' + Date.now(),
      title: 'Bulk Room Update',
      message: `Updated room to ${newRoomNumber.trim()} for ${selectedIds.size} sessions.`,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: 'update'
    };
    setNotifications(prev => [updateNotif, ...prev]);
  };

  const handleQuickRoomUpdate = (entry: ClassEntry) => {
    setRoomUpdateEntry(entry);
    setNewRoomNumber(entry.classroom);
    setUpdateAllInstances(true);
  };

  const saveRoomUpdate = () => {
    if (roomUpdateEntry && newRoomNumber.trim()) {
      let updated: ClassEntry[];
      
      if (updateAllInstances) {
        updated = entries.map(e => 
          e.subject === roomUpdateEntry.subject ? { ...e, classroom: newRoomNumber.trim() } : e
        );
      } else {
        updated = entries.map(e => 
          e.id === roomUpdateEntry.id ? { ...e, classroom: newRoomNumber.trim() } : e
        );
      }

      setEntries(updated);
      saveTimetable(updated);
      setRoomUpdateEntry(null);
      setShowToast("Room saved successfully!");
      setTimeout(() => setShowToast(null), 3000);
      
      const updateNotif: NotificationItem = {
        id: 'sys-' + Date.now(),
        title: 'Room Updated',
        message: `${roomUpdateEntry.subject} is now in room ${newRoomNumber.trim()}.`,
        timestamp: new Date().toISOString(),
        isRead: false,
        type: 'update'
      };
      setNotifications(prev => [updateNotif, ...prev]);
    }
  };

  const todayClasses = useMemo(() => {
    const currentDay = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
    return entries
      .filter(e => e.day === currentDay && user.selectedSubjects.includes(e.subject))
      .map(e => ({
        ...e,
        slot: DEFAULT_TIME_SLOTS.find(s => s.id === e.slotId)
      }))
      .sort((a, b) => (a.slot?.startTime || '').localeCompare(b.slot?.startTime || ''));
  }, [entries, currentTime, user.selectedSubjects]);

  const subjectLoad = useMemo(() => {
    const load: Record<string, number> = {};
    user.selectedSubjects.forEach(s => load[s] = 0);
    entries.forEach(e => {
      if (user.selectedSubjects.includes(e.subject)) {
        load[e.subject] = (load[e.subject] || 0) + 1;
      }
    });
    return Object.entries(load).sort((a, b) => b[1] - a[1]);
  }, [entries, user.selectedSubjects]);

  const nextClass = todayClasses.find(e => {
    if (!e.slot) return false;
    const [h, m] = e.slot.startTime.split(':').map(Number);
    const startTime = new Date();
    startTime.setHours(h, m, 0, 0);
    return startTime > currentTime;
  });

  return (
    <div className="min-h-screen pb-24 bg-slate-50/50">
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top duration-300">
          <div className="bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 font-bold text-sm">
            <i className="fas fa-check-circle"></i>
            {showToast}
          </div>
        </div>
      )}

      {/* Floating Selection Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
          <div className="bg-slate-900 text-white px-6 py-4 rounded-[2.5rem] shadow-2xl flex items-center gap-8 border border-white/10 backdrop-blur-md bg-opacity-95">
             <div className="flex items-center gap-3 border-r border-white/10 pr-6">
                <span className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-black">{selectedIds.size}</span>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Selected</span>
             </div>
             <div className="flex items-center gap-2">
                <button 
                  onClick={handleBulkRoomUpdate}
                  className="bg-white text-slate-900 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-door-open"></i> Set Room
                </button>
                <button 
                  onClick={() => { setSelectedIds(new Set()); setIsSelectionMode(false); }}
                  className="bg-white/10 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all"
                >
                  Cancel
                </button>
             </div>
          </div>
        </div>
      )}

      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 px-4 md:px-8 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg">
            <i className="fas fa-university"></i>
          </div>
          <div>
            <h1 className="font-bold text-gray-800 leading-tight">Faculty Dashboard</h1>
            <div className="flex items-center gap-2">
               <span className={`w-1.5 h-1.5 rounded-full ${notifPermission === 'granted' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                 Reminders: {notifPermission === 'granted' ? 'Enabled' : 'Blocked'}
               </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => {
              setIsSelectionMode(!isSelectionMode);
              if (isSelectionMode) setSelectedIds(new Set());
            }}
            className={`hidden sm:flex h-10 px-4 rounded-xl items-center justify-center text-xs font-bold transition-all gap-2 border ${isSelectionMode ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white text-indigo-700 border-indigo-100 hover:bg-indigo-50'}`}
          >
            <i className={`fas ${isSelectionMode ? 'fa-check-double' : 'fa-list-check'}`}></i>
            {isSelectionMode ? 'Exit Selection' : 'Bulk Edit'}
          </button>

          <button onClick={() => setShowNotifications(!showNotifications)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-indigo-50 transition-all relative">
            <i className="fas fa-bell"></i>
            {notifications.some(n => !n.isRead) && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 border-2 border-white rounded-full text-[10px] font-black text-white flex items-center justify-center">
                {notifications.filter(n => !n.isRead).length}
              </span>
            )}
            {showNotifications && (
              <NotificationCenter 
                notifications={notifications} 
                onClear={() => setNotifications([])}
                onClose={() => setShowNotifications(false)}
                onMarkAsRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? {...n, isRead: true} : n))}
              />
            )}
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-gray-100 cursor-pointer group" onClick={onLogout}>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-800 group-hover:text-rose-600 transition-colors">{user.name}</p>
              <button className="text-[10px] text-gray-400 font-bold uppercase group-hover:text-rose-500 transition-colors">Sign Out</button>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold group-hover:bg-rose-100 group-hover:text-rose-700 transition-all">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-8">
            <section className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-gray-800 tracking-tight">Today's Sessions</h2>
                  <p className="text-sm text-gray-400 font-medium">Auto-alerts set for your subjects</p>
                </div>
                <div className="flex flex-col items-end">
                   <div className="text-3xl font-black text-indigo-600 tracking-tight">
                     {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </div>
                   <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{currentTime.toLocaleDateString('en-US', { weekday: 'long' })}</div>
                </div>
              </div>

              {todayClasses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {todayClasses.map(item => (
                    <div key={item.id} className={`group p-6 rounded-[2rem] border-2 transition-all ${nextClass?.id === item.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl' : 'bg-white border-gray-100 hover:border-indigo-100 hover:shadow-lg'}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${nextClass?.id === item.id ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                          {item.slot?.label}
                        </div>
                      </div>
                      <h4 className="text-xl font-black leading-tight mb-2">{item.subject}</h4>
                      <div className={`flex items-center justify-between gap-4 text-xs ${nextClass?.id === item.id ? 'text-indigo-100' : 'text-gray-500'}`}>
                        <span className="flex items-center gap-2 font-bold">
                          <i className="fas fa-door-open opacity-70"></i>
                          Room: {item.classroom}
                        </span>
                        <button 
                          onClick={() => handleQuickRoomUpdate(item)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${nextClass?.id === item.id ? 'bg-white text-indigo-600 hover:bg-indigo-50' : 'bg-gray-100 text-gray-600 hover:bg-indigo-600 hover:text-white'}`}
                        >
                          Change Room
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-16 text-center bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-100">
                  <h3 className="text-lg font-bold text-gray-800">No sessions remaining for today</h3>
                </div>
              )}
            </section>

            <section className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                  <h2 className="text-2xl font-black text-gray-800">Department Schedule</h2>
                  <p className="text-sm text-gray-400 font-medium mt-1">Full weekly calendar</p>
                </div>
                <div className="flex items-center gap-2 p-1.5 bg-gray-50 rounded-2xl">
                  <button onClick={() => setViewMode('my')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'my' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>My Filter</button>
                  <button onClick={() => setViewMode('full')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'full' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>All Classes</button>
                </div>
              </div>

              <TimetableGrid 
                entries={entries} 
                isSelectionMode={isSelectionMode}
                selectedIds={selectedIds}
                onToggleSelection={toggleSelection}
                onEdit={(entry) => { 
                  if (isSelectionMode) {
                    toggleSelection(entry.id);
                  } else {
                    setEditingEntry(entry); 
                    setIsModalOpen(true); 
                  }
                }}
                onDelete={(id) => { if(confirm('Are you sure?')) { const upd = entries.filter(e => e.id !== id); setEntries(upd); saveTimetable(upd); } }}
                focusSubjects={viewMode === 'my' ? user.selectedSubjects : []}
              />
            </section>
          </div>

          <div className="space-y-6">
            <button onClick={() => { setEditingEntry(null); setIsModalOpen(true); }} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-[2rem] transition-all shadow-xl flex items-center justify-center gap-3">
              <i className="fas fa-calendar-plus text-xl"></i>
              <span>Add New Session</span>
            </button>

            <div className="bg-white rounded-[2rem] border border-gray-100 p-6 shadow-sm">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 px-1">Your Teaching Load</h4>
              <div className="space-y-3">
                {subjectLoad.map(([subject, count]) => (
                  <div key={subject} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100/50">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-gray-800">{subject}</span>
                      <span className="text-[10px] font-bold text-gray-400">{count} slots/week</span>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-600 font-black text-xs">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bulk Room Update Modal */}
      {bulkUpdateOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm p-10 animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black text-gray-900 mb-2">Bulk Update</h3>
            <p className="text-xs text-gray-400 font-medium mb-8">Changing room for <b>{selectedIds.size}</b> sessions</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">New Room Number</label>
                <input autoFocus type="text" value={newRoomNumber} onChange={(e) => setNewRoomNumber(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-sm font-bold text-gray-700 outline-none transition-all" placeholder="Enter room" />
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={() => setBulkUpdateOpen(false)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200">Cancel</button>
                <button onClick={saveBulkRoomUpdate} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg">Update All</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Single Room Update Modal */}
      {roomUpdateEntry && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm p-10 animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black text-gray-900 mb-2">Update Room</h3>
            <p className="text-xs text-gray-400 font-medium mb-8">Subject: <b>{roomUpdateEntry.subject}</b></p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Room Number</label>
                <input autoFocus type="text" value={newRoomNumber} onChange={(e) => setNewRoomNumber(e.target.value)} className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-sm font-bold text-gray-700 outline-none transition-all" placeholder="Enter room" />
              </div>

              <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl cursor-pointer">
                <input type="checkbox" checked={updateAllInstances} onChange={(e) => setUpdateAllInstances(e.target.checked)} className="w-5 h-5 rounded-lg border-gray-300 text-indigo-600" />
                <span className="text-xs font-bold text-gray-600">Apply to all sessions of this subject</span>
              </label>

              <div className="flex gap-3 pt-4">
                <button onClick={() => setRoomUpdateEntry(null)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200">Cancel</button>
                <button onClick={saveRoomUpdate} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg">Save Room</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <AddEntryModal 
          subjects={subjects}
          userSubjects={user.selectedSubjects}
          onAddSubject={(s) => { if(!subjects.includes(s)) { const u = [...subjects, s]; setSubjects(u); saveSubjects(u); } }}
          initialEntry={editingEntry}
          onSave={(entry) => {
            const upd = editingEntry ? entries.map(e => e.id === entry.id ? entry : e) : [...entries, entry];
            setEntries(upd);
            saveTimetable(upd);
            setIsModalOpen(false);
            setEditingEntry(null);
          }}
          onCancel={() => { setIsModalOpen(false); setEditingEntry(null); }}
        />
      )}
      
      {isShareModalOpen && <ShareModal onClose={() => setIsShareModalOpen(false)} />}
    </div>
  );
};

export default Dashboard;
