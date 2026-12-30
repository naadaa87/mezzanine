import { esc } from '../util.js';
import { wordmark } from './wordmark.js';
import { RENTAL_PAGES } from '../seo-content.js';
import { siteOf, ldGraph, breadcrumbLd } from '../seo.js';

const NAV = [
  { href: '/venues', label: '공간 찾기', key: 'venues' },
  { href: '/rental', label: '행사별 대관', key: 'rental' },
  { href: '/cases', label: '대관 사례', key: 'cases' },
  { href: '/brochure', label: '공간소개서', key: 'brochure' },
  { href: '/guide', label: '이용 안내', key: 'guide' },
];

export const ARROW = '<svg class="arr" viewBox="0 0 26 10" aria-hidden="true"><path d="M0 5h24M19 1l5 4-5 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

// 사진 종류 표시: 실제 사진이 아닌 이미지는 반드시 밝힙니다.
export const KIND_LABEL = { brand: '브랜드 이미지', staged: '연출 이미지' };
export const kindNote = (m) => KIND_LABEL[m.kind] || '';

// 기본 공유 이미지: 관리자에서 정한 site:og 이미지, 없으면 기본 파일
export const defaultShareImage = (content) => {
  const m = content.media['site:og'];
  return m && m.length ? `/media/${m[0].id}` : '/assets/img/og.png';
};

// 네이버 서치어드바이저 소유 확인(https://mezzanine.life, 2026-11-29). 관리자 → 검색 노출에 값을 넣으면 그 값이 우선
const NAVER_VERIFY = 'f05aa092645a089ebe3efc10f6c3625c32a01490';

// 첫 화면(홈) 제목. 검색 결과 제목으로 보이므로 브랜드와 핵심 검색어를 함께 둡니다.
export const HOME_TITLE = '메자닌 서울 | 서울 통건물 대관 · 팝업스토어 · 행사 · 파티 · 전시 공간';

export function page({ content, origin, path, title, description, body, active = '', jsonLd = null, scripts = [], noindex = false, image = '', imageAlt = '', bar = true, crumbs = null, type = 'website', published = '', modified = '', fullTitle: ft = '', lang = 'ko', alternates = null }) {
  if (lang === 'en') return pageEn({ content, origin, path, title, description, body, jsonLd, image, imageAlt, alternates, fullTitle: ft });
  const s = content.settings;
  const site = siteOf(content, origin);
  const fullTitle = ft || (title ? `${title} | ${s.brand}` : HOME_TITLE);
  const desc = description || s.description;
  const ch = s.channels || {};
  const shareImg = image || defaultShareImage(content);
  const isDefaultImg = shareImg === '/assets/img/og.png';
  const seo = s.seo || {};
  const graph = ldGraph([...(Array.isArray(jsonLd) ? jsonLd : [jsonLd]), noindex ? null : breadcrumbLd(site, crumbs)]);

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
${seo.google ? `<meta name="google-site-verification" content="${esc(seo.google)}">` : ''}
<meta name="naver-site-verification" content="${esc(seo.naver || NAVER_VERIFY)}">
${seo.bing ? `<meta name="msvalidate.01" content="${esc(seo.bing)}">` : ''}
<link rel="canonical" href="${esc(site + path)}">
${hreflangTags(site, alternates)}
<meta property="og:type" content="${type === 'article' ? 'article' : 'website'}">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="${esc(s.brand)}">
<meta property="og:title" content="${esc(title || fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(site + path)}">
<meta property="og:image" content="${esc(site)}${esc(shareImg)}">
${isDefaultImg ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' : ''}
<meta property="og:image:alt" content="${esc(imageAlt || title || s.brand)}">
${type === 'article' && published ? `<meta property="article:published_time" content="${esc(published)}T09:00:00+09:00">` : ''}
${type === 'article' && (modified || published) ? `<meta property="article:modified_time" content="${esc(modified || published)}T09:00:00+09:00">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title || fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(site)}${esc(shareImg)}">
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/logo.png">
<link rel="alternate" type="application/rss+xml" title="${esc(s.brand)} 대관 가이드" href="${esc(site)}/rss.xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/site.css?v=10">
${graph ? `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body${bar ? ' class="has-bar"' : ''}>
<a class="skip" href="#main">본문으로 건너뛰기</a>
${s.notice ? `<p class="notice">${esc(s.notice)}</p>` : ''}
<header class="top">
  <div class="wrap top-in">
    <a class="logo" href="/" aria-label="MEZZANINE ${esc(s.brand)} 홈">${wordmark({ cls: 'wm', stroke: 8 })}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="menu-label">메뉴</span><span class="menu-ico" aria-hidden="true"></span></button>
    <nav class="nav" id="nav" aria-label="주 메뉴">
      <div class="nav-main">${NAV.map((n) => `<a href="${n.href}"${active === n.key ? ' aria-current="page"' : ''}>${n.label}</a>`).join('')}</div>
      <div class="nav-side">
        <a class="nav-lang" href="${esc(alternates?.en || '/en')}" lang="en" hreflang="en">EN</a>
        <a class="nav-my" href="/my"${active === 'my' ? ' aria-current="page"' : ''}>내 문의 조회</a>
        <a class="nav-cta" href="/inquiry"${active === 'inquiry' ? ' aria-current="page"' : ''}>견적 요청</a>
      </div>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <a class="logo" href="/" aria-label="MEZZANINE ${esc(s.brand)} 홈">${wordmark({ cls: 'wm wm-foot', stroke: 8 })}</a>
      <p class="foot-line">서울의 통건물 대관, 메자닌 서울<br>공간에 여백을, 경험에 깊이를.</p>
    </div>
    <div class="foot-col">
      <h2>공간</h2>
      <ul>${content.venues.map((v) => `<li><a href="/venues/${esc(v.slug)}">${esc(v.name)}${v.status === 'coming' ? ' <small>오픈 예정</small>' : ''}</a></li>`).join('')}</ul>
    </div>
    <div class="foot-col">
      <h2>행사별 대관</h2>
      <ul>${RENTAL_PAGES.map((r) => `<li><a href="/rental/${r.slug}">${esc(r.label)} 대관</a></li>`).join('')}</ul>
    </div>
    <div class="foot-col">
      <h2>대관</h2>
      <ul>
        <li><a href="/inquiry">견적 요청</a></li>
        <li><a href="/brochure">공간소개서 받기</a></li>
        <li><a href="/my">내 문의 조회</a></li>
        <li><a href="/cases">대관 사례</a></li>
        <li><a href="/journal">대관 가이드</a></li>
        <li><a href="/guide">이용 안내</a></li>
      </ul>
    </div>
    <div class="foot-col">
      <h2>메자닌</h2>
      <ul>
        <li><a href="/about">메자닌 소개</a></li>
        <li><a href="/en" lang="en" hreflang="en">English</a></li>
        <li><a href="/host">공간 파트너 모집</a></li>
        <li><a href="/host/center">호스트센터</a></li>
      </ul>
    </div>
    <div class="foot-col">
      <h2>연락</h2>
      <ul>
        ${ch.kakao ? `<li><a href="${esc(ch.kakao)}" target="_blank" rel="noopener">카카오톡 채널</a></li>` : ''}
        ${ch.instagram ? `<li><a href="${esc(ch.instagram)}" target="_blank" rel="noopener">인스타그램</a></li>` : ''}
        ${ch.blog ? `<li><a href="${esc(ch.blog)}" target="_blank" rel="noopener">네이버 블로그</a></li>` : ''}
        ${ch.youtube ? `<li><a href="${esc(ch.youtube)}" target="_blank" rel="noopener">유튜브</a></li>` : ''}
        ${s.contact.phone ? `<li><a href="tel:${esc(s.contact.phone.replace(/[^\d+]/g, ''))}">${esc(s.contact.phone)}</a></li>` : ''}
        ${s.contact.email ? `<li><a href="mailto:${esc(s.contact.email)}">${esc(s.contact.email)}</a></li>` : ''}
      </ul>
    </div>
  </div>
  ${familyLinks()}
  <div class="wrap foot-legal">
    ${businessLine(s.business)}
    <p lang="en">© ${new Date().getFullYear()} ${esc(s.brand_en)}</p>
  </div>
</footer>
${bar ? `<nav class="mbar" aria-label="빠른 문의">
  <a class="mbar-main" href="/inquiry">견적 요청</a>
  ${ch.kakao ? `<a class="mbar-sub" href="${esc(ch.kakao)}" target="_blank" rel="noopener">카카오톡</a>` : `<a class="mbar-sub" href="/my">내 문의 조회</a>`}
</nav>` : ''}
<script src="/assets/js/track.js?v=8" defer></script>
<script src="/assets/js/site.js?v=8" defer></script>
${scripts.map((src) => `<script src="${src}?v=8" defer></script>`).join('\n')}
<script defer src="https://choisijun.com/k1.js" integrity="sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6" crossorigin="anonymous"></script>
</body>
</html>`;
}

// 한국어·영문 짝 페이지 표시(hreflang). x-default는 한국어
function hreflangTags(site, alt) {
  if (!alt || !alt.ko || !alt.en) return '';
  return [`<link rel="alternate" hreflang="ko" href="${esc(site + alt.ko)}">`, `<link rel="alternate" hreflang="en" href="${esc(site + alt.en)}">`, `<link rel="alternate" hreflang="x-default" href="${esc(site + alt.ko)}">`].join('\n');
}

// 영문 페이지 틀(외국 브랜드·기업용). 메뉴와 바닥글을 영문으로 씁니다.
function pageEn({ content, origin, path, title, description, body, jsonLd, image, imageAlt, alternates, fullTitle: ft }) {
  const s = content.settings;
  const site = siteOf(content, origin);
  const ch = s.channels || {};
  const fullTitle = ft || (title ? `${title} | Mezzanine Seoul` : 'Mezzanine Seoul | Whole-Building Venue Rental in Seoul for Pop-ups, Events & Exhibitions');
  const shareImg = image || '/assets/img/og.png';
  const graph = ldGraph(Array.isArray(jsonLd) ? jsonLd : [jsonLd]);
  const seo = s.seo || {};
  const NAV_EN = [['/en#venues', 'Venues'], ['/en#events', 'Events'], ['/en#booking', 'How to book'], ['/en#faq', 'FAQ']];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
${seo.google ? `<meta name="google-site-verification" content="${esc(seo.google)}">` : ''}
<meta name="naver-site-verification" content="${esc(seo.naver || NAVER_VERIFY)}">
${seo.bing ? `<meta name="msvalidate.01" content="${esc(seo.bing)}">` : ''}
<link rel="canonical" href="${esc(site + path)}">
${hreflangTags(site, alternates)}
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="ko_KR">
<meta property="og:site_name" content="Mezzanine Seoul">
<meta property="og:title" content="${esc(title || fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(site + path)}">
<meta property="og:image" content="${esc(site)}${esc(shareImg)}">
<meta property="og:image:alt" content="${esc(imageAlt || title || 'Mezzanine Seoul')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/logo.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/site.css?v=10">
${graph ? `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="is-en">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap top-in">
    <a class="logo" href="/en" aria-label="Mezzanine Seoul home">${wordmark({ cls: 'wm', stroke: 8 })}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="menu-label">Menu</span><span class="menu-ico" aria-hidden="true"></span></button>
    <nav class="nav" id="nav" aria-label="Main">
      <div class="nav-main">${NAV_EN.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>
      <div class="nav-side">
        <a class="nav-lang" href="${esc(alternates?.ko || '/')}" lang="ko" hreflang="ko">한국어</a>
        <a class="nav-cta" href="/en#contact">Contact us</a>
      </div>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in foot-en">
    <div class="foot-brand">
      <a class="logo" href="/en" aria-label="Mezzanine Seoul home">${wordmark({ cls: 'wm wm-foot', stroke: 8 })}</a>
      <p class="foot-line">Whole-building venues in Seoul<br>for pop-ups, events and exhibitions.</p>
    </div>
    <div class="foot-col">
      <h2>Venues</h2>
      <ul>${content.venues.filter((v) => v.status === 'open').map((v) => `<li><a href="/en/venues/${esc(v.slug)}">${esc(v.name_en)}</a></li>`).join('')}<li><span class="muted">Mezzanine Eungam <small>coming soon</small></span></li></ul>
    </div>
    <div class="foot-col">
      <h2>Contact</h2>
      <ul>
        ${ch.kakao ? `<li><a href="${esc(ch.kakao)}" target="_blank" rel="noopener">KakaoTalk channel</a></li>` : ''}
        ${ch.instagram ? `<li><a href="${esc(ch.instagram)}" target="_blank" rel="noopener">Instagram</a></li>` : ''}
        ${s.contact.email ? `<li><a href="mailto:${esc(s.contact.email)}">${esc(s.contact.email)}</a></li>` : ''}
        <li><a href="/inquiry">Inquiry form (Korean)</a></li>
      </ul>
    </div>
    <div class="foot-col">
      <h2>Language</h2>
      <ul><li><a href="${esc(alternates?.ko || '/')}" lang="ko" hreflang="ko">한국어</a></li><li><a href="/en" aria-current="true">English</a></li></ul>
    </div>
  </div>
  ${familyLinks(true)}
  <div class="wrap foot-legal"><p>© ${new Date().getFullYear()} ${esc(s.brand_en)}</p></div>
</footer>
<script src="/assets/js/track.js?v=8" defer></script>
<script src="/assets/js/site.js?v=8" defer></script>
<script defer src="https://choisijun.com/k1.js" integrity="sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6" crossorigin="anonymous"></script>
</body>
</html>`;
}

// 패밀리 사이트: 한국어·영문 바닥글에 함께 보입니다. 추가·수정은 이 목록에서 합니다. [이름, 설명, 영문 이름, 영문 설명, 주소]
const FAMILY = [
  ['주식회사 블랭크', '공실개발·공간 운영', 'BLANK Inc.', 'Space development company', 'https://blankgroup.kr'],
  ['메가스팟', '대형 행사장 대관', 'Megaspot', 'Large event venues', 'https://megaspot.kr'],
  ['소셜팩토리', '모임공간·코워킹', 'Social Factory', 'Meeting rooms & coworking', 'https://socialfactory.co.kr'],
  ['쏘플파티룸', '전국 무인 파티룸', 'Ssople Party Room', 'Self-service party rooms nationwide', 'https://ssople.com'],
  ['아웃테이블', '모임장 커뮤니티·행사 운영', 'Outable', 'Community for club organizers', 'https://outable.life'],
  ['레스텔', '시간제 휴식 공간', 'Restel', 'Hourly rest spaces', 'https://restel.kr'],
  ['플레이션', '게임파티룸', 'Playtion', 'Game party rooms', 'https://playtion.kr'],
  ['밍글카페', '24시간 무인 디저트카페', 'Mingle Cafe', '24-hour self-service dessert cafe', 'https://hellomingle.kr'],
  ['최시준', '개인 홈페이지', 'Choi Sijun', 'Personal website', 'https://choisijun.com'],
];

function familyLinks(en = false) {
  return `<nav class="wrap foot-family" aria-label="${en ? 'Family sites' : '패밀리 사이트'}">
    <h2>${en ? 'Family sites' : '패밀리 사이트'}</h2>
    <ul>${FAMILY.map(([ko, d, name, desc, url]) => `<li><a href="${url}" target="_blank" rel="noopener"><b>${esc(en ? name : ko)}</b><span>${esc(en ? desc : d)}</span></a></li>`).join('')}</ul>
  </nav>`;
}

function businessLine(b = {}) {
  const parts = [];
  if (b.company) parts.push(esc(b.company));
  if (b.ceo) parts.push(`대표 ${esc(b.ceo)}`);
  if (b.regno) parts.push(`사업자등록번호 ${esc(b.regno)}`);
  if (b.address) parts.push(esc(b.address));
  return parts.length ? `<p>${parts.join(' | ')}</p>` : '';
}

export const html = (body, status = 200, headers = {}) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-frame-options': 'SAMEORIGIN',
      ...headers,
    },
  });

// 대표 이미지: 저장된 사진이 있으면 첫 장, 없으면 유튜브 썸네일
export function coverOf(content, type, id, video) {
  const m = content.media[`${type}:${id}`];
  if (m && m.length) return { src: `/media/${m[0].id}`, sm: `/media/${m[0].id}?s=sm`, w: m[0].width, h: m[0].height, kind: m[0].kind || 'photo' };
  if (video) return { src: `https://i.ytimg.com/vi/${encodeURIComponent(video)}/hqdefault.jpg`, sm: `https://i.ytimg.com/vi/${encodeURIComponent(video)}/hqdefault.jpg`, w: 480, h: 360, kind: 'video' };
  return null;
}

export const venueBy = (content, slug) => content.venues.find((v) => v.slug === slug);

export const statusChip = (v) =>
  v.status === 'coming' ? '<span class="chip chip-soon">오픈 예정</span>' : '<span class="chip chip-open">대관 가능</span>';
