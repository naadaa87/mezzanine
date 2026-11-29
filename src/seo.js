// 검색 노출(SEO)·AI 검색(GEO·AEO)용 도구 모음
// 구조화 데이터(JSON-LD), 글 본문(간단한 마크다운) 변환, sitemap·RSS·llms.txt, IndexNow 알림
import { esc } from './util.js';
import { RENTAL_PAGES, DEFAULT_ARTICLES } from './seo-content.js';

// 영문 짝 페이지(한국어 주소 → 영문 주소). en-pages.js의 EN_VENUES와 맞춥니다
export const EN_PAIRS = { '/': '/en', '/venues/samsung': '/en/venues/samsung', '/venues/bukgajwa': '/en/venues/bukgajwa', '/venues/hannam': '/en/venues/hannam' };

// 검색엔진에 새 주소를 알릴 때 쓰는 IndexNow 열쇠. 공개해도 되는 값이며, /{열쇠}.txt 로 내려줍니다.
export const INDEXNOW_KEY = '349c1e0f6db0da93aca1c83b96c0fd09';
// 코드로 바꾼 페이지의 마지막 수정일(sitemap lastmod). 페이지 구성을 크게 바꾸면 같이 고칩니다.
export const CODE_UPDATED = '2026-11-27';

export const siteOf = (content, origin) => (content.settings.site_url || origin || '').replace(/\/$/, '');

// ── 대관 가이드 글 ───────────────────────────────────────────
export const allArticles = (content) => (Array.isArray(content.articles) ? content.articles : DEFAULT_ARTICLES);
export const articlesOf = (content) =>
  allArticles(content)
    .filter((a) => a && a.slug && a.title && a.status !== 'draft')
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
export const articleBy = (content, slug) => articlesOf(content).find((a) => a.slug === slug);

// 대표 이미지: '/assets/…' 경로, '/media/번호', 또는 'venue:samsung'·'case:id'(그 항목의 첫 사진)
export function coverSrc(content, cover, sm = false) {
  if (!cover) return '';
  const m = String(cover).match(/^(venue|case|site):([a-z0-9-]+)$/);
  if (m) {
    const list = content.media[`${m[1]}:${m[2]}`];
    return list && list.length ? `/media/${list[0].id}${sm ? '?s=sm' : ''}` : '';
  }
  if (/^\/assets\/venue\/.+\.jpg$/.test(cover) && sm) return cover.replace(/\.jpg$/, '.sm.jpg');
  if (/^\/media\/\d+$/.test(cover)) return cover + (sm ? '?s=sm' : '');
  return /^\/[\w\-./]+$/.test(cover) ? cover : '';
}

const plain = (s) => String(s || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '').replace(/^[#>|\-\d.\s]+/gm, '');
export const readMinutes = (a) => Math.max(2, Math.round(plain(a.body).replace(/\s+/g, '').length / 500));

// 본문 마크다운 → HTML. 지원: ## 제목, ### 소제목, - 목록, 1. 목록, > 메모, | 표 |, **굵게**, [링크](주소)
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]*)\)/g, (_, t, href) => {
      const ext = /^https?:/.test(href);
      return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    });
}

export function renderMarkdown(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const out = [];
  const toc = [];
  let i = 0;
  let n = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^(#{2,3})\s+(.+)$/))) {
      const lv = m[1].length;
      const text = m[2].trim();
      if (lv === 2) { n++; toc.push({ id: `s${n}`, text }); out.push(`<h2 id="s${n}">${inline(text)}</h2>`); }
      else out.push(`<h3>${inline(text)}</h3>`);
      i++; continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
      out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++; }
      out.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const items = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { items.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push(`<blockquote><p>${items.map(inline).join('<br>')}</p></blockquote>`);
      continue;
    }
    if (/^\|.*\|\s*$/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const body = rows.filter((r) => !/^\|\s*:?-{2,}/.test(r));
      const [head, ...rest] = body;
      out.push(`<div class="table-scroll"><table><thead><tr>${cells(head).map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest
        .map((r) => `<tr>${cells(r).map((c, k) => (k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('')}</tr>`)
        .join('')}</tbody></table></div>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|\s*[-*]\s|\s*\d+\.\s|>|\|)/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    else i++;
  }
  return { html: out.join('\n'), toc };
}

// 글 본문을 검색·AI용 일반 텍스트로(llms-full.txt)
export const markdownToText = (src) => String(src || '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');

// ── 구조화 데이터 ───────────────────────────────────────────
export function ldGraph(items) {
  const list = (Array.isArray(items) ? items : [items]).filter(Boolean).map((x) => {
    const { '@context': _, ...rest } = x;
    return rest;
  });
  return list.length ? { '@context': 'https://schema.org', '@graph': list } : null;
}

export const orgId = (site) => `${site}/#org`;
export const venueId = (site, slug) => `${site}/venues/${slug}#venue`;

function parseAddr(addr) {
  const t = String(addr || '').trim().split(/\s+/);
  if (!t[0]) return null;
  const region = /^서울/.test(t[0]) ? '서울특별시' : t[0];
  const locality = t[1] && /(구|시|군)$/.test(t[1]) ? t[1] : '';
  const street = t.slice(locality ? 2 : 1).join(' ');
  return { '@type': 'PostalAddress', streetAddress: street, addressLocality: locality || undefined, addressRegion: region, addressCountry: 'KR' };
}

export function orgLd(content, site) {
  const s = content.settings;
  const ch = s.channels || {};
  const open = content.venues.filter((v) => v.status === 'open');
  return {
    '@type': 'Organization',
    '@id': orgId(site),
    name: s.brand,
    alternateName: [s.brand_en, '메자닌', '메자닌서울', 'MEZZANINE'],
    url: `${site}/`,
    logo: { '@type': 'ImageObject', url: `${site}/assets/img/logo.png`, width: 512, height: 512 },
    image: `${site}/assets/img/og.png`,
    description: s.description,
    slogan: '공간에 여백을, 경험에 깊이를.',
    areaServed: { '@type': 'City', name: '서울' },
    knowsAbout: RENTAL_PAGES.map((r) => r.h1),
    sameAs: [ch.instagram, ch.blog, ch.youtube, ch.kakao, 'https://litt.ly/mezzanine'].filter(Boolean),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      url: `${site}/inquiry`,
      availableLanguage: ['ko'],
      ...(s.contact.phone ? { telephone: s.contact.phone } : {}),
      ...(s.contact.email ? { email: s.contact.email } : {}),
    },
    location: open.map((v) => ({ '@id': venueId(site, v.slug) })),
  };
}

export function websiteLd(content, site) {
  const s = content.settings;
  return {
    '@type': 'WebSite',
    '@id': `${site}/#website`,
    url: `${site}/`,
    name: s.brand,
    alternateName: [s.brand_en, '메자닌', '메자닌서울'],
    inLanguage: 'ko-KR',
    publisher: { '@id': orgId(site) },
  };
}

export function venueLd(content, site, v) {
  const media = content.media[`venue:${v.slug}`] || [];
  const images = [
    ...media.slice(0, 6).map((m) => `${site}/media/${m.id}`),
    ...(v.hero_image ? [`${site}${v.hero_image}`] : []),
  ];
  const sameAs = [v.instagram, v.map?.naver, v.map?.kakao].filter(Boolean);
  return {
    '@type': ['EventVenue', 'LocalBusiness'],
    '@id': venueId(site, v.slug),
    name: v.name,
    alternateName: v.name_en,
    description: v.summary,
    url: `${site}/venues/${v.slug}`,
    ...(parseAddr(v.address) ? { address: parseAddr(v.address) } : {}),
    ...(images.length ? { image: images } : {}),
    ...(v.map?.naver ? { hasMap: v.map.naver } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(content.settings.contact.phone ? { telephone: content.settings.contact.phone } : {}),
    containedInPlace: { '@type': 'City', name: '서울' },
    parentOrganization: { '@id': orgId(site) },
    keywords: [...(v.seo?.keywords || []), ...(v.uses || []).map((u) => `${u} 대관`)].join(', '),
    amenityFeature: (v.features || []).map((f) => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })),
    ...(v.parking ? { additionalProperty: [{ '@type': 'PropertyValue', name: '주차', value: v.parking }] } : {}),
  };
}

export function breadcrumbLd(site, crumbs) {
  if (!crumbs || !crumbs.length) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: '홈', path: '/' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${site}${c.path}` })),
  };
}

export function faqLd(list) {
  const qa = (list || []).map((x) => (Array.isArray(x) ? { q: x[0], a: x[1] } : x)).filter((x) => x && x.q && x.a);
  if (!qa.length) return null;
  return { '@type': 'FAQPage', mainEntity: qa.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}

export function articleLd(content, site, a) {
  const img = coverSrc(content, a.cover);
  return {
    '@type': 'BlogPosting',
    '@id': `${site}/journal/${a.slug}#article`,
    headline: a.title,
    description: a.summary,
    url: `${site}/journal/${a.slug}`,
    mainEntityOfPage: `${site}/journal/${a.slug}`,
    datePublished: a.date,
    dateModified: a.updated || a.date,
    inLanguage: 'ko-KR',
    articleSection: a.category,
    keywords: (a.keywords || []).join(', '),
    ...(img ? { image: `${site}${img}` } : {}),
    author: { '@id': orgId(site) },
    publisher: { '@id': orgId(site) },
    about: (a.venues || []).map((slug) => ({ '@id': venueId(site, slug) })),
  };
}

// 대관 사례 → 지난 행사(Event). 날짜 형식: 2026.05.29 – 05.31, 2026.05.05
export function caseDates(c) {
  const m = String(c.date || '').match(/(\d{4})\.(\d{2})\.(\d{2})(?:\s*[–-]\s*(?:(\d{2})\.)?(\d{2}))?/);
  if (!m) return null;
  const start = `${m[1]}-${m[2]}-${m[3]}`;
  const end = m[5] ? `${m[1]}-${m[4] || m[2]}-${m[5]}` : start;
  return { start, end };
}

export function eventLd(content, site, c, v) {
  const d = caseDates(c);
  if (!d) return null;
  const media = content.media[`case:${c.id}`] || [];
  return {
    '@type': 'Event',
    name: c.title,
    description: c.summary,
    startDate: d.start,
    endDate: d.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: `${site}/cases/${c.id}`,
    ...(media[0] ? { image: [`${site}/media/${media[0].id}`] } : {}),
    location: v ? { '@type': 'Place', '@id': venueId(site, v.slug), name: v.name, ...(parseAddr(v.address) ? { address: parseAddr(v.address) } : {}) } : undefined,
  };
}

// ── 공개 주소 목록(sitemap·IndexNow·관리자 점검에 함께 씀) ─────────────
export function publicPaths(content) {
  return [
    '/', '/about', '/venues',
    ...content.venues.map((v) => `/venues/${v.slug}`),
    '/rental', ...RENTAL_PAGES.map((r) => `/rental/${r.slug}`),
    '/cases', ...content.cases.map((c) => `/cases/${c.id}`),
    '/journal', ...articlesOf(content).map((a) => `/journal/${a.slug}`),
    '/guide', '/brochure', '/inquiry', '/host',
    ...Object.values(EN_PAIRS),
  ];
}

const xmlEsc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function sitemapXml(content, site, contentDates = {}) {
  const max = (...ds) => ds.filter(Boolean).map((d) => String(d).slice(0, 10)).sort().pop() || CODE_UPDATED;
  const base = max(CODE_UPDATED, contentDates.settings);
  const venuesDate = max(base, contentDates.venues);
  const casesDate = max(base, contentDates.cases);
  const arts = articlesOf(content);
  const artDate = max(base, contentDates.articles, ...arts.map((a) => a.updated || a.date));
  const img = (src, cap) => `<image:image><image:loc>${xmlEsc(site + src)}</image:loc>${cap ? `<image:caption>${xmlEsc(cap)}</image:caption>` : ''}</image:image>`;
  const rows = [];
  const add = (path, lastmod, images = [], priority = '') => rows.push(`  <url><loc>${xmlEsc(site + path)}</loc><lastmod>${lastmod}</lastmod>${priority ? `<priority>${priority}</priority>` : ''}${images.join('')}</url>`);

  add('/', max(venuesDate, casesDate, artDate), content.venues.filter((v) => v.hero_image).map((v) => img(v.hero_image, v.name)), '1.0');
  add('/about', base);
  add('/venues', venuesDate, [], '0.9');
  for (const v of content.venues) {
    const media = (content.media[`venue:${v.slug}`] || []).slice(0, 12);
    const floors = (v.guide?.floors || []).map((f) => img(`/assets/venue/${v.slug}/${f.id}.jpg`, `${v.name} ${f.bldg} ${f.floor} ${f.sub}`));
    add(`/venues/${v.slug}`, venuesDate, [...media.map((m) => img(`/media/${m.id}`, [v.name, m.caption].filter(Boolean).join(' '))), ...floors].slice(0, 20), v.status === 'open' ? '0.9' : '0.5');
  }
  add('/rental', base, [], '0.8');
  for (const r of RENTAL_PAGES) add(`/rental/${r.slug}`, max(base, venuesDate), [], '0.8');
  add('/cases', casesDate, [], '0.7');
  for (const c of content.cases) {
    const media = (content.media[`case:${c.id}`] || []).slice(0, 8);
    add(`/cases/${c.id}`, casesDate, media.map((m) => img(`/media/${m.id}`, [c.title, m.caption].filter(Boolean).join(' '))), '0.6');
  }
  add('/journal', artDate, [], '0.7');
  for (const a of arts) {
    const cover = coverSrc(content, a.cover);
    add(`/journal/${a.slug}`, max(a.updated || a.date), cover ? [img(cover, a.cover_alt || a.title)] : [], '0.7');
  }
  add('/guide', max(base, contentDates.faqs, contentDates.guide), [], '0.6');
  add('/brochure', base, [], '0.6');
  add('/inquiry', base, [], '0.6');
  add('/host', base, [], '0.4');
  for (const [ko, en] of Object.entries(EN_PAIRS)) add(en, base, [], '0.6');
  // 한국어·영문 짝은 서로 가리키는 xhtml:link를 붙입니다
  const alt = (ko, en) => `<xhtml:link rel="alternate" hreflang="ko" href="${xmlEsc(site + ko)}"/><xhtml:link rel="alternate" hreflang="en" href="${xmlEsc(site + en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${xmlEsc(site + ko)}"/>`;
  const out = rows.map((r) => {
    const loc = (r.match(/<loc>([^<]+)<\/loc>/) || [])[1] || '';
    const path = loc.replace(site, '') || '/';
    const ko = Object.keys(EN_PAIRS).find((k) => k === path || EN_PAIRS[k] === path);
    return ko ? r.replace('</url>', `${alt(ko, EN_PAIRS[ko])}</url>`) : r;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${out.join('\n')}\n</urlset>\n`;
}

const rfc822 = (d) => new Date(`${d}T09:00:00+09:00`).toUTCString();

export function rssXml(content, site) {
  const s = content.settings;
  const arts = articlesOf(content);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${xmlEsc(s.brand)} 대관 가이드</title>
  <link>${xmlEsc(site)}/journal</link>
  <atom:link href="${xmlEsc(site)}/rss.xml" rel="self" type="application/rss+xml"/>
  <description>팝업스토어, 전시, 파티, 기업 행사를 준비할 때 알아두면 좋은 대관 정보</description>
  <language>ko</language>
  ${arts[0] ? `<lastBuildDate>${rfc822(arts[0].updated || arts[0].date)}</lastBuildDate>` : ''}
${arts.map((a) => `  <item>
    <title>${xmlEsc(a.title)}</title>
    <link>${xmlEsc(`${site}/journal/${a.slug}`)}</link>
    <guid isPermaLink="true">${xmlEsc(`${site}/journal/${a.slug}`)}</guid>
    <pubDate>${rfc822(a.date)}</pubDate>
    <category>${xmlEsc(a.category || '')}</category>
    <description>${xmlEsc(a.summary)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
}

// AI 검색·답변 엔진이 사이트를 빠르게 이해하도록 요약한 안내(https://llmstxt.org 형식)
export function llmsTxt(content, site, full = false) {
  const s = content.settings;
  const open = content.venues.filter((v) => v.status === 'open');
  const coming = content.venues.filter((v) => v.status === 'coming');
  const stat = (v) => v.stats.filter((x) => x.label !== '진행 사례').map((x) => `${x.label} ${x.value}`).join(', ');
  const L = [];
  L.push(`# ${s.brand} (${s.brand_en})`, '');
  L.push(`> ${s.brand}은 서울의 통건물을 팝업스토어, 전시, 브랜드 행사, 기업 행사, 파티, 공연, 마켓, 촬영 공간으로 대관하는 브랜드입니다. ${open.map((v) => v.name).join(', ')}이 운영 중이고${coming.length ? ` ${coming.map((v) => v.name).join(', ')}이 오픈을 준비하고 있습니다` : ''}. 모든 지점은 건물이나 층 전체를 한 팀이 단독으로 쓰며, 한 동이나 한 층만 쓰는 부분 대관도 가능합니다.`, '');
  L.push('- 대관 비용: 지점, 사용하는 동과 층, 날짜와 시간, 행사 성격에 따라 건별 견적(공개 정찰 요금 없음)');
  L.push(`- 문의 방법: 견적 요청 양식 ${site}/inquiry (접수번호 발급, ${site}/my 에서 견적서 확인)`);
  L.push(`- 공간소개서(PDF): ${site}/brochure 에서 연락처를 남기면 바로 내려받기`);
  if (s.channels.kakao) L.push(`- 카카오톡 채널: ${s.channels.kakao}`);
  if (s.channels.instagram) L.push(`- 인스타그램: ${s.channels.instagram}`);
  L.push('');
  L.push('## 지점', '');
  for (const v of content.venues) {
    if (v.status !== 'open') { L.push(`- [${v.name}](${site}/venues/${v.slug}): 오픈 준비 중. 오픈 알림 신청 가능`); continue; }
    L.push(`- [${v.name}](${site}/venues/${v.slug}): ${v.address}. ${v.headline}. ${stat(v)}. 가까운 역: ${v.access.map((a) => `${a.label} ${a.value}`).join(', ')}.${v.parking ? ` 주차 ${v.parking}.` : ''} 잘 맞는 행사: ${(v.uses || []).join(', ')}.`);
    if (full) {
      L.push(`  - 소개: ${v.summary}`);
      if (v.features.length) L.push(`  - 특징: ${v.features.join(' / ')}`);
      const floors = (v.buildings || []).flatMap((b) => b.floors.filter((f) => !f.ghost).map((f) => `${b.name} ${f.f === 'RT' ? '루프탑' : f.f}${f.area ? ` ${f.area}평` : ''}${f.desc ? ` ${f.desc}` : ''}`));
      if (floors.length) L.push(`  - 층별: ${floors.join(' / ')}`);
    }
  }
  L.push('');
  L.push('## 행사별 대관 안내', '');
  for (const r of RENTAL_PAGES) L.push(`- [${r.h1}](${site}/rental/${r.slug}): ${r.short}`);
  L.push('');
  L.push('## 대관 사례', '');
  for (const c of content.cases) {
    const v = content.venues.find((x) => x.slug === c.venue);
    L.push(`- [${c.title}](${site}/cases/${c.id}): ${v ? v.name : ''}${c.date ? `, ${c.date}` : ''}. ${c.summary}`);
  }
  L.push('');
  L.push('## 대관 가이드', '');
  for (const a of articlesOf(content)) L.push(`- [${a.title}](${site}/journal/${a.slug}): ${a.summary}`);
  L.push('');
  L.push('## 자주 묻는 질문', '');
  for (const f of content.faqs) L.push(`- ${f.q} ${f.a}`);
  if (full) {
    L.push('');
    L.push('## 이용 안내', '');
    for (const n of content.guide?.notes || []) L.push(`- ${n}`);
    for (const a of articlesOf(content)) {
      L.push('', `## ${a.title}`, '', `${site}/journal/${a.slug}`, '', a.summary, '', markdownToText(a.body));
    }
  }
  L.push('');
  L.push('## English', '');
  L.push(`- [Mezzanine Seoul (English)](${site}/en): Whole-building venue rental in Seoul for pop-up stores, exhibitions, launches, corporate events and parties. Venues in Samseong-dong (Gangnam), Bukgajwa-dong (Seodaemun) and Hannam-dong (Yongsan). Each booking is quoted individually.`);
  L.push(`- [Mezzanine Samsung](${site}/en/venues/samsung): three linked buildings around a courtyard, about 200 pyeong, 5 min walk from Samseong Jungang Station (Line 9).`);
  L.push(`- [Mezzanine Bukgajwa](${site}/en/venues/bukgajwa): three buildings, about 340 pyeong, basement live venue with LED backdrop, 85-pyeong rooftop, about 10 min walk from Jeungsan Station (Line 6), parking for up to 7 cars.`);
  L.push(`- [Mezzanine Hannam](${site}/en/venues/hannam): private 100-pyeong lower ground floor on Hannam-daero, 30 m deep, 2.8 m ceiling, near Hangangjin Station (Line 6) exit 2.`);
  L.push('');
  L.push('## 주요 페이지', '');
  L.push(`- [메자닌 소개](${site}/about)`);
  L.push(`- [공간 찾기·지점 비교](${site}/venues)`);
  L.push(`- [이용 안내·자주 묻는 질문](${site}/guide)`);
  L.push(`- [공간 파트너(건물주) 모집](${site}/host)`);
  if (!full) L.push(`- [전체 내용](${site}/llms-full.txt)`);
  return L.join('\n') + '\n';
}

// ── IndexNow: 새로 만들거나 바뀐 주소를 빙·네이버 등에 바로 알립니다 ─────────
export function canPing(site) {
  try {
    const u = new URL(site);
    return u.protocol === 'https:' && !/(^localhost$|^127\.|\.workers\.dev$|\.local$)/.test(u.hostname);
  } catch { return false; }
}

export async function pingIndexNow(site, paths) {
  if (!canPing(site) || !paths || !paths.length) return { ok: false, skipped: true, results: [] };
  const host = new URL(site).hostname;
  const body = JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${site}/${INDEXNOW_KEY}.txt`, urlList: [...new Set(paths)].slice(0, 500).map((p) => site + p) });
  const ends = ['https://api.indexnow.org/indexnow', 'https://searchadvisor.naver.com/indexnow'];
  const results = await Promise.all(ends.map(async (u) => {
    try {
      const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body });
      return { endpoint: new URL(u).hostname, status: r.status };
    } catch (e) {
      return { endpoint: new URL(u).hostname, status: 0, error: String(e && e.message || e).slice(0, 120) };
    }
  }));
  return { ok: results.some((r) => r.status >= 200 && r.status < 300), results, count: JSON.parse(body).urlList.length };
}

// 콘텐츠 종류별로 다시 알릴 주소
export function pathsForKey(content, key) {
  if (key === 'venues') return ['/', '/venues', ...content.venues.map((v) => `/venues/${v.slug}`), '/rental', ...RENTAL_PAGES.map((r) => `/rental/${r.slug}`)];
  if (key === 'cases') return ['/', '/cases', ...content.cases.map((c) => `/cases/${c.id}`)];
  if (key === 'faqs' || key === 'guide') return ['/guide'];
  if (key === 'articles') return ['/', '/journal', ...articlesOf(content).map((a) => `/journal/${a.slug}`)];
  if (key === 'settings') return ['/'];
  return [];
}

export const htmlEsc = esc;

// 받침에 맞는 조사: josa('메자닌 삼성', '은', '는') → '메자닌 삼성은'
export function josa(word, withFinal, withoutFinal) {
  const c = String(word).replace(/[^가-힣]+$/, '').slice(-1);
  if (!c) return word + withFinal;
  return word + ((c.charCodeAt(0) - 0xac00) % 28 ? withFinal : withoutFinal);
}
