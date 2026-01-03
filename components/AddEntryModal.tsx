
import React, { useState, useMemo } from 'react';
import { DayOfWeek, ClassEntry } from '../types';
import { DAYS, DEFAULT_TIME_SLOTS, SUBJECT_COLORS } from '../constants';

interface AddEntryModalProps {
  onSave: (entry: ClassEntry) => void;
  onCancel: () => void;
  initialEntry?: ClassEntry | null;
  subjects: string[];
  userSubjects?: string[];
  onAddSubject: (subject: string) => void;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ 
  onSave, 
  onCancel, 
  initialEntry, 
  subjects, 
  userSubjects = [], 
  onAddSubject 
}) => {
  const [day, setDay] = useState<DayOfWeek>(initialEntry?.day || 'Monday');
  const [slotId, setSlotId] = useState(initialEntry?.slotId || DEFAULT_TIME_SLOTS[0].id);
  const [subject, setSubject] = useState(initialEntry?.subject || (userSubjects.length > 0 ? userSubjects[0] : ''));
  const [classroom, setClassroom] = useState(initialEntry?.classroom || '');
  const [batch, setBatch] = useState(initialEntry?.batch || '');
  const [newSubject, setNewSubject] = useState('');

  const sortedSubjects = useMemo(() => {
    // Put user subjects at the top
    const others = subjects.filter(s => !userSubjects.includes(s));
    return [...userSubjects, ...others];
  }, [subjects, userSubjects]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !classroom) return;

    onSave({
      id: initialEntry?.id || Math.random().toString(36).substr(2, 9),
      day,
      slotId,
      subject,
      classroom,
      batch,
      color: initialEntry?.color || SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)]
    });
  };

  const handleAddCustomSubject = () => {
    if (newSubject.trim()) {
      onAddSubject(newSubject.trim());
      setSubject(newSubject.trim());
      setNewSubject('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4" onClick={onCancel}>
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <div className="p-8 pb-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-900">{initialEntry ? 'Edit Session' : 'Add New Session'}</h2>
            <p className="text-sm text-gray-400 font-medium">Fill in the details for this class slot.</p>
          </div>
          <button onClick={onCancel} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition-all">
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-4 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Day of Week</label>
              <select 
                value={day} 
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              >
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Time Slot</label>
              <select 
                value={slotId} 
                onChange={(e) => setSlotId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              >
                {DEFAULT_TIME_SLOTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subject Selection</label>
            <select 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all mb-2"
            >
              <option value="">Select a subject...</option>
              {sortedSubjects.map(s => (
                <option key={s} value={s}>{s} {userSubjects.includes(s) ? '★' : ''}</option>
              ))}
            </select>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Custom subject name..."
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              />
              <button 
                type="button"
                onClick={handleAddCustomSubject}
                className="px-6 bg-indigo-50 text-indigo-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-100 transition-all"
              >
                Quick Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Classroom</label>
              <input 
                required
                type="text" 
                placeholder="e.g. Lab C22"
                value={classroom}
                onChange={(e) => setClassroom(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Batch (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Batch A"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="pt-6 flex gap-3">
            <button 
              type="submit" 
              className="flex-1 px-4 py-4 bg-indigo-600 text-white rounded-[1.5rem] text-sm font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98]"
            >
              {initialEntry ? 'Save Changes' : 'Confirm & Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEntryModal;
