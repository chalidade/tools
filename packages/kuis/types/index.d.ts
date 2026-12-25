// Public types of @chalidade/kuis. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type QType = 'mcq' | 'tf' | 'text';
export interface Question {
    q: string;
    type: QType;
    /** mcq: the choices (2–6). tf: unused. */
    options: string[];
    /** mcq: index of the right choice, tf: 0 = true / 1 = false, text: unused. */
    answer: number;
    /** text: accepted answer. */
    text: string;
    seconds: number;
}
export interface Quiz {
    title: string;
    questions: Question[];
}
export declare const blankQuestion: (type?: QType) => Question;
/**
 * Rows from CSV/Excel → questions. Columns: question, then the choices, then the answer last
 * (a letter A–F, the choice text, or Benar/Salah/True/False). One answer column and
 * no choices makes a text question.
 */
export declare function rowsToQuestions(rows: string[][]): Question[];
export declare function parseQuiz(text: string): Quiz | null;
/** The answer shown when the question is revealed. */
export declare function answerText(q: Question, tf: [string, string]): string;

/** Separators CSV files use: "," by default, ";" from Excel in decimal-comma locales (e.g. Indonesian), tab from spreadsheets copied as text. */
export type CsvSeparator = ',' | ';' | '\t';
/** RFC 4180 CSV reader: quoted fields, escaped quotes, line breaks inside quotes, CRLF. Blank rows are dropped. */
export declare function parseCsv(text: string, sep?: CsvSeparator): string[][];
