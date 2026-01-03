
import React from 'react';
import { DayOfWeek, ClassEntry } from '../types';
import { DAYS, DEFAULT_TIME_SLOTS } from '../constants';

interface TimetableGridProps {
  entries: ClassEntry[];
  onEdit: (entry: ClassEntry) => void;
  onDelete: (id: string) => void;
  focusSubjects?: string[];
  isSelectionMode?: boolean;
  selectedIds?: Set<string>;
  onToggleSelection?: (id: string) => void;
}

const TimetableGrid: React.FC<TimetableGridProps> = ({ 
  entries, 
  onEdit, 
  onDelete, 
  focusSubjects = [],
  isSelectionMode = false,
  selectedIds = new Set(),
  onToggleSelection
}) => {
  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const getEntryAt = (day: DayOfWeek, slotId: string) => {
    return entries.find(e => e.day === day && e.slotId === slotId);
  };

  const isMySubject = (subj: string) => {
    return focusSubjects.some(fs => subj.toLowerCase().includes(fs.toLowerCase()));
  };

  const handleCellClick = (entry: ClassEntry) => {
    if (isSelectionMode && onToggleSelection) {
      onToggleSelection(entry.id);
    } else {
      onEdit(entry);
    }
  };

  return (
    <div className="bg-white rounded-[1.5rem] shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto custom-scrollbar">
        <div className="timetable-grid min-w-[1300px]">
          {/* Header */}
          <div className="bg-gray-50/50 p-6 border-b border-r border-gray-100 font-black text-gray-400 text-[10px] uppercase tracking-[0.2em] text-center flex items-center justify-center">
            Schedule
          </div>
          {DEFAULT_TIME_SLOTS.map(slot => (
            <div key={slot.id} className={`p-6 border-b border-gray-100 flex flex-col items-center justify-center transition-colors ${slot.label.includes('12:00') || slot.label.includes('2:30') ? 'bg-slate-50/50' : 'bg-gray-50/50'}`}>
              <span className="font-black text-gray-800 text-xs whitespace-nowrap tracking-tight">{slot.label}</span>
              {slot.label === '12:00-12:50' && <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mt-1">Lunch</span>}
              {slot.label === '2:30-2:40' && <span className="text-[8px] font-black text-rose-400 uppercase tracking-widest mt-1">Break</span>}
            </div>
          ))}

          {/* Rows */}
          {DAYS.map(day => (
            <React.Fragment key={day}>
              <div className={`p-6 border-b border-r border-gray-100 flex flex-col items-center justify-center font-black text-xs transition-all ${day === currentDay ? 'bg-indigo-600 text-white shadow-inner' : 'text-gray-400'}`}>
                {day.substring(0, 3).toUpperCase()}
                {day === currentDay && <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
              </div>
              {DEFAULT_TIME_SLOTS.map(slot => {
                const entry = getEntryAt(day, slot.id);
                const isFocused = entry && isMySubject(entry.subject);
                const isSelected = entry && selectedIds.has(entry.id);
                const isSpecialSlot = slot.label === '12:00-12:50' || slot.label === '2:30-2:40';
                
                const shouldHide = entry && !isFocused && focusSubjects.length > 0;

                return (
                  <div key={`${day}-${slot.id}`} className={`border-b border-gray-100 group relative p-2 transition-all min-h-[120px] ${day === currentDay ? 'bg-indigo-50/20' : ''} ${isSpecialSlot ? 'bg-slate-50/30' : ''}`}>
                    {entry ? (
                      <div 
                        className={`h-full w-full rounded-2xl p-4 border-2 transition-all flex flex-col justify-between relative overflow-hidden ${entry.color} ${shouldHide ? 'opacity-20 blur-[2px] grayscale pointer-events-none' : 'shadow-sm ring-1 ring-white/50 hover:scale-[1.02] cursor-pointer hover:shadow-xl hover:shadow-indigo-100/30'} ${isSelected ? 'ring-4 ring-indigo-600 border-indigo-600 !bg-indigo-50 shadow-2xl scale-[1.02]' : ''}`} 
                        onClick={() => !shouldHide && handleCellClick(entry)}
                      >
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-200">
                             <i className="fas fa-check text-[10px]"></i>
                          </div>
                        )}
                        
                        {isFocused && !isSelected && (
                          <div className="absolute -top-6 -right-6 w-12 h-12 bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm">
                             <i className="fas fa-star text-[8px] text-indigo-700 mt-5 mr-5"></i>
                          </div>
                        )}
                        
                        <div>
                          <h4 className={`font-black text-[11px] leading-tight mb-2 tracking-tight uppercase ${isSelected ? 'text-indigo-900' : ''}`}>{entry.subject}</h4>
                          <div className={`flex flex-col gap-1.5 text-[9px] font-black opacity-70 ${isSelected ? 'text-indigo-700' : ''}`}>
                            <span className="flex items-center gap-1.5"><i className="fas fa-location-dot"></i>{entry.classroom}</span>
                            {entry.batch && <span className="flex items-center gap-1.5"><i className="fas fa-users-viewfinder"></i>{entry.batch}</span>}
                          </div>
                        </div>

                        {!shouldHide && !isSelectionMode && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              if(confirm('Delete this entry?')) onDelete(entry.id);
                            }}
                            className="self-end opacity-0 group-hover:opacity-100 bg-white/60 hover:bg-rose-500 hover:text-white p-1.5 rounded-xl transition-all text-[10px] shadow-sm border border-white/40"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        )}
                      </div>
                    ) : (
                      isSpecialSlot ? (
                         <div className="h-full w-full flex items-center justify-center opacity-10">
                            <span className="text-[10px] font-black tracking-[0.5em] uppercase rotate-90">{slot.label === '12:00-12:50' ? 'LUNCH' : 'BREAK'}</span>
                         </div>
                      ) : (
                        <div className="h-full w-full rounded-2xl border-2 border-dashed border-gray-100 group-hover:border-indigo-200 group-hover:bg-indigo-50/30 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                          <i className="fas fa-plus text-indigo-300"></i>
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimetableGrid;
