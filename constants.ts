
import { DayOfWeek, TimeSlot } from './types';

export const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const DEFAULT_TIME_SLOTS: TimeSlot[] = [
  { id: 's1', startTime: '09:20', endTime: '10:20', label: '9:20-10:20' },
  { id: 's2', startTime: '10:20', endTime: '11:10', label: '10:20-11:10' },
  { id: 's3', startTime: '11:10', endTime: '12:00', label: '11:10-12:00' },
  { id: 's4', startTime: '12:00', endTime: '12:50', label: '12:00-12:50' }, // LUNCH
  { id: 's5', startTime: '12:50', endTime: '13:40', label: '12:50-1:40' },
  { id: 's6', startTime: '13:40', endTime: '14:30', label: '1:40-2:30' },
  { id: 's7', startTime: '14:30', endTime: '14:40', label: '2:30-2:40' }, // BREAK
  { id: 's8', startTime: '14:40', endTime: '15:30', label: '2:40-3:30' },
  { id: 's9', startTime: '15:30', endTime: '16:20', label: '3:30-4:20' },
];

export const SUBJECT_COLORS = [
  'bg-blue-100 text-blue-800 border-blue-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-violet-100 text-violet-800 border-violet-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-rose-100 text-rose-800 border-rose-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
  'bg-orange-100 text-orange-800 border-orange-200',
];
