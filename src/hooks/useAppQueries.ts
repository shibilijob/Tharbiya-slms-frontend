import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/axios';
import { queryClient, STALE_TIMES } from '../lib/queryClient';
import { queryKeys } from '../lib/queryKeys';
import { ClassAccessItem, ClassItem, classService } from '../services/classService';
import { muallimService } from '../services/muallimService';
import { mapBackendStudentToFrontend, studentService } from '../services/studentService';
import { parentService } from '../services/parentService';
import { fetchAndSyncSadhrClasses, useClassStore } from '../stores/classStore';
import { MonthlyAttendanceBacklogRecord, Student, TeacherUser } from '../types';

export const EMPTY_CLASS_ACCESS: ClassAccessItem[] = [];
export const EMPTY_CLASS_NAMES: string[] = [];
export const EMPTY_STUDENTS: Student[] = [];
export const EMPTY_CLASS_ITEMS: ClassItem[] = [];
export const EMPTY_TEACHERS: TeacherUser[] = [];
export const EMPTY_PARENTS: SadhrParentRecord[] = [];
export const EMPTY_BACKLOGS: MonthlyAttendanceBacklogRecord[] = [];

export interface SadhrParentRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password?: string;
  role: 'PARENT';
  studentIds: string[];
  children?: {
    id: string;
    name: string;
    admissionNumber: string;
    className: string;
  }[];
  madrasaName?: string;
}

export interface SadhrDashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
}

const fetchAndSyncClassAccessList = async (): Promise<ClassAccessItem[]> => {
  const items = await classService.getClassAccessList();

  // Keep classStore.teacherAssignedClasses aligned without wiping existing items
  const cleaned = items
    .map((item) => String(item.name || '').replace(/^Class\s*/i, '').trim())
    .filter(Boolean);
  const current = useClassStore.getState().teacherAssignedClasses;
  if (
    cleaned.length !== current.length ||
    cleaned.some((c, i) => c !== current[i])
  ) {
    useClassStore.setState((state) => ({
      teacherAssignedClasses: cleaned,
      selectedClass: cleaned.includes(state.selectedClass) ? state.selectedClass : (cleaned[0] || ''),
    }));
  }

  return items;
};

export const fetchClassAccessListCached = (userId?: string, role?: string): Promise<ClassAccessItem[]> => {
  return queryClient.fetchQuery({
    queryKey: queryKeys.classes.accessList(userId, role),
    queryFn: fetchAndSyncClassAccessList,
    staleTime: STALE_TIMES.REFERENCE,
  });
};

export const fetchClassRosterMapped = async (classId: string, fallbackClassName?: string): Promise<Student[]> => {
  const response: any = await muallimService.getClassRoster(classId);
  const rows = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];
  return rows.map((row: any) => mapBackendStudentToFrontend(row, fallbackClassName));
};

export const fetchSadhrMuallimsList = async (): Promise<TeacherUser[]> => {
  const res = await api.get<any>('/sadhr/muallims');
  const rawData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
  if (!Array.isArray(rawData)) return [];
  return rawData.map((t: any) => ({
    id: t.id || t._id,
    name: t.name,
    phone: t.phone,
    email: t.email,
    role: t.role || 'MUALLIM',
    designation: t.designation || (t.role === 'SADHR_MUALLIM' ? 'Sadhr Muallim' : 'Muallim'),
    assignedClasses: t.assignedClasses || [],
    madrasaName: 'Darunnajath Mundambra',
  }));
};

export function useClassAccessListQuery(user?: { id?: string; role?: string } | null) {
  const query = useQuery({
    queryKey: queryKeys.classes.accessList(user?.id, user?.role),
    queryFn: fetchAndSyncClassAccessList,
    enabled: Boolean(user?.id && (user?.role === 'MUALLIM' || user?.role === 'SADHR_MUALLIM')),
    staleTime: STALE_TIMES.REFERENCE,
  });

  const teacherClasses = useMemo(
    () =>
      query.data
        ? query.data
            .map((item) => item.name.replace(/^Class\s*/i, '').trim())
            .filter(Boolean)
        : EMPTY_CLASS_NAMES,
    [query.data]
  );

  return {
    ...query,
    classAccessList: query.data ?? EMPTY_CLASS_ACCESS,
    teacherClasses,
  };
}

export function useClassRosterQuery(classId: string, enabled = true, fallbackClassName?: string) {
  return useQuery({
    queryKey: queryKeys.students.roster(classId),
    queryFn: () => fetchClassRosterMapped(classId, fallbackClassName),
    enabled: Boolean(classId) && enabled,
    staleTime: STALE_TIMES.ROSTER,
    placeholderData: keepPreviousData,
  });
}

export function useSadhrStatsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.dashboard.sadhrStats(),
    queryFn: async () => {
      const res = await api.get<SadhrDashboardStats>('/sadhr/stats');
      return res.data;
    },
    enabled,
    staleTime: STALE_TIMES.DASHBOARD,
    placeholderData: keepPreviousData,
  });
}

export function useSadhrClassesQuery(enabled = true) {
  return useQuery<ClassItem[]>({
    queryKey: queryKeys.classes.sadhr(),
    queryFn: fetchAndSyncSadhrClasses,
    enabled,
    staleTime: STALE_TIMES.REFERENCE,
    placeholderData: keepPreviousData,
  });
}

export function useSadhrMuallimsQuery(enabled = true) {
  return useQuery<TeacherUser[]>({
    queryKey: queryKeys.faculty.sadhr(),
    queryFn: fetchSadhrMuallimsList,
    enabled,
    staleTime: STALE_TIMES.REFERENCE,
    placeholderData: keepPreviousData,
  });
}

export function useSadhrParentsQuery(enabled = true) {
  return useQuery<SadhrParentRecord[]>({
    queryKey: queryKeys.parents.sadhr(),
    queryFn: async () => {
      const data = await parentService.getAllParents();
      if (!Array.isArray(data)) return [];
      return data.map((p: any) => ({
        id: p.id || p._id,
        name: p.name,
        phone: p.phone,
        email: p.email || '',
        password: p.password || '',
        role: 'PARENT' as const,
        studentIds: p.studentIds || [],
        children: p.children || [],
        madrasaName: 'Darunnajath Mundambra',
      }));
    },
    enabled,
    staleTime: STALE_TIMES.REFERENCE,
    placeholderData: keepPreviousData,
  });
}

export function useAllSadhrStudentsQuery(
  filters: { classId?: string; status?: string },
  enabled = true
) {
  return useQuery<Student[]>({
    queryKey: queryKeys.students.paginated({ ...filters, limit: 1000 }),
    queryFn: async () => {
      const fetchedStudents: Student[] = [];
      let page = 1;
      let hasNextPage = true;
      while (hasNextPage) {
        const result = await studentService.getPaginated({
          page,
          limit: 1000,
          classId: filters.classId,
          status: filters.status,
        });
        fetchedStudents.push(...result.students);
        hasNextPage = result.pagination.hasNextPage;
        page += 1;
      }
      return fetchedStudents;
    },
    enabled,
    staleTime: STALE_TIMES.ROSTER,
    placeholderData: keepPreviousData,
  });
}

export function useTeacherDashboardStatsQuery(
  userId: string | undefined,
  classContextId: string | undefined,
  enabled: boolean
) {
  return useQuery({
    queryKey: queryKeys.dashboard.muallimStats(userId, classContextId),
    queryFn: async () => {
      const response = await muallimService.getDashboard(classContextId);
      return response?.data || response;
    },
    enabled: Boolean(userId) && enabled,
    staleTime: STALE_TIMES.DASHBOARD,
    placeholderData: keepPreviousData,
  });
}

export function useTeacherClassAttendanceQuery(
  classId: string,
  date: string,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.attendance.byClassDate(classId, date),
    queryFn: () => muallimService.getClassAttendance(classId, date),
    enabled: Boolean(classId && date) && enabled,
    staleTime: STALE_TIMES.OPERATIONAL,
    placeholderData: keepPreviousData,
  });
}

export function useParentTimetableQuery(studentId?: string) {
  return useQuery({
    queryKey: queryKeys.parent.timetable(studentId || ''),
    queryFn: () => parentService.getChildTimetable(studentId!),
    enabled: Boolean(studentId),
    staleTime: STALE_TIMES.REFERENCE,
    placeholderData: keepPreviousData,
  });
}

export function useParentPracticalQuery(studentId?: string) {
  return useQuery({
    queryKey: queryKeys.parent.practical(studentId || ''),
    queryFn: () => parentService.getChildPractical(studentId!),
    enabled: Boolean(studentId),
    staleTime: STALE_TIMES.OPERATIONAL,
    placeholderData: keepPreviousData,
  });
}

export function useParentHifzQuery(studentId?: string) {
  return useQuery({
    queryKey: queryKeys.parent.hifz(studentId || ''),
    queryFn: () => parentService.getChildHifz(studentId!),
    enabled: Boolean(studentId),
    staleTime: STALE_TIMES.OPERATIONAL,
    placeholderData: keepPreviousData,
  });
}

export function useParentBacklogQuery(studentId?: string, enabled = true) {
  return useQuery<MonthlyAttendanceBacklogRecord[]>({
    queryKey: queryKeys.parent.backlog(studentId || ''),
    queryFn: async () => {
      const rows = await parentService.getChildAttendanceBacklog(studentId!);
      return Array.isArray(rows)
        ? rows.map((b: any) => ({
            id: b.id || b._id?.toString?.() || `${b.year}-${b.month}`,
            studentId: String(b.studentId || studentId || ''),
            classId: String(b.classId || ''),
            year: Number(b.year),
            month: Number(b.month),
            monthName: b.monthName,
            totalWorkingDays: Number(b.totalWorkingDays) || 0,
            attendedDays: Number(b.attendedDays) || 0,
            percentage: b.percentage,
          }))
        : [];
    },
    enabled: Boolean(studentId) && enabled,
    staleTime: STALE_TIMES.ROSTER,
  });
}

/** Lightweight prefetch helpers for layout navigation links */
export const prefetchAdminRoute = (path: string) => {
  if (path === '/admin/dashboard') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.dashboard.sadhrStats(),
      queryFn: async () => (await api.get<SadhrDashboardStats>('/sadhr/stats')).data,
      staleTime: STALE_TIMES.DASHBOARD,
    });
  }
  if (path === '/admin/classes' || path === '/admin/teachers' || path === '/admin/students') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.classes.sadhr(),
      queryFn: fetchAndSyncSadhrClasses,
      staleTime: STALE_TIMES.REFERENCE,
    });
  }
  if (path === '/admin/teachers' || path === '/admin/classes') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.faculty.sadhr(),
      queryFn: fetchSadhrMuallimsList,
      staleTime: STALE_TIMES.REFERENCE,
    });
  }
  if (path === '/admin/parents' || path === '/admin/students') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.parents.sadhr(),
      queryFn: async () => {
        const data = await parentService.getAllParents();
        return Array.isArray(data)
          ? data.map((p: any) => ({
              id: p.id || p._id,
              name: p.name,
              phone: p.phone,
              email: p.email || '',
              password: p.password || '',
              role: 'PARENT' as const,
              studentIds: p.studentIds || [],
              children: p.children || [],
              madrasaName: 'Darunnajath Mundambra',
            }))
          : [];
      },
      staleTime: STALE_TIMES.REFERENCE,
    });
  }
};

export const prefetchTeacherRoute = (path: string, classId?: string) => {
  if (!classId) return;
  if (path.startsWith('/teacher/students') || path.startsWith('/teacher/attendance') || path.startsWith('/teacher/akhlaq-remarks')) {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.students.roster(classId),
      queryFn: () => fetchClassRosterMapped(classId),
      staleTime: STALE_TIMES.ROSTER,
    });
  }
  if (path.startsWith('/teacher/my-attendance')) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    void queryClient.prefetchQuery({
      queryKey: queryKeys.myAttendance.monthly(y, m),
      queryFn: () => import('../services/myAttendanceService').then(({ myAttendanceService }) => myAttendanceService.getMyAttendance(y, m)),
      staleTime: STALE_TIMES.OPERATIONAL,
    });
  }
};

export const prefetchParentRoute = (path: string, studentId?: string) => {
  if (!studentId) return;
  if (path === '/parent/quran') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.parent.hifz(studentId),
      queryFn: () => parentService.getChildHifz(studentId),
      staleTime: STALE_TIMES.OPERATIONAL,
    });
  } else if (path === '/parent/akhlaq') {
    void queryClient.prefetchQuery({
      queryKey: queryKeys.parent.practical(studentId),
      queryFn: () => parentService.getChildPractical(studentId),
      staleTime: STALE_TIMES.OPERATIONAL,
    });
  }
};
