// Public types of @chalidade/kalkulator-kapasitas-kontainer. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Container {
    key: string;
    name: string;
    /** inside, cm */
    l: number;
    w: number;
    h: number;
    /** max payload, kg */
    payload: number;
    /** door opening height, cm */
    door: number;
}
export declare const CONTAINERS: Container[];
type Dims = [number, number, number];
export declare function bestFit(c: Container, box: Dims, upright: boolean): {
    count: number;
    main: [number, number, number];
    extra: number;
    o: Dims;
};
