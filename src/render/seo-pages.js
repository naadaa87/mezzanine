// 검색용 페이지: 행사별 대관 안내, 대관 가이드(글), 메자닌 소개, 대관 사례 상세
import { esc } from '../util.js';
import { page, coverOf, venueBy, ARROW } from './layout.js';
import { ctaBand, caseCard, compareTable, statChips, stationBadge, shortAddr, mediaOf, imgTag, galBtn, hiddenItems, kindTag, driveVideos, short } from './pages.js';
import { RENTAL_PAGES, rentalBy, rentalForType, ARTICLE_CATEGORIES } from '../seo-content.js';
import { siteOf, articlesOf, coverSrc, readMinutes, renderMarkdown, faqLd, articleLd, orgLd, venueId, eventLd } from '../seo.js';

const fmtDate = (d) => String(d || '').replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, '$1.$2.$3');
const crumbNav = (items) => `<nav class="crumb" aria-label="현재 위치"><a href="/">홈</a>${items.map((c, i) => (i === items.length - 1 ? ` <span aria-hidden="true">›</span> <span aria-current="page">${esc(c.name)}</span>` : ` <span aria-hidden="true">›</span> <a href="${esc(c.path)}">${esc(c.name)}</a>`)).join('')}</nav>`;
export { crumbNav };

const faqBlock = (list, title = '자주 묻는 질문', id = 'h-faq') => (list && list.length ? `<section class="sec" aria-labelledby="${id}"><div class="wrap narrow">
    <div class="sec-head"><h2 id="${id}">${esc(title)}</h2></div>
    <div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div></section>` : '');

const venuesFor = (content, r) => r.venues.map(([slug, note]) => ({ v: venueBy(content, slug), note })).filter((x) => x.v && x.v.status === 'open');

export function rentalTiles(content, list = RENTAL_PAGES) {
  return `<div class="rtiles">${list.map((r) => {
    const names = venuesFor(content, r).map(({ v }) => short(v));
    return `<a class="rtile" href="/rental/${esc(r.slug)}">
      <h3>${esc(r.h1)}</h3>
      <p>${esc(r.short)}</p>
      <span class="rtile-v">${names.length ? esc(names.join(' · ')) : ''}<span class="rtile-go">${ARROW}</span></span>
    </a>`;
  }).join('')}</div>`;
}

export function articleCards(content, list) {
  return `<div class="acards">${list.map((a) => {
    const img = coverSrc(content, a.cover, true);
    return `<article class="acard">
      <a class="acard-fig${img ? '' : ' is-empty'}" href="/journal/${esc(a.slug)}" tabindex="-1" aria-hidden="true">${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async">` : `<span>${esc(a.category || '')}</span>`}</a>
      <p class="acard-meta">${esc(a.category || '')}<span>${esc(fmtDate(a.date))}</span></p>
      <h3><a href="/journal/${esc(a.slug)}">${esc(a.title)}</a></h3>
      <p class="acard-sum">${esc(a.summary)}</p>
    </article>`;
  }).join('')}</div>`;
}

// ── 행사별 대관 안내 목록 ───────────────────────────────────────
export function rentalIndexPage(content, origin) {
  const site = siteOf(content, origin);
  const crumbs = [{ name: '행사별 대관', path: '/rental' }];
  const body = `<section class="phead"><div class="wrap">
      ${crumbNav(crumbs)}
      <p class="en" lang="en">RENTAL BY EVENT</p>
      <h1>행사별 대관 안내</h1>
      <p>팝업스토어, 전시, 브랜드 행사, 기업 행사, 파티, 공연, 마켓, 촬영, 단기 임대까지. 행사마다 잘 맞는 메자닌 지점과 준비할 것, 실제 사례를 정리했습니다.</p>
    </div></section>
    <section class="sec sec-tight"><div class="wrap">${rentalTiles(content)}</div></section>
    <section class="sec" aria-labelledby="h-compare"><div class="wrap">
      <div class="sec-head"><h2 id="h-compare">지점 한눈에 비교</h2><p>모든 지점은 건물이나 층 전체를 한 팀이 쓰고, 한 동이나 한 층만 쓰는 부분 대관도 가능합니다.</p></div>
      ${compareTable(content.venues.filter((v) => v.status === 'open'))}
    </div></section>
    ${ctaBand('어떤 행사인지<br>알려 주세요', '행사 내용과 날짜, 대략의 규모만 알려 주셔도 맞는 지점과 구성을 함께 제안합니다.', '', '견적 요청하기')}`;
  const jsonLd = {
    '@type': 'CollectionPage',
    name: '행사별 대관 안내',
    url: `${site}/rental`,
    inLanguage: 'ko-KR',
    hasPart: RENTAL_PAGES.map((r) => ({ '@type': 'WebPage', name: r.h1, url: `${site}/rental/${r.slug}` })),
  };
  return page({ content, origin, path: '/rental', title: '행사별 대관 안내 · 팝업스토어·전시·파티·기업 행사 공간', description: '서울 통건물 대관 메자닌의 행사별 안내입니다. 팝업스토어, 전시, 브랜드·기업 행사, 파티, 공연, 마켓, 촬영, 단기 임대에 맞는 지점과 준비할 것을 확인해 보세요.', body, active: 'rental', crumbs, jsonLd });
}

// ── 행사별 대관 안내 상세 ───────────────────────────────────────
export function rentalPage(content, origin, r) {
  const site = siteOf(content, origin);
  const crumbs = [{ name: '행사별 대관', path: '/rental' }, { name: r.h1, path: `/rental/${r.slug}` }];
  const fits = venuesFor(content, r);
  const others = content.venues.filter((v) => v.status === 'open' && !fits.some((f) => f.v.slug === v.slug));
  const cases = content.cases.filter((c) => (r.cases || []).includes(c.type));
  const arts = (r.articles || []).map((slug) => articlesOf(content).find((a) => a.slug === slug)).filter(Boolean);
  const inq = (slug = '') => `/inquiry?${slug ? `venue=${encodeURIComponent(slug)}&` : ''}type=${encodeURIComponent(r.event_type)}`;

  const fitRows = fits.map(({ v, note }) => {
    const cover = coverOf(content, 'venue', v.slug, '');
    const badge = stationBadge(v);
    return `<article class="fit">
      <a class="fit-fig" href="/venues/${esc(v.slug)}" tabindex="-1" aria-hidden="true">${cover ? `<img src="${esc(cover.sm)}" alt="" loading="lazy" decoding="async">` : ''}${cover && cover.kind === 'brand' ? '<span class="tag">브랜드 이미지</span>' : ''}</a>
      <div class="fit-body">
        <h3><a href="/venues/${esc(v.slug)}">${esc(v.name)}</a></h3>
        <p class="fit-where">${esc(shortAddr(v))}${badge ? ` · ${esc(badge)}` : ''}</p>
        <p class="fit-note">${esc(note)}</p>
        <p class="vc-chips">${statChips(v, 4).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        <div class="fit-btns"><a class="btn btn-line btn-sm" href="/venues/${esc(v.slug)}">공간 자세히 보기</a><a class="btn btn-soft btn-sm" href="${inq(v.slug)}">이 지점으로 견적 요청</a></div>
      </div>
    </article>`;
  }).join('');

  const body = `<section class="phead"><div class="wrap">
      ${crumbNav(crumbs)}
      <h1>${esc(r.h1)}</h1>
      <p class="rlead">${esc(r.lead)}</p>
      <p class="links"><a class="btn btn-dark btn-lg" href="${inq()}">${esc(r.label)} 견적 요청</a><a class="btn btn-line btn-lg" href="/brochure">공간소개서 받기</a></p>
    </div></section>
    <section class="sec sec-tight" aria-labelledby="h-why"><div class="wrap">
      <div class="sec-head"><h2 id="h-why">${esc(r.label)}에 통건물이 맞는 이유</h2></div>
      <div class="pts">${r.points.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
    </div></section>
    <section class="sec sec-tone" aria-labelledby="h-fit"><div class="wrap">
      <div class="sec-head"><h2 id="h-fit">지점별로 보면</h2>${others.length ? `<p>${esc(others.map((v) => v.name).join(', '))}도 행사 구성에 따라 가능하니 문의해 주세요.</p>` : ''}</div>
      <div class="fits">${fitRows}</div>
    </div></section>
    <section class="sec" aria-labelledby="h-check"><div class="wrap">
      <div class="sec-head"><h2 id="h-check">${esc(r.label)} 준비할 때 확인할 것</h2></div>
      <ul class="checks-list">${r.checklist.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ul>
    </div></section>
    ${cases.length ? `<section class="sec sec-tone" aria-labelledby="h-rcases"><div class="wrap">
      <div class="sec-head sec-head-row"><h2 id="h-rcases">메자닌에서 열린 행사</h2><a class="arrow-link" href="/cases">대관 사례 전체 ${ARROW}</a></div>
      <div class="cases">${cases.slice(0, 3).map((c) => caseCard(content, c)).join('')}</div>
    </div></section>` : ''}
    ${faqBlock(r.faq, `${r.label} 대관 자주 묻는 질문`)}
    ${arts.length ? `<section class="sec" aria-labelledby="h-rart"><div class="wrap">
      <div class="sec-head sec-head-row"><h2 id="h-rart">함께 읽으면 좋은 글</h2><a class="arrow-link" href="/journal">대관 가이드 전체 ${ARROW}</a></div>
      ${articleCards(content, arts)}
    </div></section>` : ''}
    <section class="sec sec-tight" aria-label="다른 행사 대관 안내"><div class="wrap">
      <nav class="chips" aria-label="다른 행사별 대관 안내">${RENTAL_PAGES.filter((x) => x.slug !== r.slug).map((x) => `<a href="/rental/${esc(x.slug)}">${esc(x.h1)}</a>`).join('')}</nav>
    </div></section>
    ${ctaBand(`${esc(r.label)} 일정이 정해졌다면`, '지점과 날짜, 대략의 규모만 적어 주셔도 됩니다. 접수 후 내 문의 조회에서 견적과 답변을 확인할 수 있습니다.', '', '견적 요청하기')}`;

  const jsonLd = [
    {
      '@type': 'Service',
      name: r.h1,
      serviceType: r.h1,
      description: r.description,
      url: `${site}/rental/${r.slug}`,
      provider: { '@type': 'Organization', '@id': `${site}/#org`, name: content.settings.brand },
      areaServed: { '@type': 'City', name: '서울' },
      keywords: r.keywords.join(', '),
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: `${site}/inquiry` },
    },
    { '@type': 'ItemList', name: `${r.h1} 가능한 지점`, itemListElement: fits.map(({ v }, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site}/venues/${v.slug}`, name: v.name })) },
    faqLd(r.faq),
  ];
  const img = fits.map(({ v }) => coverOf(content, 'venue', v.slug, '')).find(Boolean);
  return page({ content, origin, path: `/rental/${r.slug}`, title: r.title, description: r.description, body, active: 'rental', crumbs, jsonLd, image: img ? img.src : '', imageAlt: r.h1 });
}

// ── 대관 가이드 목록 ────────────────────────────────────────────
export function journalPage(content, origin, cat = '') {
  const site = siteOf(content, origin);
  const all = articlesOf(content);
  const cats = ARTICLE_CATEGORIES.filter((c) => all.some((a) => a.category === c));
  const c = cats.includes(cat) ? cat : '';
  const list = c ? all.filter((a) => a.category === c) : all;
  const crumbs = [{ name: '대관 가이드', path: '/journal' }];
  const body = `<section class="phead"><div class="wrap">
      ${crumbNav(crumbs)}
      <p class="en" lang="en">JOURNAL</p>
      <h1>대관 가이드</h1>
      <p>팝업스토어, 전시, 파티, 기업 행사를 준비할 때 알아두면 좋은 내용을 정리했습니다. 공간을 고르는 법부터 견적, 답사, 운영까지 메자닌에서 실제로 행사를 치르며 확인한 것들입니다.</p>
      ${cats.length > 1 ? `<nav class="chips" aria-label="분류" style="margin-top:22px"><a href="/journal"${c ? '' : ' aria-current="true"'}>전체</a>${cats.map((x) => `<a href="/journal?cat=${encodeURIComponent(x)}"${x === c ? ' aria-current="true"' : ''}>${esc(x)}</a>`).join('')}</nav>` : ''}
    </div></section>
    <section class="sec sec-tight"><div class="wrap">${list.length ? articleCards(content, list) : '<p class="muted">아직 올린 글이 없습니다.</p>'}</div></section>
    <section class="sec sec-tone" aria-labelledby="h-jr"><div class="wrap">
      <div class="sec-head"><h2 id="h-jr">행사별 대관 안내</h2><p>행사 종류마다 잘 맞는 지점과 준비할 것을 따로 정리해 두었습니다.</p></div>
      ${rentalTiles(content)}
    </div></section>
    ${ctaBand('준비 중인 행사가 있다면', '행사 내용만 알려 주셔도 맞는 공간과 구성을 함께 제안합니다.', '', '견적 요청하기')}`;
  const jsonLd = {
    '@type': 'Blog',
    '@id': `${site}/journal#blog`,
    name: `${content.settings.brand} 대관 가이드`,
    url: `${site}/journal`,
    inLanguage: 'ko-KR',
    publisher: { '@id': `${site}/#org` },
    blogPost: all.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: `${site}/journal/${a.slug}`, datePublished: a.date })),
  };
  return page({ content, origin, path: '/journal', title: '대관 가이드 · 팝업스토어·행사 준비 체크리스트', description: '팝업스토어 장소 고르는 법, 행사장 대관 견적, 사전 답사 체크리스트, 파티와 마켓 운영법까지. 서울 통건물 대관 메자닌이 정리한 대관 가이드입니다.', body, active: 'journal', crumbs, jsonLd });
}

// ── 대관 가이드 글 ─────────────────────────────────────────────
export function articlePage(content, origin, a) {
  const site = siteOf(content, origin);
  const crumbs = [{ name: '대관 가이드', path: '/journal' }, { name: a.title, path: `/journal/${a.slug}` }];
  const { html: bodyHtml, toc } = renderMarkdown(a.body);
  const img = coverSrc(content, a.cover);
  const venues = (a.venues || []).map((slug) => venueBy(content, slug)).filter((v) => v && v.status === 'open');
  const others = articlesOf(content).filter((x) => x.slug !== a.slug).sort((x, y) => (y.category === a.category) - (x.category === a.category)).slice(0, 3);
  const faq = (a.faq || []).map((x) => (Array.isArray(x) ? x : [x.q, x.a])).filter((x) => x[0] && x[1]);
  const rentals = RENTAL_PAGES.filter((r) => (r.articles || []).includes(a.slug)).slice(0, 4);

  const body = `<article class="post">
    <header class="post-head"><div class="wrap narrow">
      ${crumbNav(crumbs)}
      <p class="post-cat"><a href="/journal?cat=${encodeURIComponent(a.category || '')}">${esc(a.category || '대관 가이드')}</a></p>
      <h1>${esc(a.title)}</h1>
      <p class="post-meta"><span>${esc(content.settings.brand)}</span><time datetime="${esc(a.date)}">${esc(fmtDate(a.date))}</time>${a.updated && a.updated !== a.date ? `<span>${esc(fmtDate(a.updated))} 고침</span>` : ''}<span>읽는 데 약 ${readMinutes(a)}분</span></p>
    </div></header>
    ${img ? `<figure class="post-cover"><div class="wrap narrow"><img src="${esc(img)}" alt="${esc(a.cover_alt || a.title)}" fetchpriority="high" decoding="async"></div></figure>` : ''}
    <div class="wrap narrow post-body">
      <div class="post-sum"><p class="post-sum-k">한눈에 보기</p><p>${esc(a.summary)}</p></div>
      ${toc.length > 2 ? `<nav class="toc" aria-label="이 글의 순서"><p class="toc-k">이 글의 순서</p><ol>${toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></nav>` : ''}
      <div class="prose">${bodyHtml}</div>
      ${faq.length ? `<section class="post-faq" aria-labelledby="h-pfaq"><h2 id="h-pfaq">자주 묻는 질문</h2><div class="faq">${faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}</div></section>` : ''}
      ${venues.length ? `<section class="post-venues" aria-labelledby="h-pv"><h2 id="h-pv">이 글에 나온 공간</h2><ul>${venues.map((v) => `<li><a href="/venues/${esc(v.slug)}"><b>${esc(v.name)}</b><span>${esc(shortAddr(v))} · ${esc(v.headline)}</span></a></li>`).join('')}</ul></section>` : ''}
      ${rentals.length ? `<p class="post-rentals"><span>행사별 대관 안내</span>${rentals.map((r) => `<a href="/rental/${esc(r.slug)}">${esc(r.h1)}</a>`).join('')}</p>` : ''}
    </div>
  </article>
  ${others.length ? `<section class="sec" aria-labelledby="h-more"><div class="wrap">
    <div class="sec-head sec-head-row"><h2 id="h-more">다른 글</h2><a class="arrow-link" href="/journal">대관 가이드 전체 ${ARROW}</a></div>
    ${articleCards(content, others)}
  </div></section>` : ''}
  ${ctaBand('준비 중인 행사를<br>알려 주세요', '지점과 날짜, 대략의 규모만 적어 주셔도 견적을 준비할 수 있습니다.', '', '견적 요청하기')}`;

  return page({
    content, origin, path: `/journal/${a.slug}`, title: a.title, description: a.summary, body, active: 'journal', crumbs,
    type: 'article', published: a.date, modified: a.updated || a.date, image: img, imageAlt: a.cover_alt || a.title,
    jsonLd: [articleLd(content, site, a), faqLd(faq)],
  });
}

// ── 메자닌 소개 ────────────────────────────────────────────────
export function aboutPage(content, origin) {
  const site = siteOf(content, origin);
  const s = content.settings;
  const open = content.venues.filter((v) => v.status === 'open');
  const coming = content.venues.filter((v) => v.status === 'coming');
  const crumbs = [{ name: '메자닌 소개', path: '/about' }];
  const size = (v) => v.stats.filter((x) => ['규모', '건물'].includes(x.label)).map((x) => x.value)[0] || '';
  const body = `<section class="phead"><div class="wrap">
      ${crumbNav(crumbs)}
      <p class="en" lang="en">ABOUT MEZZANINE</p>
      <h1>메자닌 서울 소개</h1>
      <p>메자닌 서울은 서울의 통건물을 팝업스토어, 전시, 브랜드 행사, 파티 공간으로 대관하는 브랜드입니다. ${esc(open.map((v) => v.name).join(', '))}이 운영 중이고${coming.length ? ` ${esc(coming.map((v) => v.name).join(', '))}이 오픈을 준비하고 있습니다` : ''}.</p>
    </div></section>
    <section class="sec sec-tight"><div class="wrap two">
      <div>
        <h2>이름에 담긴 뜻</h2>
        <p class="lead-p">메자닌(mezzanine)은 건물의 층과 층 사이에 놓인 중간층을 뜻하는 건축 용어입니다. 메자닌 삼성과 메자닌 북가좌는 여러 동의 2층이 서로 이어져 있어, 손님이 건물과 건물 사이를 오가며 공간을 경험합니다. 공간과 공간을 잇고, 그 사이에서 새로운 장면이 생긴다는 생각을 이름에 담았습니다.</p>
      </div>
      <div>
        <h2>운영 방식</h2>
        <p class="lead-p">모든 지점은 건물이나 층 전체를 한 팀이 씁니다. 같은 시간에 다른 행사가 함께 열리지 않으니 입구부터 마지막 공간까지 행사에 맞게 꾸밀 수 있습니다. 한 동이나 한 층만 쓰는 부분 대관도 가능하고, 비용은 사용하는 공간과 기간, 행사 성격에 따라 건별로 견적을 드립니다.</p>
      </div>
    </div></section>
    <section class="sec sec-tone" aria-labelledby="h-facts"><div class="wrap two">
      <div>
        <h2 id="h-facts">메자닌 서울 한눈에</h2>
        <dl class="rows">
          <div><dt>운영 지점</dt><dd>${open.map((v) => `<a href="/venues/${esc(v.slug)}">${esc(v.name)}</a>`).join(', ')}${coming.length ? ` (${esc(coming.map((v) => v.name).join(', '))} 오픈 예정)` : ''}</dd></div>
          <div><dt>위치</dt><dd>${esc(open.map((v) => `${short(v)} ${v.district}`).join(' · '))}</dd></div>
          <div><dt>규모</dt><dd>${esc(open.map((v) => `${short(v)} ${size(v)}`).join(' · '))}</dd></div>
          <div><dt>대관 방식</dt><dd>건물·층 전체 단독 대관, 동·층 단위 부분 대관</dd></div>
          <div><dt>잘 맞는 행사</dt><dd>${RENTAL_PAGES.map((r) => `<a href="/rental/${esc(r.slug)}">${esc(r.label)}</a>`).join(', ')}</dd></div>
          <div><dt>견적</dt><dd>건별 견적. <a href="/inquiry">견적 요청</a> 후 <a href="/my">내 문의 조회</a>에서 확인</dd></div>
          <div><dt>공간소개서</dt><dd><a href="/brochure">연락처를 남기면 PDF로 바로 받기</a></dd></div>
        </dl>
      </div>
      <div>
        <h2>건물주와 함께 운영합니다</h2>
        <p class="lead-p">메자닌은 비어 있는 통건물을 대관 공간으로 기획하고 운영합니다. 공간 기획부터 대관 영업, 정산까지 메자닌이 맡고, 건물주는 호스트센터에서 예약과 매출을 확인합니다.</p>
        <p class="links"><a class="btn btn-line" href="/host">공간 파트너 안내</a></p>
      </div>
    </div></section>
    <section class="sec" aria-labelledby="h-acompare"><div class="wrap">
      <div class="sec-head"><h2 id="h-acompare">지점 비교</h2></div>
      ${compareTable(open)}
    </div></section>
    <section class="sec" aria-labelledby="h-arent"><div class="wrap">
      <div class="sec-head sec-head-row"><h2 id="h-arent">행사별 대관 안내</h2><a class="arrow-link" href="/rental">전체 보기 ${ARROW}</a></div>
      ${rentalTiles(content)}
    </div></section>
    ${ctaBand('메자닌에서 열고 싶은<br>행사가 있다면', '날짜와 대략의 규모만 알려 주셔도 견적을 준비할 수 있습니다.', '', '견적 요청하기')}`;
  const jsonLd = [{ '@type': 'AboutPage', name: '메자닌 서울 소개', url: `${site}/about`, inLanguage: 'ko-KR', about: { '@id': `${site}/#org` } }, orgLd(content, site)];
  return page({ content, origin, path: '/about', title: '메자닌 소개 · 서울 통건물 대관 브랜드', description: `메자닌 서울은 서울의 통건물을 팝업스토어·전시·브랜드 행사·파티 공간으로 대관하는 브랜드입니다. ${open.map((v) => v.name).join(', ')} 운영 중. 지점, 규모, 대관 방식을 소개합니다.`, body, active: '', crumbs, jsonLd });
}

// ── 대관 사례 상세 ─────────────────────────────────────────────
export function casePage(content, origin, c) {
  const site = siteOf(content, origin);
  const v = venueBy(content, c.venue);
  const media = mediaOf(content, `case:${c.id}`);
  const r = rentalForType(c.type);
  const crumbs = [{ name: '대관 사례', path: '/cases' }, { name: c.title, path: `/cases/${c.id}` }];
  const others = content.cases.filter((x) => x.id !== c.id).sort((x, y) => (y.venue === c.venue) - (x.venue === c.venue)).slice(0, 3);
  const fig = media.length
    ? `<div class="cgal" data-gallery>
        ${galBtn(media[0], c.title, `<span class="cg-main">${imgTag(media[0], { sm: false, alt: media[0].caption || c.title, lazy: false })}${kindTag(media[0])}</span>`)}
        ${media.length > 1 ? `<div class="cg-row">${media.slice(1, 4).map((m, i) => galBtn(m, m.caption || c.title, `${imgTag(m, { alt: m.caption || `${c.title} 사진 ${i + 2}` })}${i === 2 && media.length > 4 ? `<span class="gal-more">+${media.length - 4}</span>` : ''}`)).join('')}</div>` : ''}
        ${hiddenItems(media.slice(4))}
      </div>`
    : c.video
    ? `<button type="button" class="yt" data-yt="${esc(c.video)}" aria-label="${esc(c.title)} 영상 재생"><img src="https://i.ytimg.com/vi/${esc(c.video)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="play" aria-hidden="true"></span></button>`
    : '';

  const body = `<section class="phead"><div class="wrap">
      ${crumbNav(crumbs)}
      <h1>${esc(c.title)}</h1>
      <p>${esc([v ? v.name : '', c.type, c.date].filter(Boolean).join(' · '))}</p>
    </div></section>
    <section class="sec sec-tight"><div class="wrap">
      <article class="cdetail cdetail-solo${fig ? '' : ' no-fig'}">
        ${fig ? `<div class="cdetail-fig">${fig}</div>` : ''}
        <div class="cdetail-body">
          <p class="case-meta">${v ? `<a href="/venues/${esc(v.slug)}">${esc(v.name)}</a>` : ''}${c.date ? `<span>${esc(c.date)}</span>` : ''}</p>
          <h2>행사 소개</h2>
          <p>${esc(c.summary)}</p>
          <dl class="rows rows-sm">
            ${c.type ? `<div><dt>행사 유형</dt><dd>${r ? `<a href="/rental/${esc(r.slug)}">${esc(c.type)}</a>` : esc(c.type)}</dd></div>` : ''}
            ${v ? `<div><dt>장소</dt><dd><a href="/venues/${esc(v.slug)}">${esc(v.name)}</a> (${esc(v.address || v.district)})</dd></div>` : ''}
            ${c.scope ? `<div><dt>사용 공간</dt><dd>${esc(c.scope)}</dd></div>` : ''}
            ${(c.facts || []).length ? `<div><dt>규모·운영</dt><dd>${c.facts.map(esc).join(', ')}</dd></div>` : ''}
          </dl>
          ${driveVideos(c.drive_videos, c.title)}
          <p class="links">
            ${v ? `<a class="btn btn-dark" href="/inquiry?venue=${esc(v.slug)}&type=${encodeURIComponent(c.type || '')}">비슷한 행사 문의하기</a>` : ''}
            ${r ? `<a class="btn btn-line" href="/rental/${esc(r.slug)}">${esc(r.h1)} 안내</a>` : ''}
            ${c.link ? `<a class="text-link" href="${esc(c.link)}" target="_blank" rel="noopener">행사 안내 페이지</a>` : ''}
          </p>
        </div>
      </article>
    </div></section>
    ${v ? `<section class="sec sec-tone" aria-labelledby="h-cv"><div class="wrap">
      <div class="sec-head"><h2 id="h-cv">행사가 열린 공간</h2></div>
      <a class="cvenue" href="/venues/${esc(v.slug)}"><b>${esc(v.name)}</b><span>${esc(v.headline)}</span><span class="muted">${esc(v.address)}${v.access[0] ? ` · ${esc(v.access[0].label)} ${esc(v.access[0].value)}` : ''}</span><span class="arrow-link">공간 보기 ${ARROW}</span></a>
    </div></section>` : ''}
    ${others.length ? `<section class="sec" aria-labelledby="h-oc"><div class="wrap">
      <div class="sec-head sec-head-row"><h2 id="h-oc">다른 대관 사례</h2><a class="arrow-link" href="/cases">전체 보기 ${ARROW}</a></div>
      <div class="cases">${others.map((x) => caseCard(content, x)).join('')}</div>
    </div></section>` : ''}
    ${ctaBand('비슷한 행사를<br>준비하고 있다면', '행사 성격에 맞는 공간과 구성을 함께 제안합니다.', v ? v.slug : '')}`;
  const cover = media[0] ? `/media/${media[0].id}` : '';
  const where = v ? `${v.name}(${v.district})` : '메자닌';
  return page({
    content, origin, path: `/cases/${c.id}`, title: `${c.title} · ${v ? v.name : '메자닌'} 대관 사례`,
    description: `${where}에서 열린 ${c.title}${c.date ? `(${c.date})` : ''}. ${c.summary}`.slice(0, 160),
    body, active: 'cases', crumbs, image: cover, imageAlt: c.title, jsonLd: [eventLd(content, site, c, v)],
  });
}
