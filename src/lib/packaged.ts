/**
 * True when this code runs in a package (npm element, kit, WordPress plugin)
 * on someone else's site: those builds define BASE_URL as this site's full
 * address, so links lead here. Packages put no credit line on the images and
 * prints they make.
 */
export const PACKAGED = import.meta.env.BASE_URL.startsWith('http')
