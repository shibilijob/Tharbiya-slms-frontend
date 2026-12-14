import { create } from 'zustand';
import { classService, ClassItem, TeacherOption, CreateClassPayload } from '../services/classService';
import { queryClient, STALE_TIMES } from '../lib/queryClient';
import { invalidateClassCaches, queryKeys } from '../lib/queryKeys';

// Natural sort helper: "Class 1", "Class 2" ... "Class 10"
const sortClassesInOrder = (list: ClassItem[]): ClassItem[] => {
  return [...list].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
  );
};

export const fetchAndSyncSadhrClasses = async (): Promise<ClassItem[]> => {
  const sorted = sortClassesInOrder(await classService.getAll());
  useClassStore.setState({ classes: sorted, isLoading: false, error: null });
  return sorted;
};

interface ClassState {
  classes: ClassItem[];
  teachersList: TeacherOption[];
  teacherAssignedClasses: string[];
  selectedClass: string;
  isLoading: boolean;
  error: string | null;

  // Actions
  setSelectedClass: (cls: string) => void;
  fetchClasses: () => Promise<ClassItem[]>;
  fetchTeachersList: () => Promise<TeacherOption[]>;
  fetchAssignedClassesForTeacher: (user: any) => Promise<string[]>;
  createClass: (payload: CreateClassPayload) => Promise<any>;
  updateClass: (id: string, payload: Partial<CreateClassPayload>) => Promise<any>;
  deleteClass: (id: string) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

export const useClassStore = create<ClassState>((set, get) => ({
  classes: [],
  teachersList: [],
  teacherAssignedClasses: [],
  selectedClass: '',
  isLoading: false,
  error: null,

  setSelectedClass: (selectedClass: string) => {
    set({ selectedClass });
  },

  clearError: () => {
    set({ error: null });
  },

  fetchClasses: async () => {
    const hadCached = get().classes.length > 0;
    if (!hadCached) set({ isLoading: true, error: null });
    try {
      const sorted = await queryClient.fetchQuery({
        queryKey: queryKeys.classes.sadhr(),
        queryFn: fetchAndSyncSadhrClasses,
        staleTime: STALE_TIMES.REFERENCE,
      });
      set({ classes: sorted, isLoading: false });
      return sorted;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to load classes';
      set({ error: msg, isLoading: false });
      return get().classes;
    }
  },

  fetchTeachersList: async () => {
    try {
      const teachers = await queryClient.fetchQuery({
        queryKey: [...queryKeys.faculty.sadhr(), 'options'],
        queryFn: () => classService.getTeachersList(),
        staleTime: STALE_TIMES.REFERENCE,
      });
      set({ teachersList: teachers });
      return teachers;
    } catch (err: any) {
      console.error('Failed to load teachers list for classes:', err);
      return get().teachersList;
    }
  },

  fetchAssignedClassesForTeacher: async (user: any) => {
    try {
      const accessItems = await queryClient.fetchQuery({
        queryKey: queryKeys.classes.accessList(user?.id, user?.role),
        queryFn: () => classService.getClassAccessList(),
        staleTime: STALE_TIMES.REFERENCE,
      });
      const assigned = accessItems
        .map((c) => String(c.name || '').replace(/^Class\s*/i, '').trim())
        .filter(Boolean);
      set((state) => ({
        teacherAssignedClasses: assigned,
        selectedClass: assigned.includes(state.selectedClass) ? state.selectedClass : (assigned[0] || ''),
      }));
      return assigned;
    } catch (err) {
      console.warn('Could not query teacher assigned classes:', err);
      return get().teacherAssignedClasses;
    }
  },

  createClass: async (payload: CreateClassPayload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await classService.create(payload);
      invalidateClassCaches();
      await get().fetchClasses();
      return res;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create class';
      set({ error: msg, isLoading: false });
      throw err;
    }
  },

  updateClass: async (id: string, payload: Partial<CreateClassPayload>) => {
    set({ isLoading: true, error: null });
    try {
      const res = await classService.update(id, payload);
      invalidateClassCaches();
      await get().fetchClasses();
      return res;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update class';
      set({ error: msg, isLoading: false });
      throw err;
    }
  },

  deleteClass: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await classService.delete(id);
      invalidateClassCaches();
      set((state) => ({
        classes: state.classes.filter((c) => c.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete class';
      set({ error: msg, isLoading: false });
      throw err;
    }
  },

  reset: () => {
    set({
      classes: [],
      teachersList: [],
      teacherAssignedClasses: [],
      selectedClass: '',
      isLoading: false,
      error: null,
    });
  },
}));
