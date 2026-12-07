export const languageCodes = ['en', 'hi', 'ta', 'te', 'bn'] as const;
export type Language = (typeof languageCodes)[number];
export const scopeCodes = ['national', 'tamil-nadu', 'tamil-nadu-urban', 'local'] as const;
export type Scope = (typeof scopeCodes)[number];
export type Region = 'all' | 'national' | 'tamil-nadu' | 'local';
type Names = Record<Language, string>;
export interface Service {
  id: string;
  name: Names;
  url: string;
  scope: string;
  keywords: string[];
  mode: string;
}
export interface Category {
  id: string;
  name: Names;
  icon: string;
  services: Service[];
}

// Exact hostnames are intentional. New hosts require a code review and official evidence.
const officialHosts: ReadonlySet<string> = new Set([
  'tnurbanepay.tn.gov.in', 'www.tnpdcl.org', 'www.pmuy.gov.in', 'voters.eci.gov.in',
  'myaadhaar.uidai.gov.in', 'parivahan.gov.in', 'www.incometax.gov.in',
  'www.passportindia.gov.in', 'crsorgi.gov.in',
  'www.tnesevai.tn.gov.in', 'nfsa.gov.in', 'www.pfrda.org.in', 'pmaymis.gov.in',
  'pmjay.gov.in', 'www.epfindia.gov.in', 'www.irctc.co.in', 'www.digilocker.gov.in',
  'web.umang.gov.in', 'www.gst.gov.in', 'www.india.gov.in',
]);

export function officialURL(raw: string): URL | null {
  if (raw !== raw.trim() || !raw.startsWith('https://') || /[\s\\]/u.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
        url.search || url.hash || !officialHosts.has(url.hostname)) return null;
    return url;
  } catch { return null; }
}

export function parseLanguage(value: unknown): Language {
  return languageCodes.find((language) => language === value) ?? 'en';
}

export function parseSaved(raw: string | null, validIds: ReadonlySet<string>): string[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((item): item is string => typeof item === 'string' && validIds.has(item)))];
  } catch { return []; }
}

const normalized = (text: string) => text.normalize('NFKC').toLowerCase().trim();
export function filterDirectory(
  categories: Category[], filters: { query: string; region: Region; categoryId: string; savedOnly: boolean; saved: ReadonlySet<string> },
): Category[] {
  const tokens = normalized(filters.query).split(/\s+/u).filter(Boolean);
  return categories.filter((category) => !filters.categoryId || category.id === filters.categoryId)
    .map((category) => ({
      ...category,
      services: category.services.filter((service) => {
        const scopeMatches = filters.region === 'all' || filters.region === service.scope ||
          (filters.region === 'tamil-nadu' && service.scope === 'tamil-nadu-urban');
        if (!officialURL(service.url) || !scopeMatches || (filters.savedOnly && !filters.saved.has(service.id))) return false;
        const text = normalized([...Object.values(service.name), ...Object.values(category.name), ...service.keywords].join(' '));
        return tokens.every((token) => text.includes(token));
      }),
    })).filter((category) => category.services.length);
}
