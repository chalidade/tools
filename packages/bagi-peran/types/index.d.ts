// Public types of @chalidade/bagi-peran. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Role {
    id: string;
    name: [string, string];
    team: 'bad' | 'good';
    help: [string, string];
}
export declare const ROLES: Role[];
/** How many wolves for n players, and the default role list. */
export declare function defaultRoles(n: number): string[];
export declare function deal(roles: string[]): string[];
export declare const NIGHT: [string, string][];
