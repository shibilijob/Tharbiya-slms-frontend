import {
  AttendanceRecord,
  AttendanceStatus,
  MonthlyAttendanceBacklogRecord,
  SaveMonthlyBacklogPayload,
  StudentAttendanceCardStat,
} from '../types';
import { api } from '../lib/axios';
import { useStudentStore } from '../stores/studentStore';

/**
 * Maps raw backend Attendance document to frontend AttendanceRecord.
 * Enforces mapping:
 * - PRESENT / legacy LATE -> PRESENT
 * - EXCUSED / LEAVE -> LEAVE
 * - UNEXCUSED / ABSENT -> ABSENT
 * - HOLIDAY -> HOLIDAY
 */
function mapApiRecordToAttendanceRecord(r: any): AttendanceRecord {
  const dateStr =
    typeof r.date === 'string'
      ? r.date.split('T')[0]
      : new Date(r.date).toISOString().split('T')[0];

  let status: AttendanceStatus = 'PRESENT';
  if (r.status === 'EXCUSED' || r.status === 'LEAVE') {
    status = 'LEAVE';
  } else if (r.status === 'UNEXCUSED' || r.status === 'ABSENT') {
    status = 'ABSENT';
  } else if (r.status === 'HOLIDAY') {
    status = 'HOLIDAY';
  } else {
    status = 'PRESENT';
  }

  return {
    id: r._id?.toString() || r.id,
    studentId: r.studentId?._id?.toString() || r.studentId?.toString() || r.studentId,
    date: dateStr,
    status,
    remarks: r.remark || r.remarks || '',
    markedByTeacherId: r.markedById?._id?.toString() || r.markedById?.toString() || r.markedById || '',
  };
}

export const attendanceService = {
  /**
   * Fetch all attendance records for the authenticated user/context directly from MongoDB.
   */
  async getAll(): Promise<AttendanceRecord[]> {
    try {
      const res = await api.get('/attendance');
      const rawRecords =
        res.data?.records ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);

      if (Array.isArray(rawRecords)) {
        return rawRecords.map(mapApiRecordToAttendanceRecord);
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch attendance records from server:', err);
      throw err;
    }
  },

  /**
   * Fetch attendance history for a single student from MongoDB.
   */
  async getByStudent(studentId: string): Promise<AttendanceRecord[]> {
    const details = await this.getStudentAttendanceDetails(studentId);
    return details.records;
  },

  /**
   * Fetch complete attendance history (daily records, monthly backlogs, summary) for a single student.
   */
  async getStudentAttendanceDetails(studentId: string): Promise<{
    records: AttendanceRecord[];
    backlogs: MonthlyAttendanceBacklogRecord[];
    summary?: any;
  }> {
    try {
      const res: any = await api.get(`/attendance/student/${studentId}`);
      const rawList =
        res.records ||
        res.data?.records ||
        (Array.isArray(res.data) ? res.data : []);
      const rawBacklogs =
        res.backlogs ||
        res.data?.backlogs ||
        [];
      const summary = res.summary || res.data?.summary;

      return {
        records: Array.isArray(rawList) ? rawList.map(mapApiRecordToAttendanceRecord) : [],
        backlogs: Array.isArray(rawBacklogs)
          ? rawBacklogs.map((b: any) => ({
              id: b.id || b._id?.toString?.() || `${b.year}-${b.month}`,
              studentId: String(b.studentId || studentId),
              classId: String(b.classId || ''),
              year: Number(b.year),
              month: Number(b.month),
              monthName: b.monthName,
              totalWorkingDays: Number(b.totalWorkingDays) || 0,
              attendedDays: Number(b.attendedDays) || 0,
            }))
          : [],
        summary,
      };
    } catch (err) {
      console.error(`Failed to fetch attendance details for student ${studentId}:`, err);
      throw err;
    }
  },

  /**
   * Fetch attendance for a specific class and date from MongoDB.
   */
  async getByDateAndClass(
    date: string,
    studentIds?: string[],
    classId?: string
  ): Promise<AttendanceRecord[]> {
    try {
      const url = classId
        ? `/attendance/class/${classId}?date=${date}`
        : `/attendance?date=${date}`;

      const res = await api.get(url);
      const rawList =
        res.data?.records ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);

      if (Array.isArray(rawList)) {
        const mapped = rawList.map(mapApiRecordToAttendanceRecord);
        if (studentIds && studentIds.length > 0) {
          return mapped.filter((r) => studentIds.includes(r.studentId));
        }
        return mapped;
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch attendance by date and class:', err);
      throw err;
    }
  },

  /**
   * Mark attendance for a single student.
   * Dispatches to batchMarkAttendance to ensure uniform backend persistence.
   */
  async markAttendance(
    studentId: string,
    date: string,
    status: AttendanceStatus,
    teacherId: string,
    remarks?: string,
    classId?: string
  ): Promise<AttendanceRecord> {
    const records = await this.batchMarkAttendance(
      [{ studentId, date, status, remarks }],
      teacherId,
      classId
    );
    if (!records || records.length === 0) {
      throw new Error('No attendance record returned from server');
    }
    return records[0];
  },

  /**
   * Batch mark attendance for multiple students.
   * Ensures MongoDB is the single source of truth without localStorage caching.
   */
  async batchMarkAttendance(
    updates: Array<{ studentId: string; date: string; status: AttendanceStatus; remarks?: string }>,
    _teacherId: string,
    classId?: string
  ): Promise<AttendanceRecord[]> {
    if (!updates || updates.length === 0) {
      return [];
    }

    // Resolve classId if not explicitly provided
    let targetClassId = classId;
    if (!targetClassId) {
      const students = useStudentStore.getState().students;
      const firstStudent = students.find((s) => s.id === updates[0].studentId);
      targetClassId = firstStudent?.class;
    }

    if (!targetClassId) {
      throw new Error('Class ID is required to mark attendance');
    }

    const date = updates[0].date;
    const response = await api.post('/attendance/mark', {
      classId: targetClassId,
      date,
      records: updates.map((u) => ({
        studentId: u.studentId,
        status: u.status,
        remark: u.remarks,
      })),
    });

    const rawRecords =
      response.data?.records ||
      response.data?.data?.records ||
      response.data?.data;

    if (Array.isArray(rawRecords) && rawRecords.length > 0) {
      return rawRecords.map(mapApiRecordToAttendanceRecord);
    }

    // If backend confirmed success without returning full records, query confirmed records from MongoDB
    const verified = await this.getByDateAndClass(
      date,
      updates.map((u) => u.studentId),
      targetClassId
    );
    return verified;
  },

  /**
   * Save monthly attendance backlog entries for a class
   */
  async saveMonthlyBacklog(payload: SaveMonthlyBacklogPayload): Promise<any> {
    const res = await api.post('/attendance/backlog/save-month', payload);
    return res.data;
  },

  /**
   * Fetch existing monthly attendance backlog entries for a class
   */
  async fetchMonthlyBacklog(
    classId: string,
    year?: number,
    month?: number
  ): Promise<MonthlyAttendanceBacklogRecord[]> {
    const params: Record<string, any> = {};
    if (year) params.year = year;
    if (month) params.month = month;
    const res = await api.get(`/attendance/backlog/class/${classId}`, { params });
    return res.data?.records || res.data?.data || [];
  },

  /**
   * Fetch combined card badge statistics for a class (currentMonth, prevMonths, totalAttendance)
   */
  async fetchClassAttendanceStats(
    classId: string,
    date?: string
  ): Promise<Record<string, StudentAttendanceCardStat>> {
    const params: Record<string, any> = {};
    if (date) params.date = date;
    const res: any = await api.get(`/attendance/stats/class/${classId}`, { params });
    // api.get already unwraps axios res.data. Backend returns { success: true, data: stats, stats: stats }
    const stats = (res && typeof res === 'object' && res.stats && typeof res.stats === 'object')
      ? res.stats
      : (res && typeof res === 'object' && res.data && typeof res.data === 'object')
      ? res.data
      : (res && typeof res === 'object')
      ? res
      : {};
    return stats;
  },
};

