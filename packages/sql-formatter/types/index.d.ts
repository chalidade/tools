// Public types of @chalidade/sql-formatter. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Dialect = 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'transactsql' | 'bigquery';
export type Case = 'upper' | 'lower' | 'preserve';
/** Squeezes a query onto one line, keeping quoted text as it is and dropping comments. */
export declare function compact(sql: string): string;
export interface SqlOptions {
    dialect?: Dialect;
    keywordCase?: Case;
    indent?: number;
    /** One line, comments dropped. */
    compact?: boolean;
}
/** Formats (or compacts) SQL; throws on a query the dialect cannot read. */
export declare function formatSql(sql: string, options?: SqlOptions): Promise<string>;
