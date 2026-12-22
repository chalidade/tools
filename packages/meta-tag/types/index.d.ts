// Public types of @chalidade/meta-tag. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Meta {
    title: string;
    description: string;
    url: string;
    image: string;
    siteName: string;
    twitter: string;
    lang: string;
    type: 'website' | 'article';
}
export declare function metaHtml(m: Meta): string;
export interface Warning {
    id: string;
    en: string;
    ok: boolean;
}
/** Length checks against what search engines and apps usually show. */
export declare function checks(m: Meta): Warning[];
export declare const host: (url: string) => string;
export declare function crumbs(url: string): string;
export declare const clip: (s: string, n: number) => string;
export declare function robotsTxt(opts: {
    allowAll: boolean;
    disallow: string[];
    sitemap: string;
}): string;
export declare function sitemapXml(urls: string[], lastmod: string, changefreq: string): string;
