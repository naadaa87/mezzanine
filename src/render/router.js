// 공개 페이지 라우터: 주소 → HTML. 없는 주소면 null
// index.js(실제 응답)와 관리자 → 검색 노출(페이지별 검색 미리보기)에서 함께 씁니다.
import { homePage, venuesPage, venuePage, casesPage, inquiryPage, guidePage } from './pages.js';
import { brochurePage, hostPage } from './growth.js';
import { rentalIndexPage, rentalPage, journalPage, articlePage, aboutPage, casePage } from './seo-pages.js';
import { rentalBy } from '../seo-content.js';
import { articleBy } from '../seo.js';
import { enHomePage, enVenuePage } from './en-pages.js';

// 공개 페이지 HTML. 없는 주소면 null
export function renderPublic(content, origin, p, url = new URL('https://x/')) {
  if (p === '/brochure') return brochurePage(content, origin, url.searchParams.get('venue') || '');
  if (p === '/host') return hostPage(content, origin);
  if (p === '/') return homePage(content, origin);
  if (p === '/about') return aboutPage(content, origin);
  if (p === '/venues') return venuesPage(content, origin, url.searchParams.get('type') || '');
  let m = p.match(/^\/venues\/([a-z0-9-]+)$/);
  if (m) {
    const v = content.venues.find((x) => x.slug === m[1]);
    return v ? venuePage(content, origin, v) : null;
  }
  if (p === '/rental') return rentalIndexPage(content, origin);
  if ((m = p.match(/^\/rental\/([a-z0-9-]+)$/))) {
    const r = rentalBy(m[1]);
    return r ? rentalPage(content, origin, r) : null;
  }
  if (p === '/cases') return casesPage(content, origin);
  if ((m = p.match(/^\/cases\/([A-Za-z0-9_-]+)$/))) {
    const c = content.cases.find((x) => x.id === m[1]);
    return c ? casePage(content, origin, c) : null;
  }
  if (p === '/journal') return journalPage(content, origin, url.searchParams.get('cat') || '');
  if ((m = p.match(/^\/journal\/([a-z0-9-]+)$/))) {
    const a = articleBy(content, m[1]);
    return a ? articlePage(content, origin, a) : null;
  }
  if (p === '/en') return enHomePage(content, origin);
  if ((m = p.match(/^\/en\/venues\/([a-z0-9-]+)$/))) {
    const v = content.venues.find((x) => x.slug === m[1]);
    return v ? enVenuePage(content, origin, v) : null;
  }
  if (p === '/inquiry') return inquiryPage(content, origin);
  if (p === '/guide') return guidePage(content, origin);
  return null;
}

