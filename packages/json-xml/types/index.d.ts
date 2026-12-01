// Public types of @chalidade/json-xml. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare function xmlToJson(xml: string, { typed, indent }: {
    typed: boolean;
    indent: number;
}): string;
export declare function jsonToXml(json: string, { indent, root }: {
    indent: number;
    root: string;
}): string;
