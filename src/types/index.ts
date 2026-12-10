export type UserRole = 'PARENT' | 'MUALLIM' | 'SADHR_MUALLIM';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  phone: string;
  avatar?: string;
  madrasaName: string;
}

export interface ParentUser extends User {
  role: 'PARENT';
  studentIds: string[];
}

export interface MuallimUser extends User {
  role: 'MUALLIM';
  assignedClasses: string[]; // e.g. ["5A", "4B"]
  designation: string; // e.g. "Senior Usthad / Quran Instructor"
}
export type TeacherUser = MuallimUser;

export interface SadhrMuallimUser extends User {
  role: 'SADHR_MUALLIM';
  designation: string; // e.g. "Sadhr Muallim (Sadhr Mudarris) & Class 7 Mentor"
  assignedClasses: string[]; // e.g. ["7", "6"]
}
export type AdminUser = SadhrMuallimUser;

export type Gender = 'MALE' | 'FEMALE';
export type StudentStatus = 'ACTIVE' | 'INACTIVE';

export interface Student {
  id: string;
  admissionNo: string;
  rollNumber?: number | null;
  name: string;
  malayalamName?: string;
  gender: Gender;
  dob: string;
  class: string; // e.g. "5"
  division?: string; // Optional legacy division
  parentId: string;
  parentName: string;
  parentPhone: string;
  assignedTeacherId: string;
  teacherName: string;
  admissionDate: string;
  status: StudentStatus;
  avatar?: string;
  address?: string;
  bloodGroup?: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LEAVE' | 'HOLIDAY';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
  markedByTeacherId: string;
}

export interface MonthlyAttendanceBacklogRecord {
  id?: string;
  _id?: string;
  studentId: any;
  classId: string;
  year: number;
  month: number;
  monthName?: string;
  totalWorkingDays: number;
  attendedDays: number;
}

export interface SaveMonthlyBacklogPayload {
  classId: string;
  year: number;
  month: number;
  monthName?: string;
  totalWorkingDays: number;
  studentsData: Array<{
    studentId: string;
    attendedDays: number;
  }>;
}

export interface StudentAttendanceCardStat {
  studentId: string;
  currentMonth: string; // e.g. "21/24"
  prevMonths: string;   // e.g. "22/25"
  totalAttendance: string; // e.g. "43/49"
  currentMonthPercent?: number;
  prevMonthsPercent?: number;
  totalPercent?: number;
  currentAttended?: number;
  currentWorking?: number;
  prevAttended?: number;
  prevWorking?: number;
  totalAttended?: number;
  totalWorking?: number;
}

export type SubjectName =
  | 'Quran'
  | 'Hifz'
  | 'Tajweed'
  | 'Arabic'
  | 'Islamic Studies'
  | 'Fiqh'
  | 'Akhlaq';

export type ExamTerm = 'Half Yearly' | 'Annual';

export interface AcademicAssessment {
  id: string;
  studentId: string;
  classId?: string;
  subject: SubjectName | string;
  subjectId?: string;
  examTerm: ExamTerm | string;
  date: string;
  maxMarks: number;
  obtainedMarks: number;
  grade: 'A++' | 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | string;
  remarks?: string;
  teacherId: string;
}

export type TajweedLevel = 'Beginner' | 'Developing' | 'Good' | 'Proficient' | 'Mastery';
export type LessonStatus = 'In Progress' | 'Completed' | 'Revision Needed';

export interface QuranProgress {
  id: string;
  studentId: string;
  currentSurahNumber: number;
  currentSurahName: string;
  currentAyahStart: number;
  currentAyahEnd: number;
  hifzSurahsCount: number; // Completed surahs
  sabaqLesson: string; // e.g. "Surah Al-Mulk: 1-10"
  sabaqiRevision: string; // e.g. "Surah Al-Waqi'ah"
  manzilRevision: string; // e.g. "Juz 29"
  tajweedLevel: TajweedLevel;
  mistakesCount: number; // e.g. 1
  lessonStatus: LessonStatus;
  lastUpdated: string;
  teacherRemarks?: string;
  teacherId: string;
}

export type AkhlaqCategory =
  | 'Discipline'
  | 'Respect'
  | 'Cleanliness'
  | 'Cooperation'
  | 'Responsibility'
  | 'Participation'
  | string;

export type AkhlaqLevel =
  | 'Needs Attention'
  | 'Developing'
  | 'Good'
  | 'Very Good'
  | 'Excellent';

export interface AkhlaqScore {
  category: string;
  categoryMalayalam: string;
  level: AkhlaqLevel;
  score: number; // e.g. 5, 10, etc.
  maxScore?: number; // e.g. 5, 10, 20, 25, 50, 100
  remarks?: string;
  practicalSubjectId?: string;
}

export interface AkhlaqRecord {
  id: string;
  studentId: string;
  evaluatedDate: string;
  overallScore: number; // percentage, e.g. 90
  scores: Record<string, AkhlaqScore>;
  teacherRemarks?: string;
  teacherId: string;
  term?: string;
  month?: string;
  year?: number;
  monthNumber?: number;
}

export type AchievementCategory =
  | 'Weekly Hifz Completion'
  | 'Monthly Practical Score Topper'
  | 'Monthly Attendance Topper';

export interface Achievement {
  id: string;
  studentId: string;
  title: string;
  titleMalayalam?: string;
  category: AchievementCategory;
  description: string;
  badgeIcon: string;
  date: string;
  awardedByTeacherName: string;
}

export interface TeacherRemark {
  id: string;
  studentId: string;
  teacherId: string;
  teacherName: string;
  category: 'Quran' | 'Studies' | 'Attendance' | 'Akhlaq' | 'General';
  remark: string;
  date: string;
  isImportant?: boolean;
}

export interface StudentGoal {
  id: string;
  studentId: string;
  title: string;
  category: 'Quran' | 'Tajweed' | 'Attendance' | 'Academic' | 'Akhlaq';
  targetDate: string;
  status: 'In Progress' | 'Achieved';
  progressPercentage: number;
}

export interface StudentSummary {
  student: Student;
  overallProgress: number; // e.g. 86
  quranProgress: number;   // e.g. 91
  studiesProgress: number; // e.g. 86
  attendancePercentage: number; // e.g. 94
  akhlaqScore: number;     // e.g. 90
  latestRemark?: TeacherRemark;
  latestAchievement?: Achievement;
  activeGoals: StudentGoal[];
}

export interface Notification {
  id: string;
  userId: string; // Or studentId for parents
  title: string;
  message: string;
  category: 'ATTENDANCE' | 'QURAN' | 'REMARK' | 'ACHIEVEMENT' | 'ANNOUNCEMENT' | 'ASSESSMENT';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  targetAudience: 'ALL' | 'PARENTS' | 'TEACHERS';
  authorName: string;
  important: boolean;
}

export interface ClassInfo {
  id: string;
  name: string; // e.g. "Class 5"
  division?: string;
  classTeacherId: string;
  classTeacherName: string;
  studentCount: number;
  averageProgress: number;
}

export type MadrasaDay = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimetablePeriod {
  id: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subject: SubjectName | string;
  subjectMalayalam: string;
  teacherName: string;
  room: string;
  notes?: string;
}

export type MuallimShiftId = 'SHIFT_1' | 'SHIFT_2' | 'SHIFT_3';
export type MuallimAttendanceStatusType = 'PRESENT' | 'CL' | 'DL' | 'HPL' | 'LLP' | 'HOLIDAY';

export interface MuallimAttendanceRecord {
  id: string;
  userId: string;
  date: string;
  shiftId: MuallimShiftId;
  status: MuallimAttendanceStatusType;
  remarks?: string;
  holidayReason?: string | null;
  markedBy?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface MuallimDayRecord {
  dateStr: string;
  dayNumber: number;
  dayName: string;
  shift1: string;
  shift2: string;
  shift3: string;
  shift1Reason?: string | null;
  shift2Reason?: string | null;
  shift3Reason?: string | null;
  summary: string;
}

export interface MuallimMonthlyStats {
  totalScheduledShifts: number;
  presentShifts: number;
  clShifts: number;
  dlShifts?: number;
  hplShifts: number;
  llpShifts: number;
  holidayShifts: number;
  notRecordedShifts: number;
  presentDayEquivalent: number;
  clDayEquivalent: number;
  dlDayEquivalent?: number;
  hplDayEquivalent: number;
  llpDayEquivalent: number;
  holidayDayEquivalent: number;
  attendancePercentage: number;
  cumulativeClShifts?: number;
  cumulativeDlShifts?: number;
  cumulativeHplShifts?: number;
  cumulativeLlpShifts?: number;
  cumulativeClDayEquivalent?: number;
  cumulativeDlDayEquivalent?: number;
  cumulativeHplDayEquivalent?: number;
  cumulativeLlpDayEquivalent?: number;
}

export interface MuallimMonthlySummary {
  muallim: TeacherUser;
  stats: MuallimMonthlyStats;
  dailyRecords: MuallimDayRecord[];
}

export interface MyAttendanceData {
  year: number;
  month: number;
  monthName: string;
  daysInMonth: number;
  markedDatesCount: number;
  muallim: TeacherUser;
  stats: MuallimMonthlyStats;
  dailyRecords: MuallimDayRecord[];
}

