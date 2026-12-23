// Public types of @chalidade/todo. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Repeat = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';
export type Priority = 0 | 1 | 2 | 3;
export interface Sub {
    t: string;
    done: boolean;
}
export interface Task {
    id: string;
    title: string;
    notes: string;
    done: boolean;
    /** YYYY-MM-DD or '' */
    due: string;
    /** HH:MM or '' (a reminder rings at that time while the page is open) */
    time: string;
    priority: Priority;
    list: string;
    tags: string[];
    subs: Sub[];
    repeat: Repeat;
    created: number;
    doneAt?: number;
    /** Set once its reminder has rung for the current due date/time. */
    reminded?: string;
}
export declare const todayIso: (d?: Date) => string;
export declare function blankTask(list?: string): Task;
/** "Beli susu besok #rumah !!" → title, due, tags, priority. Light quick-add parsing. */
export declare function quickParse(text: string, today?: Date): Partial<Task> & {
    title: string;
};
/** The next occurrence of a repeating task, or null. */
export declare function nextOccurrence(task: Task): Task | null;
export type View = 'today' | 'week' | 'all' | 'done';
export declare function inView(task: Task, view: View, today?: string): boolean;
export declare function sortTasks(a: Task, b: Task): number;
export declare function asText(tasks: Task[]): string;
