// Public types of @chalidade/yaml-json. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** YAML (several documents split by "---" become an array) to JSON text. Indent 0 = one line. */
export declare function yamlToJson(input: string, indent?: number): Promise<{
    out: string;
    docs: number;
}>;
/** JSON text to YAML. */
export declare function jsonToYaml(input: string, indent?: number): Promise<{
    out: string;
    docs: number;
}>;
