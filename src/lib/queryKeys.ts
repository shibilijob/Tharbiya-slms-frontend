import { queryClient } from './queryClient';

export const queryKeys = {
  classes: {
    all: ['classes'] as const,
    sadhr: () => ['classes', 'sadhr'] as const,
    accessList: (userId?: string, role?: string) => ['classes', 'accessList', userId || '', role || ''] as const,
  },
  faculty: {
    all: ['faculty'] as const,
    sadhr: () => ['faculty', 'sadhr'] as const,
  },
  parents: {
    all: ['parents'] as const,
    sadhr: () => ['parents', 'sadhr'] as const,
  },
  students: {
    all: ['students'] as const,
    roster: (classId: string) => ['students', 'roster', classId] as const,
    paginated: (filters: { page?: number; limit?: number; classId?: string; status?: string; search?: string }) =>
      ['students', 'paginated', filters] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    sadhrStats: () => ['dashboard', 'sadhrStats'] as const,
    muallimStats: (userId?: string, classId?: string) =>
      ['dashboard', 'muallimStats', userId || '', classId || 'ALL'] as const,
  },
  attendance: {
    all: ['attendance'] as const,
    byClassDate: (classId: string, date: string) => ['attendance', 'byClassDate', classId, date] as const,
    classStats: (classId: string, date?: string) => ['attendance', 'classStats', classId, date || 'current'] as const,
    studentDetail: (studentId: string) => ['attendance', 'studentDetail', studentId] as const,
    backlog: (classId: string, year?: number, month?: number) =>
      ['attendance', 'backlog', classId, year || 'all', month || 'all'] as const,
  },
  assessments: {
    all: ['assessments'] as const,
    byClass: (classId?: string) => ['assessments', 'byClass', classId || 'ALL'] as const,
  },
  subjects: {
    all: ['subjects'] as const,
    byClass: (classId: string) => ['subjects', 'byClass', classId] as const,
  },
  timetable: {
    all: ['timetable'] as const,
    byClass: (classId: string) => ['timetable', 'byClass', classId] as const,
  },
  hifz: {
    all: ['hifz'] as const,
    targets: (classId?: string) => ['hifz', 'targets', classId || 'ALL'] as const,
    records: (params?: { targetId?: string; classId?: string; studentId?: string; date?: string }) =>
      ['hifz', 'records', params || {}] as const,
  },
  practical: {
    all: ['practical'] as const,
    criteria: (classId: string) => ['practical', 'criteria', classId] as const,
    scores: (classId: string, subjectId: string, year: number, month: number) =>
      ['practical', 'scores', classId, subjectId || 'ALL', year, month] as const,
    history: (studentId: string) => ['practical', 'history', studentId] as const,
  },
  muallimAttendance: {
    all: ['muallimAttendance'] as const,
    daily: (date: string) => ['muallimAttendance', 'daily', date] as const,
    monthly: (year: number, month: number) => ['muallimAttendance', 'monthly', year, month] as const,
  },
  myAttendance: {
    all: ['myAttendance'] as const,
    monthly: (year: number, month: number) => ['myAttendance', 'monthly', year, month] as const,
  },
  parent: {
    all: ['parent'] as const,
    timetable: (studentId: string) => ['parent', 'timetable', studentId] as const,
    practical: (studentId: string) => ['parent', 'practical', studentId] as const,
    hifz: (studentId: string) => ['parent', 'hifz', studentId] as const,
    backlog: (studentId: string) => ['parent', 'backlog', studentId] as const,
  },
} as const;

export const invalidateStudentCaches = () => {
  void queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.classes.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.parents.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
};

export const invalidateClassCaches = () => {
  void queryClient.invalidateQueries({ queryKey: queryKeys.classes.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.faculty.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
};

export const invalidateAttendanceCaches = () => {
  void queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.parent.all });
};
