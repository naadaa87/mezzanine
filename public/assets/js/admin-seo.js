// 메자닌 관리자 — 대관 가이드 글(검색용 글)과 검색 노출 설정
(() => {
  'use strict';
  const { S, api, esc, toast, confirmBox, views, reloadContent } = window.MZ;

  const COVER_PRESETS = [
    ['/assets/venue/samsung/exterior.jpg', '삼성 외관'],
    ['/assets/venue/samsung/dusk.jpg', '삼성 해 질 무렵 외관'],
    ['/assets/venue/samsung/a2f.jpg', '삼성 A동 2층'],
    ['/assets/venue/samsung/b1f.jpg', '삼성 B동 1층'],
    ['/assets/venue/bukgajwa/front.jpg', '북가좌 정면'],
    ['/assets/venue/bukgajwa/night.jpg', '북가좌 저녁 전면'],
    ['/assets/venue/bukgajwa/courtyard.jpg', '북가좌 중정'],
    ['/assets/venue/bukgajwa/a0f.jpg', '북가좌 지하 공연장'],
    ['/assets/venue/bukgajwa/a2f.jpg', '북가좌 A동 2층'],
    ['venue:hannam', '한남 대표 사진'],
    ['venue:samsung', '삼성 대표 사진'],
    ['venue:bukgajwa', '북가좌 대표 사진'],
  ];
  const coverPreview = (c) => {
    const m = String(c || '').match(/^(venue|case):([a-z0-9-]+)$/);
    if (m) return '';
    return /^\/(assets|media)\//.test(c || '') ? c : '';
  };
  const faqToText = (faq) => (faq || []).map((x) => (Array.isArray(x) ? x : [x.q, x.a])).map(([q, a]) => `Q. ${q}\nA. ${a}`).join('\n\n');
  function textToFaq(t) {
    const out = [];
    let cur = null;
    for (const raw of String(t || '').split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      if (/^Q[.:)]\s*/i.test(line)) { cur = [line.replace(/^Q[.:)]\s*/i, ''), '']; out.push(cur); }
      else if (/^A[.:)]\s*/i.test(line) && cur) cur[1] = line.replace(/^A[.:)]\s*/i, '');
      else if (cur) cur[1] = `${cur[1]} ${line}`.trim();
    }
    return out.filter(([q, a]) => q && a);
  }
  const commas = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
  const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const len = (s) => [...String(s || '')].length;

  async function saveArticles(list, msg) {
    await api('/content/articles', { method: 'PUT', body: { value: list } });
    await reloadContent();
    toast(msg);
  }

  // ── 대관 가이드 글 ────────────────────────────────────────────
  views.articles = async (main, parts) => {
    const list = JSON.parse(JSON.stringify(S.content.articles || []));
    if (!parts[0]) {
      const sorted = [...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      main.innerHTML = `<div class="head"><div><h1>대관 가이드 글</h1><p>홈페이지의 대관 가이드(/journal)에 보이는 글입니다. 검색과 AI 답변에 잘 걸리도록 고객이 실제로 묻는 질문을 제목으로 쓰고, 요약에 답을 먼저 적어 주세요.</p></div>
          <div class="head-actions"><a class="btn" href="/journal" target="_blank" rel="noopener">홈페이지에서 보기</a><a class="btn btn-point" href="#/articles/new">글 쓰기</a></div></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>제목</th><th>분류</th><th>상태</th><th>작성일</th><th>주소</th></tr></thead><tbody>
        ${sorted.map((a) => `<tr data-href="#/articles/${esc(a.slug)}"><td><b>${esc(a.title)}</b><br><span class="muted small">${esc((a.summary || '').slice(0, 70))}…</span></td><td>${esc(a.category || '')}</td><td>${a.status === 'draft' ? '<span class="muted">임시 저장</span>' : '공개'}</td><td>${esc(a.date || '')}</td>
          <td>${a.status === 'draft' ? `<span class="muted small">/journal/${esc(a.slug)}</span>` : `<a class="btn-text small" href="/journal/${esc(a.slug)}" target="_blank" rel="noopener">/journal/${esc(a.slug)}</a>`}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">아직 글이 없습니다.</td></tr>'}
        </tbody></table></div>
        <section class="card" style="margin-top:18px"><h2>글을 쓸 때</h2>
          <ul class="seo-tips">
            <li><b>제목</b>: 고객이 검색창에 칠 말을 앞에 둡니다. 예) “팝업스토어 장소 고르는 법”, “행사장 대관 견적은 어떻게 정해질까”</li>
            <li><b>요약</b>: 두세 문장으로 결론부터 적습니다. 검색 결과 설명과 AI 답변에 그대로 쓰입니다.</li>
            <li><b>본문</b>: 소제목(##)마다 한 가지 질문에 답하게 나눕니다. 지점 이름, 역, 평수처럼 확인된 사실을 넣고, 지점·행사별 안내 페이지로 링크를 겁니다.</li>
            <li><b>자주 묻는 질문</b>: 2~4개면 충분합니다. 검색 결과와 AI 답변에 질문과 답 형태로 쓰입니다.</li>
            <li>가격이나 수용 인원처럼 확인되지 않은 숫자는 쓰지 않습니다.</li>
          </ul></section>`;
      return;
    }

    const isNew = parts[0] === 'new';
    const idx = isNew ? -1 : list.findIndex((a) => a.slug === parts[0]);
    if (!isNew && idx < 0) { main.innerHTML = '<p class="err">글을 찾지 못했습니다.</p>'; return; }
    const a = isNew ? { slug: '', title: '', category: S.enums.ARTICLE_CATEGORIES?.[0] || '대관 준비', date: today(), updated: '', status: 'draft', cover: '', cover_alt: '', venues: [], keywords: [], summary: '', body: '## 첫 번째 소제목\n\n본문을 적어 주세요.\n', faq: [] } : list[idx];
    const cats = Array.from(new Set([...(S.enums.ARTICLE_CATEGORIES || []), ...list.map((x) => x.category).filter(Boolean)]));

    main.innerHTML = `<div class="head"><div><h1>${isNew ? '새 글' : esc(a.title)}</h1><p><a class="btn-text" href="#/articles">← 글 목록</a></p></div>
        <div class="head-actions">${!isNew && a.status !== 'draft' ? `<a class="btn" href="/journal/${esc(a.slug)}" target="_blank" rel="noopener">홈페이지에서 보기</a>` : ''}${!isNew ? '<button class="btn btn-danger" type="button" id="a-del">삭제</button>' : ''}<button class="btn btn-point" type="button" id="a-save">저장</button></div></div>
      <p class="err" id="a-err" hidden></p>
      <div class="cols cols-wide"><div>
        <section class="card"><h2>제목과 요약</h2>
          <label class="f"><span>제목 <small id="c-title"></small></span><input type="text" id="a-title" maxlength="120" value="${esc(a.title)}" placeholder="예: 팝업스토어 장소 고르는 법: 계약 전에 확인할 10가지"></label>
          <label class="f"><span>요약 <small>검색 결과 설명과 AI 답변에 쓰입니다. 결론부터 두세 문장 · <span id="c-sum"></span></small></span><textarea id="a-summary" rows="4" maxlength="400">${esc(a.summary)}</textarea></label>
          <div class="g2">
            <label class="f"><span>글 주소 <small>/journal/ 뒤에 붙는 영문 이름</small></span><input type="text" id="a-slug" value="${esc(a.slug)}" placeholder="popup-store-checklist" autocapitalize="none"></label>
            <label class="f"><span>분류</span><input type="text" id="a-cat" list="a-cats" value="${esc(a.category || '')}"><datalist id="a-cats">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label>
          </div>
        </section>
        <section class="card"><h2>본문 <small>간단한 표시법을 씁니다</small></h2>
          <textarea id="a-body" rows="26" class="mono">${esc(a.body)}</textarea>
          <p class="muted small" style="margin-top:8px">## 소제목 · ### 작은 제목 · - 목록 · 1. 번호 목록 · &gt; 메모 상자 · **굵게** · [링크 글자](/rental/popup-store) · 표는 | 칸 | 칸 | 형식</p>
        </section>
        <section class="card"><h2>자주 묻는 질문 <small>Q. 질문 다음 줄에 A. 답변</small></h2>
          <textarea id="a-faq" rows="8" placeholder="Q. 팝업스토어 장소는 언제부터 알아봐야 하나요?&#10;A. 공간 계약 뒤에 디자인과 제작이 이어지기 때문에 …">${esc(faqToText(a.faq))}</textarea>
        </section>
      </div><div>
        <section class="card"><h2>공개 설정</h2>
          <div class="g2">
            <label class="f"><span>상태</span><select id="a-status"><option value="published"${a.status !== 'draft' ? ' selected' : ''}>공개</option><option value="draft"${a.status === 'draft' ? ' selected' : ''}>임시 저장(홈페이지에 안 보임)</option></select></label>
            <label class="f"><span>작성일</span><input type="date" id="a-date" value="${esc(a.date || today())}"></label>
          </div>
          <label class="f"><span>고친 날 <small>내용을 크게 고쳤다면 적어 주세요. 검색엔진에 최신 글로 알립니다</small></span><input type="date" id="a-updated" value="${esc(a.updated || '')}"></label>
        </section>
        <section class="card"><h2>대표 이미지</h2>
          <label class="f"><span>이미지 <small>목록에서 고르거나 /media/번호, /assets/… 주소</small></span><input type="text" id="a-cover" list="a-covers" value="${esc(a.cover || '')}"><datalist id="a-covers">${COVER_PRESETS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</datalist></label>
          <div class="cover-prev" id="a-prev"></div>
          <label class="f"><span>이미지 설명 <small>사진에 무엇이 보이는지</small></span><input type="text" id="a-alt" maxlength="120" value="${esc(a.cover_alt || '')}"></label>
        </section>
        <section class="card"><h2>연결</h2>
          <span class="f-label">이 글에 나오는 지점</span>
          <div class="checks-row">${S.content.venues.map((v) => `<label class="ck"><input type="checkbox" value="${esc(v.slug)}" data-venue${(a.venues || []).includes(v.slug) ? ' checked' : ''}> ${esc(v.name)}</label>`).join('')}</div>
          <label class="f" style="margin-top:12px"><span>검색어 <small>쉼표로 구분. 글에서 다루는 표현</small></span><input type="text" id="a-kw" value="${esc((a.keywords || []).join(', '))}" placeholder="팝업스토어 장소, 팝업스토어 대관"></label>
        </section>
        <section class="card"><h2>검색 결과 미리 보기</h2><div class="serp" id="a-serp"></div></section>
      </div></div>`;

    const $ = (id) => main.querySelector(id);
    const drawCounts = () => {
      $('#c-title').textContent = `${len($('#a-title').value)}자 · 검색 결과에는 앞 30자 정도가 주로 보입니다`;
      const n = len($('#a-summary').value);
      $('#c-sum').textContent = `${n}자${n && (n < 60 || n > 180) ? ' (80~160자를 권합니다)' : ''}`;
      const c = $('#a-cover').value.trim();
      const src = coverPreview(c);
      $('#a-prev').innerHTML = src ? `<img src="${esc(src)}" alt="">` : c ? `<p class="muted small">${esc(c)} — 저장하면 그 지점의 첫 사진을 씁니다.</p>` : '';
      const slug = $('#a-slug').value.trim() || 'new-article';
      $('#a-serp').innerHTML = `<p class="serp-url">${esc((S.content.settings.site_url || location.origin).replace(/^https?:\/\//, ''))} › journal › ${esc(slug)}</p>
        <p class="serp-title">${esc($('#a-title').value || '제목')} | ${esc(S.content.settings.brand)}</p>
        <p class="serp-desc">${esc($('#a-summary').value || '요약을 적으면 여기에 보입니다.')}</p>`;
    };
    ['#a-title', '#a-summary', '#a-cover', '#a-slug'].forEach((id) => $(id).addEventListener('input', drawCounts));
    drawCounts();

    const err = $('#a-err');
    $('#a-save').addEventListener('click', async () => {
      err.hidden = true;
      const slug = $('#a-slug').value.trim().toLowerCase();
      const item = {
        ...a,
        slug,
        title: $('#a-title').value.trim(),
        summary: $('#a-summary').value.trim(),
        category: $('#a-cat').value.trim(),
        body: $('#a-body').value,
        faq: textToFaq($('#a-faq').value),
        status: $('#a-status').value,
        date: $('#a-date').value || today(),
        updated: $('#a-updated').value || '',
        cover: $('#a-cover').value.trim(),
        cover_alt: $('#a-alt').value.trim(),
        venues: Array.from(main.querySelectorAll('[data-venue]:checked')).map((x) => x.value),
        keywords: commas($('#a-kw').value),
      };
      if (!item.title || !item.summary) { err.textContent = '제목과 요약을 적어 주세요.'; err.hidden = false; return; }
      if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(slug)) { err.textContent = '글 주소는 영문 소문자, 숫자, 하이픈으로 두 글자 이상 적어 주세요. 예: popup-store-checklist'; err.hidden = false; return; }
      if (list.some((x, i) => x.slug === slug && i !== idx)) { err.textContent = '같은 주소의 글이 이미 있습니다. 다른 주소를 적어 주세요.'; err.hidden = false; return; }
      const next = [...list];
      if (idx >= 0) next[idx] = item; else next.unshift(item);
      try {
        await saveArticles(next, item.status === 'draft' ? '임시 저장했습니다' : '저장했습니다. 홈페이지와 검색엔진에 곧 반영됩니다.');
        location.hash = `#/articles/${slug}`;
        if (isNew || slug !== parts[0]) return;
        window.MZ.route();
      } catch (ex) { err.textContent = ex.message; err.hidden = false; }
    });
    const del = $('#a-del');
    if (del) del.addEventListener('click', async () => {
      if (!(await confirmBox(`“${a.title}” 글을 지웁니다. 홈페이지에서도 사라집니다.`, '삭제'))) return;
      try { await saveArticles(list.filter((_, i) => i !== idx), '글을 지웠습니다'); location.hash = '#/articles'; } catch (ex) { toast(ex.message, true); }
    });
  };

  // ── 검색 노출 ────────────────────────────────────────────────
  const CHECKS = [
    ['naver_sa', '네이버 서치어드바이저에 사이트 등록', '사이트 추가 → 소유 확인(HTML 태그 방식의 값을 아래 칸에 붙여 넣기) → 요청 → 사이트맵 제출에 sitemap.xml, RSS 제출에 rss.xml', 'https://searchadvisor.naver.com/console/board'],
    ['google_sc', '구글 서치 콘솔에 사이트맵 제출', 'Sitemaps 메뉴에 sitemap.xml 주소를 넣고 제출합니다. 소유 확인이 아직이면 HTML 태그 값을 아래 칸에 넣습니다.', 'https://search.google.com/search-console'],
    ['bing_wm', '빙 웹마스터 도구 등록', '구글 서치 콘솔에서 가져오기를 누르면 바로 등록됩니다. 빙 색인은 ChatGPT·Copilot 검색에도 쓰입니다.', 'https://www.bing.com/webmasters'],
    ['naver_place', '네이버 스마트플레이스에 지점별 등록', '“삼성동 대관”처럼 지역 검색은 네이버 지도 결과가 먼저 보입니다. 지점마다 업체를 등록하고 홈페이지 주소에 지점 페이지를 넣어 주세요.', 'https://new.smartplace.naver.com'],
    ['kakao_place', '카카오맵 장소 등록', '카카오맵·다음 검색의 장소 정보에 지점을 등록합니다.', 'https://business.kakao.com'],
    ['google_bp', '구글 비즈니스 프로필 등록', '구글 지도와 검색 결과 오른쪽 정보에 지점을 표시합니다.', 'https://business.google.com'],
    ['links', '인스타그램·블로그·리틀리 링크를 mezzanine.life로', '프로필 링크와 게시글 링크를 홈페이지 주소로 바꾸면 검색엔진이 사이트를 더 믿습니다. 링크 끝에 utm을 붙이면 KPI에서 경로별로 나뉩니다.', ''],
    ['listing', '공간 대관 플랫폼·매거진에 지점 등록', '팝업·대관 공간을 모아 보여 주는 사이트에 지점을 올리고 홈페이지 주소를 함께 적습니다.', ''],
  ];
  const codeOf = (v) => { const m = String(v || '').match(/content=["']([^"']+)["']/); return (m ? m[1] : String(v || '')).trim(); };

  views.seo = async (main) => {
    const s = S.content.settings;
    const seo = { ...(s.seo || {}) };
    const done = { ...(seo.done || {}) };
    const site = (s.site_url || location.origin).replace(/\/$/, '');
    main.innerHTML = `<div class="head"><div><h1>검색 노출</h1><p>네이버·구글·빙 검색과 AI 검색에 홈페이지가 잘 보이도록 관리합니다.</p></div></div>
      ${!s.site_url ? `<p class="err">설정 → 대표 주소가 비어 있습니다. https://mezzanine.life 를 넣고 저장해야 검색엔진에 대표 주소가 정확히 전달됩니다.</p>` : ''}
      <div class="cols"><div>
        <form class="card" id="vf"><h2>검색 사이트 소유 확인</h2>
          <p class="muted small" style="margin-bottom:12px">각 사이트에서 ‘HTML 태그’ 방식을 고르면 &lt;meta … content="값"&gt;이 나옵니다. 태그 전체를 붙여 넣어도 값만 골라 저장합니다. 저장하면 모든 페이지에 바로 들어갑니다.</p>
          <label class="f"><span>네이버 서치어드바이저</span><input type="text" name="naver" value="${esc(seo.naver || '')}" placeholder="naver-site-verification 값"></label>
          <label class="f"><span>구글 서치 콘솔</span><input type="text" name="google" value="${esc(seo.google || '')}" placeholder="google-site-verification 값"></label>
          <label class="f"><span>빙 웹마스터 도구</span><input type="text" name="bing" value="${esc(seo.bing || '')}" placeholder="msvalidate.01 값"></label>
          <button class="btn btn-point" type="submit">저장</button>
        </form>
        <section class="card"><h2>검색엔진에 제출할 주소</h2>
          <dl class="seo-urls">
            ${[['사이트맵', `${site}/sitemap.xml`], ['RSS(대관 가이드 글)', `${site}/rss.xml`], ['robots.txt', `${site}/robots.txt`], ['AI 검색용 요약', `${site}/llms.txt`]].map(([k, v]) => `<div><dt>${k}</dt><dd><a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a> <button class="btn-text small" type="button" data-copy="${esc(v)}">복사</button></dd></div>`).join('')}
          </dl>
        </section>
        <section class="card"><h2>바뀐 페이지 바로 알리기</h2>
          <p class="muted small" style="margin-bottom:12px">지점·사례·FAQ·대관 가이드 글을 저장하면 바뀐 페이지를 IndexNow로 네이버와 빙에 자동으로 알립니다. 전체 페이지를 한 번에 다시 알리고 싶을 때 아래 버튼을 누르세요. 구글은 사이트맵으로 따로 읽어 갑니다.</p>
          <button class="btn" type="button" id="ping">전체 페이지 알리기</button>
          <p class="small" id="ping-out" style="margin-top:10px"></p>
        </section>
      </div><div>
        <section class="card"><h2>등록할 곳 <small>끝낸 항목은 체크해 두세요</small></h2>
          <ul class="seo-checks">${CHECKS.map(([k, t, d, href]) => `<li><label class="ck"><input type="checkbox" data-done="${k}"${done[k] ? ' checked' : ''}> <b>${esc(t)}</b></label><p class="muted small">${esc(d)}${href ? ` <a class="btn-text" href="${href}" target="_blank" rel="noopener">열기</a>` : ''}</p></li>`).join('')}</ul>
        </section>
      </div></div>
      <section class="card"><h2>페이지별 검색 미리 보기 <small id="audit-sum"></small></h2>
        <div class="tbl-wrap"><table class="tbl seo-tbl"><thead><tr><th>페이지</th><th>검색 결과에 보이는 제목과 설명</th><th>구조화 데이터</th></tr></thead><tbody id="audit"><tr><td colspan="3" class="muted">불러오는 중입니다.</td></tr></tbody></table></div>
      </section>`;

    main.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('복사했습니다'); } catch { toast('복사하지 못했습니다', true); } }));
    const saveSeo = async (msg) => {
      const value = { ...S.content.settings, seo: { ...seo, done } };
      await api('/content/settings', { method: 'PUT', body: { value } });
      await reloadContent();
      toast(msg);
    };
    main.querySelector('#vf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      seo.naver = codeOf(f.naver.value); seo.google = codeOf(f.google.value); seo.bing = codeOf(f.bing.value);
      f.naver.value = seo.naver; f.google.value = seo.google; f.bing.value = seo.bing;
      try { await saveSeo('저장했습니다. 이제 각 사이트에서 소유 확인을 누르세요.'); } catch (ex) { toast(ex.message, true); }
    });
    main.querySelectorAll('[data-done]').forEach((c) => c.addEventListener('change', async () => {
      done[c.dataset.done] = c.checked;
      try { await saveSeo(c.checked ? '완료로 표시했습니다' : '완료 표시를 지웠습니다'); } catch (ex) { toast(ex.message, true); }
    }));
    const out = main.querySelector('#ping-out');
    main.querySelector('#ping').addEventListener('click', async (e) => {
      e.target.disabled = true;
      out.textContent = '보내는 중입니다.';
      try {
        const r = await api('/seo/ping', { method: 'POST', body: {} });
        out.textContent = `${r.count}개 주소를 보냈습니다. ${r.results.map((x) => `${x.endpoint.includes('naver') ? '네이버' : 'IndexNow(빙 등)'} ${x.status >= 200 && x.status < 300 ? '접수' : `응답 ${x.status}`}`).join(', ')}`;
      } catch (ex) { out.textContent = ex.message; }
      e.target.disabled = false;
    });

    try {
      const r = await api('/seo/audit');
      const warn = (row) => {
        const w = [];
        const tl = len(row.title);
        const dl = len(row.description);
        if (row.noindex) w.push('검색 제외');
        if (!row.h1) w.push('제목(H1) 없음');
        if (dl < 50) w.push('설명이 짧음');
        if (dl > 170) w.push('설명이 김');
        if (tl > 60) w.push('제목이 김');
        return w;
      };
      const rows = r.rows;
      const issues = rows.filter((x) => warn(x).length).length;
      main.querySelector('#audit-sum').textContent = `${rows.length}개 페이지${issues ? ` · 확인할 곳 ${issues}개` : ''}`;
      main.querySelector('#audit').innerHTML = rows.map((x) => {
        const w = warn(x);
        return `<tr><td><a href="${esc(x.path)}" target="_blank" rel="noopener">${esc(x.path)}</a>${w.length ? `<br><span class="seo-warn">${esc(w.join(', '))}</span>` : ''}</td>
          <td><p class="serp-title">${esc(x.title)}</p><p class="serp-desc">${esc(x.description)}</p><p class="muted small">본문 제목: ${esc(x.h1 || '없음')} · 글자 수 ${x.chars.toLocaleString('ko-KR')}</p></td>
          <td class="small">${esc(x.types.join(', ') || '없음')}</td></tr>`;
      }).join('');
    } catch (ex) {
      main.querySelector('#audit').innerHTML = `<tr><td colspan="3" class="err">${esc(ex.message)}</td></tr>`;
    }
  };
})();
