// Public types of @chalidade/arw-to-jpg. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface RawSettings {
    /** Half the width and height: about 4× faster, still 6 MP from a 24 MP camera. */
    half: boolean;
}
export type RawDecoded = {
    kind: 'pixels';
    image: ImageData;
    camera?: string;
} | {
    kind: 'preview';
    blob: Blob;
    camera?: string;
};
export declare class NotRawError extends Error {
}
export declare const RAW_EXTENSIONS: string[];
export declare const isRaw: (file: File) => boolean;
/** Can this page create shared wasm memory? */
export declare function canDecodeFully(): boolean;
export declare function decodeRaw(file: File, settings: RawSettings): Promise<RawDecoded>;
/**
 * The largest JPEG stored inside a TIFF-based RAW (ARW, CR2, NEF, DNG, …):
 * walks IFD0, its chain and SubIFDs/EXIF, looking at JPEGInterchangeFormat
 * and single-strip JPEG images.
 */
export declare function embeddedJpeg(bytes: Uint8Array): Blob | undefined;
