/*
 * 모바일 지문 모양 비교 — 빌드 없는 순수 JavaScript.
 * 분류·식별 문구·이미지·출처는 config.js(교육자료 기준)에 있고, 이 파일은 화면 흐름과 기기 내 저장을 담당합니다.
 * 간단 결과지 계산은 report-engine.js(fingerprint-report 원본 코드 번들)와 report-reference.js(유형 기준표 초기값)를 그대로 씁니다.
 * 결과 기록은 이 브라우저의 localStorage(STORE_KEY)에 저장합니다. 분석 스크립트는 없습니다.
 * 단, config.js의 lead.endpoint를 넣으면 postLead()가 회사 접수처로 신청 정보(이름·생년월일(입력한 경우)·고른 모양·별명 등)를 보냅니다.
 *   이 경우 개인정보 동의 문구와 처리방침에 수집 항목·목적·보관 기간을 실제와 같게 적어야 합니다.
 */
(() => {
  'use strict';
  const C = window.FIL_CONFIG;
  const app = document.getElementById('app');
  const STORE_KEY = 'fil_finger_compare_v3';
  const LEGACY_KEYS = ['fil_mobile_v2', 'fil_selfcheck_v1'];
  const UNKNOWN = 'unknown';
  const DIGITS = ['엄지', '검지', '중지', '약지', '소지'];
  const HANDS = { L: '왼손', R: '오른손' };
  const FINGERS = ['L', 'R'].flatMap(hand => DIGITS.map((digit, index) => ({ key: hand + (index + 1), hand, digit, index, label: `${HANDS[hand]} ${digit}` })));
  const SUBJECTS = { self: '나', child: '아이', companion: '함께 온 사람' };
  const VIEWS = { pair: '나란히', diagram: '도식', photo: '실제 지문' };
  const TYPES = new Map(C.types.map(t => [t.id, t]));
  const GROUPS = new Map(C.patternGroups.map(g => [g.id, g]));
  const UNKNOWN_COLOR = '#b9aaab';
  /* 진행 범위: quick = 왼손 엄지 하나(빠른 결과), four = 양손 엄지·검지(간단 결과지), full = 열 손가락 */
  const PLANS = { two: [0, 5], four: [0, 5, 1, 6], full: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
  /* 풀이(four) 흐름에서 손가락마다 붙는 이름: 왼손 = 보여지는 나, 오른손 = 타고난 나 */
  const ROLE_OF = { L1: '보여지는 나', R1: '타고난 나', L2: '숨은 성향', R2: '숨은 성향' };
  /* 이름을 넣고 시작한 풀이 흐름(무료 엄지 2개 → 결제 후 열 손가락) */
  const isFlow = r => !!r && (r.plan === 'two' || r.plan === 'four');
  /* 산 상품: report · couple · saju · bundle(= 셋 다 + 쿠폰) */
  const has = (r, item) => !!r && Array.isArray(r.items) && (r.items.includes(item) || (r.items.includes('bundle') && ['report', 'saju', 'couple', 'coupon'].includes(item)) || (r.items.includes('guest') && ['report', 'couple'].includes(item)));
  /* 초대(상대방이 보낸 엄지·답변)는 그 링크로 새로 시작한 기록에만 묶는다 — 이전 기록에 상대 없는 궁합이 뜨지 않게 */
  const invOf = r => (r && (r.inv || (r.guest && !r.invBound ? DB.invite : null))) || null;
  const isGuest = r => !!r && !!r.guest && !!invOf(r);
  /* 카톡 채널 추가가 먼저: 채널 추가 전에는 990원 버튼 대신 카톡 버튼을 보여 준다
     (카톡 장에서 '나중에 볼게요'를 누른 사람, 이미 결제한 사람, 궁합 링크로 온 사람은 예외) */
  /* C.kakaoFirst = true 이면 예전처럼 카톡 채널을 먼저 거쳐야 결제 버튼이 보임. 기본은 한 화면에서 고르기 */
  const payReady = r => !!r && (!C.kakaoFirst || !!r.channel || !!r.kakaoSkip || has(r, 'report') || isGuest(r));
  /* 3,900원 '전부 다'가 메인 결제. 아무것도 안 산 사람(초대받은 사람 제외)에게는 결제 버튼이 묶음 중심으로 열린다 */
  const sumAll = () => priceOf('report') + priceOf('saju') + priceOf('couple');
  const bundleFirst = r => !!(C.products && C.products.bundle) && !isGuest(r) && !['bundle', 'report', 'saju', 'couple'].some(k => has(r, k));
  const allPrice = () => `<s>${won(sumAll())}</s> ${won(C.products.bundle.price)}`;
  const payLabel = (r, txt, k = 'report') => bundleFirst(r) ? `${txt} · ${won(priceOf(k))}부터` : `${txt} · ${won(priceOf(k))}`;
  /* 3,900원 vs 990원 비교 상자: 990원도 당당히 보이되, 3,900원에 뭐가 더 들어 있는지 한눈에 */
  /* v12.55: 상품 이름·범위·내용은 config.js C.productInfo 한곳에서 가져와요 */
  const piOf = (r, k) => { const P = (C.productInfo || {})[k] || {}, child = isChild(r); return { name: (child && P.childName) || P.name || ((C.products || {})[k] || {}).name || k, scope: P.scope || '', includes: (child && P.childIncludes) || P.includes || [] }; };
  const planRows = r => { const sp = C.price || {}; return [
    ...['report', 'saju', 'star', 'couple', 'integ'].map(k => { const P = piOf(r, k); return [k, P.name, `${P.scope ? P.scope + ' · ' : ''}${P.includes.slice(0, 2).join(' · ')}`]; }),
    ['coupon', '대면 지문검사 할인 쿠폰', `${sp.offlineList && sp.offlineSpecial ? `${won(sp.offlineList)} → ${won(sp.offlineSpecial)} · ` : ''}${sp.couponTerms && !/^\[/.test(sp.couponTerms) ? sp.couponTerms : '전문가 1:1 상담'}`]]; };
  const planBox = (r, k, attr) => {
    const P = C.products[k], all = k === 'bundle', sum = sumAll();
    if (!all) {
      const name = piOf(r, k).name, IN = piOf(r, k).includes;
      const INx = IN.filter(Boolean);
      const OUT = planRows(r).filter(x => x[0] !== k).map(x => x[1]);
      return `<button type="button" class="plan plan-one" ${attr}>
        <span class="plan-head"><strong>${esc(name)}만</strong><span class="plan-price"><b>${won(P.price)}</b></span></span>
        ${piOf(r, k).scope ? `<span class="pl-scope">${esc(piOf(r, k).scope)}</span>` : ''}
        ${(k === 'report' || k === 'guest') && !answered(r.fingers.L2) ? `<span class="pl-step">결제 후 내 검지 2개를 확인하면 상세 분석이 열려요 · 필수 단계 · ${esc(C.indexTime || '약 1분')}</span>` : ''}
        <span class="pl-sub">${icon('check')}들어 있는 것</span>
        <ul class="pl-in">${INx.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
        <p class="pl-out-line">포함 안 돼요 · ${esc(OUT.map(x => x.split(' · ')[0].replace(/ 상세 풀이$/, '')).join(', '))}</p>
      </button>`;
    }
    const rows = planRows(r).map(([id, t, d]) => { const on = all || id === k; return `<li class="${on ? 'on' : 'off'}">${on ? icon('check') : '<span class="pl-x" aria-hidden="true">—</span>'}<span><b>${esc(t)}</b>${on && d && !all ? `<small>${esc(d)}</small>` : ''}</span>${all && !['coupon', 'integ', 'star'].includes(id) ? `<em>${won(priceOf(id))}</em>` : all && (id === 'integ' || id === 'star') ? '<em class="pl-only">전체 결제 전용</em>' : ''}</li>`; }).join('');
    return `<button type="button" class="plan ${all ? 'plan-all' : 'plan-one'}" ${attr}>
      ${all ? `<span class="pw-badge hot">${ownedPaid(r) ? `이미 산 ${won(ownedPaid(r))} 빼고 차액만` : '추천 · 모두 열기'}</span><span class="pl-coupon">${icon('coupon')}대면 지문검사 ${couponGap() ? `<b>${won(couponGap())} 할인</b> ` : '할인 '}쿠폰 포함</span>` : ''}
      <span class="plan-head"><strong>${all ? '전체 결제 · 모두 열기' : `${esc(planRows(r).find(x => x[0] === k)[1])}만`}</strong><span class="plan-price">${all ? `<s>${won(sum)}</s>` : ''}<b>${won(priceOf(k))}</b></span></span>
      <ul>${rows}</ul>
      ${all && !answered(r.fingers.L2) ? `<span class="pl-step">결제 후 내 검지 2개를 확인하면 상세 분석이 열려요 · 필수 단계 · ${esc(C.indexTime || '약 1분')}</span>` : ''}
      ${all && !ownedPaid(r) ? `<span class="plan-more">따로 사면 ${won(sum)} · 전체 결제는 ${won(P.price)}</span>` : ''}
    </button>`;
  };
  const couponGap = () => { const sp = C.price || {}; return sp.offlineList && sp.offlineSpecial ? sp.offlineList - sp.offlineSpecial : 0; };
  const kakaoBtn = (cls = 'btn kakao') => `<button type="button" class="${cls}" data-action="channel-unlock"><span class="kk" aria-hidden="true">TALK</span>카톡 채널 추가하고 무료로 더 보기</button>`;
  const kidSet = r => !!r && !!(C.survey && C.survey.kidAxes) && (r.subject === 'child' || (!!invOf(r) && !!invOf(r).k));
  /* 어른 궁합은 관계(연인·썸/배우자/친구/가족)마다 질문 세트가 다르다: 공통 6개 + 관계별 4개 */
  const relOf = (r, m) => (REL[m] ? m : r && REL[r.srel] ? r.srel : invOf(r) && REL[invOf(r).m] ? invOf(r).m : 'friend');
  const setOf = (r, m) => `${C.survey && C.survey.v3 ? 'v3-' : C.survey && C.survey.v2 ? 'v2-' : ''}${kidSet(r) ? 'kid' : `adult2-${relOf(r, m)}`}`;
  function svAxes(r, m) {
    const S = C.survey;
    if (S.v2) {
      /* 설문 2판: 공통 6 + 관계별 4 (아이는 10). 보기의 숨은 유형(t)은 화면에 내보내지 않아요 */
      if (!kidSet(r)) return S.common.map(id => S.axes.find(ax => ax.id === id)).filter(Boolean).concat((S.relAxes[relOf(r, m)] || []).slice(0, S.relCount));
      return r.subject === 'child' ? S.kidAxes : S.kidAxes.map(ax => ({ ...ax, q: ax.qp || ax.q, opts: ax.opts.map(o => ({ ...o, x: o.xp || o.x })) }));
    }
    if (!kidSet(r)) {
      const extra = S.relAxes && S.relAxes[relOf(r, m)], byId = Object.fromEntries(S.axes.map(ax => [ax.id, ax]));
      if (!extra || !S.common) return S.axes;
      /* 내 유형 전용 3문항: 문장은 유형마다 다르지만(사용자는 유형을 모름) 재는 건 주도권·마음 표현·속도로 같아서 두 사람 답을 비교할 수 있다 */
      const t = type(r && r.fingers && r.fingers.R1), Q = S.typeQ && (S.typeQ[t && t.id] || S.typeQ._default);
      const traits = Q && S.traits ? ['lead', 'express', 'pace'].map(k => ({ id: `t_${k}`, q: Q[k][0], a: Q[k][1], b: Q[k][2], ...S.traits[k] })) : [];
      return S.common.map(id => byId[id]).filter(Boolean).concat(extra.slice(0, S.relCount || extra.length), traits);
    }
    return r.subject === 'child' ? S.kidAxes : S.kidAxes.map(ax => ({ ...ax, q: ax.qp, a: ax.ap, b: ax.bp }));
  }
  const surveyReady = (r, m) => !!r && surveyDone(r.survey) && impOk(r.imp) && (r.sset || 'adult') === setOf(r, m);
  const firstBuy = () => !DB.records.some(x => Array.isArray(x.items) && x.items.length);
  const type = id => TYPES.get(id) || null;
  const group = id => GROUPS.get(id) || null;
  const ACTIVE = new Set(C.activeTypes || C.types.map(t => t.id));
  const typesOf = gid => C.types.filter(t => t.group === gid && ACTIVE.has(t.id));
  const validValue = v => v === UNKNOWN || TYPES.has(v);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkReady = v => typeof v === 'string' && /^https?:\/\//.test(v) && !v.includes('[');

  /* ---------- icons ---------- */
  const ICONS = {
    back: '<path d="m14 6-6 6 6 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.6M12 16.8h.01"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3M11 8.5v5M8.5 11h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    share: '<path d="M12 15V3.5m-4 4 4-4 4 4M5 12v7.5h14V12"/>',
    download: '<path d="M12 3.5V15m-4.5-4.5L12 15l4.5-4.5M5 19.5h14"/>',
    list: '<rect x="4.5" y="3.5" width="15" height="17" rx="3"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    people: '<circle cx="8.5" cy="8.5" r="3"/><path d="M3 19.5v-1a5.5 5.5 0 0 1 11 0v1M15.5 5.6a3 3 0 0 1 0 5.8M17 13.3a5 5 0 0 1 4 4.9v1.3"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 10.5v6M14 10.5v6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    delta: '<path d="M12 4 4 19h16Z"/><path d="M12 10v4"/>',
    hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7.5-6.5 7.5-2.6 0-4-1.3-5.4-3.6L3.4 14a1.5 1.5 0 0 1 2.5-1.6L8 15"/>',
    question: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.5h.01"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    report: '<path d="M6.5 3.5h7.5l4 4v13h-11.5z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    chart: '<path d="M4 19.5h16M7 16v-5M12 16V7M17 16v-8"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M14.6 9.3c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.2 1.6 2.6 2 2.7.8 2.7 2.1-1.2 2-2.7 2c-1.1 0-2.1-.5-2.7-1.3M12 6.5v1.5M12 16v1.5"/>',
    spark: '<path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>',
    alert: '<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17h.01"/>',
    puzzle: '<path d="M5 8.5h3.2a2 2 0 1 1 3.6 0H15v3.3a2 2 0 1 1 0 3.6V19H5z"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4M8.2 14.2A6 6 0 1 1 15.8 14.2c-.8.7-1.3 1.6-1.3 2.6v.7h-5v-.7c0-1-.5-1.9-1.3-2.6z"/>',
    briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5h6v2M3.5 12.5h17"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    mirror: '<ellipse cx="12" cy="9.5" rx="5.5" ry="6.5"/><path d="M12 16v4.5M9 20.5h6"/>',
    trend: '<path d="M4 17l5.5-5.5 3.5 3.5L20 8M15 8h5v5"/>',
    battery: '<rect x="3.5" y="8" width="15" height="8.5" rx="2"/><path d="M20.5 11v2.5M7 11.2v2.3M10 11.2v2.3"/>',
    eye: '<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3.5 9h17M12 9v11M12 9c-1.5-3.5-5-4-5-1.6C7 9 12 9 12 9zM12 9c1.5-3.5 5-4 5-1.6C17 9 12 9 12 9z"/>',
    door: '<path d="M6 20.5V4.5h10v16M4 20.5h16M13 12.5h.01"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12h9M17.5 12v3M20 12v2"/>',
    mail: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    bolt: '<path d="M13 3 5.5 13.5h5.5L10 21l8-11h-5.5z"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.8h.01M15 9.8h.01"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
    trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0zM8 6.5H5v1.5a3 3 0 0 0 3 3M16 6.5h3v1.5a3 3 0 0 1-3 3M12 13.5v4M8.5 20h7M10 17.5h4"/>',
    coupon: '<path d="M4 7.5h16v3a1.8 1.8 0 0 0 0 3.5v3H4v-3a1.8 1.8 0 0 0 0-3.5z"/><path d="M14 8.5v7" stroke-dasharray="1.5 2"/>',
    school: '<path d="M3.5 10 12 5l8.5 5M5.5 10v9.5h13V10M10 19.5v-5h4v5"/>',
    circle: '<circle cx="12" cy="12" r="7.5"/>',
    chat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2z"/><path d="M8.5 10.5h7"/>'
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  /* v13.4: 이모지 대신 한 가지 디자인의 선 아이콘으로 — 화면에 들어오는 글자에서만 바꾼다(속성·입력칸은 그대로) */
  const EMO = { '✨': 'spark', '🌟': 'star', '🎉': 'spark', '💰': 'coin', '⚠': 'alert', '🧩': 'puzzle', '🖐': 'hand', '💡': 'bulb', '💼': 'briefcase', '📅': 'calendar', '🪞': 'mirror', '🔍': 'zoom', '🔎': 'zoom', '💘': 'heart', '💞': 'heart', '📈': 'trend', '🔋': 'battery', '🛑': 'alert', '😮': 'eye', '👇': 'down', '🎁': 'gift', '💬': 'chat', '🗣': 'chat', '🔢': 'list', '📊': 'chart', '🔗': 'link', '💎': 'star', '⭕': 'circle', '😣': 'alert', '🚪': 'door', '🤝': 'people', '🍀': 'spark', '🧭': 'compass', '🔑': 'key', '💌': 'mail', '📩': 'mail', '⚡': 'bolt', '🧸': 'smile', '📜': 'report', '🔄': 'refresh', '🔁': 'refresh', '✅': 'check', '💪': 'bolt', '🎈': 'spark', '🎯': 'target', '🫂': 'heart', '🎲': 'spark', '🔮': 'eye', '🥇': 'trophy', '🔒': 'lock', '🎟': 'coupon', '📘': 'report', '🧑': 'people', '🏫': 'school', '📸': 'zoom', '★': 'star' };
  const EMO_SRC = '(' + Object.keys(EMO).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?';
  const EMO_RE = new RegExp(EMO_SRC, 'gu'), EMO_T = new RegExp(EMO_SRC, 'u');
  function deEmoji(root) {
    if (!root || !document.createTreeWalker) return;
    const skip = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|CANVAS)$/;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentNode && !skip.test(n.parentNode.nodeName) && EMO_T.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    for (const n of list) {
      const tpl = document.createElement('template');
      tpl.innerHTML = String(n.nodeValue).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(EMO_RE, (m, e) => icon(EMO[e], 'emo'));
      n.parentNode.replaceChild(tpl.content, n);
    }
  }
  try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType === 1) deEmoji(n); else if (n.nodeType === 3 && n.parentNode) deEmoji(n.parentNode); } }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { /* 오래된 브라우저는 이모지 그대로 */ }
  const brandPrint = () => `<svg class="brand-print" viewBox="0 0 160 180" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" aria-hidden="true"><path d="M24 87c0-78 112-78 112 0M44 94c0-50 72-50 72 0 0 30-10 56-20 70M64 98c0-24 32-24 32 0 0 24-7 45-20 62M34 103c0 20-5 35-9 44M54 107c-1 23-7 40-14 50"/></svg>`;

  /* 손바닥 쪽에서 본 손. 왼손은 엄지가 왼쪽, 오른손은 좌우 반전. */
  function handSvg(hand, active = -1, cls = '') {
    const lines = [[30, 89, 13, 64], [34, 60, 34, 22], [48, 60, 48, 14], [62, 60, 62, 20], [75, 63, 75, 34]];
    const pads = ['<ellipse cx="15" cy="67" rx="3.6" ry="4.8" transform="rotate(-35 15 67)"/>', '<ellipse cx="34" cy="24" rx="3.6" ry="4.8"/>', '<ellipse cx="48" cy="16" rx="3.6" ry="4.8"/>', '<ellipse cx="62" cy="22" rx="3.6" ry="4.8"/>', '<ellipse cx="75" cy="36" rx="3.4" ry="4.4"/>'];
    const parts = lines.map(([x1, y1, x2, y2], i) => `<g class="digit ${i === active ? 'on' : ''}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${i === active ? `<g class="pad">${pads[i]}</g>` : ''}</g>`).join('');
    const body = `<path class="palm" d="M25 56h56v26c0 15-10 24-24 24h-8c-14 0-24-9-24-23Z"/>${parts}`;
    return `<svg class="hand-svg ${cls}" viewBox="0 0 96 112" aria-hidden="true">${hand === 'R' ? `<g transform="translate(96 0) scale(-1 1)">${body}</g>` : body}</svg>`;
  }

  /* ---------- state ---------- */
  const blankUI = () => ({ screen: 'home', recordId: null, pendingSubject: null, step: 0, stage: 'group', group: null, editing: false, editBase: null, compareId: null, sq: 0, after: null });
  const SVN = () => { const S = C.survey; return S && S.common && S.relCount ? S.common.length + S.relCount : S && S.axes ? S.axes.length : 10; };
  const ANS = () => (C.survey && C.survey.v2 ? 'a-e' : 'ab');
  const surveyDone = v => new RegExp(`^[${ANS()}]{${SVN()}}$`).test(v || '');
  const impOk = v => new RegExp(`^[01]{${SVN()}}$`).test(v || '');
  const DB = { records: [], view: 'pair', notice: null, invite: null, ref: null, pals: [], nick: '' };
  let UI = blankUI();
  let storageOK = true;
  const uid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const newRecord = (subject, fingers = {}, migrated = false, plan = 'full', extra = {}) => ({ id: uid(), subject, fingers, createdAt: Date.now(), updatedAt: Date.now(), done: false, migrated, plan, name: '', birth: '', lead: false, paid: false, survey: '', imp: '', feedback: 0, channel: false, items: [], ...extra });
  const rec = (id = UI.recordId) => DB.records.find(r => r.id === id) || null;
  const answered = v => validValue(v);
  const answeredCount = r => FINGERS.filter(f => answered(r.fingers[f.key])).length;
  const planOf = r => PLANS[r && r.plan] || PLANS.full;
  const nextStepIn = (r, step) => { const p = planOf(r), i = p.indexOf(step); return i >= 0 && i < p.length - 1 ? p[i + 1] : null; };
  const prevStepIn = (r, step) => { const p = planOf(r), i = p.indexOf(step); return i > 0 ? p[i - 1] : null; };
  const firstMissing = r => planOf(r).find(i => !answered(r.fingers[FINGERS[i].key]));
  const planDest = r => (r.plan === 'two' ? (r.done ? 'report' : 'analyzing') : r.plan === 'four' ? 'report' : 'review');
  /* v14: 이름을 먼저 묻지 않아요. 이름이 없으면 '당신' · '우리 아이'로 불러요 */
  const nameOf = r => (r && r.name ? r.name : r && r.subject === 'child' ? '우리 아이' : r && r.subject === 'companion' ? SUBJECTS.companion : '당신');
  const nim = r => { const n = nameOf(r); if (r && r.subject === 'child' && r.name) { const c = n.charCodeAt(n.length - 1); return esc(n) + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : ''); } return `${esc(n)}${r && r.name ? '님' : ''}`; };
  /* 강점·주의 한 줄: 앱 말투(C.voice)가 있으면 그걸, 없으면 회사 결과지 문구 */
  const voiceOf = (r, b, i) => { const V = C.voice && C.voice[isChild(r) ? 'child' : 'adult']; const v = V && V[b.id]; return (v && v[i]) || (i ? refOf(b).cautions[0] : refOf(b).strengths[0]) || ''; };
  const strOf = (r, b) => voiceOf(r, b, 0), cauOf = (r, b) => voiceOf(r, b, 1);
  const nimJ = (r, a, b) => withJosa(nim(r), a, b);
  const editHome = r => (isFlow(r) ? 'report' : 'review');

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 3, taxonomyVersion: C.taxonomyVersion, records: DB.records, view: DB.view, notice: DB.notice, invite: DB.invite, ref: DB.ref, pals: DB.pals, nick: DB.nick, marks: markOn(), ui: UI }));
      storageOK = true;
    } catch (_) { storageOK = false; }
  }
  function cleanRecord(r) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string') return null;
    const fingers = {};
    FINGERS.forEach(f => { const v = r.fingers && r.fingers[f.key]; if (validValue(v)) fingers[f.key] = v; });
    const now = Date.now();
    return { id: r.id.slice(0, 40), subject: SUBJECTS[r.subject] ? r.subject : 'self', fingers, createdAt: Number(r.createdAt) || now, updatedAt: Number(r.updatedAt) || now, done: !!r.done, migrated: !!r.migrated, plan: PLANS[r.plan] ? r.plan : r.plan === 'quick' ? 'two' : 'full',
      name: typeof r.name === 'string' ? r.name.slice(0, 10) : '', birth: /^\d{8}$/.test(r.birth) ? r.birth : '', cal: ['s', 'l', 'll'].includes(r.cal) ? r.cal : 's', btime: /^\d{4}$/.test(r.btime || '') ? r.btime : '', gender: r.gender === 'm' || r.gender === 'f' ? r.gender : '', place: typeof r.place === 'string' && /^[a-z]{2,12}$/.test(r.place) ? r.place : '', lead: !!r.lead, paid: !!r.paid, survey: new RegExp(`^[${ANS()}-]{${SVN()}}$`).test(r.survey || '') ? r.survey : ''   /* v13.5: c·d·e 답이 새로고침 때 지워지던 문제 수정 */, imp: impOk(r.imp) ? r.imp : '', feedback: Number.isInteger(r.feedback) && r.feedback >= 0 && r.feedback <= 5 ? r.feedback : 0,
      channel: !!r.channel, items: Array.isArray(r.items) ? r.items.filter(x => ['report', 'saju', 'couple', 'bundle', 'guest'].includes(x)) : [], guest: !!r.guest, sset: /^(v[23]-)?(kid|adult2?(-(couple|spouse|friend|family))?)$/.test(r.sset || '') ? r.sset : 'adult',
      hits: r.hits && typeof r.hits === 'object' ? Object.fromEntries(Object.entries(r.hits).filter(([k, x]) => /^[0-4]$/.test(k) && (x === 'y' || x === 'n'))) : {},
      hitSent: !!r.hitSent, storyDone: !!r.storyDone, review: typeof r.review === 'string' ? r.review.slice(0, 300) : '', kakaoSkip: !!r.kakaoSkip, sent: r.sent && REL[r.sent.m] ? { m: r.sent.m, at: Number(r.sent.at) || 0 } : null, inv: r.inv ? cleanInvite(r.inv) : null, snap: cleanSnap(r.snap), csnap: cleanCsnap(r.csnap), fsnap: cleanFsnap(r.fsnap), invBound: !!r.invBound, unsure: r.unsure && typeof r.unsure === 'object' ? Object.fromEntries(FINGERS.filter(f => r.unsure[f.key] === true).map(f => [f.key, true])) : {}, slide: Number.isInteger(r.slide) && r.slide >= 0 && r.slide < 30 ? r.slide : 0, srel: ['couple', 'spouse', 'friend', 'family'].includes(r.srel) ? r.srel : '', seenTabs: Array.isArray(r.seenTabs) ? r.seenTabs.filter(x => typeof x === 'string' && /^[a-z]{2,10}$/.test(x)).slice(0, 12) : [], justPaid: ['report', 'bundle', 'guest'].includes(r.justPaid) ? r.justPaid : '', fourNew: !!r.fourNew, pending: r.pending && /^[\w-]{6,64}$/.test(r.pending.orderId || '') && (C.products || {})[r.pending.item] ? { orderId: r.pending.orderId, item: r.pending.item, amount: Number(r.pending.amount) || 0, at: Number(r.pending.at) || 0 } : null, orders: Array.isArray(r.orders) ? r.orders.filter(x => /^[\w-]{6,64}$/.test(x)).slice(-20) : [] };
  }
  function cleanUI(u) {
    const ui = { ...blankUI(), ...(u && typeof u === 'object' ? u : {}) };
    if (!SCREENS[ui.screen]) return blankUI();
    ui.step = Number.isInteger(ui.step) && ui.step >= 0 && ui.step < 10 ? ui.step : 0;
    ui.stage = ui.stage === 'type' && GROUPS.has(ui.group) ? 'type' : 'group';
    if (ui.stage === 'group') ui.group = null;
    ui.editing = !!ui.editing && ui.screen === 'finger';
    if (ui.screen === 'guide' || ui.screen === 'how') return SUBJECTS[ui.pendingSubject] ? ui : blankUI();
    if (ui.screen === 'gate') ui.screen = 'report';
    if (['finger', 'review', 'result', 'report', 'compare', 'apply', 'analyzing', 'survey'].includes(ui.screen) && !rec(ui.recordId)) return blankUI();
    ui.sq = Number.isInteger(ui.sq) && ui.sq >= 0 && ui.sq <= SVN() ? ui.sq : 0;
    if (ui.screen === 'compare' && (!rec(ui.compareId) || ui.compareId === ui.recordId)) ui.screen = 'result';
    return ui;
  }
  const cleanNick = s => (typeof s === 'string' ? s.replace(/[<>"'&]/g, '').trim().slice(0, 10) : '');
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) { d = null; }
    if (d && d.v === 3) {
      DB.records = (Array.isArray(d.records) ? d.records : []).map(cleanRecord).filter(Boolean);
      DB.view = VIEWS[d.view] ? d.view : 'pair';
      DB.notice = d.notice === 'moved' || d.notice === 'cleared' ? d.notice : null;
      DB.invite = cleanInvite(d.invite);
      DB.ref = cleanRef(d.ref);
      DB.pals = (Array.isArray(d.pals) ? d.pals : []).map(p => { const inv = cleanInvite(p && p.inv); return inv && inv.b && inv.f ? { inv, at: Number(p.at) || 0 } : null; }).filter(Boolean).slice(0, 60);
      DB.nick = cleanNick(d.nick);
      DB.marks = d.marks !== false;
      UI = cleanUI(d.ui);
    }
  }
  /*
   * 이전 버전 저장분(sessionStorage): 이름·생년월일·동의·체험결제 상태가 들어 있을 수 있어 모두 지운다.
   * fil_mobile_v2의 손가락 값 중 현재 교육자료 유형 ID와 정확히 같은 값만 새 기록으로 옮긴다.
   * A–D 체험 값이나 fil_selfcheck_v1 형식은 실제 분류로 바꾸지 않는다.
   */
  function migrateLegacy() {
    let found = false, moved = 0;
    for (const storeName of ['sessionStorage', 'localStorage']) {
      let store; try { store = window[storeName]; } catch (_) { continue; }
      for (const key of LEGACY_KEYS) {
        let raw = null; try { raw = store.getItem(key); } catch (_) { raw = null; }
        if (raw == null) continue;
        found = true;
        if (key === 'fil_mobile_v2') {
          try {
            const d = JSON.parse(raw);
            (Array.isArray(d && d.people) ? d.people.slice(0, 2) : []).forEach((p, i) => {
              const fingers = {};
              FINGERS.forEach(f => { const v = p && p.fingers && p.fingers[f.key]; if (TYPES.has(v)) fingers[f.key] = v; });
              if (!Object.keys(fingers).length) return;
              DB.records.push(newRecord(p.role === 'child' ? 'child' : i ? 'companion' : 'self', fingers, true));
              moved++;
            });
          } catch (_) { /* 형식이 다르면 옮기지 않는다 */ }
        }
        try { store.removeItem(key); } catch (_) {}
      }
    }
    if (found) DB.notice = moved ? 'moved' : 'cleared';
  }
  /* 유입 경로 표시(?ref= 또는 utm_source=). 상담 신청 때 함께 보내 어느 릴스·게시물에서 왔는지 알 수 있게 한다. */
  /* 친구·연인·가족이 보낸 초대: { a: 겉 유형, b: 속 유형, n: 보낸 사람 이름, m: couple|friend|family } */
  const REL = { couple: '연인·썸', spouse: '배우자', friend: '친구', family: '가족' };
  function cleanInvite(v) {
    if (typeof v === 'string') return TYPES.has(v) ? { a: v, b: null, n: '', m: 'friend' } : null;
    if (!v || typeof v !== 'object' || !TYPES.has(v.a)) return null;
    return { a: v.a, b: TYPES.has(v.b) ? v.b : null, n: typeof v.n === 'string' ? v.n.replace(/[<>"'&]/g, '').slice(0, 10) : '', m: REL[v.m] ? v.m : 'friend', s: new RegExp(`^[${ANS()}]{${SVN()}}[01]{${SVN()}}$`).test(v.s || '') ? v.s : '', g: /^\d$/.test(String(v.g ?? '')) ? Number(v.g) : null, k: v.k === 1 || v.k === '1' || v.k === true ? 1 : 0, f: typeof v.f === 'string' ? v.f.replace(/[^\w-]/g, '').slice(0, 40) : '',
      ys: new RegExp(`^[${ANS()}]{${SVN()}}[01]{${SVN()}}$`).test(v.ys || '') ? v.ys : '',
      yw: typeof v.yw === 'string' && /^[\w-]+\.[\w-]+$/.test(v.yw) && v.yw.split('.').every(x => TYPES.has(x)) ? v.yw : '',
      yg: /^\d$/.test(String(v.yg ?? '')) ? Number(v.yg) : v.yg === 'x' || v.yg === -1 ? -1 : null,
      bn: /^[1-9]$/.test(String(v.bn ?? '')) ? Number(v.bn) : null,
      ks: /^[1-9]$/.test(String(v.ks ?? '')) ? Number(v.ks) : null, yks: /^[1-9]$/.test(String(v.yks ?? '')) ? Number(v.yks) : null };
  }
  function cleanSnap(v) {
    if (!v || typeof v !== 'object' || typeof v.sig !== 'string') return null;
    const nums = x => Array.isArray(x) && x.length <= 8 && x.every(n => Number.isInteger(n) && n >= 0 && n <= 100) ? x.slice() : null;
    const mix = nums(v.mix), a = nums(v.a), b = nums(v.b); if (!mix || !a || !b) return null;
    const earn = Array.isArray(v.earn) && v.earn.every(e => Array.isArray(e) && typeof e[0] === 'string' && Number.isInteger(e[1])) ? v.earn.slice(0, 8).map(e => [e[0].slice(0, 20), e[1]]) : null;
    return { v: typeof v.v === 'string' ? v.v.slice(0, 40) : '', sig: v.sig.slice(0, 80), mix, a, b, earn, hsig: typeof v.hsig === 'string' ? v.hsig.slice(0, 80) : '', hid: nums(v.hid) };
  }
  /* v12.35: 네 손가락 풀이 문장 고정 — 처음 본 문장을 저장해 두고, 문구표가 나중에 바뀌어도 같은 손가락이면 처음 문장을 보여 줘요 */
  function cleanFsnap(v) {
    if (!v || typeof v !== 'object' || typeof v.sig !== 'string' || !v.x || typeof v.x !== 'object') return null;
    const str = (x, n = 400) => (typeof x === 'string' ? x.slice(0, n) : ''), x = v.x;
    if (!x.story || !Array.isArray(x.story.paras) || !Array.isArray(x.fingers)) return null;
    return { sig: v.sig.slice(0, 120), x: { v: str(x.v, 40), sig: str(x.sig, 120), outerNick: str(x.outerNick, 40), innerNick: str(x.innerNick, 40), main: str(x.main, 20), sub: str(x.sub, 20), tip: str(x.tip),
      fingers: x.fingers.slice(0, 4).map(g => ({ key: str(g.key, 4), finger: str(g.finger, 20), role: str(g.role, 40), chip: str(g.chip, 20), id: str(g.id, 20), name: str(g.name, 20) })),
      story: { gap: str(x.story.gap, 8), paras: x.story.paras.slice(0, 6).map(p => ({ key: str(p.key, 10), title: str(p.title, 20), text: str(p.text, 600) })) } } };
  }
  function cleanCsnap(v) {
    if (!v || typeof v !== 'object') return {};
    return Object.fromEntries(Object.entries(v).filter(([k, x]) => typeof k === 'string' && k.length < 200 && Array.isArray(x) && Number.isInteger(x[0]) && typeof x[1] === 'string').slice(-12).map(([k, x]) => [k, [x[0], x[1].slice(0, 12)]]));
  }
  function cleanRef(v) { return typeof v === 'string' && /^[\w.-]{1,40}$/.test(v) ? v : null; }
  function pruneEmpty() {
    /* 아직 아무것도 안 고른 기록을 지울 때, 거기 묶인 초대는 되돌려 둔다 */
    const lost = DB.records.find(r => !r.done && answeredCount(r) === 0 && r.invBound && r.inv); if (lost && !DB.invite) DB.invite = { ...lost.inv };
    DB.records = DB.records.filter(r => r.done || answeredCount(r) > 0); }

  /* ---------- tally ---------- */
  function tally(r) {
    const types = {}, groups = { unknown: 0 };
    C.patternGroups.forEach(g => { groups[g.id] = 0; });
    let confirmed = 0, unknown = 0;
    FINGERS.forEach(f => {
      const t = type(r.fingers[f.key]);
      if (t) { types[t.id] = (types[t.id] || 0) + 1; groups[t.group]++; confirmed++; } else unknown++;
    });
    groups.unknown = unknown;
    const max = Math.max(0, ...Object.values(types));
    const top = max ? C.types.filter(t => types[t.id] === max) : [];
    const noLeader = max === 1 && top.length > 1;
    return { types, groups, confirmed, unknown, max, top: noLeader ? [] : top, noLeader };
  }
  const subjectName = r => SUBJECTS[r.subject] || '나';
  const fmtDate = ts => { const d = new Date(ts); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
  const fmtDateTime = ts => { const d = new Date(ts); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  /* ---------- navigation & history ---------- */
  const keyOf = u => {
    switch (u.screen) {
      case 'guide': case 'how': return `${u.screen}|${u.pendingSubject}`;
      case 'finger': return `finger|${u.recordId}|${u.step}|${u.stage}|${u.group || ''}|${u.editing ? 'e' : ''}`;
      case 'review': case 'result': case 'report': case 'apply': case 'analyzing': case 'gate': return `${u.screen}|${u.recordId}`;
      case 'survey': return `survey|${u.recordId}|${u.sq}`;
      case 'compare': return `compare|${u.recordId}|${u.compareId}`;
      default: return u.screen;
    }
  };
  let ignorePop = 0, popWaiters = [];
  const waitPop = () => new Promise(resolve => {
    const done = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(() => { popWaiters = popWaiters.filter(f => f !== done); ignorePop = Math.max(0, ignorePop - 1); resolve(); }, 700);
    popWaiters.push(done);
  });
  function syncFinger(u) {
    const t = type(rec(u.recordId)?.fingers[FINGERS[u.step].key]);
    u.stage = t ? 'type' : 'group';
    u.group = t ? t.group : null;
  }
  function rememberScroll() {
    const st = history.state;
    if (st && st.fil === 3) try { history.replaceState({ ...st, scrollY: window.scrollY }, ''); } catch (_) {}
  }
  /*
   * opts.back: "돌아가기" 성격의 이동. 바로 앞 기록이 목적지와 같으면 history.back()으로 돌아가고,
   *            아니면 현재 기록을 바꿔치기(replace)해 브라우저 뒤로가기와 앱 뒤로가기가 어긋나지 않게 한다.
   * opts.reuse: 바로 앞 기록이 목적지와 같으면 history.back(), 아니면 새 기록(push).
   */
  function go(next, opts = {}) {
    const target = { ...UI, ...next };
    if (target.screen !== 'guide' && target.screen !== 'how') target.pendingSubject = null;
    if (target.screen !== 'report') target.bask = false;
    if (target.screen !== 'finger') { target.stage = 'group'; target.group = null; target.editing = false; target.editBase = null; }
    else if (!('stage' in next) && (UI.screen !== 'finger' || UI.step !== target.step || UI.recordId !== target.recordId)) syncFinger(target);
    const st = history.state;
    if ((opts.back || opts.reuse) && st && st.fil === 3 && st.from === keyOf(target)) { history.back(); return; }
    rememberScroll();
    const replace = !!(opts.back || opts.replace);
    const depth = st && st.fil === 3 ? (st.depth || 0) + (replace ? 0 : 1) : 0;
    const from = replace ? (st && st.from) || null : keyOf(UI);
    UI = target;
    try { history[replace ? 'replaceState' : 'pushState']({ fil: 3, ui: { ...UI }, from, depth, scrollY: 0 }, ''); } catch (_) {}
    render({ top: true, focus: true });
  }
  function appBack() {
    const st = history.state;
    if (st && st.fil === 3 && st.from) { history.back(); return; }
    go(logicalParent(), { back: true });
  }
  function logicalParent() {
    switch (UI.screen) {
      case 'guide': return { screen: 'home' };
      case 'gather': return rec() && rec().done ? { screen: 'report' } : { screen: 'home' };
      case 'how': return { screen: 'intro' };
      case 'finger': {
        const r = rec();
        if (UI.editing) return { screen: editHome(r) };
        if (UI.stage === 'type') return { stage: 'group', group: null };
        const p = prevStepIn(r, UI.step);
        if (p != null) return { step: p };
        if (r && r.plan === 'two' && !r.done) return { screen: 'how', pendingSubject: r.subject };
        if (r && r.plan !== 'full') return { screen: 'home' };
        return { screen: 'guide', pendingSubject: r?.subject || 'self' };
      }
      case 'review': return rec()?.done ? { screen: 'result' } : { screen: 'finger', step: 9 };
      case 'compare': return { screen: 'result' };
      case 'report': return { screen: isFlow(rec()) ? 'home' : 'result' };
      case 'apply': { const r = rec(); return { screen: !r ? 'home' : isFlow(r) ? 'report' : 'result' }; }
      case 'analyzing': return { screen: 'home' };
      case 'survey': return UI.sq > 0 ? { sq: UI.sq - 1 } : { screen: 'report' };
      default: return { screen: 'home' };
    }
  }
  window.addEventListener('popstate', e => {
    if (ignorePop > 0) { ignorePop--; const ws = popWaiters; popWaiters = []; ws.forEach(f => f()); return; }
    if (modal) { modal.finish(false, true); return; }
    const st = e.state;
    if (st && st.fil === 3) {
      UI = cleanUI(st.ui);
      { const rr = DB.records.find(x => x.id === UI.recordId);
        if ((UI.screen === 'finger' || UI.screen === 'analyzing') && rr && rr.done && firstMissing(rr) == null) UI = blankUI(); }
      try { history.replaceState({ ...st, ui: { ...UI }, filModal: false }, ''); } catch (_) {}
      render({ focus: true, scrollY: st.scrollY || 0 });
    } else {
      UI = blankUI();
      try { history.replaceState({ fil: 3, ui: { ...UI }, from: null, depth: 0, scrollY: 0 }, ''); } catch (_) {}
      render({ focus: true, top: true });
    }
  });

  /* ---------- render ---------- */
  const dockObserver = 'ResizeObserver' in window ? new ResizeObserver(entries => entries.forEach(en => setDockHeight(en.target))) : null;
  function setDockHeight(el) { document.documentElement.style.setProperty('--dock-h', (el ? Math.ceil(el.getBoundingClientRect().height) : 0) + 'px'); }
  /* v15: 성인은 아이보리·네이비·옐로, 우리 아이는 파스텔. 캐릭터는 두 화면에서 똑같다 */
  const kidMode = () => (UI.screen === 'how' ? UI.pendingSubject === 'child' : !['home', 'intro', 'records', 'gather'].includes(UI.screen) && !!rec() && isChild(rec()));
  function render(opts = {}) {
    if (UI.screen === 'home' || UI.screen === 'records') pruneEmpty();
    app.innerHTML = `<div class="screen screen-${UI.screen}${opts.focus ? ' enter' : ''}${kidMode() ? ' kid' : ''}">${SCREENS[UI.screen]()}</div>`;
    persist();
    restorePics();
    if (dockObserver) dockObserver.disconnect();
    const dockEl = app.querySelector('.action-dock');
    setDockHeight(dockEl);
    if (dockEl && dockObserver) dockObserver.observe(dockEl);
    if (opts.top) window.scrollTo(0, 0);
    else if (opts.scrollY != null) { const y = opts.scrollY; window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); }
    if (opts.focus) { const h = app.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    if (UI.screen === 'result' || UI.screen === 'report') schedulePrepareCard();
    if (UI.screen === 'analyzing') scheduleAnalyzing();
    document.body.classList.toggle('sheet-open', UI.screen === 'finger' && UI.stage === 'type');
  }
  const topbar = ({ title = '', sub = '', back = true, brand = false } = {}) => `<header class="topbar">
    ${brand ? `<span class="brand">${brandPrint()}<span>FINGER INSIGHT LAB</span></span>` : back ? `<button type="button" class="icon-button" data-action="back" aria-label="뒤로">${icon('back')}</button>` : '<span class="icon-spacer"></span>'}
    ${brand ? '' : `<div class="top-title"><strong>${title}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`}
    <button type="button" class="icon-button help-button" data-action="help" aria-label="도움말">${icon('help')}</button>
  </header>`;
  const dock = ({ primary, secondary, status = '', disabled = false }) => `<div class="action-dock">
    ${status ? `<p class="dock-status" aria-live="polite">${status}</p>` : ''}
    <div class="dock-buttons">
      ${secondary ? `<button type="button" class="btn secondary" data-action="${secondary[1]}">${secondary[0]}</button>` : ''}
      ${primary ? `<button type="button" class="btn primary" data-action="${primary[1]}" ${disabled ? 'disabled aria-disabled="true"' : ''}>${primary[0]}</button>` : ''}
    </div>
  </div>`;

  /* 개요 그림(1536×1024)의 세 칸 중 하나. 칸의 지문 전체와 삼각점 표시가 들어가도록 위아래 여백만 덜어낸다. */
  const overviewCrop = (index, label) => `<span class="overview-crop" role="img" aria-label="${esc(label)}" style="background-image:url('${esc(C.classificationOverview)}');background-position:${index * 50}% 38.5%"></span>`;
  function groupCover(g) {
    if (g.cover && g.cover.site) return `<img class="site-cover" src="${esc(g.cover.site)}" alt="${esc(g.easyName || g.name)} 그림" loading="lazy" width="640" height="640">`;
    if (g.cover && Number.isInteger(g.cover.overview)) return overviewCrop(g.cover.overview, `${g.name} 예시 지문과 삼각점 표시 (교육자료 개요 그림)`);
    const imgs = (g.cover && g.cover.images) || [g.image];
    return `<span class="cover-pair">${imgs.map(src => `<img src="${esc(src)}" alt="" loading="lazy" width="480" height="560">`).join('')}</span>`;
  }

  /* ---------- v14: 지문 방향과 중요한 곳 색 표시 (규칙은 js/finger-guide.js) ---------- */
  const GD = window.FIL_GUIDE || { mark: {}, group: {}, type: {} };
  const diaSrc = t => t.imageCrop || t.image;                       // 유형 이름 글자가 없는 그림이 있으면 그걸 쓴다
  const diaFlip = (t, hand) => hand === 'L' && !!t.imageCrop;       // 글자가 박힌 도식은 뒤집지 않는다
  const diaImg = (t, hand, alt = '') => `<img src="${esc(diaSrc(t))}" alt="${esc(alt)}" ${diaFlip(t, hand) ? 'class="mir"' : ''} loading="lazy" width="480" height="480">`;
  const markOn = () => DB.marks !== false;
  const printPic = (t, hand, alt = '') => { const on = markOn() && GD.mark[t.id]; return `<span class="fpx ${hand === 'L' ? 'mir' : ''} ${on ? 'on' : ''}"><img src="${esc(t.photo || diaSrc(t))}" alt="${esc(alt)}" width="260" height="300">${on ? `<svg viewBox="0 0 100 115.4" aria-hidden="true">${GD.mark[t.id]}</svg>` : ''}</span>`; };
  /* 고리 꼬리가 나가는 쪽: 교육자료 말 그대로 약지 방향/엄지 방향 */
  const tailWord = (id, f) => id === 'emotional' ? (f.digit === '소지' ? '바깥쪽' : f.digit === '약지' ? '새끼손가락 쪽' : '약지 쪽') : f.digit === '엄지' ? '엄지 바깥쪽' : '엄지 쪽';
  const optText = (t, f) => t.group === 'loop' && f ? [`꼬리가 ${tailWord(t.id, f)}`, `고리 끝이 ${tailWord(t.id, f)}으로 나가요`] : GD.type[t.id] || [t.easy || t.name, t.description || ''];
  const sideWords = f => { const s = [tailWord('emotional', f), tailWord('observant', f)]; return f.hand === 'L' ? s.reverse() : s; };
  const markKey = (delta = true) => `<div class="mark-key"><span><i class="k-f"></i>선의 흐름</span><span><i class="k-c"></i>중심점</span>${delta ? '<span><i class="k-d"></i>삼각점</span>' : ''}<button type="button" data-action="marks" aria-pressed="${markOn()}">${markOn() ? '색 끄기' : '색 켜기'}</button></div>`;
  /* 캐릭터 그림 (js/characters.js) — mood: 0 기쁨 · 1 사랑 · 2 나다운 순간 */
  let chN = 0;
  const charSvg = (id, mood = 0) => { const s = ((window.FIL_CHARS || {})[id] || [])[mood]; if (!s) return ''; const u = 'c' + (chN++) + '_'; return s.replace(/id="/g, `id="${u}`).replace(/url\(#/g, `url(#${u}`); };
  const charOf = id => (C.characters || {})[id] || {};
  /* 첫 화면 장면: 지문 결이 겹겹이 솟은 언덕 사이에서 캐릭터가 나온다 */
  const ridge = (w, t, n, id) => { const p = (o) => `M${195 - w + o} 480V${t + w * .92}C${195 - w + o} ${t + w * .3 + o * .4} ${195 - w * .56 + o * .5} ${t + o} 195 ${t + o}S${195 + w - o} ${t + w * .3 + o * .4} ${195 + w - o} ${t + w * .92}V480`; return `<svg class="ridge" viewBox="0 0 390 420" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".55" stop-color="#FFD45E"/><stop offset="1" stop-color="#EDB93A"/></linearGradient></defs><path d="${p(0)}Z" fill="url(#${id})"/>${Array.from({ length: n }, (_, i) => `<path d="${p(9 + i * 15)}" fill="none" stroke="#D49A22" stroke-width="5" opacity=".62"/><path d="${p(12.5 + i * 15)}" fill="none" stroke="#FFF8E2" stroke-width="2" opacity=".75"/>`).join('')}</svg>`; };
  const SPOT14 = { observant: [0, 34, 3], research: [0, 66, 3], emotional: [1, 15, 28], stable: [1, 50, 24.5], passionate: [1, 85, 28], relational: [2, 23, 55.5], practical: [2, 50, 51.5], perfection: [2, 77, 55.5] };
  const meetCard = id => { const t = type(id); return t ? `${printPic(t, 'R')}<span><small>${esc(charName(id))}의 지문</small><strong>${esc(t.name)}</strong><em>${esc(charOf(id).line || optText(t, { digit: '엄지', hand: 'R' })[1])}</em></span>` : ''; };
  function scene() {
    const on = (C.activeTypes || []).filter(id => SPOT14[id]), row = n => on.filter(id => SPOT14[id][0] === n).map((id, i) => `<button type="button" class="ch14" data-action="meet" data-value="${id}" style="left:${SPOT14[id][1]}%;top:${SPOT14[id][2]}%;--d:${(-(n * 3 + i) * .47).toFixed(2)}s" aria-label="${esc(charName(id))}, ${esc(type(id).name)} 지문 보기"><span class="ch-in">${charSvg(id, 0)}</span></button>`).join('');
    return `<div class="h14-crowd"><div class="stage14">${row(0)}${ridge(232, 108, 3, 'rg1')}${row(1)}${ridge(204, 212, 3, 'rg2')}${row(2)}${ridge(176, 322, 6, 'rg3')}</div></div>`;
  }
  /* 중요한 첫 문장을 크게, 나머지는 보통 글씨로 */
  const key14 = t => { const s = String(t || ''), m = s.match(/^(.+?[.!?])\s+([\s\S]+)$/); return m ? `<b class="k14">${esc(m[1])}</b> ${esc(m[2])}` : `<b class="k14">${esc(s)}</b>`; };
  /* 지문에서 볼 3가지 — 시작 전 화면과 '지문 보는 법' 창에서 같이 쓴다 */
  const learn14 = (more) => { const t = type('emotional'); return t ? `<section class="learn14"><div class="ln-pic">${printPic(t, 'L', '왼손 엄지 지문 예시')}</div>
        <ol><li><i class="k-f"></i><span><b>선의 흐름</b>선이 어디로 흘러가는지</span></li><li><i class="k-c"></i><span><b>중심점</b>무늬의 한가운데</span></li><li><i class="k-d"></i><span><b>삼각점</b>선이 세 방향으로 갈라지는 곳</span></li></ol>
        <p>중심점이나 삼각점이 없는 모양도 있어요. 고를 때 그림마다 색으로 표시해 드려요.</p>${more ? `<button type="button" class="text-link" data-action="help">더 자세히 보기</button>` : ''}</section>` : ''; };
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let meetAt = 0, meetI = 0;
  function meet(id, byUser) {
    const b = app.querySelector(`.ch14[data-value="${id}"]`), card = app.querySelector('.meet14'); if (!b || !card) return;
    if (byUser) meetAt = Date.now();
    app.querySelectorAll('.ch14.on').forEach(x => x.classList.remove('on'));
    const box = b.querySelector('.ch-in'); box.innerHTML = charSvg(id, byUser ? 1 : 2); void b.offsetWidth; b.classList.add('on');
    card.innerHTML = meetCard(id); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    setTimeout(() => { if (b.isConnected && !b.classList.contains('on')) box.innerHTML = charSvg(id, 0); else if (b.isConnected) { b.classList.remove('on'); box.innerHTML = charSvg(id, 0); } }, 1900);
  }
  setInterval(() => { if (document.hidden || calm() || Date.now() - meetAt < 7000 || !app.querySelector('.stage14') || app.querySelector('.h14-more[open]')) return; const L = ['emotional', 'practical', 'observant', 'relational', 'passionate', 'stable', 'perfection', 'research'].filter(id => (C.activeTypes || []).includes(id)); meet(L[meetI++ % L.length]); }, 5200);
  const charName = id => ((C.characters || {})[id] || {}).name || '';
  /* 내 엄지 사진: 이 화면의 메모리에만 있고 저장하거나 보내지 않는다 */
  const pics = {};
  const picKey = () => `${UI.recordId}|${UI.step}`;
  const clearPics = () => Object.keys(pics).forEach(k => { URL.revokeObjectURL(pics[k].url); delete pics[k]; });
  function restorePics() { const p = pics[picKey()]; if (p) app.querySelectorAll('.cam-view').forEach(v => { v.scrollLeft = p.x * v.scrollWidth - v.clientWidth / 2; v.scrollTop = p.y * v.scrollHeight - v.clientHeight / 2; }); }
  function camBox(f) {
    const p = pics[picKey()];
    return `<div class="cam-box">${p ? `<div class="cam-view ${p.sharp ? 'sharp' : ''}" tabindex="0" aria-label="내 ${f.digit} 사진. 밀어서 움직일 수 있어요"><img src="${p.url}" alt="내가 찍은 ${esc(f.label)}" style="width:${p.z * 100}%"></div>
      <div class="cam-ctl"><label>확대<input type="range" class="cam-zoom" min="1" max="6" step=".1" value="${p.z}"></label><button type="button" data-action="cam-sharp" aria-pressed="${!!p.sharp}">${p.sharp ? '원래대로' : '선 또렷하게'}</button></div>` : ''}
      <label class="cam-pick">${icon('zoom')}${p ? '다시 찍기' : `내 ${f.digit} 확대해서 비교하기`}<input type="file" class="cam-file" accept="image/*" capture="environment"></label>
      <p class="cam-safe">${icon('check')}<span><b>이 앱은 사진을 저장하거나 보내지 않아요.</b>${p ? '' : ' 안 찍고 눈으로만 골라도 돼요.'}</span></p><p class="form-error cam-err" role="alert" hidden></p></div>`;
  }
  const handPair = f => `<div class="hand-pair" role="img" aria-label="${esc(f.label)}">${['L', 'R'].map(h => `<span class="${h === f.hand ? 'on' : ''}">${handSvg(h, h === f.hand ? f.index : -1)}<small>${HANDS[h]}</small></span>`).join('')}</div>`;

  /* ---------- screens ---------- */
  /* v14: 첫 화면은 한마디 + 캐릭터 + 버튼 하나. 설명은 아래에 접어 둔다. 문구는 config.js C.hero */
  function home() {
    const sorted = [...DB.records].sort((a, b) => b.updatedAt - a.updatedAt);
    const active = sorted.find(r => !r.done && answeredCount(r) > 0);
    const latestDone = sorted.find(r => r.done);
    const resumeCard = (r, done) => `<button type="button" class="resume-card" data-action="open-record" data-id="${esc(r.id)}">
      <span class="resume-icon">${icon(done ? 'report' : 'hand')}</span>
      <span class="resume-text"><strong>${done ? `${r.name || isChild(r) ? `${nim(r)}의` : '내'} 결과 다시 보기` : '이어서 고르기'}</strong><small>${done ? fmtDateTime(r.updatedAt) : `${answeredCount(r)}개 고름`}</small></span>${icon('chevron')}</button>`;
    const H = C.hero || {};
    return `<div class="home14">
      <div class="h14-top">${brandPrint()}<span>핑거인사이트랩</span><button type="button" class="help14" data-action="help">${icon('help')}지문 보는 법</button></div>
      ${storageOK ? '' : '<div class="notice-box warn"><p>이 브라우저에서는 기기 저장을 쓸 수 없어요. 새로고침하면 선택이 사라질 수 있어요.</p></div>'}
      ${inviteBanner()}
      <h1>${H.title || ''}</h1>
      <p class="h14-lead">${esc(H.lead || '')}</p>
      ${scene()}
      <div class="h14-sheet">
      <div class="meet14 in">${meetCard('emotional')}</div>
      <button type="button" class="btn primary h14-go" data-action="start-intro">${DB.invite ? (DB.invite.m === 'friend' ? '내 별명 확인하고 비교하기' : '내 엄지 고르고 궁합 보기') : esc(H.cta || '무료로 만나 보기')}</button>
      ${active ? resumeCard(active, false) : latestDone ? resumeCard(latestDone, true) : ''}
      ${DB.records.length ? `<div class="h14-links">${GA() && (meRec() || DB.pals.length) ? '<button type="button" class="text-link h14-link" data-action="gather">캐릭터 모으기</button>' : ''}<button type="button" class="text-link h14-link" data-action="records">저장된 기록</button></div>` : ''}
      <p class="trust14">${icon('check')}핑거인사이트랩 교육자료 기준 · 사진은 저장·전송 안 해요</p>
      <details class="h14-more"><summary>어떤 검사인지 궁금해요</summary>${homeReviews()}${rolesBox(false, true)}${methodBox(false, true)}</details>
      </div>
    </div>`;
  }
  /* v12.49: 세 가지 분석의 역할 — 지문이 중심, 사주·구성기학은 생년월일로 보는 보조 관점 */
  function rolesBox(child, compact) {
    const A = C.analysisRoles; if (!A) return '';
    const body = `<ul class="role-list">${A.items.map(x => `<li class="rl-${x.id}"><span class="rl-ic" aria-hidden="true">${icOf(x.icon)}</span><div><p class="rl-h"><strong>${esc(x.name)}</strong><em>${esc(x.tag)}</em></p><small class="rl-b">${esc(x.basis)}</small><p>${esc(child ? x.child : x.adult)}</p></div></li>`).join('')}</ul>
      <p class="rl-note">${esc(A.note)}</p>`;
    return compact ? `<details class="card roles-box compact"><summary>지문·사주·구성기학은 각각 무엇을 보나요?</summary>${body}</details>` : `<section class="roles-box"><h2>${esc(A.title)}</h2>${body}</section>`;
  }
  /* v12.47: 분석 과정 안내 — 전문적인 분석 체계라는 점과, 과학적으로 확립된 사실이 아닌 분석 모델의 해석이라는 점을 함께 밝혀요 */
  function methodBox(child, compact) {
    const steps = [['지문 패턴 확인', '손가락 끝 무늬를 기준 그림과 비교해요'], ['유형 분류', `핑거인사이트랩 ${(C.activeTypes || []).length || 8}가지 지문 유형으로 분류해요`], ['손가락 위치별 비중', '왼손 엄지 60 · 오른손 엄지 40 · 검지 각 30'], ['유형별 특성 해석', '강점 · 주의할 점 · 행동 성향을 함께 정리해요']];
    const body = `<ol class="mt-steps">${steps.map(([t, d], i) => `<li><b>${i + 1}</b><span><strong>${t}</strong><small>${d}</small></span></li>`).join('')}</ol>
      <p class="mt-note">지문 유형과 성향의 관계는 과학적으로 확립된 사실이 아니라, 핑거인사이트랩 분석 모델에 따른 해석이에요. ${child ? '아이를 이해하는' : '나를 이해하는'} 참고 자료로 활용해 주세요.</p>`;
    return compact ? `<details class="card method-box compact"><summary>이 분석은 어떻게 나오나요?</summary>${body}</details>` : `<section class="method-box"><h2>분석은 이렇게 진행돼요</h2>${body}</section>`;
  }
  /* v13.4: 잠긴 내용은 흐린 글자 대신 빈 줄 모양으로 — 유료 문장이 화면 코드에 그대로 남지 않게 한다 */
  const veil = t => `<span class="veil" aria-hidden="true" style="--vw:${Math.max(4, Math.min(13, Math.round(String(t || '').length / 2.6)))}em"></span>`;
  const veilP = t => `<span class="veil-p" aria-hidden="true">${veil(t)}${String(t || '').length > 24 ? veil(String(t).slice(24)) : ''}</span>`;
  const withJosa = (w, a, b) => w + (/[가-힣]$/.test(w) && (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
  function inviteBanner() {
    const inv = DB.invite, a = inv && type(inv.a), b = inv && type(inv.b); if (!a) return '';
    const who = inv.n ? `${inv.n}님` : inv.m === 'couple' ? '연인' : inv.m === 'family' ? '가족' : '친구';
    const nick = b ? nickOf(a, b) : a.name;
    const title = inv.m === 'couple' ? `${esc(withJosa(who, '이', '가'))} 우리 궁합을 보자고 보냈어요` : inv.m === 'family' ? `${esc(withJosa(who, '이', '가'))} 가족 궁합을 보자고 보냈어요` : `${esc(withJosa(who, '의', '의'))} 별명은 <span>${esc(nick)}</span>`;
    return `<div class="invite-banner" style="--g:${group((b || a).group).color}">
      <span class="ib-icon">${icon(inv.m === 'friend' ? 'link' : 'heart')}</span>
      <div><small>${inv.m === 'friend' ? '친구가 보낸 별명' : `${esc(who)}의 별명 · ${esc(nick)}`}</small><strong>${title}</strong><p>내 엄지 2개만 고르면 바로 비교돼요</p></div>
      <button type="button" class="icon-button" data-action="dismiss-invite" aria-label="초대 닫기">${icon('close')}</button>
    </div>`;
  }

  function guideCards(compact = false, flow = false) {
    return `<div class="guide-list ${compact ? 'compact' : ''}">
      <section class="guide-card">
        <span class="guide-icon">${icon('sun')}</span>
        <div><h2>밝은 곳에서 손끝 보기</h2>
        <p>눈으로 봐도 되고, 선이 잘 안 보이면 고르는 화면에서 엄지를 찍어 확대해 보세요. 이 앱은 사진을 저장하거나 보내지 않아요.</p></div>
      </section>
      <section class="guide-card">
        <span class="guide-icon">${icon('delta')}</span>
        <div><h2>삼각점(델타) 찾기</h2>
        <p>선이 세 방향으로 갈라지며 작은 삼각형처럼 보이는 곳이에요. 없으면 <b>아치형</b>, 1개면 <b>루프형</b>, 좌우에 하나씩이면 <b>홀형</b>이에요.</p>
        <button type="button" class="guide-figure" data-action="zoom-overview" aria-label="삼각점 비교 그림 크게 보기"><img src="${esc(C.classificationOverview)}" alt="아치형 0개, 루프형 1개, 홀형 2개 삼각점 위치를 표시한 교육자료 그림" width="1536" height="1024" loading="lazy"><span class="figure-foot">${icon('zoom')}크게 보기</span></button>
        <p class="source">교육자료 PDF 5쪽 기준</p></div>
      </section>
      <section class="guide-card">
        <span class="guide-icon">${icon('hand')}</span>
        <div><h2>손 방향을 기준으로 보기</h2>
        <p>손바닥 쪽에서 보면 <b>왼손은 엄지가 왼쪽</b>, <b>오른손은 엄지가 오른쪽</b>이에요. 루프형의 꼬리 방향은 그림의 좌우가 아니라 지금 보는 손의 엄지·약지 방향으로 비교해요.</p>
        <div class="hands-demo"><figure>${handSvg('L', 0)}<figcaption>왼손 · 엄지 ←</figcaption></figure><figure>${handSvg('R', 0)}<figcaption>오른손 · 엄지 →</figcaption></figure></div>
        <p class="muted-text">앞면(셀카) 카메라는 화면이 좌우로 뒤집혀 보일 수 있어요. 뒷면 카메라나 눈으로 직접 보는 걸 권해요.</p></div>
      </section>
      ${flow ? `<section class="guide-card">
        <span class="guide-icon">${icon('question')}</span>
        <div><h2>두 가지가 비슷해 보이면</h2>
        <p>가장 가까워 보이는 걸 골라 주세요. 결과 화면의 '엄지 모양 다시 고르기'로 언제든 바꿀 수 있어요.</p></div>
      </section>` : `<section class="guide-card">
        <span class="guide-icon">${icon('question')}</span>
        <div><h2>모르겠으면 넘어가기</h2>
        <p>‘잘 모르겠어요’를 고르면 <b>미확인</b>으로 남겨요. 노패턴형·특수문형(기타 패턴)과는 다른 선택이고, 전체 확인 화면에서 다시 볼 수 있어요.</p></div>
      </section>`}
    </div>`;
  }

  function guide() {
    const subject = UI.pendingSubject;
    return `${topbar({ title: '관찰 방법' })}
    <div class="page">
      <p class="eyebrow">${subject === 'self' ? '시작 전에' : `${esc(SUBJECTS[subject])}의 손가락 보기`}</p>
      <h1>손끝은 이렇게<br>살펴봐요</h1>
      <p class="lead">다 읽지 않아도 바로 시작할 수 있어요. 진행 중에도 오른쪽 위 <span class="inline-help" aria-label="도움말 버튼">?</span> 버튼으로 다시 볼 수 있어요.</p>
      ${subject === 'child' ? '<div class="notice-box"><p>아이 손끝은 작고 선이 가늘어 잘 안 보일 수 있어요. 무리하지 말고 ‘잘 모르겠어요’를 골라도 괜찮아요.</p></div>' : ''}
      ${guideCards()}
    </div>
    ${dock({ primary: ['왼손 엄지부터 시작하기', 'guide-next'] })}`;
  }

  function progressTrack(r) {
    if (r.plan !== 'full') {
      const p = planOf(r);
      if (p.length < 2) return '';
      return `<ol class="plan-track" aria-label="${p.length}개 중 ${p.indexOf(UI.step) + 1}번째">${p.map(i => { const f = FINGERS[i], v = r.fingers[f.key]; return `<li class="${i === UI.step ? 'current' : type(v) ? 'done' : v === UNKNOWN ? 'unknown' : ''}">${esc(f.label)}</li>`; }).join('')}</ol>`;
    }
    return `<div class="progress" role="img" aria-label="10개 중 ${answeredCount(r)}개 선택, 지금 ${UI.step + 1}번째">${['L', 'R'].map(h => `<div class="progress-hand"><div class="progress-bars">${FINGERS.filter(f => f.hand === h).map(f => {
      const i = FINGERS.indexOf(f), v = r.fingers[f.key];
      return `<span class="${i === UI.step ? 'current' : type(v) ? 'done' : v === UNKNOWN ? 'unknown' : ''}"></span>`;
    }).join('')}</div><small>${HANDS[h]}</small></div>`).join('')}</div>`;
  }

  function typeOption(t, chosen, f) {
    const selected = chosen === t.id, [name, desc] = optText(t, f), sides = t.group === 'loop' ? sideWords(f) : null;
    return `<article class="opt14 ${selected ? 'selected' : ''}">
      <button type="button" class="type-pick" data-action="pick" data-value="${esc(t.id)}" aria-pressed="${selected}">
        ${printPic(t, f.hand, `${name} 실제 지문 예시`)}
        ${sides ? `<span class="opt-side"><span>${sides[0]}</span><span>${sides[1]}</span></span>` : ''}
        <strong>${selected ? icon('check') : ''}${esc(name)}</strong><small>${esc(desc)}</small>
      </button>
      <button type="button" class="type-zoom" data-action="zoom-type" data-value="${esc(t.id)}" data-hand="${f.hand}" aria-label="${esc(name)} 크게 보기">${icon('zoom')}</button>
    </article>`;
  }

  /* v12.49: 결제 후 검지 단계 — 왜 검지를 더 봐야 하는지, 끝나면 무엇이 열리는지 */
  function paidStepBox(r, f) {
    const N = C.paidNext && C.paidNext.index, first = f.key === 'L2';
    if (!N) return `<div class="paid-step"><p class="pst-t">🎉 결제 완료 · 마지막 단계예요</p></div>`;
    return `<div class="paid-step${first ? '' : ' mini'}">
      <p class="pst-t">${first ? `🎉 ${esc(N.title)}` : '좋아요! 이제 오른손 검지 1개만 남았어요'} <em class="pst-must">필수 단계</em></p>
      <ol class="pst-steps">${N.steps.map((x, i) => `<li class="${i === 0 ? 'done' : i === 1 ? 'cur' : ''}"><b>${i === 0 ? icon('check') : i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol>
      ${first ? `<p class="pst-why">${esc(N.why)}</p>
      <p class="pst-gh">검지까지 고르면 바로 열려요</p>
      <ul class="pst-get">${N.get.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}
    </div>`;
  }
  function finger() {
    const r = rec(), f = FINGERS[UI.step], v = r.fingers[f.key], t = type(v);
    const g = UI.stage === 'type' ? group(UI.group) : null;
    const prevIdx = prevStepIn(r, UI.step), prev = prevIdx != null ? FINGERS[prevIdx] : null;
    const plan = planOf(r), pos = plan.indexOf(UI.step), flow = isFlow(r);
    const prevType = prev ? type(r.fingers[prev.key]) : null;
    const paidIdx = flow && (f.key === 'L2' || f.key === 'R2') && has(r, 'report');
    const unsure = !!(r.unsure || {})[f.key];
    const unsureBox = !flow ? '' : unsure ? '<div class="note14" role="status"><b>괜찮아요.</b> 제일 가까운 걸 골라 주세요. 결과에 ‘확인이 필요해요’라고 같이 적어 둘게요.</div>' : '<button type="button" class="text-link unsure14" data-action="unsure">닮은 게 없어요</button>';
    const groups = `${paidIdx ? paidStepBox(r, f) : ''}${camBox(f)}
      <div class="ask-row"><h2 class="ask14">가운데가 어떻게 생겼어요?</h2><button type="button" class="help14" data-action="help">${icon('help')}보는 법</button></div>${markKey()}
      <div class="grp14">${C.patternGroups.filter(gr => gr.id !== 'other' && typesOf(gr.id).length).map(gr => { const G = GD.group[gr.id] || {}, cv = type(G.cover); return `<button type="button" class="${t && t.group === gr.id ? 'has-choice' : ''}" data-action="pick-group" data-value="${gr.id}">
        ${cv ? printPic(cv, f.hand, `${G.name} 실제 지문 예시`) : groupCover(gr)}
        <span><strong>${esc(G.name || gr.easyName || gr.name)}</strong><small>${esc(G.desc || gr.easySub || '')}</small>${t && t.group === gr.id ? `<em class="chosen-tag">${icon('check')}고른 모양 있음</em>` : ''}</span></button>`; }).join('')}</div>
      ${typesOf('other').length ? `<button type="button" class="other-link" data-action="pick-group" data-value="other">${esc(group('other').easyName || '기타')}<small>${esc(group('other').easySub || '')}</small></button>` : ''}
      ${flow ? `<details class="dry14"><summary>${icon('help')}선이 흐리거나 손끝이 건조해요</summary><ol><li><b>손을 씻고 물기를 닦아요.</b> 바로 보면 선이 더 잘 보여요.</li><li><b>건조하면 로션을 아주 조금</b> 바르고 닦아 낸 뒤 보세요.</li><li><b>빛을 옆에서 비스듬히</b> 비추면 선에 그림자가 생겨요.</li><li><b>그래도 헷갈리면</b> 삼각점부터 세어 보세요. 없으면 물결·산, 1개면 고리, 2개면 동그라미·소용돌이예요.</li></ol></details>` : ''}
      ${unsureBox}`;
    // 큰 모양을 누르면 아래에서 올라오는 창 — 세부 모양을 누르면 잠시 뒤 다음 손가락으로 넘어간다
    const sheet = g ? `<div class="pick-backdrop" data-action="regroup" aria-hidden="true"></div>
      <section class="pick-sheet s14" role="dialog" aria-modal="true" aria-label="${esc((GD.group[g.id] || {}).name || g.name)} 세부 모양 고르기">
        <div class="pick-grip" aria-hidden="true"></div>
        <div class="pick-head"><h2><small>${esc(f.label)}</small>이 중에 제일 닮은 건요?</h2>
          <button type="button" class="icon-button" data-action="regroup" aria-label="큰 모양 다시 고르기">${icon('close')}</button></div>
        ${pics[picKey()] ? camBox(f) : ''}
        ${markKey(g.id === 'loop')}
        <div class="grid14">${typesOf(g.id).map(x => typeOption(x, v, f)).join('')}</div>
        ${t && t.group === g.id ? `<p class="picked14" role="status">${icon('check')}골랐어요. 잠시 뒤 넘어가요.</p>` : ''}
        ${unsureBox}
        <button type="button" class="text-link unsure14" data-action="regroup">큰 모양 다시 고르기</button>
      </section>` : '';
    const sameBtn = !flow && prevType ? `<button type="button" class="same-button ${v === prevType.id ? 'on' : ''}" data-action="same" aria-pressed="${v === prevType.id}">${icon('copy')}<span><strong>앞 손가락과 같아요</strong><small>${esc(prev.label)}의 <b>${esc(prevType.name)}</b>을 복사</small></span></button>` : '';
    const unknownBtn = flow ? '' : `<button type="button" class="unknown-button ${v === UNKNOWN ? 'on' : ''}" data-action="pick" data-value="${UNKNOWN}" aria-pressed="${v === UNKNOWN}">${icon('question')}<span><strong>잘 모르겠어요 · 나중에 다시 보기</strong><small>${v === UNKNOWN ? '미확인으로 표시했어요.' : '특정 유형으로 정하지 않고 미확인으로 남겨요.'}</small></span><span class="check-dot">${icon('check')}</span></button>`;
    const left = r.plan === 'four' ? planOf(r).filter(i => !answered(r.fingers[FINGERS[i].key])).length : null;
    const sub = r.plan === 'four' ? (left ? `${left}개 남음` : '마지막') : pos >= 0 && plan.length > 1 ? `${pos + 1} / ${plan.length}` : '';
    const role = flow && ROLE_OF[f.key];
    const ok = !!t || (v === UNKNOWN && r.plan === 'full');
    return `${topbar({ title: flow ? (paidIdx ? '검지 확인' : isChild(r) ? '아이 엄지 보기' : '내 엄지 보기') : f.label, sub })}
    <div class="page finger-page easy">
      ${flow ? '' : progressTrack(r)}
      ${!flow && UI.step === 5 && !UI.editing ? '<p class="switch-banner" role="status">손이 바뀌었어요. 이제 <b>오른손</b>을 살펴봐요.</p>' : ''}
      <div class="fid14">${handPair(f)}<div>${paidIdx && role ? `<span class="role-chip">${role}</span>` : ''}<h1>${HANDS[f.hand]} ${f.digit}</h1><p>손바닥 쪽에서 본 방향이에요.</p></div></div>
      ${groups}
      ${sameBtn || unknownBtn ? `<div class="extra-choices">${sameBtn}${unknownBtn}</div>` : ''}
    </div>
    ${sheet}
    ${ok || !flow || UI.editing ? dock({ primary: [UI.editing ? '이 선택으로 돌아가기' : flow && f.key === 'L1' ? '다음은 오른손' : flow && f.key === 'R1' ? '결과 보기' : '다음', 'next'], secondary: !UI.editing && prev ? ['이전', 'prev'] : null, status: t ? `<b>${esc(optText(t, f)[0])}</b> 모양을 골랐어요` : '닮은 모양을 눌러 주세요', disabled: !ok }) : ''}`;
  }
  function canAdvance() {
    const r = rec(); if (!r) return false;
    const v = r.fingers[FINGERS[UI.step].key];
    return (v === UNKNOWN && r.plan === 'full') || !!type(v);
  }

  function fingerMap(r, mode) {
    return `<div class="finger-map-wrap">${['L', 'R'].map(h => `<div class="map-hand"><div class="map-hand-head">${handSvg(h, -1, 'mini')}<span>${HANDS[h]}</span></div><div class="finger-map">${FINGERS.filter(f => f.hand === h).map(f => {
      const v = r.fingers[f.key], t = type(v), step = FINGERS.indexOf(f);
      const inner = `<small>${f.digit}</small><span class="map-img ${t ? '' : 'empty'}" style="--g:${t ? group(t.group).color : UNKNOWN_COLOR}">${t ? diaImg(t, f.hand) : '?'}</span><strong>${t ? esc(t.name) : '미확인'}</strong>`;
      const label = `${f.label}: ${t ? `${t.name}, ${group(t.group).name}` : '미확인'}`;
      if (mode === 'edit') return `<button type="button" class="map-cell ${t ? '' : 'is-unknown'}" data-action="edit" data-step="${step}" aria-label="${esc(label)}. 눌러서 다시 고르기">${inner}</button>`;
      if (mode === 'view' && t) return `<button type="button" class="map-cell" data-action="zoom-type" data-value="${esc(t.id)}" data-hand="${f.hand}" data-readonly="1" aria-label="${esc(label)}. 비교 이미지 크게 보기">${inner}</button>`;
      return `<div class="map-cell ${t ? '' : 'is-unknown'}" role="group" aria-label="${esc(label)}">${inner}</div>`;
    }).join('')}</div></div>`).join('')}</div>`;
  }

  function review() {
    const r = rec(), s = tally(r);
    const unknownList = FINGERS.filter(f => !type(r.fingers[f.key]));
    return `${topbar({ title: '전체 확인', sub: esc(subjectName(r)) })}
    <div class="page">
      <p class="eyebrow">열 손가락 한눈에 보기</p>
      <h1>고른 모양을<br>확인해요</h1>
      <p class="lead">손가락을 누르면 그 손가락만 다시 고를 수 있어요.</p>
      ${s.unknown ? `<div class="unknown-box"><div><strong>미확인 ${s.unknown}개</strong><p>${unknownList.map(f => f.label).join(', ')}</p></div><button type="button" class="btn secondary small" data-action="recheck">다시 보기</button></div>` : ''}
      ${fingerMap(r, 'edit')}
      <p class="fine-print">미확인이 있어도 관찰 기록을 볼 수 있어요. 기록은 이 기기에만 저장돼요.</p>
    </div>
    ${dock({ primary: [r.done ? '관찰 기록으로 돌아가기' : '관찰 기록 보기', 'to-result'], status: `확인 <b>${s.confirmed}</b> · 미확인 <b>${s.unknown}</b>` })}`;
  }

  function topBlock(s) {
    if (!s.confirmed) return '<p class="empty-text">아직 확인한 모양이 없어요. 미확인 손가락을 다시 살펴보면 여기에 표시돼요.</p>';
    if (s.noLeader) return `<p class="empty-text">고른 ${s.confirmed}가지 모양이 모두 1개씩이라, 특별히 많이 고른 모양은 없어요.</p>`;
    return `${s.top.length > 1 ? `<p class="tie-note">${s.top.length}가지 모양이 각 ${s.max}개로 같아요 · 공동 표시</p>` : ''}<div class="top-list">${s.top.map(t => `<button type="button" class="top-item" data-action="zoom-type" data-value="${esc(t.id)}" data-readonly="1" style="--g:${group(t.group).color}"><span class="top-img"><img src="${esc(t.image)}" alt="" width="480" height="560"></span><span><strong>${esc(t.name)}</strong><small>${esc(group(t.group).name)} · ${esc(t.description)}</small></span><em>${s.max}개</em></button>`).join('')}</div>`;
  }
  function groupBars(s) {
    const items = [...C.patternGroups.map(g => ({ id: g.id, name: g.name, color: g.color, n: s.groups[g.id] })), { id: 'unknown', name: '미확인', color: UNKNOWN_COLOR, n: s.unknown }];
    return `<div class="stack-bar" role="img" aria-label="${items.map(i => `${i.name} ${i.n}개`).join(', ')}">${items.filter(i => i.n).map(i => `<span class="seg-${i.id}" style="width:${i.n * 10}%;background:${i.color}"></span>`).join('')}</div>
      <ul class="legend">${items.map(i => `<li class="${i.n ? '' : 'zero'}"><i style="background:${i.color}" class="${i.id === 'unknown' ? 'dot-unknown' : ''}"></i>${esc(i.name)}<b>${i.n}</b></li>`).join('')}</ul>`;
  }
  function typeCounts(s) {
    const rows = C.patternGroups.map(g => {
      const ts = typesOf(g.id).filter(t => s.types[t.id]);
      if (!ts.length) return '';
      return `<li class="count-group"><span class="count-group-name" style="--g:${g.color}">${esc(g.name)}</span><ul>${ts.map(t => `<li><span class="count-img"><img src="${esc(t.image)}" alt="" loading="lazy" width="480" height="560"></span><span class="count-name">${esc(t.name)}</span><span class="count-bar"><i style="width:${s.types[t.id] * 10}%;background:${g.color}"></i></span><b>${s.types[t.id]}개</b></li>`).join('')}</ul></li>`;
    }).join('');
    return `<ul class="count-list">${rows}${s.unknown ? `<li class="count-group"><span class="count-group-name" style="--g:${UNKNOWN_COLOR}">미확인</span><ul><li><span class="count-img empty">?</span><span class="count-name">잘 모르겠어요</span><span class="count-bar"><i style="width:${s.unknown * 10}%;background:${UNKNOWN_COLOR}"></i></span><b>${s.unknown}개</b></li></ul></li>` : ''}</ul>
      <p class="sum-line">유형 ${s.confirmed}개 + 미확인 ${s.unknown}개 = 합계 ${s.confirmed + s.unknown}개</p>`;
  }

  function result() {
    const r = rec(), s = tally(r);
    const others = DB.records.filter(x => x.id !== r.id && answeredCount(x) > 0);
    const heading = !s.confirmed ? '아직 확인한<br>모양이 없어요' : s.unknown ? `${s.confirmed}개 손가락의<br>모양을 기록했어요` : '열 손가락 기록이<br>완성됐어요';
    return `${topbar({ title: '관찰 기록', sub: esc(subjectName(r)) })}
    <div class="page result">
      <p class="eyebrow">${esc(subjectName(r))} · ${fmtDate(r.updatedAt)}</p>
      <h1>${heading}</h1>
      <div class="stat-row"><span><b>${s.confirmed}</b>확인</span><span class="${s.unknown ? 'warn' : ''}"><b>${s.unknown}</b>미확인</span><span><b>10</b>합계</span></div>
      ${s.unknown ? `<div class="unknown-box"><div><strong>미확인 ${s.unknown}개</strong><p>‘잘 모르겠어요’로 남긴 손가락이에요. 다시 살펴보고 고를 수 있어요.</p></div><button type="button" class="btn secondary small" data-action="recheck">다시 보기</button></div>` : ''}
      ${reportEntry(r)}
      <section class="card"><h2>가장 많이 선택한 모양</h2>${topBlock(s)}</section>
      <section class="card"><div class="card-head"><h2>손가락별 선택</h2><button type="button" class="text-link" data-action="review">수정하기</button></div>${fingerMap(r, 'view')}<p class="card-note">모양을 누르면 비교 이미지를 크게 볼 수 있어요.</p></section>
      <section class="card"><h2>큰 모양 구성</h2>${groupBars(s)}<p class="card-note">기타 패턴은 자료의 참고 유형(노패턴형·특수문형)이고, 미확인은 ‘잘 모르겠어요’로 남긴 손가락이에요.</p></section>
      <section class="card"><h2>유형별 개수</h2>${typeCounts(s)}</section>
      <div class="notice-box"><p>이 기록은 직접 보고 고른 모양을 모은 것이에요. 사진 자동 판독이 아니고, 이 화면에서는 점수를 계산하지 않아요. 확신하기 어려운 손가락은 전문가에게 확인해 보세요.</p></div>
      <div class="more-actions">
        ${others.length ? `<button type="button" class="link-row" data-action="compare-pick">${icon('people')}<span><strong>다른 기록과 나란히 보기</strong><small>같은 모양을 고른 손가락을 비교해요</small></span>${icon('chevron')}</button>` : ''}
        <button type="button" class="link-row highlight" data-action="apply">${icon('chat')}<span><strong>전문가 대면 지문검사 신청</strong><small>검사 방식 · 상담 안내 · 신청까지 한 번에</small></span>${icon('chevron')}</button>
        <button type="button" class="link-row" data-action="new-check">${icon('hand')}<span><strong>새로 체크하기</strong><small>새 기록을 시작해요 · 지금 기록은 저장된 기록에 남아요</small></span>${icon('chevron')}</button>
        <button type="button" class="link-row" data-action="records">${icon('list')}<span><strong>저장된 기록</strong><small>이 기기에 보관한 기록 보기·삭제</small></span>${icon('chevron')}</button>
      </div>
    </div>
    ${dock({ primary: [`${icon('download')}이미지로 저장`, 'save-image'], secondary: shareSupported ? [`${icon('share')}공유`, 'share'] : null })}`;
  }

  function records() {
    const list = [...DB.records].sort((a, b) => b.updatedAt - a.updatedAt);
    return `${topbar({ title: '저장된 기록' })}
    <div class="page">
      <p class="eyebrow">이 기기에만 보관</p>
      <h1>저장된 기록</h1>
      <div class="notice-box"><p>${storageText()}</p></div>
      ${list.length ? `<ul class="record-list">${list.map(r => {
        const s = tally(r), n = answeredCount(r);
        const summary = !s.confirmed ? '확인한 모양 없음' : s.noLeader ? `${s.confirmed}가지 모양 1개씩` : `가장 많이: ${s.top.map(t => t.name).join(' · ')} ${s.max}개${s.top.length > 1 ? ' (공동)' : ''}`;
        return `<li class="record-item">
          <button type="button" class="record-open" data-action="open-record" data-id="${esc(r.id)}">
            <span class="record-badge ${r.done ? 'done' : ''}">${r.done ? '완료' : `진행 ${n}/10`}</span>
            <strong>${esc(subjectName(r))}<small> · ${fmtDateTime(r.updatedAt)}</small></strong>
            <span>${esc(summary)}${s.unknown && r.done ? ` · 미확인 ${s.unknown}개` : ''}${r.migrated ? ' · 이전 버전에서 옮김' : ''}</span>
          </button>
          <button type="button" class="icon-button danger" data-action="delete-record" data-id="${esc(r.id)}" aria-label="${esc(subjectName(r))} ${fmtDateTime(r.updatedAt)} 기록 삭제">${icon('trash')}</button>
        </li>`;
      }).join('')}</ul>
      <button type="button" class="btn danger-outline" data-action="delete-all">${icon('trash')}이 기기의 기록 모두 삭제</button>` : '<p class="empty-text">저장된 기록이 없어요.</p>'}
    </div>
    ${dock({ primary: ['내 지문 모양 알아보기', 'start-self'] })}`;
  }
  const storageText = () => storageOK
    ? `결과 기록은 이 휴대폰의 이 브라우저 저장소(localStorage)에 보관돼요. 다른 기기나 다른 브라우저에서는 보이지 않아요.${leadReady() ? ' 시작할 때 적은 별명·생년월일과 고른 모양은 풀이와 상담 안내를 위해 핑거인사이트랩에 전달돼요.' : ''}`
      + ' 직접 삭제하거나 브라우저의 사이트 데이터를 지우기 전까지 남아 있고, 시크릿(비공개) 창에서는 창을 닫으면 사라질 수 있어요.'
    : '이 브라우저에서는 기기 저장을 쓸 수 없어요. 지금 화면을 닫거나 새로고침하면 기록이 사라질 수 있으니 이미지로 저장해 두세요.';

  function compare() {
    const a = rec(), b = rec(UI.compareId);
    const both = FINGERS.filter(f => type(a.fingers[f.key]) && type(b.fingers[f.key]));
    const same = both.filter(f => a.fingers[f.key] === b.fingers[f.key]);
    const cell = (r, f) => { const t = type(r.fingers[f.key]); return `<span class="cmp-cell ${t ? '' : 'is-unknown'}"><span class="map-img ${t ? '' : 'empty'}" style="--g:${t ? group(t.group).color : UNKNOWN_COLOR}">${t ? diaImg(t, f.hand) : '?'}</span><strong>${t ? esc(t.name) : '미확인'}</strong></span>`; };
    return `${topbar({ title: '나란히 보기' })}
    <div class="page">
      <p class="eyebrow">두 기록 비교</p>
      <h1>같은 손가락끼리<br>나란히 봐요</h1>
      <p class="lead">둘 다 확인한 ${both.length}개 손가락 중 <b class="accent">${same.length}개</b>에서 같은 모양을 골랐어요.</p>
      <div class="cmp-table" role="table" aria-label="손가락별 두 기록 비교">
        <div class="cmp-row cmp-head" role="row"><span role="columnheader">손가락</span><span role="columnheader">${esc(subjectName(a))}<small>${fmtDate(a.updatedAt)}</small></span><span role="columnheader">${esc(subjectName(b))}<small>${fmtDate(b.updatedAt)}</small></span></div>
        ${FINGERS.map(f => { const eq = type(a.fingers[f.key]) && a.fingers[f.key] === b.fingers[f.key]; return `<div class="cmp-row ${eq ? 'same' : ''} ${f.index === 0 ? 'hand-start' : ''}" role="row"><span role="cell">${f.label}${eq ? `<em>${icon('check')}같음</em>` : ''}</span><span role="cell">${cell(a, f)}</span><span role="cell">${cell(b, f)}</span></div>`; }).join('')}
      </div>
      <p class="fine-print">같은 모양인지 나란히 보는 화면이에요. 궁합이나 점수를 계산하지 않아요.</p>
    </div>`;
  }

  /* ---------- 간단 결과지 ----------
   * 계산은 fingerprint-report 의 간단 결과지 코드를 그대로 묶은 js/report-engine.js(window.FIL_REPORT_ENGINE)가,
   * 유형별 키워드·강점·살펴볼 점은 같은 저장소의 유형 기준표 초기값(js/report-reference.js)이 맡는다. 서버 호출 없음.
   * 원본과 같이 양손 엄지·검지 4개만 쓴다: 왼손 엄지 = 핵심 성향, 오른손 엄지·오른손 검지·왼손 검지 = 보조 성향.
   */
  const REPORT_SLOTS = [
    { key: 'L1', slot: 'core', role: '핵심 성향' },
    { key: 'R1', slot: 'coreR', role: '보조 성향' },
    { key: 'R2', slot: 'subR', role: '보조 성향' },
    { key: 'L2', slot: 'sub', role: '보조 성향' }
  ];
  const EMPTY_REF = { keywords: [], strengths: [], cautions: [] };
  function reportEngine() {
    const E = window.FIL_REPORT_ENGINE, REF = window.FIL_REPORT_REF;
    return E && REF && REF.types && typeof E.computeSoloCareer === 'function' && typeof E.personAxis === 'function' ? { E, REF } : null;
  }
  function reportState(r) {
    const eng = reportEngine();
    if (!eng) return { error: 'engine', slots: [], missing: [] };
    // 결과지 기준표에 있는 유형만(혼합형은 이 앱의 분류에 없다). 노패턴형은 기준표에 없어 계산하지 않는다.
    const supported = new Set((eng.E.FINGERPRINT_TYPES || []).map(x => x.label));
    const slots = REPORT_SLOTS.map(s => {
      const f = FINGERS.find(x => x.key === s.key), v = r.fingers[s.key], t = type(v);
      const ok = !!t && supported.has(t.name);
      return { ...s, f, step: FINGERS.indexOf(f), t, ok, why: ok ? '' : !t ? (v === UNKNOWN ? '미확인으로 남겨 둔 손가락이에요' : '아직 고르지 않았어요') : `${t.name}은 결과지 계산 기준에 없는 유형이에요` };
    });
    const missing = slots.filter(s => !s.ok);
    if (missing.length) return { slots, missing };
    const input = Object.fromEntries(slots.map(s => [s.slot, s.t.name]));
    try {
      const axis = eng.E.personAxis(input), career = eng.E.computeSoloCareer(input);
      if (!axis || !career || !Array.isArray(career.balance)) throw new Error('empty');
      return { slots, missing, input, axis, career, ref: name => eng.REF.types[name] || EMPTY_REF };
    } catch (_) { return { error: 'calc', slots, missing: [] }; }
  }
  const pctOf = (a, side) => (side === 'on' ? a.percent : 100 - a.percent);
  const chips = (list, cls = '') => list.length ? `<ul class="chips ${cls}">${list.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : '';

  function reportEntry(r) {
    const rs = reportState(r), ready = !rs.error && !rs.missing.length;
    const sub = rs.error ? '결과지 계산 파일을 불러오지 못했어요'
      : ready ? `핵심 성향 ${rs.slots[0].t.name} · 성향 비중 · 진로 방향`
        : `양손 엄지·검지 중 ${rs.missing.length}개를 확인하면 볼 수 있어요`;
    return `<button type="button" class="report-entry ${ready ? 'ready' : ''}" data-action="report">
      <span class="report-entry-icon">${icon('report')}</span>
      <span class="report-entry-text"><small>양손 엄지·검지 네 손가락으로 보는</small><strong>간단 결과지 ${ready ? '보기' : '준비하기'}</strong><em>${esc(sub)}</em></span>${icon('chevron')}</button>`;
  }

  function reportGate(r, rs) {
    const noPattern = rs.missing.some(s => s.t && s.t.id === 'no-pattern');
    return `<div class="page">
      <p class="eyebrow">${esc(subjectName(r))} · 간단 결과지</p>
      <h1>네 손가락을<br>먼저 확인해 주세요</h1>
      <p class="lead">간단 결과지는 <b>양손 엄지·검지 4개</b>의 모양으로 만들어요. 아래 손가락을 눌러 다시 살펴보고 골라 주세요. 나머지 손가락은 미확인이어도 괜찮아요.</p>
      <ul class="slot-check">${rs.slots.map(s => `<li><button type="button" class="slot-row ${s.ok ? 'ok' : ''}" data-action="edit" data-step="${s.step}">
        ${handSvg(s.f.hand, s.f.index, 'mini')}
        <span><small>${esc(s.role)}</small><strong>${esc(s.f.label)}</strong><em>${s.ok ? `${icon('check')}${esc(s.t.name)}` : esc(s.why)}</em></span>${icon('chevron')}
      </button></li>`).join('')}</ul>
      ${noPattern ? `<div class="notice-box"><p>노패턴형은 교육자료의 참고 유형이지만, 연결된 핑거인사이트랩 간단 결과지의 계산 기준에는 들어 있지 않아요. 다시 봐도 노패턴형이라면 이 결과지는 만들 수 없고, 대면 검사에서 확인해 보세요.</p></div>` : ''}
    </div>
    ${dock({ primary: [`${esc(rs.missing[0].f.label)}${rs.missing.length > 1 ? '부터' : ''} 고르기`, 'report-fix'], status: `네 손가락 중 <b>${4 - rs.missing.length}</b>개 확인` })}`;
  }

  function report() {
    const r = rec(), rs = reportState(r);
    if (isFlow(r) && !has(r, 'report')) return freeResult(r);
    if (isFlow(r) && firstMissing(r) != null) return paidGate(r);
    const head = topbar({ title: isFlow(r) ? `${nim(r)}의 지문 성향 분석` : '간단 결과지', sub: isFlow(r) ? '' : esc(subjectName(r)) });
    if (rs.error) return `${head}<div class="page"><p class="eyebrow">간단 결과지</p><h1>결과지를<br>불러오지 못했어요</h1>
      <p class="lead">${rs.error === 'engine' ? '결과지 계산 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.' : '결과지를 계산하는 중 문제가 생겼어요. 새로고침하거나 손가락 선택을 다시 확인해 주세요.'}</p></div>
      ${dock({ primary: ['관찰 기록으로 돌아가기', 'back'] })}`;
    if (rs.missing.length) return head + reportGate(r, rs);

    const { axis, career } = rs, core = rs.slots[0].t, coreRef = rs.ref(core.name), cg = group(core.group);
    const seen = new Set([core.name]);
    const supports = rs.slots.slice(1).filter(s => !seen.has(s.t.name) && seen.add(s.t.name));
    const sameAsCore = rs.slots.slice(1).filter(s => s.t.name === core.name);
    const typesUsed = [...new Map(rs.slots.map(s => [s.t.id, s.t])).values()];
    const cautions = typesUsed.filter(t => t.comparisonNote || t.id === 'special');
    const bullets = (list, cls) => `<ul class="bullets ${cls}">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const axisRow = a => {
      const onWin = a.dominant === 'on', p = a.percent;
      const fill = onWin ? `left:50%;width:${p - 50}%` : `left:${p}%;width:${50 - p}%`;
      return `<li class="axis">
        <div class="axis-head"><strong>${esc(a.label)}</strong><em>${esc(onWin ? a.onLabel : a.offLabel)} 쪽 ${pctOf(a, a.dominant)}%</em></div>
        <div class="axis-bar" role="img" aria-label="${esc(a.offLabel)} ${pctOf(a, 'off')}%, ${esc(a.onLabel)} ${pctOf(a, 'on')}%">
          <span class="pole ${onWin ? '' : 'win'}">${esc(a.offLabel)}</span>
          <span class="axis-track"><i style="${fill}"></i><b style="left:${p}%"></b></span>
          <span class="pole ${onWin ? 'win' : ''}">${esc(a.onLabel)}</span>
        </div>
        <p>${esc(a.desc)}</p>
      </li>`;
    };
    return `${head}
    <div class="page report">
      <p class="eyebrow">${isFlow(r) ? `${nim(r)} · ${fmtDate(r.updatedAt)} · 엄지·검지 전체 풀이` : `${esc(subjectName(r))} · ${fmtDate(r.updatedAt)} · 간단 결과지`}</p>
      ${isFlow(r) ? `${tabsNav(r, true)}${curTab(r, true) === 'detail' ? fourDoneBox(r) : `<div class="tab-panel">${tabPanel(r, core, rs.slots[1].t, curTab(r, true), career)}</div>${otherMenus(r, true)}`}` : `<h1>핵심 성향은<br><span class="accent">${esc(core.name)}</span>이에요</h1>
      ${core.tagline ? `<p class="tagline">${esc(core.tagline)}</p>` : ''}`}
${isFlow(r) ? '' : `      <div class="report-hero" style="--g:${cg.color}">
        <button type="button" class="top-img hero-img" data-action="zoom-type" data-value="${esc(core.id)}" data-readonly="1" aria-label="${esc(core.name)} 비교 이미지 크게 보기"><img src="${esc(core.image)}" alt="" width="480" height="560"></button>
        <div>
          <small>왼손 엄지 · 핵심 성향</small>
          <strong>${esc(core.name)}</strong>
          <span class="hero-group">${esc(cg.name)}</span>
          ${chips(coreRef.keywords.slice(0, 4), 'hero-chips')}
        </div>
      </div>
      <p class="lead">직접 고른 양손 엄지·검지 모양을 <b>핑거인사이트랩 간단 결과지</b>의 계산 기준으로 정리했어요. 나를 이해하는 데 쓰는 참고용 해석이에요.</p>`}
      ${isFlow(r) && curTab(r, true) !== 'detail' ? '<div class="tab-detail" hidden>' : '<div class="tab-detail">'}
      ${isFlow(r) && has(r, 'report') ? deepCard(r, core, rs.slots[1].t, true) : ''}
      ${cautions.length ? `<div class="notice-box warn"><p>${cautions.map(t => `<b>${esc(t.name)}</b> · ${esc(t.id === 'special' ? t.note : t.comparisonNote)}`).join('<br>')}</p></div>` : ''}

      <section class="card report-sec">
        <p class="sec-num">01</p><h2>나의 지문 유형</h2>
        <ol class="slot-grid">${rs.slots.map(s => `<li class="${s.slot === 'core' ? 'core' : ''}" style="--g:${group(s.t.group).color}">
          <small class="slot-role">${esc(s.role)}</small>
          <span class="slot-label">${esc(s.f.label)}</span>
          <button type="button" class="map-img" data-action="zoom-type" data-value="${esc(s.t.id)}" data-hand="${s.f.hand}" data-readonly="1" aria-label="${esc(s.f.label)} ${esc(s.t.name)} 크게 보기">${diaImg(s.t, s.f.hand)}</button>
          <strong>${esc(s.t.name)}</strong>
        </li>`).join('')}</ol>
        <h3 class="sub-head">감성 · 이성 비중</h3>
        <div class="dual-bar" role="img" aria-label="감성 ${axis.emotionalPct}%, 이성 ${axis.rationalPct}%">
          ${axis.emotionalPct ? `<span class="emo" style="width:${axis.emotionalPct}%"></span>` : ''}${axis.rationalPct ? `<span class="rat" style="width:${axis.rationalPct}%"></span>` : ''}
        </div>
        <div class="dual-legend"><span class="emo">감성 <b>${axis.emotionalPct}%</b></span><span class="rat">이성 <b>${axis.rationalPct}%</b></span></div>
        <p class="card-note">${axis.lean === '중립' ? '감성과 이성 계열이 반반이에요.' : `<b>${axis.lean}</b> 계열 쪽이 더 커요.`} 감성 계열(안정·감성·관찰·관계·열정형)과 이성 계열(그 밖의 유형)을 왼손 엄지·오른손 검지는 2배, 오른손 엄지·왼손 검지는 1배로 더해 나눈 값이에요.</p>
        <h3 class="sub-head">성향 비중</h3>
        <ul class="balance-list">${career.balance.map(b => { const t = C.types.find(x => x.name === b.label); return `<li><span>${esc(b.label)}</span><span class="count-bar"><i style="width:${b.count}%;background:${t ? group(t.group).color : 'var(--purple)'}"></i></span><b>${b.count}%</b></li>`; }).join('')}</ul>
        <p class="card-note">손가락 자리마다 비중을 다르게 두고(왼손 엄지 60 · 오른손 엄지 40 · 양손 검지 각 30) 같은 유형끼리 합친 값이에요.</p>
      </section>

      <section class="card report-sec">
        <p class="sec-num">02</p><h2>${esc(core.name)}의 강점과 살펴볼 점</h2>
        ${coreRef.strengths.length ? `<h3 class="sub-head good">강점으로 이어질 수 있는 모습</h3>${bullets(coreRef.strengths, 'good')}` : ''}
        ${coreRef.cautions.length ? `<h3 class="sub-head care">살펴보면 좋은 점</h3>${bullets(coreRef.cautions, 'care')}` : ''}
        ${sameAsCore.length ? `<p class="card-note">${sameAsCore.map(s => esc(s.f.label)).join('·')}도 ${esc(core.name)}이라 이 특징이 더 자주 드러날 수 있어요.</p>` : ''}
        ${supports.length ? `<h3 class="sub-head">보조 성향</h3><div class="support-list">${supports.map(s => { const ref = rs.ref(s.t.name); const fl = rs.slots.slice(1).filter(x => x.t.name === s.t.name).map(x => x.f.label).join('·'); return `<details class="support" style="--g:${group(s.t.group).color}">
          <summary><span><strong>${esc(s.t.name)}</strong><small>${esc(fl)}</small></span>${chips(ref.keywords.slice(0, 3))}</summary>
          ${ref.strengths.length ? `<h4>강점</h4>${bullets(ref.strengths, 'good')}` : ''}${ref.cautions.length ? `<h4>살펴볼 점</h4>${bullets(ref.cautions, 'care')}` : ''}
        </details>`; }).join('')}</div>` : ''}
        <p class="source">유형 설명: 핑거인사이트랩 지문 유형 기준표(초기값)의 핵심 키워드·강점·주의</p>
      </section>

      <section class="card report-sec">
        <p class="sec-num">03</p><h2>관심을 탐색해 볼 분야</h2>
        <h3 class="sub-head">잘 맞을 수 있는 일 방식</h3>
        <ol class="ws-list">${career.workStyles.map((w, i) => `<li><span class="rank">${i + 1}</span><div><strong>${esc(w.name)}</strong><small>${esc(w.desc)}</small></div></li>`).join('')}</ol>
        <h3 class="sub-head">강점이 드러나는 네 가지 방향</h3>
        <ul class="axis-list">${career.axes.map(axisRow).join('')}</ul>
        <h3 class="sub-head">살펴볼 만한 계열</h3>
        <ol class="sector-list">${career.sectors.map((sec, i) => `<li><span class="rank">${i + 1}</span><div><strong>${esc(sec.name)}</strong><small>${esc(sec.desc)}</small>${chips(sec.jobs, 'job-chips')}</div></li>`).join('')}</ol>
        <p class="card-note">직업 예시는 성향과 어울릴 수 있는 방향을 넓게 보여 주는 참고예요. 능력이나 적성을 판정한 결과가 아니에요.</p>
      </section>

      ${isFlow(r) ? otherMenus(r, true) : ''}
      ${offlineCard(r, 'end')}
      <div class="notice-box"><p><b>이 결과지를 읽을 때</b><br>
        · 열 손가락 중 양손 엄지·검지 4개만 쓰는 간단 결과지예요. 나머지 손가락은 반영하지 않아요.<br>
        · 사진 판독 없이 직접 보고 고른 모양이 기준이라, 고른 모양이 바뀌면 결과도 달라져요.<br>
        · 성향을 이해하는 참고용이에요. 검증된 심리·적성 진단이 아니므로 진로나 중요한 결정을 이것만으로 정하지 마세요.</p></div>
      <div class="more-actions">
        <button type="button" class="link-row highlight" data-action="apply">${icon('chat')}<span><strong>전문가 대면 지문검사 신청</strong><small>${has(r, 'coupon') && C.price && C.price.offlineSpecial ? `쿠폰 적용 ${Number(C.price.offlineSpecial).toLocaleString('ko-KR')}원 · ` : ''}검사 방식 · 상담 안내 · 신청까지 한 번에</small></span>${icon('chevron')}</button>
        ${isChild(r) ? '' : `<button type="button" class="link-row" data-action="invite" data-value="friend">${icon('link')}<span><strong>친구에게 보내고 비교하기</strong><small>친구가 엄지를 고르면 나란히 볼 수 있어요</small></span>${icon('chevron')}</button>`}
        ${r.plan !== 'full' && !isFlow(r) ? `<button type="button" class="link-row" data-action="go-full">${icon('list')}<span><strong>열 손가락 전체 기록하기</strong><small>나머지 손가락도 골라 전체 기록을 만들어요</small></span>${icon('chevron')}</button>` : ''}
        ${r.plan === 'full' ? `<button type="button" class="link-row" data-action="review">${icon('hand')}<span><strong>손가락 다시 고르기</strong><small>모양을 고치면 결과지도 바로 다시 계산돼요</small></span>${icon('chevron')}</button>` : ''}
      </div>
      <p class="source">계산 기준: 핑거인사이트랩 간단 결과지(감성·이성 비중 · 성향 비중 · 진로 방향). 계산은 이 휴대폰 안에서 해요. · 알고리즘 ${esc((r.snap && r.snap.v) || C.algoVersion || '')}</p>
      </div>
    </div>
    ${dock({ primary: [`${icon('download')}결과지 이미지 저장`, 'save-image'], secondary: shareSupported ? [`${icon('share')}공유`, 'share'] : null })}`;
  }

  const refOf = t => { const eng = reportEngine(); return (t && eng && eng.REF.types[t.name]) || EMPTY_REF; };
  const priceText = () => (C.price && C.price.single ? `${Number(C.price.single).toLocaleString('ko-KR')}원` : '');
  const PHONE_RE = /^01\d{8,9}$/;
  const fmtPhone = d => d.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');
  function validBirth(v) {
    if (!/^\d{8}$/.test(v)) return false;
    const y = +v.slice(0, 4), m = +v.slice(4, 6), d = +v.slice(6, 8), dt = new Date(y, m - 1, d);
    return y >= 1920 && dt <= new Date() && dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  /* ---------- 1. 누구 엄지인지 → 찍는 법 (v14: 이름·생년월일은 여기서 묻지 않아요) ---------- */
  function intro() {
    return `${topbar({ title: '' })}
    <div class="page p14">
      <h1>누구 엄지를 볼까요?</h1>
      <div class="who14 v141">
        <button type="button" data-action="who" data-value="self" class="w-self"><span class="w14-art">${charSvg('passionate', 1)}</span><span class="w-t"><strong>나</strong>내 엄지에 사는 캐릭터 만나기</span>${icon('chevron')}</button>
        <button type="button" data-action="who" data-value="child" class="w-child"><span class="w14-art duo">${charSvg('relational', 0)}${charSvg('perfection', 0)}</span><span class="w-t"><strong>우리 아이</strong>아이 엄지에 사는 캐릭터 만나기</span>${icon('chevron')}</button>
      </div>
      <p class="trust14">${icon('check')}이름이나 생년월일 없이 바로 시작해요</p>
    </div>`;
  }
  const HOW_ART = `<svg viewBox="0 0 390 210" role="img" aria-label="밝은 곳에서 휴대폰으로 엄지 끝을 가까이 찍는 그림"><rect width="390" height="210" fill="#FFD45E"/><circle cx="58" cy="52" r="24" fill="#FFF4D2"/><path d="M58 14V4M58 100V90M20 52H10M106 52H96M31 25L24 18M85 25L92 18M31 79L24 86M85 79L92 86" stroke="#FFF4D2" stroke-width="7" stroke-linecap="round"/><path d="M66 210C68 164 84 118 120 114C158 112 172 156 170 210Z" fill="#F6C9A8" stroke="#27315b" stroke-width="4"/><g fill="none" stroke="#C98F6C" stroke-width="3.5" stroke-linecap="round"><path d="M96 160C100 134 140 134 144 160M106 164C108 148 132 148 134 164M88 172C88 118 152 118 152 172M116 168C118 160 124 160 125 168"/></g><path d="M178 128L214 92M168 112L208 70" stroke="#27315b" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/><g transform="rotate(8 290 104)"><rect x="224" y="10" width="124" height="192" rx="20" fill="#27315b"/><rect x="233" y="22" width="106" height="168" rx="11" fill="#F6C9A8"/><g fill="none" stroke="#A8694A" stroke-width="5" stroke-linecap="round"><path d="M250 142C246 58 326 58 322 142M263 146C262 78 310 78 309 146M275 148C276 98 296 98 296 148M286 146V120"/></g><rect x="262" y="164" width="48" height="19" rx="9.5" fill="#27315b"/><text x="286" y="178" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">2배</text></g></svg>`;
  function how() {
    const child = UI.pendingSubject === 'child', eg = (type('emotional') || {}).photo || '';
    const shot = (cls, label) => `<div class="${cls}"><span class="shot"><img class="mir" src="${esc(eg)}" alt=""></span><b>${label}</b></div>`;
    return `${topbar({ title: '' })}
    <div class="page p14">
      <h1>${child ? '아이 엄지에서' : '엄지에서'}<br>이 3가지만 찾아보세요</h1>
      ${learn14(true)}
      <h2 class="h2-14">잘 안 보이면<br>찍어서 크게 비교해 보세요</h2>
      <div class="how-art">${HOW_ART}</div>
      <p class="note14">다음 화면에서 엄지를 찍으면 크게 확대하고 <b>선도 또렷하게</b> 볼 수 있어요. <b>사진은 저장하거나 보내지 않아요.</b></p>
      <ul class="tips14"><li>밝은 곳에서 손끝이 위로 가게 찍어요.</li><li>뒷면 카메라로 2배 확대해요. 셀카 카메라는 좌우가 바뀔 수 있어요.</li><li>선이 흐리면 플래시를 켜 보세요.</li></ul>
      <div class="eg14">${shot('ok', '선이 또렷해요')}${shot('blur', '흔들렸어요')}${shot('dark', '어두워요')}</div>
      ${child ? '<p class="note14"><b>보호자가 함께 봐 주세요.</b> 아이를 판단하는 결과가 아니라, 아이를 이해하는 데 참고하는 자료예요.</p>' : ''}
      <p class="fine-print">결과는 이 휴대폰에 저장돼요.${leadReady() ? ' 고른 모양은 이름 없이 핑거인사이트랩에 전달돼요.' : ''}</p>
    </div>
    ${dock({ primary: ['왼손 엄지부터 볼게요', 'how-next'] })}`;
  }
  function startFlow() {
    const subject = UI.pendingSubject === 'child' ? 'child' : 'self';
    /* 뒤로 갔다가 다시 시작하면, 아직 아무것도 안 고른 기록을 그대로 쓴다 (초대도 유지) */
    let r = DB.records.find(x => x.plan === 'two' && !x.done && answeredCount(x) === 0);
    if (r) r.subject = subject;
    else {
      r = newRecord(subject, {}, false, 'two');
      r.guest = !!DB.invite; r.inv = DB.invite ? { ...DB.invite } : null; r.invBound = true;
      DB.invite = null;   // 초대는 이 기록에 묶였으니 비운다
      DB.records.push(r);
    }
    track('start'); if (r.guest && r.inv) track('invite_start');
    go({ screen: 'finger', recordId: r.id, step: PLANS.two[0], editing: false, stage: 'group', group: null });
  }

  /* ---------- 2. 분석 중 (잠깐 기대감) ---------- */
  let analyzeTimer = null;
  function analyzing() {
    const r = rec();
    return `<div class="page analyzing an14" role="status">
      <div class="scan14" aria-hidden="true">${['L1', 'R1'].map((k, i) => { const t = type(r.fingers[k]) || type('stable'); return `<figure style="--i:${i}">${printPic(t, k[0])}<i class="beam"></i><figcaption>${i ? '오른손' : '왼손'}</figcaption></figure>`; }).join('')}</div>
      <h1>${isChild(r) ? '우리 아이' : '내'} 엄지에<br>누가 살고 있을까?</h1>
      <ul class="step14"><li>${icon('check')}중심점과 선의 흐름 살펴보기</li><li>${icon('check')}왼손·오른손 유형 맞춰 보기</li><li>${icon('check')}캐릭터 깨우기</li></ul>
      <div class="shy14" aria-hidden="true">${[r.fingers.L1, r.fingers.R1].filter((x, i, a) => a.indexOf(x) === i).map(id => `<span>${charSvg(type(id) ? id : 'stable', 0)}</span>`).join('')}</div>
    </div>`;
  }
  function scheduleAnalyzing() {
    clearTimeout(analyzeTimer);
    const id = UI.recordId;
    analyzeTimer = setTimeout(() => {
      if (UI.screen !== 'analyzing' || UI.recordId !== id) return;
      const r = rec(); if (!r) return;
      if (!r.done) {
        r.done = true; r.updatedAt = Date.now();
        track('test_done'); if (r.guest && r.inv) track('invite_done', { mode: r.inv.m });
        postLead({ kind: 'selfcheck', algo: C.algoVersion || '', rid: r.id, who: r.subject === 'child' ? '아이' : '본인', agreePrivacy: false,   // v14: 아직 이름·생년월일도 동의도 받지 않은 때라 고른 모양만 보낸다
          fingers: fingerPayload(r), nick: nickOf(type(r.fingers.L1), type(r.fingers.R1)), ref: DB.ref || '', submittedAt: new Date().toISOString() }).catch(() => {});
      }
      clearPics();
      go({ screen: 'report' }, { replace: true });
    }, 2800);
  }

  /* 퍼널 측정: lead.endpoint가 있을 때만 kind 'event'로 보낸다 (시작 → 결과 → 카톡 → 결제 창 → 결제 선택 → 공유·초대) */
  /* v13.4: 행동 기록은 GA4·메타 픽셀로 보내고, 구글 시트에는 결제·신청처럼 꼭 필요한 기록만 남긴다(사람이 몰려도 시트 처리 한도를 넘지 않게) */
  /* 회사 휴대폰 빼기: 주소 뒤에 ?nocount=1 로 한 번 열면 그 휴대폰은 세지 않는다 (?nocount=0 이면 다시 셈) */
  const noCount = (() => { try { const m = /[?&]nocount=([01])/.exec(location.search); if (m) localStorage.setItem('fil_nocount', m[1]); return localStorage.getItem('fil_nocount') === '1'; } catch (_) { return false; } })();
  const track = (ev, extra = {}) => {
    if (noCount) return;
    const r = rec(), A = C.analytics || {}, data = { ...extra, who: r ? (isChild(r) ? 'child' : 'self') : '' };
    try { if (A.ga4Id && typeof window.gtag === 'function') window.gtag('event', ev, data); } catch (e) { /* 무시 */ }
    try { if (A.metaPixelId && typeof window.fbq === 'function') window.fbq('trackCustom', ev, data); } catch (e) { /* 무시 */ }
    if (!(A.sheetEvents || []).includes(ev)) return;
    postLead({ kind: 'event', ev, rid: r ? r.id : '', ref: DB.ref || '', at: new Date().toISOString(), ...extra }).catch(() => {});
  };
  (function loadAnalytics() {
    if (noCount || !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;   // 내 컴퓨터에서 시험할 때는 세지 않는다
    const A = C.analytics || {}, real = v => typeof v === 'string' && v && !/^\[/.test(v);
    if (real(A.ga4Id)) { const s1 = document.createElement('script'); s1.async = true; s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(A.ga4Id)}`; document.head.appendChild(s1);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); { const q = new URLSearchParams(location.search), u = new URLSearchParams(); q.forEach((v, k) => { if (/^utm_[a-z]+$/.test(k)) u.set(k, v); }); window.gtag('set', 'page_location', location.origin + location.pathname + ([...u.keys()].length ? '?' + u : '')); }   /* 초대 링크 속 이름·결과는 보내지 않는다 */
      window.gtag('config', A.ga4Id); }
    if (real(A.metaPixelId)) { /* 메타 픽셀 기본 코드 */
      !function (f, b, e, v, n, t, s2) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s2 = b.getElementsByTagName(e)[0]; s2.parentNode.insertBefore(t, s2); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', A.metaPixelId); window.fbq('track', 'PageView'); }
  })();
  /* v12.54: 회사가 승인한 후기 불러오기 — 받는 곳(구글 Apps Script)의 ?action=reviews 가 [{name, who, text, date}] 를 돌려줌 */
  let liveReviews = null;
  async function loadLiveReviews() {
    if (!leadReady() || liveReviews) return;
    try { const res = await fetch(C.lead.endpoint + (C.lead.endpoint.includes('?') ? '&' : '?') + 'action=reviews'); const j = await res.json(); liveReviews = Array.isArray(j) ? j.slice(0, 20).map(x => ({ name: String(x.name || '익명').slice(0, 10), who: String(x.who || '').slice(0, 20), text: String(x.text || '').slice(0, 300), date: String(x.date || '').slice(0, 10) })) : []; if (liveReviews.length && (UI.screen === 'report' || UI.screen === 'home')) render({ scrollY: window.scrollY }); } catch (_) { liveReviews = []; }
  }
  async function postLead(payload) {
    if (!leadReady()) { if (!C.showPlaceholders) console.warn('lead.endpoint 미설정: 신청 정보가 저장되지 않았어요'); return true; }
    const res = await fetch(C.lead.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    if (res.type !== 'opaque' && !res.ok) throw new Error(String(res.status));
    return true;
  }
  const fingerPayload = r => Object.fromEntries(FINGERS.filter(f => type(r.fingers[f.key])).map(f => [f.label, type(r.fingers[f.key]).name]));
  function showConsent(which) {
    const txt = which === 'kakao' ? C.lead && C.lead.marketingConsent : C.lead && C.lead.consent;
    if (!txt) return;
    const privacy = linkReady(C.links && C.links.privacy) ? `<p><a href="${esc(C.links.privacy)}" target="_blank" rel="noopener">개인정보처리방침 전문 보기</a></p>` : '';
    dialog(which === 'kakao' ? '광고성 정보 수신 동의 (선택)' : '개인정보 수집·이용 동의 (필수)', `<p class="muted-text">${esc(txt || '')}</p>${privacy}`, [{ label: '닫기', value: false }]);
  }

  /* ---------- 4. 무료 공개 + 잠긴 상세 풀이 ---------- */
  function hookTitle(r, a, b) {
    return a.id === b.id
      ? `${nimJ(r, '은', '는')}<br>겉과 속이 같은<br><span class="accent">${esc(a.name)}</span>`
      : `${nimJ(r, '은', '는')} 겉은 <span class="accent">${esc(a.name)}</span>,<br>속은 <span class="accent">${esc(b.name)}</span>`;
  }
  function faceCards(a, b) {
    return `<div class="face-pair">${[['보여지는 나', '왼손 엄지', a, 'L'], ['타고난 나', '오른손 엄지', b, 'R']].map(([role, f, t, hand]) => `<button type="button" class="face" data-action="zoom-type" data-value="${esc(t.id)}" data-hand="${hand}" data-readonly="1" style="--g:${group(t.group).color}">
        <small>${role}<em>${f}</em></small>
        <span class="top-img">${diaImg(t, hand)}</span>
        <strong>${esc(t.name)}</strong>${t.tagline ? `<span class="face-tag">${esc(t.tagline)}</span>` : ''}
      </button>`).join('')}</div>`;
  }
  function emoBar(axis) {
    return `<div class="dual-bar" role="img" aria-label="감성 ${axis.emotionalPct}%, 이성 ${axis.rationalPct}%">${axis.emotionalPct ? `<span class="emo" style="width:${axis.emotionalPct}%"></span>` : ''}${axis.rationalPct ? `<span class="rat" style="width:${axis.rationalPct}%"></span>` : ''}</div>
      <div class="dual-legend"><span class="emo">감성 <b>${axis.emotionalPct}%</b></span><span class="rat">이성 <b>${axis.rationalPct}%</b></span></div>`;
  }
  const phRows = n => Array.from({ length: n }, () => '<span class="ph-row"><i></i><i></i></span>').join('');
  const nickOf = (a, b) => (a && b && a.nick && b.nick ? `${a.nick.adj} ${b.nick.noun}` : '');
  const comboLine = (a, b) => (a.id === b.id ? `보이는 그대로, ${b.inner || b.tagline || ''}` : `겉으론 ${a.outer || ''}, 속으론 ${b.inner || ''}`);
  const EMO_FAMILY = new Set(['stable', 'emotional', 'observant', 'relational', 'passionate']);
  function compatOf(b1, b2) {
    const key = (b1.match || []).includes(b2.id) || (b2.match || []).includes(b1.id) ? 'best'
      : b1.clash === b2.id || b2.clash === b1.id ? 'spark'
      : EMO_FAMILY.has(b1.id) === EMO_FAMILY.has(b2.id) ? 'same' : 'fill';
    return { key, ...((C.compat && C.compat[key]) || { label: '', desc: '' }) };
  }
  function inviteInfo(r) {
    const inv = r ? invOf(r) : DB.invite; if (!inv) return '';
    const a = type(inv.a), b = type(inv.b);
    return { name: inv.n || '', nick: b ? nickOf(a, b) : (a ? a.name : ''), mode: inv.m };
  }
  const isChild = r => !!r && r.subject === 'child';
  /* v12.37: 해시태그도 규칙으로 — 계산은 FIL_FOUR.tags, 문구는 C.hashtags. r가 없거나 규칙이 없으면 예전 방식 */
  const tagsOld = (a, b) => [...new Set([a.punch && a.punch.tags[0], b.punch && b.punch.tags[0], b.punch && b.punch.tags[2]].filter(Boolean))];
  function tagsOf(a, b, r) {
    const F = window.FIL_FOUR; if (!r || !F || !F.tags || !C.hashtags) return tagsOld(a, b);
    const f = { L1: a.id, R1: b.id }, L2 = type(r.fingers && r.fingers.L2), R2 = type(r.fingers && r.fingers.R2);
    if (L2 && R2 && has(r, 'report')) { f.L2 = L2.id; f.R2 = R2.id; }
    let yearCat = '', star = '';
    if (!isChild(r) && C.saju) { const SFx = SF(), p = pillarsOf(r), Y = SFx && p ? SFx.yearLuck(p.P.day.g, C.saju.year) : null; if (Y && Y.stem) yearCat = Y.stem.cat; }
    if (!yearCat) { const ky = kyuseiOf(r); if (ky && ky.sure) star = starName(ky.hon); }
    const out = F.tags(f, Object.fromEntries(C.types.map(t => [t.id, t])), C.hashtags, { child: isChild(r), yearCat, star });
    return out.length ? out : tagsOld(a, b);
  }
  const won = n => `${Number(n).toLocaleString('ko-KR')}원`;
  /* v13.3: 이미 산 상품이 있으면 전체 결제는 차액만 (최소 990원) */
  const ownedPaid = r => !r || !Array.isArray(r.items) || r.items.includes('bundle') ? 0 : ['report', 'saju', 'couple'].filter(k => r.items.includes(k)).reduce((t, k) => t + ((C.products[k] || {}).price || 0), 0);
  const priceOf = item => { const P = C.products && C.products[item]; if (!P) return 0; if (item === 'bundle') { const paid = ownedPaid(rec()); if (paid) return Math.max(990, P.price - paid); } return item === 'report' && P.first && firstBuy() ? P.first : P.price; };

  /* ---------- 사주: 생년월일 → 일간(태어난 날의 천간). (JDN + 9) % 10, lunar-javascript와 1925~2029년 대조 검증 ---------- */
  /* ---------- 사주 엔진 v2: 여덟 글자(연·월·일·시주) · 오행 · 음양 ----------
     - 달력 계산은 lunar-javascript(MIT, js/vendor)를 쓴다. 절기 기준(입춘에 해가 바뀌고, 절입에 달이 바뀜).
     - 음력 입력(윤달 포함)은 양력으로 바꿔 계산한다.
     - 출생 시간: 한국 표준시에서 30분을 빼 서울 기준으로 맞춘다(1954-03-21~1961-08-09는 표준시가 127.5도라 보정 없음).
       1987·1988년 서머타임 기간은 1시간을 더 뺀다. 시간을 모르면 시주를 빼고(여섯 글자), 연·월주는 낮 12시 기준.
     - 밤 11시~자정은 그날의 일주로 본다(sect 2). */
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥', GAN_KO = '갑을병정무기경신임계', ZHI_KO = '자축인묘진사오미신유술해';
  const GAN_EL = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  const ZHI_EL = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];
  const LJ = () => (typeof window.Solar === 'object' || typeof window.Solar === 'function') && window.Lunar && window.LunarYear ? window : null;
  const jdnOf = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
  function solarBirth(r) {
    if (!r || !/^\d{8}$/.test(r.birth || '')) return null;
    const y = +r.birth.slice(0, 4), m = +r.birth.slice(4, 6), d = +r.birth.slice(6, 8);
    if (!r.cal || r.cal === 's') { const dt = new Date(Date.UTC(y, m - 1, d)); return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? { y, m, d } : null; }
    if (window.FIL_KYUSEI && window.KoreanLunarCalendar) { const k = window.FIL_KYUSEI.lunarToSolar(y, m, d, r.cal === 'll'); return k ? { y: k.y, m: k.m, d: k.d } : null; }
    const L = LJ(); if (!L) return null;
    try {
      if (r.cal === 'll' && L.LunarYear.fromYear(y).getLeapMonth() !== m) return null;
      const so = L.Lunar.fromYmd(y, r.cal === 'll' ? -m : m, d).getSolar(), back = so.getLunar();
      if (back.getYear() !== y || back.getMonth() !== (r.cal === 'll' ? -m : m) || back.getDay() !== d) return null;   // 없는 날(예: 29일까지인 달의 30일)
      return { y: so.getYear(), m: so.getMonth(), d: so.getDay() };
    } catch (_) { return null; }
  }
  const placeOf = id => ((C.saju && C.saju.places) || []).find(x => x[0] === id) || null;
  /* 태어난 곳의 태양 시각으로 보정: (경도 − 표준 자오선) × 4분. 지역을 모르면 예전처럼 −30분(동경 127.5° 기준) */
  function timeFixOf(sb, place) {
    /* v12.50: 태어난 지역은 받지 않아요(회사 요청). 모두 서울 기준 기본 보정 */
    const key = sb.y * 10000 + sb.m * 100 + sb.d, old = key >= 19540321 && key <= 19610809, P = null;
    const fix = P ? Math.round((P[2] - (old ? 127.5 : 135)) * 4) : old ? 0 : ((C.saju && C.saju.timeFix && C.saju.timeFix.minutes) ?? -30);
    const dst = (key >= 19870510 && key <= 19871010) || (key >= 19880508 && key <= 19881008) ? -60 : 0;
    return { fix, dst, place: P };
  }
  function fixedTime(sb, hhmm, place) {   // 태어난 곳 기준 시각 (분 단위 보정)
    let mins = +hhmm.slice(0, 2) * 60 + +hhmm.slice(2);
    const key = sb.y * 10000 + sb.m * 100 + sb.d;
    const fix = timeFixOf(sb, place).fix;
    const dst = (key >= 19870510 && key <= 19871010) || (key >= 19880508 && key <= 19881008) ? -60 : 0;
    mins += fix + dst;
    let day = 0; while (mins < 0) { mins += 1440; day--; }
    return { day, h: Math.floor(mins / 60), mi: mins % 60 };
  }
  function pillarsOf(r) {
    const sb = solarBirth(r), L = LJ(); if (!sb || !L) return null;
    const hasT = /^\d{4}$/.test(r.btime || '');
    let { y, m, d } = sb, h = 12, mi = 0;
    if (hasT) {
      const t = fixedTime(sb, r.btime, r.place); h = t.h; mi = t.mi;
      if (t.day) { const so = L.Solar.fromYmd(y, m, d).next(t.day); y = so.getYear(); m = so.getMonth(); d = so.getDay(); }
    }
    let ec;
    try { ec = L.Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar(); ec.setSect(C.saju && C.saju.yajasi === 'same' ? 2 : 1); } catch (_) { return null; }
    const pp = s => ({ g: GAN.indexOf(s[0]), z: ZHI.indexOf(s[1]) });
    const P = { year: pp(ec.getYear()), month: pp(ec.getMonth()), day: pp(ec.getDay()), time: hasT ? pp(ec.getTime()) : null };
    const cols = ['time', 'day', 'month', 'year'].filter(k => P[k]);
    const els = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }; let yang = 0, n = 0;
    cols.forEach(k => { const x = P[k]; els[GAN_EL[x.g]]++; els[ZHI_EL[x.z]]++; yang += (x.g % 2 === 0 ? 1 : 0) + (x.z % 2 === 0 ? 1 : 0); n += 2; });
    const max = Math.max(...Object.values(els)), min = Math.min(...Object.values(els));
    let strong = EL5.filter(e => els[e] === max), weak = EL5.filter(e => els[e] === min);
    /* v12.45: 많은·적은 기운은 글자 수가 아니라 지장간·월령을 반영한 세기로 정해요 */
    const str = window.FIL_SAJU_STR ? window.FIL_SAJU_STR.analyze(P) : null;
    if (str) { strong = str.strong; weak = str.weak; }
    return { P, cols, hasT, els, yang, yin: n - yang, n, strong, weak, str, dayEl: GAN_EL[P.day.g], tf: hasT ? timeFixOf(sb, r.place) : null };
  }
  function sajuIndex(r) {
    if (!r || !/^\d{8}$/.test(r.birth || '')) return null;
    if (/^\d{4}$/.test(r.btime || '')) { const p = pillarsOf(r); if (p) return p.P.day.g; }
    const sb = solarBirth(r); if (!sb) return null;
    return (jdnOf(sb.y, sb.m, sb.d) + 9) % 10;
  }
  /* 운세 연도: config의 saju.year. 그해 간지는 달력으로 계산하고, 키워드는 '내 일간 오행 → 그해 천간 오행' 관계로 정한다 */
  function yearInfo() {
    const S = C.saju, y = S.year, L = LJ();
    let gz = ''; try { gz = L ? L.Solar.fromYmd(y, 6, 1).getLunar().getYearInGanZhiByLiChun() : ''; } catch (_) { gz = ''; }
    const g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1]);
    return g < 0 ? { y, name: S.yearName || `${y}년`, el: S.yearElement || 'fire' } : { y, name: `${GAN_KO[g]}${ZHI_KO[z]}년(${gz}年)`, el: GAN_EL[g] };
  }
  const relOfEl = (me, other) => ['peer', 'express', 'money', 'pressure', 'support'][(EL5.indexOf(other) - EL5.indexOf(me) + 5) % 5];
  const sajuOf = r => { const i = sajuIndex(r); return i == null || !C.saju ? null : C.saju.stems[i]; };
  /* 오행 월운(재미로 보는 운세): 양력 달을 월지 오행으로 단순화해 일간 오행과의 관계로 나눈다
     생(나를 생함)=귀인 · 내가 생함=매력·표현 · 내가 극함=재물 · 나를 극함=조심 · 같음=사람 */
  const EL5 = ['wood', 'fire', 'earth', 'metal', 'water'];
  const MONTH_EL_BRANCH = ['earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water', 'water'];
  /* 그해 양력 1~12월의 월건 천간 오행 (js/saju-fortune.js). 엔진이 없으면 예전 월지 표로 */
  let monthElCache = null;
  const monthEls = () => { const S = window.FIL_SAJU, y = C.saju && C.saju.year; if (!S || !y) return MONTH_EL_BRANCH;
    if (!monthElCache || monthElCache.y !== y) monthElCache = { y, els: S.monthLuck(0, y).map(x => GAN_EL[S.GAN.indexOf(x.gz[0])]) };
    return monthElCache.els.length === 12 ? monthElCache.els : MONTH_EL_BRANCH; };
  function monthsOf(el) {
    const k = EL5.indexOf(el), out = { express: [], money: [], support: [], pressure: [], peer: [] };
    if (k < 0) return out;
    monthEls().forEach((m, i) => {
      const d = (EL5.indexOf(m) - k + 5) % 5;
      out[['peer', 'express', 'money', 'pressure', 'support'][d]].push(i + 1);
    });
    return out;
  }
  const luckOf = el => { const k = EL5.indexOf(el); return k < 0 || !C.luck ? null : C.luck[EL5[(k + 4) % 5]]; };
  const forMeOf = t => (C.forMe && t && C.forMe[t.id]) || null;
  const monTxt = arr => arr.map(m => `${m}월`).join(' · ');
  const GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  const elemRel = (x, y) => (x === y ? 'same' : GEN[x] === y || GEN[y] === x ? 'birth' : 'clash');
  const REL_TEXT = { birth: '서로를 살려주는 기운', same: '같은 기운이라 잘 통하는 사이', clash: '부딪히며 서로를 단련하는 기운' };
  /* v12.47: '나도 몰랐던 성향' 심층 분석 — 문장은 C.deep(회사 유형 강점·주의점 근거), 조립은 아래 규칙 */
  function deepOf(r, a, b) {
    const D = C.deep && C.deep[isChild(r) ? 'child' : 'adult'], Q = C.deepQ && C.deepQ[isChild(r) ? 'child' : 'adult'];
    if (!D || !Q || !a || !b) return null;
    const B = sumBasis(r, a, b), M = B.main, S = B.sub, m = D[M.id]; if (!m) return null;
    const child = isChild(r), s = S && D[S.id];
    /* 숨은 유형: 검지까지 골랐으면 검지 중 중심과 다른 유형(왼손 검지 우선), 아니면 중심과 다른 엄지 */
    const L2 = type(r.fingers.L2), R2 = type(r.fingers.R2), deep = has(r, 'report') && L2 && R2;
    const H = (deep ? [L2, R2] : [a, b]).find(t => t && t.id !== M.id) || null;
    const cl0 = type(M.clash), cl = cl0 && !ownTypeIds(r).has(cl0.id) ? cl0 : null, why = cl ? whyOf(M, cl) : '';
    const S0 = !child ? radarSet(r) : null, mi = S0 ? S0.R.axes.findIndex(x => x.id === 'mental') : -1;
    const lowMental = S0 && mi >= 0 && ['lo', 'mid'].includes(bandOf(S0.mix[mi]));
    const items = [
      { k: 'flip', text: m.flip, fix: m.flipFix },
      { k: 'shift', text: s && S.id !== M.id ? `평소엔 ${M.name}다운 모습이지만, ${m.when}면 ${s.alt}이 나와요.${B.gap === 'diff' ? (child ? ' 겉과 속이 달라서 어른들이 더 놀랄 수 있어요.' : ' 겉과 속이 달라서 주변이 더 놀랄 수 있어요.') : ''}` : `${m.when}면 평소보다 더 강하게 ${m.alt}이 나와요.`, fix: child ? '이럴 땐 다그치기보다 잠깐 기다려 주면 평소 모습으로 금방 돌아와요.' : "이럴 땐 미리 '나 지금 좀 예민해'라고 알려 두면 오해가 줄어요." },
      { k: 'conflict', text: `${m.conflict}${cl && why ? ` 특히 ${cl.name}과는 — ${why}` : ''}`, fix: m.conflictFix },
      { k: 'stress', text: `${m.stress}${lowMental ? ' 멘탈 맷집 지수도 아직 덜 드러난 편이라, 회복 시간을 더 챙기면 좋아요.' : ''}`, fix: m.stressFix },
      { k: 'avoid', text: `맞지 않는 환경은 ${m.avoid}예요. 반복하기 쉬운 건 ${m.pattern}이에요.`, fix: m.patternFix },
      { k: 'decide', text: `${m.decide}${s && S.id !== M.id ? ` 여기에 ${S.name}의 ${withJosa((C.fingerRules && C.fingerRules.story && C.fingerRules.story.add[S.id]) || '힘', '을', '를')} 더하면 결정이 더 단단해져요.` : ''}`, fix: '' },
      { k: 'hidden', text: H ? `${H.name}의 모습 — ${(D[H.id] || m).hidden}` : m.hidden, fix: '' }
    ].map(x => ({ ...x, q: Q[x.k] }));
    return { M, S, H, gap: B.gap, deep, items };
  }
  function deepCard(r, a, b, full) {
    const X = deepOf(r, a, b); if (!X) return '';
    const paid = has(r, 'report'), child = isChild(r), free = C.deepFree || ['flip', 'shift'];
    const open = full || paid, k = isGuest(r) && C.products.guest ? 'guest' : 'report';
    const row = (x, i) => {
      const isFree = free.includes(x.k);
      if (open) return `<li class="dp-row"><p class="dp-q">Q${i + 1}. ${esc(x.q)}</p><p class="dp-a">${key14(x.text)}</p>${x.fix ? `<p class="dp-fix">💡 ${esc(x.fix)}</p>` : ''}</li>`;
      if (isFree) return `<li class="dp-row"><p class="dp-q">Q${i + 1}. ${esc(x.q)}</p><p class="dp-a">${key14(x.text)}</p>${x.fix ? `<p class="dp-fix locked">${icon('lock')}${veil(x.fix)}<small>해결 방법은 상세 분석에서</small></p>` : ''}</li>`;
      return `<li class="dp-row lock"><p class="dp-q">${icon('lock')}Q${i + 1}. ${esc(x.q)}</p></li>`;   // v13.4: 잠긴 질문은 제목만 (흐린 문장 없이)
    };
    return `<section class="card deep-card ${open ? 'open' : ''}">
      <p class="dp-eyebrow">${open ? (child ? '우리 아이 심층 분석' : '나만의 심층 분석') : (child ? '부모가 놓치기 쉬운 아이의 모습' : '나도 몰랐던 성향 발견')}</p>
      <h2>${open ? `${esc(X.M.name)} 중심 · ${child ? '우리 아이' : nim(r)}의 장점 뒤에 숨은 모습` : `좋은 점만 있는 건 아니에요`}</h2>
      ${open ? '' : `<p class="dp-lead">${child ? '아이의 장점이 어떤 순간 단점이 되는지 알면, 다그치는 대신 도와줄 수 있어요.' : '장점이 단점이 되는 순간을 알면, 같은 실수를 덜 반복해요.'}</p>`}
      <ol class="dp-list">${X.items.map(row).join('')}</ol>
      ${open && full && has(r, 'report') && fourOf(r) ? `<button type="button" class="btn secondary dp-save" data-action="save-hidden">${icon('download')}'내가 몰랐던 나' 카드로 저장·공유</button>` : ''}
      ${open ? `<p class="source">회사 지문 유형 자료의 강점·주의점을 바탕으로, 손가락 조합과 지수에 맞춰 조립한 분석 모델의 해석이에요. · 중심 ${esc(X.M.name)}${X.S ? ` · 보조 ${esc(X.S.name)}` : ''}${X.H ? ` · 숨은 ${esc(X.H.name)}` : ''}</p>`
        : inStory ? `<p class="st-later">${icon('lock')}나머지 ${X.items.length - free.length}가지와 해결 방법은 조금 뒤 '가려 둔 이야기' 장에서 한 번에 열 수 있어요</p>`
        : `<button type="button" class="btn primary dp-cta" data-action="pay" data-value="${k}">${icon('lock')}나머지 ${X.items.length - free.length}가지와 해결 방법 보기 · ${won(priceOf(k))}</button><p class="dp-note">결제하면 검지 2개까지 반영해서 더 정확하게 분석해요.</p>`}
    </section>`;
  }
  /* 이용 후기: 실제 후기(C.reviews)만 보여 줘요. 결제한 사람은 후기를 남길 수 있어요(회사 확인 후 공개) */
  /* 첫 화면: 실제 후기가 있을 때만 3개까지 (가짜 후기 없음) */
  function homeReviews() {
    const R = [...(Array.isArray(C.reviews) ? C.reviews : []), ...(Array.isArray(liveReviews) ? liveReviews : [])].filter(x => x && x.text).slice(0, 3);
    return R.length ? `<section class="card review-card home-rv"><h2>이용 후기</h2><ul class="rv-list">${R.map(x => `<li><p class="rv-t">${esc(x.text)}</p><p class="rv-m">${esc(x.name || '익명')}${x.who ? ` · ${esc(x.who)}` : ''}${x.date ? ` · ${esc(x.date)}` : ''}</p></li>`).join('')}</ul></section>` : '';
  }
  function reviewCard(r) {
    /* v12.54: 설정 파일의 후기 + 회사가 승인한 후기(받는 곳이 연결된 경우)만 보여 줌. 받는 곳이 없으면 후기 입력란을 숨김(보내도 회사가 받을 수 없으므로) */
    const R = [...(Array.isArray(C.reviews) ? C.reviews : []), ...(Array.isArray(liveReviews) ? liveReviews : [])].filter(x => x && x.text), paid = (has(r, 'report') || has(r, 'saju') || has(r, 'couple')) && leadReady();
    if (!R.length && !paid) return '';
    return `<section class="card review-card"><h2>이용 후기</h2>
      ${R.length ? `<ul class="rv-list">${R.slice(0, 6).map(x => `<li><p class="rv-t">${esc(x.text)}</p><p class="rv-m">${esc(x.name || '익명')}${x.who ? ` · ${esc(x.who)}` : ''}${x.date ? ` · ${esc(x.date)}` : ''}</p></li>`).join('')}</ul>` : ''}
      ${paid ? (r.review ? `<p class="rv-done">${icon('check')}후기가 접수됐어요. 회사가 확인한 뒤 공개돼요.</p>`
        : `<form class="rv-form" data-form="review"><label class="field"><span>${R.length ? '나도 후기 남기기' : '첫 후기를 남겨 주세요'}</span><textarea name="text" maxlength="300" rows="3" placeholder="결과에서 가장 와닿았던 점을 자유롭게 적어 주세요"></textarea></label>
          <fieldset class="rv-show"><legend>공개할 때 이름 표시</legend><label><input type="radio" name="show" value="nick" checked> 별명 일부만 (예: 가○)</label><label><input type="radio" name="show" value="anon"> 익명</label></fieldset>
          <label class="rv-agree"><input type="checkbox" name="agree"> 회사가 확인한 뒤 이 후기를 공개하는 데 동의해요</label>
          <p class="form-error rv-err" role="alert" hidden></p>
          <button type="button" class="btn secondary" data-action="send-review">후기 보내기</button></form>`) : ''}
    </section>`;
  }
  /* v13.4: 결과 다양성 — 엄지 두 개로 정한 기본 성향(별명)은 그대로 두고, 생년월일로 계산한 사주 일간과 본명성을 붙여 '나만의 조합'을 만든다.
     점수를 바꾸지 않는다. 문장은 입력값(엄지 유형 · 일간 · 본명성)에 맞는 기존 문구표(C.types · C.saju.stems · C.kyusei.star)에서만 가져온다. */
  function signatureOf(r) {
    const a = type(r && r.fingers && r.fingers.L1), b = type(r && r.fingers && r.fingers.R1); if (!a || !b) return null;
    const st = sajuOf(r), F = KY(), k = F && kyuseiOf(r), S = k && k.sure ? F.STARS[k.hon] : null, KS = S && C.kyusei.star[k.hon];
    const kw = KS && KS.kw ? String(KS.kw).split(' · ')[0] : '';
    const nick = nickOf(a, b), nT = ACTIVE.size, X = fourOf(r);
    const count = nT * nT * (st ? 10 : 1) * (S ? 9 : 1);
    const parts = [st && st.image ? `${st.image}(${st.ko})의 기질` : '', S && kw ? `${S.name}의 ${kw}` : ''].filter(Boolean);
    const line = parts.length ? `${parts.join('에 ')}${withJosa(parts[parts.length - 1], '이', '가').slice(parts[parts.length - 1].length)} 더해진 ${nick}` : '';
    return { a, b, nick, st, S, kw, line, count, inner: X && X.innerNick && X.outerNick && X.innerNick !== nick ? X : null };
  }
  function signatureBox(r, compact) {
    const G = signatureOf(r); if (!G || (!G.st && !G.S)) return '';
    const who = isChild(r) ? '우리 아이' : nim(r);
    return `<div class="sig-box ${compact ? 'compact' : ''}">
      <p class="sig-eyebrow">${esc(who)}만의 조합</p>
      <ul class="sig-chips"><li><small>엄지 별명</small><b>${esc(G.nick)}</b></li>${G.st ? `<li><small>사주 일간</small><b>${esc(G.st.ko)} ${esc(G.st.han)}</b></li>` : ''}${G.S ? `<li><small>나의 별</small><b>${esc(G.S.name)}</b></li>` : ''}</ul>
      ${G.line ? `<p class="sig-line">${esc(G.line)}</p>` : ''}
      ${G.inner ? `<p class="sig-four">검지까지 보면 겉은 <b>${esc(G.inner.outerNick)}</b>, 속은 <b>${esc(G.inner.innerNick)}</b></p>` : ''}
      <p class="sig-note">엄지 ${ACTIVE.size * ACTIVE.size}가지${G.st ? ' × 일간 10가지' : ''}${G.S ? ' × 별 9가지' : ''} = ${G.count.toLocaleString('ko-KR')}가지 조합 중 하나예요</p>
    </div>`;
  }
  function nickHero(r, a, b) {
    return `<section class="nick-hero ${r.storyDone ? '' : 'first'}">${r.storyDone ? '' : `<span class="pop14" aria-hidden="true">${'<i></i>'.repeat(14)}</span>`}
      <p class="nh-eyebrow">${r.name ? `${nim(r)}의` : isChild(r) ? '우리 아이' : '내'} 엄지에 사는 캐릭터</p>
      <p class="nh-name">${esc(nickOf(a, b))}</p>
      ${tagsOf(a, b, r).length ? `<p class="nh-tags">${tagsOf(a, b, r).map(x => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
      <div class="nh-chars ${a.id === b.id ? 'one' : ''}">${(a.id === b.id ? [[a, 'L', '양손 모두', 1]] : [[a, 'L', '왼손', 1], [b, 'R', '오른손', 2]]).map(([t, h, lab, m]) => `<button type="button" data-action="zoom-type" data-value="${esc(t.id)}" data-hand="${h}" data-readonly="1" aria-label="${lab} ${esc(t.name)} 지문 크게 보기"><span class="nh-art">${charSvg(t.id, m)}</span><span class="nh-id"><img class="${h === 'L' ? 'mir' : ''}" src="${esc(t.photo || diaSrc(t))}" alt="" width="44" height="44"><span><b>${esc(charName(t.id) || t.name)}</b><small>${lab} · ${esc(t.name)}</small></span></span></button>`).join('')}</div>
      ${['L1', 'R1'].some(k => (r.unsure || {})[k]) ? `<p class="note14">${['L1', 'R1'].filter(k => r.unsure[k]).map(k => HANDS[k[0]]).join('·')}은 제일 가까운 모양으로 봤어요. 정확한 유형은 전문가 확인이 필요해요.</p>` : ''}
      <p class="nh-line">“${esc(comboLine(a, b))}”</p>
      ${signatureBox(r)}
      <div class="nh-share"><button type="button" class="btn nh-btn" data-action="save-quick">${icon('share')}${isChild(r) ? '우리 아이 카드 저장·공유' : '조합 카드 공유'}</button>${isChild(r) ? '' : `<button type="button" class="btn nh-btn ghost" data-action="tab-compat">${icon('heart')}친구랑 궁합 보기</button>`}</div>
    </section>`;
  }
  /* v15: 캐릭터 소개 — 말버릇·좋아하는 것·싫어하는 것 (재미로 보는 설정, config.js C.characters) */
  function charCard(r, a, b) {
    const L = a.id === b.id ? [[a, '양손']] : [[a, '왼손'], [b, '오른손']], pals = (b.match || []).filter(id => ACTIVE.has(id) && charOf(id).name);
    if (!charOf(a.id).say) return '';
    return `<section class="card char15"><h2>${isChild(r) ? '우리 아이' : '내'} 엄지에 사는 친구</h2>
      ${L.map(([t, h]) => { const c = charOf(t.id); return `<article class="c15 t-${t.id}"><div class="c15-top"><p>“${esc(c.say)}”</p><span class="c15-art">${charSvg(t.id, 0)}</span></div>
        <p class="c15-name"><b>${esc(c.name)}</b><small>${h} · ${esc(t.name)}</small></p><dl><div class="c15-line"><dd>${esc(c.line)}</dd></div><div><dt>좋아해요</dt><dd>${esc(c.like)}</dd></div><div><dt>힘들어해요</dt><dd>${esc(c.hate)}</dd></div><div><dt>늘 들고 다녀요</dt><dd>${esc(c.prop)}</dd></div></dl></article>`; }).join('')}
      ${pals.length ? `<p class="c15-h">${esc(charOf(b.id).name)}랑 잘 맞는 친구</p><div class="c15-pals">${pals.map(id => `<span>${charSvg(id, 1)}<b>${esc(charOf(id).name)}</b></span>`).join('')}</div>` : ''}
      <p class="fine-print">캐릭터 이야기는 유형 설명을 바탕으로 만든 재미 설정이에요.</p></section>`;
  }
  /* v15: 우리끼리 지문 캐릭터 모으기 (문구·보상은 config.js C.gather)
     친구가 검사를 끝내고 '보내 주기'를 눌러야 1명으로 센다. 링크를 보낸 것만으로는 세지 않는다.
     서버 없이 이 휴대폰에서만 세므로 보상은 앱 안의 그림(디지털 굿즈)만 쓴다. 쿠폰·현금성 보상은 서버 확인을 붙인 뒤에 */
  const GA = () => (C.gather && C.gather.on ? C.gather : null);
  const meRec = () => { const ok = r => r && r.done && !isChild(r) && type(r.fingers.L1) && type(r.fingers.R1); const r = rec(); return ok(r) ? r : [...DB.records].sort((a, b) => b.updatedAt - a.updatedAt).find(ok) || null; };
  function addPal(inv) {
    if (!inv || !type(inv.a) || !type(inv.b) || !inv.f || inv.k) return '';
    if (DB.records.some(x => x.id.startsWith(inv.f))) return 'self';
    const same = DB.pals.find(p => p.inv.f === inv.f) || DB.pals.find(p => p.inv.n === inv.n && p.inv.a === inv.a && p.inv.b === inv.b);
    if (same) { same.inv = { ...inv }; return 'dup'; }
    if (DB.pals.length >= 60) return 'full';
    DB.pals.push({ inv: { ...inv }, at: Date.now() }); track('pal_add', { count: DB.pals.length }); return 'new';
  }
  const syncPals = () => DB.records.forEach(r => { if (r.done && r.guest && r.inv) addPal(r.inv); });   // 나를 초대한 친구도 내 도감에
  const metChars = me => new Set([...(me ? [me.fingers.L1, me.fingers.R1] : []), ...DB.pals.flatMap(p => [p.inv.a, p.inv.b])]);
  const GOODS = () => (GA() ? GA().goods : []);
  const nickField = () => `<label class="ga-nick"><span>친구에게 보일 이름</span><input type="text" id="ga-nick" maxlength="10" autocomplete="off" placeholder="안 써도 돼요" value="${esc(DB.nick || (meRec() || {}).name || '')}"></label>`;
  const hostOf = r => (r && r.guest && r.inv && r.inv.f && !r.inv.k ? r.inv : null);
  const replyBox = r => { const h = hostOf(r); return h ? `<div class="ga-reply"><span aria-hidden="true">${charSvg(h.b || h.a, 1)}</span><div><b>${esc(h.n ? h.n + '님' : '친구')}이 기다려요</b><p>내 캐릭터를 보내 주면 친구 도감에 들어가요.</p></div><button type="button" class="btn primary" data-action="gather-reply" data-id="${esc(r.id)}">${icon('share')}내 캐릭터 보내 주기</button></div>` : ''; };
  function gatherBox(r) {
    if (!GA() || isChild(r)) return '';
    syncPals(); const n = DB.pals.length, next = GOODS().find(g => n < g.need), row = DB.pals.slice(-3), gap = Math.max(0, 3 - row.length);
    return `<section class="card ga-box"><h2>친구 캐릭터도 모아 봐요</h2>${replyBox(r)}
      <div class="ga-row" aria-hidden="true">${row.map(p => `<span>${charSvg(p.inv.b, 0)}<b>${esc(p.inv.n || charName(p.inv.b))}</b></span>`).join('')}${'<span class="no"><i>?</i><b>친구</b></span>'.repeat(gap)}</div>
      <p class="ga-next">${next ? `<b>${next.need - n}명</b> 더 모으면 <b>${esc(next.name)}</b>${withJosa(next.name, '을', '를').slice(next.name.length)} 받아요` : `친구 <b>${n}명</b>을 모았어요. 굿즈를 다 받을 수 있어요`}</p>
      <button type="button" class="btn ${hostOf(r) ? 'secondary' : 'primary'}" data-action="gather-invite">${icon('share')}친구에게 보내기</button>
      <button type="button" class="text-link" data-action="gather">내 도감 보기</button></section>`;
  }
  function gather() {
    syncPals(); const r = meRec(), n = DB.pals.length, met = metChars(r), ids = Object.keys(C.characters || {}).filter(id => ACTIVE.has(id)), got = ids.filter(id => met.has(id)).length;
    const mine = r ? [r.fingers.L1, r.fingers.R1] : [];
    return `${topbar({ title: '캐릭터 모으기' })}<div class="page ga-page">
      <h1>우리끼리<br>지문 캐릭터 모으기</h1><p class="ga-lead">친구가 검사를 끝내고 캐릭터를 보내 주면 여기에 모여요.</p>
      ${r ? replyBox(r) : ''}
      <section class="ga-dex"><p class="ga-count"><b>${got}</b> / ${ids.length}<small>만난 캐릭터</small></p>
        <ul>${ids.map(id => `<li class="t-${id} ${met.has(id) ? 'on' : ''}">${charSvg(id, 0)}<b>${met.has(id) ? esc(charName(id)) : '?'}</b>${mine.includes(id) ? '<em>나</em>' : ''}</li>`).join('')}</ul></section>
      ${r ? `${nickField()}<button type="button" class="btn primary ga-go" data-action="gather-invite">${icon('share')}친구에게 보내기</button>` : `<button type="button" class="btn primary ga-go" data-action="start-intro">내 엄지부터 보기</button>`}
      <ol class="ga-how"><li>친구에게 링크를 보내요</li><li>친구가 엄지 2개를 보고 결과를 받아요</li><li>친구가 <b>내 캐릭터 보내 주기</b>를 눌러요</li></ol>
      <h2>모으면 받는 굿즈</h2><ul class="ga-goods">${GOODS().map(g => { const on = r && n >= g.need; return `<li class="${on ? 'on' : ''}"><span class="gg-art gg-${g.id}" aria-hidden="true">${(g.id === 'group' ? ['stable', 'relational', 'passionate'] : g.id === 'stick' ? [mine[1] || 'emotional', mine[0] || 'observant'] : [mine[1] || 'emotional']).map((id, i) => charSvg(id, g.id === 'stick' ? i + 1 : 0)).join('')}</span><div><b>${esc(g.name)}</b><small>${esc(g.desc)}</small>${on ? `<button type="button" class="btn primary" data-action="goods" data-value="${g.id}">${icon('download')}받기</button>` : `<p>${icon('lock')}친구 ${Math.min(n, g.need)} / ${g.need}명</p>`}</div></li>`; }).join('')}</ul>
      ${n ? `<h2>모은 친구 ${n}명</h2><ul class="ga-pals">${[...DB.pals].reverse().map(p => { const a = type(p.inv.a), b = type(p.inv.b), good = r && compatOf(type(r.fingers.R1), b).key === 'best'; return `<li><span aria-hidden="true">${charSvg(b.id, 0)}</span><div><b>${esc(p.inv.n || '친구')}</b><small>${esc(nickOf(a, b))} · ${esc(charName(a.id))}${a.id === b.id ? '' : ' + ' + esc(charName(b.id))}</small>${good ? '<em>나랑 잘 맞는 조합</em>' : ''}</div>${r ? `<button type="button" class="btn secondary" data-action="pal-open" data-value="${esc(p.inv.f)}">비교</button>` : ''}</li>`; }).join('')}</ul><button type="button" class="text-link" data-action="pal-clear">모은 친구 모두 지우기</button>` : ''}
      <details class="card ga-rule"><summary>어떻게 세나요?</summary><ul>${GA().rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details></div>`;
  }
  /* 디지털 굿즈: 배경화면 · 단체사진 · 스티커 */
  async function drawGoods(r, kind) {
    await fontsReady();
    const src = (id, m) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(charSvg(id, m).replace('<svg ', '<svg width="880" height="960" ').replace(/<ellipse class="c-shadow"[^>]*>/, kind === 'stick' ? '' : '$&'));
    const A = r.fingers.L1, B = r.fingers.R1, one = A === B, NV = '#27315b';
    const hill = (g, W, H, cy, rx, ry) => { g.beginPath(); g.ellipse(W / 2, cy, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = '#FFD45E'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#EDB93A'; for (let i = 1; i < 14 && ry - i * 44 > 20; i++) { g.beginPath(); g.ellipse(W / 2, cy, rx - i * 50, ry - i * 44, 0, 0, Math.PI * 2); g.stroke(); } };
    if (kind === 'wall') {
      const W = 1080, H = 2340, K = canvasKit(W, H), g = K.g, L = one ? [src(A, 0)] : [src(A, 1), src(B, 0)], im = await loadImages(L);
      g.fillStyle = '#FFFBF2'; g.fillRect(0, 0, W, H); hill(g, W, H, 2420, 900, 860);
      const put = (s, x, y, w) => im[s] && g.drawImage(im[s], x, y, w, w * 480 / 440);
      if (one) put(L[0], 190, 1010, 700); else { put(L[0], 10, 1130, 560); put(L[1], 510, 1130, 560); }
      const nk = nickOf(type(A), type(B)); K.text(nk, W / 2, 1960, K.fit(nk, 84, 900, 900), NV, 900, 'center'); K.text('FINGER INSIGHT LAB', W / 2, 2030, 28, NV, 750, 'center'); return K.toBlob();
    }
    if (kind === 'group') {
      const P2 = [{ id: B, n: r.name || DB.nick || '나' }, ...DB.pals.slice(-11).map(p => ({ id: p.inv.b, n: p.inv.n || charName(p.inv.b) }))], N = P2.length, col = N <= 4 ? 2 : N <= 9 ? 3 : 4, rows = Math.ceil(N / col);
      const W = 1080, H = 1350, K = canvasKit(W, H), g = K.g, src2 = P2.map(p => src(p.id, 0)), im = await loadImages(src2);
      g.fillStyle = '#FFFBF2'; g.fillRect(0, 0, W, H); hill(g, W, H, 1500, 900, 980);
      K.text('우리끼리 지문 캐릭터', W / 2, 130, 76, NV, 900, 'center'); K.text(`${N}명이 모였어요`, W / 2, 192, 36, '#4b5377', 700, 'center');
      const ch = (H - 300) / rows, w = Math.min((W - 80) / col, (ch - 56) * 440 / 480), h = w * 480 / 440;
      P2.forEach((p, i) => { const row = Math.floor(i / col), inRow = Math.min(col, N - row * col), x = W / 2 + ((i % col) - (inRow - 1) / 2) * ((W - 80) / col), y = 225 + row * ch, s = src2[i]; if (im[s]) g.drawImage(im[s], x - w / 2, y, w, h); const sz = K.fit(p.n, 32, 850, 200), tw = g.measureText(p.n).width + 44; K.round(x - tw / 2, y + h - 10, tw, 52, 26); g.fillStyle = '#fff'; g.fill(); K.text(p.n, x, y + h + 27, sz, NV, 850, 'center'); });
      K.text('FINGER INSIGHT LAB', W / 2, H - 28, 22, NV, 750, 'center'); return K.toBlob();
    }
    const W = 1080, H = one ? 480 : 860, K = canvasKit(W, H), g = K.g, L = (one ? [A] : [A, B]).flatMap(id => [0, 1, 2].map(m => src(id, m))), im = await loadImages(L);
    L.forEach((s, i) => { const o = im[s]; if (!o) return; const w = 330, h = 360, x = 15 + (i % 3) * 360, y = 30 + Math.floor(i / 3) * 410, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(o, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); for (let k = 0; k < 24; k++) g.drawImage(c, x + Math.cos(k * Math.PI / 12) * 9, y + Math.sin(k * Math.PI / 12) * 9); g.drawImage(o, x, y, w, h); });
    return K.toBlob();
  }
  function loveCard(r, a, b) { return relCard(r, a, b); }
  /* 사람을 대하는 방식 — 지문으로 연애를 처방하기 어려워서, 가까워질 때·부딪힐 때·필요한 사람으로 바꿈 */
  function relCard(r, a, b) {
    if (isChild(r) || !a || !b || !a.rel || !b.rel) return '';
    const open = has(r, 'report'), fm = forMeOf(b), k = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    const row = (q, sub, txt, lock) => `<div class="rx"><p class="rx-q">${q}<em>${sub}</em></p>${lock ? veilP(txt) : `<p class="rx-diag">${esc(txt)}</p>`}</div>`;
    return `<section class="card love-card"><h2>${icon('people')}${nimJ(r, '이', '가')} 사람을 대하는 방식</h2>
      ${row('가까워질 때', '보여지는 나', `${a.rel.close}.`, false)}
      ${row('부딪힐 때', '타고난 나', `${b.rel.conflict}.`, !open)}
      ${fm ? row('나한테 필요한 사람', '타고난 나', `${fm.loveWho}.`, !open) : ''}
      <div class="rx-method ${open ? '' : 'locked'}"><small>${icon(open ? 'check' : 'lock')}관계가 편해지는 한 가지</small>${open ? `<p>${esc(b.rel.tip)}</p>` : veilP(b.rel.tip)}</div>
      ${open ? '' : payReady(r) ? `<button type="button" class="btn secondary rd-btn" data-action="pay" data-value="${k}">${icon('lock')}${bundleFirst(r) ? `전부 보기 · ${won(priceOf(k))}부터` : `${won(priceOf(k))}으로 전부 보기`}</button>` : kakaoBtn('btn kakao rd-btn')}
    </section>`;
  }
  /* 돈 버는 스타일 — '돈을 잘 쓴다' 같은 말 대신 어떤 방식으로 버는 게 맞는지 (엄지 2개, 지수와 같은 비중) */
  function earnRank(r, a, b) {
    const E = C.earn; if (!E || !a || !b || isChild(r)) return null;
    const sa = E.scores[a.id], sb = E.scores[b.id]; if (!sa || !sb) return null;
    /* 지수와 같은 비율: 왼손 엄지 60 · 오른손 엄지 40 (+ 검지 30·30) */
    const PW = (C.radar && C.radar.posWeight) || { L1: 60, R1: 40, L2: 30, R2: 30 }, c2 = type(r.fingers.L2), d2 = type(r.fingers.R2);
    const parts = [[sa, 'L1'], [sb, 'R1']].concat(has(r, 'report') && c2 && d2 && E.scores[c2.id] && E.scores[d2.id] ? [[E.scores[c2.id], 'L2'], [E.scores[d2.id], 'R2']] : []);
    const fresh = E.styles.map((st, i) => ({ ...st, v: Math.round(parts.reduce((t, [v, k]) => t + v[i] * PW[k], 0) / parts.reduce((t, [, k]) => t + PW[k], 0)) })).sort((x, y) => y.v - x.v);
    if (!snapOn(r)) return fresh;
    const S0 = radarSet(r);   // 기록의 저장 칸(sig)을 먼저 맞춘다
    const sp = r.snap;
    if (sp && S0 && sp.sig === S0.sig && Array.isArray(sp.earn) && sp.earn.length) {
      const byId = Object.fromEntries(E.styles.map(st => [st.id, st]));
      const kept = sp.earn.filter(([id]) => byId[id]).map(([id, v]) => ({ ...byId[id], v }));
      if (kept.length === fresh.length) return kept;
    }
    if (sp) sp.earn = fresh.map(x => [x.id, x.v]);
    return fresh;
  }
  function earnCard(r, a, b, career) {
    const L = earnRank(r, a, b); if (!L) return '';
    const open = has(r, 'report'), top = L[0], k = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    return `<section class="card earn-card">
      <p class="rd-eyebrow">${nim(r)} 돈 버는 스타일</p>
      <h2>1위 ${esc(top.name)} <span class="earn-v">${top.v}</span></h2>
      <p class="earn-desc">${esc(top.desc)}</p>
      ${open ? '' : `<p class="earn-tease">${icon('lock')}그런데 ${esc(withJosa(top.name, '이', '가'))} 꼭 피해야 할 함정이 하나 있어요</p>`}
      <ol class="earn-list">${L.slice(1).map((x, i) => `<li><b>${i + 2}</b><strong>${open ? esc(x.name) : '●●●형'}</strong><span class="rd-bar"><i style="width:${open ? x.v : 0}%"></i></span><em>${open ? x.v : icon('lock')}</em></li>`).join('')}</ol>
      ${open ? `<div class="rx-method"><small>${icon('check')}${esc(withJosa(top.name, '이', '가'))} 꼭 피해야 할 함정</small><p>${esc(top.trap)}</p></div>` : ''}
      ${open && career && Array.isArray(career.sectors) ? `<div class="earn-jobs"><small>관심 가져 볼 분야 TOP 3</small><ol>${career.sectors.slice(0, 3).map((x, i) => `<li><b>${i + 1}</b><span><strong>${esc(x.name)}</strong><small>예: ${esc((x.jobs || []).slice(0, 2).join(' · '))}</small></span></li>`).join('')}</ol><p class="ej-note">지문 유형으로 직업을 정하는 게 아니라, 강점이 잘 쓰일 수 있는 분야를 예로 든 거예요.</p></div>` : ''}
      ${open ? '' : !payReady(r) ? kakaoBtn('btn kakao rd-btn') : `<button type="button" class="btn secondary rd-btn" data-action="pay" data-value="${k}">${icon('lock')}${payLabel(r, '피해야 할 함정 확인하기', k)}</button><p class="earn-sub">2~5위 순위 · 맞는 일 TOP 3도 같이 열려요</p>`}
      <p class="fine-print">${esc(C.earn.note)}</p>
    </section>`;
  }
  /* 남들이 보는 나(왼손) vs 진짜 나(오른손) + 엄지가 말해 주는 습관 3가지. 묻지 않고 단정해서 보여 준다 */
  const mirrorOf = (r, t) => { const M = C.mirror && C.mirror[isChild(r) ? 'child' : 'adult']; return M && t ? M[t.id] : null; };
  function habitList(r, a, b) {
    const H = C.habits && C.habits[isChild(r) ? 'child' : 'adult']; if (!H || !a || !b) return [];
    const A = H[a.id] || [], B = H[b.id] || [];
    return a.id === b.id ? B.slice(0, 3) : B.slice(0, 2).concat(A.slice(0, 1));
  }
  function mirrorCard(r, a, b) {
    const sa = mirrorOf(r, a), sb = mirrorOf(r, b); if (!sa || !sb) return '';
    const who = isChild(r) ? '우리 아이' : nim(r), hb = habitList(r, a, b), open = has(r, 'report'), k = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    return `<section class="card mirror-card">
      <p class="rd-eyebrow">엄지 두 개가 말해 주는 ${esc(who)}</p>
      <div class="mr-row seen"><small>남들이 보는 ${esc(who)} · 왼손 엄지</small><p>${esc(sa.seen)}</p></div>
      <p class="mr-arrow"><span aria-hidden="true">↓</span> 그런데 사실은</p>
      <div class="mr-row real"><small>진짜 ${esc(who)} · 오른손 엄지</small><p><mark>${esc(sb.real)}</mark></p></div>
      ${strOf(r, b) ? `<p class="mr-charm"><span aria-hidden="true">💎</span><span><small>그래서 이런 매력이 있어요</small>${esc(strOf(r, b))}</span></p>` : ''}
      ${hb.length ? `<div class="mr-habits"><small>그래서 이런 습관이 있어요</small><ul>${hb.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div>` : ''}
      ${open ? (() => { const W = whyGap(r, a, b); return `<div class="mr-why"><small>${icon('check')}겉과 속이 다른 이유</small><p>${esc(W.base)}</p>${W.deep ? `<p class="mr-deep">🔍 ${esc(W.deep)}</p>` : ''}</div>`; })() + `<button type="button" class="text-link mr-link" data-action="tab" data-value="radar">검지로 본 '숨은 나'는 ${isChild(r) ? '타고난 힘' : '타고난 지수'} 탭에서 볼 수 있어요 ${icon('chevron')}</button>`
        : inStory && payReady(r) ? `<p class="mr-next">겉과 속이 왜 이렇게 다른지는 뒤에서 이어서 보여 드릴게요 ${icon('chevron')}</p>`
        : payReady(r) ? `<div class="mr-hook"><p>겉과 속이 왜 이렇게 다른지,<br><b>검지 2개까지 보면 보여요</b></p><button type="button" class="btn primary" data-action="pay" data-value="${k}">${payLabel(r, '겉과 속이 다른 이유 보기', k)}</button></div>`
        : inStory ? `<p class="mr-next">다음 장부터 타고난 지수, 숨은 반전, 생년월일로 본 나의 별을 이어서 보여 드릴게요 ${icon('chevron')}</p>`
        : `<div class="mr-hook"><p>궁금하죠? 이건 시작이에요.<br><b>지수 점수 전부 + 내 사용설명서를 무료로</b> 더 보여 드릴게요</p>${kakaoBtn()}</div>`}
    </section>`;
  }
  /* 지문이 맞힌 나 — 속(오른손) 3문장 + 겉(왼손) 2문장. 맞아요/아니에요로 답하고 적중 수를 보여 준다 */
  function hitList(r, a, b) {
    const H = C.hits && C.hits[isChild(r) ? 'child' : 'adult']; if (!H || !a || !b) return [];
    const A = H[a.id] || [], B = H[b.id] || [];
    return a.id === b.id ? B.slice(0, 5) : B.slice(0, 3).concat(A.slice(0, 2));
  }
  function hitCard(r, a, b, mode) {
    const L = hitList(r, a, b); if (L.length < 3) return '';
    const H = r.hits || {}, n = L.length, done = L.filter((_, i) => H[i]).length, yes = L.filter((_, i) => H[i] === 'y').length, nxt = L.findIndex((_, i) => !H[i]);
    const me = isChild(r) ? '우리 아이' : '나';
    if (nxt >= 0) return `<section class="card hit-card">
      <p class="rd-eyebrow">나와 얼마나 닮았을까? · ${nxt + 1}/${n}</p>
      <p class="hit-q">${esc(L[nxt])}</p>
      <div class="hit-btns"><button type="button" class="btn primary" data-action="hit" data-value="${nxt}:y">맞아요</button><button type="button" class="btn secondary" data-action="hit" data-value="${nxt}:n">아니에요</button></div>
      <p class="hit-prog">${done ? `지금까지 ${done}개 중 ${yes}개 맞혔어요` : `엄지 모양만 보고 ${esc(withJosa(isChild(r) ? '우리 아이' : nim(r), '을', '를'))} 맞혀 볼게요`}</p>
    </section>`;
    const msg = yes >= 4 ? '엄지 두 개로 여기까지 보여요' : yes >= 3 ? '꽤 맞았죠? 검지까지 보면 더 정확해져요' : '덜 맞았다면 모양을 다시 확인해 보거나, 검지까지 보면 더 정확해져요';
    return `<section class="card hit-card done">
      <p class="rd-eyebrow">나와 얼마나 닮았을까?</p>
      <p class="hit-score">공감한 문장 <b>${n}개 중 ${yes}개</b>${yes >= 4 ? ' 😮' : ''}</p>
      <p class="hit-msg">${esc(msg)}</p>
      ${mode === 'sum' ? `<ul class="hit-list">${L.map((q, i) => `<li class="${H[i] === 'y' ? 'y' : 'n'}"><span aria-hidden="true">${H[i] === 'y' ? '⭕' : '✕'}</span>${esc(q)}</li>`).join('')}</ul>` : ''}
    </section>`;
  }
  /* 나를 위한 처방 — 첫 줄은 다 보여 주고, 나머지는 앞 단어만 보인 뒤 카톡 채널 추가로 연다 */
  function hiddenCard(r, a, b) {
    const open = true, refB = refOf(b), fm = forMeOf(b), st = sajuOf(r), lk = st && luckOf(st.el);   // v13.4: 사용설명서 맛보기 4줄은 무료로 모두 보여 준다(카톡 채널로 여는 방식 정리)
    const mt = (b.match || []).map(type).filter(Boolean).map(x => `'○○한 ${x.nick.noun}'`).join(' · ');
    const rows = (isChild(r)
      ? [['✨', '빛나는 순간', strOf(r, b)], ['😣', '힘들어하는 순간', cauOf(r, b)], ['💡', '이렇게 도와주세요', b.tips && b.tips.rest]]
      : [['💘', '나랑 잘 맞는 사람', fm ? `${mt ? mt + ' 같은 별명, ' : ''}${fm.loveWho}` : ''], ['💰', '나한테 맞는 돈 버는 방식', (() => { const e = earnRank(r, a, b); return e ? `${e[0].name} · ${e[0].desc}` : ''; })()], ['💼', '일이 잘 풀리는 곳', fm && fm.work],
         ['🚪', '나를 지치게 하는 사람', b.punch && b.punch.cut]]).filter(x => x[2]);
    if (!rows.length) return '';
    const cut = txt => { const w = String(txt).split(' '); return w.slice(0, Math.min(2, Math.max(1, w.length - 1))).join(' '); };
    const line = (txt, k) => (open || k === 0 ? esc(txt) : `${esc(cut(txt))} ${veil(String(txt).slice(cut(txt).length))}`);
    return `<section class="hidden-card ${open ? 'open' : ''}">
      <p class="hc-eyebrow">${icon('check')}지문은 평생 안 바뀌어요 · 한 번 알면 평생 써요</p>
      <h2>${isChild(r) ? '우리 아이 사용설명서' : r.name ? `${nim(r)}의 사용설명서` : '내 사용설명서'}</h2>
      <ul class="punch-list">${rows.map(([e, k, txt], i) => `<li><span class="pe" aria-hidden="true">${e}</span><div><small>${k}</small><p>${line(txt, i)}</p></div></li>`).join('')}</ul>
      ${open ? '' : `<button type="button" class="btn kakao" data-action="channel-unlock"><span class="kk" aria-hidden="true">TALK</span>${esc((C.kakao && C.kakao.unlockLabel) || '카톡 채널 추가하고 보기')}</button>
      <p class="unlock-note">나머지 ${rows.length - 1}개 + 타고난 지수 점수 전부 <b>무료</b></p>`}
      ${lk && !isChild(r) ? '' : ''}
    </section>`;
  }
  /* v12.33: 네 손가락 조합 풀이 — 계산은 js/finger-rules.js, 문구는 C.fingerRules */
  const fourOf = r => {
    const F = window.FIL_FOUR; if (!F || !C.fingerRules || !r || !r.fingers) return null;
    const f = {}; for (const k of F.KEYS) { const t = type(r.fingers[k]); if (!t) return null; f[k] = t.id; }
    const who = isChild(r) ? '우리 아이' : (r.name ? `${r.name}님` : ''), sig = `${F.KEYS.map(k => f[k]).join('.')}|${r.subject || ''}|${who}`;
    if (snapOn(r) && r.fsnap && r.fsnap.sig === sig && r.fsnap.x) return r.fsnap.x;
    const x = F.read(f, Object.fromEntries(C.types.map(t => [t.id, t])), C.fingerRules, { child: isChild(r), who });
    if (x && x.story && snapOn(r)) r.fsnap = cleanFsnap({ sig, x });
    return x;
  };
  function fourCard(r) {
    const paid = has(r, 'report'), x = paid ? fourOf(r) : null, child = isChild(r);
    if (!x) {
      if (paid || !C.fingerRules || !type(r.fingers && r.fingers.L1) || !type(r.fingers && r.fingers.R1)) return '';
      return `<section class="card four-card locked">
        <h2>네 손가락으로 본 ${child ? '우리 아이' : esc(nim(r))}</h2>
        <p class="fo-teaser">엄지만으로는 안 보이던 모습이 있어요.<br>${child ? '밖에서의 모습과 집에서의 모습, 왜 다를까요?' : '사람들 앞에서의 나와 혼자 있을 때의 나, 왜 다를까요?'}</p>
        <div class="fo-lines">${veilP('x'.repeat(40))}${veilP('x'.repeat(40))}${veilP('x'.repeat(20))}</div>
        <p class="unlock-note">${icon('lock')}검지 2개만 더 고르면 바로 열려요</p></section>`;
    }
    return `<section class="card four-card"><p class="fo-eyebrow">엄지와 검지로 본 ${child ? '우리 아이' : esc(nim(r))}</p>
      <h2>네 손가락으로 본 ${child ? '우리 아이' : esc(nim(r))}</h2>
      <div class="fo-nicks"><div><small>겉 별명 · 엄지</small><b>${esc(x.outerNick)}</b></div><div><small>속마음 별명 · 검지</small><b>${esc(x.innerNick)}</b></div></div>
      <ul class="fo-fingers">${x.fingers.map(g => `<li class="${g.id === x.main ? 'main' : ''}"><small>${esc(g.finger)}</small><b>${esc(g.name)}</b><em>${esc(g.chip)}</em></li>`).join('')}</ul>
      ${x.story ? `<div class="fo-story">${x.story.paras.map(p => `<p class="fo-para"><b>${esc(p.title)}</b>${esc(p.text)}</p>`).join('')}</div>`
        : `<p class="fo-head">${esc(x.headline)}</p><ul class="fo-lines">${x.lines.map(l => `<li><small>${esc(l.label)}${l.tag ? ` <span class="fo-tag">${esc(l.tag)}</span>` : ''}</small><p>${esc(l.text)}</p></li>`).join('')}</ul>`}
      ${x.tip ? `<p class="fo-tip">💡 ${esc(x.tip)}</p>` : ''}
      <p class="source">${esc(C.fingerRules.note || '')} · ${esc(x.v)}</p></section>`;
  }
  /* 지문 × 사주로 본 2027년 — 미래가 궁금한 사람에게: 언제 돈·인연이 들어오고 언제 조심할지 */
  const YEAR_ADV = {
    express: ['먼저 연락하고 약속을 잡으세요. 내 매력이 가장 잘 보이는 때예요.', '새로운 활동을 시켜 보기 좋은 때예요. 재능이 눈에 띄어요.'],
    money: ['새로 벌 궁리보다 들어온 돈을 묶어 두는 달이에요.', '칭찬과 작은 보상을 걸어 주면 결과가 잘 나와요.'],
    support: ['이때 만나는 윗사람·선배의 제안은 흘려듣지 마세요. 도와줄 사람이 나타나요.', '학원·책 같은 새로운 배움을 넣기 좋아요.'],
    pressure: ['큰 계약·보증·충동적인 결정은 미루고, 말 한마디를 조심하세요.', '무리한 일정은 줄이고 잠을 충분히 재워 주세요.']
  };
  function yearCats(r) {
    const c = isChild(r);
    return [['express', '💘', c ? '재능이 드러나는 달' : '인연 · 매력이 오르는 달'], ['money', '💰', c ? '성과가 나는 달' : '돈이 들어오는 달'],
      ['support', '🤝', c ? '배움이 잘 들어오는 달' : '귀인이 나타나는 달'], ['pressure', '⚠️', c ? '컨디션 챙길 달' : '조심해야 할 달']];
  }
  /* v12.55: 생년월일은 년 · 월 · 일을 골라요 (8자리 직접 입력 대신). 고르면 아래에 '1995년 3월 15일 · 양력'처럼 확인 문구가 나와요 */
  function birthField(label, req, help) {
    const Y = new Date().getFullYear(), yrs = Array.from({ length: Y - 1919 }, (_, i) => Y - i);
    return `<div class="field birth-sel"><span>${esc(label)} ${req ? '<b class="req">(필수)</b> <small class="opt-tag">사주·구성기학용</small>' : ''}</span>
      <div class="bsel"><select name="by" aria-label="태어난 해"><option value="">년</option>${yrs.map(y => `<option value="${y}">${y}년</option>`).join('')}</select><select name="bm" aria-label="태어난 달"><option value="">월</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}월</option>`).join('')}</select><select name="bd" aria-label="태어난 날"><option value="">일</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}일</option>`).join('')}</select></div>
      <p class="b-confirm" aria-live="polite" hidden></p>${help ? `<small class="field-help">${esc(help)}</small>` : ''}</div>`;
  }
  function birthConfirm(form) {
    const out = form && form.querySelector('.b-confirm'); if (!out) return;
    const fd = new FormData(form), y = fd.get('by'), m = fd.get('bm'), d = fd.get('bd');
    if (!(y && m && d)) { out.hidden = true; return; }
    const cal = fd.get('cal') === 'l' ? '음력' : fd.get('cal') === 'll' ? '음력 윤달' : '양력', bad = checkBirth(`${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`, fd.get('cal') || 's', '');
    out.hidden = false; out.className = 'b-confirm' + (bad ? ' bad' : '');
    out.textContent = bad ? bad : `✓ ${y}년 ${m}월 ${d}일 · ${cal === '음력 윤달' ? '음력 윤달로' : cal + '으로'} 계산해요. 맞는지 한 번 확인해 주세요.`;
  }
  const birthExtra = (r = {}) => `<details class="birth-more" ${r.cal && r.cal !== 's' || r.btime ? 'open' : ''}><summary>음력 생일이거나 태어난 시간을 알면 <small>선택</small></summary><p class="field-help">모르면 그냥 두세요. 양력으로 계산해요.</p><div class="cal-row" role="radiogroup" aria-label="달력">${[['s', '양력'], ['l', '음력'], ['ll', '음력 윤달']].map(([v, l]) => `<label class="cal-opt${v === 'll' ? ' cal-ll' : ''}"><input type="radio" name="cal" value="${v}" ${(r.cal || 's') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <label class="field"><span>태어난 시간 <small class="opt-tag">선택</small></span><input name="btime" type="time" value="${/^\d{4}$/.test(r.btime || '') ? `${r.btime.slice(0, 2)}:${r.btime.slice(2)}` : ''}"><small class="field-help">모르면 비워 두세요. 넣으면 시주까지 여덟 글자로 보고, 절기가 바뀌는 날이면 별도 정확히 정해요.</small></label>
    <div class="field"><span>성별 <small class="opt-tag">선택</small></span><div class="cal-row" role="radiogroup" aria-label="성별">${[['', '선택 안 함'], ['m', '남성'], ['f', '여성']].map(([v, l]) => `<label class="cal-opt"><input type="radio" name="gender" value="${v}" ${(r.gender || '') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div><small class="field-help">사주 대운(10년 흐름)에만 써요.</small></div></details>`;
  /* 생년월일 확인: 양력은 실제 날짜, 음력은 달력에 있는 날짜인지(윤달은 그해 윤달이 맞는지)까지 */
  function checkBirth(birth, cal, btime) {
    if (!birth) return '';
    if (!/^\d{8}$/.test(birth)) return '태어난 날짜를 다시 확인해 주세요.';
    if (cal === 's' && !validBirth(birth)) return '태어난 날짜를 다시 확인해 주세요.';
    if (cal !== 's') {
      const L = LJ(), y = +birth.slice(0, 4), m = +birth.slice(4, 6), d = +birth.slice(6, 8);
      if (!L) return '음력 계산을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      if (y < 1920 || m < 1 || m > 12 || d < 1 || d > 30) return '음력 생년월일을 확인해 주세요.';
      if (cal === 'll' && L.LunarYear.fromYear(y).getLeapMonth() !== m) return `${y}년에는 윤${m}월이 없어요. '음력'으로 골라 주세요.`;
      if (!solarBirth({ birth, cal })) return '음력 생년월일을 확인해 주세요. (그달은 29일까지일 수 있어요)';
    }
    if (btime && !/^\d{4}$/.test(btime)) return '태어난 시간을 확인해 주세요.';
    return '';
  }
  const readBirth = fd => ({ birth: String(fd.get('birth') || '').replace(/\D/g, '') || (fd.get('by') && fd.get('bm') && fd.get('bd') ? `${fd.get('by')}${String(fd.get('bm')).padStart(2, '0')}${String(fd.get('bd')).padStart(2, '0')}` : ''), cal: ['s', 'l', 'll'].includes(fd.get('cal')) ? fd.get('cal') : 's', btime: String(fd.get('btime') || '').replace(/\D/g, '').slice(0, 4), gender: ['m', 'f'].includes(fd.get('gender')) ? fd.get('gender') : '', place: placeOf(String(fd.get('place') || '')) ? String(fd.get('place')) : '' });
  function sajuCard(r, b) {
    const st = sajuOf(r), S = C.saju; if (!S || !b || isChild(r)) return '';
    if (!st) return `<section class="card fusion-card">
      <p class="fu-eyebrow">＋ 사주 합치기 <span class="fu-opt">선택</span></p>
      <h2 class="fu-title">지문으로 평생을 봤다면,<br>사주로 ${S.year}년을 자세히</h2>
      <p class="fu-why">${icon('check')}생년월일만 넣으면 ${S.year}년 나를 위한 운세와 방향을 볼 수 있어요.</p>
      <form class="birth-form" id="birth-form" novalidate>${birthField('생년월일', false, '')}${birthExtra()}${birthAgree(r)}<p class="form-error" role="alert" hidden></p>
      <button type="button" class="btn primary" data-action="save-birth">사주 키워드 무료로 보기</button></form>
      <p class="fine-print">사주는 절기 기준으로 계산해요. 해석은 전통 명리 관점의 참고용 콘텐츠예요.</p>
    </section>`;
    const YI = yearInfo(), fl = (S.flowByRel && S.flowByRel[relOfEl(st.el, YI.el)]) || S.flow[st.el] || {}, open = has(r, 'saju'), M = monthsOf(st.el), cats = yearCats(r), child = isChild(r), fm = forMeOf(b);
    const catOf = m => (cats.find(([k]) => M[k].includes(m)) || ['peer'])[0];
    const strip = Array.from({ length: 12 }, (_, i) => { const k = catOf(i + 1), show = open || k === 'express'; return `<li class="${show ? `m-${k}` : 'm-lock'}"><b>${i + 1}</b><span aria-hidden="true">${show && k !== 'peer' ? cats.find(x => x[0] === k)[1] : show ? '·' : '?'}</span></li>`; }).join('');
    return `<section class="card fusion-card">
      <p class="fu-eyebrow">＋ 사주 합치기 <span class="fu-opt">선택</span></p>
      <h2 class="fu-title">지문으로 평생을 봤다면,<br>사주로 ${S.year}년을 자세히</h2>
      <p class="fu-why">${icon('check')}지문은 타고난 기질, 사주는 올해 흐름. 두 가지 관점으로 함께 살펴봐요.</p>
      ${pillarsBox(r, open)}
      ${fusionBox(r, b, st, M, open)}
      ${(() => { const lk = luckOf(st.el); return lk && !child ? `<p class="fu-luck">🍀 ${nimJ(r, '을', '를')} 채워주는 행운 색 <b>${esc(lk.color)}</b> · 숫자 <b>${esc(lk.num)}</b></p>` : ''; })()}
      <div class="sj-year"><small>${S.year} ${esc(YI.name)} · ${nim(r)}의 키워드</small><strong>${esc(fl.free || '')}</strong></div>
      ${sajuLuckBlock(r, open)}
      <ul class="m-strip" aria-label="${S.year}년 12개월 흐름">${strip}</ul>
      <ul class="m-cats">${cats.map(([k, e, l], i) => `<li><span aria-hidden="true">${e}</span><div><small>${esc(l)}</small>${open || i === 0 ? `<strong>${monTxt(M[k])}</strong>${open ? `<p>${esc(YEAR_ADV[k][child ? 1 : 0])}</p>` : ''}` : `<strong class="m-q">${M[k].map(() => '●월').join(' · ')} ${icon('lock')}</strong>`}</div></li>`).join('')}</ul>
      ${open || !(C.products && C.products.saju) ? '' : `<button type="button" class="btn primary fu-pay" data-action="pay" data-value="saju">${icon('lock')}${won(priceOf('saju'))}으로 사주까지 합쳐 보기</button>`}
      ${open ? `<div class="rx-method"><small>${icon('check')}${S.year}년 꼭 해야 할 3가지</small><ol class="must3">${[fm && fm.must, (fl.paid || [])[1], b.tips && b.tips.rest].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      ${daeunBlock(r, open)}
      ${flowData(r) ? `<button type="button" class="btn secondary fs-save" data-action="save-flow">${icon('download')}2027 나의 흐름 카드 저장·공유</button>` : ''}
      <p class="fine-print">사주는 절기 기준으로 계산해요(출생 시간은 서울 기준으로 30분 보정). 해석은 전통 명리 관점의 참고용 콘텐츠예요.</p>
    </section>${fortuneMixCard(r)}`;
  }
  /* ---------- 운세 2단계: 세운 · 월운 · 대운 (js/saju-fortune.js) + 구성기학 연운 · 월운 비교 ---------- */
  const SF = () => window.FIL_SAJU || null;
  function birthMoment(r) {
    const sb = solarBirth(r), L = LJ(); if (!sb) return null;
    let { y, m, d } = sb, h = 12, mi = 0;
    if (/^\d{4}$/.test(r.btime || '')) { const t = fixedTime(sb, r.btime, r.place); h = t.h; mi = t.mi; if (t.day && L) { const so = L.Solar.fromYmd(y, m, d).next(t.day); y = so.getYear(); m = so.getMonth(); d = so.getDay(); } }
    return { y, m, d, h, mi };
  }
  function sajuLuckBlock(r, open) {
    const F = SF(), p = pillarsOf(r), S = C.saju; if (!F || !p || !S) return '';
    const dg = p.P.day.g, Y = F.yearLuck(dg, S.year), ML = F.monthLuck(dg, S.year), T = S.tenGod || {}, line = S.monthLine || {};
    const rows = ML.map((x, i) => { const show = open || i < 2; return `<li class="${show ? '' : 'ml-lock'}"><b>${x.m}월</b><span class="ml-gz">${esc(x.gz)}${x.from ? `<small>${esc(x.from)}~</small>` : ''}</span><div>${show ? `<p><em>${esc(x.stem.name)}</em> ${esc(line[x.stem.cat] || '')}</p><small>지지 ${esc(x.branch.name)}</small>` : `${veilP(line[x.stem.cat] || '')}`}</div></li>`; }).join('');
    return `<div class="sj-luck">
      <p class="sl-t">${S.year}년 세운 · ${esc(Y.gz)}</p>
      <p class="sl-y">천간 <b>${esc(Y.stem.name)}</b> · ${esc(T[Y.stem.name] || '')}<br>지지 <b>${esc(Y.branch.name)}</b> · ${esc(T[Y.branch.name] || '')}</p>
      <p class="sl-t">${S.year}년 월운 <small>월건 기준 · 절기가 바뀌는 날부터</small></p>
      <ul class="ml-list">${rows}</ul>
      ${open ? '' : `<p class="ky-more">${icon('lock')}3월~12월 월운은 사주 결제(${won(priceOf('saju'))}) 또는 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요</p>`}
    </div>`;
  }
  function daeunBlock(r, open) {
    const F = SF(), S = C.saju; if (!F || isChild(r)) return '';
    if (r.gender !== 'm' && r.gender !== 'f') return `<div class="sj-luck du-ask"><p class="sl-t">대운 · 10년마다 바뀌는 큰 흐름</p><p class="sl-y">${esc(S.genderAsk || '')}</p><div class="cal-row du-pick">${[['m', '남성'], ['f', '여성']].map(([v, l]) => `<button type="button" class="cal-opt" data-action="save-gender" data-value="${v}"><span>${l}</span></button>`).join('')}</div></div>`;
    const bm = birthMoment(r), D = F.daeun(bm, r.gender); if (!D || !D.list.length) return '';
    const age = x => Math.max(0, x.year - bm.y);   // 만 나이(대운이 시작하는 해 − 태어난 해)
    const cur = F.currentDaeun(D, S.year), L = S.daeunLine || {};
    const rows = D.list.map(x => { const now = cur && x.year === cur.year, show = open || now; return `<li class="${now ? 'now' : ''} ${show ? '' : 'ml-lock'}"><b>만 ${age(x)}세~</b><span class="ml-gz">${esc(x.gz)}<small>${x.year}년~</small></span><div>${show ? `<p><em>${esc(x.stem.name)}</em> ${esc(L[x.stem.cat] || '')}</p>` : `${veilP(L[x.stem.cat] || '')}`}</div></li>`; }).join('');
    return `<div class="sj-luck"><p class="sl-t">대운 · 10년마다 바뀌는 큰 흐름 <small>${D.forward ? '순행' : '역행'} · ${D.start.y}년 ${D.start.m}개월 뒤 시작</small></p>
      ${cur ? `<p class="sl-y">지금은 <b>만 ${age(cur)}세~ ${esc(cur.gz)} 대운</b> · ${esc(L[cur.stem.cat] || '')}</p>` : ''}
      <ul class="ml-list du-list">${rows}</ul>
      ${/^\d{4}$/.test(r.btime || '') ? '' : '<p class="fx-note">태어난 시간을 모르면 정오 기준이라 시작 나이가 몇 달 다를 수 있어요.</p>'}
      ${open ? '' : `<p class="ky-more">${icon('lock')}지금 대운 말고 전체 10년 흐름은 사주 풀이에 들어 있어요</p>`}</div>`;
  }
  /* 사주(세운) × 구성기학(연운): 같은 방향을 가리키는 주제만 */
  function fortuneMixCard(r) {
    const F = SF(), K = window.FIL_KYUSEI, E = window.FIL_INTEGRATE, M = C.fortuneMix, p = pillarsOf(r), hon = kyHon(r), S = C.saju;
    if (!F || !K || !E || !M || !p || !hon || isChild(r)) return '';
    const Y = F.yearLuck(p.P.day.g, S.year), KY2 = K.yearFortune(S.year, hon), P = C.kyusei.palace[KY2.palace];
    const res = E.compareTags({ saju: M.saju[Y.stem.cat] || [], kyusei: M.palace[KY2.palace] || [] }, M.vocab); if (!res) return '';
    const V = M.vocab, open = integOpen(r);
    const both = res.common.map(c => `<li><b>${esc(V[c.tag].label)}</b><p>${esc(V[c.tag].phrase)}</p>${open ? `<small>${icon('check')}${esc(V[c.tag].tip)}</small>` : ''}</li>`).join('');
    const diff = ['saju', 'kyusei'].map(k => { const t = res.only[k] && res.only[k][0]; return t ? `<li><small>${k === 'saju' ? '사주(세운)에서만' : '구성기학(연운)에서만'}</small>${open ? `<p>${esc(V[t].phrase)}</p>` : veilP(V[t].phrase)}</li>` : ''; }).join('');
    return `<section class="card ig-card fm-card">
      <p class="ig-h">🧭 사주와 별이 함께 보는 ${S.year}년</p>
      <ul class="fm-two"><li><small>사주 · 세운</small><b>${esc(Y.gz)} · ${esc(Y.stem.name)}</b></li><li><small>구성기학 · 연운</small><b>${esc(starName(hon))} · ${esc(P ? P.name + ' 자리' : '')}</b><em>${esc(P ? P.theme : '')}</em></li></ul>
      ${both ? `<p class="ig-t">두 체계가 같은 방향을 가리켜요</p><ul class="ig-common fm-both">${both}</ul>` : `<p class="ig-sub">올해는 두 체계가 서로 다른 면을 보여 줘요.</p>`}
      ${diff ? `<p class="ig-t">한쪽에서만 보이는 흐름</p><ul class="ig-only">${diff}</ul>` : ''}
      ${open ? '' : `<p class="ky-more">${icon('lock')}올해 활용 팁과 한쪽에서만 보이는 흐름은 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요</p>${payReady(r) ? `<button type="button" class="btn primary" data-action="pay" data-value="bundle">${icon('lock')}${won(priceOf('bundle'))} 결제하고 전부 열기</button>` : ''}`}
      <p class="ig-note">${esc(M.note)}</p></section>`;
  }
  /* 나의 별 탭: 그해·그달 판에서 내 별의 자리 */
  function starLuckBlock(r) {
    const K = window.FIL_KYUSEI, hon = kyHon(r), S = C.saju, PZ = C.kyusei && C.kyusei.palace; if (!K || !hon || !PZ || !S) return '';
    const Yf = K.yearFortune(S.year, hon), P = PZ[Yf.palace], ML = K.monthFortunes(S.year, hon), open = starOpen(r);
    const rows = ML.map((x, i) => { const Q = PZ[x.palace], show = open || i < 2; return `<li class="${show ? '' : 'ml-lock'}"><b>${x.from}~</b><span class="ml-gz">${esc(x.jie)}<small>판 가운데 ${x.center}</small></span><div>${show ? `<p><em>${esc(Q.name)}</em> ${esc(Q.month)}</p>` : `${veilP(Q.month)}`}</div></li>`; }).join('');
    return `<div class="sj-luck ky-luck">
      <p class="sl-t">🌟 ${S.year}년 나의 별 흐름 <small>그해 판 가운데 별 ${Yf.center} ${esc(starName(Yf.center))}</small></p>
      <p class="sl-y">${esc(starName(hon))}은 올해 <b>${esc(P.name)} 자리 · ${esc(P.theme)}</b><br>${esc(P.year)}</p>
      ${(() => { const km = kyMood(r); if (!km) return ''; const L = km.M.label, chip = list => list.length ? list.map(x => open || x.i < 2 ? `<span class="m-chip">${esc(x.m)}</span>` : '<span class="m-chip lock" aria-hidden="true">●월</span>').join('') : '<em class="fs-none">없어요</em>';
        return `<div class="ky-mood"><p class="km-h">${km.year}년 한눈에 보기</p><ul><li><span>📈 ${esc(L.up)} <b>${km.up.length}번</b></span><div class="m-chips">${chip(km.up)}</div></li><li><span>⚠️ ${esc(L.care)} <b>${km.care.length}번</b></span><div class="m-chips">${chip(km.care)}</div></li></ul>
        ${open ? '' : `<p class="km-q">언제 밀고 언제 쉬어야 할까요? 가려진 달과 그달에 할 일은 사주 상세분석에서 열려요.</p>`}<p class="fs-basis">${esc(km.M.basis)}</p></div>`; })()}
      <p class="sl-t">달마다 내 별의 자리 <small>절기가 바뀌는 날부터</small></p>
      <ul class="ml-list">${rows}</ul>
      ${open ? '' : `<p class="ky-more">${icon('lock')}나머지 달별 자리와 대처 방법은 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요</p>${C.products && C.products.bundle && payReady(r) ? `<button type="button" class="btn primary ky-pay" data-action="pay-only" data-value="bundle">${icon('lock')}${S.year}년 내 별 흐름 전부 열기 · ${won(priceOf('bundle'))}</button>` : ''}`}
    </div>`;
  }
  /* 여덟 글자 + 오행 분포 (무료) · 기운별 생활 조언 (사주 결제) */
  function pillarsBox(r, open) {
    const p = pillarsOf(r), O = C.ohaeng; if (!p || !O) return '';
    const name = { time: '시', day: '일', month: '월', year: '연' }, who = nim(r);
    const cell = (x, isG) => { const i = isG ? x.g : x.z, el = isG ? GAN_EL[i] : ZHI_EL[i]; return `<span class="pz pz-${el}"><b>${isG ? GAN[i] : ZHI[i]}</b><small>${isG ? GAN_KO[i] : ZHI_KO[i]}</small></span>`; };
    const maxN = Math.max(...Object.values(p.els), 1);
    const zero = EL5.filter(e => p.els[e] === 0);
    const lock = t => open ? esc(t) : `${veil(t)}`;
    return `<div class="pillars">
      <p class="pl-t">${who}의 사주 ${p.hasT ? '여덟' : '여섯'} 글자${p.hasT ? '' : ' <small>(태어난 시간 모름)</small>'}</p>
      ${(() => { const SF = window.FIL_SAJU, N = SF ? SF.natal(p.P) : null;
        return `<div class="pz-grid" style="--cols:${p.cols.length}">${p.cols.map(k => `<div class="pz-col"><small>${name[k]}주${k === 'day' ? ' · 나' : ''}</small>${N && N[k] ? `<em class="pz-tg">${esc(N[k].stem.name)}</em>` : ''}${cell(p.P[k], true)}${cell(p.P[k], false)}${N && N[k] && N[k].branch ? `<em class="pz-tg">${esc(N[k].branch.name)}</em>` : ''}</div>`).join('')}</div>${N ? `<details class="bn-calc pz-tg-help"><summary>십성이 뭔가요?</summary><p>일간(나)을 기준으로 다른 글자와의 관계를 열 가지로 나눈 이름이에요.</p><ul class="ky-basis">${[...new Set(p.cols.flatMap(k => [N[k].stem.name, N[k].branch && N[k].branch.name]).filter(x => x && C.saju.tenGod && C.saju.tenGod[x]))].map(x => `<li><b>${esc(x)}</b> · ${esc(C.saju.tenGod[x])}</li>`).join('')}</ul></details>` : ''}`; })()}
      ${p.str ? (() => { const T = p.str, maxP = Math.max(...EL5.map(e => T.pct[e]), 1), SS = (C.saju && C.saju.strength) || {};
        return `<p class="oh-cap">오행 세기 <small>${esc(SS.note || '')}</small></p>
      <ul class="oh-bars">${EL5.map(e => `<li><span class="oh-n pz-${e}">${esc(O[e].name)}</span><span class="oh-bar"><i class="oh-${e}" style="width:${Math.round(T.pct[e] / maxP * 100)}%"></i></span><b>${Math.round(T.pct[e])}%</b><small class="oh-cnt">글자 ${p.els[e]}</small></li>`).join('')}</ul>
      <p class="oh-sum">가장 강한 기운 <b>${p.strong.map(e => O[e].name).join(' · ')}</b> · 가장 약한 기운 <b>${p.weak.map(e => O[e].name).join(' · ')}</b>${zero.length ? ` · 글자로는 없는 기운 <b>${zero.map(e => O[e].name).join(' · ')}</b>` : ''} · 양 ${p.yang} : 음 ${p.yin}</p>
      <div class="sj-str"><p class="ss-h">일간 ${GAN[p.P.day.g]}${esc(O[p.dayEl].name)}의 힘 · <b>${esc((SS.label || {})[T.level] || '')}</b> <small>나를 돕는 기운 ${Math.round(T.ratio)}%</small></p>
        <p>${lock((SS.text || {})[T.level] || '')}</p>
        <ul class="ss-chk">${['deukryeong', 'deukji', 'deukse'].map(k => `<li class="${T[k] ? 'on' : ''}"><b>${T[k] ? '✓' : '·'} ${esc((SS.check || {})[k] ? SS.check[k][0] : k)}</b> ${esc((SS.check || {})[k] ? SS.check[k][1] : '')}</li>`).join('')}</ul></div>`; })()
      : `<ul class="oh-bars">${EL5.map(e => `<li><span class="oh-n pz-${e}">${esc(O[e].name)}</span><span class="oh-bar"><i class="oh-${e}" style="width:${Math.round(p.els[e] / maxN * 100)}%"></i></span><b>${p.els[e]}</b></li>`).join('')}</ul>
      <p class="oh-sum">가장 많은 기운 <b>${p.strong.map(e => O[e].name).join(' · ')}</b>${zero.length ? ` · 없는 기운 <b>${zero.map(e => O[e].name).join(' · ')}</b>` : ` · 가장 적은 기운 <b>${p.weak.map(e => O[e].name).join(' · ')}</b>`} · 양 ${p.yang} : 음 ${p.yin}</p>`}
      ${p.tf ? `<p class="fx-note">태어난 시간 보정 · 서울 기준 ${p.tf.fix + p.tf.dst}분${p.tf.dst ? ' (서머타임 포함)' : ''} · 밤 11시부터는 다음 날로 봐요(전통 자시 기준)</p>` : ''}
      <ul class="oh-adv">
        <li><small>많은 기운 · ${esc(O[p.strong[0]].kw)}</small><p>${esc(O[p.strong[0]].many)}</p></li>
        <li><small>${zero.length ? '없는' : '적은'} 기운 · ${esc(O[(zero[0] || p.weak[0])].kw)}</small><p>${lock(O[(zero[0] || p.weak[0])].few)}</p></li>
        <li><small>${esc(O[(zero[0] || p.weak[0])].name)} 채우는 생활 팁</small><p>${lock(O[(zero[0] || p.weak[0])].fill)}</p></li>
      </ul>
      <p class="fx-note">오행이 많고 적은 건 좋고 나쁨이 아니라 성향의 차이예요.</p>
    </div>`;
  }
  /* 지문(평소 기본값) × 사주(기운·시기)를 같은 기준으로 맞대어 같은 점 / 다른 점 / 2027년 활용을 보여 준다 */
  function fusionBox(r, b, st, M, open) {
    const F = C.fusion, ft = F && F.type[b.id], fe = F && F.el[st.el], S = C.saju; if (!ft || !fe) return '';
    const cats = yearCats(r), lab = k => (cats.find(x => x[0] === k) || [])[2] || '', who = nim(r);
    const combo = ft.dir + '-' + fe.dir;
    const T = {
      'in-out': [`${who}은 생각보다 과감한 사람이에요`, `평소엔 ${ft.word} 편이지만, 기회가 오면 생각보다 과감하게 움직이고 싶은 마음이 생겨요. 그래서 가끔 '나답지 않은' 선택을 하고 싶어지죠.`, '충분히 고민하되, 준비가 끝난 작은 일부터 실행해 보세요.'],
      'out-in': [`${who}은 보기보다 속이 깊은 사람이에요`, `겉으론 ${ft.word} 모습이 먼저 보이지만, 속에는 ${fe.word} 차분한 힘이 있어요. 혼자 정리하는 시간이 있어야 다시 힘이 나요.`, '바쁜 달일수록 일주일에 한 번은 혼자 정리하는 시간을 꼭 잡으세요.'],
      'out-out': [`${who}은 시작하는 힘이 두 배인 사람이에요`, `${ft.word} 기질에 ${fe.word} 기운까지 더해져, 시작하는 힘이 남들보다 강해요. 대신 마무리는 의식해서 챙겨야 해요.`, F.over.out],
      'in-in': [`${who}은 한번 정하면 깊게 가는 사람이에요`, `${ft.word} 기질과 ${fe.word} 기운이 같은 방향이라, 오래 쌓을수록 빛나는 타입이에요. 대신 시작이 늦어질 수 있어요.`, F.over.in]
    }[combo];
    const yr = `${lab('express')}(${monTxt(M.express)})엔 ${ft.use}. ${lab('pressure')}(${monTxt(M.pressure)})엔 ${ft.care}.`;
    const lock = t => open ? esc(t) : `${veil(t)}`;
    return `<div class="fusion-box">
      <p class="fx-eyebrow">지문 × 사주 같이 읽기</p>
      <strong class="fx-head">${esc(T[0])}</strong>
      <div class="fx-pair">
        <div><small>지문에서 본 나</small><b>${esc(b.name)}</b><p>${esc(ft.word)} 기질</p></div>
        <div><small>사주에서 본 나</small><b>${esc(st.ko)}(${esc(st.han)})</b><p>${esc(fe.word)} 기운</p></div>
      </div>
      <div class="fx-together"><small>${icon('check')}두 가지를 함께 보면</small><p>${esc(T[1])}</p></div>
      <ul class="fx-rows">
        <li><span aria-hidden="true">💡</span><div><small>${S.year}년 활용 팁</small><p>${lock(T[2])}</p></div></li>
        <li><span aria-hidden="true">📅</span><div><small>${S.year}년 달별로</small><p>${lock(yr)}</p></div></li>
      </ul>
      <p class="fx-note">지문과 맞대는 사주 기준은 일간(태어난 날의 기운)이에요.</p>
    </div>`;
  }
  function saveBirth(form) {
    const r = rec(); if (!r || !form) return;
    const { birth, cal, btime, gender, place } = readBirth(new FormData(form)), err = form.querySelector('.form-error');
    const bad = !birth ? '태어난 해, 월, 일을 골라 주세요.' : checkBirth(birth, cal, btime) || (form.querySelector('[name=agree]:checked') ? '' : '동의에 체크해 주세요.');
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    r.birth = birth; r.cal = cal; r.btime = btime; r.place = btime ? place : ''; if (gender) r.gender = gender; r.updatedAt = Date.now();
    UI.bask = false;
    postLead({ kind: 'birth', rid: r.id, birth, cal, btime, who: isChild(r) ? '아이' : '본인', agreePrivacy: true, submittedAt: new Date().toISOString() }).catch(() => {});
    render({ scrollY: r.storyDone ? window.scrollY : 0 });
  }
  /* 이어지는 풀이 — 지문으로 보는 '평생' 이야기를 읽다가 가장 궁금한 순간에 끊고 990원으로 잇는다 */
  /* 문장을 앞부분만 보여 주고 나머지는 가린다 (단어 기준 약 40%, 최소 3단어) */
  const cutText = (t, ratio = 0.4) => { const w = String(t || '').split(' ').filter(Boolean); const n = Math.min(w.length - 1, Math.max(3, Math.ceil(w.length * ratio))); return n <= 0 ? [String(t || ''), ''] : [w.slice(0, n).join(' '), w.slice(n).join(' ')]; };
  /* 결제 전 '잠긴 내 결과' 목록: 엄지 2개(와 생년월일)로 이미 계산된 내 결과를 반쯤 보여 준다 */
  function lockedItems(r, a, b) {
    const child = isChild(r), out = [], open = has(r, 'report');
    const W = whyGap(r, a, b), first = W.base.split('. ')[0] + '.', rest = W.base.slice(first.length).trim();
    out.push({ e: '🪞', t: '왼손·오른손 엄지 성향 차이 · 겉과 속이 다른 이유', show: first, hide: rest || W.base, k: 'report', open });
    const S = radarSet(r);
    if (S) {
      const ax = S.R.axes, mix = S.mix, low = mix.map((v, i) => i).sort((x, y) => mix[y] - mix[x]).pop(), L = ax[low], v = mix[low];
      const line = axisLine(r, S, low), [sh, hd] = cutText(line);
      out.push({ e: '🔋', t: `아직 덜 드러난 힘 · ${L.label}, ${child ? '이렇게 키워 주세요' : '이렇게 키우면 돼요'}`, show: sh, hide: hd, k: 'report', open });
    }
    if (child) {
      const P = C.parenting && C.parenting[b.id];
      if (P) { const [sh, hd] = cutText(P.scold); out.push({ e: '🛑', t: '혼낼 때는 이렇게', show: sh, hide: hd, k: 'report', open }); }
    } else {
      const E = earnRank(r, a, b);
      if (E && E[0]) {
        out.push({ e: '💼', t: '관심 가져 볼 일의 방향 TOP 3', show: `1위 ${E[0].name}`, hide: E.slice(1, 3).map((x, i) => `${i + 2}위 ${x.name}`).join(' · ') || '2위 · 3위', k: 'report', open });
        const [sh, hd] = cutText(E[0].trap); out.push({ e: '💰', t: '돈을 관리할 때 주의할 점', show: sh, hide: hd, k: 'report', open });
      }
      const st = sajuOf(r);
      if (st && C.saju) {
        const M = monthsOf(st.el);
        const months = `인연·매력 ${monTxt(M.express)} · 돈 ${monTxt(M.money)} · 귀인 ${monTxt(M.support)} · 조심 ${monTxt(M.pressure)}`;
        out.push({ e: '📅', t: `${C.saju.year}년 돈이 들어오는 달 ${M.money.length}번 · 조심할 달 ${M.pressure.length}번`, show: '언제인지는', hide: months, k: 'saju', open: has(r, 'saju') });
      } else if (C.saju) out.push({ e: '📅', t: `${C.saju.year}년 돈이 들어오는 달은 언제?`, show: '생년월일만 넣으면 몇 번인지 바로 나와요.', hide: '', note: "'✨ 2027 사주' 탭에서 무료로 확인", k: 'saju', open: false });
    }
    { const ky = kyuseiOf(r); if (ky && ky.sure && C.kyusei) { const D = C.kyusei.star[ky.hon][child ? 'child' : 'adult'], first = child ? D.play : D.people, [sh, hd] = cutText(first);
      out.push({ e: '🌟', t: `나의 별 상세 풀이 · ${starName(ky.hon)} × ${starName(ky.get)}`, show: sh, hide: hd, k: 'bundle', open: starOpen(r), note: `전체 결제(${won(priceOf('bundle'))}) 후 열려요` }); } }
    { const ig = integrateOf(r, b); if (ig && C.integrate) { const V = C.integrate.vocab, t0 = ig.core[0];
      out.push({ e: '🧩', t: child ? '지문 · 나의 별 통합 해석' : '지문 · 사주 · 나의 별 통합 해석', show: `핵심 키워드 ${ig.core.map(t => V[t].label).join(' · ')}`, hide: t0 ? V[t0].tip + ' ' + V[t0].care : '', k: 'bundle', open: integOpen(r) }); } }
    out.push({ e: '🔍', t: child ? '검지로 살펴보는 숨은 힘' : '검지로 살펴보는 숨은 성향', show: '엄지로는 안 보이는 숨은 지수가 검지에 있어요.', hide: '', note: open ? '' : '결제 후 검지 2개만 고르면 바로 열려요 · 20초', k: 'report', open });
    return out;
  }
  const lockedCount = r => { const a = type(r.fingers.L1), b = type(r.fingers.R1); return a && b ? lockedItems(r, a, b).filter(x => !x.open).length : 0; };
  const lockRow = (r, x) => `<li class="${x.open ? 'open' : ''}"><span class="lk-e" aria-hidden="true">${x.e}</span><div><strong>${esc(x.t)}</strong>
    <p>${esc(x.show)}${x.hide ? ` ${x.open ? esc(x.hide) : `${veil(x.hide.length > 46 ? x.hide.slice(0, 46) : x.hide)}${icon('lock')}`}` : ''}</p>${x.note ? `<small>${esc(x.note)}</small>` : ''}</div></li>`;
  /* 잠긴 결과 장: 5줄만, 보이는 반쪽은 '찔리는' 문장으로 */
  function hookItems(r, a, b, items) {
    if (has(r, 'report')) return items;
    const child = isChild(r), n = nim(r), E = !child && earnRank(r, a, b), ky = kyuseiOf(r), ig = integrateOf(r, b), V = C.integrate && C.integrate.vocab;
    const pick = e => items.find(x => x.e === e);
    const out = [];
    const mir = pick('🪞'); if (mir) out.push({ ...mir, t: `겉은 ${a.name}, 속은 ${b.name}`, show: child ? `${n}가 밖에서와 집에서 다른 진짜 이유는` : `${n}이 사람들 앞에서 괜히 피곤해지는 진짜 이유는`, hide: mir.hide || mir.show });
    const money = pick('💰'); if (money) out.push({ ...money, t: '돈을 관리할 때 주의할 점', show: `${n}이 돈을 잃는 순간은 대부분`, hide: money.show + ' ' + (money.hide || '') });
    const job = pick('💼'); if (job && E) out.push({ ...job, t: '관심 가져 볼 일의 방향 TOP 3', show: `1위 ${E[0].name}. 그런데 2위는 의외로`, hide: job.hide });
    const st = pick('🌟'); if (st && ky && ky.sure) out.push({ ...st, t: `${starName(ky.hon)} × ${starName(ky.get)} 상세 풀이`, show: `${starName(ky.hon)}이 사람 관계에서 꼭 한 번 부딪히는 지점은`, hide: st.show + ' ' + (st.hide || '') });
    const it = pick('🧩'); if (it && ig && V) out.push({ ...it, t: '지문 · 사주 · 별 통합 해석', show: `세 결과가 말한 '${V[ig.core[0]].label}', 일에서는`, hide: (V[ig.core[0]].deep || '') + ' ' + V[ig.core[0]].care, note: `전체 결제(${won(priceOf('bundle'))}) 후 열려요` });
    const low = pick('🔋'); if (low && out.length < 5) out.push(low);
    const scold = pick('🛑'); if (scold && out.length < 5) out.push(scold);
    for (const x of items) if (out.length < 5 && !out.some(y => y.e === x.e)) out.push(x);
    return out.slice(0, 5);
  }
  /* v12.52: 무료로 보는 동안 가려져 있던 것들을 마지막 장에서 다시 모아 보여 준다 */
  function seenLocks(r, a, b) {
    const out = [], child = isChild(r);
    const D = flowData(r); if (D && !D.open) out.push(`${D.km.year}년 ${D.km.M.label.care} ${D.km.care.length}번 · 힘이 실리는 달 ${D.km.up.length}번이 언제인지`);
    if (integrateOf(r, b) && !integOpen(r)) out.push('지문·사주·별이 함께 말한 성향의 숨은 반전');
    const X = deepOf(r, a, b); if (X && X.items) { const fr = (C.deepFree || []).length || 2; out.push(`${child ? '아이' : '내'} 장점이 단점이 되는 순간의 해결 방법 + 나머지 ${X.items.length - fr}가지`); }
    return out;
  }
  /* v12.53: 결제 전 — 결제하면 어떻게 진행되고, 검지를 고르면 무엇이 열리는지 */
  function payChangeBox() {
    const X = C.payChange; if (!X) return '';
    return `<div class="pay-change"><p class="pc-h">${esc(X.title)}</p><ul>${X.rows.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul><p class="pc-n">${esc(X.note)}</p></div>`;
  }
  function payFlowBox(r) {
    const N = C.paidNext && C.paidNext.index; if (!N) return '';
    if (UI.screen === 'report' && inStoryPay) return `<p class="pf-line">${icon('check')}결제 → 내 검지 2개 확인 <small>(약 1분)</small> → 상세 분석 열림</p>`;
    return `<div class="pay-flow"><p class="pf-h">결제하면 이렇게 진행돼요</p>
      <ol class="pst-steps"><li><b>1</b><span>결제</span></li><li class="cur"><b>2</b><span>내 검지 2개 확인 <small>필수 · 약 1분</small></span></li><li><b>3</b><span>상세 분석 열림</span></li></ol>
      ${payChangeBox()}
      <p class="pf-g">검지까지 확인하면 열리는 상세 분석</p>
      <ul class="pst-get">${N.get.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div>`;
  }
  /* v12.53: 결제 직후 — 검지 2개 확인이 상세 분석을 여는 필수 단계라는 걸 한 화면으로 */
  /* v12.54: 검지까지 고른 직후 — 수고가 보상받는 완료 메시지 */
  function fourDoneBox(r) {
    if (!r.fourNew) return '';
    const who = isChild(r) ? '우리 아이' : nim(r), X = fourOf(r);
    return `<section class="four-done"><p class="fd-big">🎉 ${esc(who)}의 네 손가락 분석이 완료됐어요!</p>
      <p>엄지에서 확인한 기본 성향에, 검지에서 확인한 <b>말하는 방식</b>과 <b>결정하는 방식</b>까지 더해졌어요.${X && X.innerNick && X.outerNick ? ` 겉은 <b>${esc(X.outerNick)}</b>, 속은 <b>${esc(X.innerNick)}</b>${withJosa(X.innerNick, '이에요', '예요').slice(X.innerNick.length)}.` : ''}</p>
      <p class="fd-go">이제 아래에서 ${esc(who)}의 상세 분석 결과를 확인해 보세요 👇</p>
      <button type="button" class="btn secondary fd-save" data-action="save-hidden">${icon('download')}'내가 몰랐던 나' 카드로 저장·공유</button></section>`;
  }
  function paidGate(r) {
    const N = (C.paidNext && C.paidNext.index) || { get: [], why: '' }, who = isChild(r) ? '우리 아이' : nim(r), left = planOf(r).filter(i => !answered(r.fingers[FINGERS[i].key])).length;
    const opened = openedMenus(r).filter(x => x.k !== 'detail');
    return `${topbar({ title: `${nim(r)}의 지문 성향 분석` })}
    <div class="page paid-gate">
      <p class="eyebrow">${r.justPaid ? '🎉 결제 완료' : '거의 다 됐어요'}</p>
      <h1>마지막 필수 단계예요<br><span class="accent">내 검지 ${left}개</span>를 확인해 주세요</h1>
      <p class="lead">${esc(who)} 상세 분석은 엄지 2개와 검지 2개, 네 손가락으로 계산해요. 검지를 확인해야 상세 분석 결과가 열려요. 엄지 고를 때처럼 손끝을 보고 같은 모양을 고르면 돼요.</p>
      <ol class="pst-steps"><li class="done"><b>${icon('check')}</b><span>엄지 2개 · 결제</span></li><li class="cur"><b>2</b><span>검지 ${left}개 확인</span></li><li><b>3</b><span>상세 분석 열림</span></li></ol>
      ${payChangeBox()}
      <section class="card pg-card"><p class="pg-why">${esc(N.why)}</p>
        <p class="pf-g">검지까지 확인하면 바로 열려요</p>
        <ul class="pst-get">${N.get.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></section>
      ${opened.length ? `<section class="card pg-card"><p class="pf-g">함께 열린 분석도 있어요</p><ul class="pst-get">${opened.map(x => `<li>${icon('check')}<span><b>${x.icon} ${esc(x.name)}</b> · ${esc(x.desc)}</span></li>`).join('')}</ul><p class="pg-note">검지를 확인한 뒤 결과 메뉴에서 하나씩 눌러 보세요.</p></section>` : ''}
    </div>
    ${dock({ primary: [`내 검지 ${left}개 확인하러 가기`, 'go-four'] })}`;
  }
  /* 결제로 열린 분석 메뉴 (결과 메뉴 이름 · 설명 그대로) */
  function openedMenus(r) {
    const child = isChild(r), list = [];
    const on = { detail: has(r, 'report'), saju: !child && has(r, 'saju'), star: KY() && !!kyuseiOf(r) && starOpen(r), compat: has(r, 'couple'), sum: integOpen(r) };
    for (const k of ['detail', 'saju', 'star', 'compat', 'sum']) if (on[k]) { const M = menuOf(r, k); list.push({ k, ...M }); }
    return list;
  }
  /* v13.4: 결제 선택은 두 가지만 — ① 전체 결제(추천) ② 지문 풀이만. 나머지 상품은 결제창 안 '상품별로 보기'에서 */
  function simplePay(r, k) {
    const Pr = C.products || {}, B = Pr.bundle, P = Pr[k]; if (!P) return '';
    const child = isChild(r), gap = couponGap();
    const all = B && bundleFirst(r) ? `<button type="button" class="sp-opt main" data-action="pay-only" data-value="bundle"><span class="sp-tag">추천</span><strong>전체 결제 · 모두 열기 <b>${won(priceOf('bundle'))}</b></strong><small>${child ? '아이 지문 풀이' : '평생 지문 풀이'} · 2027 사주 · 나의 별 · 궁합 · 종합 해석${gap ? ` + 대면 지문검사 ${won(gap)} 할인 쿠폰` : ''}</small><em>따로 사면 ${won(sumAll())}</em></button>` : '';
    const one = `<button type="button" class="sp-opt" data-action="pay-only" data-value="${k}"><strong>${k === 'guest' ? '지문 풀이 + 궁합 상세' : `${child ? '우리 아이' : '평생'} 지문 풀이만`} <b>${won(priceOf(k))}</b></strong><small>${child ? '아이의 숨은 성향 · 맞는 공부 방식 · 도와주는 법' : '숨은 나 · 약점과 해결 방법 · 돈 버는 스타일'}</small></button>`;
    return `<div class="simple-pay">${all}${one}<button type="button" class="text-link sp-more" data-action="pay" data-value="${k}">상품별로 들어 있는 것 자세히 보기</button></div>`;
  }
  /* v14.1 결제 전 미리보기 — 실제로 열리는 내용만, 어떤 결제로 열리는지 함께 적는다. 가린 답은 화면에 넣지 않는다 */
  function peekReel(r, a, b, ch, k) {
    const child = isChild(r), who = child ? '우리 아이' : nim(r), P = C.products || {}, all = P.bundle && bundleFirst(r), X = deepOf(r, a, b), L = [];
    const v = n => `<i class="pk-v" style="--w:${n}%"></i>`, one = k === 'guest' ? '지문 풀이 + 궁합으로 열려요' : '지문 풀이로 열려요', find = e => ch.find(x => x.e === e);
    const add = (c, tag, t, sub, body) => L.push({ c, tag, t, sub, body });
    if (X) add('y', one, `${child ? '부모도 몰랐던' : '나도 몰랐던 나,'} 질문 ${X.items.length}가지`, '답과 해결 방법까지 전부', `<ul class="pk-q">${X.items.slice(-3).map((x, i) => `<li style="--i:${i}"><b>Q</b><span>${esc(x.q)}${v(82 - i * 11)}</span></li>`).join('')}</ul>`);
    const mir = find('🪞'); if (mir) add('p', one, a.id === b.id ? '왼손과 오른손이 똑같은 이유' : `겉은 ${a.name}, 속은 ${b.name}`, `${mir.show}`, `<div class="pk-duo">${charSvg(a.id, 0)}<em>?</em>${charSvg(b.id, 2)}</div>${v(88)}${v(56)}`);
    const E = !child && earnRank(r, a, b); if (E && E[0]) add('g', one, '나한테 맞는 돈 버는 스타일', `1위 ${E[0].name}. 그런데 2위는 의외예요`, `<ol class="pk-rank"><li style="--i:0;--h:100%"><b>1위</b><span>${esc(E[0].name)}</span></li><li style="--i:1;--h:76%"><b>2위</b><span>?</span></li><li style="--i:2;--h:56%"><b>3위</b><span>?</span></li></ol><p class="pk-s">돈을 관리할 때 주의할 점 ${v(38)}</p>`);
    if (child && C.parenting && C.parenting[b.id]) add('g', one, '혼낼 때는 이렇게 말해 주세요', '아이가 덜 상처받는 말 한마디', `<div class="pk-talk"><p>${v(78)}${v(50)}</p><p>${v(66)}</p></div>`);
    if (all && !child && C.saju) { const st = sajuOf(r), M = st && monthsOf(st.el); add('b', '전체 결제로 열려요', `${C.saju.year}년, 언제 밀고 언제 쉴까`, M ? `돈이 들어오는 달 ${M.money.length}번 · 조심할 달 ${M.pressure.length}번` : '생년월일을 넣으면 12달이 나와요', `<div class="pk-mon">${Array.from({ length: 12 }, (_, i) => `<span style="--i:${i}">${i + 1}월<b>?</b></span>`).join('')}</div>`); }
    if (all) add('n', '전체 결제로 열려요', child ? '지문과 별이 함께 말한 우리 아이' : '지문 · 사주 · 별이 함께 말한 나', r.birth ? '세 가지를 겹쳐 보면 보이는 모습' : '생년월일을 넣으면 함께 볼 수 있어요', `<div class="pk-ven"><span>지문</span>${child ? '' : '<span>사주</span>'}<span>나의 별</span><b>${icon('lock')}</b></div>`);
    if (all || k === 'guest') { const m = type((b.match || [])[0]); add('r', k === 'guest' ? one : '전체 결제로 열려요', child ? '엄마·아빠와 아이 궁합 상세' : '우리 둘, 왜 자꾸 부딪힐까', '잘 맞는 점 · 부딪히는 점 · 편하게 대화하는 법', `<div class="pk-duo">${charSvg(b.id, 1)}<em>♥</em>${charSvg(m ? m.id : a.id, 1)}</div><p class="pk-s">상대가 답하면 열려요. 상대는 무료예요.</p>`); }
    const nums = [X && [`${X.items.length}가지`, '질문과 해결 방법'], ['4손가락', '검지까지 계산'], all && !child && C.saju && ['12달', `${C.saju.year}년 흐름`]].filter(Boolean);
    return `<div class="peek14" data-i="0" data-n="${L.length}"><div class="pk-bars" aria-hidden="true">${L.map(() => '<i></i>').join('')}</div>
      <div class="pk-deck">${L.map((x, i) => `<article class="pk-card c-${x.c}" data-j="${i}" data-d="${i}"><span class="pk-tag">${icon('lock')}${esc(x.tag)}</span><h3>${esc(x.t)}</h3><p class="pk-sub">${esc(x.sub)}</p><div class="pk-body">${x.body}</div></article>`).join('')}</div>
      <div class="pk-nav"><button type="button" data-action="peek" data-value="-1" aria-label="이전 미리보기">${icon('chevron')}</button><span aria-hidden="true"><b>1</b> / ${L.length}</span><button type="button" data-action="peek" data-value="1" aria-label="다음 미리보기">${icon('chevron')}</button></div></div>
      <ul class="pk-num">${nums.map(([n, t]) => `<li><b>${esc(n)}</b>${esc(t)}</li>`).join('')}</ul>`;
  }
  function peekTo(el, i) {
    const n = +el.dataset.n; i = (i + n) % n; el.dataset.i = i;
    el.querySelectorAll('.pk-card').forEach((c, j) => { const d = (j - i + n) % n; c.dataset.d = d === 0 ? 0 : d === n - 1 ? 'out' : Math.min(d, 3); c.setAttribute('aria-hidden', d ? 'true' : 'false'); });
    el.querySelectorAll('.pk-bars i').forEach((x, j) => x.classList.toggle('on', j === i)); el.querySelector('.pk-nav b').textContent = i + 1;
  }
  /* 처음 보일 때 한 번 쓱쓱쓱 넘겨 보여 주고, 첫 장으로 돌아와 천천히 넘긴다. 직접 넘기면 자동 넘김은 멈춘다 */
  setInterval(() => {
    const el = app.querySelector('.peek14'); if (!el || document.hidden) return;
    if (!el.ready) { const q = el.getBoundingClientRect(); if (q.top > innerHeight * .75 || q.bottom < 80) return; el.ready = true; el.left = calm() ? 0 : +el.dataset.n; el.next = Date.now() + 700; peekTo(el, 0); return; }
    if (calm() || el.hand || Date.now() < el.next) return;
    peekTo(el, +el.dataset.i + 1); if (el.left > 0) el.left--; el.classList.toggle('fast', el.left > 0); el.next = Date.now() + (el.left > 0 ? 430 : 4200);
  }, 90);
  function storyCard(r, a, b) {
    const refA = refOf(a), refB = refOf(b), child = isChild(r), fm = forMeOf(b), Pr = C.products || {};
    const ch = hookItems(r, a, b, lockedItems(r, a, b));
    const k = isGuest(r) && Pr.guest && !has(r, 'report') ? 'guest' : 'report';
    const RS = radarSet(r), lowL = RS ? RS.R.axes[RS.mix.indexOf(Math.min(...RS.mix))].label : '', eTop = !child && earnRank(r, a, b);
    const list = child ? [lowL ? `아직 덜 드러난 힘 '${lowL}'${withJosa(lowL, '을', '를').slice(lowL.length)} 키워 주는 법` : '아직 덜 드러난 힘', '검지로 보는 숨은 성향 (겉과 속이 다른 이유)', '맞는 공부 방식 · 강점이 살아나는 분야', '아이와 덜 부딪히는 말 한마디']
      : [lowL ? `아직 덜 드러난 힘 '${lowL}'${withJosa(lowL, '을', '를').slice(lowL.length)} 키우는 법` : '덜 드러난 힘과 키우는 법', '검지로 보는 숨은 나 (겉과 속이 다른 이유)', eTop ? `'${eTop[0].name}'이 피해야 할 함정 · 맞는 일 TOP 3` : '돈 버는 스타일 순위 · 맞는 일 TOP 3', '사람 관계에서 반복되는 패턴과 푸는 법'];
    const opt = Pr[k] && !has(r, 'report') && !payReady(r) ? `<div class="st-kakao"><p>이어지는 풀이를 보기 전에, 먼저 <b>무료로 열리는 것</b>부터 보세요</p>${kakaoBtn()}</div>`
      : Pr[k] && !has(r, 'report') && bundleFirst(r) ? `<div class="st-pick">${planBox(r, 'bundle', 'data-action="pay-only" data-value="bundle"')}${planBox(r, k, `data-action="pay-only" data-value="${k}"`)}</div>
      <p class="st-note">한 번 보면 평생 써요 · 따로 사면 ${won(sumAll())}</p>`
      : Pr[k] && !has(r, 'report') ? `<div class="st-pick"><button type="button" class="st-opt" data-action="pay" data-value="${k}"><strong>${k === 'guest' ? '지문 전체 풀이 + 궁합 상세 <small class="st-tag">초대 특가</small>' : `평생 쓰는 ${child ? '우리 아이' : '내'} 지문 전체 풀이`}</strong><ul>${list.map(x => `<li>${icon('lock')}${esc(x)}</li>`).join('')}</ul><span class="st-price">${won(priceOf(k))}</span></button></div>
      <p class="st-note">한 번 보면 평생 써요 · 커피 한 잔보다 싸요</p>` : '';
    const freeOpt = !C.kakaoFirst && !r.channel && !has(r, 'report') && !isGuest(r) ? `<div class="st-free"><div><b>🎁 결제 없이 조금 더</b><small>카톡 채널 추가하면 지수 점수 전부 + 사용설명서 미리 보기</small></div><button type="button" class="btn kakao st-free-btn" data-action="channel-unlock"><span class="kk" aria-hidden="true">TALK</span>무료로 보기</button></div>` : '';
    const who = child ? '우리 아이' : nim(r), seen = has(r, 'report') ? [] : seenLocks(r, a, b);
    return `<section class="story-card">
      ${has(r, 'report') ? `<h2>${who} 평생 풀이</h2><ul class="lk-list">${ch.map(x => lockRow(r, x)).join('')}</ul>` : `<h2 class="pk-h">지금까지 가려 둔<br>${who}의 이야기</h2><p class="lk-sub">결제하면 이런 이야기가 열려요</p>${peekReel(r, a, b, ch, k)}`}
      ${has(r, 'report') ? '' : (() => { inStoryPay = true; try { return payFlowBox(r); } finally { inStoryPay = false; } })()}
      ${has(r, 'report') ? opt : simplePay(r, k)}
    </section>`;
  }
  function bundleCard(r) {
    const Pr = C.products || {}, B = Pr.bundle, sp = C.price || {};
    if (!B || ['bundle', 'report', 'saju', 'couple'].some(k => has(r, k))) return '';
    const sum = priceOf('report') + priceOf('saju') + priceOf('couple');
    return `<section class="bundle-card">
      <span class="pw-badge hot">전체 결제 · 모두 열기</span>
      <h2>🎁 평생 지문 풀이 + 사주 2027 + 궁합</h2>
      <ul>
        <li>${icon('check')}평생 지문 전체 풀이 <em>${won(priceOf('report'))}</em></li>
        <li>${icon('check')}사주 풀이 (2027년 12개월) <em>${won(priceOf('saju'))}</em></li>
        <li>${icon('check')}궁합 상세 (연인·배우자·친구) <em>${won(priceOf('couple'))}</em></li>
        <li class="bc-coupon">${icon('check')}대면 지문검사 할인 쿠폰 ${sp.offlineList && sp.offlineSpecial ? `<em><s>${won(sp.offlineList)}</s> → ${won(sp.offlineSpecial)}</em>` : ''}</li>
      </ul>
      <button type="button" class="btn primary" data-action="pay" data-value="bundle">전체 결제하고 모두 열기 · ${sum > B.price ? `<s>${won(sum)}</s> ` : ''}${won(B.price)}</button>
    </section>`;
  }
  const whyOf = (x, y) => (C.compatWhy || {})[[x.id, y.id].sort().join('|')] || '';
  /* v13.4: 내 손가락(엄지·검지)에 이미 있는 유형 — '부딪히기 쉬운 유형'으로 내 손가락 유형을 꼽으면 결과끼리 모순이 되므로 뺀다 */
  const ownTypeIds = r => new Set(['L1', 'R1', 'L2', 'R2'].map(k => r && r.fingers && type(r.fingers[k])).filter(Boolean).map(t => t.id));
  function matchCard(r, b, locked) {
    /* v12.46: 기준 유형 = '한눈에 보는 나'와 같은 중심 유형(검지 전 왼손 엄지, 검지 후 네 손가락 중심) */
    const a0 = type(r.fingers && r.fingers.L1), base = a0 ? sumBasis(r, a0, b).main : b;
    const mt = (base.match || []).map(type).filter(Boolean), cl0 = type(base.clash), cl = cl0 && !ownTypeIds(r).has(cl0.id) ? cl0 : null, child = isChild(r), D = C.dating || {}, P = C.products && C.products.couple;
    const rels = child ? [['family', '엄마·아빠']] : Object.entries(REL);
    return `<section class="card match-card">
      <h2>${child ? `${nimJ(r, '과', '와')} 엄마·아빠 궁합` : '나랑 찰떡인 사람은?'}</h2>
      <p class="match-base">${esc(base.name)} 기준${has(r, 'report') && fourOf(r) ? ' · 네 손가락 중심 유형' : ''}</p>
      ${mt.length ? `<p class="match-line">${mt.map(x => `<b>'○○한 ${esc(x.nick.noun)}'</b>`).join(' · ')}<br>이렇게 끝나는 별명이랑 찰떡이에요</p>
        <ul class="match-why">${mt.map(x => whyOf(base, x) ? `<li>${esc(whyOf(base, x))}</li>` : '').join('')}</ul>` : ''}
      ${cl ? `<p class="clash-line">${locked ? icon('lock') : ''}부딪히기 쉬운 별명 ${locked ? veil('○○한 탐험가') : `<b>'○○한 ${esc(cl.nick.noun)}'</b>`}</p>${!locked && whyOf(base, cl) ? `<p class="clash-why">${esc(whyOf(base, cl))}</p>` : ''}` : ''}
      ${r.sent && !invOf(r) ? `<div class="sent-box"><p class="sb-t">💌 ${esc(REL[r.sent.m] || '')} 궁합 링크를 보냈어요</p><p>상대가 엄지 2개를 고르고 질문에 답한 뒤 <b>'결과 보내 주기'</b>를 누르면, 여기서 바로 궁합이 열려요.</p><button type="button" class="btn secondary" data-action="invite" data-value="${esc(r.sent.m)}">${icon('link')}링크 다시 보내기</button></div>` : ''}
      ${has(r, 'couple') ? `<p class="included">${icon('check')}궁합 상세가 포함돼 있어요. 상대가 답을 보내 주면 추가 결제 없이 바로 다 보여요.</p>` : ''}
      <p class="match-ask">누구랑 궁합 볼까요?</p>
      <div class="rel-chips">${rels.map(([k, l]) => `<button type="button" class="rel-chip" data-action="compat-start" data-value="${k}">${esc(l)}</button>`).join('')}</div>
      <ol class="compat-how">
        <li><b>1</b>${child ? '우리 아이에 대해 질문 10개 답하고 링크 보내기' : '질문 10개에 답하고 링크 보내기'} <em>1분</em></li>
        <li><b>2</b>${child ? '엄마·아빠도 엄지 고르고 답하면 궁합 지수 공개' : '상대도 답하면 궁합 지수 공개'} <em>무료</em></li>
        <li><b>3</b>${child ? '아이와 부딪히는 지점 · 대화법' : '둘이 부딪히는 지점 · 맞춰가는 법'} <em>${has(r, 'couple') ? '결제 완료 · 포함' : P ? won(priceOf('couple')) : '유료'}</em></li>
      </ol>
      ${child ? `<button type="button" class="btn secondary" data-action="family-self">${icon('heart')}지금 내 엄지도 바로 보기</button>` : `<button type="button" class="dating-teaser" data-action="dating"><span aria-hidden="true">💞</span><span><strong>${esc(D.title || '찰떡 별명끼리 소개팅')}</strong><small>${esc(D.note || '')}</small></span>${icon('chevron')}</button>`}
    </section>`;
  }

  /* ---------- 커플 궁합 v2: 연애 질문 10개(OkCupid 방식) × 지문(속 유형) × 사주(일간 오행) ---------- */
  /* 궁합 계산은 '두 사람의 값 한 쌍'만으로 정해진다 (같은 쌍 → 언제 누가 봐도 같은 점수).
     답장으로 받은 경우엔 상대가 계산에 쓴 '내 값'(ys 답변 · yw 엄지 · yg 사주)을 그대로 써서 양쪽 화면 점수가 똑같다. */
  /* 설문 2판: 답한 보기의 숨은 유형을 모아 '답변 유형'을 낸다 (많이 나온 유형, 같으면 앞 문항에서 먼저 나온 유형). 화면에는 안 보여요 */
  /* v13.5 궁합 3판: 보기 = 정도(a 강함 ~ e 약함), 지문 유형마다 성향 기본값 → 질문마다 '지문으로 본 자리' */
  const posOf = c => 'abcde'.indexOf(c) + 1;
  const predPos = (t, ax) => { const T = C.survey.v3.typeTraits[t && t.id]; const v = T && T[ax.trait]; return v ? 6 - v : 3; };
  const fpPos = (L1, R1, ax) => { const B = C.survey.v3.blend; return R1 && L1 ? B.R1 * predPos(R1, ax) + B.L1 * predPos(L1, ax) : predPos(R1 || L1, ax); };
  const fitOf = (ax, p, q) => (ax.kind === 'comp' ? 1 - Math.abs(p + q - 6) / 4 : 1 - Math.abs(p - q) / 4);
  function ansType(AX, ans) {
    if (C.survey && C.survey.v3) {   // 답과 가장 가까운 지문 유형 = 답으로 본 유형
      const T = C.survey.v3.typeTraits, ids = [...ACTIVE].filter(id => T[id]);
      const d = id => AX.reduce((acc, ax, i) => { const p = posOf((ans || '')[i]); return p ? acc + Math.abs(p - predPos(type(id), ax)) : acc; }, 0);
      const top = ids.sort((x, y) => d(x) - d(y))[0] || '';
      return { top, cnt: {} };
    }
    const cnt = {}, first = {};
    AX.forEach((ax, i) => { const o = ax.opts && ax.opts['abcde'.indexOf((ans || '')[i])]; if (!o) return; cnt[o.t] = (cnt[o.t] || 0) + 1; if (!(o.t in first)) first[o.t] = i; });
    const top = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x] || first[x] - first[y])[0] || '';
    return { top, cnt };
  }
  function compatFull2(r, b, inv) {
    const S = C.survey, V = S.v2, AX = svAxes(r, inv.m), n = AX.length, ib = type(inv.b), W = S.weights, kid = kidSet(r);
    if (inv.yw) { const yb = type(inv.yw.split('.')[1]); if (yb) b = yb; }
    const ma = inv.ys ? inv.ys.slice(0, n) : r.survey, mi = inv.ys ? inv.ys.slice(n) : impOk(r.imp) ? r.imp : '0'.repeat(n), ya = inv.s.slice(0, n), yi = inv.s.slice(n);
    /* 상대가 본 문장(아이 세트는 부모용·아이용 문장이 달라요) — 숨은 유형은 같은 자리끼리 같아요 */
    const youAX = kid ? (r.subject === 'child' ? S.kidAxes.map(ax => ({ ...ax, opts: ax.opts.map(o => ({ ...o, x: o.xp || o.x })) })) : S.kidAxes) : AX;
    const opt = (L, i, c) => L[i] && L[i].opts ? L[i].opts['abcde'.indexOf(c)] : null;
    const rel = (t1, t2) => { if (!t1 || !t2) return V.pairScore.fill; if (t1 === t2) return V.pairScore.same; const k = compatOf(type(t1), type(t2)).key; return V.pairScore[k === 'same' ? 'family' : k] ?? V.pairScore.fill; };
    const sc = AX.map((_, i) => { const x = opt(AX, i, ma[i]), y = opt(youAX, i, ya[i]); return x && y ? (ma[i] === ya[i] ? V.pairScore.same : rel(x.t, y.t)) : V.pairScore.fill; });
    const sat = imp => { let e = 0, t = 0; sc.forEach((v, i) => { const w = imp[i] === '1' ? W.must : W.normal; t += w; e += w * v; }); return t ? e / t : 0; };
    const sv = Math.sqrt(sat(mi) * sat(yi));
    /* 지문: 오른손 엄지끼리 50% + '내 답변 유형 × 상대 오른손 엄지'와 '상대 답변 유형 × 내 오른손 엄지' 평균 50% */
    const me = ansType(AX, ma), you = ansType(youAX, ya), FS = S.fingerScore, fk = (x, y) => (x && y ? FS[compatOf(x, y).key] : null);
    const base = compatOf(b, ib), thumb = FS[base.key] || 0.8, cr = [fk(type(me.top), ib), fk(type(you.top), b)].filter(v => v != null);
    const fp = cr.length ? thumb * V.fingerMix.thumb + (cr.reduce((a, v) => a + v, 0) / cr.length) * V.fingerMix.cross : thumb;
    const myG = inv.yg === -1 ? null : Number.isInteger(inv.yg) ? inv.yg : sajuIndex(r);
    const s1 = myG != null && C.saju ? C.saju.stems[myG] : null, s2 = Number.isInteger(inv.g) && C.saju ? C.saju.stems[inv.g] : null;
    const er = s1 && s2 ? elemRel(s1.el, s2.el) : null, sj = er ? S.sajuScore[er] : null;
    /* v12.38: 나의 별(본명성) 궁합 — 두 사람 본명성의 오행 관계. 아이 세트·별 없는 쪽이 있으면 빼고 계산 */
    const KYf = window.FIL_KYUSEI, myS = kid ? null : inv.ys ? inv.yks : honOf(r), yoS = kid ? null : inv.ks;
    const sr = KYf && myS && yoS ? (myS === yoS ? 'sameStar' : KYf.relation(KYf.STARS[myS].el, KYf.STARS[yoS].el)) : null;
    const st = sr && S.starScore ? S.starScore[sr] ?? S.starScore[sr.replace('By', '')] : null;
    const mx = S.mix; let tot = mx.survey * sv + mx.finger * fp, ws = mx.survey + mx.finger;
    if (sj != null) { tot += mx.saju * sj; ws += mx.saju; }
    if (st != null && mx.star) { tot += mx.star * st; ws += mx.star; }
    const score = Math.round(S.range.min + (S.range.max - S.range.min) * (tot / ws));
    const good = [], bad = [], tips = []; let decisive = null;
    AX.forEach((ax, i) => {
      if (sc[i] >= V.goodAt) { good.push(ax.good); return; }
      bad.push(ax.bad); tips.push(ax.tip);
      if (!decisive && (mi[i] === '1' || yi[i] === '1')) { const x = opt(AX, i, ma[i]), y = opt(youAX, i, ya[i]); decisive = { q: ax.label || ax.q, me: x ? x.x : '', you: y ? y.x : '', both: mi[i] === '1' && yi[i] === '1' }; }
    });
    const uniq = list => [...new Set(list.filter(Boolean))];
    let fScore = score, fBase = base;
    if (snapOn(r)) {
      const csig = ['v2', b.id, ib.id, ma, mi, ya, yi, myG ?? 'x', inv.g ?? 'x', myS ?? 'x', yoS ?? 'x', inv.m, kid ? 'k' : ''].join('|');
      r.csnap = r.csnap && typeof r.csnap === 'object' ? r.csnap : {};
      const hit = r.csnap[csig];
      if (Array.isArray(hit) && Number.isInteger(hit[0]) && C.compat && C.compat[hit[1]]) { fScore = hit[0]; fBase = { key: hit[1], ...C.compat[hit[1]] }; }
      else { r.csnap[csig] = [score, base.key]; const ks = Object.keys(r.csnap); if (ks.length > 12) delete r.csnap[ks[0]]; }
    }
    return { score: fScore, label: fBase.label, desc: fBase.desc, good: uniq(good), bad: uniq(bad), tips: uniq(tips), key: fBase.key, decisive, saju: er ? REL_TEXT[er] : '', star: sr && C.kyusei && C.kyusei.pairFriend ? `${starName(myS)} × ${starName(yoS)} · ${C.kyusei.pairFriend[sr]}` : '', parts: { survey: sv, finger: fp, saju: sj, star: st } };
  }
  function compatFull3(r, b, inv) {
    const S = C.survey, V = S.v3, AX = svAxes(r, inv.m), n = AX.length, ib = type(inv.b), ia = type(inv.a), W = S.weights, kid = kidSet(r);
    let a = type(r.fingers.L1);
    if (inv.yw) { const [ya0, yb0] = inv.yw.split('.').map(type); if (yb0) b = yb0; if (ya0) a = ya0; }
    const ma = inv.ys ? inv.ys.slice(0, n) : r.survey, mi = inv.ys ? inv.ys.slice(n) : impOk(r.imp) ? r.imp : '0'.repeat(n), ya = inv.s.slice(0, n), yi = inv.s.slice(n);
    const youAX = kid ? (r.subject === 'child' ? S.kidAxes.map(ax => ({ ...ax, opts: ax.opts.map(o => ({ ...o, x: o.xp || o.x })) })) : S.kidAxes) : AX;
    const optX = (L, i, c) => { const o = L[i] && L[i].opts ? L[i].opts['abcde'.indexOf(c)] : null; return o ? o.x : ''; };
    /* 질문마다: 실제 답이 맞는 정도(ans) · 두 사람 지문이 말하는 자리가 맞는 정도(fp) · 각자 지문대로 답했는지 */
    const rows = AX.map((ax, i) => {
      const p = posOf(ma[i]), q = posOf(ya[i]), fa = fpPos(a, b, ax), fb = fpPos(ia, ib, ax);
      const ans = p && q ? fitOf(ax, p, q) : 0.5, fp = fitOf(ax, fa, fb);
      const meFit = p ? Math.abs(p - fa) <= V.fitGap : false, youFit = q ? Math.abs(q - fb) <= V.fitGap : false;
      const fg = fp >= (V.fpGoodAt || V.goodAt), cat = ans >= V.goodAt ? (fg ? 'born' : 'made') : ans < V.badAt ? (fg ? 'drift' : 'clash') : '';
      return { ax, i, p, q, fa, fb, ans, fp, meFit, youFit, cat, me: optX(AX, i, ma[i]), you: optX(youAX, i, ya[i]) };
    });
    const sat = imp => { let e = 0, t = 0; rows.forEach((x, i) => { const w = imp[i] === '1' ? W.must : W.normal; t += w; e += w * x.ans; }); return t ? e / t : 0; };
    const sv = Math.sqrt(sat(mi) * sat(yi));
    const FS = S.fingerScore, base = compatOf(b, ib), thumb = FS[base.key] || 0.8;
    const fpAxes = rows.reduce((acc, x) => acc + x.fp, 0) / (rows.length || 1);
    const fpv = thumb * V.fingerMix.thumb + fpAxes * V.fingerMix.axes;
    const myG = inv.yg === -1 ? null : Number.isInteger(inv.yg) ? inv.yg : sajuIndex(r);
    const s1 = myG != null && C.saju ? C.saju.stems[myG] : null, s2 = Number.isInteger(inv.g) && C.saju ? C.saju.stems[inv.g] : null;
    const er = s1 && s2 ? elemRel(s1.el, s2.el) : null, sj = er ? S.sajuScore[er] : null;
    const KYf = window.FIL_KYUSEI, myS = kid ? null : inv.ys ? inv.yks : honOf(r), yoS = kid ? null : inv.ks;
    const sr = KYf && myS && yoS ? (myS === yoS ? 'sameStar' : KYf.relation(KYf.STARS[myS].el, KYf.STARS[yoS].el)) : null;
    const st = sr && S.starScore ? S.starScore[sr] ?? S.starScore[sr.replace('By', '')] : null;
    const mx = S.mix; let tot = mx.survey * sv + mx.finger * fpv, ws = mx.survey + mx.finger;
    if (sj != null) { tot += mx.saju * sj; ws += mx.saju; }
    if (st != null && mx.star) { tot += mx.star * st; ws += mx.star; }
    const score = Math.round(S.range.min + (S.range.max - S.range.min) * (tot / ws));
    const good = [], bad = [], tips = []; let decisive = null;
    rows.forEach(x => {
      const ax = x.ax;
      if (x.ans >= V.goodAt) { good.push(ax.good); return; }
      if (ax.kind === 'comp' && x.p && x.q) { const hi = x.p + x.q < 6; bad.push((hi ? ax.badA : ax.badB) || ax.bad); tips.push((hi ? ax.tipA : ax.tipB) || ax.tip); }
      else { bad.push(ax.bad); tips.push(ax.tip); }
      if (!decisive && x.ans < V.badAt && (mi[x.i] === '1' || yi[x.i] === '1')) decisive = { q: ax.label || ax.q, me: x.me, you: x.you, both: mi[x.i] === '1' && yi[x.i] === '1' };
    });
    const uniq = list => [...new Set(list.filter(Boolean))];
    let fScore = score, fBase = base;
    if (snapOn(r)) {
      const csig = ['v3', a && a.id, b.id, ia && ia.id, ib.id, ma, mi, ya, yi, myG ?? 'x', inv.g ?? 'x', myS ?? 'x', yoS ?? 'x', inv.m, kid ? 'k' : ''].join('|');
      r.csnap = r.csnap && typeof r.csnap === 'object' ? r.csnap : {};
      const hit = r.csnap[csig];
      if (Array.isArray(hit) && Number.isInteger(hit[0]) && C.compat && C.compat[hit[1]]) { fScore = hit[0]; fBase = { key: hit[1], ...C.compat[hit[1]] }; }
      else { r.csnap[csig] = [score, base.key]; const ks = Object.keys(r.csnap); if (ks.length > 12) delete r.csnap[ks[0]]; }
    }
    const order = { born: 0, made: 1, clash: 2, drift: 3 };
    const links = rows.filter(x => x.cat).sort((x, y) => order[x.cat] - order[y.cat] || Math.abs(y.ans - y.fp) - Math.abs(x.ans - x.fp));
    return { score: fScore, label: fBase.label, desc: fBase.desc, good: uniq(good), bad: uniq(bad), tips: uniq(tips), key: fBase.key, decisive,
      saju: er ? REL_TEXT[er] : '', star: sr && C.kyusei && C.kyusei.pairFriend ? `${starName(myS)} × ${starName(yoS)} · ${C.kyusei.pairFriend[sr] || ''}` : '',
      v3: { rows, links, meFit: rows.filter(x => x.meFit).length, youFit: rows.filter(x => x.youFit).length, n, parts: { survey: Math.round(sv * 100), finger: Math.round(fpv * 100) } } };
  }
  function compatFull(r, b, inv) {
    if (C.survey && C.survey.v3) return compatFull3(r, b, inv);
    if (C.survey && C.survey.v2) return compatFull2(r, b, inv);
    const S = { ...C.survey, axes: svAxes(r, inv.m) }, n = S.axes.length, ib = type(inv.b), W = S.weights, kid = kidSet(r);
    if (inv.yw) { const yb = type(inv.yw.split('.')[1]); if (yb) b = yb; }
    const ma = inv.ys ? inv.ys.slice(0, n) : r.survey, mi = inv.ys ? inv.ys.slice(n) : impOk(r.imp) ? r.imp : '0'.repeat(n), ya = inv.s.slice(0, n), yi = inv.s.slice(n);
    const ok = (ax, x, y) => (ax.kind === 'comp' ? x !== y : x === y);
    const sat = imp => { let e = 0, t = 0; S.axes.forEach((ax, i) => { const w = imp[i] === '1' ? W.must : W.normal; t += w; if (ok(ax, ma[i], ya[i])) e += w; }); return t ? e / t : 0; };
    const sv = Math.sqrt(sat(mi) * sat(yi));
    const base = compatOf(b, ib), fp = (S.fingerScore && S.fingerScore[base.key]) || 0.8;
    const myG = inv.yg === -1 ? null : Number.isInteger(inv.yg) ? inv.yg : sajuIndex(r);
    const s1 = myG != null && C.saju ? C.saju.stems[myG] : null, s2 = Number.isInteger(inv.g) && C.saju ? C.saju.stems[inv.g] : null;
    const rel = s1 && s2 ? elemRel(s1.el, s2.el) : null, sj = rel ? S.sajuScore[rel] : null;
    const mx = S.mix; let tot = mx.survey * sv + mx.finger * fp, ws = mx.survey + mx.finger;
    if (sj != null) { tot += mx.saju * sj; ws += mx.saju; }
    const score = Math.round(S.range.min + (S.range.max - S.range.min) * (tot / ws));
    const meN = nameOf(r), youN = inv.n || '상대';
    const good = [], bad = [], tips = [];
    let decisive = null;
    S.axes.forEach((ax, i) => {
      const x = ma[i], y = ya[i];
      if (ok(ax, x, y)) { good.push(ax.good); return; }
      if (ax.kind === 'comp') { bad.push(x === 'a' ? ax.badA : ax.badB); tips.push(x === 'a' ? ax.tipA : ax.tipB); }
      else { bad.push(ax.bad); tips.push(ax.tip); }
      if (!decisive && (mi[i] === '1' || yi[i] === '1')) decisive = kid
        ? { q: ax.label, me: x === 'a' ? ax.ap : ax.bp, you: y === 'a' ? C.survey.kidAxes[i].a : C.survey.kidAxes[i].b, both: mi[i] === '1' && yi[i] === '1' }
        : { q: ax.label || ax.q, me: x === 'a' ? ax.a : ax.b, you: y === 'a' ? ax.a : ax.b, both: mi[i] === '1' && yi[i] === '1' };
    });
    const idx = id => S.axes.findIndex(a => a.id === id);
    const fill = (t, me, you) => String(t || '').replace(/\{me\}/g, me).replace(/\{you\}/g, you);
    const hit = (rule, me, you) => { bad.unshift(fill(rule.bad, me, you)); tips.unshift(fill(rule.tip, me, you)); };
    (kid ? [] : S.rules || []).forEach(rule => {
      if (rule.partnerAxis) {
        const k = idx(rule.partnerAxis);
        if (rule.types.includes(b.id) && ya[k] === rule.partnerAnswer) hit(rule, meN, youN);
        if (rule.types.includes(ib.id) && ma[k] === rule.partnerAnswer) hit(rule, youN, meN);
      } else if (rule.both) {
        const k = idx(rule.axis);
        if (rule.types.includes(b.id) && rule.types.includes(ib.id) && ma[k] === rule.answer && ya[k] === rule.answer) hit(rule, meN, youN);
      } else if (rule.fast) {
        const k = idx(rule.axis), f = t => rule.fast.includes(t.id), sl = t => rule.slow.includes(t.id);
        if (((f(b) && sl(ib)) || (sl(b) && f(ib))) && ma[k] !== ya[k]) hit(rule, meN, youN);
      }
    });
    const uniq = list => [...new Set(list.filter(Boolean))];
    let fScore = score, fBase = base;
    if (snapOn(r)) {
      const csig = [b.id, ib.id, ma, mi, ya, yi, myG ?? 'x', inv.g ?? 'x', inv.m, kid ? 'k' : ''].join('|');
      r.csnap = r.csnap && typeof r.csnap === 'object' ? r.csnap : {};
      const hit = r.csnap[csig];
      if (Array.isArray(hit) && Number.isInteger(hit[0]) && C.compat && C.compat[hit[1]]) { fScore = hit[0]; fBase = { key: hit[1], ...C.compat[hit[1]] }; }
      else { r.csnap[csig] = [score, base.key]; const ks = Object.keys(r.csnap); if (ks.length > 12) delete r.csnap[ks[0]]; }
    }
    return { score: fScore, label: fBase.label, desc: fBase.desc, good: uniq(good), bad: uniq(bad), tips: uniq(tips), key: fBase.key, decisive, saju: rel ? REL_TEXT[rel] : '', parts: { survey: sv, finger: fp, saju: sj } };
  }
  function compatCard(r, b, unlocked = false) {
    const inv = invOf(r), ia = inv && type(inv.a), ib = inv && type(inv.b);
    if (!ia || !ib) return '';
    const who = inv.n ? `${inv.n}님` : inv.m === 'couple' ? '연인' : inv.m === 'family' ? '가족' : '친구';
    const word = inv.k ? '궁합' : `${REL[inv.m] || ''} 궁합`.trim();
    const myNick = nickOf(type(r.fingers.L1), b);
    const head = `<p class="cc-eyebrow">${icon('heart')}${esc(withJosa(who, '과', '와'))} ${nim(r)}의 ${esc(word)}</p>
      <div class="cc-pair"><div><small>${esc(who)}</small><strong>${esc(nickOf(ia, ib))}</strong></div><span>×</span><div><small>${nim(r)}</small><strong>${esc(myNick)}</strong></div></div>
      <div class="cc-chars" aria-hidden="true"><span>${charSvg(ib.id, 1)}<b>${esc(charName(ib.id))}</b></span><span>${charSvg(b.id, 1)}<b>${esc(charName(b.id))}</b></span></div>`;
    const couple = !!inv.s;
    if (couple && inv.s && !surveyReady(r, inv.m)) {
      return `<section class="compat-card">${head}
        <p class="cc-label">궁합 지수 ${veil('0000000000')}</p>
        <p class="cc-desc">${inv.k ? `${esc(who)}에 대한 질문 10개는 이미 답이 돼 있어요.<br>${nim(r)} 본인에 대해 답하면 바로 <b>무료로</b> 궁합 지수가 나와요.` : `${esc(withJosa(who, '이', '가'))} 먼저 질문 10개에 답해 뒀어요.<br>${nim(r)}도 답하면 바로 <b>무료로</b> 궁합 지수가 나와요.`}</p>
        <button type="button" class="btn primary cc-btn" data-action="start-survey">${icon('heart')}질문 10개 답하기 <small class="btn-sub">1분</small></button>
      </section>`;
    }
    if (couple && inv.s) {
      const c = compatFull(r, b, inv);
      const li = (list, cls, lockFrom) => `<ul class="cc-list ${cls}">${list.map((x, i) => `<li>${!unlocked && i >= lockFrom ? veil(x) : esc(x)}</li>`).join('')}</ul>`;
      const stars = r.feedback ? `<p class="fb-done">별점 ${'★'.repeat(r.feedback)} 고마워요! 궁합 정확도를 높이는 데 쓸게요</p>` : `<div class="fb">
          <p>우리 궁합, 실제로 얼마나 맞아요?</p>
          <label class="fb-period"><span>만난 기간</span><select name="period"><option value="">선택 안 함</option><option>썸 타는 중</option><option>1년 미만</option><option>1~3년</option><option>3년 이상</option><option>결혼</option></select></label>
          <div class="fb-stars" role="group" aria-label="궁합 별점">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-action="rate" data-value="${n}" aria-label="${n}점">★</button>`).join('')}</div>
        </div>`;
      const P = C.products && C.products.couple;
      return `<section class="compat-card full">${head}
        <p class="cc-score"><small>궁합 지수</small><b>${c.score}</b></p>
        <p class="cc-label">${esc(c.label)}</p>
        <p class="cc-desc">${esc(c.desc)}${c.saju ? `<br><span class="cc-saju">사주로 보면 ${esc(c.saju)}</span>` : ''}${c.star ? `<br><span class="cc-saju">나의 별로 보면 ${esc(c.star)}</span>` : ''}</p>
        <p class="cc-basis">재미로 보는 지수예요. 관계를 예측하는 점수가 아니니, 점수보다 잘 맞는 점과 다른 점을 봐 주세요.</p>
        ${pairCompare(r, [type(r.fingers.L1), b], [ia, ib], who, unlocked)}
        ${compatFpBox(r, c, who, unlocked)}
        ${c.decisive ? `<div class="cc-decisive"><small>${icon('sun')}둘의 결정적 한 가지</small><strong>${esc(c.decisive.q)}</strong>
          <p>${esc(nameOf(r))}${r.name ? '님' : ''} "${esc(c.decisive.me)}" vs ${esc(who)} "${esc(c.decisive.you)}"</p>
          <em>${c.decisive.both ? '둘 다 절대 양보 못 한다고 고른 질문이에요' : '한 사람이 절대 양보 못 한다고 고른 질문이에요'}</em></div>` : ''}
        <div class="cc-cols">
          <div><h3>${icon('check')}잘 맞는 점</h3>${li(c.good, 'good', 99)}</div>
          ${c.bad.length ? `<div><h3>${icon('sun')}부딪히는 지점</h3>${li(c.bad, 'bad', 1)}</div>` : ''}
          ${c.tips.length ? `<div><h3>${icon(unlocked ? 'heart' : 'lock')}맞춰가는 팁</h3>${li(c.tips, 'tips', 0)}</div>` : ''}
        </div>
        ${unlocked || !P ? '' : isGuest(r) && C.products.guest ? `<div class="guest-deal"><span class="pw-badge hot">초대받은 분만</span><p><b>${won(priceOf('guest'))}</b>이면 둘이 맞춰가는 법 + <b>내 지문 전체 풀이</b>까지 다 열려요</p>
          <button type="button" class="btn primary cc-btn" data-action="pay" data-value="guest">${icon('lock')}${won(priceOf('guest'))}으로 궁합 + 내 풀이 보기</button></div>`
          : `<button type="button" class="btn primary cc-btn" data-action="pay" data-value="couple">${icon('lock')}둘이 맞춰가는 법 보기 · ${won(priceOf('couple'))}</button>`}
        ${inv.f ? `<button type="button" class="btn primary cc-share" data-action="reply-invite">${icon('link')}${esc(inv.n || '상대방')}${inv.n ? '님' : ''}에게 결과 보내 주기 <small>무료</small></button>` : ''}
        <button type="button" class="btn secondary cc-share" data-action="save-chemi">${icon('download')}${inv.k ? '우리 집 케미 카드' : '우리 케미 카드'} 저장·공유</button>
        ${stars}
      </section>`;
    }
    const cp = compatOf(b, ib);
    return `<section class="compat-card">${head}
      <p class="cc-label">${esc(cp.label)}</p>
      <p class="cc-desc">${esc(cp.desc)}</p>
      ${pairCompare(r, [type(r.fingers.L1), b], [ia, ib], who, unlocked)}
    </section>`;
  }
  /* v12.55: 두 사람 비교 — 공통점 · 서로 다른 점 · 자주 부딪힐 수 있는 상황 · 편하게 대화하는 방법 (지문 유형의 통합 해석 단어와 관계 문장에서 조립) */
  function pairCompare(r, me, you, who, unlocked) {
    const I = C.integrate, V = I && I.vocab, M = I && I.map && I.map.fp; if (!V || !M || !me[1] || !you[1]) return '';
    const tagsOfP = ts => [...new Set(ts.filter(Boolean).flatMap(t => M[t.id] || []))];
    const A = tagsOfP(me), B = tagsOfP(you), both = A.filter(t => B.includes(t)).slice(0, 3), onlyMe = A.filter(t => !B.includes(t)).slice(0, 3), onlyYou = B.filter(t => !A.includes(t)).slice(0, 3);
    const mi = me[1], yi = you[1], key = [mi.id, yi.id].sort().join('|'), why = (C.compatWhy || {})[key];
    const clash = mi.clash === yi.id || yi.clash === mi.id;
    const conflict = clash && why ? why : [mi.rel && `${nim(r)}: ${mi.rel.conflict}`, yi.rel && `${who}: ${yi.rel.conflict}`].filter(Boolean).join(' / ');
    const tips = [yi.rel && `${who}에게는 — ${yi.rel.tip}`, mi.rel && `${nim(r)}에게는 — ${mi.rel.tip}`].filter(Boolean);
    const lab = t => esc(V[t].label);
    return `<div class="pair-cmp"><p class="pcm-h">우리 둘, 이렇게 같고 이렇게 달라요</p>
      <div class="pcm-grid"><div><small>공통점</small>${both.length ? `<ul>${both.map(t => `<li>${lab(t)}</li>`).join('')}</ul>` : '<p>겹치는 성향이 거의 없어서, 서로에게 없는 걸 채워 주는 사이예요.</p>'}</div>
        <div><small>서로 다른 점</small><ul>${onlyMe.slice(0, 2).map(t => `<li>${nim(r)} · ${lab(t)}</li>`).join('')}${onlyYou.slice(0, 2).map(t => `<li>${esc(who)} · ${lab(t)}</li>`).join('')}</ul></div></div>
      ${conflict ? `<p class="pcm-t">⚡ 자주 부딪힐 수 있는 상황</p><p class="pcm-p">${esc(conflict)}</p>` : ''}
      ${tips.length ? `<p class="pcm-t">💬 서로 편하게 대화하는 방법</p>${unlocked ? `<ul class="pcm-tips">${tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<ul class="pcm-tips"><li>${esc(tips[0])}</li><li>${veil(tips[1] || tips[0])}</li></ul>`}` : ''}
    </div>`;
  }
  function whyGap(r, a, b) {
    const F = C.fusion && C.fusion.type, fa = F && F[a.id], fb = F && F[b.id], ma = mirrorOf(r, a), mb = mirrorOf(r, b), mo = ma && mb ? { seen: ma.seen, real: mb.real } : null, who = isChild(r) ? '우리 아이' : nim(r);
    const S = radarSet(r);
    let deep = '';
    if (S && S.deep && S.hid) {
      const ax = S.R.axes, g = ax.map((_, i) => i).sort((x, y) => Math.abs(S.hid[y] - S.mix[y]) - Math.abs(S.hid[x] - S.mix[x]))[0], d = S.hid[g] - S.mix[g];
      deep = Math.abs(d) >= 5 ? `검지까지 보면, 속 깊은 곳의 ${withJosa(ax[g].label, '은', '는')} 겉보다 ${Math.abs(d)}점 ${d > 0 ? '높게 나와요. 겉으론 몰라도 속은 이쪽이 강해요' : '낮게 나와요. 강해 보여도 속으론 조심스러운 편이에요'}.` : '검지까지 봐도 겉과 속이 크게 다르지 않은 단단한 타입이에요.';
    }
    const base = a.id === b.id ? `왼손과 오른손 엄지가 같은 ${a.name}이라, 겉과 속이 거의 같은 편이에요. 처음 본 사람도 금방 진짜 ${who} 모습을 알아봐요.`
      : `왼손 엄지(겉)는 ${a.name}, 오른손 엄지(속)는 ${b.name}이에요. 그래서 사람들은 먼저 ${fa ? fa.word : a.name} 모습을 보지만, 타고난 기본값은 ${fb ? fb.word : b.name} 쪽이에요.${mo ? ` 처음 만난 사람은 '${mo.seen}'로 기억하고, 가까운 사람만 '${mo.real}'를 알아요.` : ''}`;
    const short = a.id === b.id ? `겉과 속이 같은 ${a.name}이라, 처음 본 사람도 진짜 모습을 금방 알아봐요.` : `겉(왼손)은 ${a.name}, 속(오른손)은 ${b.name}. 먼저 ${fa ? fa.word : a.name} 모습이 보이지만, 기본값은 ${fb ? fb.word : b.name} 쪽이에요.`;
    return { base, deep, short };
  }
  /* 결제 후 요약 탭: 무엇이 열렸는지 한눈에, 줄마다 핵심 한 줄 + 해당 탭으로 */
  function paidSummary(r, a, b, career) {
    if (!has(r, 'report')) return '';
    const child = isChild(r), S = radarSet(r), W = whyGap(r, a, b), rows = [];
    rows.push(['🪞', '겉과 속이 다른 이유', W.short, 'manual']);
    if (S) {
      const ax = S.R.axes, mix = S.mix, low = mix.map((v, i) => i).sort((x, y) => mix[y] - mix[x]).pop();   // 지수 카드와 같은 규칙(같은 점수면 뒤 항목)
      if (W.deep) rows.push(['🔍', child ? '검지로 본 숨은 힘' : '검지로 본 숨은 나', W.deep, 'radar']);
      const L = ax[low], tip = axisLine(r, S, low);
      rows.push(['🔋', `아직 덜 드러난 힘 · ${L.label}`, tip, 'radar']);
    }
    if (child) {
      const P = C.parenting && C.parenting[b.id];
      if (P) rows.push(['🧸', '양육 사용설명서 5가지', `설명해 줄 때: ${P.explain}`, 'manual']);
    } else {
      const E = earnRank(r, a, b);
      if (E && E[0]) rows.push(['💰', `돈 버는 스타일 1위 · ${E[0].name}`, `피해야 할 함정: ${E[0].trap}`, 'earn']);
      if (career && Array.isArray(career.sectors) && career.sectors.length) rows.push(['💼', '관심 가져 볼 분야 TOP 3', career.sectors.slice(0, 3).map(x => x.name).join(' · '), 'earn']);
    }
    rows.push(['📜', '엄지·검지 상세 결과지', '네 손가락으로 본 전체 풀이 · 이미지로 저장할 수 있어요', 'detail']);
    const om = openedMenus(r), seen = r.seenTabs || [];
    const omBox = om.length > 1 ? `<div class="ps-open"><p class="pf-g">결제로 함께 열린 분석 ${om.length}가지 · 눌러서 하나씩 보세요</p><ul>${om.map(x => `<li><button type="button" data-action="tab" data-value="${x.k}"><span class="om-ic" aria-hidden="true">${x.icon}</span><span class="om-t"><strong>${esc(x.name)}</strong><small>${esc(x.desc)}</small></span>${seen.includes(x.k) ? '<em class="om-tag">봤어요</em>' : '<em class="om-tag new">새로 열림</em>'}${icon('chevron')}</button></li>`).join('')}</ul></div>` : '';
    return `<section class="card paid-sum">
      <p class="ps-big">🎉 ${child ? '우리 아이 평생 풀이' : '평생 지문 풀이'}가 열렸어요</p>${omBox}
      <p class="ps-sub">지금 열린 ${rows.length}가지예요. 눌러서 자세히 보세요.</p>
      <ul class="ps-rows">${rows.map(([e, t, x, tab]) => `<li><button type="button" data-action="tab" data-value="${tab}"><span class="ps-e" aria-hidden="true">${e}</span><span class="ps-t"><strong>${esc(t)}</strong><small>${esc(x)}</small></span>${icon('chevron')}</button></li>`).join('')}</ul>
      <p class="ps-keep">${icon('check')}이 휴대폰 브라우저에 저장돼요. 휴대폰을 바꾸면 사라질 수 있으니 <button type="button" class="text-link inline" data-action="save-image">결과지 이미지로 저장</button>해 두세요.</p>
    </section>`;
  }
  const digitSum = str => { let n = String(str).replace(/\D/g, '').split('').reduce((x, c) => x + +c, 0); while (n > 9) n = String(n).split('').reduce((x, c) => x + +c, 0); return n || null; };
  /* 생일 숫자 계산기 모음. C.birthNumCalc.method 로 고른다. 각 함수는 {n, steps} 를 돌려준다 */
  const BIRTH_CALC = {
    digitSum(sb) {
      const ds = `${sb.y}${String(sb.m).padStart(2, '0')}${String(sb.d).padStart(2, '0')}`.split('');
      let t = ds.reduce((x, c) => x + +c, 0); const steps = [`${ds.join('+')} = ${t}`];
      while (t > 9) { const d2 = String(t).split(''); t = d2.reduce((x, c) => x + +c, 0); steps.push(`${d2.join('+')} = ${t}`); }
      return { n: t || null, steps };
    }
  };
  const birthCalcOf = r => {
    const sb = solarBirth(r); if (!sb) return null;
    const f = BIRTH_CALC[(C.birthNumCalc && C.birthNumCalc.method) || 'digitSum'] || BIRTH_CALC.digitSum;
    const out = f(sb); return out && out.n ? out : null;
  };
  const birthNumOf = r => { const c = birthCalcOf(r); return c ? c.n : null; };
  const yearNumOf = r => { const sb = solarBirth(r); return sb && C.saju ? digitSum(`${sb.m}${sb.d}${C.saju.year}`) : null; };
  /* 생일 숫자: 지문을 거드는 한 줄 (성인만, 무료). 생년월일이 없으면 넣으라는 안내만 */
  function birthNumRow(r, b) {
    if (!C.birthNum || !C.showBirthNum) return '';
    const n = birthNumOf(r), B = n && C.birthNum[n], ft = C.fusion && C.fusion.type[b.id];
    if (B) return '';
    return `<div class="bn-row bn-empty"><span class="bn-n">?</span><div><small>생일 숫자</small><p>생년월일을 넣으면 지문과 함께 보는 생일 숫자가 나와요. <button type="button" class="text-link inline" data-action="tab" data-value="saju">넣으러 가기</button></p></div></div>`;
  }
  /* 지문 × 생일 숫자 한 줄 (성인·생년월일 있을 때만). 주어는 항상 지문 */
  function birthMixOf(r, b) {
    const M = isChild(r) ? C.birthNumMixChild : C.birthNumMix;
    if (!C.showBirthNum || !M || !b) return null;
    const c = birthCalcOf(r), n = c && c.n, ph = M.type[b.id], no = n && M.num[n];
    return ph && no ? { n, title: `${ph} ${no}`, steps: c.steps, tip: isChild(r) && M.tip ? M.tip[n] : '' } : null;
  }
  /* 생일 숫자 카드: 소개 → 큰 숫자 → 특징 3가지 → 지문과 만나면 → 잠긴 1줄 → 너는 몇 번? */
  function numberCard(r, b, story) {
    const m = birthMixOf(r, b), K = C.birthNumCard, I = C.birthNumIntro; if (!m || !K || !I) return '';
    const child = isChild(r), side = child ? 'child' : 'adult', N = K[side][m.n], fp = K.fpHalf[side][b.id];
    if (!N) return '';
    const open = has(r, 'report'), k = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    const who = child ? nim(r) : nim(r);
    const mix = fp ? `그래서 ${fp}, ${N.half} ${child ? '아이' : '사람'}` : '';
    return `<section class="card num-card">
      <p class="nc-q">🔢 ${esc(child ? I.qChild : I.q)}</p>
      <p class="nc-intro">${esc(I.body)}</p>
      <div class="nc-big"><small>${who}의 생일 숫자</small><strong>${m.n}</strong><span>${esc(m.title)}</span></div>
      <details class="bn-calc nc-calc"><summary>내 숫자는 이렇게 나왔어요</summary><p>${m.steps.map(esc).join(' → ')}</p></details>
      <p class="nc-h">${m.n}번 ${child ? '아이' : '사람'} 특징</p>
      <ol class="nc-list">${N.t.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${pairNumRow(r, m.n)}
      ${mix ? `<div class="nc-mix"><small>지문 ${esc(b.name)} × 숫자 ${m.n}</small><p>${esc(mix)}</p></div>` : ''}
      <div class="nc-lock ${open ? '' : 'locked'}"><small>${icon(open ? 'check' : 'lock')}${m.n}번${child ? ' 아이가 서운해지는 순간' : '이 손해 보는 순간'}</small>
        ${open ? `<p>${esc(N.loss)}${child && m.tip ? ` · 이럴 땐: ${esc(m.tip)}` : ''}</p>` : veilP(N.loss)}</div>
      ${open ? '' : payReady(r) ? `<button type="button" class="btn secondary rd-btn" data-action="pay" data-value="${k}">${icon('lock')}${payLabel(r, '평생 지문 풀이와 함께 열기', k)}</button>` : ''}
      ${child ? '' : `<button type="button" class="btn ghost nc-share" data-action="invite-num" data-value="${m.n}">${icon('link')}친구한테 "너는 몇 번이야?" 물어보기</button>`}
      <details class="bn-calc nc-more"><summary>생일 숫자가 뭔가요?</summary><p>${esc(I.more)}</p></details>
      <p class="nc-foot">${esc(child ? I.lineChild : I.line)}</p>
    </section>`;
  }
  /* 숫자 카드 앞 연결 화면: 지문 이야기에서 자연스럽게 넘어오고, 눌러서 직접 여는 순간을 만든다 */
  function numberTeaser(r, b) {
    const sb = solarBirth(r), m = birthMixOf(r, b); if (!sb || !m) return '';
    const child = isChild(r), ds = `${sb.y}${String(sb.m).padStart(2, '0')}${String(sb.d).padStart(2, '0')}`.split('');
    const chip = d => `<span>${d}</span>`;
    return `<section class="card num-teaser">
      <p class="nt-1">지문으로 본 ${nim(r)}${child ? '는' : '은'} <b>${esc(b.name)}</b>이었죠.</p>
      <p class="nt-2">그런데 생일만 알면<br>${child ? '우리 아이가' : nim(r) + '이'} <span class="nt-hl">몇 번 ${child ? '아이' : '사람'}</span>인지<br>나온대요</p>
      <div class="nt-digits" aria-label="생년월일 숫자">${ds.slice(0, 4).map(chip).join('')}<i>·</i>${ds.slice(4, 6).map(chip).join('')}<i>·</i>${ds.slice(6).map(chip).join('')}</div>
      <p class="nt-eq">= <b>?</b> 번</p>
      <p class="nt-why">대만·홍콩에선 MBTI처럼<br>"너 몇 번이야?" 하고 묻는 숫자예요.</p>
      <p class="nt-q">지문이랑 같은 말을 할까요, 전혀 다른 말을 할까요?</p>
      <button type="button" class="btn primary" data-action="num-reveal">${child ? '우리 아이는 몇 번?' : '나는 몇 번?'} 확인하기</button>
    </section>`;
  }
  /* ---------- 구성(九星): 계산은 js/kyusei.js, 여기는 화면만 ---------- */
  const KY = () => (C.numberSystem === 'kyusei' && window.FIL_KYUSEI && C.kyusei ? window.FIL_KYUSEI : null);
  const kyCache = {};
  function kyuseiOf(r) {
    const F = KY(); if (!F || !r || !/^\d{8}$/.test(r.birth || '')) return null;
    const key = `${r.birth}|${r.cal || 's'}|${r.btime || ''}`;
    if (!(key in kyCache)) kyCache[key] = F.calc({ birth: r.birth, cal: r.cal || 's', btime: r.btime || '' });
    const out = kyCache[key]; return out && out.ok ? out : null;
  }
  const hasStar = (r, b) => (KY() ? !!kyuseiOf(r) : !!birthMixOf(r, b));
  const starName = n => (C.kyusei && window.FIL_KYUSEI ? window.FIL_KYUSEI.STARS[n].name : '');
  function starBadge(n, side, sub) {
    const F = window.FIL_KYUSEI, S = F.STARS[n], col = C.kyusei.elColor[S.el] || '#ffe6a3';
    const lab = C.kyusei.labels || {}, top = side === 'BON' ? (lab.honShort || '본명성') : side === 'GET' ? (lab.getShort || '월명성') : side;
    return `<div class="ky-badge" style="--ky:${col}"><small>${esc(top)}</small><strong>${n}</strong><span>${esc(S.name)}</span><em>${esc(S.hanja)} · ${esc(F.EL_KO[S.el])}</em><i>${esc(sub.split(' · ').pop())}</i></div>`;
  }
  /* 첫 장 아래 '이어서 보여 드릴 것' — 무엇이 나오는지 미리 알려 준다 */
  function nextUp(r, b) {
    const star = hasStar(r, b) && KY(), child = isChild(r);
    const items = [['🪞', '겉과 속', '왼손·오른손 엄지가 말하는 두 모습'], ['📊', child ? '타고난 힘' : '타고난 지수', child ? '아이가 타고난 힘 여섯 가지 점수' : '인복부터 촉까지 다섯 가지 점수'],
      ['🔄', '그런데 반전', '장점이 오히려 약점이 되는 순간'], star ? ['🌟', '생년월일로 본 또 다른 모습', '사주와 나의 별(구성기학)이 지문과 겹치는 점 · 다른 점'] : null].filter(Boolean);
    return `<div class="next-up"><small>이어서 무료로 보여 드려요</small><ol>${items.map(([e, t, d]) => `<li><span aria-hidden="true">${e}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol></div>`;
  }
  /* ---------- 3단계 통합 해석: 계산은 js/integrate.js, 단어표는 config.js C.integrate ---------- */
  const kyHon = r => { const ky = kyuseiOf(r); return ky ? (ky.sure ? ky.hon : ky.ambiguous && ky.ambiguous.before.hon === ky.ambiguous.after.hon ? ky.ambiguous.before.hon : null) : null; };
  /* 본명성: 확정이면 그 별, 절기 경계일이라 미정이어도 앞뒤 본명성이 같으면 그 별 */
  function honOf(r) { const ky = kyuseiOf(r); return ky ? (ky.sure ? ky.hon : ky.ambiguous && ky.ambiguous.before.hon === ky.ambiguous.after.hon ? ky.ambiguous.before.hon : null) : null; }
  function integrateOf(r, b) {
    const E = window.FIL_INTEGRATE, I = C.integrate; if (!E || !I || !b) return null;
    const ky = kyuseiOf(r), stem = isChild(r) ? null : sajuIndex(r);
    /* 절기 경계일이라 월명성이 안 정해져도, 본명성이 같으면 본명성만으로 읽는다 */
    const hon = ky ? (ky.sure ? ky.hon : ky.ambiguous && ky.ambiguous.before.hon === ky.ambiguous.after.hon ? ky.ambiguous.before.hon : null) : null;
    return E.integrate({ fp: b.id, stem: stem == null ? null : stem, hon, get: ky && ky.sure ? ky.get : null }, I);
  }
  /* v13.3: 구성기학(나의 별) 상세 풀이와 달마다 흐름은 전체 결제(3,900원)에서만 열려요 */
  const starOpen = r => has(r, 'bundle') || (!isChild(r) && has(r, 'report') && has(r, 'saju') && has(r, 'couple'));
  const integOpen = r => has(r, 'bundle') || (!isChild(r) && has(r, 'report') && has(r, 'saju') && has(r, 'couple'));
  /* 무료 흐름의 '오!' 장면: 세 결과가 똑같이 말한 성향 */
  function togetherSlide(r, b) {
    const res = integrateOf(r, b), I = C.integrate; if (!res || !I) return '';
    const V = I.vocab, child = isChild(r), stem = child ? null : sajuIndex(r), c0 = res.common[0], who = child ? '우리 아이' : nim(r);
    const name = { fp: b.name, saju: stem != null ? I.stemName[stem].slice(0, 2) + ' 일간' : '', kyusei: kyHon(r) ? starName(kyHon(r)) : '' };
    const icons = { fp: '🖐', saju: '✨', kyusei: '🌟' }, sn = sy => I.sysName[sy];
    const all = c0 && c0.systems.length === res.systems.length;
    const odd = c0 && !all ? res.systems.filter(sy => !c0.systems.includes(sy)) : [];
    const oddTag = sy => (res.only[sy] && res.only[sy][0]) || (res.sources[sy] || []).find(t => t !== c0.tag);
    const head = !c0 ? `세 가지가 각자 다른 ${who}를 보여 줘요` : all ? (res.systems.length > 2 ? `세 가지가 모두 똑같이 말한 ${who}` : `${c0.systems.map(sn).join('과 ')}이 똑같이 말한 ${who}`) : `세 가지로 본 ${who}의 핵심`;
    const badge = sy => { const inC = c0 && c0.systems.includes(sy); return `<div class="tg-sys on ${inC ? 'agree' : 'odd'}"><span aria-hidden="true">${icons[sy]}</span><b>${esc(sn(sy))}</b><small>${esc(name[sy] || '')}</small><i>${inC ? icon('check') : '＋'}</i></div>`; };
    const main = c0 ? `<div class="tg-main"><small>${all ? '모두 똑같이 나온 성향' : `${withJosa(c0.systems.map(sn).join(' · '), '이', '가')} 함께 말한 성향`}</small><strong>${esc(V[c0.tag].label)}</strong><p>${esc(V[c0.tag].phrase)}</p>${V[c0.tag].deep ? `<p class="tg-deep">${key14(V[c0.tag].deep)}</p>` : ''}</div>` : '';
    const twist = odd.map(sy => { const t = oddTag(sy); return t ? `<div class="tg-twist"><small>그런데 ${esc(sn(sy))}${sy === 'kyusei' ? '은' : '는'} 다른 면을 하나 더 알려 줘요</small><p>${integOpen(r) ? `<b>${esc(V[t].phrase)}</b>` : veil(V[t].phrase)}</p><em>${integOpen(r) ? `${esc(sn(sy))}로 보면 ${esc(V[t].label)}이 더 또렷해요` : `${esc(c0 ? V[c0.tag].label : '')}만으로는 안 보이는 ${who}의 반전 · 전체 결제(${won(priceOf('bundle'))}) 후 열려요`}</em></div>` : ''; }).join('');
    const none = !c0 ? `<ul class="tg-each">${res.systems.map(sy => { const t = (res.sources[sy] || [])[0]; return t ? `<li><span aria-hidden="true">${icons[sy]}</span><div><small>${esc(sn(sy))} · ${esc(name[sy] || '')}</small><p>${esc(V[t].phrase)}</p></div></li>` : ''; }).join('')}</ul><p class="tg-deep tg-none">겹치는 게 없다는 건 한 가지로 설명되지 않는 입체적인 타입이라는 뜻이에요.</p>` : '';
    return `<section class="card tg-card">
      <p class="tg-eyebrow">🧩 ${esc(who)}, 세 가지로 한 번에</p>
      <h2 class="tg-h">${esc(head)}</h2>
      <div class="tg-row">${res.systems.map(badge).join('')}</div>
      ${main}${twist}${none}
      ${(() => { const hideT = integOpen(r) ? [] : odd.map(oddTag).filter(Boolean);
        return `<div class="ig-core"><small>${esc(who)} 핵심 키워드</small><div>${res.core.map(t => hideT.includes(t) ? `<span class="kw-lock">${icon('lock')}?</span>` : `<span>${esc(V[t].label)}</span>`).join('')}</div></div>`; })()}
      ${res.common.length > 1 ? `<p class="tg-more">${icon('lock')}함께 말하는 성향 ${res.common.length - 1}가지와 활용 팁은 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요</p>` : ''}
      <button type="button" class="btn secondary nc-save" data-action="save-together">${icon('download')}이 결과 카드로 저장</button>
    </section>`;
  }
  /* v12.54: 공유 카드 '내가 몰랐던 나' — 엄지·검지 4개로 본 겉과 속, 말과 결정, 몰랐던 성향 */
  /* v13.0: 공유 카드 '2027 나의 흐름' — 올해 테마(사주 키워드 · 내 별 자리)와 달마다의 결. 결제 전에는 개수만, 결제 후에는 달까지 */
  async function drawFlowCard(r) {
    const D = flowData(r); if (!D) throw new Error('flow');
    const { fl, km, open } = D, child = isChild(r);
    await fontsReady();
    const W = 1080, H = 1920, P = 80, CW = W - 2 * P, { g, text, fit, round, wrap, toBlob } = canvasKit(W, H);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 520, 40, W / 2, 520, 760); glow.addColorStop(0, '#ffd45e33'); glow.addColorStop(1, '#27315b00'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', W / 2, 150, 30, '#ffd45e', 700, 'center');
    text(`${km.year} 나의 흐름`, W / 2, 280, 72, '#FFFFFF', 900, 'center');
    const th = `${km.P.name} 자리 · ${km.P.theme}`;
    text('올해 내 별의 자리', W / 2, 400, 34, '#ffe6a3', 700, 'center');
    text(th, W / 2, 490, fit(th, 64, 900, CW), '#ffd45e', 900, 'center');
    if (fl.free) { text('사주로 본 올해', W / 2, 590, 34, '#ffe6a3', 700, 'center'); text(fl.free, W / 2, 660, fit(fl.free, 52, 850, CW), '#FFFFFF', 850, 'center'); }
    const up = new Set(km.up.map(x => x.i)), care = new Set(km.care.map(x => x.i)), cols = 6, cw = (CW - 5 * 16) / cols;
    km.ML.slice(0, 12).forEach((x, i) => { const row = Math.floor(i / cols), col = i % cols, x0 = P + col * (cw + 16), y0 = 760 + row * 190, show = open || i < 2;
      round(x0, y0, cw, 170, 24); g.fillStyle = show && up.has(i) ? '#65565e' : '#36427a'; g.fill();
      if (show && up.has(i)) { g.lineWidth = 3; g.strokeStyle = '#ffd45e'; g.stroke(); }
      text(`${Number(String(x.from).split('/')[0])}월`, x0 + cw / 2, y0 + 66, 34, '#f7efe9', 750, 'center');
      text(show ? (up.has(i) ? '▲' : care.has(i) ? '쉼' : '·') : '?', x0 + cw / 2, y0 + 132, show && up.has(i) ? 44 : 38, show && up.has(i) ? '#ffd45e' : '#dccfcb', 850, 'center'); });
    const sum = `힘이 실리는 달 ${km.up.length}번 · 쉬어 갈 달 ${km.care.length}번`;
    text(sum, W / 2, 1180, fit(sum, 44, 800, CW), '#FFFFFF', 800, 'center');
    if (!open) wrap('어느 달인지는 결과 안에서 열려요', W / 2, 1250, 34, '#ffe6a3', 600, CW, 48, 'center', 1);
    const by = H - 330; round(P, by, CW, 160, 32); g.fillStyle = '#4b5377'; g.fill();
    const q = child ? '우리 아이의 2027년은 어떤 해일까?' : '너의 2027년은 어떤 해야?';
    text(q, W / 2, by + 98, fit(q, 44, 750, CW - 40), '#FFFFFF', 750, 'center');
    text('사주 · 구성기학 전통 해석을 활용한 참고 콘텐츠', W / 2, H - 80, 26, '#b9aaab', 400, 'center');
    return toBlob();
  }
  async function drawHiddenCard(r) {
    const a = type(r.fingers.L1), b = type(r.fingers.R1), c = type(r.fingers.L2), d = type(r.fingers.R2), X = fourOf(r);
    if (!a || !b || !c || !d || !X || !has(r, 'report')) throw new Error('hidden');
    const D = deepOf(r, a, b), hid = D && D.items ? (D.items.find(x => x.k === 'hidden') || {}).text || '' : '', child = isChild(r);
    await fontsReady();
    const W = 1080, H = 1920, P = 80, CW = W - 2 * P, { g, text, fit, round, wrap, toBlob } = canvasKit(W, H);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 560, 40, W / 2, 560, 760); glow.addColorStop(0, '#ffd45e33'); glow.addColorStop(1, '#27315b00'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', W / 2, 150, 30, '#ffd45e', 700, 'center');
    const diffOut = a.id !== b.id, h = diffOut ? (child ? '우리 아이 겉과 속은 생각보다 달랐어요' : '내 겉과 속은 생각보다 달랐다') : (child ? '검지까지 보니 드러난 우리 아이' : '검지까지 보니 드러난 나');
    text(h, W / 2, 270, fit(h, 62, 850, CW), '#FFFFFF', 850, 'center');
    const half = (CW - 30) / 2;
    [['겉으로 보이는 나', X.outerNick, P], ['속에 있는 나', X.innerNick, P + half + 30]].forEach(([l, v, x]) => {
      round(x, 340, half, 190, 32); g.fillStyle = '#4b5377'; g.fill();
      text(l, x + half / 2, 400, 32, '#ffe6a3', 700, 'center'); text(v, x + half / 2, 480, fit(v, 52, 850, half - 30), '#ffd45e', 850, 'center'); });
    /* v12.55: 가장 큰 반전 한 가지 — 겉과 속이 다르면 그 차이, 같으면 말할 때와 정할 때의 차이 */
    const IX = (C.fingerRules && C.fingerRules.index) || {}, l2 = ((IX.L2 || {}).text || {})[c.id] || '', r2 = ((IX.R2 || {}).text || {})[d.id] || '';
    const flip = diffOut ? `겉은 ${a.name}, 속은 ${b.name}. ${child ? '친구들 앞에서는' : '사람들 앞에서는'} ${l2} ${child ? '혼자 고를 때는' : '혼자 정할 때는'} ${r2}` : `${child ? '친구들 앞에서는' : '사람들 앞에서는'} ${l2} 그런데 ${child ? '혼자 고를 때는' : '혼자 정할 때는'} ${r2}`;
    text('가장 큰 반전', W / 2, 600, 32, '#FFD98A', 750, 'center');
    wrap(flip, W / 2, 655, 36, '#FFFFFF', 700, CW - 20, 52, 'center', 2);
    const rows = [['보여지는 나 · 왼손 엄지', a], ['타고난 나 · 오른손 엄지', b], ['말할 때 · 왼손 검지', c], ['정할 때 · 오른손 검지', d]];
    rows.forEach(([l, t], i) => { const y = 760 + i * 108; round(P, y, CW, 92, 26); g.fillStyle = i > 1 ? '#65565e' : '#36427a'; g.fill();
      text(l, P + 36, y + 58, 34, '#f7efe9', 700, 'left'); text(t.name, W - P - 36, y + 60, 40, i > 1 ? '#ffd45e' : '#FFFFFF', 850, 'right'); });
    if (hid) { const y0 = 1250; text('내가 몰랐던 성향', W / 2, y0, 34, '#FFD98A', 750, 'center');
      wrap(hid, W / 2, y0 + 70, 40, '#FFFFFF', 750, CW - 40, 60, 'center', 3); }
    const tags = (tagsOf(a, b, r) || []).slice(0, 3).join('  ');
    if (tags) text(tags, W / 2, H - 420, fit(tags, 40, 750, CW), '#f7efe9', 750, 'center');
    const by = H - 330; round(P, by, CW, 160, 32); g.fillStyle = '#4b5377'; g.fill();
    const q = child ? '우리 아이는 검지가 어떻게 나왔을까?' : '너는 검지가 뭐로 나와? 우리 비교해 보자';
    text(q, W / 2, by + 98, fit(q, 44, 750, CW - 40), '#FFFFFF', 750, 'center');
    text('지문 유형 분석 모델에 따른 해석 · 자기 이해 참고 콘텐츠', W / 2, H - 80, 26, '#b9aaab', 400, 'center');
    return toBlob();
  }
  async function drawTogetherCard(r) {
    const b = type(r.fingers.R1), res = integrateOf(r, b), I = C.integrate, T = C.together || {}; if (!res) throw new Error('together');
    const V = I.vocab, c0 = res.common[0], child = isChild(r), ky = kyuseiOf(r), stem = child ? null : sajuIndex(r);
    await fontsReady();
    const W = 1080, H = 1920, P = 80, CW = W - 2 * P, { g, text, fit, round, toBlob } = canvasKit(W, H);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 700, 40, W / 2, 700, 760); glow.addColorStop(0, '#3C4F9E66'); glow.addColorStop(1, '#27315b00'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', W / 2, 150, 30, '#ffd45e', 700, 'center');
    const h = !c0 ? '세 가지가 각자 보여 준 나' : c0.systems.length === res.systems.length ? (res.systems.length > 2 ? '세 가지가 모두 똑같이 말했어요' : '두 가지가 똑같이 말했어요') : '세 가지로 본 나의 핵심';
    text(h, W / 2, 290, fit(h, 60, 850, CW), '#FFFFFF', 850, 'center');
    const nm = { fp: `지문 · ${b.name}`, saju: stem != null ? `사주 · ${I.stemName[stem].slice(0, 2)} 일간` : '사주', kyusei: kyHon(r) ? `별 · ${starName(kyHon(r))}` : '별' };
    res.systems.forEach((sy, i) => { const y = 400 + i * 120, on = c0 && c0.systems.includes(sy);
      round(P, y, CW, 96, 28); g.fillStyle = '#4b5377'; g.fill(); g.lineWidth = 3; g.strokeStyle = on ? '#ffd45e88' : '#FFD98A66'; g.stroke();
      text(nm[sy], P + 40, y + 62, 40, '#FFFFFF', 750, 'left'); text(on ? '✓' : '＋ 반전 하나', W - P - (on ? 50 : 120), y + 64, on ? 44 : 32, on ? '#ffd45e' : '#FFD98A', 800, 'center'); });
    if (c0) { const y0 = 400 + res.systems.length * 120 + 80;
      text('똑같이 나온 성향', W / 2, y0, 34, '#ffe6a3', 700, 'center');
      text(V[c0.tag].label, W / 2, y0 + 150, fit(V[c0.tag].label, 150, 900, CW), '#ffd45e', 900, 'center');
      text(V[c0.tag].phrase, W / 2, y0 + 250, fit(V[c0.tag].phrase, 46, 700, CW), '#FFFFFF', 700, 'center'); }
    /* v12.54: 실제로 똑같이 나온 것만 '똑같이'로, 나머지는 '다르게 나온 점'으로 따로 보여 줌 */
    const diffs = res.systems.filter(sy => !(c0 && c0.systems.includes(sy)) && res.only[sy] && res.only[sy][0]).slice(0, 2);
    if (diffs.length) { const yd = c0 ? 400 + res.systems.length * 120 + 420 : 400 + res.systems.length * 120 + 90;
      text('다르게 나온 점', W / 2, yd, 34, '#FFD98A', 700, 'center');
      diffs.forEach((sy, i) => { const t = res.only[sy][0], line = `${I.sysName[sy]}에서만 보인 면 · ${V[t].label}`; text(line, W / 2, yd + 70 + i * 66, fit(line, 42, 750, CW), '#FFFFFF', 750, 'center'); }); }
    const kw = res.core.map(t => '#' + V[t].label.replace(/\s/g, '')).join('  ');
    text(kw, W / 2, H - 470, fit(kw, 44, 750, CW), '#f7efe9', 750, 'center');
    const by = H - 330; round(P, by, CW, 160, 32); g.fillStyle = '#4b5377'; g.fill();
    const q = T.q || '너는 뭐가 똑같이 나왔어?'; text(q, W / 2, by + 98, fit(q, 44, 750, CW - 40), '#FFFFFF', 750, 'center');
    text('전통 해석을 활용한 자기 이해 참고 콘텐츠', W / 2, H - 80, 26, '#b9aaab', 400, 'center');
    return toBlob();
  }
  function integratedCard(r, b, story) {
    const I = C.integrate; if (!I) return '';
    const res = integrateOf(r, b), child = isChild(r);
    if (!res) return /^\d{8}$/.test(r.birth || '') ? '' : `<section class="card ig-card"><p class="ig-h">🧩 ${child ? '지문과 나의 별로 함께 읽기' : '지문 · 사주 · 나의 별 함께 읽기'}</p><p class="ig-sub">생년월일을 넣으면 세 가지 결과가 공통으로 말하는 나를 이어서 읽어 드려요.</p><button type="button" class="btn secondary" data-action="tab" data-value="saju">생년월일 넣기</button></section>`;
    const V = I.vocab, open = integOpen(r), ky = kyuseiOf(r), stem = child ? null : sajuIndex(r);
    const who = { fp: `지문 ${b.name}`, saju: stem != null ? `사주 ${I.stemName[stem]} 일간` : '사주', kyusei: ky && ky.sure ? `구성기학 ${starName(ky.hon)}·${starName(ky.get)}` : kyHon(r) ? `구성기학 ${starName(kyHon(r))}` : '구성기학' };
    const sysLine = ss => ss.map(x => esc(who[x])).join(' · ');
    const first = res.common[0];
    const deepOf = t => V[t].deep || '', cutDeep = t => { const d = deepOf(t), i = d.indexOf(', '); return i > 0 ? [d.slice(0, i + 1), d.slice(i + 2)] : [d, '']; };
    const commonRows = res.common.map((c, i) => { const [d1, d2] = cutDeep(c.tag);
      return `<li><p><b>${esc(V[c.tag].phrase)}</b></p><small>${sysLine(c.systems)}${c.systems.length === res.systems.length && res.systems.length > 2 ? ' · 세 가지 모두' : ''}</small>${d1 ? `<p class="ig-deep">${open || i === 0 ? esc(deepOf(c.tag)) : `${esc(d1)} ${veil(d2)}`}</p>` : ''}</li>`; }).join('');
    const onlyRows = res.systems.map((sy, i) => { const t = res.only[sy] && res.only[sy][0]; return t ? `<li class="${!open && i > 0 ? 'ig-blur' : ''}"><small>${esc(I.sysName[sy])}에서만 보이는 면</small>${!open && i > 0 ? veilP(V[t].phrase) : `<p>${esc(V[t].phrase)}</p>`}</li>` : ''; }).join('');
    const tips = res.core.map(t => `<li>${icon('check')}<span><b>${esc(V[t].label)}</b> ${esc(child ? V[t].childTip : V[t].tip)}</span></li>`).join('');
    const care = res.core[0] ? V[res.core[0]].care : '';
    const lockBlock = html => open ? html : `<div class="ig-locked">${veilP('x'.repeat(60))}${veilP('x'.repeat(40))}</div>`;
    return `<section class="card ig-card">
      <p class="ig-h">🧩 ${child ? '지문과 나의 별이 함께 말하는 우리 아이' : '세 가지가 함께 말하는 나'}</p>
      <p class="ig-sub">${esc((child ? I.subChild : I.subAdult) || '').replace('{name}', esc(child ? nim(r) : nim(r)))}</p>
      <div class="ig-core"><small>핵심 키워드</small><div>${res.core.map(t => `<span>${esc(V[t].label)}</span>`).join('')}</div></div>
      ${res.common.length ? `<p class="ig-t">함께 말하는 성향 ${res.common.length}가지</p><ul class="ig-common">${commonRows}</ul>` : `<p class="ig-sub">세 체계가 겹치는 단어는 없지만, 관점마다 다른 면이 또렷하게 보여요.</p>`}
      ${onlyRows ? `<p class="ig-t">관점마다 다르게 보이는 나</p><ul class="ig-only">${onlyRows}</ul>` : ''}
      <p class="ig-t">이렇게 활용해 보세요</p>${lockBlock(`<ul class="ig-tips">${tips}</ul>`)}
      ${care ? `<p class="ig-t">주의해서 볼 부분</p>${lockBlock(`<p class="ig-care">${esc(care)}</p>`)}` : ''}
      ${open ? '' : `<p class="ky-more">${icon('lock')}통합 해석 전체는 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요 · 지문 풀이 결제(${won(priceOf('report'))})에는 들어 있지 않아요</p>${!story && payReady(r) ? `<button type="button" class="btn primary" data-action="pay" data-value="bundle">${icon('lock')}${won(priceOf('bundle'))} 결제하고 전부 열기</button>` : ''}`}
      <p class="ig-note">${esc(I.note)}</p>
    </section>`;
  }
  function monthlyCard(r) {
    if (!C.monthlyReady && !has(r, 'monthly')) return '';   // v15: 자동결제 계약과 해지 처리가 끝나기 전에는 구독 상품을 보이지 않는다
    const P = C.products && C.products.monthly, M = C.monthlyInfo; if (!P || !M || isChild(r)) return '';
    if (has(r, 'monthly')) return `<section class="card mo-card done"><p class="mo-t">✅ 매달 1일 흐름 카톡 ${P.cycle === 'month' ? '구독' : '신청'} 완료</p><p>${C.saju ? C.saju.year : 2027}년 1월부터 매달 1일에 보내 드려요.</p>${r.channel ? '' : `<p class="mo-need">${esc(M.need)}</p>${kakaoBtn()}`}</section>`;
    const paid = ['report', 'saju', 'couple', 'guest'].some(k => has(r, k)); if (!paid) return '';
    return `<section class="card mo-card"><p class="mo-badge">마지막으로 하나 더</p><p class="mo-t">📩 ${esc(M.title)}</p>
      <ul>${M.rows.map(x => `<li>${icon('check')}${esc(x)}</li>`).join('')}</ul><p class="mo-sample">${esc(M.sample)}</p>
      <button type="button" class="btn primary" data-action="pay-monthly">${P.cycle === 'month' ? `매달 흐름 카톡으로 받기 · 월 ${won(priceOf('monthly'))}` : `${C.saju ? C.saju.year : 2027}년 12개월 받기 · ${won(priceOf('monthly'))}`}</button>
      ${P.cycle === 'month' && M.billing ? `<p class="mo-bill">${esc(M.billing)}</p>` : ''}
      <p class="mo-need">${esc(M.need)}</p></section>`;
  }
  function starTeaser(r, b) {
    const K = C.kyusei.intro, child = isChild(r), grid = [4, 9, 2, 3, 5, 7, 8, 1, 6];
    return `<section class="card num-teaser ky-teaser">
      <p class="nt-1">지문으로 본 ${nim(r)}${child ? '는' : '은'} <b>${esc(b.name)}</b>이었죠.</p>
      <p class="nt-2">${K.tease}</p>
      <div class="ky-grid" aria-hidden="true">${grid.map(n => `<span>${n}</span>`).join('')}</div>
      <p class="nt-eq">태어난 해의 별 <b>?</b> · 태어난 달의 별 <b>?</b></p>
      <p class="nt-why">${esc(K.why)}</p>
      <p class="nt-q">${esc(K.q2)}</p>
      <button type="button" class="btn primary" data-action="num-reveal">${child ? '우리 아이 별 확인하기' : '내 별 확인하기'}</button>
    </section>`;
  }
  function starCard(r, b, story) {
    const F = KY(), k = kyuseiOf(r); if (!F || !k) return '';
    const K = C.kyusei, child = isChild(r), side = child ? 'child' : 'adult';
    const head = `<p class="nc-q">✨ ${child ? `${nim(r)}의 별` : `${nim(r)}의 별`}</p>`;
    const foot = `${K.source ? `<p class="ky-src">${esc(K.source)}</p>` : ''}<details class="bn-calc nc-more"><summary>구성기학이 뭔가요?</summary><p>${esc(K.intro.body)}</p>${K.guide ? `<ul class="ky-guide">${K.guide.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ul>` : ''}<p>${esc(K.intro.more)}</p></details>`;
    const lunarLine = r.cal && r.cal !== 's' ? `<li>음력 ${r.birth.slice(0, 4)}-${r.birth.slice(4, 6)}-${r.birth.slice(6)}${r.cal === 'll' ? '(윤달)' : ''} → 양력 ${k.basis.solar} (한국천문연구원 기준)</li>` : '';
    if (!k.sure) {
      const A = k.ambiguous, t = `${String(A.at.h).padStart(2, '0')}:${String(A.at.mi).padStart(2, '0')}`;
      return `<section class="card num-card ky-card">${head}
        <div class="ky-warn"><b>${esc(A.jieName)}이 바뀌는 날에 태어났어요</b><p>이날 ${t}에 절기가 바뀌어서, 태어난 시간에 따라 별이 달라져요. 시간을 모르면 정하지 않고 두 가지를 모두 보여 드려요.</p>
          <ul><li><small>${t} 전에 태어났다면</small>본명성 ${A.before.hon} ${esc(starName(A.before.hon))} · 월명성 ${A.before.get} ${esc(starName(A.before.get))}</li>
          <li><small>${t} 이후에 태어났다면</small>본명성 ${A.after.hon} ${esc(starName(A.after.hon))} · 월명성 ${A.after.get} ${esc(starName(A.after.get))}</li></ul></div>
        <form class="ky-time" id="btime-form" novalidate><label><span>태어난 시간을 알면 넣어 주세요</span><input name="btime" type="time" required></label><button type="button" class="btn secondary" data-action="save-btime">이 시간으로 확인하기</button></form>
        <ul class="ky-basis">${lunarLine}<li>절기 시각은 천문 계산값을 한국 표준시로 바꿔 비교해요.</li></ul>${foot}</section>`;
    }
    const H = K.star[k.hon], G = K.star[k.get], rel = F.relation(F.STARS[k.hon].el, F.STARS[k.get].el), open = starOpen(r);
    const kk = 'bundle', D = H[side];
    /* v12.44: 칸마다 보는 별을 나눠요 — 어른: 바탕·관계·연애·강점·보완은 본명성, 일·결정·지칠 때는 월명성(행동)
       아이: 어릴 때는 월명성 성격이 먼저 드러난다고 보는 구성기학 해석에 따라 월명성 중심, 본명성은 '자라면서 드러날 바탕' */
    const GD = G[side];
    const rows = child ? [[`월명성 ${starName(k.get)} · 지금 드러나는 모습`, GD.core], [`본명성 ${starName(k.hon)} · 자라면서 드러날 바탕`, k.hon === k.get ? '' : D.core], ['새로운 환경에서는', GD.newp]].filter(x => x[1])
      : [[`본명성 ${starName(k.hon)} · 타고난 바탕`, D.core], [`월명성 ${starName(k.get)} · 행동과 첫인상`, G.act]].filter(x => x[1]);
    const lock = child ? [['놀이와 배움', GD.play], ['이렇게 말해 주세요', GD.talk], ['감정 표현', GD.feel], ['지칠 때 보내는 신호', GD.signal]].filter(x => x[1])
      : [['사람 관계', D.people], ['일하는 스타일', GD.work], ['결정하는 방식', GD.decide], ['연애·가까운 관계', D.love], ['강점', D.strong], ['보완할 점', D.care], ['지칠 때 반응', GD.stress]].filter(x => x[1]);
    const gridHtml = `<div class="ky-map"><small>아홉 별 한눈에 · 낙서(洛書) 숫자판</small><div class="ky-grid ky-grid-me">${[4, 9, 2, 3, 5, 7, 8, 1, 6].map(n => `<span class="${n === k.hon ? 'me-h' : ''} ${n === k.get ? 'me-g' : ''}"><b>${n}</b><i>${esc(F.STARS[n].name.slice(0, 2))}</i></span>`).join('')}</div><p><span class="kd kd-h"></span>본명성 <span class="kd kd-g"></span>월명성</p></div>`;
    const guideHtml = K.guide ? `<ul class="ky-guide">${K.guide.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ul>` : '';
    const inv = !child && invOf(r), fr = inv && inv.ks && F.STARS[inv.ks] ? inv.ks : null;
    const pair = fr ? (() => { const who = inv.n ? `${esc(inv.n)}님` : '보낸 사람', line = fr === k.hon ? K.pairFriend.sameStar : K.pairFriend[F.relation(F.STARS[fr].el, F.STARS[k.hon].el)];
      return `<div class="nc-pair"><small>${who}과 본명성 비교</small><div class="np-row"><span><b>${fr}</b>${who}</span><i>·</i><span><b>${k.hon}</b>나</span></div><p>${esc(starName(fr))} × ${esc(starName(k.hon))}<br>${esc(line || '')}</p>
        ${inv.f && isGuest(r) ? `<button type="button" class="btn primary nc-reply" data-action="reply-invite">${icon('link')}${who}에게 내 별도 보내 주기 <small>무료</small></button>` : ''}</div>`; })() : '';
    const lich = F.lichunKr(k.kyear);
    return `<section class="card num-card ky-card">${head}
      <div class="ky-pair">${starBadge(k.hon, 'BON', C.kyusei.labels.hon)}${starBadge(k.get, 'GET', C.kyusei.labels.get)}</div>
      <div class="nc-mix"><small>${esc(H.kw)} × ${esc(G.kw)}</small><p>본명성으로 보면 ${esc(H.inner)}을 지녔고, 월명성으로 보면 ${esc(G.outer)}으로 보여요.</p><p class="ky-rel">${esc(K.pairInner[rel] || '')}</p></div>
      ${gridHtml}
      <p class="nc-h">${esc(starName(k.hon))} × ${esc(starName(k.get))}${child ? ' 아이' : ''}의 기본 성향 <small class="ky-free">무료</small></p>
      <ul class="ky-rows">${rows.map(([t, v]) => `<li><small>${t}</small><p>${esc(v)}</p></li>`).join('')}</ul>
      ${open ? '' : `<p class="ky-more">${icon('lock')}두 별 상세 풀이 ${lock.length}가지는 전체 결제(${won(priceOf('bundle'))}) 후 볼 수 있어요</p>`}
      <div class="nc-lock ${open ? '' : 'locked'}">${lock.map(([t, v]) => `<small>${icon(open ? 'check' : 'lock')}${t}</small>${open ? `<p>${esc(v)}</p>` : veilP(v)}`).join('')}</div>
      ${open || inStory ? '' : payReady(r) ? `<button type="button" class="btn secondary rd-btn" data-action="pay" data-value="${kk}">${icon('lock')}전체 결제로 나의 별 모두 열기 · ${won(priceOf('bundle'))}</button>` : ''}
      ${pair}
      <button type="button" class="btn secondary nc-save" data-action="save-star">${icon('download')}내 별 카드 저장</button>
      ${child ? '' : `<button type="button" class="btn ghost nc-share" data-action="invite-num" data-value="${k.hon}">${icon('link')}친구한테 "너는 무슨 별이야?" 물어보기</button>`}
      <details class="bn-calc"><summary>내 별은 이렇게 나왔어요</summary><ul class="ky-basis">${lunarLine}
        <li>양력 ${k.basis.solar}${k.basis.time ? ' ' + k.basis.time : ''} 출생</li>
        <li>${k.kyear}년 입춘(${lich}) 이후 → ${k.kyear}년의 별: ${k.hon} ${esc(starName(k.hon))}</li>
        <li>${esc(k.jieName)}(${k.jieAt})부터 다음 절기 전까지 → 이달의 별: ${k.get} ${esc(starName(k.get))}</li>
        <li>절기 시각은 천문 계산값을 한국 표준시로 바꿔 비교해요.</li></ul></details>
      ${k.caution ? `<p class="ky-caution">⚠️ ${esc(k.caution)}</p>` : ''}
      ${foot}
    </section>`;
  }
  /* 지문 · 생일 숫자 · 사주를 하나로: '○○님을 한 줄로' */
  function oneLine(r, a, b) {
    const nk = nickOf(a, b), m = birthMixOf(r, b), st = !isChild(r) && sajuOf(r), S = C.saju;
    let kw = '';
    if (st && S) { const YI = yearInfo(), fl = (S.flowByRel && S.flowByRel[relOfEl(st.el, YI.el)]) || S.flow[st.el] || {}; kw = fl.free || ''; }
    if (!nk) return '';
    const ky = kyuseiOf(r), kyRow = ky && ky.sure ? ['🌟', '나의 별', `본명성 ${starName(ky.hon)} · 월명성 ${starName(ky.get)}`] : null;
    const rows = [['🖐', '지문', nk], kyRow || (m ? ['🔢', `생일 숫자 ${m.n}`, m.title] : null), kw ? ['✨', `${S.year} 사주`, kw] : null].filter(Boolean);
    return `<div class="one-line"><small>🧩 ${withJosa(nim(r), "을", "를")} 한 줄로</small><ul>${rows.map(([e, k, t]) => `<li><span aria-hidden="true">${e}</span><b>${esc(k)}</b><em>${esc(t)}</em></li>`).join('')}</ul></div>`;
  }
  /* 친구와 생일 숫자 비교 (받은 링크에 상대 숫자가 있을 때) */
  function pairNumRow(r, n) {
    const inv = invOf(r); if (!inv || !inv.bn || isChild(r) || !C.pairNum) return '';
    const sum = digitSum(String(inv.bn + n)), line = inv.bn === n ? C.pairNum.same : C.pairNum[sum];
    const who = inv.n ? `${esc(inv.n)}님` : '보낸 사람';
    return `<div class="nc-pair"><small>${who}과 비교해 보면</small><div class="np-row"><span><b>${inv.bn}</b>${who}</span><i>+</i><span><b>${n}</b>나</span><i>=</i><span class="np-us"><b>${inv.bn === n ? n : sum}</b>우리 숫자</span></div><p>${esc(line || '')}</p></div>`;
  }
  function birthMixStrip(r, b) {
    const m = birthMixOf(r, b); if (!m) return '';
    return `<div class="bn-mix"><span class="bn-n">${m.n}</span><div><small>타고난 지문 ${esc(b.name)} × 생일 숫자 ${m.n}</small><p>${esc(m.title)}</p>
      ${m.tip ? `<p class="bn-tip">부모 팁 · ${esc(m.tip)}</p>` : ''}
      <details class="bn-calc"><summary>내 숫자는 이렇게 나왔어요</summary><p>${m.steps.map(esc).join(' → ')}</p><small>${esc((C.birthNumCalc && C.birthNumCalc.label) || '')}</small></details></div></div>`;
  }
  /* v12.42: '한눈에 보는 나'·'맛보기'의 기준 — 검지 전엔 엄지 2개(왼손 엄지가 중심), 검지 후엔 네 손가락 중심·보조 유형 */
  function sumBasis(r, a, b) {
    const x = has(r, 'report') ? fourOf(r) : null;
    if (x && x.story) return { main: type(x.main) || a, sub: x.sub ? type(x.sub) : null, gap: x.story.gap, four: x };
    const gap = a.id === b.id ? 'same' : a.group && a.group === b.group ? 'kin' : 'diff';
    return { main: a, sub: a.id === b.id ? null : b, gap, four: null };
  }
  const dot = t => { t = String(t || '').trim(); return !t || /[.!?…)」"']$/.test(t) ? t : `${t}.`; };
  const join2 = (x, y) => { x = String(x || '').trim(); if (!y) return dot(x); return /[요다.!?]$/.test(x) ? `${dot(x)} ${y}` : `${x}, ${y}`; };
  function sumRows(r, a, b) {
    const child = isChild(r), aud = child ? 'child' : 'adult', SR = C.summaryRules || {}, B = sumBasis(r, a, b), m = B.main, fm = forMeOf(m);
    const add = B.sub && C.fingerRules && C.fingerRules.story ? C.fingerRules.story.add[B.sub.id] : '';
    const addLine = add && SR.addLine ? SR.addLine[aud].replace('{sub}', B.sub.name).replace('{add}', add).replace('{i}', withJosa(add, '이', '가').slice(add.length)) : '';
    const S = radarSet(r), top = S ? S.mix.map((v, i) => i).sort((x, y) => S.mix[y] - S.mix[x] || x - y)[0] : null;
    const use = S && SR.useTip ? SR.useTip[aud][S.R.axes[top].id] : '';
    const care = `${dot(cauOf(r, m))} ${(SR.gapCare && SR.gapCare[aud][B.gap]) || ''}`.trim();
    const rows = [['💪', child ? '빛나는 강점' : '타고난 강점', join2(strOf(r, m), addLine)], ['💡', child ? '오늘 바로 써 보기' : '내 강점 쓰는 법', use || (m.tips && m.tips.rest) || ''], ['⚠️', child ? '이럴 땐 살펴 주세요' : '이것만 조심', care]].filter(x => x[2]);
    let extra;
    if (child) { const P = C.parenting && C.parenting[m.id]; extra = [['🗣', '설명할 때는 이렇게', P && P.explain], ['🎈', '같이 놀 때는', P && P.play]]; }
    else {
      const ml = (m.match || []).map(type).filter(Boolean).map(t => t.name), E = earnRank(r, a, b);
      extra = [['💘', '나랑 잘 맞는 사람', fm ? `${dot(fm.loveWho)}${ml.length && SR.matchLine ? ` ${SR.matchLine.replace('{list}', ml.join('·')).replace('과 잘', `${withJosa(ml.join('·'), '과', '와').slice(ml.join('·').length)} 잘`)}` : ''}` : ''],
        ['💼', '일이 잘 풀리는 곳', E && E[0] ? `${E[0].name} · ${E[0].desc}` : fm && fm.work],
        ['🎯', '지금 해 보면 좋은 한 가지', (B.four && B.four.tip) || (fm && fm.must)]];
    }
    return { B, rows, extra: extra.filter(x => x[2]) };
  }
  function summaryCard(r, a, b) {
    const child = isChild(r), X = sumRows(r, a, b), SR = C.summaryRules || {};
    return `<section class="card sum-card">
      <p class="rd-eyebrow">한눈에 보는 ${child ? '우리 아이' : nim(r)}</p>
      <h2>${esc(X.B.main.name)} <small>${esc(SR.basis ? SR.basis[X.B.four ? 'four' : 'thumb'] : '')}</small></h2>
      <ul class="sum-rows">${X.rows.map(([e, k, t]) => `<li><span aria-hidden="true">${e}</span><div><small>${k}</small><p>${key14(t)}</p></div></li>`).join('')}</ul>
      ${birthNumRow(r, b)}
      ${C.lensRoles && C.showBirthNum ? `<p class="lens-roles">${esc(child ? C.lensRoles.child : C.lensRoles.adult)}</p>` : ''}
    </section>`;
  }
  /* v13.4: 우리 아이 모드 첫 화면 — 부모가 아이를 이해하는 데서 시작해 대면검사까지 이어지게 */
  function kidFirst(r, b) {
    if (!isChild(r)) return '';
    const k = KY() && kyuseiOf(r), KC = k && k.sure && C.kyusei.star[k.hon] && C.kyusei.star[k.hon].child, P = C.parenting && b && C.parenting[b.id], KF = C.kidFirst || {};
    const rows = [[icon('chat'), '이렇게 말해 보세요', KC && KC.talk], [icon('eye'), '힘들 때 보내는 신호', KC && KC.signal], [icon('bulb'), '설명해 줄 때', P && P.explain]].filter(x => x[2]);
    if (!rows.length) return '';
    return `<section class="card kid-first">
      <p class="rd-eyebrow">${esc(KF.eyebrow || '부모님께')}</p>
      <h2>${KF.title || '아이를 바꾸려고 하기 전에,<br>아이를 이해하는 것부터'}</h2>
      <ul class="sum-rows">${rows.map(([ic, t, x]) => `<li><span aria-hidden="true">${ic}</span><div><small>${esc(t)}</small><p>${esc(x)}</p></div></li>`).join('')}</ul>
      ${resultTabs(r, false).some(x => x[0] === 'offline') ? `<button type="button" class="btn secondary" data-action="tab" data-value="offline">${icon('people')}${esc(KF.offline || '전문가에게 열 손가락 모두 확인받기')}</button>` : ''}
      <p class="fine-print">아이를 판단하는 게 아니라, 대화를 시작하는 참고 자료예요.</p>
    </section>`;
  }
  function parentCard(r, b) {
    const P = C.parenting && C.parenting[b.id]; if (!P || !isChild(r)) return '';
    const open = has(r, 'report'), k = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    const rows = [['💬', '설명해 줄 때', P.explain], ['🛑', '혼낼 때', P.scold], ['🫂', '속상해할 때', P.upset], ['🎲', '같이 하면 좋은 놀이', P.play], ['🔁', '엄마·아빠와 성향이 다를 때', P.diff]];
    return `<section class="card parent-card">
      <p class="rd-eyebrow">부모님을 위한</p>
      <h2>우리 아이 양육 사용설명서</h2>
      <ul class="sum-rows">${rows.map(([e, t, x], i) => `<li><span aria-hidden="true">${e}</span><div><small>${t}</small><p>${open || i === 0 ? esc(x) : `${veil(x)}`}</p></div></li>`).join('')}</ul>
      ${open ? '' : payReady(r) ? `<button type="button" class="btn primary rd-btn" data-action="pay" data-value="${k}">${icon('lock')}${payLabel(r, '양육 팁 5가지 전부 보기', k)}</button>` : kakaoBtn('btn kakao rd-btn')}
      <p class="fine-print">아이를 판단하는 게 아니라, 대화를 시작하는 참고 자료예요.</p>
    </section>`;
  }
  function restCard(r, a) {
    const ref = refOf(a);
    if (!a.tips || !ref.cautions.length) return '';
    return `<section class="card"><h2>${isChild(r) ? '아이가 지칠 때 어떻게 도와줄까?' : '왜 나만 이렇게 지칠까?'}</h2>
      <ul class="bullets care">${ref.cautions.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="rx-method"><small>${icon('check')}그래서 이렇게 해 보세요</small><p>${esc(a.tips.rest)}</p></div>
    </section>`;
  }
  function stepTag(n, label, done) {
    return `<p class="step-tag ${done ? 'done' : ''}"><b>${done ? icon('check') : `STEP ${n}`}</b><span>${esc(label)}</span></p>`;
  }
  function freeResult(r) {
    const a = type(r.fingers.L1), b = type(r.fingers.R1);
    if (!a || !b) return `${topbar({ title: '엄지 풀이' })}<div class="page"><h1>엄지 모양을<br>먼저 골라 주세요</h1></div>${dock({ primary: ['엄지 고르기', 'report-fix-thumb'] })}`;
    if (!r.storyDone) return storyView(r, a, b);
    const rp = C.products && C.products.report;
    return `${topbar({ title: `${nim(r)}의 지문 성향 분석` })}
    <div class="page report free tabs-page">
      ${tabsNav(r, false)}
      <div class="tab-panel">${tabPanel(r, a, b, curTab(r, false), null)}</div>
      ${otherMenus(r, false)}
      <p class="fine-print">직접 고른 모양과 답변으로 보는 참고용 성향 풀이예요. 검증된 심리·적성 진단이나 관계 예측은 아니에요.</p>
    </div>
    ${dock({ primary: isGuest(r) && C.products.guest ? [`${won(priceOf('guest'))}으로 궁합 + 내 지문 풀이 보기`, 'pay-report']
      : !r.channel && C.kakaoFirst ? ['카톡 채널 추가하고 무료로 더 보기', 'channel-unlock']
      : bundleFirst(r) ? [`잠긴 ${isChild(r) ? '우리 아이' : '내'} 결과 ${lockedCount(r)}개 열기`, 'pay-report']
      : [rp ? `${isChild(r) ? '우리 아이 숨은 성향 확인하기' : '내 약점 · 숨은 나 확인하기'} · ${won(priceOf('report'))}` : '전체 풀이 보기', 'pay-report'],
      secondary: !has(r, 'report') && !isGuest(r) && !isChild(r) ? ['친구랑 궁합 보기', 'tab-compat'] : null })}`;
  }
  /* 카톡 채널을 추가하면 그 자리에서 '무료로 열린 것'을 카드로 바로 보여 준다 */
  function unlockReveal(r, a, b, head = true) {
    const S = radarSet(r), child = isChild(r), who = child ? '우리 아이' : nim(r);
    let bars = '';
    if (S) {
      const { R, mix } = S, ax = R.axes, order = mix.map((v, i) => i).sort((x, y) => mix[y] - mix[x]), low = order[order.length - 1];
      bars = `<ul class="rd-list ur-bars">${order.map(i => `<li><div class="rd-row"><strong>${esc(ax[i].label)}</strong><span class="rd-bar"><i style="width:${mix[i]}%"></i></span><b>${mix[i]}</b></div>${i === low ? `<small class="rd-low">${icon('lock')}아직 덜 드러난 힘 · ${child ? '키워 주는 법' : '키우는 법'}은 평생 풀이에서</small>` : ''}</li>`).join('')}</ul>`;
    }
    return `<div class="unlock-reveal">
      ${head ? `<div class="ur-head"><p class="ur-big">🎉 무료로 열렸어요!</p><p class="ur-sub">채널 추가 고마워요. 지금 열린 건 이거예요.</p></div>` : ''}
      ${bars ? `<section class="ur-card" style="--d:0"><span class="ur-tag">${icon('check')}열림 1</span><h3>${esc(who)} 타고난 지수 · 점수 전부</h3>${bars}</section>` : ''}
      <div class="ur-card ur-plain" style="--d:1"><span class="ur-tag">${icon('check')}열림 ${bars ? 2 : 1}</span>${hiddenCard(r, a, b)}</div>

    </div>`;
  }
  /* v12.49: 구성기학 — 내 별이 놓인 자리로 달을 '힘이 실리는 달 / 쉬어 가며 조심할 달'로 나눔 (C.kyusei.mood) */
  function kyMood(r) {
    const K = window.FIL_KYUSEI, hon = kyHon(r), PZ = C.kyusei && C.kyusei.palace, M = C.kyusei && C.kyusei.mood, S = C.saju; if (!K || !hon || !PZ || !M || !S) return null;
    const Yf = K.yearFortune(S.year, hon), ML = K.monthFortunes(S.year, hon); if (!ML.length) return null;
    const mon = x => `${Number(String(x.from).split('/')[0])}월`;
    const pick = list => ML.map((x, i) => ({ i, m: mon(x), p: x.palace })).filter(x => list.includes(x.p));
    return { year: S.year, Yf, P: PZ[Yf.palace], ML, up: pick(M.up), care: pick(M.care), M };
  }
  /* 무료 결과 '흐름 미리보기': 사주 키워드 + 별 자리(무료) / 달 흐름(잠김) */
  function flowData(r) {
    if (isChild(r) || !r.birth) return null;
    const st = sajuOf(r), S = C.saju, km = kyMood(r); if (!st || !S || !km) return null;
    const YI = yearInfo(), fl = (S.flowByRel && S.flowByRel[relOfEl(st.el, YI.el)]) || S.flow[st.el] || {};
    return { st, fl, km, open: starOpen(r) };
  }
  /* 한 장에 들어가는 짧은 2027 미리보기 (스토리용) */
  function flowMini(r) {
    const D = flowData(r); if (!D) return '';
    const { fl, km, open } = D, L = km.M.label;
    return `<section class="flow-mini"><p class="fm-h">📅 ${km.year}년 미리보기</p>
      <ul class="fs-rows">
        <li><span>✨ 사주로 본 ${km.year}년</span><strong>${esc(fl.free || '')}</strong></li>
        <li><span>🌟 ${km.year}년 내 별의 자리</span><strong>${esc(km.P.name)} 자리 · ${esc(km.P.theme)}</strong></li>
        <li class="${open ? '' : 'lock'}"><span>📈 ${esc(L.up)} <b>${km.up.length}번</b> · ⚠️ ${esc(L.care)} <b>${km.care.length}번</b></span><div class="m-chips">${monthChips([...km.up, ...km.care].sort((x, y) => x.i - y.i).slice(0, 6), open)}</div></li>
      </ul>${open ? '' : `<p class="st-later">${icon('lock')}언제인지와 그달에 할 일은 다음 장 '가려 둔 이야기'에서 열 수 있어요</p>`}</section>`;
  }
  function monthChips(list, open) {
    if (!list.length) return '<em class="fs-none">없어요</em>';
    return list.map(x => open ? `<span class="m-chip">${esc(x.m)}</span>` : `<span class="m-chip lock" aria-hidden="true">●월</span>`).join('');
  }
  function flowSlide(r) {
    const D = flowData(r), T = C.flowTeaser; if (!D || !T) return '';
    const { fl, km, open } = D, fill = t => String(t).replace(/\{year\}/g, km.year).replace(/\{who\}/g, nim(r));
    const L = km.M.label;
    return `<div class="flow-slide">
      <p class="fs-eyebrow">${esc(T.eyebrow)}</p>
      <h2>${esc(fill(T.title))}</h2>
      <p class="fs-lead">${esc(T.lead)}</p>
      <ul class="fs-rows">
        <li><span>✨ 사주로 본 ${km.year}년</span><strong>${esc(fl.free || '')}</strong></li>
        <li><span>🌟 ${km.year}년 내 별의 자리</span><strong>${esc(km.P.name)} 자리 · ${esc(km.P.theme)}</strong></li>
        <li class="${open ? '' : 'lock'}"><span>📈 ${esc(L.up)} <b>${km.up.length}번</b></span><div class="m-chips">${monthChips(km.up, open)}</div></li>
        <li class="${open ? '' : 'lock'}"><span>⚠️ ${esc(L.care)} <b>${km.care.length}번</b></span><div class="m-chips">${monthChips(km.care, open)}</div></li>
      </ul>
      ${open ? `<p class="fs-open">${icon('check')}사주 상세분석이 열려 있어요. '사주 상세분석'과 '구성기학 분석' 메뉴에서 달마다 흐름과 대처 방법을 볼 수 있어요.</p>` : `<div class="fs-cmp">
        <div><p>무료로 본 것</p><ul>${T.free.map(x => `<li>${icon('check')}${esc(fill(x))}</li>`).join('')}</ul></div>
        <div class="paid"><p>결제하면 열리는 것</p><ul>${T.paid.map(x => `<li>${icon('lock')}${esc(fill(x))}</li>`).join('')}</ul></div>
      </div>
      ${inStory ? `<p class="st-later">${icon('lock')}가려진 달과 그달에 할 일은 조금 뒤 '가려 둔 이야기' 장에서 한 번에 열 수 있어요</p>` : C.products && C.products.bundle && payReady(r) ? `<button type="button" class="btn primary fs-pay" data-action="pay-only" data-value="bundle">${icon('lock')}${km.year}년 흐름 전부 열기 · 전체 결제 ${won(priceOf('bundle'))}</button>` : ''}`}
      ${inStory ? '' : `<button type="button" class="btn secondary fs-save" data-action="save-flow">${icon('download')}2027 나의 흐름 카드 저장·공유</button>`}
      <p class="fs-basis">${esc(km.M.basis)}</p>
    </div>`;
  }
  /* 생년월일 없이 시작했을 때: 흐름 미리보기 대신 생년월일을 넣을 기회 */
  /* v14: 먼저 물어보고, 보겠다고 한 사람에게만 생년월일 칸과 동의를 보여 준다 */
  const birthAgree = r => `<label class="check"><input name="agree" type="checkbox"><span>${isChild(r) ? '보호자로서 아이의 생년월일과 고른 지문 모양 수집·이용에 동의' : '풀이를 위한 생년월일과 고른 지문 모양 수집·이용에 동의'} <b class="req">(필수)</b> <button type="button" class="text-link inline" data-action="show-consent" data-value="agree">보기</button></span></label>`;
  function birthAskSlide(r) {
    const T = C.flowTeaser && C.flowTeaser.noBirth; if (!T) return '';
    const child = isChild(r), S = T[child ? 'child' : 'adult'] || T;
    return UI.bask ? `<div class="flow-slide birth-ask ask-card">
      <h2>${child ? '아이가 ' : ''}언제 태어났어요?</h2>
      <form class="birth-form" id="birth-form" novalidate>${birthField('태어난 날', false, '')}${birthExtra()}${birthAgree(r)}<p class="form-error" role="alert" hidden></p>
      <button type="button" class="btn primary" data-action="save-birth">이어서 보기</button></form>
    </div>` : `<div class="flow-slide birth-ask ask-card">
      <div class="ask-art" aria-hidden="true">${charSvg('research', 1)}</div>
      <h2>${esc(S.title).replace(/\n/g, '<br>')}</h2>
      <p class="fs-lead">${esc(S.lead)}</p>
      <button type="button" class="btn primary" data-action="birth-yes">${esc(S.yes)}</button>
    </div>`;
  }
  const CHAPTER = { nick: ['①', '당신은 이런 사람이에요'], mirror: ['①', '당신은 이런 사람이에요'], radar: ['①', '당신은 이런 사람이에요'], reading: ['②', '그런데 반전이 있어요'],
    number: ['③', '생년월일로 본 또 다른 모습'], birthview: ['③', '생년월일로 본 또 다른 모습'], birthask: ['③', '생년월일로 본 또 다른 모습'], together: ['③', '생년월일로 본 또 다른 모습'], flow: ['③', '생년월일로 본 또 다른 모습'], story: ['④', '아직 확인하지 못한 나'] };
  const chapterOf = k => { const c = CHAPTER[k]; return c && isChild(rec()) ? [c[0], c[1].replace('당신은 이런 사람이에요', '우리 아이는 이런 아이예요').replace('아직 확인하지 못한 나', '아직 확인하지 못한 우리 아이')] : c || null; };
  function storySlides(r, a, b) {
    const child = isChild(r), S = ['nick'];
    if (invOf(r) && compatCard(r, b, has(r, 'couple'))) S.push('compat');
    /* v12.55: 핵심 6장 — 별명 · 겉과 속 · 지수 · 반전 · 생년월일로 본 나(나의 별·세 가지 공통점·2027 미리보기를 한 장에) · 아직 확인하지 못한 나. 궁합은 메뉴에서 */
    S.push('mirror', 'radar', 'reading');
    if (integrateOf(r, b)) S.push('birthview');
    else if (hasStar(r, b)) S.push('number');
    else if (!r.birth && C.flowTeaser) S.push('birthask');
    if (C.kakaoFirst) S.push('kakao');
    S.push('story');
    if (child) S.push('offline');
    return S;
  }
  function slideBody(r, a, b, k) {
    const child = isChild(r), who = child ? '우리 아이' : nim(r);
    switch (k) {
      case 'nick': return `${nickHero(r, a, b)}${charCard(r, a, b)}${gatherBox(r)}${nextUp(r, b)}<p class="st-hint">${icon('chevron')}오른쪽으로 넘기면 하나씩 보여 드려요</p>`;
      case 'compat': return compatCard(r, b, has(r, 'couple'));
      case 'together': return togetherSlide(r, b);
      case 'reading': return `<p class="st-read-h">🖐 ${esc(who)} 지문 성향 분석 <small>무료</small></p>${summaryCard(r, a, b)}${deepCard(r, a, b, false)}`;   // v13.4: 사용설명서 맛보기는 '한눈에 보기'·'내 사용설명서'로 (한 장 길이 줄이기)
      case 'mirror': return mirrorCard(r, a, b);
      case 'flow': return flowSlide(r);
      case 'birthview': return `${togetherSlide(r, b)}${child ? '' : flowMini(r)}`;
      case 'birthask': return birthAskSlide(r);
      case 'number': return KY() ? (r.numSeen ? starCard(r, b, true) : starTeaser(r, b)) : (r.numSeen ? numberCard(r, b, true) : numberTeaser(r, b));
      case 'hit': return hitCard(r, a, b, 'story');
      case 'radar': return radarCard(r);
      case 'kakao': return r.channel
        ? unlockReveal(r, a, b)
        : `<div class="st-msg kakao-msg"><span class="kk-badge" aria-hidden="true">TALK</span>
            <p class="st-big">나머지 점수 + 내 사용설명서,<br>무료로 볼래요?</p>
            ${C.kakaoInfo ? `<div class="kk-info"><div><small>추가하면 무료로 열려요</small><ul>${C.kakaoInfo.get.map(x => `<li>${icon('check')}${esc(x)}</li>`).join('')}</ul></div>
              <div class="kk-keep"><small>추가 안 해도 계속 쓸 수 있어요</small><ul>${C.kakaoInfo.keep.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : '<p>카톡 채널만 추가하면 바로 열려요.</p>'}
            <button type="button" class="btn kakao" data-action="channel-unlock"><span class="kk" aria-hidden="true">TALK</span>카톡 채널 추가하고 무료로 보기</button>
            <button type="button" class="text-link kk-skip" data-action="story-skip-kakao">지금은 안 할래요, 계속 볼게요</button>
            ${C.kakaoInfo ? `<p class="kk-ad">${esc(C.kakaoInfo.ad)}</p>` : ''}</div>`;
      case 'manual': return hiddenCard(r, a, b);
      case 'story': return storyCard(r, a, b);
      case 'match': return matchCard(r, b, true);
      case 'offline': return offlineCard(r, 'mid');
      case 'end': return `<div class="st-msg"><p class="st-big">${esc(who)} 결과를<br>다 봤어요</p>${oneLine(r, a, b)}${monthlyCard(r)}<p>'모아보기'에서 언제든 다시 볼 수 있어요.</p>
          ${!has(r, 'report') && payReady(r) && C.products.report ? (isGuest(r) && C.products.guest ? `<button type="button" class="btn primary" data-action="pay-report">${won(priceOf('guest'))}으로 궁합 + 내 지문 풀이 보기</button>`
            : `<button type="button" class="btn primary" data-action="pay-only" data-value="bundle">${won(priceOf('bundle'))} 결제하고 전부 열기${couponGap() ? ` <small>+ 대면검사 ${won(couponGap())} 할인</small>` : ''}</button><button type="button" class="text-link st-cheap" data-action="pay-only" data-value="report">지문 풀이만 볼래요 · ${won(priceOf('report'))}</button>`) : ''}
          <button type="button" class="btn secondary" data-action="save-image">${icon('download')}별명 카드 저장</button>
          ${C.trustNote ? `<p class="trust-note">${esc(child ? C.trustNote.child : C.trustNote.adult)}</p>` : ''}
          ${child ? '' : `<button type="button" class="st-saju" data-action="story-tab" data-value="saju"><span aria-hidden="true">🔮</span><span><strong>＋ 사주까지 합치면?</strong><small>2027년 나를 위한 운세와 방향</small></span>${icon('chevron')}</button>`}</div>`;
      default: return '';
    }
  }
  let inStory = false, inStoryPay = false;   // 한 장씩 보는 중에는 거울·지수 카드 안의 결제 버튼을 숨긴다
  function storyView(r, a, b) {
    const S = storySlides(r, a, b), i = Math.max(0, Math.min(r.slide || 0, S.length - 1)), k = S[i], last = i === S.length - 1;
    const L = k === 'hit' ? hitList(r, a, b) : [], hitLeft = L.some((_, j) => !(r.hits || {})[j]);
    const next = k === 'birthask' ? ['지문 결과만 볼게요', 'story-next', 'secondary']
      : last ? ['내 결과 모아보기', 'story-close', 'primary']
      : k === 'hit' && hitLeft ? ['건너뛰기', 'story-next', 'secondary']
      : k === 'kakao' && !r.channel ? ['나중에 볼게요', 'story-skip-kakao', 'secondary']
      : ['다음', 'story-next', 'primary'];
    return `<div class="story" data-story="1">
      <div class="st-bars" aria-hidden="true">${S.map((_, j) => `<i class="${j < i ? 'done' : j === i ? 'cur' : ''}"></i>`).join('')}</div>
      <div class="st-top"><span>${esc(isChild(r) ? '우리 아이' : nim(r))} 결과 ${i + 1}/${S.length}</span><button type="button" class="st-x" data-action="story-close">모아보기 ${icon('chevron')}</button></div>
      ${chapterOf(k) ? `<p class="st-chap"><b>${chapterOf(k)[0]}</b>${esc(chapterOf(k)[1])}</p>` : ''}
      <div class="st-body st-${k}">${(() => { inStory = true; try { return slideBody(r, a, b, k); } finally { inStory = false; } })()}</div>
      <div class="st-nav">
        ${i > 0 ? '<button type="button" class="btn secondary st-prev" data-action="story-prev">이전</button>' : '<span></span>'}
        <button type="button" class="btn ${next[2]} st-next" data-action="${next[1]}">${next[0]}</button>
      </div>
    </div>`;
  }
  /* 모아보기 탭 */
  /* v12.49: 결과 메뉴 — 한눈에 모두 보이게 2줄 격자 + 지금 메뉴 설명 + 아래쪽 '다른 분석' 안내 */
  const MENU_SHORT = { home: '한눈에 보기', sum: '종합 분석', detail: '지문 상세', saju: '사주 상세', star: '구성기학', manual: '내 사용설명서', radar: '타고난 지수', earn: '일·돈', compat: '궁합', offline: '전문가 대면 지문검사 신청' };
  function resultTabs(r, paid) {
    const child = isChild(r), ky = KY() && kyuseiOf(r);
    const list = child ? ['home', 'sum', 'detail', ky ? 'star' : null, 'manual', 'radar', 'compat', 'offline'] : ['home', 'sum', 'detail', 'saju', ky ? 'star' : null, 'manual', 'radar', 'earn', 'compat'];
    return list.filter(Boolean).map(k => [k, child && k === 'radar' ? '타고난 힘' : MENU_SHORT[k]]);
  }
  const icOf = v => (v && ICONS[v] ? icon(v) : esc(v || ''));
  const menuOf = (r, k) => { const M = (C.resultMenu || {})[k] || {}, child = isChild(r); return { icon: icOf(M.icon), iconText: '', name: (child && M.childName) || M.name || MENU_SHORT[k] || k, desc: (child && M.childDesc) || M.desc || '' }; };
  const menuLock = (r, k) => (k === 'detail' && !has(r, 'report')) ? 'lock' : (k === 'saju' && !has(r, 'saju')) || (k === 'star' && !starOpen(r)) || (k === 'sum' && !integOpen(r)) ? 'part' : '';
  const isNew = (r, k) => openedMenus(r).some(x => x.k === k) && !(r.seenTabs || []).includes(k);
  const curTab = (r, paid) => { const T = resultTabs(r, paid).map(x => x[0]); return T.includes(UI.tab) ? UI.tab : 'home'; };
  /* v12.54: 상위 메뉴 4개(나의 지문 분석 · 사주와 구성기학 · 관계와 궁합 · 종합 분석) + 하위 메뉴 */
  const SUB_SHORT = { home: '한눈에 보기', detail: '상세분석', manual: '내 사용설명서', radar: '타고난 지수', earn: '일·돈', saju: '사주 2027', star: '나의 별(구성기학)', compat: '궁합', offline: '대면검사', sum: '종합 분석' };
  function menuGroups(r, paid) {
    const child = isChild(r), have = new Set(resultTabs(r, paid).map(x => x[0]));
    const G = [
      { id: 'fp', icon: icon('hand'), name: child ? '아이 지문 분석' : '나의 지문 분석', keys: child ? ['home', 'detail', 'manual', 'radar', 'offline'] : ['home', 'detail', 'manual', 'radar', 'earn'] },
      { id: 'time', icon: icon('sun'), name: child ? '나의 별(구성기학)' : '사주와 구성기학', keys: ['saju', 'star'] },
      { id: 'rel', icon: icon('heart'), name: '관계와 궁합', keys: ['compat'] },
      { id: 'sum', icon: icon('link'), name: '종합 분석', keys: ['sum'] }
    ];
    return G.map(g => ({ ...g, keys: g.keys.filter(k => have.has(k)) })).filter(g => g.keys.length);
  }
  function tabsNav(r, paid) {
    const cur = curTab(r, paid), M = menuOf(r, cur), G = menuGroups(r, paid), cg = G.find(g => g.keys.includes(cur)) || G[G.length - 1];
    const first = g => g.keys[0];
    return `<div class="r-menu-wrap"><p class="r-menu-h">결과 메뉴 <small>눌러서 다른 분석도 볼 수 있어요</small></p>
      <nav class="r-tabs r-menu r-top" role="tablist" aria-label="결과 메뉴" style="--n:${G.length}">${G.map(g => `<button type="button" role="tab" aria-selected="${g === cg}" class="r-tab ${g === cg ? 'on' : ''}" data-action="tab" data-value="${g === cg ? cur : first(g)}"><span class="rm-ic" aria-hidden="true">${g.icon}</span><span class="rm-n">${esc(g.name)}</span>${g !== cg && g.keys.some(k => isNew(r, k)) ? '<span class="rm-new">NEW</span>' : ''}</button>`).join('')}</nav>
      ${cg.keys.length > 1 ? `<div class="r-sub" role="tablist" aria-label="${esc(cg.name)} 하위 메뉴">${cg.keys.map(k => { const lk = menuLock(r, k); return `<button type="button" role="tab" aria-selected="${k === cur}" class="r-chip ${k === cur ? 'on' : ''}" data-action="tab" data-value="${k}">${esc(k === 'manual' && isChild(r) ? '우리 아이 사용설명서' : k === 'offline' ? '전문가 대면 지문검사 신청' : SUB_SHORT[k] || k)}${lk === 'lock' ? icon('lock') : isNew(r, k) && k !== cur ? '<i class="rc-new" aria-label="새로 열림"></i>' : ''}</button>`; }).join('')}</div>` : ''}
      <p class="r-menu-desc"><b>${M.icon} ${esc(M.name)}</b> · ${esc(M.desc)}</p></div>`;
  }
  /* 각 메뉴 아래쪽: 아직 안 본 핵심 분석 안내 */
  function otherMenus(r, paid) {
    const cur = curTab(r, paid), keys = resultTabs(r, paid).map(x => x[0]).filter(k => k !== cur && ['sum', 'detail', 'saju', 'star', 'offline'].includes(k));
    if (!keys.length) return '';
    const tag = k => { const lk = menuLock(r, k); return lk === 'lock' ? '<em class="om-tag lock">결제 후 열림</em>' : lk === 'part' ? '<em class="om-tag part">일부 무료</em>' : '<em class="om-tag">열림</em>'; };
    return `<section class="other-menus"><h2>다른 분석도 확인해 보세요</h2><ul>${keys.map(k => { const M = menuOf(r, k); return `<li><button type="button" data-action="tab" data-value="${k}"><span class="om-ic" aria-hidden="true">${M.icon}</span><span class="om-t"><strong>${esc(M.name)}</strong><small>${esc(M.desc)}</small></span>${tag(k)}${icon('chevron')}</button></li>`; }).join('')}</ul></section>`;
  }

  /* v12.49: 분석 단계 — 무료 → 결제 → 추가 검사 → 종합 결과. 다음 단계에서 무엇을 더 알 수 있는지 보여 준다 */
  function journeyCard(r, b) {
    const J = C.paidNext && C.paidNext.journey; if (!J || !b) return '';
    const child = isChild(r), Pr = C.products || {}, rp = has(r, 'report'), idxDone = rp && firstMissing(r) == null;
    const birthDone = child ? !!r.birth && !!kyuseiOf(r) : !!r.birth && has(r, 'saju') && starOpen(r);
    const k = isGuest(r) && Pr.guest && !rp ? 'guest' : 'report';
    const st = J.steps.map(x => {
      if (x.id === 'thumb') return { ...x, done: true };
      if (x.id === 'index') return { ...x, done: idxDone, act: rp ? `<button type="button" class="btn primary small" data-action="go-four">검지 2개 확인하러 가기</button>` : Pr[k] ? `<button type="button" class="btn primary small" data-action="pay" data-value="${k}">${icon('lock')}지문 상세분석 열기 · ${won(priceOf(k))}</button>` : '' };
      if (x.id === 'birth') {
        const y = (C.saju && C.saju.year) || '';
        const name = child ? '생년월일로 본 아이의 별' : x.name, get = child ? '태어난 해·달의 별로 본 아이의 모습' : x.get;
        const form = `<form class="birth-form jc-form" id="birth-form" novalidate>${birthField('생년월일', false, '')}${birthExtra()}${birthAgree(r)}<p class="form-error" role="alert" hidden></p><button type="button" class="btn primary small" data-action="save-birth">생년월일 넣고 무료로 보기</button></form>`;
        return { ...x, name, get, done: birthDone, act: !r.birth ? form : child ? '' : Pr.bundle && !has(r, 'bundle') && !['report', 'saju', 'couple'].some(x => r.items && r.items.includes(x)) ? `<button type="button" class="btn primary small" data-action="pay-only" data-value="bundle">${icon('lock')}사주·구성기학 ${y}년 흐름 열기 · 전체 결제 ${won(priceOf('bundle'))}</button>` : Pr.saju && !has(r, 'saju') ? `<button type="button" class="btn primary small" data-action="pay" data-value="saju">${icon('lock')}${y}년 사주 흐름 열기 · ${won(priceOf('saju'))}</button>` : '' };
      }
      if (x.id === 'mix') return { ...x, done: idxDone && birthDone, act: '' };
      return { ...x, done: false, act: `<button type="button" class="btn secondary small" data-action="apply">전문가 대면 지문검사 신청</button>` };
    });
    const nextI = st.findIndex(x => !x.done && x.act);
    const who = child ? '우리 아이' : nim(r);
    return `<section class="card journey-card">
      <p class="jc-h">${esc(J.title.replace('{who}', who))}</p>
      <p class="jc-sub">${esc(J.sub)}</p>
      <ol class="jc-steps">${st.map((x, i) => `<li class="${x.done ? 'done' : i === nextI ? 'next' : ''}"><b>${x.done ? icon('check') : i + 1}</b><div><strong>${esc(x.name)}${i === nextI ? ' <em>다음 단계</em>' : ''}</strong><small>${x.done ? '확인 완료 · ' : i === nextI ? '여기서 알 수 있어요 · ' : ''}${esc(x.get)}</small>${i === nextI ? x.act : ''}</div></li>`).join('')}</ol>
    </section>`;
  }
  /* 결제 전 '지문 상세분석' 메뉴: 무엇이 들어 있고 어떻게 열리는지 */
  function detailLocked(r, a, b) {
    const N = C.paidNext && C.paidNext.index;
    return `<section class="card detail-locked">
      <p class="dl-eyebrow">🖐 지문 상세분석</p>
      <h2>엄지·검지 4개로 보는<br>${isChild(r) ? '우리 아이' : nim(r)}의 지문 심층 분석</h2>
      ${N ? `<p class="dl-why">${esc(N.why)}</p>
      <ol class="pst-steps">${N.steps.map((x, i) => `<li class="${i === 0 ? 'done' : ''}"><b>${i === 0 ? icon('check') : i + 1}</b><span>${esc(i === 1 ? '결제 후 ' + x + ' (필수)' : x)}</span></li>`).join('')}</ol>
      <ul class="pst-get">${N.get.map(x => `<li>${icon('lock')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}
    </section>${storyCard(r, a, b)}`;
  }
  function tabPanel(r, a, b, t, career) {
    const paid = has(r, 'report'), child = isChild(r);
    switch (t) {
      case 'radar': return radarCard(r);
      case 'manual': return `${mirrorCard(r, a, b)}${hiddenCard(r, a, b)}${fourCard(r)}${child ? parentCard(r, b) + (paid ? '' : storyCard(r, a, b)) : relCard(r, a, b)}${paid ? restCard(r, a) : ''}`;
      case 'earn': return `${earnCard(r, a, b, career)}${paid ? '' : storyCard(r, a, b)}`;
      case 'compat': return `${compatCard(r, b, has(r, 'couple'))}${matchCard(r, b, !paid)}`;
      case 'saju': return sajuCard(r, b);
      case 'star': return (starCard(r, b, false) ? starCard(r, b, false) + `<section class="card">${starLuckBlock(r)}</section>` : '') || `<section class="card"><p>생년월일을 넣으면 태어난 해와 달의 별을 볼 수 있어요.</p></section>`;
      case 'offline': return offlineCard(r, 'mid');
      case 'detail': return detailLocked(r, a, b);
      case 'sum': return `${integratedCard(r, b, false)}${rolesBox(child, true)}${KY() ? (kyuseiOf(r) ? `<button type="button" class="btn ghost go-star" data-action="tab" data-value="star">${icon('star')}나의 별(구성기학) 따로 보기 ${icon('chevron')}</button>` : '') : numberCard(r, b, false)}${paid ? journeyCard(r, b) + (child ? '' : couponCard(r) + monthlyCard(r)) : ''}${methodBox(child, true)}`;   // v13.4: 결제 후 '분석 단계'는 종합 분석 맨 아래, 대면검사 쿠폰 바로 위
      /* v13.4: 첫 화면 '한눈에 보기' — 무료로 다 보이는 결과만 모아, 잠긴 종합 분석이 먼저 뜨지 않게 한다 */
      default: return `${paid ? paidSummary(r, a, b, career) : ''}${nickHero(r, a, b)}${kidFirst(r, b)}${summaryCard(r, a, b)}${child ? '' : hiddenCard(r, a, b)}${paid ? '' : journeyCard(r, b)}${!r.birth && isFlow(r) ? birthAskSlide(r) : ''}${!child && !has(r, 'saju') && flowData(r) ? `<section class="card flow-card">${flowSlide(r)}</section>` : ''}${deepCard(r, a, b, false)}${reviewCard(r)}${paid ? '' : '<button type="button" class="text-link st-replay" data-action="story-replay">처음부터 한 장씩 다시 보기</button><button type="button" class="text-link st-replay" data-action="repick-thumbs">엄지 모양 다시 고르기</button>'}`;
    }
  }

  /* ---------- 연애 질문 6개 ---------- */
  function survey() {
    const r = rec(), S = C.survey, AX = svAxes(r), n = AX.length, i = Math.min(UI.sq || 0, n), kid = kidSet(r);
    if (i === n) {
      const imp = impOk(r.imp) ? r.imp : '0'.repeat(n), cnt = imp.split('').filter(x => x === '1').length;
      return `${topbar({ title: '궁합 질문', sub: '마지막' })}
      <div class="page survey-page">
        <div class="sv-dots">${AX.map(() => '<i class="done"></i>').join('')}</div>
        <p class="eyebrow">거의 다 왔어요</p>
        <h1>${kid ? '이 중에 우리 집에서<br>제일 중요한 건?' : '이 중에 절대<br>양보 못 하는 건?'}</h1>
        <p class="lead">최대 ${S.mustMax}개까지 골라 주세요. 여기서 고른 건 궁합 점수에 훨씬 크게 반영돼요.</p>
        <div class="must-list">${AX.map((ax, k) => `<button type="button" class="must ${imp[k] === '1' ? 'on' : ''}" data-action="must" data-value="${k}" aria-pressed="${imp[k] === '1'}"><small>${esc(ax.q)}</small><span>${esc(ax.opts ? ((ax.opts['abcde'.indexOf((r.survey || '')[k])] || {}).x || '') : (r.survey || '')[k] === 'b' ? ax.b : ax.a)}</span>${icon('check')}</button>`).join('')}</div>
      </div>
      ${dock({ primary: [cnt ? `${cnt}개 골랐어요 · 완료` : '없어요 · 완료', 'survey-done'] })}`;
    }
    const ax = AX[i], cur = (r.survey || '')[i];
    return `${topbar({ title: '궁합 질문', sub: `${i + 1} / ${n}` })}
    <div class="page survey-page">
      <div class="sv-dots">${AX.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('')}</div>
      <p class="eyebrow">${esc(kid ? (isChild(r) ? S.kidTitle : S.parentTitle) : `${REL[relOf(r)] || ''} 궁합 질문 10개`)}</p>
      <h1>${esc(ax.q)}</h1>
      ${S.v3 && ax.trait && S.v3.traits[ax.trait] ? `<p class="sv-trait">${icon('hand')}<span>지문으로 본 <b>${esc(S.v3.traits[ax.trait])}</b>와 비교하는 질문이에요</span></p>` : ''}
      <div class="sv-choices ${ax.opts ? 'many' : ''} ${S.v3 ? 'scale' : ''}">${(ax.opts ? ax.opts.map((o, j) => ['abcde'[j], o.x]) : [['a', ax.a], ['b', ax.b]]).map(([k, l]) => `<button type="button" class="sv-choice ${cur === k ? 'on' : ''}" data-action="answer" data-value="${k}"><b>${k.toUpperCase()}</b><span>${esc(l)}</span></button>`).join('')}</div>
      <p class="fine-print">${S.v3 ? '위에서 아래로 갈수록 정도가 약해져요. ' : ''}정답은 없어요. 지금 내 마음에 더 가까운 쪽을 골라 주세요.</p>
    </div>`;
  }
  /* v13.5: 궁합 결과에 '지문으로 본 두 사람' — 질문마다 지문 자리와 실제 답을 함께 */
  function compatFpBox(r, c, who, unlocked) {
    const X = c && c.v3; if (!X) return '';
    const V = C.survey.v3, near = (ax, v) => { const o = ax.opts[Math.min(4, Math.max(0, Math.round(v) - 1))]; return o ? o.x : ''; };
    const me = esc(nameOf(r)) + (r.name ? '님' : '');
    const free = 2, list = X.links.slice(0, 5);
    const row = (x, k) => {
      const lock = !unlocked && k >= free;
      return `<li class="ccf-${x.cat}"><small>${esc(V.cat[x.cat])}</small><strong>${esc(x.ax.label)}</strong>${lock ? veilP(x.me + x.you) : `<p>${me} '${esc(x.me)}' · ${esc(who)} '${esc(x.you)}'</p>
        <em>지문으로 보면 ${me} '${esc(near(x.ax, x.fa))}' 쪽 · ${esc(who)} '${esc(near(x.ax, x.fb))}' 쪽</em>`}</li>`;
    };
    return `<div class="cc-fp">
      <p class="ccf-h">${icon('hand')}지문으로 본 두 사람</p>
      <p class="ccf-sum">질문 ${X.n}개 중 ${me}은 <b>${X.meFit}개</b>, ${esc(who)}${withJosa(who, '은', '는').slice(who.length)} <b>${X.youFit}개</b>를 지문대로 답했어요.</p>
      <ul class="ccf-list">${list.map(row).join('')}</ul>
      ${!unlocked && list.length > free ? `<p class="ccf-lock">${icon('lock')}나머지 ${list.length - free}가지는 궁합 상세에서 열려요</p>` : ''}
      <p class="ccf-note">지문으로 본 자리는 엄지 유형별 성향표(회사 지문 유형 자료 바탕의 초안)로 계산해요. 답이 지문과 달라도 틀린 게 아니에요.</p>
    </div>`;
  }
  function answerSurvey(v) {
    const r = rec(); if (!r || !(C.survey.v2 ? /^[a-e]$/.test(v) : (v === 'a' || v === 'b'))) return;
    r.sset = setOf(r);
    const n = SVN(), i = Math.min(UI.sq || 0, n - 1);
    const arr = (r.survey || '').padEnd(n, '-').split('').slice(0, n); arr[i] = v; r.survey = arr.join(''); r.updatedAt = Date.now();
    render({ scrollY: window.scrollY });
    setTimeout(() => { if (UI.screen === 'survey' && UI.recordId === r.id && UI.sq === i) go({ sq: i + 1 }); }, 240);
  }
  function toggleMust(k) {
    const r = rec(), n = SVN(); if (!r || !(k >= 0 && k < n)) return;
    const arr = (impOk(r.imp) ? r.imp : '0'.repeat(n)).split('');
    if (arr[k] === '1') arr[k] = '0';
    else if (arr.filter(x => x === '1').length < C.survey.mustMax) arr[k] = '1';
    else { toast(`최대 ${C.survey.mustMax}개까지 고를 수 있어요`); return; }
    r.imp = arr.join(''); render({ scrollY: window.scrollY });
  }
  function finishSurvey(r) {
    const n = SVN();
    if (!surveyDone(r.survey)) { const k = (r.survey || '').padEnd(n, '-').indexOf('-'); return go({ sq: Math.max(0, k) }); }
    if (!impOk(r.imp)) r.imp = '0'.repeat(n);
    postLead({ kind: 'survey', algo: C.algoVersion || '', rid: r.id, survey: r.survey, must: r.imp, set: r.sset || '', atype: C.survey.v2 ? ansType(svAxes(r), r.survey).top : '', thumbs: { L1: type(r.fingers.L1)?.name || '', R1: type(r.fingers.R1)?.name || '' }, ref: DB.ref || '', submittedAt: new Date().toISOString() }).catch(() => {});
    const after = UI.after;
    go({ screen: 'report', sq: 0, after: null }, { replace: true });
    if (after && after.startsWith('invite-') && REL[after.slice(7)]) setTimeout(() => invite(after.slice(7)), 300);
  }
  async function rateCompat(n, btn) {
    const r = rec(), inv = invOf(r); if (!r || !inv) return;
    const card = btn.closest('.compat-card'), period = card ? card.querySelector('[name="period"]')?.value || '' : '';
    const b = type(r.fingers.R1), c = compatFull(r, b, inv);
    r.feedback = n; r.updatedAt = Date.now();
    render({ scrollY: window.scrollY });
    toast('별점 고마워요!');
    postLead({ kind: 'compat-feedback', rid: r.id, rating: n, period, score: c.score, label: c.label,
      me: { nick: nickOf(type(r.fingers.L1), b), inner: b.name, survey: r.survey + (r.imp || ''), stem: sajuIndex(r) },
      partner: { name: inv.n || '', nick: nickOf(type(inv.a), type(inv.b)), inner: type(inv.b)?.name || '', survey: inv.s, stem: inv.g },
      parts: c.parts,
      ref: DB.ref || '', submittedAt: new Date().toISOString() }).catch(() => {});
  }

  function paywallUpsell(r) {
    const left = ['saju', 'couple'].filter(k => !has(r, k) && C.products && C.products[k]);
    if (!left.length) return '';
    return `<section class="card upsell"><h2>더 볼 수 있어요</h2>${left.map(k => `<button type="button" class="pw-opt" data-action="pay" data-value="${k}"><strong>${esc(C.products[k].name)}</strong><small>${esc(C.products[k].desc)}</small><span class="pw-price"><b>${won(priceOf(k))}</b></span></button>`).join('')}</section>`;
  }
  /* 아이 결과: 부모가 '대면검사로 더 정확히 보고 싶다'고 느끼게 하는 카드 */
  function offlineCard(r, where = 'mid') {
    if (!isChild(r)) return '';
    const sp = C.price || {}, cp = has(r, 'coupon') && sp.offlineSpecial;
    return `<section class="offline-card ${where}">
      <p class="oc-eyebrow">${where === 'end' ? '여기까지가 엄지·검지 4개로 본 결과예요' : '셀프 체크로는 여기까지예요'}</p>
      <h2>우리 아이, 열 손가락 전부<br>전문가가 직접 보면 달라져요</h2>
      <ul>
        <li>${icon('check')}<span><b>열 손가락 전체</b>를 전문가가 직접 판독</span></li>
        <li>${icon('check')}<span>우리 아이에게 맞는 <b>공부 방식 · 대화법</b></span></li>
        <li>${icon('check')}<span><b>진로 방향</b>까지 부모님과 1:1 결과 상담</span></li>
      </ul>
      ${C.proof ? `<p class="oc-proof">${esc(C.proof)}</p>` : ''}
      ${cp ? `<p class="oc-price">${sp.offlineList ? `<s>${won(sp.offlineList)}</s> → ` : ''}<b>${won(sp.offlineSpecial)}</b> <small>쿠폰 적용가</small></p>` : ''}
      <button type="button" class="btn primary" data-action="apply">${cp ? '쿠폰 쓰고 대면검사 신청하기' : '대면 지문검사 상담 신청하기'}</button>
      ${cp ? '' : sp.offlineSpecial && C.products && C.products.bundle ? `<p class="oc-note">전체 결제(${won(priceOf('bundle'))})를 하면 대면검사를 ${won(sp.offlineSpecial)}에 받을 수 있는 할인 쿠폰을 드려요</p>` : ''}
    </section>`;
  }
  /* 타고난 지수 — 방사형 그래프. 왼손(보여지는 나)과 오른손(타고난 나)을 겹쳐 그려 '겉과 속의 차이'를 보여 준다 */
  /* v12.41: 타고난 지수 — 회사 원본 비율(왼손 엄지 60 · 오른손 엄지 40, 검지 고르면 왼손 검지 30 · 오른손 검지 30 추가)
     mix = 종합 점수(그래프 굵은 선 = 화면 숫자), a = 왼손 선(엄지[+검지]), b = 오른손 선(엄지[+검지]), hid = 검지 두 개 평균('숨은 나' 글) */
  function radarSet(r) {
    const R = C.radar && C.radar[isChild(r) ? 'child' : 'adult']; if (!R) return null;
    const sc = t => (t && R.scores[t.id]) || null;
    const a = sc(type(r.fingers.L1)), b = sc(type(r.fingers.R1)); if (!a || !b) return null;
    const c2 = sc(type(r.fingers.L2)), d2 = sc(type(r.fingers.R2)), deep = !!(has(r, 'report') && c2 && d2);
    const PW = C.radar.posWeight || { L1: 60, R1: 40, L2: 30, R2: 30 };
    const wsum = parts => R.axes.map((_, i) => { let t = 0, w = 0; parts.forEach(([v, k]) => { t += v[i] * PW[k]; w += PW[k]; }); return Math.round(t / w); });
    let mix = wsum(deep ? [[a, 'L1'], [b, 'R1'], [c2, 'L2'], [d2, 'R2']] : [[a, 'L1'], [b, 'R1']]);
    let A = deep ? wsum([[a, 'L1'], [c2, 'L2']]) : [...a], B = deep ? wsum([[b, 'R1'], [d2, 'R2']]) : [...b];
    let hid = deep ? R.axes.map((_, i) => Math.round((c2[i] + d2[i]) / 2)) : null;
    /* 결과 고정: 처음 본 숫자를 저장. 엄지만 → 엄지 2개 기준, 검지까지 → 네 손가락 기준으로 따로 저장(검지를 고르면 한 번 새로 계산) */
    const sig = snapSig(r, deep ? ['L1', 'R1', 'L2', 'R2'] : ['L1', 'R1']) + (deep ? '|4' : '|2');
    if (snapOn(r)) {
      const n = R.axes.length, ok = v => Array.isArray(v) && v.length === n;
      const sp = r.snap && r.snap.sig === sig ? r.snap : null;
      if (sp && ok(sp.mix) && ok(sp.a) && ok(sp.b)) { mix = sp.mix; A = sp.a; B = sp.b; if (deep && ok(sp.hid)) hid = sp.hid; }
      else r.snap = { v: C.algoVersion || '', sig, mix, a: [...A], b: [...B], earn: null, hsig: deep ? '4' : '', hid: hid ? [...hid] : null };
    }
    return { R, a: A, b: B, mix, deep, hid, sig };
  }
  /* 구간(4단계)과 겉·속 기울기(3가지)로 지수 문장을 고른다 — 지수마다 12가지 */
  const bandOf = v => { const B = C.radar && C.radar.band; if (!B) return v >= 80 ? 'hi' : v >= 65 ? 'mid' : 'lo'; return v >= B.cut.hi ? 'hi' : v >= B.cut.good ? 'good' : v >= B.cut.mid ? 'mid' : 'lo'; };
  const leanOf = (S, i) => { const g = (C.radar.lean && C.radar.lean.gap) || 6, d = S.a[i] - S.b[i]; return d >= g ? 'outer' : d <= -g ? 'inner' : 'even'; };
  function axisLine(r, S, i) {
    const ax = S.R.axes[i], v = S.mix[i];
    if (!ax.band) return v >= 80 ? ax.hi : v >= 65 ? ax.mid : ax.lo;
    const L = C.radar.lean && C.radar.lean[isChild(r) ? 'child' : 'adult'];
    return `${ax.band[bandOf(v)]} ${L ? L[leanOf(S, i)] : ''}`.trim();
  }
  const snapOn = r => !!r && !!r.done && typeof r.id === 'string' && DB.records.includes(r);
  const snapSig = (r, keys) => `${r.subject || 'self'}|${keys.map(k => r.fingers[k] || '').join('.')}`;
  function radarSvg(axes, sets, showVal) {
    const cx = 160, cy = 150, RR = 96, n = axes.length;
    const pt = (i, v) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n, rr = RR * v / 100; return [cx + rr * Math.cos(t), cy + rr * Math.sin(t)]; };
    const poly = vals => vals.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ');
    const rings = [25, 50, 75, 100].map(v => `<polygon class="rd-ring" points="${poly(axes.map(() => v))}"/>`).join('');
    const spokes = axes.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="rd-spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
    const labels = axes.map((ax, i) => { const [x, y] = pt(i, 124), anc = Math.abs(x - cx) < 4 ? 'middle' : x > cx ? 'start' : 'end';
      return `<text class="rd-label" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anc}">${esc(ax.label)}${showVal[i] != null ? `<tspan class="rd-val"> ${showVal[i]}</tspan>` : ''}</text>`; }).join('');
    return `<svg class="radar-svg" viewBox="-22 0 364 300" role="img" aria-label="${esc(axes.map(x => x.label).join(', '))} 지수 그래프">${rings}${spokes}
      ${sets.map(([vals, cls]) => `<polygon class="${cls}" points="${poly(vals)}"/>`).join('')}${labels}</svg>`;
  }
  function radarCard(r) {
    const S = radarSet(r); if (!S) return '';
    const { R, a, b, mix, deep, hid } = S, open = has(r, 'report'), mid = !open, child = isChild(r), ax = R.axes;   // v13.4: 점수 5개는 무료로 모두 보여 준다(잠긴 점수가 다른 카드에서 새어 나오던 모순 해소)
    const hline = i => { const L = ax[i].label, d = hid[i] - mix[i];
      return d >= 10 ? `검지에서 더 크게 드러나요. 겉으로 보이는 것보다 속에 ${withJosa(L, '이', '가')} 더 많이 있어요.` : d <= -10 ? `검지에서는 덜 드러나요. ${withJosa(L, '은', '는')} 겉으로 보이는 만큼 속에서는 조심스러운 편이에요.` : `엄지와 검지가 비슷하게 말하는 ${withJosa(L, '이에요', '예요')}.`; };
    const hgap = hid ? ax.map((_, i) => i).sort((x, y) => (hid[y] - mix[y]) - (hid[x] - mix[x]))[0] : null;
    const order = mix.map((v, i) => i).sort((x, y) => mix[y] - mix[x]), top = order[0], low = order[order.length - 1];
    const gap = ax.map((_, i) => i).sort((x, y) => Math.abs(a[y] - b[y]) - Math.abs(a[x] - b[x]))[0];
    const line = i => axisLine(r, S, i);
    const showVal = ax.map((_, i) => (open || mid || i === top || i === low ? mix[i] : null));
    const kk = isGuest(r) && C.products.guest && !open ? 'guest' : 'report';
    return `<section class="card radar-card">
      <p class="rd-eyebrow">${child ? '우리 아이' : nim(r)} 타고난 지수</p>
      <h2>${child ? `아이가 타고난 힘 ${ax.length}가지` : `인복부터 촉까지, 타고난 ${ax.length}가지`}</h2>
      <div class="rd-key"><span><i class="kk-m"></i><b>네이비 굵은 선</b> 종합 점수 · 화면의 숫자</span><span><i class="kk-o"></i><b>파랑 점선</b> 왼손 ${deep ? '엄지·검지' : '엄지'} · 보여지는 나</span><span><i class="kk-i"></i><b>초록 선</b> 오른손 ${deep ? '엄지·검지' : '엄지'} · 타고난 나</span><small>파랑과 초록이 벌어진 곳일수록 겉과 속이 다른 지수예요</small></div>
      ${radarSvg(ax, [[a, 'rd-outer'], [b, 'rd-inner'], [mix, 'rd-main']], showVal)}
      ${a.every((v, i) => v === b[i]) ? `<p class="rd-same">${icon('check')}왼손과 오른손이 같은 결이라 파랑·초록 선이 종합 선과 겹쳐 보여요. 겉과 속이 거의 같다는 뜻이에요.</p>` : ''}
      ${C.scoreBand ? `<ul class="rd-bands">${ax.map((x, i) => { const v = showVal[i]; const bd = v == null ? null : bandOf(v); return `<li class="${bd || 'lk'}"><span>${esc(x.label)}</span><b>${v == null ? icon('lock') : v}</b><em>${bd ? esc(C.scoreBand[bd]) : '잠김'}</em></li>`; }).join('')}</ul><p class="rd-band-note">${(() => { const B = C.radar.band; return B ? `${B.cut.hi} 이상 ${B.label.hi} · ${B.cut.good}~${B.cut.hi - 1} ${B.label.good} · ${B.cut.mid}~${B.cut.good - 1} ${B.label.mid} · ${B.cut.mid - 1} 이하 ${B.label.lo}` : ''; })()} (좋고 나쁨이 아니라 어떤 힘이 더 드러나 있는지예요)</p>` : ''}
      ${C.scoreHow ? `<details class="bn-calc rd-how"><summary>이 점수는 어떻게 나왔나요?</summary><p>${esc(C.scoreHow)}</p></details>` : ''}

      <div class="rd-hl">
        <p><span aria-hidden="true">🥇</span><span>가장 두드러진 건 <b>${esc(ax[top].label)} ${mix[top]}</b><small>${esc(line(top))}</small></span></p>
        ${Math.abs(a[gap] - b[gap]) >= 8 ? `<p><span aria-hidden="true">😮</span><span>겉과 속이 가장 다른 건 <b>${esc(ax[gap].label)}</b><small>왼손 ${a[gap]} · 오른손 ${b[gap]} — ${a[gap] < b[gap] ? '겉으로 보이는 것보다 속에 더 크게 있어요' : '겉으로 더 잘 드러나고, 속에서는 조심스러운 편이에요'}</small></span></p>` : ''}
        ${hid && hid[hgap] - mix[hgap] >= 5 ? `<p class="rd-hid"><span aria-hidden="true">🔎</span><span>엄지에선 안 보이던 <b>${esc(ax[hgap].label)}</b>, 검지에선 <b>+${hid[hgap] - mix[hgap]}</b><small>${esc(hline(hgap))}</small></span></p>` : ''}
        ${open ? '' : `<p class="rd-tease"><span aria-hidden="true">🔒</span><span>아직 덜 드러난 힘은 <b>${esc(ax[low].label)}</b>${low !== top ? `<small>${child ? '이 힘을 키워 주는 방법' : '이 힘을 키우는 방법'}은 평생 풀이에서 열려요</small>` : ''}</span></p>`}
        ${open || mid ? '' : `<p class="rd-lock"><span aria-hidden="true">👇</span><span>나머지 점수 ${Math.max(0, ax.length - (low !== top ? 2 : 1))}개는 <b>●●</b><small>카톡 채널만 추가하면 무료로 다 보여요</small></span></p>`}
      </div>
      ${open || mid ? `<ul class="rd-list">${order.map(i => `<li><div class="rd-row"><strong>${esc(ax[i].label)}</strong><span class="rd-bar"><i style="width:${mix[i]}%"></i></span><b>${mix[i]}</b></div>${open ? `<small>${esc(line(i))}</small>` : i === low ? `<small class="rd-low">${icon('lock')}아직 덜 드러난 힘이에요 · ${child ? '키워 주는 법' : '키우는 법'}은 평생 풀이에서 열려요</small>` : ''}${hid ? `<p class="rd-hrow"><span>숨은 나 (검지) <b>${hid[i]}</b> <em class="${hid[i] - mix[i] >= 0 ? 'up' : 'down'}">${hid[i] - mix[i] >= 0 ? '+' : ''}${hid[i] - mix[i]}</em></span>${esc(hline(i))}</p>` : ''}</li>`).join('')}</ul>
        ${open && !hid ? `<p class="rd-note">${icon('lock')}검지 2개를 고르면 '숨은 나'가 그래프에 겹쳐 보여요</p>` : ''}` : ''}
      ${open || !payReady(r) || inStory ? '' : `<button type="button" class="btn secondary rd-btn" data-action="pay" data-value="${kk}">${icon('lock')}${payLabel(r, child ? '키워 주는 법 보기' : `${esc(ax[low].label)} 키우는 법 보기`, kk)}</button>`}
      <p class="fine-print">${esc(R.note)}</p>
    </section>`;
  }
  function couponCard(r) {
    const sp = C.price || {};
    if (!has(r, 'coupon') || !sp.offlineSpecial) return '';
    return `<section class="coupon">
      <small>결제 혜택 · 쿠폰 지급 완료</small>
      <strong>${esc((C.coupon && C.coupon.title) || '대면 지문검사 할인 쿠폰')}</strong>
      ${sp.offlineList ? `<p class="cp-price"><s>${Number(sp.offlineList).toLocaleString('ko-KR')}원</s> <b>${Number(sp.offlineSpecial).toLocaleString('ko-KR')}원</b></p>` : ''}
      ${C.coupon && C.coupon.note ? `<p class="cp-note">${esc(C.coupon.note)}</p>` : ''}
      <button type="button" class="btn primary" data-action="apply">쿠폰으로 대면검사 신청하기</button>
    </section>`;
  }
  /* 결제가 확인되면 산 상품을 기록한다. 전체 풀이(report·bundle)는 검지 2개를 이어서 고르게 한다. */
  function grant(r, item) {
    if (!Array.isArray(r.items)) r.items = [];
    if (!r.items.includes(item)) { r.items.push(item); r.seenTabs = []; track('pay_done', { item, amount: priceOf(item) }); }   // v12.53: 결제로 새로 열린 메뉴는 'NEW'로 다시 보여 줌
    r.paid = has(r, 'report'); r.updatedAt = Date.now();
    if (item === 'monthly') { postLead({ kind: 'monthly', algo: C.algoVersion || '', rid: r.id, name: r.name, birth: r.birth, cal: r.cal || 's', btime: r.btime || '', channel: !!r.channel }).catch(() => {}); toast('신청 완료! 매달 1일에 카톡으로 보내 드려요'); render({ scrollY: window.scrollY }); return; }
    if (item === 'report' || item === 'bundle' || item === 'guest') {
      r.plan = 'four';
      const step = firstMissing(r);
      if (step != null) { r.done = false; r.justPaid = item; return go({ screen: 'report' }); }
      r.done = true; r.storyDone = true; UI.tab = 'detail'; if (!(r.seenTabs || []).includes('detail')) r.seenTabs = [...(r.seenTabs || []), 'detail'];
    }
    toast('결제 완료! 바로 열어 드렸어요');
    render({ scrollY: window.scrollY });
  }
  async function pay(item = 'report', only = false) {
    const r = rec(), Pr = C.products || {}; if (!r || (item !== 'any' && !Pr[item])) return;
    if (isGuest(r) && Pr.guest && !has(r, 'report') && !has(r, 'couple') && ['report', 'couple', 'any'].includes(item)) item = 'guest';
    if (item !== 'any' && has(r, item)) { toast('이미 열려 있어요'); return; }
    const owned = ['report', 'saju', 'couple'].some(k => has(r, k));
    const opts = (only ? [item] : item === 'any' ? ['bundle', 'report', 'saju'] : item === 'guest' ? ['guest', 'saju', 'bundle'] : ['bundle', item]).filter((k, i, arr) => Pr[k] && arr.indexOf(k) === i && !has(r, k) && !(k === 'bundle' && starOpen(r) && integOpen(r)));
    if (!opts.length) { toast('이미 다 열려 있어요'); return; }
    const sp = C.price || {}, url = C.payment && C.payment.checkoutUrl, test = !linkReady(url) && C.showPlaceholders;
    if (!linkReady(url) && !C.showPlaceholders) { toast('결제 준비 중이에요. 조금만 기다려 주세요.'); return; }
    const row = k => {
      const P = Pr[k], amt = priceOf(k), sum = k === 'bundle' ? priceOf('report') + priceOf('saju') + priceOf('couple') : 0;
      if (opts.includes('bundle') && ['bundle', 'report', 'saju', 'couple'].includes(k)) return planBox(r, k, `data-sheet-action="${k}"`);
      return `<button type="button" class="pay-opt ${k === 'bundle' ? 'hot' : ''}" data-sheet-action="${k}">
        ${k === 'bundle' ? `<span class="pw-badge hot">${sum > amt ? `${won(sum - amt)} 할인` : '추천'}</span>` : k === 'report' && P.first && firstBuy() ? '<span class="pw-badge">첫 결제 50%</span>' : ''}
        <strong>${esc(P.name)}</strong><small>${esc(P.desc)}${k === 'bundle' && sp.offlineList && sp.offlineSpecial ? ` (${won(sp.offlineList)} → ${won(sp.offlineSpecial)})` : ''}</small>
        <span class="pw-price">${k === 'report' && P.first && firstBuy() ? `<s>${won(P.price)}</s> ` : sum > amt ? `<s>${won(sum)}</s> ` : ''}<b>${won(amt)}</b>${P.cycle === 'month' ? '<small> / 월</small>' : ''}</span></button>`;
    };
    track('pay_open', { item });
    const PN = C.payment || {}, mo = opts.length === 1 && opts[0] === 'monthly', payNote = mo ? `<ul class="pay-faq">${C.monthlyInfo && C.monthlyInfo.billing ? `<li>${icon('check')}<span>${esc(C.monthlyInfo.billing)}</span></li>` : ''}<li>${icon('check')}<span>${esc((C.monthlyInfo && C.monthlyInfo.need) || '')}</span></li>${PN.refund && !/^\[/.test(PN.refund) ? `<li>${icon('check')}<span>${esc(PN.refund)}</span></li>` : ''}</ul>` : `<ul class="pay-faq">
      <li>${icon('check')}<span>${esc(PN.notice || '')} 다른 휴대폰에서는 보이지 않으니, 결과지 이미지를 저장해 두세요.</span></li>
      <li>${icon('check')}<span>궁합은 상대방이 무료로 참여해요. 상세 풀이는 결제한 사람 휴대폰에서 열려요.</span></li>
      ${PN.refund && !/^\[/.test(PN.refund) ? `<li>${icon('check')}<span>${esc(PN.refund)}</span></li>` : ''}
    </ul>${verifyReady() ? '<button type="button" class="text-link" data-sheet-action="restore">다른 휴대폰에서 결제했나요? 주문번호로 불러오기</button>' : ''}`;
    const pick = await dialog(opts.includes('bundle') ? '어디까지 볼까요?' : '결제하기', `<div class="pay-opts">${opts.map(row).join('')}</div>${payNote}${test ? '<p class="muted-text">테스트: 결제 페이지 연결 전이라 누르면 결제 없이 열려요. 오픈 전에 config.js의 payment.checkoutUrl을 넣고 showPlaceholders를 false로 바꿔 주세요.</p>' : ''}`, [], { onAction: (k, finish) => finish(k) });
    if (pick === 'restore') { restoreBuy(); return; }
    if (!pick || !Pr[pick]) return;
    track('pay_pick', { item: pick, amount: priceOf(pick) });
    if (linkReady(url)) {
      /* v12.55: 주문번호를 만들고 결제 페이지(PG)로 이동. 돌아왔을 때 URL 값만 믿지 않고, 결제 확인 서버(payment.verifyUrl)가 '결제됨'이라고 답한 상품만 연다 */
      const orderId = ('FIL' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).toUpperCase();
      r.pending = { orderId, item: pick, amount: priceOf(pick), at: Date.now() }; r.updatedAt = Date.now(); persist();
      location.href = `${url}${url.includes('?') ? '&' : '?'}orderId=${encodeURIComponent(orderId)}&item=${encodeURIComponent(pick)}&amount=${priceOf(pick)}&rid=${encodeURIComponent(r.id)}&returnUrl=${encodeURIComponent(location.origin + location.pathname)}`;
      return;
    }
    grant(r, pick);
  }
  /* v12.55: 결제 확인 — 결제 확인 서버가 { ok: true, orderId, item, amount } 로 답한 경우에만 열어요 */
  const verifyReady = () => linkReady(C.payment && C.payment.verifyUrl);
  async function verifyPayment(orderId, extra = {}, restore = false) {
    const id = String(orderId || '').replace(/[^\w-]/g, '').slice(0, 64); if (!id) return false;
    if (!verifyReady()) { await dialog('결제 확인이 필요해요', '<p>결제 확인 서버가 아직 연결되지 않아 결과를 열 수 없어요. 결제를 하셨다면 주문번호와 함께 핑거인사이트랩에 문의해 주세요.</p>', [{ label: '확인', value: true }]); return false; }
    const r = DB.records.find(x => x.pending && x.pending.orderId === id) || rec(); if (!r) return false;
    try {
      const res = await fetch(C.payment.verifyUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: restore ? 'restore' : 'verify', orderId: id, rid: r.id, ...extra }) });
      const j = await res.json();
      const item = j && j.ok && String(j.item || ''), P = item && (C.products || {})[item];
      if (!P || (j.orderId && j.orderId !== id) || (j.amount != null && Number(j.amount) !== priceOf(item))) throw new Error('verify');
      r.orders = [...new Set([...(r.orders || []), id])].slice(-20); r.pending = null;
      UI.recordId = r.id; grant(r, item); return true;
    } catch (_) {
      toast(restore ? '주문번호로 구매 내역을 찾지 못했어요. 번호를 확인해 주세요.' : '결제를 확인하지 못했어요. 잠시 뒤 다시 열어 주세요.'); return false;
    }
  }
  async function restoreBuy() {
    const v = await dialog('다른 휴대폰에서 결제했나요?', '<p>결제 완료 안내에 있는 주문번호를 넣으면, 이 휴대폰에서도 열어 드려요.</p><label class="field"><span>주문번호</span><input id="restore-id" type="text" maxlength="64" autocomplete="off" placeholder="예) FIL..."></label>', [], {
      actionsHtml: '<div class="sheet-actions"><button type="button" class="btn secondary" data-close>취소</button><button type="button" class="btn primary" data-sheet-action="go">불러오기</button></div>',
      onAction: (act, finish, el) => { if (act === 'go') { const inp = el.closest('dialog').querySelector('#restore-id'); finish('go:' + (inp ? inp.value : '')); } } });
    if (typeof v === 'string' && v.startsWith('go:')) await verifyPayment(v.slice(3), {}, true);
  }
  function channelUnlock() {
    const r = rec(); if (!r) return;
    const id = C.kakao && C.kakao.channelId;
    r.channel = true; r.updatedAt = Date.now();
    postLead({ kind: 'channel-click', rid: r.id, nick: nickOf(type(r.fingers.L1), type(r.fingers.R1)), ref: DB.ref || '', submittedAt: new Date().toISOString() }).catch(() => {});
    if (id) window.open(`https://pf.kakao.com/${encodeURIComponent(id)}/friend`, '_blank', 'noopener');
    else if (C.showPlaceholders) toast('테스트: 채널 연결 전이라 바로 열었어요');
    const a = type(r.fingers.L1), b = type(r.fingers.R1);
    if (a && b && !r.storyDone && !has(r, 'report')) {
      const at = storySlides(r, a, b).indexOf('kakao');
      if (at >= 0) { r.slide = at; render({ scrollY: 0 }); }
      else { render({ scrollY: window.scrollY }); dialog('🎉 무료로 열렸어요!', unlockReveal(r, a, b, false), [{ label: '확인', value: true }]); }
    } else {
      render({ scrollY: window.scrollY });
      if (a && b) dialog('🎉 무료로 열렸어요!', unlockReveal(r, a, b, false), [{ label: '확인', value: true }]);
    }
  }
  function openDating() {
    const D = C.dating || {}, id = C.kakao && C.kakao.channelId;
    if (linkReady(D.url)) { window.open(D.url, '_blank', 'noopener'); return; }
    if (id) { window.open(`https://pf.kakao.com/${encodeURIComponent(id)}/friend`, '_blank', 'noopener'); return; }
    toast(D.note || '곧 오픈해요');
  }

  /* ---------- 대면 상담 신청 ---------- */
  let applyState = null; // null | 'sending' | 'sent'
  const leadReady = () => C.lead && typeof C.lead.endpoint === 'string' && /^https:\/\//.test(C.lead.endpoint);
  function apply() {
    const r = rec(), head = topbar({ title: '전문가 대면 지문검사' });
    const offline = linkReady(C.links && C.links.offlineApply) ? C.links.offlineApply : null;
    if (applyState === 'sent') return `${head}<div class="page"><p class="eyebrow">신청 완료</p><h1>상담 신청이<br>접수됐어요</h1><p class="lead">남겨 주신 연락처로 담당자가 연락드릴게요.</p>
      ${offline ? `<a class="link-row" href="${esc(offline)}" target="_blank" rel="noopener" style="margin-top:20px">${icon('hand')}<span><strong>핑거인사이트랩 안내 보기</strong><small>외부 페이지로 이동해요</small></span>${icon('chevron')}</a>` : ''}</div>
      ${dock({ primary: ['내 결과로 돌아가기', 'back'] })}`;
    const picked = FINGERS.map(f => type(r.fingers[f.key])).filter(Boolean);
    const core = type(r.fingers.L1);
    const G = C.offlineGuide || {}, real = v => v && !/^\[/.test(String(v).trim()), sp = C.price || {}, cp = has(r, 'coupon') && sp.offlineSpecial;
    const how = leadReady() ? '아래 신청서를 남기면 담당자가 연락드려 일정을 함께 정해요.' : offline ? '아래 \'신청 페이지로 이동\'을 누르면 핑거인사이트랩 신청 페이지에서 신청할 수 있어요.' : '';
    const rows = (G.rows || []).map(x => x.k === '신청 방법' ? { ...x, v: how } : x).filter(x => real(x.v));
    const intro = `<p class="eyebrow">전문가 대면 지문검사 신청</p><h1>열 손가락 전체를<br>전문가와 함께 봐요</h1>
      <p class="lead">${esc(G.lead || '셀프 체크는 내가 고른 모양으로 보는 참고 결과예요. 대면 검사에서는 전문가가 열 손가락을 직접 보고 자세히 풀어드려요.')}</p>
      ${C.proof ? `<p class="oc-proof">${icon('check')}${esc(C.proof)}</p>` : ''}
      ${rows.length ? `<section class="card offline-guide"><h2>검사 안내</h2><dl>${rows.map(x => `<div><dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd></div>`).join('')}</dl>
        ${cp ? `<p class="og-coupon">🎟 쿠폰 적용가 ${sp.offlineList ? `<s>${won(sp.offlineList)}</s> → ` : ''}<b>${won(sp.offlineSpecial)}</b></p>` : ''}</section>` : ''}
      ${core ? `<p class="kept-note">지금까지 고른 모양 ${picked.length}개${core ? ` · 왼손 엄지 <b>${esc(core.name)}</b>` : ''}이(가) 신청서에 함께 전달돼요.</p>` : ''}`;
    void 0;
    if (!leadReady()) return `${head}<div class="page">${intro}
      ${C.showPlaceholders ? '<div class="notice-box warn"><p>온라인 신청서는 아직 연결 전이에요. config.js의 lead.endpoint에 받는 주소를 넣으면 이 자리에 신청서가 나와요.</p></div>' : ''}
      </div>${offline ? `<div class="action-dock"><div class="dock-buttons"><a class="btn primary" href="${esc(offline)}" target="_blank" rel="noopener">대면 지문검사 신청 페이지로 이동</a></div></div>` : ''}`;
    const consent = C.lead.consent || '';
    const privacy = linkReady(C.links && C.links.privacy) ? `<a href="${esc(C.links.privacy)}" target="_blank" rel="noopener">개인정보처리방침</a>` : '';
    return `${head}<div class="page">${intro}
      <form class="lead-form" id="lead-form" novalidate>
        <label class="field"><span>이름</span><input name="name" type="text" autocomplete="name" maxlength="20" required placeholder="홍길동" value="${esc(r.name || '')}"></label>
        <label class="field"><span>연락처</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="13" required placeholder="010-1234-5678"></label>
        <fieldset class="field"><legend>누구의 상담인가요?</legend><div class="seg">${['나', '아이', '가족 함께'].map((x, i) => `<label><input type="radio" name="who" value="${x}" ${i === (r.subject === 'child' ? 1 : 0) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>
        <label class="field"><span>연락받기 편한 시간 <small>(선택)</small></span><select name="time"><option value="">상관없어요</option><option>오전</option><option>오후</option><option>저녁</option></select></label>
        <input class="hp" name="company" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="consent-box"><p>${esc(consent)}</p>${privacy}</div>
        <label class="check"><input name="agree" type="checkbox" required><span>개인정보 수집·이용에 동의해요 (필수)</span></label>
        <p class="form-error" role="alert" hidden></p>
      </form>
      <p class="fine-print">이름·연락처는 이 휴대폰에 저장하지 않고 신청할 때만 보내요.</p>
    </div>
    ${dock({ primary: ['대면 지문검사 신청하기', 'submit-lead'] })}`;
  }
  async function submitLead() {
    const form = document.getElementById('lead-form'); if (!form || applyState === 'sending') return;
    const fd = new FormData(form), err = form.querySelector('.form-error');
    const name = String(fd.get('name') || '').trim(), phone = String(fd.get('phone') || '').replace(/[^0-9]/g, '');
    const fail = (msg, sel) => { err.textContent = msg; err.hidden = false; const el = form.querySelector(sel); if (el) el.focus(); };
    if (fd.get('company')) return; // 스팸 봇
    if (!name) return fail('이름을 적어 주세요.', '[name="name"]');
    if (!/^01\d{8,9}$/.test(phone)) return fail('휴대폰 번호를 확인해 주세요.', '[name="phone"]');
    if (!fd.get('agree')) return fail('개인정보 수집·이용에 동의해야 신청할 수 있어요.', '[name="agree"]');
    err.hidden = true;
    const r = rec();
    const payload = {
      kind: 'offline', rid: r.id, birth: r.birth || '', coupon: has(r, 'coupon'),
      name, phone: phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3'),
      who: String(fd.get('who') || ''), time: String(fd.get('time') || ''),
      fingers: Object.fromEntries(FINGERS.filter(f => type(r.fingers[f.key])).map(f => [f.label, type(r.fingers[f.key]).name])),
      core: type(r.fingers.L1)?.name || '', plan: r.plan, ref: DB.ref || '', invitedBy: inviteInfo(r),
      agreed: true, submittedAt: new Date().toISOString()
    };
    applyState = 'sending'; track('offline_apply', { coupon: has(r, 'coupon') });
    const btn = app.querySelector('[data-action="submit-lead"]'), label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    try {
      const res = await fetch(C.lead.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
      if (res.type !== 'opaque' && !res.ok) throw new Error(String(res.status));
      applyState = 'sent';
      if (UI.screen === 'apply') render({ top: true, focus: true });
    } catch (_) {
      applyState = null;
      if (btn) { btn.disabled = false; btn.textContent = label; }
      err.textContent = '보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; err.hidden = false;
    }
  }

  /* ---------- 친구 초대 링크 ---------- */
  function baseUrl() {
    const u = C.links && C.links.shareUrl;
    if (linkReady(u)) return u;
    return /^https?:/.test(location.protocol) ? location.origin + location.pathname : null;
  }
  async function invite(mode = 'friend', opt = {}) {
    track(opt.to ? 'reply' : 'invite', { mode });
    const sentOk = () => track(opt.to ? 'invite_reply' : 'invite_send', { mode });   // 버튼만 누른 것 말고, 공유 창에서 보냈거나 링크를 복사했을 때
    const r = rec(), a = r && type(r.fingers.L1), b = r && type(r.fingers.R1), base = baseUrl();
    if (!base) { toast('배포된 주소에서만 초대 링크를 만들 수 있어요.'); return; }
    const q = new URLSearchParams();
    if (a && b) q.set('with', `${a.id}.${b.id}`);
    if (r && (r.name || DB.nick)) q.set('n', r.name || DB.nick);
    if (r && surveyDone(r.survey) && (r.sset || 'adult') === setOf(r, mode)) q.set('s', r.survey + (impOk(r.imp) ? r.imp : '0'.repeat(SVN())));
    if (r && isChild(r)) q.set('k', '1');
    if (r && sajuIndex(r) != null) q.set('g', String(sajuIndex(r)));
    if (r) q.set('f', r.id.slice(0, 12));
    if (r && !isChild(r) && C.showBirthNum) { const bn = birthNumOf(r); if (bn) q.set('bn', String(bn)); }
    if (r && !isChild(r) && KY()) { const ky = kyuseiOf(r); if (ky && ky.sure) q.set('ks', String(ky.hon)); }
    if (opt.to) {
      q.set('to', opt.to);
      const inv0 = invOf(r);
      if (inv0) { if (inv0.s) q.set('ys', inv0.s); if (inv0.a && inv0.b) q.set('yw', `${inv0.a}.${inv0.b}`); q.set('yg', Number.isInteger(inv0.g) ? String(inv0.g) : 'x'); if (inv0.ks) q.set('yks', String(inv0.ks)); }
    }
    q.set('m', mode); q.set('ref', opt.to ? `reply-${mode}` : `invite-${mode}`);
    if (r && !opt.to && q.get('s') && !(r.sent && r.sent.m === mode)) { r.sent = { m: mode, at: Date.now() }; r.updatedAt = Date.now(); render({ scrollY: window.scrollY }); }
    const url = `${base}${base.includes('?') ? '&' : '?'}${q.toString()}`;
    const nick = a && b ? nickOf(a, b) : '';
    const text = opt.to && !q.get('s') ? `나도 다 했어! 내 엄지엔 '${charName(b.id)}'${withJosa(charName(b.id), '이', '가').slice(charName(b.id).length)} 살아. 링크 누르면 네 도감에 들어가` : opt.gather ? `내 엄지엔 '${charName(b.id)}'${withJosa(charName(b.id), '이', '가').slice(charName(b.id).length)} 살아ㅋㅋ 네 엄지엔 누가 살아? 엄지 2개만 보고 나한테 보내 줘` : opt.to ? `나도 다 했어! 나는 '${nick}' 나왔어. 링크 누르면 우리 궁합 바로 보여` : !nick ? '내 엄지 별명은 뭘까? 2~3분이면 돼'
      : opt.num && KY() ? `나 '${starName(opt.num)}'이래. 너는 무슨 별이야? 지문이랑 같이 보면 은근 맞음ㅋㅋ 2~3분이면 돼`
      : opt.num ? `나 생일 숫자 ${opt.num}번 사람이래. 너는 몇 번이야? 지문이랑 같이 보면 은근 맞음ㅋㅋ 2~3분이면 돼`
      : mode === 'friend' ? `나 '${nick}'${withJosa(nick, '이래', '래').slice(nick.length)}ㅋㅋ 너는 무슨 별명이야? 우리 궁합도 나온대, 2~3분이면 돼`
      : mode === 'family' && r && isChild(r) ? `${r.name || '우리 아이'} 지문 결과 나왔어! 아이랑 궁합 보려면 엄지 2개만 골라봐, 2~3분이면 돼`
      : mode === 'family' ? `우리 가족 궁합 보자! 나는 '${nick}' 나왔어. 엄지 2개만 골라봐`
      : `우리 ${REL[mode] === '배우자' ? '부부' : ''} 궁합 볼래? 나는 '${nick}'${withJosa(nick, '이래', '래').slice(nick.length)}. 너도 엄지 2개만 골라봐, 2~3분이면 돼`.replace('우리  궁합', '우리 궁합');
    try {
      if (navigator.share) { await navigator.share({ title: '엄지 별명 · 궁합', text, url }); sentOk(); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); sentOk(); toast('링크를 복사했어요. 카톡이나 DM에 붙여 넣으세요.'); }
    catch (_) { dialog('초대 링크', `<p class="muted-text">아래 링크를 길게 눌러 복사해 보내 주세요.</p><p class="copy-box">${esc(url)}</p>`); }
  }

  const SCREENS = { home, guide, finger, review, result, report, records, compare, apply, intro, how, analyzing, survey, gather };

  /* ---------- actions ---------- */
  function announce(msg) { const el = document.getElementById('announcer'); el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 30); }
  let toastTimer;
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3600); }

  async function startCheck(subject) {
    const ongoing = [...DB.records].sort((a, b) => b.updatedAt - a.updatedAt).find(r => r.subject === subject && !r.done && answeredCount(r) > 0);
    if (ongoing) {
      const choice = await dialog('진행 중인 기록이 있어요', `<p><b>${esc(SUBJECTS[subject])}</b> 기록을 10개 중 ${answeredCount(ongoing)}개까지 골랐어요. 이어서 할까요?</p><p class="muted-text">새로 시작해도 진행 중인 기록은 ‘저장된 기록’에 남아요.</p>`, [{ label: '새로 시작', value: 'new' }, { label: '이어서 하기', value: 'resume' }]);
      if (choice === 'resume') return openRecord(ongoing.id);
      if (choice !== 'new') return;
    }
    go({ screen: 'guide', pendingSubject: subject, recordId: null });
  }
  async function chooseSubject(intro) {
    const v = await dialog('누구의 손가락을 볼까요?', `<p>${intro || '한 사람씩 따로 기록해요. 이름이나 생년월일은 묻지 않아요.'}</p><p class="muted-text">기록이 두 개 이상이면 결과 화면에서 나란히 볼 수 있어요.</p>`, [{ label: '나', value: 'self' }, { label: '아이', value: 'child' }, { label: '함께 온 사람', value: 'companion' }], { stacked: true, plain: true });
    if (v) startCheck(v);
  }
  function openRecord(id) {
    const r = rec(id); if (!r) return;
    if (r.done) return go({ screen: isFlow(r) ? 'report' : 'result', recordId: id });
    const step = firstMissing(r);
    if (step == null) return go({ screen: planDest(r), recordId: id });
    go({ screen: 'finger', recordId: id, step, editing: false });
  }
  function beginRecord() {
    const r = newRecord(UI.pendingSubject || 'self');
    DB.records.push(r);
    go({ screen: 'finger', recordId: r.id, step: 0, editing: false, stage: 'group', group: null });
  }
  function choose(value, focusSel) {
    { const r0 = rec(), k0 = FINGERS[UI.step].key, p0 = r0 && r0.fingers[k0]; if (r0 && type(value)) track(p0 && p0 !== value ? 'pick_change' : 'pick', { finger: k0, type: value, cam: !!pics[picKey()] }); }
    const r = rec(); if (!r || !validValue(value)) return;
    const key = FINGERS[UI.step].key;
    if (r.fingers[key] !== value) { r.fingers[key] = value; r.updatedAt = Date.now(); }
    const t = type(value);
    announce(t ? `${optText(t, FINGERS[UI.step])[0]} 선택됨` : '잘 모르겠어요 선택됨, 미확인으로 남겨요');
    if (t && (UI.stage !== 'type' || UI.group !== t.group)) { go({ stage: 'type', group: t.group }); return; }
    const y = window.scrollY;
    render({ scrollY: y });
    const el = app.querySelector(focusSel || `[data-action="pick"][data-value="${CSS.escape(value)}"]`);
    if (el) el.focus({ preventScroll: true });
    // 그림을 누르면 잠깐 선택 표시를 보여 준 뒤 다음 손가락으로 넘어간다 (고친 손가락은 제외)
    if (t && UI.stage === 'type') {
      const at = { step: UI.step, id: r.id };
      setTimeout(() => { if (UI.screen === 'finger' && UI.step === at.step && UI.recordId === at.id && !modal && canAdvance()) next(); }, 950);   // v12.54: 고른 걸 확인할 시간 (0.38초 → 0.95초)
    }
  }
  function next() {
    if (!canAdvance()) return;
    const r = rec(); r.updatedAt = Date.now();
    if (UI.editing) return finishEdit();
    let n = nextStepIn(r, UI.step);
    if (r.plan === 'four') while (n != null && answered(r.fingers[FINGERS[n].key])) n = nextStepIn(r, n);
    if (n != null) return go({ step: n });
    if (r.plan === 'four') { r.done = true; r.updatedAt = Date.now(); if (has(r, 'report')) { r.storyDone = true; UI.tab = 'detail'; r.justPaid = ''; r.fourNew = true; if (!(r.seenTabs || []).includes('detail')) r.seenTabs = [...(r.seenTabs || []), 'detail']; toast('검지까지 반영한 상세 풀이를 열었어요'); return go({ screen: 'report', tab: 'detail' }); } }
    go({ screen: planDest(r) });
  }
  function finishEdit() {
    const st = history.state, base = UI.editBase;
    if (st && st.fil === 3 && Number.isInteger(base) && (st.depth || 0) > base) { history.go(base - (st.depth || 0)); return; }
    go({ screen: editHome(rec()) }, { back: true });
  }
  /* 범위 넓히기: four → full. 이미 고른 손가락은 그대로 두고 빠진 손가락부터 이어서 고른다. */
  function widen(plan) {
    const r = rec(); if (!r) return;
    if (PLANS[plan].length > planOf(r).length) { r.plan = plan; r.done = false; r.updatedAt = Date.now(); }
    const step = firstMissing(r);
    if (step == null) return go({ screen: planDest(r) });
    go({ screen: 'finger', step, editing: false });
  }
  function editFinger(step) {
    const st = history.state;
    go({ screen: 'finger', step, editing: true, editBase: st && st.fil === 3 ? st.depth || 0 : null });
  }
  async function deleteRecord(id) {
    const r = rec(id); if (!r) return;
    const ok = await dialog('이 기록을 삭제할까요?', `<p><b>${esc(subjectName(r))}</b> · ${fmtDateTime(r.updatedAt)} 기록을 이 기기에서 지워요. 되돌릴 수 없어요.</p>`, [{ label: '취소', value: false }, { label: '삭제', value: true, cls: 'danger' }]);
    if (!ok) return;
    DB.records = DB.records.filter(x => x.id !== id);
    if (UI.recordId === id) UI.recordId = null;
    render({ scrollY: window.scrollY });
    toast('기록을 삭제했어요');
  }
  async function deleteAll() {
    const ok = await dialog('모든 기록을 삭제할까요?', `<p>이 기기에 저장된 기록 ${DB.records.length}개와 진행 상태를 모두 지워요. 되돌릴 수 없어요.</p>`, [{ label: '취소', value: false }, { label: '모두 삭제', value: true, cls: 'danger' }]);
    if (!ok) return;
    DB.records = []; DB.pals = []; DB.nick = ''; DB.notice = null;
    try { localStorage.removeItem(STORE_KEY); } catch (_) {}
    UI = { ...blankUI(), screen: 'records' };
    render({ top: true, focus: true });
    toast('이 기기의 기록을 모두 삭제했어요');
  }
  async function pickCompare() {
    const r = rec();
    const others = [...DB.records].filter(x => x.id !== r.id && answeredCount(x) > 0).sort((a, b) => b.updatedAt - a.updatedAt);
    if (!others.length) return;
    const v = await dialog('어떤 기록과 비교할까요?', '<p>같은 손가락끼리 나란히 보여드려요.</p>', others.slice(0, 6).map(x => ({ label: `${subjectName(x)} · ${fmtDateTime(x.updatedAt)}${x.done ? '' : ` (진행 ${answeredCount(x)}/10)`}`, value: x.id })), { stacked: true, plain: true });
    if (v) go({ screen: 'compare', compareId: v });
  }
  function recheck() {
    const r = rec();
    const step = FINGERS.findIndex(f => !type(r.fingers[f.key]));
    if (step >= 0) editFinger(step);
  }

  /* ---------- modal plumbing ---------- */
  let modal = null;
  function openModal(el, wire) {
    if (modal) modal.finish(false, true);
    const prevFocus = document.activeElement, y = window.scrollY;
    document.body.appendChild(el);
    return new Promise(resolve => {
      let done = false;
      const finish = (value, viaPop = false) => {
        if (done) return; done = true;
        if (el.cleanup) el.cleanup();
        try { el.close(); } catch (_) {}
        el.remove(); modal = null;
        document.documentElement.classList.remove('modal-open');
        if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
        if (prevFocus && prevFocus.isConnected) prevFocus.focus({ preventScroll: true });
        if (!viaPop && history.state && history.state.filModal) { ignorePop++; history.back(); waitPop().then(() => resolve(value)); }
        else resolve(value);
      };
      modal = { el, finish };
      el.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
      document.documentElement.classList.add('modal-open');
      el.showModal();
      try { history.pushState({ ...(history.state || {}), filModal: true }, ''); } catch (_) {}
      wire(finish);
    });
  }
  function dialog(title, body, actions = [{ label: '확인', value: true }], opts = {}) {
    const el = document.createElement('dialog');
    el.className = 'sheet' + (opts.wide ? ' sheet-wide' : '');
    el.setAttribute('aria-labelledby', 'sheet-title');
    const actionHtml = opts.actionsHtml || (actions.length ? `<div class="sheet-actions ${opts.stacked ? 'stacked' : ''}">${actions.map((a, i) => `<button type="button" class="btn ${a.cls || (opts.plain ? 'secondary' : i === actions.length - 1 ? 'primary' : 'secondary')}" data-dialog="${i}">${esc(a.label)}</button>`).join('')}</div>` : '');
    el.innerHTML = `<div class="sheet-inner"><div class="sheet-handle" aria-hidden="true"></div><div class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2><button type="button" class="icon-button" data-close aria-label="닫기">${icon('close')}</button></div><div class="sheet-body">${body}</div>${actionHtml}</div>`;
    return openModal(el, finish => {
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-dialog]');
        if (b) return finish(actions[Number(b.dataset.dialog)].value);
        if (e.target.closest('[data-close]') || e.target === el) return finish(false);
        const a = e.target.closest('[data-sheet-action]');
        if (a && opts.onAction) opts.onAction(a.dataset.sheetAction, finish, a);
      });
    });
  }
  function helpSheet() {
    return dialog('지문 살펴보는 방법', `${learn14(false)}${guideCards(true, !!(rec() && isFlow(rec())))}
      ${rec() && isFlow(rec()) ? '' : `<section class="help-more"><h3>기타 패턴과 ‘잘 모르겠어요’는 달라요</h3><p>기타 패턴의 노패턴형·특수문형은 자료에 실린 참고 유형이에요. 선이 흐리거나 판단이 어려우면 ‘잘 모르겠어요’를 골라 미확인으로 남기세요.</p></section>`}
      <section class="help-more"><h3>기록은 어디에 저장되나요?</h3><p>${storageText()}</p>${DB.records.length ? '<button type="button" class="text-link" data-sheet-action="records">저장된 기록 보기·삭제</button>' : ''}</section>
      <p class="source">분류·도식·실제 지문 예시: 지문적성검사 핵심 교육자료</p>`, [{ label: '닫기', value: false }], {
      onAction: (act, finish) => { if (act === 'records') finish('records'); }
    }).then(v => { if (v === 'records') go({ screen: 'records' }); });
  }

  /* ---------- image viewer with zoom ---------- */
  function openViewer(opts) {
    const fromFinger = UI.screen === 'finger' && !opts.readonly;
    const hand = opts.hand === 'L' || opts.hand === 'R' ? opts.hand : fromFinger ? FINGERS[UI.step].hand : 'R', vf = fromFinger ? FINGERS[UI.step] : null;
    let id = opts.id;
    const list = opts.kind === 'type' ? typesOf(type(id).group).map(t => t.id) : [];
    let mode = opts.kind === 'type' ? (DB.view === 'photo' && type(id).photo ? 'photo' : DB.view === 'diagram' ? 'diagram' : 'pair') : 'single';
    const el = document.createElement('dialog');
    el.className = 'viewer';
    el.setAttribute('aria-labelledby', 'viewer-title');
    let zoom = null;
    const paint = keepZoom => {
      const chosenNow = fromFinger ? rec().fingers[FINGERS[UI.step].key] : null;
      let title, sub, items, info, foot;
      if (opts.kind === 'overview') {
        title = '삼각점 개수로 큰 모양 나누기'; sub = '교육자료 PDF 5쪽';
        items = [{ src: C.classificationOverview, alt: '아치형 삼각점 0개, 루프형 1개, 홀형 좌우 각 1개 비교 그림', w: 1536, h: 1024, cap: '' }];
        info = '<p>빨간 원이 삼각점(델타), 파란 원이 중심점(코어)이에요. 아치형은 삼각점이 없고, 루프형은 1개, 홀형은 좌우에 1개씩 있어요. 중심점은 모양에 따라 뚜렷하지 않을 수 있어요.</p>';
        foot = `<button type="button" class="btn primary" data-v="close">닫기</button>`;
      } else {
        const t = type(id), g = group(t.group), idx = list.indexOf(id);
        title = fromFinger ? optText(t, vf)[0] : t.name; sub = `${g.name} · ${g.delta}${list.length > 1 ? ` · ${idx + 1}/${list.length}` : ''}`;
        const dia = { html: diaImg(t, hand, `${t.name} 교육자료 도식`), w: 480, h: t.imageCrop ? 480 : 560, cap: '도식' };
        const pho = t.photo ? { html: printPic(t, hand, `${t.name} 실제 지문 예시`), w: 260, h: 300, cap: '실제 지문' } : null;
        if (mode === 'photo' && !pho) mode = 'diagram';
        items = mode === 'pair' ? [dia, pho || { missing: true, cap: '실제 지문' }] : mode === 'photo' ? [pho] : [dia];
        info = `<p class="viewer-desc"><b>식별 포인트</b> ${esc(t.description)}</p>
          ${t.cue ? `<p>구분 포인트 · ${esc(t.cue)} <span class="source">(PDF ${t.cueSourcePage}쪽)</span></p>` : ''}
          <p>그림은 <b>${HANDS[hand]}</b>을 손바닥 쪽에서 본 방향이에요.${vf && t.group === 'loop' ? ` 고리 꼬리가 ${tailWord(t.id, vf)}으로 나가요.` : ''}</p>
          ${t.comparisonNote ? `<p class="caution">${esc(t.comparisonNote)}</p>` : ''}
          ${t.note ? `<p>${esc(t.note)}</p>` : ''}
          ${!t.photo ? '<p class="muted-text">이 유형은 원자료에 실제 지문 사진이 없어 도식만 보여드려요.</p>' : ''}
          <p class="source">교육자료 PDF ${t.sourcePage}쪽 (인쇄 ${t.sourcePage - 1}쪽)</p>`;
        foot = fromFinger
          ? (chosenNow === id ? `<button type="button" class="btn secondary" data-v="close">닫기</button><button type="button" class="btn primary" disabled>${icon('check')}선택돼 있어요</button>` : `<button type="button" class="btn secondary" data-v="close">닫기</button><button type="button" class="btn primary" data-v="select">이 모양 선택</button>`)
          : '<button type="button" class="btn primary" data-v="close">닫기</button>';
      }
      const t = opts.kind === 'type' ? type(id) : null;
      el.innerHTML = `<div class="viewer-inner">
        <div class="viewer-head">
          <button type="button" class="icon-button" data-v="close" aria-label="닫기">${icon('close')}</button>
          <div class="viewer-title"><h2 id="viewer-title">${esc(title)}</h2><small>${esc(sub)}</small></div>
          ${list.length > 1 ? `<div class="viewer-nav"><button type="button" class="icon-button" data-v="prev" aria-label="이전 모양: ${esc(type(list[(list.indexOf(id) - 1 + list.length) % list.length]).name)}">${icon('left')}</button><button type="button" class="icon-button" data-v="next" aria-label="다음 모양: ${esc(type(list[(list.indexOf(id) + 1) % list.length]).name)}">${icon('chevron')}</button></div>` : '<span class="icon-spacer"></span>'}
        </div>
        <div class="viewer-tools">
          ${t ? `<div class="view-switch" role="group" aria-label="이미지 종류">${Object.entries(VIEWS).map(([k, l]) => `<button type="button" data-v="mode" data-mode="${k}" aria-pressed="${mode === k}" ${k === 'photo' && !t.photo ? 'disabled title="실제 사진 없음"' : ''}>${l}</button>`).join('')}</div>` : '<span class="tools-label">두 번 탭하거나 두 손가락으로 확대</span>'}
          <div class="zoom-buttons"><button type="button" class="icon-button" data-v="zoom-out" aria-label="축소">${icon('minus')}</button><button type="button" class="icon-button" data-v="zoom-in" aria-label="확대">${icon('plus')}</button></div>
        </div>
        <div class="zoom-stage" tabindex="0" aria-label="확대 영역. 두 번 탭하거나 두 손가락으로 확대할 수 있어요">
          <div class="zoom-content">${items.map(it => it.missing ? `<figure class="zoom-item missing" data-aspect="0.857"><span>실제 사진 없음<br><small>원자료에 도식만 있어요</small></span><figcaption>${it.cap}</figcaption></figure>` : `<figure class="zoom-item" data-aspect="${(it.w / it.h).toFixed(4)}">${it.html || `<img src="${esc(it.src)}" alt="${esc(it.alt)}" width="${it.w}" height="${it.h}">`}${it.cap ? `<figcaption>${it.cap}</figcaption>` : ''}</figure>`).join('')}</div>
        </div>
        <div class="viewer-info">${info}</div>
        <div class="viewer-foot">${foot}</div>
      </div>`;
      const prevZoom = keepZoom && zoom ? zoom.level() : 1;
      if (zoom) zoom.destroy();
      zoom = zoomer(el.querySelector('.zoom-stage'), el.querySelector('.zoom-content'), el);
      zoom.set(prevZoom);
    };
    el.cleanup = () => { if (zoom) zoom.destroy(); };
    return openModal(el, finish => {
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-v]');
        if (!b || b.disabled) return;
        const v = b.dataset.v;
        if (v === 'close') return finish(false);
        if (v === 'select') return finish({ select: id });
        if (v === 'prev' || v === 'next') {
          const i = list.indexOf(id); id = list[(i + (v === 'next' ? 1 : -1) + list.length) % list.length];
          if (mode === 'photo' && !type(id).photo) mode = 'diagram';
          paint(false); el.querySelector(`[data-v="${v}"]`)?.focus(); announce(`${type(id).name} 이미지`); return;
        }
        if (v === 'mode') { mode = b.dataset.mode; paint(true); el.querySelector(`[data-mode="${mode}"]`)?.focus(); return; }
        if (v === 'zoom-in') zoom.step(1);
        if (v === 'zoom-out') zoom.step(-1);
      });
      paint(false);
    });
  }
  function zoomer(stage, content, root) {
    const LEVELS = [1, 1.5, 2, 3, 4];
    let z = 1, pinch = null, lastTap = 0, lastX = 0, lastY = 0, lastTouchToggle = 0;
    const items = () => [...content.querySelectorAll('.zoom-item')];
    const clamp = v => Math.min(4, Math.max(1, v));
    function layout() {
      const W = stage.clientWidth - 16, H = stage.clientHeight - 16, its = items(), n = its.length || 1, gap = 10;
      const capH = its.some(i => i.querySelector('figcaption')) ? 26 : 0;
      const per = (W - gap * (n - 1)) / n;
      const base = Math.max(80, Math.min(per, ...its.map(i => (H - capH) * Number(i.dataset.aspect || 1))));
      its.forEach(i => { i.style.width = Math.floor(base * z) + 'px'; });
    }
    function set(nz, cx, cy) {
      nz = clamp(nz);
      const rect = stage.getBoundingClientRect();
      const px = cx == null ? rect.width / 2 : cx, py = cy == null ? rect.height / 2 : cy;
      const fx = (stage.scrollLeft + px) / z, fy = (stage.scrollTop + py) / z;
      z = nz; layout();
      stage.scrollLeft = fx * z - px; stage.scrollTop = fy * z - py;
      stage.classList.toggle('zoomed', z > 1.01);
      const zin = root.querySelector('[data-v="zoom-in"]'), zout = root.querySelector('[data-v="zoom-out"]');
      if (zin) zin.disabled = z >= 3.99;
      if (zout) zout.disabled = z <= 1.01;
    }
    const stepZoom = dir => { const nextLevel = dir > 0 ? LEVELS.find(l => l > z + 0.01) : [...LEVELS].reverse().find(l => l < z - 0.01); set(nextLevel || (dir > 0 ? 4 : 1)); };
    const toggle = (x, y) => set(z > 1.01 ? 1 : 2.5, x, y);
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const onStart = e => { if (e.touches.length === 2) { const r = stage.getBoundingClientRect(); pinch = { d: dist(e.touches[0], e.touches[1]), z, r }; } };
    const onMove = e => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const [a, b] = e.touches;
      set(pinch.z * dist(a, b) / pinch.d, (a.clientX + b.clientX) / 2 - pinch.r.left, (a.clientY + b.clientY) / 2 - pinch.r.top);
    };
    const onEnd = e => { if (e.touches.length < 2) { if (pinch) lastTap = 0; pinch = null; } };
    const onPointerUp = e => {
      if (e.pointerType !== 'touch' || pinch) return;
      const now = Date.now();
      if (now - lastTap < 320 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 32) { const r = stage.getBoundingClientRect(); toggle(e.clientX - r.left, e.clientY - r.top); lastTap = 0; lastTouchToggle = now; }
      else { lastTap = now; lastX = e.clientX; lastY = e.clientY; }
    };
    const onDbl = e => { if (Date.now() - lastTouchToggle < 600) return; const r = stage.getBoundingClientRect(); toggle(e.clientX - r.left, e.clientY - r.top); };
    const onKey = e => { if (e.key === '+' || e.key === '=') { e.preventDefault(); stepZoom(1); } if (e.key === '-') { e.preventDefault(); stepZoom(-1); } };
    const onGesture = e => e.preventDefault();
    const onResize = () => set(z);
    stage.addEventListener('touchstart', onStart, { passive: true });
    stage.addEventListener('touchmove', onMove, { passive: false });
    stage.addEventListener('touchend', onEnd);
    stage.addEventListener('touchcancel', onEnd);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('dblclick', onDbl);
    stage.addEventListener('keydown', onKey);
    stage.addEventListener('gesturestart', onGesture);
    window.addEventListener('resize', onResize);
    content.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', () => layout(), { once: true }); });
    return {
      set: v => { layout(); set(v); },
      step: stepZoom,
      level: () => z,
      destroy: () => window.removeEventListener('resize', onResize)
    };
  }

  /* ---------- save & share ---------- */
  const shareSupported = (() => {
    try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })] })); }
    catch (_) { return false; }
  })();
  /* 이미지 카드: kind 'record' = 열 손가락 관찰 기록, 'report' = 간단 결과지 */
  const cards = {};
  const cardKey = (r, kind) => kind + ':' + r.id + ':' + JSON.stringify(r.fingers) + (kind === 'chemi' ? ':' + (r.survey || '') + (r.imp || '') + JSON.stringify(invOf(r) || {}) : '') + (kind === 'hidden' || kind === 'flow' ? ':' + (r.items || []).join(',') + (r.birth || '') : '') + (kind === 'star' || kind === 'together' ? ':' + (r.birth || '') + (r.cal || '') + (r.btime || '') : '');
  function getCard(r, kind = 'record') {
    if (GOODS().some(g => g.id === kind)) return drawGoods(r, kind);
    const k = cardKey(r, kind);
    if (!cards[kind] || cards[kind].key !== k) {
      cards[kind] = { key: k, promise: (kind === 'report' ? drawReportCard(r) : kind === 'quick' ? drawQuickCard(r) : kind === 'chemi' ? drawChemiCard(r) : kind === 'star' ? drawStarCard(r) : kind === 'together' ? drawTogetherCard(r) : kind === 'hidden' ? drawHiddenCard(r) : kind === 'flow' ? drawFlowCard(r) : drawCard(r)).catch(e => { cards[kind] = null; throw e; }) };
    }
    return cards[kind].promise;
  }
  const screenCardKind = () => { const r = rec(); return UI.screen === 'report' ? (r && isFlow(r) && !has(r, 'report') ? 'quick' : 'report') : 'record'; };
  function schedulePrepareCard() {
    const r = rec(); if (!r) return;
    const kind = screenCardKind(), screen = UI.screen;
    if (kind === 'report') { const rs = reportState(r); if (rs.error || rs.missing.length) return; }
    if (kind === 'quick' && !(type(r.fingers.L1) && type(r.fingers.R1))) return;
    const run = () => { if (UI.screen === screen && rec() === r) getCard(r, kind).catch(() => {}); };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 400);
  }
  const fileName = (r, kind) => { const d = new Date(r.updatedAt); return `finger-${kind}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.png`; };
  const loadImage = src => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
  const loadImages = async srcs => { const imgs = {}; await Promise.all([...new Set(srcs)].map(src => loadImage(src).then(img => { imgs[src] = img; }).catch(() => {}))); return imgs; };
  const fontsReady = async () => { if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (_) {} } };
  function canvasKit(W, H) {
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');
    const font = (weight, size) => `${weight} ${size}px "Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif`;
    const text = (str, x, y, size, color, weight = 400, align = 'left') => { g.font = font(weight, size); g.fillStyle = color; g.textAlign = align; g.fillText(str, x, y); };
    const fit = (str, size, weight, maxW) => { let s2 = size; g.font = font(weight, s2); while (g.measureText(str).width > maxW && s2 > 14) { s2 -= 1; g.font = font(weight, s2); } return s2; };
    const round = (x, y, w, h, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); };
    const contain = (im, x, y, w, h, rad, flip = false) => {
      round(x, y, w, h, rad); g.fillStyle = '#FFFFFF'; g.fill();
      if (!im) return;
      const sc = Math.min(w / im.width, h / im.height), dw = im.width * sc, dh = im.height * sc;
      g.save(); round(x, y, w, h, rad); g.clip(); if (flip) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); g.restore();
    };
    const toBlob = () => new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('canvas'))), 'image/png'));
    /* 한 글자씩 끊어 줄바꿈(한국어는 띄어쓰기 단위가 더 자연스러워 공백 우선, 넘치면 글자 단위) */
    const wrap = (str, x, y, size, color, weight, maxW, lineH, align = 'left', maxLines = 3) => {
      g.font = font(weight, size);
      const words = String(str).split(' '), lines = [];
      let cur = '';
      words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; while (g.measureText(cur).width > maxW && cur.length > 1) { let i = cur.length; while (i > 1 && g.measureText(cur.slice(0, i)).width > maxW) i--; lines.push(cur.slice(0, i)); cur = cur.slice(i); } } });
      if (cur) lines.push(cur);
      lines.slice(0, maxLines).forEach((ln, i) => text(ln, x, y + i * lineH, size, color, weight, align));
      return Math.min(lines.length, maxLines);
    };
    return { canvas, g, font, text, fit, round, contain, toBlob, wrap };
  }
  async function drawCard(r) {
    await fontsReady();
    const s = tally(r);
    const imgs = await loadImages(FINGERS.map(f => type(r.fingers[f.key])).filter(Boolean).map(diaSrc));
    const W = 1080, H = 1640, P = 64;
    const { g, font, text, fit, round, contain, toBlob } = canvasKit(W, H);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', P, 96, 26, '#ffd45e', 700);
    text('열 손가락 지문 모양 기록', P, 176, 58, '#FFFFFF', 750);
    text(`${subjectName(r)} · ${fmtDate(r.updatedAt)} · 직접 보고 고른 모양`, P, 228, 28, '#dccfcb');
    [['확인', s.confirmed, '#ffd45e'], ['미확인', s.unknown, s.unknown ? '#FFD98A' : '#dccfcb'], ['합계', 10, '#FFFFFF']].forEach(([label, n, color], i) => {
      const x = P + i * 200; round(x, 262, 180, 64, 18); g.fillStyle = '#36427a'; g.fill();
      text(String(n), x + 28, 306, 34, color, 750); text(label, x + 80, 304, 24, '#dccfcb', 500);
    });
    const cellGap = 14, cellW = (W - 2 * P - cellGap * 4) / 5, imgH = Math.round(cellW / 0.857);
    ['L', 'R'].forEach((h, hi) => {
      const top = 372 + hi * (imgH + 150);
      text(HANDS[h], P, top + 26, 30, '#ffc9a3', 700);
      FINGERS.filter(f => f.hand === h).forEach((f, j) => {
        const x = P + j * (cellW + cellGap), y = top + 74, t = type(r.fingers[f.key]);
        text(f.digit, x + cellW / 2, top + 60, 24, '#dccfcb', 500, 'center');
        round(x, y, cellW, imgH, 14);
        if (t && imgs[diaSrc(t)]) {
          contain(imgs[diaSrc(t)], x, y, cellW, imgH, 14, diaFlip(t, h));
          g.lineWidth = 4; g.strokeStyle = group(t.group).color; round(x, y, cellW, imgH, 14); g.stroke();
        } else {
          g.fillStyle = '#372c31'; g.fill(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = '#93838a'; g.stroke(); g.setLineDash([]);
          text('?', x + cellW / 2, y + imgH / 2 + 22, 64, '#b9aaab', 700, 'center');
        }
        const label = t ? t.name : '미확인';
        text(label, x + cellW / 2, y + imgH + 44, fit(label, 30, 700, cellW), t ? '#FFFFFF' : '#FFD98A', 700, 'center');
      });
    });
    let y = 372 + 2 * (imgH + 150) + 20;
    text('큰 모양 구성', P, y, 30, '#FFFFFF', 700);
    const items = [...C.patternGroups.map(gr => [gr.name, s.groups[gr.id], gr.color]), ['미확인', s.unknown, UNKNOWN_COLOR]];
    let bx = P; const bw = W - 2 * P;
    round(P, y + 26, bw, 30, 15); g.fillStyle = '#46538c'; g.fill();
    g.save(); round(P, y + 26, bw, 30, 15); g.clip();
    items.forEach(([, n, color]) => { if (n) { g.fillStyle = color; g.fillRect(bx, y + 26, bw * n / 10, 30); bx += bw * n / 10; } });
    g.restore();
    let lx = P;
    items.forEach(([name, n, color]) => {
      g.fillStyle = color; g.beginPath(); g.arc(lx + 9, y + 96, 9, 0, Math.PI * 2); g.fill();
      const label = `${name} ${n}`; text(label, lx + 26, y + 105, 26, n ? '#f7efe9' : '#b9aaab', 500);
      g.font = font(500, 26); lx += 26 + g.measureText(label).width + 30;
    });
    y += 170;
    text('가장 많이 선택한 모양', P, y, 26, '#dccfcb', 500);
    const topLine = !s.confirmed ? '아직 확인한 모양이 없어요' : s.noLeader ? '모든 모양을 1개씩 골랐어요' : `${s.top.map(t => t.name).join(' · ')} ${s.max}개${s.top.length > 1 ? ' (공동)' : ''}`;
    text(topLine, P, y + 56, fit(topLine, 44, 750, W - 2 * P), '#ffd45e', 750);
    y += 120;
    g.fillStyle = '#46538c'; g.fillRect(P, y, W - 2 * P, 2);
    text('직접 보고 고른 모양의 관찰 기록이에요. 자동 판독이나 성격·적성 진단이 아니에요.', P, y + 52, fit('직접 보고 고른 모양의 관찰 기록이에요. 자동 판독이나 성격·적성 진단이 아니에요.', 26, 400, W - 2 * P), '#dccfcb');
    text('참고 이미지 · 지문적성검사 핵심 교육자료', P, y + 96, 22, '#b9aaab');
    return toBlob();
  }
  async function drawReportCard(r) {
    const rs = reportState(r);
    if (rs.error || rs.missing.length) throw new Error('report');
    await fontsReady();
    const imgs = await loadImages(rs.slots.map(s => diaSrc(s.t)));
    const { axis, career } = rs, core = rs.slots[0].t, kw = rs.ref(core.name).keywords.slice(0, 4);
    const W = 1080, P = 64, CW = W - 2 * P;
    const nB = career.balance.length;
    const yFingers = 580, yAxis = yFingers + 430, yBal = yAxis + 200, yWork = yBal + 60 + nB * 56 + 60, yDir = yWork + 280, ySec = yDir + 60 + career.axes.length * 56 + 60, yFoot = ySec + 60 + career.sectors.length * 92 + 20;
    const H = yFoot + 170;
    const { g, text, fit, round, contain, toBlob } = canvasKit(W, H);
    const head = (str, y) => text(str, P, y, 30, '#FFFFFF', 700);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', P, 96, 26, '#ffd45e', 700);
    text('지문 모양 간단 결과지', P, 174, 58, '#FFFFFF', 750);
    const sub = `${subjectName(r)} · ${fmtDate(r.updatedAt)} · 직접 고른 양손 엄지·검지 기준`;
    text(sub, P, 226, fit(sub, 27, 400, CW), '#dccfcb');
    // 핵심 성향
    round(P, 264, CW, 236, 24); g.fillStyle = '#36427a'; g.fill();
    contain(imgs[diaSrc(core)], P + 24, 284, 168, 196, 16, diaFlip(core, 'L'));
    g.lineWidth = 4; g.strokeStyle = group(core.group).color; round(P + 24, 284, 168, 196, 16); g.stroke();
    text('왼손 엄지 · 핵심 성향', P + 224, 334, 26, '#dccfcb', 500);
    text(core.name, P + 224, 414, 70, '#ffd45e', 800);
    const kwLine = kw.map(k => '#' + k).join('  ');
    if (kwLine) text(kwLine, P + 224, 466, fit(kwLine, 28, 500, CW - 248), '#f7efe9', 500);
    // 네 손가락
    head('네 손가락', yFingers);
    const cw = (CW - 3 * 18) / 4, ih = 196;
    rs.slots.forEach((s, i) => {
      const x = P + i * (cw + 18);
      text(s.role, x + cw / 2, yFingers + 52, 22, s.slot === 'core' ? '#ffd45e' : '#dccfcb', 600, 'center');
      text(s.f.label, x + cw / 2, yFingers + 86, fit(s.f.label, 25, 600, cw), '#f7efe9', 600, 'center');
      contain(imgs[diaSrc(s.t)], x, yFingers + 104, cw, ih, 14, diaFlip(s.t, s.f.hand));
      g.lineWidth = 4; g.strokeStyle = group(s.t.group).color; round(x, yFingers + 104, cw, ih, 14); g.stroke();
      text(s.t.name, x + cw / 2, yFingers + 104 + ih + 46, fit(s.t.name, 32, 700, cw), '#FFFFFF', 700, 'center');
    });
    // 감성·이성
    head('감성 · 이성 비중', yAxis);
    round(P, yAxis + 28, CW, 40, 20); g.fillStyle = '#46538c'; g.fill();
    g.save(); round(P, yAxis + 28, CW, 40, 20); g.clip();
    g.fillStyle = '#F0B8C8'; g.fillRect(P, yAxis + 28, CW * axis.emotionalPct / 100, 40);
    g.fillStyle = '#ffc9a3'; g.fillRect(P + CW * axis.emotionalPct / 100, yAxis + 28, CW * axis.rationalPct / 100, 40);
    g.restore();
    text(`감성 ${axis.emotionalPct}%`, P, yAxis + 112, 30, '#F0B8C8', 700);
    text(`이성 ${axis.rationalPct}%`, W - P, yAxis + 112, 30, '#ffc9a3', 700, 'right');
    // 성향 비중
    head('성향 비중', yBal);
    career.balance.forEach((b, i) => {
      const y = yBal + 60 + i * 56, t = C.types.find(x => x.name === b.label), bx = P + 190, bw = CW - 190 - 110;
      text(b.label, P, y + 10, 28, '#f7efe9', 600);
      round(bx, y - 12, bw, 24, 12); g.fillStyle = '#46538c'; g.fill();
      if (b.count > 0) { round(bx, y - 12, Math.max(24, bw * b.count / 100), 24, 12); g.fillStyle = t ? group(t.group).color : '#ffc9a3'; g.fill(); }
      text(`${b.count}%`, W - P, y + 10, 28, '#FFFFFF', 700, 'right');
    });
    // 일 방식
    head('잘 맞을 수 있는 일 방식', yWork);
    career.workStyles.forEach((w, i) => {
      const y = yWork + 62 + i * 84;
      text(`${i + 1}. ${w.name}`, P, y, fit(`${i + 1}. ${w.name}`, 32, 700, CW), '#ffd45e', 700);
      text(w.desc, P + 34, y + 38, fit(w.desc, 25, 400, CW - 34), '#dccfcb');
    });
    // 네 가지 방향
    head('강점이 드러나는 네 가지 방향', yDir);
    career.axes.forEach((a, i) => {
      const y = yDir + 62 + i * 56, win = a.dominant === 'on' ? a.onLabel : a.offLabel;
      text(a.label, P, y, 28, '#f7efe9', 500);
      text(`${win} 쪽 ${pctOf(a, a.dominant)}%`, W - P, y, 28, '#FFFFFF', 700, 'right');
    });
    // 계열
    head('살펴볼 만한 계열', ySec);
    career.sectors.forEach((sec, i) => {
      const y = ySec + 62 + i * 92, jobs = sec.jobs.slice(0, 3).join(' · ');
      text(`${i + 1}. ${sec.name}`, P, y, fit(`${i + 1}. ${sec.name}`, 31, 700, CW), '#FFFFFF', 700);
      text(jobs, P + 34, y + 40, fit(jobs, 24, 400, CW - 34), '#dccfcb');
    });
    g.fillStyle = '#46538c'; g.fillRect(P, yFoot, CW, 2);
    const d1 = '양손 엄지·검지를 직접 보고 고른 모양으로 계산한 참고용 결과지예요.', d2 = '검증된 심리·적성 진단이 아니에요. 사진 자동 판독을 하지 않았어요.';
    text(d1, P, yFoot + 50, fit(d1, 25, 400, CW), '#dccfcb');
    text(d2, P, yFoot + 88, fit(d2, 25, 400, CW), '#dccfcb');
    text('계산 기준 · 핑거인사이트랩 간단 결과지 · 참고 이미지 · 지문적성검사 핵심 교육자료', P, yFoot + 130, fit('계산 기준 · 핑거인사이트랩 간단 결과지 · 참고 이미지 · 지문적성검사 핵심 교육자료', 21, 400, CW), '#b9aaab');
    return toBlob();
  }
  /* 인스타 스토리 크기(1080×1920) 공유 카드: 겉(왼손 엄지) vs 속(오른손 엄지). 이름은 넣지 않는다. */
  async function drawQuickCard(r) {
    const a = type(r.fingers.L1), b = type(r.fingers.R1); if (!a || !b) throw new Error('hook');
    await fontsReady();
    const chSrc = (t, m) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(charSvg(t.id, m).replace('<svg ', '<svg width="440" height="480" '));
    const srcA = chSrc(a, a.id === b.id ? 0 : 1), srcB = chSrc(b, 2), imgs = await loadImages([srcA, srcB]), kid = isChild(r), one = a.id === b.id;
    const W = 1080, H = 1920, P = 80, CW = W - 2 * P, NV = '#27315b', BG = kid ? '#F1FAF5' : '#FFFBF2', HL = kid ? '#BDE5CF' : '#FFD45E', HD = kid ? '#93CDAE' : '#EDB93A';
    const { g, text, fit, round, toBlob, wrap } = canvasKit(W, H);
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', W / 2, 118, 28, NV, 750, 'center');
    text(kid ? '우리 아이 엄지에 사는 캐릭터' : '내 엄지에 사는 캐릭터', W / 2, 206, 44, '#4b5377', 650, 'center');
    const nick = nickOf(a, b); text(nick, W / 2, 330, fit(nick, 122, 900, CW), NV, 900, 'center');
    const kws = tagsOf(a, b, r).slice(0, 3).map(k => (String(k).startsWith('#') ? k : '#' + k)); { let sz = 36, ws; for (;; sz--) { ws = kws.map(k => { text(k, -9999, -9999, sz, NV, 750); return g.measureText(k).width + 48; }); if (ws.reduce((x, y) => x + y + 16, -16) <= CW || sz < 22) break; } let x = (W - ws.reduce((p, q) => p + q + 16, -16)) / 2; kws.forEach((k, i) => { round(x, 386, ws[i], 68, 34); g.fillStyle = kid ? '#DDF2E6' : '#FFEFC2'; g.fill(); text(k, x + ws[i] / 2, 386 + 34 + sz * .36, sz, NV, 750, 'center'); x += ws[i] + 16; }); }
    /* 지문 결 언덕 */
    g.save(); g.beginPath(); g.rect(0, 480, W, 690); g.clip(); g.beginPath(); g.ellipse(W / 2, 1260, 640, 420, 0, 0, Math.PI * 2); g.fillStyle = HL; g.fill(); g.lineWidth = 9; g.strokeStyle = HD; for (let i = 1; i < 9; i++) { g.beginPath(); g.ellipse(W / 2, 1260, 640 - i * 44, 420 - i * 40, 0, 0, Math.PI * 2); g.stroke(); } g.restore();
    const put = (src, x, y, w) => { const im = imgs[src]; if (im) g.drawImage(im, x, y, w, w * 480 / 440); }, label = (t, role, x) => { const n = charName(t.id) || t.name; round(x - 190, 1070, 380, 118, 59); g.fillStyle = '#FFFFFF'; g.fill(); text(n, x, 1122, 46, NV, 900, 'center'); text(role + ' · ' + t.name, x, 1164, 28, '#4b5377', 650, 'center'); };
    if (one) { put(srcA, W / 2 - 290, 470, 580); label(a, '양손 모두', W / 2); } else { put(srcA, 28, 520, 520); put(srcB, W - 548, 520, 520); label(a, '왼손', 288); label(b, '오른손', W - 288); }
    /* 반전 매력 */
    const ma = mirrorOf(r, a), mb = mirrorOf(r, b); round(P - 20, 1226, CW + 40, 350, 44); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 3; g.strokeStyle = kid ? '#CFE6D8' : '#F0E3C4'; g.stroke();
    text(kid ? '우리 아이의 반전 매력' : '나만의 반전 매력', W / 2, 1298, 34, '#4b5377', 750, 'center');
    if (ma && mb) { const s1 = '겉으로는 ' + ma.seen; text(s1, W / 2, 1372, fit(s1, 40, 650, CW - 20), '#4b5377', 650, 'center'); const s2 = mb.real.replace(/^사실은 /, ''); g.font = '900 50px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif'; const z = fit(s2, 50, 900, CW - 20); if (z >= 40) text(s2, W / 2, 1478, z, NV, 900, 'center'); else wrap(s2, W / 2, 1446, 50, NV, 900, CW - 30, 64, 'center', 2); }
    { const G = signatureOf(r); if (G && (G.st || G.S)) { const code = [G.st ? G.st.ko + ' 일간' : '', G.S ? G.S.name : ''].filter(Boolean).join('  ×  '); text(code, W / 2, 1556, 27, '#4b5377', 650, 'center'); } }
    round(P - 20, 1606, CW + 40, 206, 44); g.fillStyle = NV; g.fill();
    { const q = kid ? '엄마·아빠 엄지엔 누가 살까?' : charOf(b.id).ask || '너의 엄지엔 누가 살아?'; text(q, W / 2, 1696, fit(q, 50, 850, CW - 40), '#FFFFFF', 850, 'center'); }
    const site = (baseUrl() || '').replace(/^https?:\/\//, '').replace(/\/$/, ''), cta = site && !/^(localhost|127\.)/.test(site) ? `너는 누구야? 엄지 2개면 끝 · ${site}` : '너는 누구야? 엄지 2개면 끝 · 프로필 링크에서';
    text(cta, W / 2, 1766, fit(cta, 32, 600, CW - 40), '#ffd45e', 600, 'center');
    text('직접 고른 모양으로 보는 참고용 풀이예요', W / 2, 1872, 26, '#4b5377', 500, 'center');
    return toBlob();
  }
  /* 친구·연인·가족 케미 카드 (인스타 스토리 크기) — 이름 없이 별명만 */
  async function drawChemiCard(r) {
    const inv = invOf(r), b = type(r.fingers.R1), a = type(r.fingers.L1), ia = inv && type(inv.a), ib = inv && type(inv.b);
    if (!inv || !a || !b || !ia || !ib || !inv.s) throw new Error('chemi');
    const c = compatFull(r, b, inv), kid = !!inv.k;
    await fontsReady();
    const cs = t => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(charSvg(t.id, 1).replace('<svg ', '<svg width="440" height="480" ')), c1 = cs(ib), c2 = cs(b), im2 = await loadImages([c1, c2]);
    const W = 1080, H = 1920, P = 80, CW = W - 2 * P;
    const { g, text, fit, round, wrap, toBlob } = canvasKit(W, H);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 640, 40, W / 2, 640, 700); glow.addColorStop(0, '#ffd45e33'); glow.addColorStop(1, '#27315b00');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    text('FINGER INSIGHT LAB', W / 2, 150, 30, '#ffd45e', 700, 'center');
    text(kid ? '우리 집 케미 지수' : `우리 ${REL[inv.m] || ''} 케미 지수`.replace('  ', ' '), W / 2, 280, 50, '#f7efe9', 600, 'center');
    const n1 = nickOf(ia, ib), n2 = nickOf(a, b);
    text(n1, W / 2, 400, fit(n1, 64, 800, CW), '#FFFFFF', 800, 'center');
    text('×', W / 2, 480, 54, '#F0B8C8', 800, 'center');
    text(n2, W / 2, 570, fit(n2, 64, 800, CW), '#FFFFFF', 800, 'center');
    if (im2[c1]) g.drawImage(im2[c1], 40, 600, 290, 316); if (im2[c2]) g.drawImage(im2[c2], W - 330, 600, 290, 316);
    text(String(c.score), W / 2, 820, 200, '#ffd45e', 850, 'center');
    text(c.label, W / 2, 920, fit(c.label, 54, 800, CW), '#FFFFFF', 800, 'center');
    let y = 1010;
    const box = (title, list, color) => {
      if (!list.length) return;
      const h = 96 + list.length * 64;
      round(P, y, CW, h, 28); g.fillStyle = '#36427a'; g.fill();
      text(title, P + 40, y + 56, 32, color, 750);
      list.forEach((x, i) => text(`· ${x}`, P + 40, y + 120 + i * 64, fit(`· ${x}`, 36, 500, CW - 80), '#f7efe9', 500));
      y += h + 28;
    };
    box('잘 맞는 점', c.good.slice(0, 2), '#ffd45e');
    box('부딪히는 점', c.bad.slice(0, 1), '#FFD98A');
    const by = H - 300;
    round(P, by, CW, 150, 32); g.fillStyle = '#4b5377'; g.fill();
    const q = kid ? '우리 집은 몇 점? 엄지 2개로 2~3분' : '너랑 나는 몇 점? 엄지 2개로 2~3분';
    text(q, W / 2, by + 92, fit(q, 44, 750, CW - 40), '#FFFFFF', 750, 'center');
    text('직접 고른 모양과 답변으로 보는 참고용 풀이예요', W / 2, H - 80, 26, '#b9aaab', 400, 'center');
    return toBlob();
  }
  /* 나의 별 공유 카드 (본명성·월명성) */
  async function drawStarCard(r) {
    const F = KY(), k = kyuseiOf(r); if (!F || !k || !k.sure) throw new Error('star');
    const K = C.kyusei, H = K.star[k.hon], G = K.star[k.get], child = isChild(r);
    await fontsReady();
    const W = 1080, H2 = 1920, P = 80, CW = W - 2 * P;
    const { g, text, fit, round, toBlob } = canvasKit(W, H2);
    g.fillStyle = '#27315b'; g.fillRect(0, 0, W, H2);
    const glow = g.createRadialGradient(W / 2, 760, 40, W / 2, 760, 760); glow.addColorStop(0, '#3C4F9E66'); glow.addColorStop(1, '#27315b00');
    g.fillStyle = glow; g.fillRect(0, 0, W, H2);
    text('FINGER INSIGHT LAB', W / 2, 150, 30, '#ffd45e', 700, 'center');
    const q = child ? `${nim(r)}는 어떤 별일까?` : `${nim(r)}은 어떤 별일까?`;
    text(q, W / 2, 290, fit(q, 58, 800, CW), '#FFFFFF', 800, 'center');
    const star = (n, x, lab) => {
      const S = F.STARS[n], col = K.elColor[S.el] || '#ffe6a3', w = (CW - 40) / 2;
      round(x, 400, w, 640, 40); g.fillStyle = '#36427a'; g.fill();
      g.lineWidth = 4; g.strokeStyle = col + '88'; g.stroke();
      text(lab, x + w / 2, 480, 36, '#f1e6e0', 750, 'center');
      text(String(n), x + w / 2, 720, 230, col, 900, 'center');
      text(S.name, x + w / 2, 850, fit(S.name, 60, 850, w - 40), '#FFFFFF', 850, 'center');
      text(`${S.hanja} · ${F.EL_KO[S.el]}`, x + w / 2, 930, 32, '#dccfcb', 500, 'center');
      text(lab === '본명성' ? '태어난 해의 별' : '태어난 달의 별', x + w / 2, 990, 28, '#b9aaab', 500, 'center');
    };
    star(k.hon, P, '본명성'); star(k.get, P + (CW - 40) / 2 + 40, '월명성');
    const kw = `${H.kw.split(' · ')[0]} × ${G.kw.split(' · ')[1] || G.kw.split(' · ')[0]}`;
    text(kw, W / 2, 1160, fit(kw, 64, 850, CW), '#ffd45e', 850, 'center');
    const nk = nickOf(type(r.fingers.L1), type(r.fingers.R1));
    if (nk) text(`지문 별명 · ${nk}`, W / 2, 1250, fit(`지문 별명 · ${nk}`, 40, 650, CW), '#f7efe9', 650, 'center');
    const by = H2 - 330;
    round(P, by, CW, 160, 32); g.fillStyle = '#4b5377'; g.fill();
    const sq = K.share && K.share.q || '너는 무슨 별이야?';
    text(sq, W / 2, by + 98, fit(sq, 46, 750, CW - 40), '#FFFFFF', 750, 'center');
    text(K.share && K.share.foot || '', W / 2, H2 - 80, 26, '#b9aaab', 400, 'center');
    return toBlob();
  }
  async function saveImage(kind = 'record') {
    const r = rec(); if (!r) return;
    track('share', { card: kind });
    let blob;
    try { blob = await getCard(r, kind); } catch (_) { toast('이미지를 만들지 못했어요. 화면 캡처로 보관해 주세요.'); return; }
    const url = URL.createObjectURL(blob), name = fileName(r, kind);
    const GD = GOODS().find(g => g.id === kind), label = GD ? GD.name : kind === 'report' ? '지문 풀이 결과지' : kind === 'quick' ? '엄지 별명 카드' : kind === 'chemi' ? '케미 카드' : kind === 'star' ? '나의 별 카드' : kind === 'together' ? '세 가지가 함께 말한 나' : kind === 'hidden' ? '내가 몰랐던 나' : kind === 'flow' ? '2027 나의 흐름' : '열 손가락 지문 모양 기록';
    await dialog(GD ? GD.name : kind === 'report' ? '결과지 이미지' : kind === 'quick' ? '별명 카드 (인스타 스토리 크기)' : kind === 'chemi' ? '케미 카드 (인스타 스토리 크기)' : kind === 'star' ? '나의 별 카드 (인스타 스토리 크기)' : kind === 'together' ? '세 가지가 함께 말한 나 (인스타 스토리 크기)' : kind === 'hidden' ? '내가 몰랐던 나 (인스타 스토리 크기)' : kind === 'flow' ? '2027 나의 흐름 (인스타 스토리 크기)' : '기록 이미지', `<img class="card-preview" src="${url}" alt="${label} 이미지">
      <p class="muted-text">‘이미지 내려받기’가 동작하지 않는 앱(카카오톡·인스타그램 안의 브라우저 등)에서는 위 이미지를 길게 눌러 저장하세요.</p>`, [], {
      actionsHtml: `<div class="sheet-actions"><button type="button" class="btn secondary" data-close>닫기</button><a class="btn primary" href="${url}" download="${name}">${icon('download')}이미지 내려받기</a></div>`,
      wide: true
    });
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function shareImage(kind = 'record') {
    const r = rec(); if (!r) return;
    try {
      const blob = await getCard(r, kind);
      const file = new File([blob], fileName(r, kind), { type: 'image/png' });
      if (!navigator.canShare || !navigator.canShare({ files: [file] })) { saveImage(kind); return; }
      await navigator.share({ files: [file], title: kind === 'report' ? '지문 풀이 결과지' : kind === 'quick' ? '겉과 속 지문 카드' : '열 손가락 지문 모양 기록' });
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      toast('이 브라우저에서 공유하지 못했어요. 이미지로 저장해 주세요.');
    }
  }

  /* ---------- events ---------- */
  let swipe = null;
  app.addEventListener('touchstart', e => { if (e.target.closest('.story') && e.touches.length === 1) swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  app.addEventListener('touchend', e => {
    if (!swipe || modal) { swipe = null; return; }
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y; swipe = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const btn = app.querySelector(dx < 0 ? '.st-next' : '.st-prev'); if (btn) btn.click();
  }, { passive: true });
  app.addEventListener('change', e => { const f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('.b-confirm') && /^(by|bm|bd|cal)$/.test(e.target.name || '')) birthConfirm(f); });
  app.addEventListener('click', async e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled || modal) return;
    const v = b.dataset.value;
    switch (b.dataset.action) {
      case 'back': appBack(); break;
      case 'help': helpSheet(); break;
      case 'start-self': startCheck('self'); break;
      case 'meet': meet(v, true); track('char_tap', { type: v }); break;
      case 'peek': { const el = app.querySelector('.peek14'); if (el) { el.hand = el.ready = true; el.classList.remove('fast'); peekTo(el, +el.dataset.i + Number(v)); } break; }
      case 'start-intro': go({ screen: 'intro', recordId: null }); break;
      case 'family-self': { const r = rec(); if (r && type(r.fingers.L1) && type(r.fingers.R1)) DB.invite = { a: r.fingers.L1, b: r.fingers.R1, n: r.name || '', m: 'family', s: surveyReady(r) ? r.survey + r.imp : '', g: sajuIndex(r), k: isChild(r) ? 1 : 0 }; go({ screen: 'how', pendingSubject: 'self', recordId: null }); break; }
      case 'answer': answerSurvey(v); break;
      case 'start-survey': { const r = rec(); if (r && invOf(r) && REL[invOf(r).m]) r.srel = invOf(r).m; if (r && (r.sset || 'adult') !== setOf(r)) { r.survey = ''; r.imp = ''; } go({ screen: 'survey', sq: 0, after: null }); break; }
      case 'compat-start': { const r = rec(), m = REL[v] ? v : 'friend'; if (r) r.srel = m; if (surveyReady(r, m)) invite(m); else { if (r && (r.sset || 'adult') !== setOf(r, m)) { r.survey = ''; r.imp = ''; } go({ screen: 'survey', sq: 0, after: `invite-${m}` }); } break; }
      case 'must': toggleMust(Number(v)); break;
      case 'survey-done': finishSurvey(rec()); break;
      case 'channel-unlock': channelUnlock(); break;
      case 'dating': openDating(); break;
      case 'pay-report': pay('report'); break;
      case 'pay-monthly': { const r = rec(); if (!r) break; if (!sajuOf(r)) { toast('생년월일이 있어야 매달 흐름을 보내 드릴 수 있어요. 사주 탭에서 넣어 주세요.'); r.storyDone = true; UI.tab = 'saju'; render({ scrollY: 0 }); break; } pay('monthly', true); break; }
      case 'go-four': { const r = rec(); if (r) { r.plan = 'four'; const st = firstMissing(r); if (st != null) go({ screen: 'finger', step: st, editing: false, stage: 'group', group: null }); else go({ screen: 'report' }); } break; }
      case 'rate': rateCompat(Number(v), b); break;
      case 'hit': {
        const r = rec(), [hi, ans] = String(v || '').split(':');
        if (r && /^[0-4]$/.test(hi) && (ans === 'y' || ans === 'n')) {
          r.hits = { ...(r.hits || {}), [hi]: ans };
          const ta = type(r.fingers.L1), tb = type(r.fingers.R1), L = ta && tb ? hitList(r, ta, tb) : [];
          if (L.length && L.every((_, k) => r.hits[k]) && !r.hitSent) {
            r.hitSent = true;
            postLead({ kind: 'hit', rid: r.id, subject: r.subject, thumbs: { L1: ta.name, R1: tb.name }, hits: L.map((q, k) => ({ q, a: r.hits[k] })), submittedAt: new Date().toISOString() }).catch(() => {});
          }
          render({ scrollY: window.scrollY });
        }
        break;
      }
      case 'story-next': { const r = rec(); if (r) { r.slide = (r.slide || 0) + 1; track('slide', { n: r.slide }); render({ scrollY: 0 }); } break; }
      case 'pay-only': pay(C.products && C.products[v] ? v : 'report', true); break;
      case 'send-review': {
        /* v12.55: 회사 서버에 전송이 성공한 뒤에만 '접수 완료'. 보내는 중엔 버튼을 막고, 실패하면 쓴 글을 그대로 두고 다시 보낼 수 있게 */
        const r = rec(), f = b.closest('form'); if (!r || !f || b.disabled) break;
        const fd = new FormData(f), text = String(fd.get('text') || '').trim(), agree = !!f.querySelector('[name=agree]:checked'), show = fd.get('show') === 'anon' ? 'anon' : 'nick';
        const err = f.querySelector('.rv-err');
        if (text.length < 5) { toast('후기를 조금만 더 적어 주세요'); break; }
        if (!agree) { toast('공개 동의에 체크해 주세요'); break; }
        if (!leadReady()) { toast('후기 접수 준비 중이에요'); break; }
        const label = b.textContent; b.disabled = true; b.textContent = '보내는 중…'; if (err) err.hidden = true;
        try {
          const res = await fetch(C.lead.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'review', algo: C.algoVersion || '', rid: r.id, name: r.name || '', show, publicName: show === 'anon' ? '익명' : (r.name ? r.name.slice(0, 1) + '○' : '익명'), text, items: r.items || [], product: (r.items || []).includes('bundle') ? '전체 결제' : (r.items || []).join('+'), subject: r.subject || '', submittedAt: new Date().toISOString() }) });
          let ok = res.ok; try { const j = await res.json(); ok = ok && j && j.ok === true; } catch (_) { ok = false; }
          if (!ok) throw new Error('review');
          r.review = text; r.updatedAt = Date.now(); track('review_sent'); toast('후기가 접수됐어요. 확인 후 공개돼요'); render({ scrollY: window.scrollY });
        } catch (_) {
          b.disabled = false; b.textContent = '다시 보내기';
          if (err) { err.textContent = '후기를 보내지 못했어요. 쓴 글은 그대로 있어요. 인터넷 연결을 확인하고 다시 보내 주세요.'; err.hidden = false; }
          void label;
        }
        break;
      }
      case 'save-gender': { const r = rec(); if (r && (v === 'm' || v === 'f')) { r.gender = v; r.updatedAt = Date.now(); track('gender_add'); render({ scrollY: window.scrollY }); } break; }
      case 'save-btime': {
        const r = rec(), f = document.getElementById('btime-form'); if (!r || !f) break;
        const t = String(new FormData(f).get('btime') || '').replace(/\D/g, '').slice(0, 4);
        if (!/^\d{4}$/.test(t)) { toast('태어난 시간을 넣어 주세요.'); break; }
        r.btime = t; track('btime_add'); render(); break;
      }
      case 'num-reveal': { const r = rec(); if (r) { r.numSeen = true; track('num_reveal'); render({ scrollY: 0 }); } break; }
      case 'story-skip-kakao': { const r = rec(); if (r) { r.kakaoSkip = true; r.slide = (r.slide || 0) + 1; render({ scrollY: 0 }); } break; }
      case 'story-prev': { const r = rec(); if (r) { r.slide = Math.max(0, (r.slide || 0) - 1); render({ scrollY: 0 }); } break; }
      case 'tab-compat': { UI.tab = 'compat'; const r = rec(); if (r && !(r.seenTabs || []).includes('compat')) r.seenTabs = [...(r.seenTabs || []), 'compat']; render({ scrollY: 0 }); break; }
      case 'story-close': { const r = rec(); if (r) { if (!r.storyDone) track('story_done'); r.storyDone = true; UI.tab = 'home'; render({ scrollY: 0 }); } break; }
      case 'story-tab': { const r = rec(); if (r) { r.storyDone = true; UI.tab = v || 'home'; render({ scrollY: 0 }); } break; }
      case 'story-replay': { const r = rec(); if (r) { r.storyDone = false; r.slide = 0; render({ scrollY: 0 }); } break; }
      case 'tab': { UI.tab = v || 'home'; const r = rec(); if (r && r.fourNew && UI.tab !== 'detail') r.fourNew = false; if (r && !(r.seenTabs || []).includes(UI.tab)) { r.seenTabs = [...(r.seenTabs || []), UI.tab].slice(0, 12); } render({ scrollY: 0 }); break; }
      case 'who': go({ screen: 'how', pendingSubject: v === 'child' ? 'child' : 'self', recordId: null }); break;
      case 'how-next': startFlow(); break;
      case 'marks': DB.marks = !markOn(); render({ scrollY: window.scrollY }); break;
      case 'unsure': { const r = rec(); if (r) { track('pick_unsure', { finger: FINGERS[UI.step].key }); r.unsure = { ...(r.unsure || {}), [FINGERS[UI.step].key]: true }; render({ scrollY: window.scrollY }); } break; }
      case 'cam-sharp': { const p = pics[picKey()]; if (p) { p.sharp = !p.sharp; render({ scrollY: window.scrollY }); } break; }
      case 'show-consent': showConsent(v); break;
      case 'pay': pay(C.products && C.products[v] ? v : 'report'); break;
      case 'report-fix-thumb': { const r = rec(); const st = PLANS.two.find(i => !type(r.fingers[FINGERS[i].key])); go({ screen: 'finger', step: st == null ? 0 : st, editing: false }); break; }
      case 'go-full': widen('full'); break;
      case 'invite': invite(REL[v] ? v : 'friend'); break;
      case 'invite-num': invite('friend', { num: +v || 0 }); break;
      case 'dismiss-invite': DB.invite = null; render({ scrollY: window.scrollY }); break;
      case 'apply': applyState = null; go({ screen: 'apply' }); break;
      case 'submit-lead': submitLead(); break;
      case 'choose-subject': chooseSubject(); break;
      case 'new-check': chooseSubject('새 기록을 시작해요. 지금 기록은 ‘저장된 기록’에 그대로 남아요.'); break;
      case 'records': go({ screen: 'records' }); break;
      case 'gather': track('gather_view', { count: DB.pals.length }); go({ screen: 'gather' }); break;
      case 'gather-invite': case 'gather-reply': { const f = document.getElementById('ga-nick'); if (f) DB.nick = cleanNick(f.value); const r = (b.dataset.id && DB.records.find(x => x.id === b.dataset.id)) || meRec(); if (!r) break; UI.recordId = r.id; persist(); if (b.dataset.action === 'gather-reply') invite(REL[r.inv.m] ? r.inv.m : 'friend', { to: r.inv.f }); else invite('friend', { gather: true }); break; }
      case 'goods': { const r = meRec(), g = GOODS().find(x => x.id === v); if (!r || !g || DB.pals.length < g.need) break; UI.recordId = r.id; track('goods_save', { goods: v }); saveImage(v); break; }
      case 'pal-open': { const r = meRec(), p = DB.pals.find(x => x.inv.f === v); if (!r || !p) break; r.inv = { ...p.inv }; r.invBound = true; r.srel = p.inv.m; r.storyDone = true; go({ screen: 'report', recordId: r.id, tab: 'compat' }); break; }
      case 'pal-clear': if (await dialog('모은 친구를 모두 지울까요?', '<p>도감과 굿즈 기록이 이 휴대폰에서 지워져요. 되돌릴 수 없어요.</p>', [{ label: '취소', value: false }, { label: '모두 지우기', value: true }])) { DB.records.forEach(r => { if (r.guest) { r.guest = false; } }); DB.pals = []; persist(); render(); } break;
      case 'open-record': openRecord(b.dataset.id); break;
      case 'dismiss-notice': DB.notice = null; render({ scrollY: window.scrollY }); break;
      case 'guide-next': beginRecord(); break;
      case 'zoom-overview': openViewer({ kind: 'overview' }); break;
      case 'pick-group': if (GROUPS.has(v)) go({ stage: 'type', group: v }); break;
      case 'regroup': go({ stage: 'group', group: null }, { back: true }); break;
      case 'view': if (VIEWS[v]) { DB.view = v; render({ scrollY: window.scrollY }); app.querySelector(`[data-action="view"][data-value="${v}"]`)?.focus({ preventScroll: true }); } break;
      case 'pick': choose(v); break;
      case 'same': { const p = rec().fingers[FINGERS[UI.step - 1].key]; if (type(p)) choose(p, '[data-action="same"]'); break; }
      case 'zoom-type': {
        if (!type(v)) break;
        const res = await openViewer({ kind: 'type', id: v, hand: b.dataset.hand, readonly: b.dataset.readonly === '1' });
        if (res && res.select) choose(res.select);
        break;
      }
      case 'next': next(); break;
      case 'prev': { const p = prevStepIn(rec(), UI.step); if (p != null) go({ step: p }, { back: true }); break; }
      case 'edit': editFinger(Number(b.dataset.step)); break;
      case 'recheck': recheck(); break;
      case 'review': go({ screen: 'review' }, { reuse: true }); break;
      case 'to-result': { const r = rec(); if (!r.done) { r.done = true; r.updatedAt = Date.now(); } go({ screen: 'result' }, { reuse: true }); break; }
      case 'save-image': saveImage(screenCardKind()); break;
      case 'save-birth': saveBirth(b.closest('form')); break;
      case 'birth-yes': UI.bask = true; track('birth_yes'); render({ scrollY: rec() && rec().storyDone ? window.scrollY : 0 }); break;
      case 'save-chemi': saveImage('chemi'); break;
      case 'save-star': saveImage('star'); break;
      case 'save-together': saveImage('together'); break;
      case 'save-hidden': saveImage('hidden'); break;
      case 'save-flow': saveImage('flow'); break;
      case 'save-quick': saveImage('quick'); break;
      case 'reply-invite': { const r = rec(), inv = invOf(r); if (r && inv && inv.f) invite(REL[inv.m] ? inv.m : 'friend', { to: inv.f }); break; }
      case 'repick-thumbs': { const r = rec(); if (r) { r.storyDone = true; go({ screen: 'finger', step: PLANS.two[0], editing: false, stage: 'group', group: null }); } break; }
      case 'share': shareImage(screenCardKind()); break;
      case 'report': go({ screen: 'report' }, { reuse: true }); break;
      case 'report-fix': { const rs = reportState(rec()); if (rs.missing && rs.missing.length) editFinger(rs.missing[0].step); break; }
      case 'compare-pick': pickCompare(); break;
      case 'delete-record': deleteRecord(b.dataset.id); break;
      case 'delete-all': deleteAll(); break;
    }
  });

  /* v14: 내 엄지 사진 (기기 밖으로 나가지 않음) */
  app.addEventListener('change', e => {
    if (!e.target.classList.contains('cam-file')) return;
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const key = picKey(), box = e.target.closest('.cam-box'), url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { if (pics[key]) URL.revokeObjectURL(pics[key].url); pics[key] = { url, z: 2, x: .5, y: .5, sharp: false }; if (UI.screen === 'finger' && picKey() === key) render({ scrollY: window.scrollY }); };
    im.onerror = () => { URL.revokeObjectURL(url); const m = box.querySelector('.cam-err'); if (m) { m.textContent = '이 사진은 열 수 없어요. 다시 찍거나 다른 사진을 골라 주세요.'; m.hidden = false; } };
    im.src = url;
  });
  app.addEventListener('input', e => {
    const p = e.target.classList.contains('cam-zoom') && pics[picKey()]; if (!p) return;
    p.z = Number(e.target.value) || 1; const at = { x: p.x, y: p.y };
    app.querySelectorAll('.cam-view img').forEach(im => { im.style.width = p.z * 100 + '%'; });
    Object.assign(p, at); restorePics();
  });
  app.addEventListener('scroll', e => {
    const v = e.target, p = v.classList && v.classList.contains('cam-view') && pics[picKey()]; if (!p || !v.scrollWidth) return;
    p.x = (v.scrollLeft + v.clientWidth / 2) / v.scrollWidth; p.y = (v.scrollTop + v.clientHeight / 2) / v.scrollHeight;
  }, true);

  app.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'lead-form') submitLead();
    if (e.target.classList.contains('birth-form')) saveBirth(e.target);
  });

  /* 주소의 ?with=유형id(친구 초대)와 ?ref= / utm_source=(유입 경로)를 읽고 주소창에서는 지운다 */
  let selfLink = false, replyFor = null, lostReply = false;   // lostReply: 검사한 곳과 다른 브라우저(카톡 안 창 등)에서 답장을 연 경우
  let payReturn = null;
  const trackBack = x => { if (x === 'new') track('invite_back'); return x; };   // 친구가 보내 준 캐릭터가 도착
  function readParams() {
    let q; try { q = new URLSearchParams(location.search); } catch (_) { return null; }
    if (![...q.keys()].length) return null;
    const w = String(q.get('with') || '').split('.');
    const inv = cleanInvite({ a: w[0], b: w[1], n: q.get('n') || '', m: q.get('m') || 'friend', s: q.get('s') || '', g: q.get('g'), k: q.get('k'), f: q.get('f') || '', ys: q.get('ys') || '', yw: q.get('yw') || '', yg: q.get('yg'), bn: q.get('bn'), ks: q.get('ks'), yks: q.get('yks') });
    const from = String(q.get('f') || '').replace(/[^\w-]/g, '').slice(0, 40);
    const to = String(q.get('to') || '').replace(/[^\w-]/g, '').slice(0, 40), mine = to && DB.records.find(x => x.id.startsWith(to));
    if (inv && mine) { mine.inv = { ...inv }; mine.invBound = true; if (REL[inv.m]) mine.srel = inv.m; mine.storyDone = true; mine.updatedAt = Date.now(); replyFor = { id: mine.id, n: inv.n, pal: trackBack(addPal(inv)), dex: !!GA() && inv.m === 'friend' && !inv.s && !isChild(mine) }; }   // 상대가 보낸 답장
    else if (inv && from && DB.records.some(x => x.id.startsWith(from))) selfLink = true;   // 내가 보낸 링크를 내 휴대폰에서 연 경우
    else if (inv) { DB.invite = inv; if (!to) track('invite_open', { mode: inv.m }); if (to && GA()) { addPal(inv); lostReply = true; } }
    const ref = cleanRef(q.get('ref') || q.get('utm_source')); if (ref) DB.ref = ref;
    const oid = String(q.get('orderId') || '').replace(/[^\w-]/g, '').slice(0, 64);
    if (oid) payReturn = { orderId: oid, paymentKey: String(q.get('paymentKey') || '').slice(0, 200), amount: Number(q.get('amount')) || null };   // 결제 페이지에서 돌아옴 → 서버 확인 후에만 열기
    return location.pathname + location.hash;
  }
  function init() {
    try { history.scrollRestoration = 'manual'; } catch (_) {}
    try { localStorage.setItem(STORE_KEY + '_probe', '1'); localStorage.removeItem(STORE_KEY + '_probe'); } catch (_) { storageOK = false; }
    load();
    migrateLegacy();
    const cleanPath = readParams();
    const st = history.state;
    if (st && st.fil === 3 && st.ui) UI = cleanUI(st.ui);
    if (cleanPath && DB.invite && !(st && st.fil === 3)) UI = blankUI();
    if (replyFor) { UI = { ...blankUI(), screen: 'report', recordId: replyFor.id }; if (replyFor.dex) UI.screen = 'gather'; else UI.tab = 'compat'; persist(); }
    try { history.replaceState({ fil: 3, ui: { ...UI }, from: st && st.fil === 3 ? st.from || null : null, depth: st && st.fil === 3 ? st.depth || 0 : 0, scrollY: st && st.fil === 3 ? st.scrollY || 0 : 0 }, '', cleanPath || undefined); } catch (_) {}
    render({ focus: false, scrollY: st && st.fil === 3 ? st.scrollY || 0 : 0 });
    if (replyFor) setTimeout(() => toast(replyFor.dex ? (replyFor.pal === 'new' ? `${replyFor.n ? replyFor.n + '님' : '친구'} 캐릭터가 도감에 들어왔어요!` : '이미 모은 친구예요.') : `${replyFor.n ? replyFor.n + '님' : '상대방'} 답이 도착했어요. 궁합이 열렸어요!`), 400);
    if (lostReply) setTimeout(() => dialog('처음 검사한 창에서 열어 주세요', '<p>여기엔 내 결과가 없어요. 카카오톡이나 인스타그램 안에서 연 창과 휴대폰 브라우저는 기록이 따로예요.</p><p class="muted-text">검사했던 창에서 이 링크를 다시 열면 친구 캐릭터가 도감에 들어가요.</p>'), 400);
    loadLiveReviews();
    if (payReturn) { const pr = payReturn; payReturn = null; try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (_) {} setTimeout(() => verifyPayment(pr.orderId, { paymentKey: pr.paymentKey, amount: pr.amount }), 300); }
    if (selfLink) setTimeout(() => dialog('내가 보낸 궁합 링크예요', '<p>상대방이 이 링크를 열고 엄지 2개를 골라야 궁합 지수가 나와요.</p><p class="muted-text">상대방 결과 화면의 케미 카드를 저장해서 보내 달라고 하면 같이 볼 수 있어요.</p>'), 400);
  }
  window.FIL_ALGO = Object.freeze({ version: () => (C.algoVersion || ''), radarSet, earnRank, axisLine, bandOf, sumRows, timeFixOf, nickOf, compatOf, compatFull, sajuIndex, sajuOf, pillarsOf, birthNumOf, birthCalcOf, birthMixOf, kyuseiOf, integrateOf, fourOf, deepOf, ansType, svAxes, compatFull, tagsOf, solarBirth, yearInfo, elemRel, tagsOf, type, fusionOf: (r, b) => { const st = sajuOf(r); return st ? fusionBox(r, b, st, monthsOf(st.el), true) : ''; } });
  window.FIL_DEBUG = { tally, ansType, reportState: id => reportState(rec(id)), FINGERS, get records() { return DB.records; }, get ui() { return { ...UI }; }, drawCard: (kind = 'record') => getCard(rec(), kind), shareSupported };
  init();
})();
