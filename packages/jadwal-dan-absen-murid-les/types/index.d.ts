// Public types of @chalidade/jadwal-dan-absen-murid-les. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Present, excused, absent without notice, day off. */
export type Status = 'hadir' | 'izin' | 'alpa' | 'libur';
export interface Slot {
    day: number;
    time: string;
}
export interface Student {
    id: string;
    name: string;
    subject: string;
    phone: string;
    fee: number;
    slots: Slot[];
    /** Sessions paid for, summed over every top-up. */
    paid: number;
}
export interface Mark {
    id: string;
    student: string;
    date: string;
    status: Status;
    note?: string;
}
export interface LesData {
    students: Student[];
    marks: Mark[];
    /** Does an unexcused absence use up a paid session? */
    alpaCounts: boolean;
}
export declare const blank: () => LesData;
/** Sessions a student has used up. */
export declare const used: (d: LesData, s: string) => number;
/** Paid sessions left; negative when more were held than paid for. */
export declare const remaining: (d: LesData, s: Student) => number;
/** Marks a student on a date; null clears the mark. */
export declare function setMark(d: LesData, student: string, date: string, status: Status | null): LesData;
export declare const DAYS: [string, string][];
export declare const iso: (d: Date) => string;
export declare const dayOf: (isoDate: string) => number;
/** Students scheduled on a date, by time. */
export declare function scheduled(d: LesData, date: string): {
    s: Student;
    time: string;
}[];
/** Attendance and amount per student for a month (YYYY-MM). */
export declare function monthSummary(d: LesData, month: string): {
    s: Student;
    hadir: number;
    izin: number;
    alpa: number;
    libur: number;
    billable: number;
    amount: number;
}[];
