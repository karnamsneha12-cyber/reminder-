
import { StorageKey, ClassEntry, NotificationItem, User } from '../types';

const INITIAL_TIMETABLE: ClassEntry[] = [
  // Monday
  { id: 'm1', day: 'Monday', slotId: 's1', subject: 'Weekly Test', classroom: 'TBD', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { id: 'm2', day: 'Monday', slotId: 's2', subject: 'Weekly Test', classroom: 'TBD', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { id: 'm3', day: 'Monday', slotId: 's3', subject: 'MEFA', classroom: 'Room 1', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'm4', day: 'Monday', slotId: 's5', subject: 'DLCO', classroom: 'Room 2', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'm5', day: 'Monday', slotId: 's6', subject: 'ML', classroom: 'Room 3', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { id: 'm6', day: 'Monday', slotId: 's8', subject: 'P&S', classroom: 'Room 4', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'm7', day: 'Monday', slotId: 's9', subject: 'LIBRARY', classroom: 'Library', color: 'bg-gray-100 text-gray-800 border-gray-200' },

  // Tuesday
  { id: 't1', day: 'Tuesday', slotId: 's1', subject: 'ML Lab(C22)', classroom: 'C22', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { id: 't2', day: 'Tuesday', slotId: 's2', subject: 'ML Lab(C22)', classroom: 'C22', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { id: 't3', day: 'Tuesday', slotId: 's3', subject: 'ML Lab(C22)', classroom: 'C22', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { id: 't4', day: 'Tuesday', slotId: 's5', subject: 'DLCO', classroom: 'Room 2', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 't5', day: 'Tuesday', slotId: 's6', subject: 'DBMS', classroom: 'Room 5', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 't6', day: 'Tuesday', slotId: 's8', subject: 'ML', classroom: 'Room 3', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { id: 't7', day: 'Tuesday', slotId: 's9', subject: 'COUNSELING', classroom: 'Counseling Room', color: 'bg-gray-100 text-gray-800 border-gray-200' },

  // Wednesday
  { id: 'w1', day: 'Wednesday', slotId: 's1', subject: 'FSD-1 Lab(C22)', classroom: 'C22', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'w2', day: 'Wednesday', slotId: 's2', subject: 'FSD-1 Lab(C22)', classroom: 'C22', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'w3', day: 'Wednesday', slotId: 's3', subject: 'FSD-1 Lab(C22)', classroom: 'C22', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'w4', day: 'Wednesday', slotId: 's5', subject: 'MEFA', classroom: 'Room 1', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'w5', day: 'Wednesday', slotId: 's6', subject: 'DBMS', classroom: 'Room 5', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'w6', day: 'Wednesday', slotId: 's8', subject: 'P&S', classroom: 'Room 4', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'w7', day: 'Wednesday', slotId: 's9', subject: 'DLCO', classroom: 'Room 2', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },

  // Thursday
  { id: 'th1', day: 'Thursday', slotId: 's1', subject: 'DLCO', classroom: 'Room 2', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'th2', day: 'Thursday', slotId: 's2', subject: 'DBMS', classroom: 'Room 5', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'th3', day: 'Thursday', slotId: 's3', subject: 'MEFA', classroom: 'Room 1', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'th4', day: 'Thursday', slotId: 's5', subject: 'DBMS', classroom: 'Room 5', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'th5', day: 'Thursday', slotId: 's6', subject: 'DT&I Lab(B02)', classroom: 'B02', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'th6', day: 'Thursday', slotId: 's8', subject: 'DT&I Lab(B02)', classroom: 'B02', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'th7', day: 'Thursday', slotId: 's9', subject: 'DT&I Lab(B02)', classroom: 'B02', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },

  // Friday
  { id: 'f1', day: 'Friday', slotId: 's1', subject: 'DBMS Lab(B16)', classroom: 'B16', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  { id: 'f2', day: 'Friday', slotId: 's2', subject: 'DBMS Lab(B16)', classroom: 'B16', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  { id: 'f3', day: 'Friday', slotId: 's3', subject: 'DBMS Lab(B16)', classroom: 'B16', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  { id: 'f4', day: 'Friday', slotId: 's5', subject: 'P&S', classroom: 'Room 4', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'f5', day: 'Friday', slotId: 's6', subject: 'ML', classroom: 'Room 3', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { id: 'f6', day: 'Friday', slotId: 's8', subject: 'ML', classroom: 'Room 3', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { id: 'f7', day: 'Friday', slotId: 's9', subject: 'MEFA', classroom: 'Room 1', color: 'bg-blue-100 text-blue-800 border-blue-200' },

  // Saturday
  { id: 'sat1', day: 'Saturday', slotId: 's1', subject: 'ML', classroom: 'Room 3', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { id: 'sat2', day: 'Saturday', slotId: 's2', subject: 'DLCO', classroom: 'Room 2', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'sat3', day: 'Saturday', slotId: 's3', subject: 'P&S', classroom: 'Room 4', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'sat4', day: 'Saturday', slotId: 's5', subject: 'MEFA', classroom: 'Room 1', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'sat5', day: 'Saturday', slotId: 's6', subject: 'P&S', classroom: 'Room 4', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { id: 'sat6', day: 'Saturday', slotId: 's8', subject: 'DBMS', classroom: 'Room 5', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'sat7', day: 'Saturday', slotId: 's9', subject: 'SPORTS', classroom: 'Ground', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
];

export const saveTimetable = (entries: ClassEntry[]) => {
  localStorage.setItem(StorageKey.TIMETABLE, JSON.stringify(entries));
};

export const getTimetable = (): ClassEntry[] => {
  const data = localStorage.getItem(StorageKey.TIMETABLE);
  return data ? JSON.parse(data) : INITIAL_TIMETABLE;
};

export const saveSubjects = (subjects: string[]) => {
  localStorage.setItem(StorageKey.SUBJECTS, JSON.stringify(subjects));
};

export const getSubjects = (): string[] => {
  const data = localStorage.getItem(StorageKey.SUBJECTS);
  if (data) return JSON.parse(data);
  const subjects = Array.from(new Set(INITIAL_TIMETABLE.map(e => e.subject))).sort();
  return subjects.length > 0 ? subjects : ['MEFA', 'DLCO', 'ML', 'DBMS', 'P&S'];
};

export const saveUser = (user: User) => {
  localStorage.setItem(StorageKey.USER, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(StorageKey.USER);
  return data ? JSON.parse(data) : null;
};

export const logoutUser = () => {
  localStorage.removeItem(StorageKey.USER);
};

export const saveNotifications = (notifications: NotificationItem[]) => {
  localStorage.setItem(StorageKey.NOTIFICATIONS, JSON.stringify(notifications));
};

export const getNotifications = (): NotificationItem[] => {
  const data = localStorage.getItem(StorageKey.NOTIFICATIONS);
  return data ? JSON.parse(data) : [];
};
