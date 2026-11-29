// 영문 페이지(외국 브랜드·기업·에이전시용): /en, /en/venues/{slug}
// 사실은 seed.js와 지점 소개서에 있는 내용만 옮깁니다. 평 → ㎡는 1평 = 3.3058㎡로 반올림.
import { esc } from '../util.js';
import { page, coverOf } from './layout.js';
import { mediaOf, imgTag, galBtn, hiddenItems, kindTag } from './pages.js';
import { siteOf, orgId, venueId, faqLd } from '../seo.js';

const sqm = (py) => `${Math.round(py * 3.3058).toLocaleString('en-US')} m²`;

// 지점별 영문 정보
export const EN_VENUES = {
  samsung: {
    area: 'Samseong-dong, Gangnam',
    address: '35-1 Bongeunsa-ro 68-gil, Gangnam-gu, Seoul',
    headline: 'Three detached buildings linked on the second floor, with a courtyard and terraces',
    lead: 'Mezzanine Samsung is a set of three detached buildings (A, B and C) around a courtyard on a quiet street in Samseong-dong, Gangnam. The second floors are linked, so guests can move between buildings, and the glass-roofed upstairs spaces fill with daylight. You can book a single building or all three.',
    facts: [['Size', `About 200 pyeong (approx. ${sqm(200)})`], ['Buildings', 'A, B and C, each with B1, 1F and 2F'], ['Past event', 'Standing networking party for 300 guests'], ['Booking', 'One building, or all three plus the courtyard']],
    features: ['Glass-roofed second floors with natural light', 'Second-floor walkway linking the three buildings', 'Courtyard and several terraces', 'Catering and drinks service (coffee, draft beer, wine) arranged on request', 'Two rooms on the C building second floor, useful as green rooms or breakout rooms'],
    access: [['Samseong Jungang Station (Line 9)', '5 min walk'], ['Seonjeongneung Station (Line 9, Suin-Bundang Line)', '10 min walk'], ['Seolleung Station (Line 2, Suin-Bundang Line)', '10 min walk'], ['Parking', 'Ask us']],
    good: ['Brand pop-ups', 'Product launches', 'Corporate events', 'Networking parties', 'Exhibitions', 'Photo and video shoots'],
  },
  bukgajwa: {
    area: 'Bukgajwa-dong, Seodaemun',
    address: '118 Eungam-ro, Seodaemun-gu, Seoul',
    headline: 'Three buildings with a basement live venue, a glass-walled floor and a rooftop',
    lead: 'Mezzanine Bukgajwa is three buildings, about 340 pyeong in total, on a 283-pyeong site facing Eungam-ro. Building A has a basement live venue with an LED backdrop, a street-facing ground floor, a glass-walled second floor and an 85-pyeong rooftop, so a pop-up, a show and a reception can run in one place.',
    facts: [['Site', `283 pyeong (approx. ${sqm(283)})`], ['Buildings', `3 buildings, about 340 pyeong (approx. ${sqm(340)})`], ['Rooftop', `85 pyeong (approx. ${sqm(85)})`], ['Parking', 'Up to 7 cars']],
    features: [`Basement live venue, 40 pyeong (approx. ${sqm(40)}), with LED backdrop and stage lighting`, 'Street-facing ground floor on Eungam-ro', 'Second floor enclosed in glass on all sides', 'Second-floor walkway and courtyard connecting the buildings', 'Suitable for pop-ups, exhibitions, events and café operation'],
    access: [['Jeungsan Station (Line 6)', 'About 10 min walk'], ['Parking', 'Up to 7 cars']],
    good: ['Pop-up stores', 'Markets with many brands', 'Live shows and showcases', 'Exhibitions', 'Brand events', 'Café or short-term retail'],
  },
  hannam: {
    area: 'Hannam-dong, Yongsan',
    address: '158 Hannam-daero, Yongsan-gu, Seoul (lower ground floor)',
    headline: 'A private 100-pyeong lower ground floor on Hannam-daero',
    lead: 'Mezzanine Hannam is the entire lower ground floor, 100 pyeong, of a building on Hannam-daero, across from Blue Square near Hangangjin Station. The L-shaped space has few columns, runs 30 m deep, and has dimmable lighting by zone, so the mood can be changed with lighting alone. It has its own entrances and does not share circulation with other tenants.',
    facts: [['Size', `100 pyeong (approx. ${sqm(100)})`], ['Layout', 'Entire lower ground floor, L-shaped'], ['Depth', '30 m'], ['Ceiling height', '2.8 m']],
    features: ['Dimmable lighting controlled by zone', 'Fully renovated in 2024, four ceiling-mounted HVAC units', 'Few columns across the L-shaped floor', 'Three entrances (two from Hannam-daero, one by the rear parking stairs)', 'Two restrooms and private circulation'],
    access: [['Hangangjin Station (Line 6)', 'Exit 2'], ['Landmark', 'Across from Blue Square'], ['Parking', '1 car']],
    good: ['Pop-up stores', 'Exhibitions', 'Brand events', 'Short-term retail'],
  },
};

const EVENTS = [
  ['Pop-up stores', 'One brand uses the whole building, so the façade, entrance and queue area can all carry the brand. Samsung, Bukgajwa and Hannam all host pop-ups.'],
  ['Exhibitions', 'Split an exhibition by floor or building. Choose daylight (Samsung, Bukgajwa second floors) or controlled lighting (Hannam).'],
  ['Product launches and press events', 'Run welcome, presentation, hands-on and lounge areas on different floors or buildings.'],
  ['Corporate events and year-end parties', 'Separate spaces for talks, dining and networking, with catering and drinks arranged on request.'],
  ['Networking parties', 'Samsung has hosted a standing party for 300 guests across three buildings and the courtyard.'],
  ['Live shows and showcases', 'Bukgajwa has a basement live venue with an LED backdrop and stage lighting.'],
  ['Markets', 'Bukgajwa hosted a three-day dessert and bakery market with 22 brands, using QR waitlists per brand.'],
  ['Photo and video shoots', 'Several looks in one building: daylit floors, terraces, courtyards, façades and a basement stage.'],
];

const FAQ_EN = [
  ['What is Mezzanine Seoul?', 'Mezzanine Seoul rents out whole buildings in Seoul as venues for pop-up stores, exhibitions, brand events, corporate events and parties. Mezzanine Samsung (Gangnam), Mezzanine Bukgajwa (Seodaemun) and Mezzanine Hannam (Yongsan) are open, and Mezzanine Eungam is coming soon. At every venue, one team has the building or floor to itself.'],
  ['How much does it cost to rent a venue?', 'Every booking is quoted individually, based on the venue, which buildings or floors you use, the dates and hours (including setup and teardown), and the type of event. Send us your dates and plans and we will reply with a quote.'],
  ['Can we rent only part of a building?', 'Yes. At Mezzanine Samsung you can book one of the three buildings or all of them, and at Mezzanine Bukgajwa you can book by building or floor. Mezzanine Hannam is booked as one 100-pyeong floor.'],
  ['How many guests can you accommodate?', 'Mezzanine Samsung has hosted a standing networking party for 300 guests using all three buildings and the courtyard. The right capacity depends on the venue, the spaces you use and whether guests are standing or seated, so we confirm it when we quote.'],
  ['Is setup and teardown time included?', 'Setup and teardown happen within your booking period, so include them when you tell us your dates. After the event, the space must be returned to its original condition.'],
  ['Can we visit the venue before booking?', 'Yes, site visits are by appointment. Tell us which venue you would like to see and a few dates that work for you.'],
  ['Can we bring our own catering or serve drinks?', 'Catering and drinks service are arranged event by event. Tell us what you have in mind and we will let you know what is possible.'],
  ['Do you speak English?', 'You can contact us in English through Instagram or KakaoTalk, or write your message in English in our inquiry form.'],
];

function contactBlock(content) {
  const ch = content.settings.channels || {};
  const email = content.settings.contact?.email;
  return `<section class="sec sec-tone" id="contact" aria-labelledby="h-contact"><div class="wrap two">
    <div>
      <h2 id="h-contact">Contact us</h2>
      <p class="lead-p">Tell us the venue you are interested in, your dates (including setup and teardown), the type of event and the expected number of guests. We will check availability and send you a quote.</p>
      <p class="lead-p">Our inquiry form is in Korean, but you are welcome to write your message in English.</p>
    </div>
    <div class="en-contact">
      <a class="btn btn-dark btn-lg" href="/inquiry">Open the inquiry form</a>
      ${ch.instagram ? `<a class="btn btn-line btn-lg" href="${esc(ch.instagram)}" target="_blank" rel="noopener">Message us on Instagram</a>` : ''}
      ${ch.kakao ? `<a class="btn btn-line btn-lg" href="${esc(ch.kakao)}" target="_blank" rel="noopener">KakaoTalk channel</a>` : ''}
      ${email ? `<a class="btn btn-line btn-lg" href="mailto:${esc(email)}">${esc(email)}</a>` : ''}
    </div>
  </div></section>`;
}

const faqHtml = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

// ── /en ───────────────────────────────────────────────────────
export function enHomePage(content, origin) {
  const site = siteOf(content, origin);
  const open = content.venues.filter((v) => v.status === 'open' && EN_VENUES[v.slug]);
  const cards = open.map((v) => {
    const e = EN_VENUES[v.slug];
    const cover = coverOf(content, 'venue', v.slug, '');
    return `<article class="fit">
      <a class="fit-fig" href="/en/venues/${esc(v.slug)}" tabindex="-1" aria-hidden="true">${cover ? `<img src="${esc(cover.sm)}" alt="" loading="lazy" decoding="async">` : ''}${cover && cover.kind === 'brand' ? '<span class="tag">Brand image</span>' : ''}</a>
      <div class="fit-body">
        <h3><a href="/en/venues/${esc(v.slug)}">${esc(v.name_en)}</a></h3>
        <p class="fit-where">${esc(e.area)} · ${esc(e.access[0][0])}, ${esc(e.access[0][1])}</p>
        <p class="fit-note">${esc(e.headline)}.</p>
        <p class="vc-chips">${e.facts.slice(0, 3).map(([, val]) => `<span>${esc(val)}</span>`).join('')}</p>
        <div class="fit-btns"><a class="btn btn-line btn-sm" href="/en/venues/${esc(v.slug)}">View venue</a></div>
      </div>
    </article>`;
  }).join('');

  const body = `<section class="phead"><div class="wrap">
      <p class="en">MEZZANINE SEOUL</p>
      <h1>Whole-building venues in Seoul for pop-ups, events and exhibitions</h1>
      <p class="rlead">Mezzanine Seoul rents out entire buildings in Seoul. Your team has the whole building, or a whole floor, to itself, from the entrance to the last room, so the space can be shaped around your brand or event. We operate venues in Samseong-dong (Gangnam), Bukgajwa-dong (Seodaemun) and Hannam-dong (Yongsan), with Eungam opening soon.</p>
      <p class="links"><a class="btn btn-dark btn-lg" href="#contact">Contact us</a><a class="btn btn-line btn-lg" href="#venues">See the venues</a></p>
    </div></section>
    <section class="sec sec-tight" id="venues" aria-labelledby="h-venues"><div class="wrap">
      <div class="sec-head"><h2 id="h-venues">Venues</h2><p>Three venues are open now. Mezzanine Eungam is preparing to open.</p></div>
      <div class="fits">${cards}</div>
    </div></section>
    <section class="sec sec-tone" id="events" aria-labelledby="h-events"><div class="wrap">
      <div class="sec-head"><h2 id="h-events">What you can host</h2></div>
      <div class="pts">${EVENTS.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
    </div></section>
    <section class="sec" id="booking" aria-labelledby="h-booking"><div class="wrap">
      <div class="sec-head"><h2 id="h-booking">How booking works</h2></div>
      <ol class="steps">
        <li><h3>Send an inquiry</h3><p>Share the venue, dates, number of guests and type of event.</p></li>
        <li><h3>Talk and visit</h3><p>We get in touch and arrange a site visit if you need one.</p></li>
        <li><h3>Review the quote</h3><p>We send a quote based on the spaces and dates you need.</p></li>
        <li><h3>Confirm the booking</h3><p>Once the contract is signed, your dates are confirmed.</p></li>
        <li><h3>Event day</h3><p>Use the space as agreed, from setup to teardown.</p></li>
      </ol>
    </div></section>
    <section class="sec" id="faq" aria-labelledby="h-faq"><div class="wrap narrow">
      <div class="sec-head"><h2 id="h-faq">Frequently asked questions</h2></div>
      ${faqHtml(FAQ_EN)}
    </div></section>
    ${contactBlock(content)}`;

  const jsonLd = [
    {
      '@type': 'Organization',
      '@id': orgId(site),
      name: 'Mezzanine Seoul',
      alternateName: [content.settings.brand, 'MEZZANINE SEOUL', 'Mezzanine'],
      url: `${site}/en`,
      logo: `${site}/assets/img/logo.png`,
      description: 'Mezzanine Seoul rents out whole buildings in Seoul as venues for pop-up stores, exhibitions, brand events, corporate events and parties.',
      areaServed: { '@type': 'City', name: 'Seoul' },
      sameAs: [content.settings.channels?.instagram, content.settings.channels?.blog, content.settings.channels?.kakao].filter(Boolean),
    },
    { '@type': 'WebPage', name: 'Mezzanine Seoul', url: `${site}/en`, inLanguage: 'en', about: { '@id': orgId(site) } },
    faqLd(FAQ_EN),
  ];
  return page({
    content, origin, path: '/en', lang: 'en', alternates: { ko: '/', en: '/en' }, jsonLd,
    fullTitle: 'Mezzanine Seoul | Whole-Building Venue Rental for Pop-ups & Events',
    description: 'Rent an entire building in Seoul for pop-ups, exhibitions, launches, corporate events and parties. Venues in Gangnam, Seodaemun and Hannam-dong.',
    body,
  });
}

// ── /en/venues/{slug} ─────────────────────────────────────────
export function enVenuePage(content, origin, v) {
  const e = EN_VENUES[v.slug];
  if (!e || v.status !== 'open') return null;
  const site = siteOf(content, origin);
  const media = mediaOf(content, `venue:${v.slug}`);
  const others = content.venues.filter((x) => x.slug !== v.slug && x.status === 'open' && EN_VENUES[x.slug]);
  const gallery = media.length
    ? `<div class="cgal" data-gallery>
        ${galBtn(media[0], v.name_en, `<span class="cg-main">${imgTag(media[0], { sm: false, alt: `${v.name_en}`, lazy: false })}${kindTag(media[0])}</span>`)}
        ${media.length > 1 ? `<div class="cg-row">${media.slice(1, 4).map((m, i) => galBtn(m, v.name_en, `${imgTag(m, { alt: `${v.name_en} photo ${i + 2}` })}${i === 2 && media.length > 4 ? `<span class="gal-more">+${media.length - 4}</span>` : ''}`)).join('')}</div>` : ''}
        ${hiddenItems(media.slice(4))}
      </div>`
    : v.hero_image ? `<img class="post-cover-img" src="${esc(v.hero_image)}" alt="${esc(v.name_en)}">` : '';
  const faq = [
    [`Where is ${v.name_en}?`, `${e.address}. ${e.access.filter(([k]) => k !== 'Parking').map(([k, val]) => `${k}: ${val}`).join('; ')}.`],
    [`How big is ${v.name_en}?`, e.facts.filter(([k]) => /Size|Buildings|Site|Depth|Ceiling|Rooftop/.test(k)).map(([k, val]) => `${k}: ${val}`).join('; ') + '.'],
    [`What events suit ${v.name_en}?`, `${e.good.join(', ')}.`],
    ['How is the price set?', 'Each booking is quoted individually based on the spaces you use, your dates and hours including setup and teardown, and the type of event.'],
  ];
  const body = `<section class="phead"><div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/en">Home</a> <span aria-hidden="true">›</span> <a href="/en#venues">Venues</a> <span aria-hidden="true">›</span> <span aria-current="page">${esc(v.name_en)}</span></nav>
      <h1>${esc(v.name_en)}</h1>
      <p class="rlead">${esc(e.lead)}</p>
      <p class="links"><a class="btn btn-dark btn-lg" href="#contact">Ask about dates</a><a class="btn btn-line btn-lg" href="/venues/${esc(v.slug)}" lang="ko" hreflang="ko">한국어 페이지</a></p>
    </div></section>
    ${gallery ? `<section class="sec sec-tight"><div class="wrap">${gallery}</div></section>` : ''}
    <section class="sec sec-tight"><div class="wrap two">
      <div>
        <h2>At a glance</h2>
        <dl class="rows">${e.facts.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
        <h2 style="margin-top:36px">Getting here</h2>
        <dl class="rows">
          <div><dt>Address</dt><dd>${esc(e.address)}</dd></div>
          ${e.access.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join('')}
          ${v.map?.naver ? `<div><dt>Map</dt><dd><a class="text-link" href="${esc(v.map.naver)}" target="_blank" rel="noopener">Naver Map</a></dd></div>` : ''}
        </dl>
      </div>
      <div>
        <h2>Features</h2>
        <ul class="ticks">${e.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <h2 style="margin-top:36px">Good for</h2>
        <p class="tags">${e.good.map((g) => `<span>${esc(g)}</span>`).join('')}</p>
      </div>
    </div></section>
    <section class="sec" aria-labelledby="h-vfaq"><div class="wrap narrow">
      <div class="sec-head"><h2 id="h-vfaq">Questions about ${esc(v.name_en)}</h2></div>
      ${faqHtml(faq)}
    </div></section>
    ${others.length ? `<section class="sec sec-tight" aria-label="Other venues"><div class="wrap"><nav class="chips" aria-label="Other venues">${others.map((x) => `<a href="/en/venues/${esc(x.slug)}">${esc(x.name_en)}</a>`).join('')}<a href="/en">All venues</a></nav></div></section>` : ''}
    ${contactBlock(content)}`;
  const jsonLd = [
    {
      '@type': ['EventVenue', 'LocalBusiness'],
      '@id': venueId(site, v.slug),
      name: v.name_en,
      alternateName: v.name,
      description: e.lead,
      url: `${site}/en/venues/${v.slug}`,
      address: { '@type': 'PostalAddress', streetAddress: e.address.split(', ')[0], addressLocality: e.address.split(', ')[1], addressRegion: 'Seoul', addressCountry: 'KR' },
      ...(media.length ? { image: media.slice(0, 6).map((m) => `${site}/media/${m.id}`) } : v.hero_image ? { image: [`${site}${v.hero_image}`] } : {}),
      ...(v.map?.naver ? { hasMap: v.map.naver } : {}),
      parentOrganization: { '@id': orgId(site) },
      amenityFeature: e.features.map((f) => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })),
    },
    faqLd(faq),
    { '@type': 'BreadcrumbList', itemListElement: [['Home', '/en'], ['Venues', '/en#venues'], [v.name_en, `/en/venues/${v.slug}`]].map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: site + p })) },
  ];
  const img = coverOf(content, 'venue', v.slug, '');
  return page({
    content, origin, path: `/en/venues/${v.slug}`, lang: 'en', alternates: { ko: `/venues/${v.slug}`, en: `/en/venues/${v.slug}` }, jsonLd,
    title: `${v.name_en} · Venue Rental in ${e.area}`,
    description: `${e.headline}. ${e.address}. Available for ${e.good.slice(0, 4).join(', ').toLowerCase()}.`.slice(0, 165),
    image: img ? img.src : v.hero_image || '', imageAlt: v.name_en, body,
  });
}

export const EN_PATHS = ['/en', ...Object.keys(EN_VENUES).map((s) => `/en/venues/${s}`)];
