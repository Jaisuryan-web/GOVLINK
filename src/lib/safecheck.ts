import { officialURL } from './catalog.ts';
export function assess(raw: string, destinations: string[]) {
  const flags: string[] = [];
  if (raw.length > 2048 || /[\s\\]/u.test(raw) || !/^https?:\/\//i.test(raw)) return { status: 'Invalid URL', flags: ['Enter a complete HTTP or HTTPS URL.'], host: '' };
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') flags.push('Connection is not HTTPS.');
    if (u.username || u.password) flags.push('Embedded credentials can disguise a destination.');
    if (u.port) flags.push('Nonstandard port.');
    if (/xn--/i.test(u.hostname) || Array.from(raw.split('/')[2] ?? '').some(c => c.codePointAt(0)! > 127)) flags.push('Internationalized hostname: inspect for lookalikes.');
    if (/^\d+(\.\d+){3}$|^\[/u.test(u.hostname)) flags.push('IP address instead of a named portal.');
    const hosts = destinations.map(x => officialURL(x)?.hostname).filter(Boolean);
    const known = hosts.includes(u.hostname) || ['www.tn.gov.in', 'tn.gov.in'].includes(u.hostname);
    const government = /(?:^|\.)gov\.in$/i.test(u.hostname);
    if (!known && (hosts.some(h => h && u.hostname.includes(h)) || /gov\.in\./i.test(u.hostname))) flags.push('Recognized hostname appears inside a different domain.');
    return { status: flags.length ? 'Suspicious indicators' : known ? 'Recognized catalogue hostname' : government ? 'Government namespace (portal not reviewed)' : 'Unrecognized hostname', flags, host: u.hostname };
  } catch { return { status: 'Invalid URL', flags: ['URL could not be parsed.'], host: '' }; }
}
