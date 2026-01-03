
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimeSlot {
  id: string;
  startTime: string; // HH:mm (24h format)
  endTime: string;   // HH:mm (24h format)
  label: string;     // e.g. "9.20-10.20"
}

export interface ClassEntry {
  id: string;
  day: DayOfWeek;
  slotId: string;
  subject: string;
  classroom: string;
  batch?: string;
  color: string;
}

export interface User {
  name: string;
  isLoggedIn: boolean;
  selectedSubjects: string[];
}

export type NotificationType = 'reminder' | 'system' | 'update';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string; // Stored as ISO string for easy persistence
  isRead: boolean;
  type: NotificationType;
}

export enum StorageKey {
  TIMETABLE = 'faculty_timetable_data',
  SUBJECTS = 'faculty_subjects_data',
  USER = 'faculty_user_session',
  NOTIFICATIONS = 'faculty_notifications_history'
}
