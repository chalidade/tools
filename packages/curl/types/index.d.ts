// Public types of @chalidade/curl. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Req {
    method: string;
    url: string;
    headers: [string, string][];
    body: string | null;
    form: [string, string][];
    user: string | null;
    insecure: boolean;
}
export declare function tokenize(src: string): string[];
export declare function parseCurl(src: string): Req;
export declare function toCurl(r: Req): string;
export declare function toFetch(r: Req): string;
export declare function toAxios(r: Req): string;
export declare function toPython(r: Req): string;
export declare function toGo(r: Req): string;
export declare function toPhp(r: Req): string;
export declare const TARGETS: readonly [{
    readonly value: "fetch";
    readonly label: "fetch";
    readonly run: typeof toFetch;
}, {
    readonly value: "axios";
    readonly label: "axios";
    readonly run: typeof toAxios;
}, {
    readonly value: "python";
    readonly label: "Python";
    readonly run: typeof toPython;
}, {
    readonly value: "go";
    readonly label: "Go";
    readonly run: typeof toGo;
}, {
    readonly value: "php";
    readonly label: "PHP";
    readonly run: typeof toPhp;
}, {
    readonly value: "curl";
    readonly label: "cURL";
    readonly run: typeof toCurl;
}];
export type Target = (typeof TARGETS)[number]['value'];
