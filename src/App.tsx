import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Landmark, ShieldCheck } from 'lucide-react';
import Tools from './Tools';
import data from './data/services.json';
import { filterDirectory, languageCodes, officialURL, parseLanguage, parseSaved, type Language, type Region } from './lib/catalog';
import { languageNames, translations } from './lib/locale';

const categories = data.categories;
const catalogIds = new Set(categories.flatMap(({services}) => services.map(({id}) => id)));
const LANGUAGE_KEY = 'govlink-language';
const SAVED_KEY = 'govlink-saved-v1';
const ISSUE_FORM = 'https://github.com/Jaisuryan-web/GOVLINK/issues/new?template=broken-link.yml';
const STATE_PORTAL = officialURL('https://www.india.gov.in/services/state')?.href;

function readLocal(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeLocal(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Browsing still works without storage. */ }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => parseLanguage(readLocal(LANGUAGE_KEY)));
  const [saved, setSaved] = useState(() => new Set(parseSaved(readLocal(SAVED_KEY), catalogIds)));
  const [selected, setSelected] = useState('passport');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<Region>('all');
  const [categoryId, setCategoryId] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const t = translations(language);
  const ui = data.ui[language];
  const number = new Intl.NumberFormat(language);

  useEffect(() => {
    document.documentElement.lang = language;
    writeLocal(LANGUAGE_KEY, language);
  }, [language]);
  useEffect(() => writeLocal(SAVED_KEY, JSON.stringify([...saved])), [saved]);

  const results = useMemo(() => filterDirectory(categories, {query, region, categoryId, savedOnly, saved}),
    [query, region, categoryId, savedOnly, saved]);
  const total = results.reduce((count, item) => count + item.services.length, 0);
  const setBookmark = (id: string) => setSaved((old) => {
    const next = new Set(old);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const scopeLabel = (scope: string) => scope === 'tamil-nadu' ? t.tamilNadu :
    scope === 'tamil-nadu-urban' ? t.urban : scope === 'local' ? t.local : t.national;

  return (
    <>
      <a className="skip" href="#directory">{t.skip}</a>
      <header className="top">
        <div className="wrap bar">
          <div className="brand"><Landmark aria-hidden="true"/><div><strong>GOVLINK</strong><small>{t.independent}</small></div></div>
          <nav className="main-nav" aria-label="Main navigation"><a href="#directory">Explore services</a><a href="#citizen-tools">Citizen tools</a></nav><label className="language">{ui.language}
            <select value={language} onChange={(event) => setLanguage(parseLanguage(event.target.value))}>
              {languageCodes.map((code) => <option key={code} value={code} lang={code}>{languageNames[code]}</option>)}
            </select>
          </label>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <p className="eyebrow">{t.independent}</p>
            <h1>{t.hero}</h1>
            <div className="hero-actions"><a className="hero-action" href="#directory">Explore services</a><a className="hero-action alternate" href="#citizen-tools">Citizen tools ↓</a></div>
            <p className="search-help" id="search-help">{t.searchHelp}</p>
            <div className="safety"><ShieldCheck aria-hidden="true"/><p>{t.safety}</p></div>
          </div>
        </section>
        <section className="wrap directory" id="directory" aria-label={t.skip} tabIndex={-1}>
          <div role="search" className="filters" aria-label={t.search}>
            <label className="search">{t.search}
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
                maxLength={160} placeholder={ui.searchPlaceholder} aria-describedby="search-help" autoComplete="off"/>
            </label>
            <label>{t.region}
              <select value={region} onChange={(event) => setRegion(event.target.value as Region)}>
                <option value="all">{t.allRegions}</option>
                <option value="national">{t.national}</option>
                <option value="tamil-nadu">{t.tamilNadu}</option>
                <option value="local">{t.local}</option>
              </select>
            </label>
            <label>{t.category}
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">{ui.allCategories}</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}
              </select>
            </label>
            <div className="extra-filters">
              <label className="checkbox"><input type="checkbox" checked={savedOnly} onChange={(event) => setSavedOnly(event.target.checked)}/>{t.savedOnly} ({number.format(saved.size)})</label>
              <button className="secondary" type="button" onClick={() => {
                setQuery(''); setRegion('all'); setCategoryId(''); setSavedOnly(false);
              }}>{t.reset}</button>
            </div>
          </div>
          <p className="status" role="status">{total ? `${number.format(total)} ${language === 'en' && total === 1 ? 'result' : t.results}` : ui.noResults}</p>
          <a className="state-guide" href={STATE_PORTAL} target="_blank" rel="noopener noreferrer">
            {t.stateGuide} <ArrowUpRight aria-hidden="true"/><span className="sr-only"> ({t.newTab})</span>
          </a>
          {results.map((category) => (
            <section key={category.id} aria-labelledby={`${category.id}-heading`} className="category">
              <h2 id={`${category.id}-heading`}>{category.name[language]}</h2>
              <ul className="cards">
                {category.services.map((service) => {
                  const destination = officialURL(service.url);
                  if (!destination) return null;
                  const name = service.name[language];
                  const isSaved = saved.has(service.id);
                  const hint = service.scope === 'tamil-nadu-urban' ? t.urbanLimit :
                    service.scope === 'local' && service.mode === 'portal' ? t.selectAuthority :
                    service.mode === 'guidance' ? t.guidanceHint : null;
                  return (
                    <li key={service.id} className="card">
                      <div className="card-head">
                        <h3>{name}</h3>
                        <button className="bookmark" type="button" aria-pressed={isSaved} onClick={() => setBookmark(service.id)}
                          aria-label={`${t.save}: ${name}`} title={isSaved ? t.remove : t.save}>
                          <Bookmark aria-hidden="true" fill={isSaved ? 'currentColor' : 'none'}/>
                        </button>
                      </div>
                      <p className="region">{scopeLabel(service.scope)}</p>
                      {hint && <p className="hint">{hint}</p>}
                      <a className="guide-link" href="#citizen-tools" onClick={() => setSelected(service.id)}>Preparation guide</a>
                      <a className="portal" href={destination.href} target="_blank" rel="noopener noreferrer">
                        <span><strong>{service.mode === 'guidance' ? t.guidance : t.portal}<span className="sr-only">: {name} ({t.newTab})</span></strong>
                          <span lang="en" className="hostname">{destination.hostname}</span></span>
                        <ArrowUpRight aria-hidden="true"/>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </section>
        <Tools language={language} selected={selected} setSelected={setSelected}/>
      </main>
      <footer>
        <div className="wrap footer-inner">
          <div><h2>{ui.about}</h2><p>{t.privacy}</p></div>
          <div>
            <p>{t.reportWarning}</p>
            <a href={ISSUE_FORM} target="_blank" rel="noopener noreferrer">{t.report}<span className="sr-only"> ({t.newTab})</span> <ArrowUpRight aria-hidden="true"/></a>
          </div>
        </div>
      </footer>
    </>
  );
}
