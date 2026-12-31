/*
 * 핑거인사이트랩 셀프 지문체크 — 회사가 채우는 설정 파일
 * ------------------------------------------------------------
 * 대괄호 [ ] 로 된 값은 모두 회사 실제 자료로 바꿔주세요.
 * 지문 사진(image)은 회사 사이트의 실제 이미지 경로를 넣습니다. null 이면 점선 자리표시로 보입니다.
 * 코드(app.js)는 건드리지 않고 이 파일만 고치면 화면 문구와 결과가 바뀝니다.
 *
 * 2026-12 모바일 모양 비교 버전: app.js는 brand, showPlaceholders, links(offlineApply·privacy·shareUrl), lead,
 * classificationOverview, patternGroups, types의 분류·이미지·문구·tagline 만 사용합니다.
 * types[].tagline: 빠른 결과·스토리 이미지에 크게 나오는 한 줄 문구. 유형 기준표 키워드로 만든 초안이니 회사 확인 후 고쳐 주세요. 가격·사업자·나이대·손가락 의미·궁합(pairs)·
 * 후기·유료 해석 칸은 이전 시안의 회사 입력 자리로 남겨 두었고, 현재 화면에는 표시하지 않습니다.
 */
window.FIL_CONFIG = {
  brand: 'FINGER INSIGHT LAB',

  /* 회사 자료가 아직 없는 자리를 점선 박스로 보여줄지 (오픈할 때는 false 로) */
  showPlaceholders: true,

  /* 랜딩 이미지 — 회사 사이트의 실제 이미지 경로. null 이면 자리표시 */
  heroImage: null,   // 히어로 가운데 원형 이미지 (지문 사진 등)
  eventImage: null,  // 행사 부스 현장 사진

  /* 실제 고객 후기 (본인 동의 받은 것만). 비어 있으면 후기 영역은 자리표시만 보입니다 */
  reviews: [
    // { text: '후기 내용', who: '7세 아이 엄마' }
  ],

  /* 링크 */
  links: {
    kakaoChannel: 'https://pf.kakao.com/[채널ID]',            // 카카오톡 채널 추가 링크
    offlineApply: 'https://linktr.ee/fingerinsight.lab',       // 대면 지문적성검사 신청 링크
    privacy: '#privacy',                                       // 개인정보처리방침 페이지
    terms: '#terms',                                           // 이용약관 페이지
    refund: '#refund',                                         // 환불 규정 페이지
    shareUrl: null   // 배포 주소 (예: 'https://도메인/'). 친구 초대 링크·스토리 이미지 하단에 씁니다. null 이면 지금 열린 주소
  },

  /*
   * 대면 상담 신청 폼 — 이름·연락처를 받아 아래 주소로 보냅니다(JSON, POST, Content-Type: text/plain).
   * 백엔드 담당자가 받는 주소(구글 Apps Script 웹앱 등)를 endpoint 에 넣어 주세요.
   * endpoint 가 null 이면 폼 대신 links.offlineApply(링크트리)로 안내합니다.
   * 연락처는 이 기기에 저장하지 않고 보낼 때만 씁니다.
   */
  /*
   * 별명·연애·궁합 (types[] 안의 nick, outer, inner, love, match, clash)
   * - 별명 = 왼손 엄지(겉) 유형의 nick.adj + 오른손 엄지(속) 유형의 nick.noun  예) 다정한 + 추진가
   * - 한 줄 = "겉으론 {겉 유형 outer}, 속으론 {속 유형 inner}"
   * - 연애: love.early(썸·초반, 겉 유형) · love.deep(사귄 뒤 진짜 모습, 속 유형) · love.fight(싸울 때, 속 유형)
   * - 궁합: 속 유형끼리 비교. match = 잘 맞는 속 유형, clash = 자주 부딪히는 속 유형
   * 모두 회사 유형 기준표의 키워드·강점·주의를 바탕으로 쓴 초안이에요. 오픈 전에 꼭 회사 확인을 받아 주세요.
   */
  compat: {
    best:  { label: '찰떡궁합', desc: '서로의 빈 곳을 자연스럽게 채워주는 조합이에요.' },
    spark: { label: '불꽃 튀는 사이', desc: '자주 부딪히지만, 그만큼 서로에게 강하게 끌리는 조합이에요.' },
    same:  { label: '말 안 해도 통하는 사이', desc: '타고난 결이 비슷해서 굳이 설명하지 않아도 통하는 조합이에요.' },
    fill:  { label: '서로 채워주는 사이', desc: '결이 달라서 서로에게 없는 걸 배울 수 있는 조합이에요.' }
  },

  /*
   * 커플 궁합 v1 = 지문(속 유형 = 타고난 기질) × 연애 질문 6개(지금의 추구미)
   * 설문 답은 A/B 두 개 중 하나. kind: 'same' = 같을수록 좋은 축, 'comp' = 달라야 좋은 축(주도)
   * 점수: base 에서 시작해 축마다 더하고 빼고, 지문 기질 궁합(compat)과 지문 보정 규칙(rules)을 더해 min~max 로 자른다.
   * 숫자와 문구는 모두 초안이에요. 대표님·상담 선생님 의견과 쌓이는 별점 데이터로 고쳐 가면 돼요.
   */
  survey: {
    title: '궁합 정확도를 높이는 질문 10개',
    /*
     * OkCupid 방식 참고: 질문마다 내 답 + "절대 양보 못 하는 것"(최대 3개)을 받는다.
     * 내가 상대에게 만족하는 정도 = 맞은 질문 가중치 합 / 전체 가중치 합 (양보 못 하는 질문은 weights.must, 나머지 weights.normal)
     * 설문 궁합 = √(내 만족도 × 상대 만족도). kind: 'same' = 같아야 맞음, 'comp' = 달라야 맞음(주도)
     * 최종 궁합 지수 = 설문·지문·사주를 mix 비율로 섞은 뒤 min~max 사이 점수로 바꾼다.
     */
    mustMax: 3,
    weights: { normal: 1, must: 10 },
    mix: { survey: 0.5, finger: 0.3, saju: 0.2 },
    fingerScore: { best: 0.95, same: 0.85, fill: 0.78, spark: 0.7 },
    sajuScore: { birth: 0.92, same: 0.82, clash: 0.66 },
    range: { min: 58, max: 98 },
    axes: [
      { id: 'contact', q: '그 사람과 연락은?', a: '자주 주고받는 게 좋아', b: '필요할 때만 해도 괜찮아', kind: 'same',
        good: '연락 온도가 비슷해서 서운할 일이 적어요', bad: '연락 빈도에 대한 기대가 서로 달라요', tip: '연락 횟수보다 "언제 연락할지"를 미리 정해 두세요' },
      { id: 'fight', q: '부딪히면 나는?', a: '바로 얘기해서 풀어', b: '시간 두고 정리한 뒤 얘기해', kind: 'same',
        good: '갈등을 푸는 속도가 같아서 오래 안 가요', bad: '한 명은 바로, 한 명은 나중에 풀고 싶어 해요', tip: '"30분 뒤에 다시 얘기하자"처럼 쉬는 시간을 약속해 두세요' },
      { id: 'hurt', q: '서운한 게 생기면?', a: '그때그때 말해', b: '웬만하면 참고 넘어가', kind: 'same',
        good: '서운함을 다루는 방식이 같아요', bad: '한 명은 말하고 한 명은 쌓아 둬요', tip: '참는 쪽이 일주일에 한 번은 "요즘 서운했던 거"를 꺼내 보세요' },
      { id: 'time', q: '쉬는 날엔?', a: '밖에서 새로운 걸 해', b: '익숙한 곳에서 편하게', kind: 'same',
        good: '노는 취향이 같아서 정하기 쉬워요', bad: '한 명은 나가고 싶고 한 명은 쉬고 싶어 해요', tip: '번갈아 가며 "이번엔 네 스타일"로 보내 보세요' },
      { id: 'money', q: '같이 쓰는 돈은?', a: '정확하게 반반', b: '여유 있는 사람이 더 내도 돼', kind: 'same',
        good: '돈 쓰는 기준이 같아서 눈치 볼 일이 없어요', bad: '같이 쓰는 돈에 대한 기준이 서로 달라요', tip: '같이 쓰는 통장이나 규칙을 하나 만들어 두면 신경전이 줄어요' },
      { id: 'express', q: '마음 표현은?', a: '말로 자주 해 줘야 알아', b: '행동으로 보여주면 충분해', kind: 'same',
        good: '마음을 주고받는 방식이 같아요', bad: '한 명은 말을, 한 명은 행동을 기다려요', tip: '말로 원하는 쪽에겐 짧게라도 자주 표현해 주세요' },
      { id: 'lead', q: '같이 뭘 정할 때 나는?', a: '내가 먼저 정하는 편', b: '상대에게 맞추는 편', kind: 'comp',
        good: '한 명이 이끌고 한 명이 맞춰줘서 결정이 빨라요', badA: '둘 다 이끌려고 해서 결정할 때 부딪힐 수 있어요', badB: '둘 다 맞춰주다 결정이 자꾸 늦어질 수 있어요',
        tipA: '영역을 나눠서 각자 결정권을 가져 보세요', tipB: '번갈아 가며 "이번엔 내가 정할게" 하는 날을 만들어 보세요' },
      { id: 'plan', q: '약속이나 여행은?', a: '미리 계획을 짜야 편해', b: '그때그때 즉흥이 좋아', kind: 'same',
        good: '계획하는 방식이 같아서 부딪힐 일이 적어요', bad: '계획파와 즉흥파가 만났어요', tip: '큰 일정은 계획파가, 당일 코스는 즉흥파가 정해 보세요' },
      { id: 'speed', q: '가까워지는 속도는?', a: '좋으면 빠르게 확', b: '천천히 알아가면서', kind: 'same',
        good: '가까워지는 속도가 같아요', bad: '한 명은 빠르고 한 명은 천천히 가고 싶어 해요', tip: '빠른 쪽이 한 박자만 기다려 주면 오히려 더 빨리 가까워져요' },
      { id: 'alone', q: '혼자만의 시간은?', a: '꼭 있어야 해', b: '같이 있는 게 더 좋아', kind: 'same',
        good: '함께와 혼자의 균형이 비슷해요', bad: '혼자 있고 싶은 정도가 서로 달라요', tip: '혼자 시간이 필요할 땐 "충전하고 올게"라고 먼저 말해 주세요' }
    ],
    /* 관계별 질문 = 공통 6개(위 axes에서 골라 씀) + 관계별 4개. 링크를 받은 사람도 보낸 사람이 고른 관계의 질문으로 답한다. 회사 검토용 초안 */
    common: ['contact', 'fight', 'hurt', 'time', 'express', 'alone'],
    relAxes: {
      couple: [
        { id: 'jealous', q: '상대가 이성 친구와 단둘이 만나면?', a: '솔직히 신경 쓰여', b: '믿으니까 괜찮아', kind: 'same',
          good: '믿음의 기준이 같아서 오해가 적어요', bad: '한 명은 신경 쓰이고 한 명은 아무렇지 않아요', tip: '"이 정도는 미리 말해 주기" 선을 같이 정해 두세요' },
        { id: 'skinship', q: '스킨십은?', a: '자주 하는 게 좋아', b: '천천히, 가끔이 편해', kind: 'same',
          good: '스킨십 온도가 비슷해요', bad: '한 명은 더 가까이, 한 명은 천천히 가고 싶어 해요', tip: '불편한 순간엔 거절 대신 "이따가"라고 말해 주세요' },
        { id: 'anniv', q: '기념일은?', a: '꼭 챙겨야지', b: '평소에 잘하면 돼', kind: 'same',
          good: '기념일을 대하는 마음이 같아요', bad: '한 명은 꼭 챙기고 싶고 한 명은 평소가 더 중요해요', tip: '1년에 꼭 챙길 날 2개만 같이 정해 두세요' },
        { id: 'meet', q: '만나는 횟수는?', a: '매일이라도 좋아', b: '일주일에 한두 번이 딱', kind: 'same',
          good: '만나는 속도가 비슷해서 편해요', bad: '한 명은 더 자주 보고 싶어 해요', tip: '못 만나는 날엔 짧은 통화로 채워 보세요' }
      ],
      spouse: [
        { id: 'chores', q: '집안일은?', a: '정확히 나눠서', b: '보이는 사람이 먼저', kind: 'same',
          good: '집안일 기준이 같아서 다툴 일이 적어요', bad: '한 명은 나누고 싶고 한 명은 그때그때 하고 싶어 해요', tip: '각자 "내 담당" 3가지만 정해 두세요' },
        { id: 'purse', q: '돈 관리는?', a: '한 통장으로 같이', b: '각자 관리, 생활비만 같이', kind: 'same',
          good: '돈 관리 방식이 같아요', bad: '돈을 합치는 정도에 대한 생각이 달라요', tip: '한 달에 한 번 "돈 얘기하는 날"을 정해 두세요' },
        { id: 'inlaws', q: '양가 행사는?', a: '자주 챙기는 게 도리', b: '꼭 필요한 때만', kind: 'same',
          good: '양가를 챙기는 기준이 같아요', bad: '양가를 챙기는 횟수에 대한 생각이 달라요', tip: '1년 치 양가 일정을 같이 미리 정해 두세요' },
        { id: 'future', q: '앞으로의 계획은?', a: '구체적으로 같이 세워야 해', b: '흘러가는 대로 맞춰 가', kind: 'same',
          good: '미래를 그리는 방식이 같아요', bad: '한 명은 계획을, 한 명은 여유를 원해요', tip: '큰 계획 하나만 같이 정하고 나머지는 열어 두세요' }
      ],
      friend: [
        { id: 'silence', q: '한동안 연락이 없으면?', a: '서운해', b: '그래도 우린 괜찮아', kind: 'same',
          good: '연락이 뜸해도 서로 오해하지 않아요', bad: '한 명은 연락이 없으면 서운해해요', tip: '바쁠 땐 "요즘 바빠" 한마디만 남겨 주세요' },
        { id: 'meetup', q: '약속은?', a: '미리 날짜 잡는 편', b: '번개가 좋아', kind: 'same',
          good: '약속 잡는 스타일이 같아요', bad: '계획파와 번개파가 만났어요', tip: '한 달에 한 번은 미리, 나머지는 번개로 섞어 보세요' },
        { id: 'pay', q: '친구끼리 돈은?', a: '정확하게 칼같이', b: '번갈아 쏘고 얻어먹고', kind: 'same',
          good: '돈 계산 방식이 같아서 편해요', bad: '한 명은 칼같이, 한 명은 대충 넘기고 싶어 해요', tip: '애매하면 그 자리에서 바로 나누세요' },
        { id: 'listen', q: '고민을 털어놓으면?', a: '해결책을 말해 줘', b: '그냥 들어 줘', kind: 'same',
          good: '고민을 나누는 방식이 같아요', bad: '한 명은 조언을, 한 명은 공감을 원해요', tip: '말하기 전에 "조언? 공감?" 한마디로 물어보세요' }
      ],
      family: [
        { id: 'nag', q: '가족의 조언은?', a: '걱정이니까 해 줘야지', b: '물어볼 때만 해 줘', kind: 'same',
          good: '조언을 주고받는 기준이 같아요', bad: '한 명에겐 걱정, 한 명에겐 잔소리로 들려요', tip: '조언하기 전에 "얘기해도 돼?"라고 먼저 물어보세요' },
        { id: 'space', q: '서로의 생활은?', a: '자주 들여다보는 게 가족', b: '알아서 하게 두는 게 가족', kind: 'same',
          good: '서로 챙기는 거리가 비슷해요', bad: '챙기는 거리에 대한 생각이 달라요', tip: '연락하는 요일을 정해 두면 서로 편해요' },
        { id: 'gather', q: '가족 모임은?', a: '자주 모여야 해', b: '중요한 날만', kind: 'same',
          good: '모이는 횟수에 대한 생각이 같아요', bad: '한 명은 자주, 한 명은 가끔 모이고 싶어 해요', tip: '꼭 모일 날을 1년에 몇 번만 정해 두세요' },
        { id: 'trouble', q: '힘든 일이 생기면?', a: '가족한테 먼저 말해', b: '해결하고 나서 말해', kind: 'same',
          good: '힘든 일을 나누는 방식이 같아요', bad: '한 명은 바로 말하고 한 명은 나중에 말해요', tip: '나중에 말하는 쪽을 서운해하지 말고 기다려 주세요' }
      ]
    },
    /* 부모-아이 궁합 질문 10개. q/a/b = 아이에 대해(아이 결과에서 부모가 답함), qp/ap/bp = 엄마·아빠 본인에 대해. 회사 검토용 초안 */
    kidTitle: '우리 아이에 대해 답해 주세요',
    parentTitle: '엄마·아빠 본인에 대해 답해 주세요',
    kidAxes: [
      { id: 'pace', label: '아침 속도', q: '우리 아이는 아침에?', a: '빨리빨리 움직여요', b: '천천히 시동이 걸려요', qp: '나는 아침에?', ap: '빨리빨리 움직여요', bp: '천천히 시동이 걸려요', kind: 'same',
        good: '하루 속도가 비슷해서 아침 전쟁이 적어요', bad: '한 명은 빠르고 한 명은 느려서 아침마다 재촉하게 돼요', tip: '전날 밤에 준비를 끝내 두면 아침에 부딪힐 일이 확 줄어요' },
      { id: 'anger', label: '속상할 때', q: '혼나거나 속상하면 우리 아이는?', a: '바로 울거나 말대꾸해요', b: '말없이 속으로 삭혀요', qp: '화가 나면 나는?', ap: '바로 말로 표현해요', bp: '참았다가 나중에 말해요', kind: 'same',
        good: '감정을 다루는 방식이 같아서 금방 풀려요', bad: '한 명은 바로 터뜨리고 한 명은 삭혀서 오해가 쌓여요', tip: '혼낸 뒤 10분 지나서 꼭 안아 주며 다시 말해 주세요' },
      { id: 'praise', label: '칭찬 방식', q: '우리 아이는 어떤 말에 힘이 나요?', a: '"잘했어!" 결과 칭찬', b: '"애썼구나" 과정 칭찬', qp: '나는 칭찬할 때?', ap: '결과를 칭찬하는 편', bp: '과정을 칭찬하는 편', kind: 'same',
        good: '아이가 원하는 칭찬을 이미 하고 있어요', bad: '아이가 원하는 칭찬과 내가 하는 칭찬이 달라요', tip: '아이에게 맞는 칭찬 말투로 하루 한 번만 바꿔 보세요' },
      { id: 'newthing', label: '새로운 일', q: '새로운 걸 시키면 우리 아이는?', a: '일단 해 보려고 해요', b: '한참 지켜보고 시작해요', qp: '새로운 일 앞에서 나는?', ap: '일단 해 보는 편', bp: '충분히 알아보고 하는 편', kind: 'same',
        good: '새로운 걸 받아들이는 속도가 같아요', bad: '한 명은 바로, 한 명은 천천히 시작하고 싶어 해요', tip: '아이 속도에 맞춰 "언제 해 볼래?"라고 물어봐 주세요' },
      { id: 'weekend', label: '주말', q: '주말에 우리 아이는?', a: '밖에 나가야 신나요', b: '집에서 노는 게 좋아요', qp: '주말에 나는?', ap: '밖에 나가는 게 좋아요', bp: '집에서 쉬는 게 좋아요', kind: 'same',
        good: '주말을 보내는 취향이 같아서 정하기 쉬워요', bad: '한 명은 나가고 싶고 한 명은 쉬고 싶어 해요', tip: '토요일은 밖, 일요일은 집처럼 번갈아 정해 보세요' },
      { id: 'talk', label: '대화', q: '우리 아이는 하루 얘기를?', a: '먼저 재잘재잘 말해요', b: '물어봐야 겨우 말해요', qp: '대화할 때 나는?', ap: '말을 많이 하는 편', bp: '들어 주는 편', kind: 'comp',
        good: '한 명이 말하고 한 명이 들어 줘서 대화가 잘 굴러가요', badA: '둘 다 말이 많아 서로 들어 줄 틈이 없어요', badB: '둘 다 조용해서 속마음을 모르고 지나가요',
        tipA: '말하기 전에 3초만 아이 말을 기다려 주세요', tipB: '잠자리에서 5분, 오늘 제일 좋았던 일 하나씩 말해 보세요' },
      { id: 'decide', label: '정하는 사람', q: '우리 아이는?', a: '자기가 정하고 싶어 해요', b: '정해 주면 잘 따라요', qp: '아이 일을 정할 때 나는?', ap: '내가 정해 주는 편', bp: '아이에게 맡기는 편', kind: 'comp',
        good: '정하는 역할이 잘 나뉘어 있어요', badA: '아이도 나도 정하고 싶어서 부딪히기 쉬워요', badB: '아이도 나도 서로 기다리다 결정이 늦어져요',
        tipA: '두 가지 중에서 아이가 고르게 해 주면 싸움이 줄어요', tipB: '"오늘은 엄마가, 내일은 네가" 하고 번갈아 정해 보세요' },
      { id: 'prepare', label: '준비 습관', q: '숙제나 준비물을 우리 아이는?', a: '미리 해 둬요', b: '닥쳐서 해요', qp: '할 일을 나는?', ap: '미리미리 해 두는 편', bp: '닥쳐서 하는 편', kind: 'same',
        good: '준비하는 습관이 같아서 잔소리할 일이 적어요', bad: '미리파와 닥쳐서파가 만났어요', tip: '할 일을 눈에 보이게 적어 두고, 끝나면 같이 지워 보세요' },
      { id: 'touch', label: '애정 표현', q: '우리 아이는 스킨십을?', a: '아주 좋아해요', b: '조금 부담스러워해요', qp: '애정 표현을 나는?', ap: '스킨십으로 자주 하는 편', bp: '말로 하는 편', kind: 'same',
        good: '사랑을 주고받는 방식이 같아요', bad: '아이가 원하는 애정 표현과 내 방식이 달라요', tip: '아이가 좋아하는 방식으로 하루 한 번 표현해 주세요' },
      { id: 'alone', label: '혼자 시간', q: '우리 아이는 혼자 노는 시간이?', a: '꼭 필요해요', b: '같이 노는 게 좋아요', qp: '나는 혼자만의 시간이?', ap: '꼭 필요해요', bp: '같이 있는 게 좋아요', kind: 'same',
        good: '함께와 혼자의 균형이 비슷해요', bad: '혼자 있고 싶은 정도가 서로 달라요', tip: '혼자 노는 시간을 하루 일정에 아예 넣어 두세요' }
    ],
    /* 지문 보정: 속 유형(오른손 엄지)과 설문 답을 함께 볼 때 생기는 서운함·부딪힘 포인트 (점수는 바꾸지 않고 문장만 더함) */
    rules: [
      { id: 'slow-express', types: ['thinking', 'stable'], partnerAxis: 'express', partnerAnswer: 'a',
        bad: '{me}님은 마음이 깊어도 표현이 늦은 기질이라, 말로 듣고 싶은 {you}님이 서운할 수 있어요', tip: '{me}님이 하루 한 번은 짧게라도 먼저 표현해 보세요' },
      { id: 'both-lead', types: ['leader', 'perfection'], both: true, axis: 'lead', answer: 'a',
        bad: '두 분 다 타고난 기질도 주도형이라, 고집이 부딪히는 순간이 올 수 있어요', tip: '부딪힐 땐 "이번엔 네 방식대로"를 번갈아 써 보세요' },
      { id: 'fast-slow-fight', fast: ['passionate', 'practical', 'leader'], slow: ['thinking', 'stable', 'research', 'relational'], axis: 'fight',
        bad: '감정이 빨리 올라오는 쪽과 정리할 시간이 필요한 쪽이 만났어요', tip: '빠른 쪽은 10분 기다리고, 느린 쪽은 "언제 얘기할지"를 먼저 말해 주세요' }
    ]
  },

  /*
   * 사주 연결 v1 — 생년월일로 일간(태어난 날의 천간)을 계산해 "사주 속 나"를 보여 준다. 계산은 앱 안에서 하고(검증: lunar-javascript와 1925~2029년 5천여 날짜 일치),
   * 올해 흐름 문구는 그해 천간의 오행과 내 일간 오행의 관계로 고른다. 문구는 모두 초안이니 회사·전문가 검수 후 고쳐 주세요. 재미로 보는 운세로 표시합니다.
   */
  saju: {
    year: 2027, yearName: '정미년(丁未年)', yearElement: 'fire',
    stems: [
      { han: '甲', ko: '갑목', el: 'wood', image: '곧게 뻗는 큰 나무', key: '한번 정하면 굽히지 않는 사람', tags: ['#뚝심', '#성장형'] },
      { han: '乙', ko: '을목', el: 'wood', image: '어디서든 길을 찾는 넝쿨', key: '유연하게 살아남는 생존력의 사람', tags: ['#유연함', '#끈기'] },
      { han: '丙', ko: '병화', el: 'fire', image: '모두를 비추는 태양', key: '있는 곳마다 분위기가 바뀌는 사람', tags: ['#존재감', '#솔직함'] },
      { han: '丁', ko: '정화', el: 'fire', image: '어둠을 밝히는 촛불', key: '한 사람을 깊게 챙기는 사람', tags: ['#섬세함', '#다정함'] },
      { han: '戊', ko: '무토', el: 'earth', image: '든든한 큰 산', key: '기대고 싶어지는 사람', tags: ['#든든함', '#포용력'] },
      { han: '己', ko: '기토', el: 'earth', image: '무엇이든 키워내는 밭', key: '사람을 키우는 사람', tags: ['#살림꾼', '#실속'] },
      { han: '庚', ko: '경금', el: 'metal', image: '단단한 바위', key: '맞다 싶으면 밀어붙이는 사람', tags: ['#결단력', '#의리'] },
      { han: '辛', ko: '신금', el: 'metal', image: '빛나는 보석', key: '섬세하고 기준이 높은 사람', tags: ['#세련됨', '#완벽주의'] },
      { han: '壬', ko: '임수', el: 'water', image: '깊고 넓은 바다', key: '생각의 스케일이 큰 사람', tags: ['#큰그림', '#자유로움'] },
      { han: '癸', ko: '계수', el: 'water', image: '조용히 스며드는 비', key: '조용히 마음을 움직이는 사람', tags: ['#감수성', '#지혜'] }
    ],
    /* 올해(불의 해) 기준, 내 일간 오행별 흐름 — free: 무료로 보여 주는 키워드, paid: 결제 후 */
    flow: {
      wood:  { free: '#재능이드러나는해', paid: ['내가 가진 걸 밖으로 꺼내 보여줄수록 운이 붙는 해예요.', '상반기에 미뤄 둔 시작을 꺼내고, 하반기엔 쉬는 시간을 꼭 챙기세요. 에너지를 많이 쓰는 해라 쉽게 지칠 수 있어요.'] },
      fire:  { free: '#사람이몰리는해', paid: ['비슷한 사람이 많이 들어와 함께하면 커지고, 경쟁하면 지치는 해예요.', '혼자 하던 걸 같이 할 사람을 찾으세요. 돈 거래와 보증은 조심하는 게 좋아요.'] },
      earth: { free: '#도움받는해', paid: ['주변에서 밀어주는 기운이 들어오는 해예요. 배움·자격증·문서 운이 좋아요.', '받은 도움을 당연하게 여기지 말고 꼭 표현하세요. 미뤄 둔 공부를 시작하기 좋은 해예요.'] },
      metal: { free: '#책임이커지는해', paid: ['부담과 책임이 커지지만, 그만큼 자리가 올라가는 해예요.', '버티면 인정받는 해라 중간에 그만두지 마세요. 다만 몸이 보내는 신호는 무시하지 마세요.'] },
      water: { free: '#기회를잡는해', paid: ['내가 움직이는 만큼 결과가 따라오는 해예요. 돈과 기회가 눈에 들어와요.', '욕심을 한 번에 다 부리기보다 하나씩 잡으세요. 서두르면 놓치기 쉬워요.'] }
    }
  },

  /* 상품과 가격 (원). first: 이 기기에서 아직 결제한 적 없을 때 가격 */
  products: {
    report: { name: '평생 지문 전체 풀이', price: 990, desc: '검지까지 본 숨은 성향 · 맞는 일 TOP 3 · 연애 패턴 · 돈이 새는 구멍 (평생 안 바뀌어요)' },
    saju: { name: '＋ 사주 합치기 (2027년 자세히)', price: 1990, desc: '2027년 12개월 흐름 · 돈/인연/귀인/조심할 달 · 올해 꼭 할 3가지' },
    couple: { name: '궁합 상세', price: 1990, desc: '둘이 부딪히는 지점 전체 + 맞춰가는 법' },
    /* 링크로 초대받은 사람 전용: 궁합 상세 + 내 지문 전체 풀이를 990원에 (성인·아이 모두) */
    guest: { name: '초대 특가 (궁합 상세 + 내 지문 전체 풀이)', price: 990, desc: '둘이 부딪히는 지점 · 맞춰가는 법 + 검지까지 본 내 숨은 성향 · 맞는 일 TOP 3' },
    bundle: { name: '전부 다 (평생 지문 + 사주 2027 + 궁합)', price: 3900, desc: '지문 전체 풀이 · 사주 풀이 · 궁합 상세 전부 + 대면 지문검사 할인 쿠폰', coupon: true }
  },

  /* 나를 위한 처방 (속 = 오른손 엄지 유형 기준). 회사 검토용 초안 */
  forMe: {
    stable:       { loveWho: '표현을 아끼지 않는 사람을 만나야 마음이 편해요', money: '월급날 자동이체로 먼저 떼어 두면 저절로 쌓여요', work: '오래 다닐수록 인정받는 곳에서 잘 풀려요', must: '익숙한 것 하나를 과감히 바꿔 보기' },
    research:     { loveWho: '내 생각을 끝까지 들어주는 사람과 오래 가요', money: '사고 싶은 건 장바구니에 3일 두고 다시 보세요', work: '아이디어를 내면 실행을 도와줄 사람이 있는 곳', must: '머릿속 계획 하나를 끝까지 마무리하기' },
    emotional:    { loveWho: '내 감정을 먼저 물어봐 주는 사람과 오래 가요', money: '기분이 가라앉은 날엔 결제하지 않기, 이 규칙 하나면 돼요', work: '사람을 돕고 반응을 바로 느끼는 일', must: '싫은 건 싫다고 한 번 말해 보기' },
    observant:    { loveWho: '말과 행동이 같은 사람이어야 안심하고 오래 가요', money: '비교는 3개까지만, 그다음엔 바로 결정하세요', work: '남들이 못 본 문제를 찾아내는 역할', must: '지켜보기만 하지 말고 먼저 손 들어 보기' },
    relational:   { loveWho: '나만큼 사람을 아끼는 다정한 사람과 잘 맞아요', money: '모임·경조사비 예산을 따로 정해 두면 돈이 남아요', work: '사람과 사람을 이어 주는 자리', must: '남 챙기는 만큼 나만 챙기는 날 정하기' },
    thinking:     { loveWho: '감정을 말로 풀어 주는 따뜻한 사람이 균형을 잡아 줘요', money: '숫자로 목표를 정하면 무섭게 모아요', work: '근거로 판단하고 혼자 깊게 파는 일', must: '완벽한 답을 기다리지 말고 70%에서 출발하기' },
    practical:    { loveWho: '꿈을 같이 그려 주는 사람이 삶을 넓혀 줘요', money: '버는 만큼 쓰지 말고 나를 키우는 데 한 군데 투자하세요', work: '결과가 눈에 바로 보이는 일', must: '당장 쓸모없어 보이는 배움 하나 시작하기' },
    leader:       { loveWho: '내 속도를 믿고 함께 와 주는 사람과 오래 가요', money: '큰돈 결정은 하루 자고 나서 하세요', work: '결정권이 있는 자리, 내 이름이 걸린 일', must: '혼자 다 하지 말고 맡기는 연습' },
    perfection:   { loveWho: '느긋하게 웃어 주는 사람이 숨 쉴 틈을 줘요', money: '완벽한 타이밍을 기다리다 놓치지 마세요', work: '디테일이 곧 실력이 되는 전문 분야', must: '80점에서 "완료" 누르기' },
    passionate:   { loveWho: '내 열정을 식히지 않고 받아 주는 사람', money: '충동구매 대신 목표 통장 하나 만들기', work: '새로 시작하고 판을 키우는 일', must: '시작한 것 하나를 끝까지 끌고 가기' },
    'no-pattern': { loveWho: '구속하지 않고 내 시간을 존중하는 사람', money: '고정 지출부터 정리하면 돈이 보여요', work: '방식을 내가 정할 수 있는 자유로운 일', must: '작은 루틴 하나 100일 지키기' },
    special:      { loveWho: '어떤 모습이든 한결같이 대해 주는 사람', money: '상황 따라 바뀌는 소비, 한 달만 기록해 보세요', work: '여러 역할을 오가며 적응력이 빛나는 곳', must: '남이 아닌 내가 원하는 것 하나 고르기' }
  },
  /* 타고난 지수 (방사형 그래프). 지문 유형 기준 성향 지수 — 점수·문구 모두 회사 검토용 초안 */
  radar: {
    note: '지문 유형 기준 성향 지수예요 (참고용)',
    /* 점수 = 왼손 엄지 × outer + 오른손 엄지 × inner. 검지는 섞지 않고 '숨은 나'(왼손·오른손 검지 평균)로 따로 보여 줌 */
    weights: { outer: 0.4, inner: 0.6 },
    adult: {
      axes: [
        { id: 'money', label: '돈 그릇', hi: '크게 벌 그릇이에요. 버는 것보다 지키는 구조만 만들면 돼요.', mid: '꾸준히 모으는 그릇이에요. 한 번에 크게보다 쌓는 쪽이 맞아요.', lo: '돈보다 의미를 좇는 편이에요. 자동으로 모이는 장치가 꼭 필요해요.' },
        { id: 'people', label: '인복', hi: '도와주는 사람이 모이는 타입이에요. 인맥이 곧 기회예요.', mid: '깊고 좁은 인연이 복이에요. 오래 본 사람을 챙기세요.', lo: '혼자 해내는 힘이 큰 대신, 먼저 도움을 청하는 연습이 필요해요.' },
        { id: 'love', label: '연애 매력', hi: '가만있어도 끌리는 매력이 있어요. 상대를 고르는 눈만 키우면 돼요.', mid: '알수록 빠져드는 매력이에요. 첫인상보다 두 번째 만남에 강해요.', lo: '매력이 늦게 보이는 타입이에요. 먼저 표현해야 기회가 와요.' },
        { id: 'biz', label: '사업 기질', hi: '판을 직접 짜야 빛나는 기질이에요. 내 이름 걸린 일이 맞아요.', mid: '좋은 파트너와 함께할 때 사업 기질이 살아나요.', lo: '조직 안에서 전문성을 키울 때 더 크게 성공해요.' },
        { id: 'mental', label: '멘탈 맷집', hi: '무너져도 금방 일어나요. 대신 남의 힘듦을 가볍게 볼 수 있어요.', mid: '버티는 힘은 충분해요. 쉬는 타이밍만 놓치지 마세요.', lo: '마음이 섬세한 만큼 쉽게 지쳐요. 나만의 충전법을 정해 두세요.' },
        { id: 'intuition', label: '촉', hi: '촉이 무서울 만큼 정확한 편이에요. 첫 느낌을 믿으세요.', mid: '촉과 계산을 같이 쓰는 타입이에요. 둘이 다르면 한 번 더 확인하세요.', lo: '촉보다 근거로 판단할 때 실수가 적어요.' }
      ],
      /* 순서: 돈 그릇, 인복, 연애 매력, 사업 기질, 멘탈 맷집, 촉 */
      scores: {
        stable: [82, 74, 62, 58, 88, 60], research: [60, 58, 66, 72, 62, 86], emotional: [55, 84, 90, 52, 58, 80],
        observant: [70, 62, 60, 66, 72, 92], relational: [62, 94, 84, 64, 66, 70], thinking: [84, 56, 54, 74, 80, 72],
        practical: [90, 66, 60, 80, 76, 58], leader: [86, 72, 70, 94, 84, 62], perfection: [80, 54, 58, 70, 68, 82],
        passionate: [74, 76, 88, 86, 64, 66], 'no-pattern': [58, 70, 78, 76, 74, 76], special: [66, 78, 74, 68, 70, 88]
      }
    },
    child: {
      axes: [
        { id: 'curious', label: '호기심', hi: '새로운 걸 보면 눈이 반짝이는 아이예요. 질문을 많이 받아 주세요.', mid: '관심 가는 분야가 생기면 깊게 파고들어요.', lo: '익숙한 걸 좋아해요. 새로운 건 천천히 보여 주세요.' },
        { id: 'grit', label: '지구력', hi: '한 번 시작하면 끝을 보는 아이예요.', mid: '재미만 붙으면 오래 가요. 목표를 작게 쪼개 주세요.', lo: '흥미가 금방 바뀌어요. 짧고 다양한 활동이 맞아요.' },
        { id: 'sense', label: '감수성', hi: '마음이 섬세한 아이예요. 감정을 먼저 알아봐 주세요.', mid: '분위기를 잘 읽어요. 칭찬은 구체적으로 해 주세요.', lo: '감정보다 사실로 받아들여요. 이유를 설명해 주면 잘 따라요.' },
        { id: 'express', label: '창의력', hi: '남들이 생각 못 한 방법을 잘 떠올려요. 정답 없는 놀이를 많이 주세요.', mid: '익숙한 것을 새롭게 바꾸는 데 강해요. 만들기·그리기로 키워 주세요.', lo: '정해진 방법을 따를 때 편해해요. 작은 선택부터 스스로 해 보게 해 주세요.' },
        { id: 'self', label: '자기주도', hi: '스스로 정하고 움직이는 아이예요. 선택권을 주세요.', mid: '방향만 잡아 주면 스스로 해내요.', lo: '함께 계획을 세워 주면 안정감을 느껴요.' },
        { id: 'adapt', label: '환경적응력', hi: '새 환경에도 금방 녹아들어요.', mid: '조금 시간이 지나면 잘 적응해요.', lo: '낯선 환경이 부담이에요. 미리 알려 주고 준비시켜 주세요.' }
      ],
      scores: {
        stable: [58, 90, 66, 55, 72, 70], research: [92, 70, 72, 90, 80, 60], emotional: [70, 58, 94, 82, 56, 72],
        observant: [86, 72, 70, 72, 66, 74], relational: [72, 64, 86, 66, 60, 88], thinking: [80, 84, 60, 70, 86, 62],
        practical: [62, 80, 58, 58, 84, 76], leader: [70, 82, 62, 72, 94, 70], perfection: [66, 92, 76, 64, 78, 58],
        passionate: [88, 60, 74, 88, 80, 76], 'no-pattern': [84, 56, 70, 90, 76, 82], special: [76, 62, 80, 84, 64, 94]
      }
    }
  },

  /* 오행별 행운 (나를 생해 주는 오행 = 나를 채워주는 기운). 재미로 보는 운세 */
  luck: {
    wood:  { name: '나무', color: '초록', num: '3 · 8', item: '식물 · 나무 소품' },
    fire:  { name: '불', color: '빨강', num: '2 · 7', item: '캔들 · 따뜻한 조명' },
    earth: { name: '흙', color: '베이지 · 노랑', num: '5 · 10', item: '도자기 · 흙 소품' },
    metal: { name: '쇠', color: '흰색 · 은색', num: '4 · 9', item: '시계 · 금속 액세서리' },
    water: { name: '물', color: '남색 · 검정', num: '1 · 6', item: '유리컵 · 물 가까운 곳' }
  },

  /* 카카오톡 채널 — channelId 예: '_xAbCd'. 넣으면 "채널 추가하고 보기" 버튼이 채널 친구 추가 화면을 엽니다.
     실제 추가 여부 확인과 이름·생년월일 자동 입력은 카카오 로그인(카카오싱크)을 붙일 때 백엔드에서 처리합니다. */
  kakao: {
    channelId: null,
    unlockLabel: '채널 추가하고 무료로 다 보기'
  },

  /* 별명 소개팅 (예고) — url 이 생기면 사전 신청 페이지로, 없으면 카톡 채널로 안내 */
  dating: {
    url: null,
    title: '찰떡 별명끼리 소개팅',
    note: '곧 오픈해요. 카톡 채널 친구에게 가장 먼저 알려드려요'
  },

  /* 홈 화면 신뢰 문구. 비워 두면 숨깁니다. 회사에서 확인 후 고쳐 주세요 */
  proof: '방송에도 소개된 지문적성검사',

  /* 결제하면 주는 대면 지문검사 할인 쿠폰 (가격은 price.offlineSpecial / offlineList).
     쿠폰 발급·확인은 백엔드가 맡고, 여기 문구는 화면 안내용입니다 */
  coupon: {
    title: '대면 지문검사 특별할인 쿠폰',
    note: '묶음 결제한 분께만 드리는 쿠폰이에요. 대면검사 신청 때 자동으로 적용돼요.'
  },

  /* 결제 — PG(토스페이먼츠 등) 결제 페이지 주소. 결제 완료 확인·잠금 해제는 백엔드가 맡습니다.
     null 이고 showPlaceholders 가 true 면 '테스트로 열기' 버튼이 나옵니다. 가격은 price.single 을 씁니다. */
  payment: {
    checkoutUrl: null
  },

  lead: {
    endpoint: null,
    marketingConsent: '[광고성 정보 수신 동의 문구 — 카카오톡 알림톡·문자로 받을 내용(풀이 업데이트·이벤트·할인 안내), 보유 기간, 언제든 수신 거부 가능하다는 안내를 회사 기준으로 적어 주세요]',
    consent: '[개인정보 수집·이용 동의 문구 — 수집 항목(별명 또는 이름·생년월일·태어난 시간(선택)·고른 지문 모양, 대면검사 신청 시 연락처), 이용 목적(풀이 제공·상담 연락), 보유 기간, 동의 거부 시 불이익을 회사 기준으로 적어 주세요]'
  },

  /* 가격 (원) */
  price: {
    single: 4900,        // 혼자 보기 (성인 또는 아이)
    pair: 9900,          // 둘이 함께 (제안 범위 7,900~9,900원)
    offlineList: 250000, // 대면검사 정가
    offlineSpecial: 89000, // 셀프 결제 고객 전용 특별가
    offlineDeadlineDays: null // 특별가 신청 기한(일). null 이면 기한 문구를 숨깁니다
  },

  /* 사업자 정보 (PG 심사용, 사이트 하단에 표시) */
  business: {
    name: '[상호]',
    ceo: '최승권',
    regNo: '[사업자등록번호]',
    mailOrderNo: '[통신판매업 신고번호]',
    address: '[사업장 주소]',
    contact: '[고객센터 연락처]'
  },

  /*
   * 나이대 (생년월일로 계산한 만 나이 기준). max 이하이면 그 나이대.
   * tip 은 유료 결과 마지막에 "○○ 시기 맞춤 이야기"로 붙습니다.
   */
  ageGroups: [
    { id: 'preschool', label: '유아', max: 7, tip: '[유아 시기에 맞춘 이야기]' },
    { id: 'elementary', label: '초등', max: 13, tip: '[초등 시기에 맞춘 이야기]' },
    { id: 'teen', label: '중고등', max: 19, tip: '[중고등 시기에 맞춘 이야기]' },
    { id: 'adult', label: '성인', max: 200, tip: '[성인에게 맞춘 이야기]' }
  ],

  /* 손가락별 의미 (회사 기준). 선택 화면에서 한 줄씩 보여줍니다 */
  fingerMeaning: {
    thumb: '[엄지가 보여주는 것]',
    index: '[검지가 보여주는 것]',
    middle: '[중지가 보여주는 것]',
    ring: '[약지가 보여주는 것]',
    pinky: '[소지가 보여주는 것]'
  },

  // 분류·식별 문구·이미지: references/지문적성검사_핵심교육자료.pptx.pdf
  // PDF 5쪽의 3대 분류 + 26쪽의 별도 참고 유형. sourcePage는 PDF 페이지(1부터).
  // 모바일 비교 화면(app.js)은 아래 patternGroups·types만 사용합니다.
  //  - cover.overview: classification-overview.jpeg를 세 칸으로 나눈 위치(0 아치 · 1 루프 · 2 홀). 칸 전체 지문과 삼각점 표시가 보이도록 위아래 여백만 덜어냅니다.
  //  - cover.images: 개요 그림에 없는 기타 패턴은 원자료 도식 두 장을 그대로 나란히 보여줍니다.
  //  - cue / cueSourcePage: 5쪽 판별 순서에 있는 구분 문구. description(각 유형 쪽의 식별 포인트)과 함께 표시합니다.
  //  - comparisonNote: 원자료 확인이 필요한 유형(references/README.md 참고). note: 원자료의 일반 안내.
  taxonomyVersion: 1,
  classificationOverview: "assets/fingerprints/classification-overview.jpeg",
  patternGroups: [
  {
    "id": "arch",
    "easyName": "물결·산 모양",
    "easySub": "선이 옆으로 쭉 흘러가요",
    "easyHint": "왼쪽에서 오른쪽으로 넘어가는 선을 보세요. 잔잔하면 물결, 가운데가 솟았으면 산 모양이에요.",
    "name": "아치형",
    "subtitle": "물결 또는 산처럼 넘어가요",
    "delta": "삼각점 0개",
    "color": "#A18AFF",
    "image": "assets/fingerprints/stable-diagram.jpeg",
    "cover": { "overview": 0 },
    "hint": "가운데가 평평한 물결처럼 흐르는지, 텐트(산)처럼 뾰족하게 솟았는지 비교해요."
  },
  {
    "id": "loop",
    "easyName": "고리 모양",
    "easySub": "한쪽에서 들어와 고리를 만들고 나가요",
    "easyHint": "고리 꼬리가 어느 쪽으로 빠지는지만 보면 돼요.",
    "name": "루프형",
    "subtitle": "고리처럼 돌아 한쪽으로 나가요",
    "delta": "삼각점 1개",
    "color": "#F2A7CF",
    "image": "assets/fingerprints/emotional-diagram.jpeg",
    "cover": { "overview": 1 },
    "hint": "융선의 꼬리가 약지 방향인지, 엄지 방향인지 비교해요. 그림의 좌우가 아니라 지금 보는 손의 실제 방향이 기준이에요."
  },
  {
    "id": "whorl",
    "easyName": "동그라미·소용돌이",
    "easySub": "가운데가 동그랗게 감겨 있어요",
    "easyHint": "가운데 모양을 보세요. 동그라미인지, 달팽이인지, 회오리 두 개인지 비교해요.",
    "name": "홀형",
    "subtitle": "원이나 소용돌이로 감겨요",
    "delta": "삼각점 좌우 각 1개",
    "color": "#C6FF5E",
    "image": "assets/fingerprints/perfection-diagram.jpeg",
    "cover": { "overview": 2 },
    "hint": "가운데 중심부 모양을 비교해요. 회오리가 2개인지, 외곽이 원형인지, 달팽이처럼 감겼는지, 공작새 날개처럼 펼쳐졌는지 살펴보세요."
  },
  {
    "id": "other",
    "easyName": "위 모양과 다 달라요",
    "easySub": "중심 없이 흐르거나 여러 모양이 섞였어요",
    "easyHint": "드물게 나오는 모양이에요. 가장 가까운 걸 골라 주세요.",
    "name": "기타 패턴",
    "subtitle": "중심 없이 흐르거나 여러 모양이 섞여요",
    "delta": "참고 유형 · 노패턴형 · 특수문형",
    "color": "#9FB4E6",
    "image": "assets/fingerprints/special-diagram.jpeg",
    "cover": { "images": ["assets/fingerprints/no-pattern-diagram.jpeg", "assets/fingerprints/special-diagram.jpeg"] },
    "hint": "자료에서 드물게 나타난다고 소개한 참고 유형이에요. 선이 흐릿해서 안 보이거나 판단이 어려운 것과는 달라요. 그럴 때는 ‘잘 모르겠어요’를 골라 주세요."
  }
],
  types: [
  {
    "id": "stable",
    "punch": {"tags": ["#한결같음", "#고집은있음", "#서운함저장"], "loveStart": "처음엔 무뚝뚝해 보이다가", "loveLater": "한번 빠지면 끝까지 가는 직진 순정 타입", "money": "안 쓸 땐 안 쓰다가 내 사람한텐 통 크게 쓰는 타입", "work": "꾸준함으로 결국 이기는 장기전 강자", "cut": "약속을 가볍게 어기는 사람, 바로 마음 닫힘"},
    "tips": {"approach": "좋아하는 마음을 행동 말고 말로 한 번 표현해 보세요. 그 한마디가 큰 신호가 돼요", "makeup": "침묵이 길어지기 전에 \"조금만 시간 줘\"라고 먼저 말해 주세요", "rest": "서운한 걸 쌓아두지 말고 그날그날 짧게 털어놓기"},
    "nick": {"adj": "듬직한", "noun": "버팀목"},
    "outer": "무덤덤해 보이지만",
    "inner": "한번 정하면 끝까지 지키는 사람",
    "love": {"early": "표현은 적어도 연락과 약속은 꼬박꼬박 지켜서 믿음을 줘요", "deep": "한번 마음 주면 오래 가지만, 서운한 건 말 안 하고 쌓아둬요", "fight": "입을 닫고 시간이 지나길 기다려요"},
    "match": ["passionate", "emotional"],
    "clash": "leader",
    "easy": "잔잔한 물결처럼 옆으로 흘러가요",
    "tagline": "쉽게 흔들리지 않는 든든한 버팀목",
    "name": "안정형",
    "short": "안정",
    "group": "arch",
    "image": "assets/fingerprints/stable-diagram.jpeg",
    "photo": "assets/fingerprints/stable-photo.jpeg",
    "color": "#A18AFF",
    "ink": "#171220",
    "description": "융선이 물결처럼 흐르는 모양",
    "cue": "평평한 물결",
    "cueSourcePage": 5,
    "sourcePage": 6,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "research",
    "punch": {"tags": ["#감성충만", "#생각많음", "#이상주의"], "loveStart": "처음엔 분위기에 약해서 쉽게 설레다가", "loveLater": "현실이 이상과 다르면 혼자 식어버리는 타입", "money": "꽂히는 건 비싸도 사는 감성 소비러", "work": "아이디어는 1등, 마무리는 누가 도와줘야 함", "cut": "내 생각을 대충 무시할 때"},
    "tips": {"approach": "분위기에만 기대지 말고, 구체적인 약속을 먼저 잡아 보세요", "makeup": "혼자 멀어지기 전에 지금 느끼는 감정을 한 문장으로 전하기", "rest": "관심 없는 일은 시간을 정해 짧게 끝내고, 몰입할 일에 에너지 쓰기"},
    "nick": {"adj": "감각적인", "noun": "몽상가"},
    "outer": "부드럽고 여유로워 보이지만",
    "inner": "머릿속에 큰 그림과 이상을 품은 사람",
    "love": {"early": "분위기와 감성을 중요하게 여기고, 낭만적인 데이트를 좋아해요", "deep": "연애에도 이상이 커서, 현실과 다를 때 혼자 실망할 수 있어요", "fight": "상처받으면 혼자 멀어지며 생각에 잠겨요"},
    "match": ["practical", "leader"],
    "clash": "perfection",
    "easy": "가운데가 산처럼 뾰족하게 솟아 있어요",
    "tagline": "영감을 따라 깊이 파고드는 탐구가",
    "name": "연구형",
    "short": "연구",
    "group": "arch",
    "image": "assets/fingerprints/research-diagram.jpeg",
    "photo": "assets/fingerprints/research-photo.jpeg",
    "color": "#A18AFF",
    "ink": "#171220",
    "description": "물결 모양이나 중심이 텐트(산) 모양",
    "cue": "중심이 뾰족(텐트·산 모양)",
    "cueSourcePage": 5,
    "sourcePage": 8,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "emotional",
    "punch": {"tags": ["#공감요정", "#눈치백단", "#거절못함"], "loveStart": "처음엔 다 맞춰주다가", "loveLater": "참고 참다 한 번에 서운함이 터지는 타입", "money": "기분 따라 지갑이 열리는 감정 소비형", "work": "사람 사이에서 일할 때 능력치 2배", "cut": "내 진심을 이용한다 싶을 때"},
    "tips": {"approach": "맞춰주기만 하지 말고, 내가 하고 싶은 데이트를 한 번 먼저 제안해 보세요", "makeup": "먼저 숙이기 전에 내가 서운했던 점도 꼭 말하기", "rest": "남의 평가와 분위기에서 잠깐 떨어지는 혼자만의 시간 갖기"},
    "nick": {"adj": "다정한", "noun": "공감러"},
    "outer": "누구에게나 잘 맞춰주지만",
    "inner": "사실 남의 감정에 제일 많이 흔들리는 사람",
    "love": {"early": "상대 기분을 금방 알아채고 맞춰줘서 \"편하다\"는 말을 자주 들어요", "deep": "상대 감정에 크게 흔들리고, 내 의견보다 관계를 먼저 챙겨요", "fight": "싸움이 싫어 먼저 숙이고, 나중에 서운함이 남아요"},
    "match": ["stable", "leader"],
    "clash": "thinking",
    "easy": "고리 꼬리가 약지 쪽(바깥쪽)으로 빠져요",
    "tagline": "분위기를 먼저 읽는 다정한 협력가",
    "name": "감성형",
    "short": "감성",
    "group": "loop",
    "image": "assets/fingerprints/emotional-diagram.jpeg",
    "photo": "assets/fingerprints/emotional-photo.jpeg",
    "color": "#F2A7CF",
    "ink": "#171220",
    "description": "융선 꼬리 모양이 약지 방향",
    "sourcePage": 10,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "observant",
    "punch": {"tags": ["#관찰력갑", "#촉좋음", "#팩폭주의"], "loveStart": "처음엔 조용히 간 보다가", "loveLater": "상대의 작은 변화까지 다 알아채는 레이더 타입", "money": "비교하고 따져보고 사는 꼼꼼 소비형", "work": "남들 못 본 문제를 제일 먼저 찾는 사람", "cut": "앞뒤 말이 다른 사람"},
    "tips": {"approach": "지켜보기만 하지 말고, 기억해 둔 작은 디테일로 먼저 말을 걸어 보세요", "makeup": "허점을 짚기 전에 상대 마음부터 한 번 들어 주기", "rest": "모든 걸 다 챙기려 하지 말고 내가 맡을 것만 정하기"},
    "nick": {"adj": "예리한", "noun": "탐험가"},
    "outer": "조용히 지켜보는 것 같지만",
    "inner": "남들이 못 본 걸 먼저 알아채는 사람",
    "love": {"early": "처음엔 거리를 두고 지켜보다가, 상대의 작은 변화까지 기억해요", "deep": "상대를 지켜주고 싶은 마음이 커서, 간섭처럼 보일 때가 있어요", "fight": "상대 말의 허점을 정확히 짚어서 싸움이 커질 수 있어요"},
    "match": ["relational", "practical"],
    "clash": "leader",
    "easy": "고리 꼬리가 엄지 쪽으로 빠져요",
    "tagline": "남들이 못 본 걸 먼저 발견하는 관찰자",
    "name": "관찰형",
    "short": "관찰",
    "group": "loop",
    "image": "assets/fingerprints/observant-diagram.jpeg",
    "photo": "assets/fingerprints/observant-photo.jpeg",
    "color": "#F2A7CF",
    "ink": "#171220",
    "description": "융선 꼬리 모양이 엄지 방향",
    "sourcePage": 12,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "relational",
    "punch": {"tags": ["#분위기메이커", "#평화주의", "#참다참다폭발"], "loveStart": "처음엔 누구에게나 다정하다가", "loveLater": "내 사람한텐 다 퍼주는 올인 타입", "money": "사람 만나는 데 돈이 줄줄 새는 타입", "work": "판만 깔아주면 사람들을 엮어 날아다님", "cut": "내 노력을 당연하게 여길 때"},
    "tips": {"approach": "모두에게 다정한 사람 말고, 그 사람에게만 특별하게 대해 보세요", "makeup": "중재하기 전에 내 마음이 어떤지부터 정리해서 말하기", "rest": "모두의 균형보다 내 입장을 먼저 정하는 연습하기"},
    "nick": {"adj": "둥글둥글한", "noun": "연결고리"},
    "outer": "모두와 두루 잘 지내지만",
    "inner": "모두의 균형을 맞추느라 혼자 지치는 사람",
    "love": {"early": "상대 친구들과도 금세 친해지고, 어색한 분위기를 부드럽게 풀어요", "deep": "상대에게 맞추다 내 입장을 잃고, 혼자 지칠 수 있어요", "fight": "중재하려다 정작 내 마음은 말하지 못해요"},
    "match": ["leader", "practical"],
    "clash": "perfection",
    "easy": "회오리 두 개가 S자로 맞물려 있어요",
    "tagline": "사람과 생각을 잇는 연결고리",
    "name": "관계형",
    "short": "관계",
    "group": "whorl",
    "image": "assets/fingerprints/relational-diagram.jpeg",
    "photo": "assets/fingerprints/relational-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "융선이 회오리 모양 2개",
    "sourcePage": 14,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "thinking",
    "punch": {"tags": ["#생각정리중", "#논리파", "#표현은늦게"], "loveStart": "처음엔 철벽처럼 보이다가", "loveLater": "마음 열면 누구보다 깊게 챙기는 타입", "money": "계획 밖 지출은 용납 못 하는 엑셀형", "work": "복잡한 걸 단순하게 정리하는 해결사", "cut": "말이 안 통하고 감정만 앞설 때"},
    "tips": {"approach": "머릿속으로만 계산하지 말고, 생각을 절반만이라도 말로 꺼내 보세요", "makeup": "\"정리하고 말할게\"라고 먼저 알려 주면 상대가 덜 불안해요", "rest": "분석은 시간을 정해 두고, 그 뒤엔 일단 결정하기"},
    "nick": {"adj": "신중한", "noun": "분석가"},
    "outer": "말수가 적어 보이지만",
    "inner": "머릿속에서 수십 번 계산하고 있는 사람",
    "love": {"early": "쉽게 마음을 드러내지 않고, 천천히 신중하게 다가가요", "deep": "마음은 깊은데 표현이 늦어서 \"무슨 생각해?\"를 자주 들어요", "fight": "바로 반응하지 못하고, 생각이 정리된 뒤에야 말해요"},
    "match": ["emotional", "passionate"],
    "clash": "leader",
    "easy": "바깥 테두리가 동그란 원 모양이에요",
    "tagline": "원인과 구조를 꿰뚫는 분석가",
    "name": "사고형",
    "short": "사고",
    "group": "whorl",
    "image": "assets/fingerprints/thinking-diagram.jpeg",
    "photo": "assets/fingerprints/thinking-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "외곽이 원형인 모양",
    "sourcePage": 16,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "practical",
    "punch": {"tags": ["#현실주의", "#결과로증명", "#쿨한척"], "loveStart": "처음엔 쿨하게 굴다가", "loveLater": "말보다 행동으로 다 챙겨주는 츤데레 타입", "money": "가성비 따지다 결국 제일 실속 있게 쓰는 타입", "work": "말만 하는 사람보다 3배 빨리 끝냄", "cut": "말만 번지르르하고 행동 없는 사람"},
    "tips": {"approach": "챙겨주는 행동에 \"네가 좋아서\"라는 말을 한 줄 붙여 보세요", "makeup": "해결책보다 \"그랬구나\" 공감부터 먼저 하기", "rest": "빨리 끝내려다 놓친 부분이 없는지 한 번만 다시 보기"},
    "nick": {"adj": "똑 부러지는", "noun": "해결사"},
    "outer": "쿨하고 현실적으로 보이지만",
    "inner": "결국 결과로 증명하고 싶은 사람",
    "love": {"early": "말보다 행동으로, 필요한 걸 먼저 챙겨주며 마음을 보여요", "deep": "해결책부터 말해서, 공감을 원하는 상대를 서운하게 할 수 있어요", "fight": "빨리 결론 내고 넘어가고 싶어 해요"},
    "match": ["research", "thinking"],
    "clash": "perfection",
    "easy": "가운데에 달팽이 모양이 두 개 있어요",
    "tagline": "말보다 실행, 결과로 보여주는 실전파",
    "name": "현실형",
    "short": "현실",
    "group": "whorl",
    "image": "assets/fingerprints/practical-diagram.jpeg",
    "photo": "assets/fingerprints/practical-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "중심점이 달팽이 모양 2개",
    "sourcePage": 18,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    },
    "comparisonNote": "자료의 설명은 “중심점이 달팽이 모양 2개”입니다. 함께 실린 도식에서는 두 중심의 구분이 뚜렷하지 않으므로, 확신이 없으면 상담을 통해 확인해 주세요."
  },
  {
    "id": "leader",
    "punch": {"tags": ["#직진", "#주도권", "#결정은내가"], "loveStart": "처음부터 먼저 다가가 판을 짜고", "loveLater": "결국 연애의 주도권을 잡는 타입", "money": "크게 벌고 크게 쓰는 스케일형", "work": "책임을 맡기면 오히려 날아다니는 사람", "cut": "내 결정을 뒤에서 흔들 때"},
    "tips": {"approach": "코스를 다 짜기 전에 상대가 원하는 것도 한 번 물어보세요", "makeup": "내가 맞다는 걸 증명하기보다 상대 속도에 맞춰 기다려 주기", "rest": "모든 걸 혼자 이끌려 하지 말고 맡길 건 맡기기"},
    "nick": {"adj": "당당한", "noun": "추진가"},
    "outer": "늘 앞장서 보이지만",
    "inner": "결국 내가 정하고 이끌고 싶은 사람",
    "love": {"early": "먼저 연락하고 데이트 코스를 짜며 적극적으로 리드해요", "deep": "결정을 혼자 빨리 내려서 상대가 따라오기 벅찰 수 있어요", "fight": "내 말이 맞다는 걸 끝까지 확인하고 싶어 해요"},
    "match": ["emotional", "relational"],
    "clash": "perfection",
    "easy": "가운데가 달팽이처럼 돌돌 말려 있어요",
    "tagline": "방향을 정하고 앞장서는 추진가",
    "name": "리더형",
    "short": "리더",
    "group": "whorl",
    "image": "assets/fingerprints/leader-diagram.jpeg",
    "photo": "assets/fingerprints/leader-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "중심점이 달팽이 모양",
    "sourcePage": 20,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "perfection",
    "punch": {"tags": ["#기준확실", "#자기관리", "#양보는없다"], "loveStart": "처음엔 완벽한 모습만 보여주다가", "loveLater": "내 방식대로 해야 마음 편한 타입", "money": "기준에 맞는 것만 사는 확실한 소비형", "work": "디테일로 퀄리티를 끌어올리는 장인", "cut": "대충대충, 적당히가 반복될 때"},
    "tips": {"approach": "완벽하게 준비될 때까지 기다리지 말고, 지금 먼저 연락해 보세요", "makeup": "내 기준이 맞더라도 상대 방식도 한 번 해 보기", "rest": "100점 말고 80점에서 일단 끝내는 연습하기"},
    "nick": {"adj": "빈틈없는", "noun": "장인"},
    "outer": "혼자서도 척척 해내 보이지만",
    "inner": "내 기준을 절대 양보 못 하는 사람",
    "love": {"early": "자기 생활이 확실하고, 만날 땐 준비된 모습을 보여주려 해요", "deep": "내 방식과 기준이 확실해서 상대에게 맞추는 데 시간이 걸려요", "fight": "원칙과 기준을 두고 쉽게 물러서지 않아요"},
    "match": ["relational", "emotional"],
    "clash": "leader",
    "easy": "과녁처럼 동그라미가 겹겹이 감겨 있어요",
    "tagline": "내 기준이 분명한 끝까지 완주형",
    "name": "완벽형",
    "short": "완벽",
    "group": "whorl",
    "image": "assets/fingerprints/perfection-diagram.jpeg",
    "photo": "assets/fingerprints/perfection-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "융선이 원형으로 감긴 모양",
    "sourcePage": 22,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "passionate",
    "punch": {"tags": ["#금사빠", "#몰입왕", "#표현폭발"], "loveStart": "처음부터 티 팍팍 내며 직진하다가", "loveLater": "관심이 줄면 확 서운해지는 타입", "money": "꽂히면 일단 지르고 보는 타입", "work": "흥미가 생기면 밤새도 안 지치는 사람", "cut": "내 열정을 비웃을 때"},
    "tips": {"approach": "마음이 크게 앞서갈 땐 상대 속도도 한 번 확인해 보세요", "makeup": "감정이 올라왔을 땐 바로 말하지 말고 10분만 쉬었다 말하기", "rest": "흥미 없는 일도 작게 쪼개서 하나씩 끝내기"},
    "nick": {"adj": "반짝이는", "noun": "불꽃"},
    "outer": "늘 에너지 넘쳐 보이지만",
    "inner": "꽂히면 끝까지 몰입하는 사람",
    "love": {"early": "좋아하면 티가 확 나고, 표현이 크고 뜨거워요", "deep": "몰입이 강한 만큼 관심과 인정을 많이 받고 싶어 해요", "fight": "감정이 확 올라왔다가 금방 풀려요"},
    "match": ["stable", "thinking"],
    "clash": "practical",
    "easy": "공작새가 날개를 편 것처럼 퍼져 있어요",
    "tagline": "한번 꽂히면 깊이 빠지는 표현가",
    "name": "열정형",
    "short": "열정",
    "group": "whorl",
    "image": "assets/fingerprints/passionate-diagram.jpeg",
    "photo": "assets/fingerprints/passionate-photo.jpeg",
    "color": "#C6FF5E",
    "ink": "#171220",
    "description": "공작새가 날개를 펼친 듯한 모양",
    "sourcePage": 24,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "no-pattern",
    "punch": {"tags": ["#자유영혼", "#노구속", "#마이페이스"], "loveStart": "처음엔 무심한 듯 편하게 굴다가", "loveLater": "구속이 들어오면 슬쩍 거리를 두는 타입", "money": "필요한 만큼만, 흐름대로 쓰는 타입", "work": "틀이 없을 때 오히려 잘하는 사람", "cut": "사사건건 간섭하고 통제할 때"},
    "tips": {"approach": "편안한 흐름도 좋지만, 관계에 이름을 붙이는 한마디가 필요할 때가 있어요", "makeup": "거리를 두기 전에 \"다시 얘기하자\"는 약속을 남기기", "rest": "묶이는 느낌이 들 때를 대비해 혼자만의 시간을 미리 확보하기"},
    "nick": {"adj": "잔잔한", "noun": "자유인"},
    "outer": "무난하고 잔잔해 보이지만",
    "inner": "어디에도 묶이지 않고 싶은 사람",
    "love": {"early": "부담 없이 편안하게, 자연스러운 흐름을 좋아해요", "deep": "구속을 싫어해서 각자의 시간이 꼭 필요해요", "fight": "일단 거리를 두고 혼자만의 시간을 가져요"},
    "match": ["relational", "emotional"],
    "clash": "leader",
    "easy": "뚜렷한 중심 없이 선이 완만하게 흘러가요",
    "tagline": "드물게 나타나는 참고 유형",
    "name": "노패턴형",
    "short": "노패",
    "group": "other",
    "image": "assets/fingerprints/no-pattern-diagram.jpeg",
    "photo": null,
    "color": "#BBC8E7",
    "ink": "#171220",
    "description": "뚜렷한 삼각점·중심 패턴 없이 완만하게 흐르는 모양",
    "note": "자료에서는 드물게 나타나는 참고 유형으로 소개해요. 사진이 흐리거나 선이 안 보이는 경우를 뜻하지 않아요.",
    "sourcePage": 26,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  },
  {
    "id": "special",
    "punch": {"tags": ["#반전매력", "#알다가도모름", "#양면성"], "loveStart": "처음엔 종잡을 수 없게 밀당하다가", "loveLater": "마음을 정하면 의외로 깊은 타입", "money": "아낄 땐 확 아끼고 쓸 땐 확 쓰는 극과 극", "work": "여러 역할을 동시에 해내는 멀티형", "cut": "나를 한 가지로 단정 지을 때"},
    "tips": {"approach": "다가갔다 물러나기 전에, 지금 마음을 하나만 정해서 솔직하게 말해 보세요", "makeup": "하고 싶은 말을 메모로 정리해서 전해 보기", "rest": "고민이 길어질 땐 선택지를 두 개로 줄이기"},
    "nick": {"adj": "알 수 없는", "noun": "카멜레온"},
    "outer": "종잡을 수 없어 보이지만",
    "inner": "상반된 마음이 늘 함께 있는 사람",
    "love": {"early": "다가갔다 물러났다, 상대를 헷갈리게 할 때가 있어요", "deep": "마음속에 상반된 감정이 같이 있어 스스로도 헷갈려요", "fight": "하고 싶은 말과 참는 말 사이에서 오래 고민해요"},
    "match": ["leader", "practical"],
    "clash": "passionate",
    "easy": "여러 모양이 섞여 있어요",
    "tagline": "하나로 정의되지 않는 복합형",
    "name": "특수문형",
    "short": "특수",
    "group": "other",
    "image": "assets/fingerprints/special-diagram.jpeg",
    "photo": null,
    "color": "#BBC8E7",
    "ink": "#171220",
    "description": "여러 패턴 요소가 복합적으로 섞인 모양",
    "note": "자료에서는 하나의 유형으로 무리하게 단정하지 말고 전문 분석을 먼저 안내하라고 적혀 있어요.",
    "sourcePage": 26,
    "keywords": [],
    "free": {
      "adult": {
        "scene": ""
      },
      "child": {
        "scene": ""
      }
    },
    "left": "",
    "right": "",
    "paid": {
      "adult": [],
      "child": []
    }
  }
],

  /*
   * 둘이 함께 결과 (두 사람의 대표 유형 조합)
   * 키는 유형 id 두 개를 알파벳순으로 + 로 연결 (예: 'A+B', 'A+A')
   * 없는 조합은 default 가 쓰입니다. couple = 커플, parentChild = 부모와 아이
   */
  pairs: {
    default: {
      couple: {
        line: '[두 사람 궁합 한 줄]',
        paid: [
          { title: '서로 부딪히는 지점', teaser: '[반쯤 보일 첫 문장]', body: '[상세]' },
          { title: '잘 통하는 대화법', body: '[상세]' },
          { title: '맞춰가는 팁', body: '[상세]' }
        ]
      },
      parentChild: {
        line: '[엄마·아빠와 아이 궁합 한 줄]',
        paid: [
          { title: '엄마와 아이가 부딪히는 지점', teaser: '[반쯤 보일 첫 문장]', body: '[상세]' },
          { title: '아이에게 잘 통하는 말', body: '[상세]' },
          { title: '맞춰가는 양육 팁', body: '[상세]' }
        ]
      }
    }
    // 'A+B': { couple: {...}, parentChild: {...} },
  }
};

/* =====================================================================
 * 2026-12-23 v11 — 센터장 피드백 반영 (회사 검토용 초안)
 * - 화면에 쓰는 유형 7개 / 지문으로 하기 어려운 돈·연애 표현 정리
 * - 지문이 맞힌 나(문장 5개) / 돈 버는 스타일 / 사람 대하는 방식
 * - 궁합: 공통 4 + 관계 3 + 내 유형 전용 3 (유형은 사용자에게 안 보임)
 * ===================================================================== */
(function (C) {
  /* 화면에 보여 주는 유형 7개. 나머지 5개(사고·리더·완벽·노패턴·특수문)는 고를 수 없게 숨김 */
  C.activeTypes = ['stable', 'research', 'emotional', 'observant', 'relational', 'practical', 'passionate'];

  /* 지문 고르기 촬영 안내 */
  C.cameraTip = {
    title: '카메라로 찍어 보면 훨씬 잘 보여요',
    lines: ['휴대폰 카메라로 엄지를 2배 확대해서 찍어 보세요', '플래시를 켜면 줄무늬가 또렷하게 보여요', '엄지 가운데 무늬가 어느 쪽으로 흐르는지 보면 돼요']
  };

  const T = Object.fromEntries(C.types.map(t => [t.id, t]));
  /* 7개 유형끼리 찰떡·부딪힘 (궁합표 받기 전 임시) */
  const pair = {
    stable: [['passionate', 'emotional'], 'observant'], research: [['practical', 'relational'], 'stable'],
    emotional: [['stable', 'practical'], 'observant'], observant: [['relational', 'practical'], 'emotional'],
    relational: [['observant', 'practical'], 'research'], practical: [['research', 'observant'], 'passionate'],
    passionate: [['stable', 'relational'], 'practical']
  };
  Object.entries(pair).forEach(([id, [m, c]]) => { if (T[id]) { T[id].match = m; T[id].clash = c; } });

  /* 사람을 대하는 방식 (연애 처방 대신) */
  const rel = {
    stable: { close: '천천히 마음을 열지만, 한번 내 사람이면 오래 곁에 있어요', conflict: '부딪히면 말을 아끼고 혼자 정리할 시간을 가져요. 대신 서운함을 쌓아 두기 쉬워요', tip: '서운한 건 그날 안에 한 문장이라도 꺼내 보세요' },
    research: { close: '생각이 통하는 사람에게만 깊이 마음을 열어요', conflict: '부딪히면 머릿속으로 수십 번 대화를 그려 보다가 말할 때를 놓쳐요', tip: '완벽한 말을 고르기보다 지금 느낌을 먼저 말해 보세요' },
    emotional: { close: '상대 마음을 먼저 읽고 맞춰 주면서 가까워져요', conflict: '부딪히면 내 마음보다 상대 기분을 먼저 챙기다 지쳐요', tip: '"나는 어때?"를 하루 한 번 스스로에게 물어보세요' },
    observant: { close: '충분히 지켜보고 믿을 만하다 싶을 때 가까워져요', conflict: '부딪히면 핵심을 정확히 짚어서 상대가 아프게 느낄 수 있어요', tip: '정확한 말 앞에 "내가 보기엔"을 붙여 보세요' },
    relational: { close: '먼저 다가가고 분위기를 풀며 금방 가까워져요', conflict: '부딪히면 일단 참고 맞추다가 한 번에 터질 수 있어요', tip: '참기 전에 "이건 좀 불편해"를 작게 먼저 말하세요' },
    practical: { close: '말보다 챙겨 주는 행동으로 가까워져요', conflict: '부딪히면 감정보다 해결책부터 말해서 차갑게 보일 수 있어요', tip: '해결책 전에 "힘들었겠다" 한마디를 먼저 하세요' },
    passionate: { close: '마음에 들면 빠르고 뜨겁게 가까워져요', conflict: '부딪히면 감정이 바로 올라오지만 뒤끝은 없어요', tip: '감정이 올라오면 10초만 쉬고 말하세요' }
  };
  Object.entries(rel).forEach(([id, v]) => { if (T[id]) T[id].rel = v; });

  /* 지문이 맞힌 나 — 유형마다 5문장. 결과에서 속(오른손) 3개 + 겉(왼손) 2개를 고른다 */
  C.hits = {
    adult: {
      stable: ['한번 정한 건 누가 뭐래도 웬만하면 안 바꾸죠?', '서운한 일이 있어도 그 자리에선 말 안 하고 마음속에 저장해 두죠?', '새로운 곳보다 늘 가던 식당·카페가 마음 편하죠?', '힘들어도 남한테 티 안 내고 혼자 버티는 편이죠?', '약속 시간보다 미리 도착해 있는 편이죠?'],
      research: ['머릿속으로 상상한 장면이 현실보다 더 생생할 때가 있죠?', '꽂힌 주제가 생기면 밤새 찾아보다가 갑자기 흥미가 식기도 하죠?', '남들이 다 좋다는 것보다 나만 아는 취향이 더 좋죠?', '생각이 너무 많아서 시작하기 전에 지칠 때가 있죠?', '좋아하는 음악 하나로 하루 기분이 바뀌죠?'],
      emotional: ['상대 표정만 봐도 기분이 어떤지 바로 알아채죠?', '부탁을 거절하고 나면 한참 마음이 쓰이죠?', '단톡방에서 내 말에 답이 없으면 괜히 신경 쓰이죠?', '영화나 드라마 보다가 남들보다 먼저 울컥하죠?', '내가 손해 보더라도 분위기 깨는 건 싫죠?'],
      observant: ['처음 간 곳에서도 사람들 분위기를 먼저 쭉 살펴보죠?', '남들이 놓친 작은 실수가 유독 눈에 잘 띄죠?', '촉이 이상하다 싶으면 대부분 맞더라, 그런 경험 있죠?', '말하기 전에 속으로 한 번 더 따져 보고 말하죠?', '쉽게 믿지 않지만, 한번 믿으면 오래 가죠?'],
      relational: ['모임에서 어색한 사람이 있으면 먼저 말을 걸어 주죠?', '다툼이 생기면 내가 먼저 중간에서 풀려고 하죠?', '참고 참다가 한 번에 터지는 편이죠?', '혼자 할 때보다 누군가랑 같이 할 때 힘이 나죠?', '친구들 사이에서 연락 돌리는 건 늘 내 몫이죠?'],
      practical: ['말보다 결과로 보여 주는 게 편하죠?', '계획보다 일단 해 보면서 고치는 편이죠?', '쓸데없는 감정 소모는 딱 질색이죠?', '남들은 쿨하다고 하지만 사실 속으로 다 신경 쓰고 있죠?', '문제가 생기면 위로보다 해결 방법부터 떠오르죠?'],
      passionate: ['한번 꽂히면 주변이 안 보일 정도로 빠져들죠?', '좋고 싫은 게 얼굴에 다 드러나죠?', '시작은 누구보다 빠른데, 끝까지 가는 게 어려울 때가 있죠?', '새로운 사람·새로운 일에 금방 설레죠?', '하고 싶은 말은 참기보다 바로 하는 편이죠?']
    },
    child: {
      stable: ['한번 싫다고 하면 웬만해선 안 바꾸죠?', '새 환경에 가면 처음엔 한참 지켜보다가 적응하죠?', '속상한 일을 바로 말하지 않고 나중에 꺼내죠?', '늘 하던 순서나 습관이 바뀌면 불편해하죠?', '맡은 일은 끝까지 하려고 하죠?'],
      research: ['혼자 상상하며 노는 시간이 길죠?', '좋아하는 것에 대해선 어른도 놀랄 만큼 많이 알죠?', '"왜?"라는 질문이 유난히 많죠?', '하기 싫은 건 시작까지 오래 걸리죠?', '그림·만들기처럼 자기만의 걸 만드는 걸 좋아하죠?'],
      emotional: ['엄마·아빠 기분을 금방 알아채죠?', '친구가 속상해하면 같이 속상해하죠?', '혼날 때 말보다 표정에 더 상처받죠?', '칭찬 한마디에 하루 종일 기분이 좋아지죠?', '싫어도 친구 부탁을 잘 거절 못 하죠?'],
      observant: ['새로운 곳에 가면 먼저 이것저것 살펴보죠?', '어른들 말이 앞뒤가 안 맞으면 바로 알아채죠?', '작은 변화도 금방 눈치채죠?', '쉽게 친해지진 않지만 한번 친해지면 오래 가죠?', '확실하지 않으면 손을 잘 안 들죠?'],
      relational: ['친구들 사이에서 분위기를 띄우는 편이죠?', '혼자 노는 것보다 같이 노는 걸 훨씬 좋아하죠?', '친구가 다투면 중간에서 말리려고 하죠?', '참다가 한 번에 울음이 터질 때가 있죠?', '처음 보는 어른에게도 말을 잘 걸죠?'],
      practical: ['설명을 듣기보다 직접 해 보면서 배우죠?', '"그래서 이거 하면 뭐가 좋은데?"라고 묻죠?', '정리나 준비를 은근히 잘하죠?', '속상해도 금방 털고 다음으로 넘어가죠?', '칭찬보다 상·점수 같은 결과에 더 신나 하죠?'],
      passionate: ['좋아하는 것에 빠지면 밥 먹는 것도 잊죠?', '기분이 얼굴에 그대로 드러나죠?', '새로운 걸 시작할 때 누구보다 신나 하죠?', '금방 싫증 내고 다른 걸 찾을 때가 있죠?', '하고 싶은 말은 바로 해야 직성이 풀리죠?']
    }
  };

  /* 돈 버는 스타일 — 지문으로 '돈을 잘 쓴다' 같은 말 대신, 어떤 방식으로 버는 게 맞는지만 */
  C.earn = {
    note: '지문 유형 기준으로 본 참고용 순위예요',
    styles: [
      { id: 'biz', name: '사업가형', desc: '내 판을 직접 짜서 벌 때 가장 크게 벌어요', trap: '혼자 다 하려다 지치기 쉬워요. 맡길 사람 한 명부터 만드세요' },
      { id: 'pro', name: '전문가형', desc: '한 분야를 깊게 파서 실력으로 버는 타입이에요', trap: '실력만 쌓고 알리지 않으면 덜 벌어요. 내 실력을 보여 줄 창구를 만드세요' },
      { id: 'org', name: '조직형', desc: '안정된 조직 안에서 차곡차곡 올라가며 버는 타입이에요', trap: '안정에 머물러 기회를 놓치기 쉬워요. 2~3년마다 내 몸값을 점검하세요' },
      { id: 'creator', name: '크리에이터형', desc: '내 감각과 아이디어를 결과물로 바꿔 버는 타입이에요', trap: '감각은 좋은데 꾸준함이 흔들려요. 작게라도 매주 결과물을 내세요' },
      { id: 'people', name: '사람형', desc: '사람을 만나고 연결하면서 버는 타입이에요 (영업·서비스·상담)', trap: '사람 챙기느라 내 몫을 놓치기 쉬워요. 내 시간에도 값을 매기세요' }
    ],
    /* 순서: 사업가, 전문가, 조직, 크리에이터, 사람 */
    scores: {
      stable: [55, 80, 92, 50, 62], research: [55, 85, 58, 92, 50], emotional: [50, 62, 70, 80, 88], observant: [58, 92, 72, 70, 55],
      relational: [72, 60, 70, 62, 94], practical: [90, 78, 75, 55, 70], passionate: [92, 58, 55, 85, 80]
    }
  };

  /* 타고난 지수: 돈 얘기는 빼고 5개로 (돈은 '돈 버는 스타일' 카드로) */
  const RA = C.radar && C.radar.adult;
  if (RA) {
    const k = RA.axes.findIndex(a => a.id === 'money');
    if (k >= 0) { RA.axes.splice(k, 1); Object.keys(RA.scores).forEach(id => RA.scores[id].splice(k, 1)); }
  }

  /* 상품 설명에서 돈·연애 표현 정리 */
  if (C.products && C.products.report) C.products.report.desc = '검지까지 본 숨은 성향 · 돈 버는 스타일 순위 · 맞는 일 TOP 3 · 사람 관계 패턴 (평생 안 바뀌어요)';

  /* 궁합 질문 = 공통 4 + 관계별 3 + 내 유형 전용 3. 유형 전용 질문은 문장은 유형마다 다르지만
     재는 것은 같은 3가지(주도권 / 마음 표현 / 속도)라서 두 사람 답을 바로 비교할 수 있다 */
  const SV = C.survey;
  SV.common = ['contact', 'fight', 'hurt', 'alone'];
  SV.relCount = 3;
  SV.traits = {
    lead: { label: '주도권', kind: 'comp', good: '한 명이 이끌고 한 명이 받쳐 줘서 손발이 잘 맞아요', badA: '둘 다 이끌려고 해서 주도권 다툼이 생길 수 있어요', badB: '둘 다 기다리다 결정이 자꾸 늦어질 수 있어요', tipA: '영역을 나눠 각자 결정권을 가져 보세요', tipB: '번갈아 가며 "이번엔 내가 정할게" 하는 날을 만들어 보세요' },
    express: { label: '마음 표현', kind: 'same', good: '마음을 드러내는 방식이 같아서 오해가 적어요', bad: '한 명은 드러내고 한 명은 담아 둬서 서로 답답할 수 있어요', tip: '담아 두는 쪽이 일주일에 한 번은 먼저 꺼내 보세요' },
    pace: { label: '속도', kind: 'same', good: '가까워지고 결정하는 속도가 비슷해요', bad: '한 명은 빠르고 한 명은 천천히 가고 싶어 해요', tip: '빠른 쪽이 한 박자만 기다려 주세요' }
  };
  /* a = 이끄는 쪽 / 드러내는 쪽 / 빠른 쪽 */
  SV.typeQ = {
    stable: { lead: ['중요한 결정 앞에서 나는?', '내가 정하고 책임지는 편', '충분히 듣고 따르는 편'], express: ['마음이 상하면?', '언젠가는 꼭 말해', '웬만하면 혼자 정리해'], pace: ['새로운 변화가 생기면?', '금방 받아들이는 편', '시간을 두고 천천히'] },
    research: { lead: ['같이 뭘 할 때 아이디어는?', '내가 먼저 내고 끌고 가', '상대 아이디어에 살을 붙여'], express: ['생각이 많을 때?', '바로 털어놓는 편', '정리될 때까지 혼자 품어'], pace: ['꽂힌 게 생기면?', '바로 시작해', '충분히 알아보고 시작해'] },
    emotional: { lead: ['모임 장소를 정할 때?', '내가 먼저 제안해', '다들 좋은 데로 맞춰'], express: ['서운할 때?', '티가 나는 편', '괜찮은 척하는 편'], pace: ['사람과 친해지는 속도는?', '금방 친해져', '시간이 좀 걸려'] },
    observant: { lead: ['일이 잘못 흘러가면?', '내가 나서서 바로잡아', '지켜보다 필요할 때 말해'], express: ['상대의 실수가 보이면?', '바로 말해 줘', '눈치껏 넘어가'], pace: ['믿음이 생기는 속도는?', '느낌이 오면 금방', '오래 지켜보고 나서'] },
    relational: { lead: ['분위기가 어색하면?', '내가 나서서 풀어', '누가 풀어 주길 기다려'], express: ['불편한 게 생기면?', '그때그때 말해', '참다가 한 번에'], pace: ['새로운 사람을 만나면?', '바로 말 걸어', '분위기 보고 천천히'] },
    practical: { lead: ['같이 하는 일은?', '내가 순서를 정해', '정해 주면 빠르게 해'], express: ['고마운 마음은?', '말로 표현해', '행동으로 챙겨'], pace: ['결정은?', '빠르게 정하고 고쳐 가', '확실해질 때까지 기다려'] },
    passionate: { lead: ['하고 싶은 게 생기면?', '사람들을 끌어들여 같이 해', '혼자 조용히 빠져들어'], express: ['좋고 싫은 게 생기면?', '바로 말해', '속으로 삼켜'], pace: ['관계가 가까워지는 속도는?', '빠르고 뜨겁게', '천천히 깊게'] },
    _default: { lead: ['같이 뭘 정할 때 나는?', '내가 먼저 정하는 편', '상대에게 맞추는 편'], express: ['마음 표현은?', '말로 자주 하는 편', '행동으로 보여 주는 편'], pace: ['가까워지는 속도는?', '좋으면 빠르게', '천천히 알아가면서'] }
  };
  (SV.rules || []).forEach(rule => {
    if (rule.id === 'slow-express') { rule.types = ['stable', 'research']; rule.partnerAxis = 't_express'; }
    if (rule.id === 'both-lead') { rule.types = ['practical', 'passionate']; rule.axis = 't_lead'; }
    if (rule.fast) { rule.fast = ['passionate', 'practical']; rule.slow = ['stable', 'research', 'relational']; }
  });
})(window.FIL_CONFIG);

/* =====================================================================
 * 2026-12-23 v12 — 퀴즈 대신 '겉 vs 속' 반전 + 습관 3가지 / 지문 그림 크게 (회사 검토용 초안)
 * ===================================================================== */
(function (C) {
  /* 큰 모양 3개 그림: 회사 사이트 '지문이란' 페이지 일러스트 (fingerinsightlab.com/science/fingerprint) */
  const site = { arch: 'assets/fingerprints/site-arch.webp', loop: 'assets/fingerprints/site-loop.webp', whorl: 'assets/fingerprints/site-whorl.webp' };
  (C.patternGroups || []).forEach(g => { if (site[g.id]) g.cover = { ...(g.cover || {}), site: site[g.id] }; });
  /* 유형 그림: 기존 그림에서 무늬 부분만 잘라 크게 (테두리·이름표 제외) */
  (C.activeTypes || []).forEach(id => { const t = C.types.find(x => x.id === id); if (t) t.imageCrop = `assets/fingerprints/${id}-diagram-crop.jpeg`; });

  /* 남들이 보는 나(왼손 엄지 유형) vs 진짜 나(오른손 엄지 유형) */
  C.mirror = {
    adult: {
      stable: { seen: '흔들림 없이 든든한 사람', real: '속으로는 서운한 걸 차곡차곡 쌓아 두는 사람' },
      research: { seen: '조용하고 독특한 감성의 사람', real: '머릿속에서 하루에도 수십 개의 세계를 만드는 사람' },
      emotional: { seen: '다정하고 잘 맞춰 주는 사람', real: '남의 기분을 챙기느라 정작 내 마음은 뒤로 미루는 사람' },
      observant: { seen: '차분하고 똑 부러지는 사람', real: '이미 다 보고 있지만 확신이 설 때까지 말을 아끼는 사람' },
      relational: { seen: '분위기 메이커, 누구와도 잘 지내는 사람', real: '집에 가는 길에 오늘 한 말을 다시 곱씹는 사람' },
      practical: { seen: '쿨하고 일 잘하는 사람', real: '안 그런 척해도 속으로는 다 신경 쓰고 있는 사람' },
      passionate: { seen: '밝고 에너지 넘치는 사람', real: '좋아하는 것 앞에선 앞뒤 안 보고 전부를 거는 사람' }
    },
    child: {
      stable: { seen: '얌전하고 고집 있는 아이', real: '속으로 마음을 오래 담아 두는 아이' },
      research: { seen: '조용하고 엉뚱한 아이', real: '머릿속에 자기만의 세계가 큰 아이' },
      emotional: { seen: '순하고 다정한 아이', real: '엄마·아빠 기분까지 다 느끼는 섬세한 아이' },
      observant: { seen: '낯가리는 아이', real: '이미 다 보고 판단하고 있는 아이' },
      relational: { seen: '밝고 친구 좋아하는 아이', real: '친구 관계에 마음을 많이 쓰는 아이' },
      practical: { seen: '야무지고 씩씩한 아이', real: '결과로 인정받고 싶은 마음이 큰 아이' },
      passionate: { seen: '에너지 넘치는 아이', real: '좋아하는 것에 온 마음을 쏟는 아이' }
    }
  };
  /* 엄지가 말해 주는 습관 — 묻지 않고 단정해서 보여 준다 (속 2 + 겉 1) */
  C.habits = {
    adult: {
      stable: ['한번 정한 건 웬만하면 안 바꿔요', '서운한 건 그 자리에서 말 안 하고 마음속에 저장해 둬요', '힘들어도 티 안 내고 혼자 버텨요'],
      research: ['꽂힌 주제가 생기면 밤새 파고들어요', '남들이 다 좋다는 것보다 나만 아는 취향이 더 좋아요', '생각이 많아서 시작하기 전에 먼저 지칠 때가 있어요'],
      emotional: ['상대 표정만 봐도 기분을 바로 알아채요', '부탁을 거절하고 나면 한참 마음이 쓰여요', '내가 손해 봐도 분위기 깨는 건 싫어요'],
      observant: ['처음 간 곳에선 사람들 분위기부터 쭉 살펴봐요', '남들이 놓친 작은 실수가 유독 잘 보여요', '쉽게 안 믿지만, 한번 믿으면 오래 가요'],
      relational: ['어색한 사람이 있으면 먼저 말을 걸어 줘요', '친구들 사이 연락 돌리는 건 늘 내 몫이에요', '참고 참다가 한 번에 터져요'],
      practical: ['말보다 결과로 보여 주는 게 편해요', '문제가 생기면 위로보다 해결책이 먼저 떠올라요', '쓸데없는 감정 소모는 딱 질색이에요'],
      passionate: ['한번 꽂히면 주변이 안 보일 만큼 빠져들어요', '좋고 싫은 게 얼굴에 다 드러나요', '시작은 누구보다 빠른데 끝까지 가는 게 어려울 때가 있어요']
    },
    child: {
      stable: ['한번 싫다고 하면 웬만해선 안 바꿔요', '새 환경에선 한참 지켜본 뒤에 적응해요', '맡은 일은 끝까지 하려고 해요'],
      research: ['혼자 상상하며 노는 시간이 길어요', '좋아하는 건 어른도 놀랄 만큼 많이 알아요', '"왜?"라는 질문이 유난히 많아요'],
      emotional: ['엄마·아빠 기분을 금방 알아채요', '혼날 때 말보다 표정에 더 상처받아요', '칭찬 한마디에 하루 종일 신나요'],
      observant: ['새로운 곳에선 먼저 이것저것 살펴봐요', '작은 변화도 금방 눈치채요', '확실하지 않으면 손을 잘 안 들어요'],
      relational: ['친구들 사이에서 분위기를 띄워요', '혼자보다 같이 노는 걸 훨씬 좋아해요', '참다가 한 번에 울음이 터질 때가 있어요'],
      practical: ['설명보다 직접 해 보면서 배워요', '"그래서 이거 하면 뭐가 좋아?"라고 물어요', '속상해도 금방 털고 넘어가요'],
      passionate: ['좋아하는 것에 빠지면 밥 먹는 것도 잊어요', '기분이 얼굴에 그대로 드러나요', '새로운 걸 시작할 땐 누구보다 신나 해요']
    }
  };
})(window.FIL_CONFIG);

/* v12.5: 지문 × 사주 같이 읽기 — 지문(타고난 기본값)과 사주(기운·시기)를 같은 기준(밖으로 나아가는 힘 / 안으로 다지는 힘)으로 맞대어 본다.
   회사 검수용 초안이에요. dir: out = 밖으로 나아가는 힘, in = 안으로 다지는 힘 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.fusion = {
    dirWord: { out: '밖으로 나아가는 힘', in: '안으로 다지는 힘' },
    over: { out: '같은 힘이 겹쳐서 속도가 너무 빨라질 수 있어요. 큰 결정은 하루 묵혀 보세요.', in: '같은 힘이 겹쳐서 생각만 길어질 수 있어요. 작은 것부터 먼저 해 보세요.' },
    type: {
      stable: { dir: 'in', word: '차곡차곡 쌓아 가는', use: '미뤄 둔 일을 하나씩 끝내 보세요', care: '익숙한 것만 고집하지 말고 하나는 새로 해 보세요' },
      research: { dir: 'in', word: '깊이 파고드는', use: '배우고 싶던 걸 하나 시작해 보세요', care: '혼자 결론 내리기 전에 한 사람에게 물어보세요' },
      emotional: { dir: 'in', word: '마음을 섬세하게 읽는', use: '고마운 사람에게 먼저 마음을 표현해 보세요', care: '남의 기분을 내 탓으로 가져오지 마세요' },
      observant: { dir: 'in', word: '한발 물러서 살피는', use: '지켜보던 일에 한 걸음 들어가 보세요', care: '말을 아끼다 오해가 쌓이지 않게 한마디 더 해 주세요' },
      relational: { dir: 'out', word: '사람 사이에서 힘을 얻는', use: '새로운 모임이나 사람을 만나 보세요', care: '모두에게 맞추느라 내 일정을 잃지 마세요' },
      practical: { dir: 'out', word: '바로 움직여 결과를 내는', use: '생각만 하던 일을 실행에 옮겨 보세요', care: '속도보다 마무리를 한 번 더 챙기세요' },
      passionate: { dir: 'out', word: '꽂히면 끝까지 밀어붙이는', use: '진짜 하고 싶던 일에 힘을 실어 보세요', care: '감정이 올라올 땐 답장을 하루 미뤄 보세요' }
    },
    el: {
      wood: { dir: 'out', word: '뻗어 나가며 키우는' },
      fire: { dir: 'out', word: '드러내고 표현하는' },
      earth: { dir: 'in', word: '중심을 잡고 버티는' },
      metal: { dir: 'in', word: '맺고 끊으며 정리하는' },
      water: { dir: 'in', word: '흐름을 읽고 스며드는' }
    }
  };
  C.payment = C.payment || {};
  if (!C.payment.notice) C.payment.notice = '결제하면 바로 열리고, 이 휴대폰에서 계속 볼 수 있어요.';
  if (!C.payment.refund) C.payment.refund = '[환불 안내 — 디지털 콘텐츠 열람 후 환불 기준을 회사 기준으로 적어 주세요. 대괄호가 남아 있으면 화면에 보이지 않아요]';
})();

/* v12.7: 부모님을 위한 양육 사용설명서 (아이 유형별 5가지) · 겉과 속 문구 균형 · 쿠폰 조건 자리 — 모두 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.parenting = {
    stable: { explain: '"왜 해야 하는지"를 먼저 말해 주고, 순서를 하나씩 정해 주면 잘 따라와요.', scold: '그 자리에서 길게 혼내기보다, 짧게 말하고 나중에 조용히 이유를 다시 이야기해 주세요.', upset: '말로 바로 안 꺼내도 괜찮아요. "말하고 싶을 때 언제든 말해" 하고 기다려 주세요.', play: '블록 쌓기, 퍼즐, 모으기처럼 차근차근 완성하는 놀이', diff: '엄마·아빠가 빠른 편이라면, 새로운 일정은 하루 전에 미리 알려 주세요.' },
    research: { explain: '정답부터 말하기보다 "너는 어떻게 생각해?" 하고 먼저 물어봐 주세요.', scold: '규칙의 이유를 설명해 주면 스스로 납득하고 바꿔요. 무조건 "안 돼"는 반발이 커요.', upset: '혼자 생각할 시간을 조금 준 뒤, 좋아하는 이야기로 말을 걸어 주세요.', play: '과학 실험, 책 읽고 이야기 나누기, 상상해서 만들기', diff: '엄마·아빠가 현실적인 편이라면, 엉뚱한 질문도 끝까지 들어 주는 것만으로 충분해요.' },
    emotional: { explain: '표정과 말투가 내용만큼 중요해요. 부드럽게 말해 주면 훨씬 잘 받아들여요.', scold: '목소리를 높이면 내용보다 "나를 싫어하나" 하는 마음이 먼저 남아요. 행동만 짚어 주세요.', upset: '해결책보다 "속상했구나" 하고 마음을 먼저 알아봐 주세요.', play: '역할 놀이, 그림 그리기, 함께 노래하기', diff: '엄마·아빠가 감정 표현이 적은 편이라면, 하루 한 번 안아 주며 말로 칭찬해 주세요.' },
    observant: { explain: '처음 보는 일은 먼저 보여 주고, 아이가 지켜본 뒤 해 보게 해 주세요.', scold: '여러 사람 앞보다 단둘이 있을 때 이야기해 주세요. 자존심이 상하면 마음을 닫아요.', upset: '재촉하지 말고 옆에 있어 주세요. 준비가 되면 스스로 이야기해요.', play: '보드게임, 숨은그림찾기, 관찰 일기', diff: '엄마·아빠가 활발한 편이라면, 새로운 곳에선 아이가 적응할 시간을 조금 더 주세요.' },
    relational: { explain: '"같이 해 보자"로 시작하면 훨씬 의욕이 생겨요.', scold: '친구 앞에서 혼나는 걸 가장 힘들어해요. 둘만 있을 때 짧게 말해 주세요.', upset: '친구 일로 속상해하면, 판단하기보다 끝까지 들어 주는 게 먼저예요.', play: '친구와 함께하는 팀 놀이, 요리 같이 하기, 가족 게임', diff: '엄마·아빠가 혼자 있는 시간을 좋아한다면, 짧게라도 함께 노는 시간을 정해 두세요.' },
    practical: { explain: '목표와 끝나는 시간을 분명하게 알려 주면 집중이 잘 돼요.', scold: '감정보다 "다음엔 이렇게 하자"처럼 해결 방법을 함께 정해 주세요.', upset: '결과가 나빠서 속상해할 땐, 노력한 과정을 구체적으로 칭찬해 주세요.', play: '만들기, 미션 놀이, 작은 심부름', diff: '엄마·아빠가 느긋한 편이라면, 아이가 정한 목표를 같이 확인해 주는 것만으로 힘이 돼요.' },
    passionate: { explain: '재미있는 이야기로 시작해서 관심을 먼저 끌어 주세요.', scold: '흥분했을 땐 바로 혼내기보다 잠깐 진정할 시간을 준 뒤 이야기해 주세요.', upset: '크게 표현해도 금방 풀려요. 감정을 다 쏟아낼 때까지 기다려 주세요.', play: '몸으로 하는 놀이, 춤, 새로운 체험', diff: '엄마·아빠가 차분한 편이라면, 에너지를 쓸 수 있는 시간을 하루 일정에 꼭 넣어 주세요.' }
  };
  // 겉과 속: 부정적으로만 읽히지 않게, 숨은 면을 '깊이·매력'으로 다시 썼어요
  if (C.mirror && C.mirror.adult) {
    C.mirror.adult.stable.real = '사실은 작은 말 한마디도 오래 마음에 담아 두는 다정한 사람';
    C.mirror.adult.emotional.real = '사람 마음을 누구보다 먼저 읽는, 마음 그릇이 큰 사람';
    C.mirror.adult.relational.real = '오늘 만난 사람을 집에 가서도 한 번 더 생각하는 따뜻한 사람';
  }
  if (C.mirror && C.mirror.child) {
    C.mirror.child.stable.real = '한번 마음 준 건 오래 소중히 간직하는 아이';
    C.mirror.child.observant.real = '말은 적어도 이미 다 보고 생각하고 있는 아이';
  }
  C.price = C.price || {};
  if (!C.price.couponTerms) C.price.couponTerms = '[대면검사 쿠폰 사용 기한·가능 지역·예약 방법·다른 할인과 중복 여부·미사용 시 환불 여부를 회사 기준으로 적어 주세요. 대괄호가 남아 있으면 화면에 보이지 않아요]';
})();

/* v12.8: 실제 사용해 보고 고친 문구 — '일' 한 줄(숫자·반말 정리), 아이 '겉' 문구 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !Array.isArray(C.types)) return;
  const W = {
    stable: '꾸준함으로 결국 해내는 장기전에 강해요',
    research: '남들이 생각 못 한 아이디어를 내는 데 강해요',
    emotional: '사람 사이에서 일할 때 실력이 가장 잘 나와요',
    observant: '남들이 못 본 문제를 가장 먼저 찾아내요',
    relational: '판을 깔아 주면 사람들을 엮어 일을 키워요',
    practical: '말보다 결과로 먼저 보여 주는 편이에요',
    passionate: '책임을 맡기면 오히려 더 힘이 나요'
  };
  C.types.forEach(t => { if (W[t.id] && t.punch) t.punch.work = W[t.id]; });
  if (C.mirror && C.mirror.child && C.mirror.child.observant) C.mirror.child.observant.seen = '조심스럽고 신중한 아이';
})();

/* v12.9: 강점·주의 한 줄을 앱 말투로 (회사 결과지 문구는 '상세 풀이'에 그대로) — 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.voice = {
    adult: {
      stable: ['한번 맡은 일은 끝까지 해내는 꾸준함', '익숙한 방식만 고집하다 좋은 기회를 놓칠 수 있어요'],
      research: ['남들이 생각 못 한 걸 떠올리는 상상력', '생각이 앞서서 시작이 늦어질 수 있어요'],
      emotional: ['상대 마음을 먼저 알아채는 공감력', '남의 기분을 내 탓으로 가져와 지칠 수 있어요'],
      observant: ['한발 물러서 핵심을 짚어 내는 눈', '말을 아끼다 오해가 쌓일 수 있어요'],
      relational: ['처음 만난 사람과도 금방 가까워지는 친화력', '거절을 못 해서 일정이 꽉 차기 쉬워요'],
      practical: ['말보다 실행으로 답을 찾는 해결력', '결과를 서두르다 상대 마음을 놓칠 수 있어요'],
      passionate: ['꽂히면 끝까지 밀어붙이는 추진력', '감정이 올라오면 말이 먼저 나갈 수 있어요']
    },
    child: {
      stable: ['한번 정한 건 끝까지 해내는 성실함', '갑자기 바뀌는 일정에 당황할 수 있어요'],
      research: ['질문이 끝없는 호기심과 상상력', '관심 없는 일엔 집중이 금방 흐려질 수 있어요'],
      emotional: ['친구 마음을 잘 알아주는 따뜻함', '꾸중을 들으면 마음에 오래 남을 수 있어요'],
      observant: ['먼저 보고 생각한 뒤 움직이는 신중함', '새로운 곳에선 적응할 시간이 필요해요'],
      relational: ['누구와도 잘 어울리는 친화력', '친구 관계에 마음이 크게 흔들릴 수 있어요'],
      practical: ['해야 할 일을 똑 부러지게 해내는 실행력', '결과가 나쁘면 크게 실망할 수 있어요'],
      passionate: ['좋아하는 것에 푹 빠지는 몰입력', '흥미 없는 일은 시작하기 힘들어할 수 있어요']
    }
  };
})();

/* 알고리즘 버전: 점수표·가중치·문구 규칙을 하나라도 바꾸면 반드시 올리세요. 같은 버전 안에서는 같은 입력 → 항상 같은 결과. */
(function () { const C = window.FIL_CONFIG; if (C) C.algoVersion = 'FIL-2026.12.28-v11'; })();

/* v12.15: 사주 엔진 — 여덟 글자·오행 분석. 문구는 회사 검수용 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.saju) return;
  const F = C.saju.flow || {};
  // 올해 키워드: '내 일간 오행'과 '그해 천간 오행'의 관계로 정한다 → 연도를 바꾸면 자동으로 다시 계산된다.
  // (2027 정미년 기준으로 쓰여 있던 오행별 문구를 관계별로 옮긴 것: 목→드러냄, 화→같은 기운, 토→도움, 금→압박, 수→재물)
  C.saju.flowByRel = { express: F.wood, peer: F.fire, support: F.earth, pressure: F.metal, money: F.water };
  C.saju.timeFix = { minutes: -30, note: '한국 표준시(동경 135도)에서 30분을 빼 서울 기준으로 맞춰요' };
  C.ohaeng = {
    wood: { name: '목(木)', kw: '시작 · 성장 · 계획', many: '새로운 걸 시작하고 키우는 힘이 커요. 대신 벌여 놓은 일이 많아질 수 있어요.', few: '시작이 조심스러운 편이에요. 큰 계획보다 작은 첫걸음이 잘 맞아요.', fill: '아침 산책, 화분 키우기, 새 계획을 종이에 적어 보기' },
    fire: { name: '화(火)', kw: '표현 · 열정 · 드러냄', many: '마음과 생각을 드러내는 힘이 커요. 대신 감정이 앞설 때가 있어요.', few: '속마음을 잘 드러내지 않는 편이에요. 표현할수록 기회가 와요.', fill: '햇볕 쬐기, 좋아하는 걸 사람들 앞에서 말해 보기, 밝은 색 옷' },
    earth: { name: '토(土)', kw: '안정 · 중심 · 믿음', many: '중심을 잡고 버티는 힘이 커요. 대신 변화에 느릴 수 있어요.', few: '이리저리 흔들리기 쉬운 편이에요. 나만의 루틴이 중심을 잡아 줘요.', fill: '정해진 시간에 먹고 자기, 집 정리, 오래 만난 사람 챙기기' },
    metal: { name: '금(金)', kw: '결단 · 원칙 · 정리', many: '맺고 끊는 힘이 커요. 대신 말이 날카롭게 들릴 수 있어요.', few: '결정을 미루는 편이에요. 기준을 미리 정해 두면 편해져요.', fill: '안 쓰는 물건 버리기, 할 일 목록 지우기, 하루 하나 결정하기' },
    water: { name: '수(水)', kw: '지혜 · 유연 · 흐름', many: '흐름을 읽고 맞추는 힘이 커요. 대신 생각이 많아질 수 있어요.', few: '한 가지에 몰두하는 편이에요. 쉬어 가는 시간이 생각을 넓혀 줘요.', fill: '물 자주 마시기, 혼자 생각 정리하는 시간, 책·음악' }
  };
})();

/* v12.16: 생일 숫자 — 지문 결과에 곁들이는 한 줄(무료). '점'이 아니라 지문을 거드는 보조 정보로만 쓴다. 회사 검수용 초안. */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  /* 생일 숫자: 지문(오른손 엄지 = 타고난 나)을 거드는 두 번째 렌즈. 끄려면 false */
  C.showBirthNum = true;
  /* '지문 × 생일 숫자' 한 줄 = 지문 유형 문구(타고난 나) + 숫자 이름 (7 × 9 = 63가지). 별명과 단어가 겹치지 않게 숫자 쪽 이름을 씀 */
  C.birthNumMix = {
    type: { stable: '한결같이 곁을 지키는', research: '끝까지 파고드는', emotional: '마음을 먼저 읽는', observant: '조용히 살피는', relational: '사람을 이어 주는', practical: '행동으로 보여 주는', passionate: '뜨겁게 밀어붙이는' },
    num: { 1: '개척자', 2: '조율자', 3: '이야기꾼', 4: '설계자', 5: '모험가', 6: '보호자', 7: '탐구자', 8: '성취가', 9: '포용가' }
  };
  C.birthNum = {
    1: { name: '시작하는 사람', kw: '시작·주도' }, 2: { name: '맞춰 주는 사람', kw: '조화·배려' }, 3: { name: '분위기를 띄우는 사람', kw: '표현·재치' },
    4: { name: '기반을 다지는 사람', kw: '꾸준함·책임' }, 5: { name: '변화를 즐기는 사람', kw: '도전·자유' }, 6: { name: '챙겨 주는 사람', kw: '돌봄·책임감' },
    7: { name: '깊이 파고드는 사람', kw: '분석·통찰' }, 8: { name: '결과를 만드는 사람', kw: '목표·성과' }, 9: { name: '넓게 품는 사람', kw: '이해·포용' }
  };
  C.yearNum = {
    1: '새로 시작하기 좋은 해', 2: '관계를 다지는 해', 3: '나를 드러내는 해', 4: '기반을 쌓는 해', 5: '변화가 들어오는 해',
    6: '가까운 사람을 챙기는 해', 7: '돌아보고 배우는 해', 8: '성과를 거두는 해', 9: '하나를 마무리하는 해'
  };
})();

/* v12.18: 생일 숫자 계산 방식 설정 + 아이용 문구 + 세 가지 역할 안내. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  /* 계산 방식. 'digitSum' = 양력 생년월일 숫자를 모두 더해 한 자리가 될 때까지 반복(11·22 같은 겹수도 한 자리로 줄임).
     다른 방식으로 바꾸려면 app.js의 BIRTH_CALC에 같은 이름으로 함수를 추가하고 method만 바꾸면 된다. */
  C.birthNumCalc = { method: 'digitSum', calendar: 'solar', label: '양력 생년월일 숫자를 모두 더해 한 자리로' };
  /* 아이용: 지문 유형 문구 + 숫자 이름 + 부모 팁 */
  C.birthNumMixChild = {
    type: { stable: '차분히 곁을 지키는', research: '궁금한 건 끝까지 묻는', emotional: '마음을 먼저 느끼는', observant: '조용히 살펴보는', relational: '친구를 이어 주는', practical: '몸으로 먼저 해 보는', passionate: '하고 싶은 게 많은' },
    num: { 1: '꼬마 대장', 2: '다정한 짝꿍', 3: '이야기꾼', 4: '꼼꼼이', 5: '모험가', 6: '보살핌이', 7: '탐구왕', 8: '도전왕', 9: '마음 넓은 아이' },
    tip: {
      1: '스스로 정할 기회를 주면 더 신나게 움직여요',
      2: '혼자보다 함께하는 활동에서 편안해해요',
      3: '말로 표현한 것을 먼저 들어 주면 더 열려요',
      4: '순서와 규칙을 미리 알려 주면 안정감을 느껴요',
      5: '새로운 경험을 조금씩 열어 주면 집중이 살아나요',
      6: '"고마워"라는 말을 자주 들으면 크게 힘을 얻어요',
      7: '질문에 바로 답보다 "넌 어떻게 생각해?"를 먼저 물어 주세요',
      8: '작은 목표를 이뤘을 때 바로 알아봐 주세요',
      9: '다른 사람을 챙긴 순간을 칭찬해 주면 자신감이 커져요'
    }
  };
  /* 세 가지가 같은 말을 반복하지 않도록 역할을 나눈다 */
  C.lensRoles = { adult: '지문은 타고난 성향 · 사주는 2027년 흐름 · 생일 숫자는 나를 한 줄로', child: '지문은 타고난 기질 · 생일 숫자는 아이를 한 줄로' };
})();

/* v12.19: 생일 숫자 카드 — 소개 + 특징 3가지 + 지문과 만나는 한 줄 + 잠긴 1줄. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.birthNumIntro = {
    q: '너는 몇 번 사람이야?',
    qChild: '우리 아이는 몇 번일까?',
    body: '생년월일 숫자를 모두 더하면 1~9 중 하나가 나와요. 대만·홍콩에서는 \'생명영수\'라고 부르며 MBTI처럼 서로 묻곤 해요.',
    line: '지문이 손끝에 새겨진 나라면, 생일 숫자는 태어난 날에 새겨진 나예요.',
    lineChild: '지문이 손끝에 새겨진 기질이라면, 생일 숫자는 태어난 날에 새겨진 아이의 모습이에요.',
    more: '생일 숫자는 서양의 수비학(Numerology)에서 시작해 대만·홍콩에서 \'생명영수\'로 널리 알려진 방법이에요. 숫자마다 붙은 상징으로 성향을 가볍게 읽어 봐요. 핑거인사이트랩에서는 지문으로 본 타고난 성향에 곁들이는 참고로만 써요.'
  };
  C.birthNumCard = {
    adult: {
      1: { t: ['단체 메뉴 고를 때 결국 내가 정함', '남이 정한 방식보다 내 방식이 편함', '시작은 제일 빠른데 마무리는 남한테 넘길 때가 있음'], loss: '혼자 다 하려다 지쳐도 도와 달라는 말을 못 할 때', half: '결국 앞장서는' },
      2: { t: ['단톡방 분위기 싸해지면 제일 먼저 수습함', '"아무거나 괜찮아"가 입버릇', '서운해도 티 안 내다가 한 번에 터짐'], loss: '내 의견을 삼키고 남 의견에 맞출 때', half: '남의 마음까지 맞춰 주는' },
      3: { t: ['같은 얘기도 내가 하면 더 웃김', '기분이 얼굴에 바로 드러남', '하고 싶은 게 많아서 벌려 놓은 게 많음'], loss: '기분대로 말했다가 뒤에서 오해가 쌓일 때', half: '말 한마디로 분위기를 바꾸는' },
      4: { t: ['여행 가면 일정표부터 만듦', '갑자기 약속 바뀌면 하루 종일 신경 쓰임', '한번 맡은 일은 끝까지 책임짐'], loss: '완벽하게 준비하느라 기회를 놓칠 때', half: '계획이 서야 마음이 놓이는' },
      5: { t: ['같은 루틴 사흘이면 질림', '즉흥 여행 제안에 제일 먼저 손 듦', '관심사가 자주 바뀌어서 "또?" 소리 들음'], loss: '지루함을 못 참고 다 된 일을 내려놓을 때', half: '같은 일이 반복되면 금방 지루해지는' },
      6: { t: ['내 생일보다 친구 생일을 더 잘 기억함', '부탁 거절하고 나면 밤에 혼자 곱씹음', '누가 아프다고 하면 약부터 챙김'], loss: '남 챙기느라 내 몫을 뒤로 미룰 때', half: '마음은 오래 쓰는' },
      7: { t: ['혼자만의 시간이 없으면 방전됨', '궁금한 건 검색으로 끝까지 파고듦', '친해지기 전엔 차가워 보인다는 말 들음'], loss: '혼자 생각만 하다 말할 타이밍을 놓칠 때', half: '혼자 생각할 시간이 꼭 필요한' },
      8: { t: ['목표가 생기면 눈빛이 달라짐', '돈 얘기, 성과 얘기가 은근 재밌음', '지는 건 못 참아서 게임도 진심'], loss: '결과만 보다 곁의 사람을 놓칠 때', half: '결과로 인정받고 싶은' },
      9: { t: ['고민 상담이 이상하게 나한테 몰림', '남 탓보다 "그럴 수도 있지"가 먼저 나옴', '끝난 인연도 마음에 오래 품고 있음'], loss: '다 이해해 주다 정작 내 마음은 못 챙길 때', half: '결국 다 이해해 주고 마는' }
    },
    child: {
      1: { t: ['놀이 규칙을 자기가 정하고 싶어 해요', '"내가 할래!"가 자주 나와요', '시킨 것보다 스스로 고른 걸 더 오래 해요'], loss: '"엄마가 해 줄게" 하고 대신해 버릴 때', half: '스스로 정하고 싶어 하는' },
      2: { t: ['친구가 울면 같이 시무룩해져요', '혼자보다 같이 하는 놀이를 좋아해요', '싫어도 "괜찮아" 하고 참을 때가 있어요'], loss: '혼자 해 보라고 떼어 놓을 때', half: '함께할 때 더 빛나는' },
      3: { t: ['하루 있었던 일을 신나게 이야기해요', '표정만 봐도 기분을 알 수 있어요', '노래, 그림, 흉내 내기를 좋아해요'], loss: '이야기를 끝까지 들어 주지 않을 때', half: '말로 표현하며 크는' },
      4: { t: ['늘 하던 순서가 바뀌면 불안해해요', '자기만의 정리 방식이 있어요', '약속한 건 꼭 지키려고 해요'], loss: '예고 없이 계획이 바뀔 때', half: '순서를 알면 마음이 놓이는' },
      5: { t: ['새로운 곳에 가면 제일 신나 해요', '같은 놀이는 금방 질려 해요', '궁금하면 먼저 만져 보고 물어봐요'], loss: '"가만히 있어"만 계속 들을 때', half: '새로운 걸 보면 눈이 반짝이는' },
      6: { t: ['동생이나 친구를 잘 챙겨요', '칭찬보다 "고마워"에 더 기뻐해요', '엄마 아빠 기분을 금방 알아채요'], loss: '챙겨 준 걸 아무도 몰라줄 때', half: '고맙다는 말에 힘이 나는' },
      7: { t: ['혼자 블록이나 책에 오래 몰두해요', '"왜?"라는 질문이 끝이 없어요', '처음 보는 사람 앞에서는 조용해져요'], loss: '생각할 틈 없이 대답을 재촉할 때', half: '혼자 궁리하는 시간이 필요한' },
      8: { t: ['이기는 게임을 좋아해요', '스스로 목표를 세우고 해내려 해요', '졌을 때 속상함이 오래가요'], loss: '열심히 했는데 결과만 볼 때', half: '해냈다는 느낌에 크는' },
      9: { t: ['친구 편을 잘 들어 줘요', '양보를 잘해서 손해 볼 때가 있어요', '다른 사람 이야기를 잘 들어 줘요'], loss: '양보한 걸 당연하게 여길 때', half: '다른 사람을 잘 챙기는' }
    },
    /* 지문(타고난 나) 쪽 앞부분 — '그래서 [지문], [숫자] 사람' */
    fpHalf: {
      adult: { stable: '한번 정하면 꾸준히 가고', research: '궁금한 건 끝까지 파고들고', emotional: '분위기를 누구보다 빨리 읽고', observant: '말하기 전에 먼저 살피고', relational: '사람 사이를 부드럽게 잇고', practical: '일은 누구보다 빨리 끝내고', passionate: '하고 싶은 건 바로 시작하고' },
      child: { stable: '익숙한 곳에서 편안하고', research: '"왜?"를 끝까지 묻고', emotional: '친구 마음을 먼저 느끼고', observant: '처음엔 조용히 지켜보고', relational: '친구들 사이를 잘 잇고', practical: '말보다 몸으로 먼저 해 보고', passionate: '하고 싶은 게 생기면 바로 뛰어들고' }
    }
  };
})();

/* v12.22: 고객 리뷰 반영 — 신뢰 안내, 점수 설명, 카톡 안내, 친구와 숫자 비교. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.trustNote = {
    adult: '이 결과는 성격이나 능력을 판정하는 진단이 아니라, 나를 이해하는 데 참고하는 자기 이해 콘텐츠예요.',
    child: '이 결과는 아이의 성격이나 미래를 정하는 진단이 아니라, 부모가 아이를 이해하는 데 참고하는 콘텐츠예요.'
  };
  C.scoreHow = '왼손·오른손 엄지에서 고른 지문 모양을 핑거인사이트랩 유형 기준표에 따라 점수로 바꾼 값이에요. 같은 모양을 고르면 언제나 같은 점수가 나와요. 높고 낮음은 좋고 나쁨이 아니라 타고난 쪽이 어디인지를 보여 줘요.';
  C.kakaoInfo = {
    get: ['나머지 지수 점수 전부', '평생 사용설명서 (숨은 나 미리 보기)', '매달 1일, 이번 달 흐름 메시지'],
    keep: ['별명 · 겉과 속 · 생일 숫자', '친구·연인 궁합 초대', '결제하고 전체 풀이 보기'],
    ad: '채널 메시지에는 광고성 정보가 포함될 수 있어요. 카카오톡에서 언제든 채널을 차단하면 더 이상 받지 않아요.'
  };
  /* 친구와 생일 숫자 비교: 두 숫자를 더해 한 자리로 줄인 '우리 숫자' (점수에는 반영 안 함) */
  C.pairNum = {
    same: '같은 번호! 말 안 해도 통하는 사이',
    1: '함께 새로운 걸 시작하기 좋은 사이', 2: '서로 맞춰 주며 오래 가는 사이', 3: '같이 있으면 웃음이 많은 사이',
    4: '차근차근 함께 쌓아 가는 사이', 5: '같이 있으면 일이 자꾸 생기는 사이', 6: '서로를 먼저 챙기는 사이',
    7: '깊은 얘기가 잘 통하는 사이', 8: '함께 목표를 이루기 좋은 사이', 9: '서로의 다름까지 품어 주는 사이'
  };
})();

/* v12.23: 구성(九星) — 1단계: 본명성 + 월명성 + 오행 + 기본 성향. 회사 검수용 초안.
 * 계산은 js/kyusei.js (화면과 분리된 엔진). 여기는 해석 문구만 둔다.
 * 사주와의 연동(2단계)은 아직 없음: 오행 이름이 같아도 두 체계의 의미를 같게 보지 않는다. */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.numberSystem = 'kyusei';   // 'kyusei' = 구성, 'lifepath' = 생일 숫자(꺼 둠)
  C.showBirthNum = false;
  C.kyusei = {
    intro: {
      q: '나는 무슨 별일까?', qChild: '우리 아이는 무슨 별일까?',
      tease: '그런데 태어난 해와 달에도<br>별이 하나씩 숨어 있대요',
      why: '중국 낙서(洛書)의 아홉 숫자에서 이어진 \'구성(九星)\'으로 보는 나의 별이에요.',
      q2: '지문의 겉과 속, 별도 같은 말을 할까요?',
      body: '구성(九星)은 중국 낙서(洛書)의 아홉 숫자에 오행을 붙인 아홉 개의 별이에요. 태어난 해의 별(본명성)은 타고난 속마음을, 태어난 달의 별(월명성)은 겉으로 드러나는 모습을 보여 준다고 봐요. 해는 입춘, 달은 절기가 바뀌는 시각을 기준으로 계산해요.',
      more: '오늘날 널리 쓰이는 구성기학은 중국 전통의 낙서·구궁 방식을 바탕으로 20세기 초 일본에서 정리된 체계예요. 사주와 같은 오행 이름을 쓰지만 계산 방법이 다른 별개의 체계라, 핑거인사이트랩에서는 지문으로 본 타고난 성향에 곁들이는 참고로만 써요.'
    },
    /* 본명성(속)·월명성(겉) 각각의 문구 */
    star: {
      1: { kw: '지혜 · 유연함 · 인내', inner: '물처럼 상황에 맞춰 흐르는 깊은 속마음', outer: '조용하고 생각이 깊어 보이는 사람',
        adult: { core: '겉으론 부드럽지만 속으로는 오래 생각하고 끝까지 버티는 힘이 있어요.', people: '처음엔 거리를 두지만, 한번 마음을 열면 깊고 오래가는 관계를 만들어요.', work: '혼자 정리하고 깊이 파고드는 일에서 실력이 잘 나와요.', strong: '어떤 상황에도 맞춰 가는 적응력', care: '속마음을 너무 늦게 꺼내서 오해가 쌓일 수 있어요.', stress: '지치면 연락을 줄이고 혼자 동굴로 들어가요.' },
        child: { core: '조용히 지켜보다가 자기 속도로 다가가는 아이예요.', play: '혼자 몰두하는 놀이에서 집중력이 좋아요.', talk: '"어떻게 생각해?" 하고 기다려 주면 속마음을 꺼내요.', signal: '속상하면 말수가 확 줄어요. 조용할 때 먼저 다가가 주세요.' } },
      2: { kw: '성실 · 돌봄 · 안정', inner: '묵묵히 곁을 지키는 흙 같은 속마음', outer: '차분하고 믿음직해 보이는 사람',
        adult: { core: '앞에 나서기보다 뒤에서 꾸준히 받쳐 주는 힘이 있어요.', people: '사람을 잘 챙기고, 한번 맺은 인연을 오래 지켜요.', work: '꾸준히 쌓아 가는 일, 사람을 돕는 일에서 신뢰를 얻어요.', strong: '한결같은 성실함', care: '남을 챙기느라 내 몫을 뒤로 미루기 쉬워요.', stress: '지치면 혼자 다 떠안고 말없이 버텨요.' },
        child: { core: '친구와 동생을 잘 챙기는 다정한 아이예요.', play: '같이 만들고 키우는 놀이를 좋아해요.', talk: '"도와줘서 고마워"라는 말에 크게 힘을 얻어요.', signal: '서운해도 참다가 갑자기 울음이 터질 수 있어요.' } },
      3: { kw: '행동력 · 발전 · 적극성', inner: '새싹처럼 바로 뻗어 나가는 속마음', outer: '밝고 에너지가 넘쳐 보이는 사람',
        adult: { core: '생각보다 몸이 먼저 움직이고, 새로운 걸 시작하는 힘이 커요.', people: '분위기를 띄우고 사람들 사이에 활기를 불어넣어요.', work: '빠르게 시작하고 밀고 나가는 일에서 빛나요.', strong: '망설이지 않는 추진력', care: '시작은 빠른데 마무리가 흐려질 때가 있어요.', stress: '지치면 말이 날카로워지고 급해져요.' },
        child: { core: '궁금하면 먼저 해 보는 활발한 아이예요.', play: '몸을 쓰고 소리 내는 놀이에서 신나 해요.', talk: '긴 설명보다 짧고 분명하게 말해 주면 잘 들어요.', signal: '답답하면 소리가 커지고 몸으로 표현해요.' } },
      4: { kw: '신뢰 · 조화 · 인맥', inner: '바람처럼 두루 어울리고 싶은 속마음', outer: '부드럽고 친절해 보이는 사람',
        adult: { core: '사람 사이를 부드럽게 잇고, 믿음을 주는 힘이 있어요.', people: '누구와도 잘 어울리고 소개와 연결을 잘해요.', work: '사람을 만나고 조율하는 일에서 강점이 나와요.', strong: '사람을 편하게 해 주는 조화력', care: '거절을 못 해서 일정과 마음이 꽉 차기 쉬워요.', stress: '지치면 결정을 미루고 우유부단해져요.' },
        child: { core: '친구들과 두루 잘 지내는 부드러운 아이예요.', play: '여럿이 함께하는 놀이를 좋아해요.', talk: '여러 선택지를 주고 고르게 하면 편안해해요.', signal: '갈등이 생기면 자기 마음을 숨기고 맞춰 줘요.' } },
      5: { kw: '중심 · 리더십 · 강한 의지', inner: '한가운데서 모든 걸 품는 흙 같은 속마음', outer: '존재감이 크고 듬직해 보이는 사람',
        adult: { core: '어디서든 중심이 되고, 한번 정하면 끝까지 밀고 가는 의지가 있어요.', people: '사람들이 자연스럽게 기대는 든든한 사람이에요.', work: '책임지고 이끄는 자리에서 힘이 커져요.', strong: '흔들리지 않는 중심', care: '내 방식이 강해서 고집으로 보일 수 있어요.', stress: '지치면 모든 걸 혼자 통제하려고 해요.' },
        child: { core: '자기 생각이 분명하고 존재감이 큰 아이예요.', play: '규칙을 정하고 이끄는 놀이를 좋아해요.', talk: '지시보다 "네가 정해 볼래?" 하고 맡겨 주세요.', signal: '자기 뜻대로 안 되면 고집이 세져요.' } },
      6: { kw: '책임 · 성취 · 품격', inner: '하늘처럼 높은 기준을 품은 속마음', outer: '단정하고 믿음직해 보이는 사람',
        adult: { core: '스스로 기준이 높고, 맡은 일은 책임지고 해내요.', people: '정의감이 있어 믿고 따르는 사람이 생겨요.', work: '목표가 분명한 일, 이끄는 일에서 성과를 내요.', strong: '끝까지 책임지는 힘', care: '완벽하려다 남에게도 엄격해질 수 있어요.', stress: '지치면 혼자 짊어지고 약한 모습을 숨겨요.' },
        child: { core: '스스로 잘하고 싶은 마음이 큰 아이예요.', play: '목표가 있는 놀이, 완성하는 놀이를 좋아해요.', talk: '결과보다 애쓴 과정을 먼저 알아봐 주세요.', signal: '실수하면 크게 속상해하고 스스로를 탓해요.' } },
      7: { kw: '사교성 · 즐거움 · 감각', inner: '즐거움을 나누고 싶은 반짝이는 속마음', outer: '말 잘하고 분위기를 즐겁게 하는 사람',
        adult: { core: '사람과 즐거움을 나누는 걸 좋아하고, 말로 마음을 잘 움직여요.', people: '모임의 분위기를 살리고 사람을 편하게 해요.', work: '말하고 설득하는 일, 사람을 즐겁게 하는 일에서 빛나요.', strong: '사람을 끌어당기는 말솜씨', care: '즐거운 쪽을 따라가다 끈기가 부족해 보일 수 있어요.', stress: '지치면 기분 전환에 돈과 시간을 쓰기 쉬워요.' },
        child: { core: '말하기 좋아하고 웃음이 많은 아이예요.', play: '노래, 역할 놀이, 이야기 놀이를 좋아해요.', talk: '이야기를 끝까지 들어 주면 더 신나서 말해요.', signal: '심심하고 외로우면 떼가 늘어요.' } },
      8: { kw: '변화 · 축적 · 끈기', inner: '산처럼 묵묵히 쌓아 가는 속마음', outer: '듬직하고 쉽게 흔들리지 않는 사람',
        adult: { core: '천천히 쌓아 가다가 필요한 때 크게 방향을 바꾸는 힘이 있어요.', people: '말수는 적어도 한번 믿으면 오래 가는 관계를 만들어요.', work: '시간을 들여 모으고 키우는 일에서 결과를 내요.', strong: '꾸준히 쌓는 끈기', care: '한번 정한 걸 바꾸기까지 시간이 오래 걸려요.', stress: '지치면 고집스럽게 입을 닫아요.' },
        child: { core: '자기만의 속도로 차곡차곡 해내는 아이예요.', play: '모으고 쌓고 정리하는 놀이를 좋아해요.', talk: '바뀌는 일은 미리 알려 주면 잘 따라와요.', signal: '갑자기 바뀌면 크게 당황해요.' } },
      9: { kw: '열정 · 지혜 · 아름다움', inner: '불꽃처럼 밝게 드러나고 싶은 속마음', outer: '눈에 띄고 감각이 좋아 보이는 사람',
        adult: { core: '보는 눈이 빠르고, 좋아하는 일에 뜨겁게 몰입해요.', people: '첫인상이 강하고, 사람들에게 영감을 줘요.', work: '감각과 아이디어가 필요한 일에서 돋보여요.', strong: '빠른 판단과 감각', care: '감정이 빨리 달아오르고 빨리 식을 수 있어요.', stress: '지치면 말이 세지고 감정이 겉으로 드러나요.' },
        child: { core: '감각이 좋고 표현이 화려한 아이예요.', play: '그리기, 꾸미기, 보여 주는 놀이를 좋아해요.', talk: '잘한 점을 구체적으로 칭찬해 주면 더 빛나요.', signal: '인정받지 못하면 금방 시무룩해져요.' } }
    },
    /* 같은 구성 체계 안에서 본명성(속)·월명성(겉) 오행 관계 */
    pairInner: {
      same: '겉과 속이 같은 기운이라, 보이는 모습과 속마음이 한결같은 편이에요.',
      gen: '속마음이 겉모습을 살려 주는 흐름이라, 마음먹은 대로 행동이 잘 따라와요.',
      genBy: '겉모습이 속마음을 채워 주는 흐름이라, 움직이고 나면 마음이 더 단단해져요.',
      ctrl: '속마음이 겉모습을 누르는 흐름이라, 하고 싶은 말을 참을 때가 많아요.',
      ctrlBy: '겉모습이 속마음을 누르는 흐름이라, 보이는 모습과 속마음이 다르다는 말을 듣기 쉬워요.'
    },
    /* 친구와 비교: 두 사람 본명성 오행 관계 (점수에는 반영 안 함) */
    pairFriend: {
      same: '같은 기운이라 말 안 해도 통하는 사이',
      gen: '서로 기운을 북돋아 주는 사이', genBy: '서로 기운을 북돋아 주는 사이',
      ctrl: '서로 달라서 배울 게 많은 사이', ctrlBy: '서로 달라서 배울 게 많은 사이',
      sameStar: '같은 별! 생각하는 방식이 닮은 사이'
    },
    elColor: { wood: '#7bd88f', fire: '#ff8a7a', earth: '#e8c27a', metal: '#d9dde6', water: '#7fb4ff' }
  };
  C.lensRoles = { adult: '지문은 타고난 성향 · 사주는 2027년 흐름 · 나의 별(구성)은 겉과 속을 한 번 더', child: '지문은 타고난 기질 · 나의 별(구성)은 아이의 겉과 속을 한 번 더' };
  if (C.kakaoInfo) C.kakaoInfo.keep = ['별명 · 겉과 속 · 나의 별', '친구·연인 궁합 초대', '결제하고 전체 풀이 보기'];
})();

/* v12.24: 리뷰 반영 — 지문의 '겉·속'과 헷갈리지 않게 구성 쪽은 '본명성·월명성'으로만 부름, 역사 배경을 앞에 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.kyusei) return;
  const K = C.kyusei;
  K.intro.tease = '그런데 태어난 해와 달에도<br>별이 하나씩 있대요';
  K.intro.why = '중국의 낙서·구궁 사상을 바탕으로 일본에서 체계화된 구성기학으로 보는 나의 별이에요.';
  K.intro.q2 = '지문이 말하는 나와, 별이 말하는 나는 같을까요?';
  K.intro.body = '중국의 낙서·구궁 사상을 바탕으로 일본에서 체계화된 구성기학을 활용해, 태어난 해와 달에 해당하는 별을 살펴봐요. 한국 사주와는 별도의 전통 해석 체계예요. 해는 입춘, 달은 절기가 바뀌는 시각을 기준으로 계산해요.';
  K.intro.more = '구성기학에서는 태어난 해의 별(본명성)로 타고난 바탕을, 태어난 달의 별(월명성)로 행동과 사람을 대하는 모습을 봐요. 숫자와 오행을 잇는 생각은 하도·낙서에서 왔어요. 사주와 같은 오행 이름을 쓰지만 계산 방법이 다른 별개의 체계라, 같은 오행이어도 같은 뜻으로 읽지 않아요. 핑거인사이트랩에서는 지문으로 본 성향에 곁들이는 자기 이해 참고 콘텐츠로만 써요.';
  K.labels = { hon: '본명성 · 태어난 해의 별', get: '월명성 · 태어난 달의 별', honShort: '본명성', getShort: '월명성' };
  const inner = { 1: '물처럼 상황에 맞춰 흐르는 깊은 마음', 2: '묵묵히 곁을 지키는 흙 같은 마음', 3: '새싹처럼 바로 뻗어 나가는 마음', 4: '바람처럼 두루 어울리고 싶은 마음', 5: '한가운데서 모든 걸 품는 흙 같은 마음', 6: '하늘처럼 높은 기준을 품은 마음', 7: '즐거움을 나누고 싶은 반짝이는 마음', 8: '산처럼 묵묵히 쌓아 가는 마음', 9: '불꽃처럼 밝게 드러나고 싶은 마음' };
  Object.keys(inner).forEach(n => { if (K.star[n]) K.star[n].inner = inner[n]; });
  K.pairInner = {
    same: '두 별의 오행이 같아서, 바탕과 행동이 한결같은 인상을 줘요.',
    gen: '본명성이 월명성을 살려 주는 흐름이라, 마음먹은 대로 행동이 잘 따라와요.',
    genBy: '월명성이 본명성을 채워 주는 흐름이라, 움직이고 나면 마음이 더 단단해져요.',
    ctrl: '본명성이 월명성을 누르는 흐름이라, 하고 싶은 말을 참을 때가 많아요.',
    ctrlBy: '월명성이 본명성을 누르는 흐름이라, 보이는 모습과 바탕이 다르다는 말을 듣기 쉬워요.'
  };
  K.share = { q: '너는 무슨 별이야? 같이 비교해 보자!', foot: '전통 해석을 활용한 자기 이해 참고 콘텐츠' };
  C.lensRoles = { adult: '지문은 타고난 성향 · 사주는 2027년 흐름 · 나의 별은 태어난 해와 달로 한 번 더', child: '지문은 타고난 기질 · 나의 별은 태어난 해와 달로 한 번 더' };
})();

/* v12.25: 구성 내용 보강 + 매달 흐름 카톡 상품. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.kyusei) return;
  const K = C.kyusei;
  /* 월명성 관점(사람을 대하는 모습·행동), 의사결정, 가까운 관계, 아이: 새 환경·감정 표현 */
  const add = {
    1: { act: '처음엔 말수가 적고 상대를 먼저 살펴요. 친해지면 의외로 장난기가 있어요.', decide: '바로 정하지 않고, 충분히 생각한 뒤 조용히 결정해요.', love: '천천히 깊어지는 연애를 해요. 마음을 확인하는 데 시간이 걸려요.', newp: '새 환경에서는 한동안 지켜보다가 자기 속도로 적응해요.', feel: '감정을 바로 드러내기보다 속으로 오래 품어요.' },
    2: { act: '먼저 다가가 챙기고 도와주는 모습으로 보여요.', decide: '주변 사람과 상황을 두루 살피고 안전한 쪽을 골라요.', love: '상대를 살뜰히 챙기는 헌신형이에요. 고마움을 표현받을 때 힘이 나요.', newp: '익숙한 사람이 곁에 있으면 새 환경에도 금방 편안해져요.', feel: '서운함을 참았다가 한꺼번에 드러낼 때가 있어요.' },
    3: { act: '밝고 시원시원해서 첫인상이 활기차요. 말과 행동이 빨라요.', decide: '직감으로 빠르게 정하고, 움직이면서 고쳐 나가요.', love: '마음이 생기면 먼저 표현하는 직진형이에요.', newp: '새로운 곳에서 오히려 신이 나서 먼저 탐색해요.', feel: '기쁨도 속상함도 바로 얼굴과 목소리에 드러나요.' },
    4: { act: '부드럽고 친절해서 누구와도 금방 어울려요.', decide: '여러 사람의 의견을 듣고 모두가 괜찮은 쪽을 찾아요.', love: '대화가 잘 통하는 편안한 관계를 원해요. 다정한 말에 약해요.', newp: '분위기를 읽고 사람들 사이에 자연스럽게 섞여요.', feel: '갈등이 싫어서 속상해도 웃으며 넘길 때가 많아요.' },
    5: { act: '존재감이 커서 자연스럽게 중심에 서게 돼요.', decide: '한번 정하면 흔들리지 않고 끝까지 밀고 가요.', love: '깊고 진하게 사랑하는 편이에요. 내 사람은 끝까지 지켜요.', newp: '새 환경에서도 금방 자기 자리를 만들고 이끌려고 해요.', feel: '감정이 강하게 올라오지만, 약한 모습은 잘 안 보여요.' },
    6: { act: '단정하고 예의 바른 모습이라 믿음을 줘요.', decide: '원칙과 기준에 맞는지 따져 보고 책임질 수 있는 쪽을 골라요.', love: '책임감 있는 연애를 해요. 존중받는다고 느낄 때 마음을 열어요.', newp: '규칙과 역할을 알면 새 환경에서도 금방 제몫을 해요.', feel: '속상해도 의젓하게 참으려다 혼자 끙끙 앓을 수 있어요.' },
    7: { act: '말이 재밌고 표정이 밝아서 분위기를 즐겁게 만들어요.', decide: '기분과 즐거움을 중요하게 여기고, 사람들과 얘기하며 정해요.', love: '함께 웃고 즐길 수 있는 연애를 좋아해요. 표현이 풍부해요.', newp: '새 친구를 금방 사귀고 이야기로 마음을 열어요.', feel: '감정을 말로 풀어야 개운해져요.' },
    8: { act: '말수는 적지만 듬직하고 믿음직한 인상을 줘요.', decide: '천천히 따져 보다가, 정하면 크게 방향을 바꾸기도 해요.', love: '쉽게 시작하지 않지만, 한번 정하면 오래 가요.', newp: '낯선 곳에서는 조심스럽지만, 익숙해지면 누구보다 꾸준해요.', feel: '감정을 쌓아 두다가 어느 순간 크게 털어놓아요.' },
    9: { act: '세련되고 눈에 띄는 분위기가 있어요. 표현이 분명해요.', decide: '보는 눈이 빨라서 순간의 판단으로 결정하는 편이에요.', love: '설렘과 감동이 중요한 연애를 해요. 금방 뜨겁게 빠져들어요.', newp: '새 환경에서도 금방 눈에 띄고 주목받아요.', feel: '감정이 크고 빠르게 드러났다가 금방 가라앉아요.' }
  };
  Object.keys(add).forEach(n => { const S = K.star[n]; if (!S) return; S.act = add[n].act; S.adult.decide = add[n].decide; S.adult.love = add[n].love; S.child.newp = add[n].newp; S.child.feel = add[n].feel; });
  /* 구성기학 짧은 안내 (무료로 보이는 설명) */
  K.guide = [
    ['무엇인가요', '낙서(洛書)의 1~9 숫자판에 오행을 붙인 아홉 개의 별로 사람을 읽는 전통 해석 체계예요.'],
    ['어떻게 정하나요', '태어난 해(입춘 기준)로 본명성, 태어난 달(절기 기준)로 월명성이 정해져요.'],
    ['무엇을 보나요', '본명성은 타고난 바탕과 가치관, 월명성은 행동하는 방식과 사람을 대하는 모습을 봐요.']
  ];
  /* 매달 1일 흐름 카톡 — 결제한 사람에게 마지막에 권하는 상품 */
  C.products.monthly = { name: '매달 1일 이번 달 흐름 카톡', price: 1990, desc: '2027년 12개월 동안 매달 1일, 사주로 본 이번 달 흐름과 실천 팁 한 줄을 카톡 채널로 보내 드려요' };
  C.monthlyInfo = {
    title: '매달 1일, 이번 달 흐름을 카톡으로',
    rows: ['사주로 본 이번 달 키워드', '이번 달 돈·인연·조심할 일 한 줄씩', '이번 달 해 보면 좋은 일 한 가지'],
    sample: '예) 1월 · 새로 시작하기 좋은 달. 미뤄 둔 연락을 먼저 해 보세요.',
    need: '카톡 채널을 추가해야 받을 수 있어요. 보내는 시스템은 회사에서 연결한 뒤 시작돼요.'
  };
  /* 전부 다(3,900원)에 나의 별이 들어 있다는 걸 이름에서 보이게 */
  if (C.products.bundle) { C.products.bundle.name = '전부 다 (평생 지문 + 나의 별 + 사주 2027 + 궁합)'; C.products.bundle.desc = '지문 전체 풀이 · 나의 별(구성기학) 상세 · 사주 풀이 · 궁합 상세 전부 + 대면 지문검사 할인 쿠폰'; }
  if (C.products.report) C.products.report.desc = '검지까지 본 숨은 성향 · 맞는 일 TOP 3 · 연애 패턴 · 돈이 새는 구멍 · 나의 별(구성기학) 상세 (평생 안 바뀌어요)';
  /* 카톡 채널 무료 혜택에서 '매달 흐름'은 뺌 (유료 상품으로) */
  if (C.kakaoInfo) C.kakaoInfo.get = ['나머지 지수 점수 전부', '평생 사용설명서 미리 보기'];
})();

/* v12.26: 3단계 통합 해석 — 공통 성향 단어장 + 단어 붙이는 표. 회사 검수용 초안
 * 지문·사주·구성기학의 계산은 섞지 않는다. 각 결과에 아래 단어를 붙이고, 겹치는 단어로 이야기를 잇는다(js/integrate.js). */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.integrate = {
    /* 순서 = 같은 조건일 때 먼저 보여 줄 순서 */
    vocab: {
      act:     { label: '실행력',    phrase: '생각보다 먼저 움직이는 실행력', tip: '고민이 길어질 땐 "일단 10분만 해 보기"로 시작하세요.', care: '속도가 빨라 주변이 따라오지 못할 때가 있어요.', childTip: '해 보고 싶어 할 때 바로 해 볼 기회를 주세요.' },
      result:  { label: '결과 중시',  phrase: '결과로 보여 주려는 마음', tip: '목표를 숫자로 적어 두면 힘이 붙어요.', care: '결과만 보다 과정의 사람을 놓칠 수 있어요.', childTip: '결과보다 애쓴 과정을 먼저 알아봐 주세요.' },
      empathy: { label: '공감',      phrase: '상대 마음을 먼저 읽는 공감력', tip: '중요한 결정은 하루 미루고, 내 마음도 같이 물어보세요.', care: '남의 기분에 맞추다 내 마음을 미룰 수 있어요.', childTip: '"속상했구나" 하고 마음을 먼저 알아봐 주세요.' },
      careful: { label: '신중함',    phrase: '한 번 더 살피는 신중함', tip: '결정 기한을 정해 두면 생각이 길어지지 않아요.', care: '너무 오래 살피다 기회를 놓칠 수 있어요.', childTip: '생각할 시간을 넉넉히 주고 재촉하지 마세요.' },
      connect: { label: '사람 연결',  phrase: '사람 사이를 잇는 힘', tip: '소개와 연결이 필요한 자리에서 먼저 나서 보세요.', care: '거절을 못 해서 일정이 꽉 차기 쉬워요.', childTip: '친구와 함께하는 활동에서 더 크게 자라요.' },
      steady:  { label: '꾸준함',    phrase: '흔들리지 않고 꾸준한 힘', tip: '매일 같은 시간에 하는 작은 루틴이 큰 차이를 만들어요.', care: '익숙한 것만 고집하다 변화를 놓칠 수 있어요.', childTip: '하루 순서를 정해 주면 안정감 있게 해내요.' },
      express: { label: '표현',      phrase: '생각과 감정을 드러내는 표현력', tip: '말로 설득해야 하는 자리에서 강점이 살아나요.', care: '기분이 말에 바로 실려 오해가 생길 수 있어요.', childTip: '이야기를 끝까지 들어 주면 더 신나게 표현해요.' },
      explore: { label: '탐구',      phrase: '궁금한 건 끝까지 파는 탐구심', tip: '배운 걸 한 줄로 정리해 두면 실력으로 쌓여요.', care: '생각이 깊어지다 실행이 늦어질 수 있어요.', childTip: '"왜?"라는 질문에 같이 찾아보자고 해 주세요.' },
      center:  { label: '뚝심',      phrase: '한번 정하면 밀고 가는 뚝심', tip: '맡아서 이끄는 자리에서 힘이 커져요.', care: '내 방식이 강해 고집으로 보일 수 있어요.', childTip: '작은 일부터 스스로 정하게 맡겨 주세요.' },
      passion: { label: '열정',      phrase: '좋아하는 일에 뜨겁게 몰입하는 열정', tip: '좋아하는 일을 일과 연결하면 오래 가요.', care: '빨리 달아오른 만큼 빨리 식을 수 있어요.', childTip: '좋아하는 걸 깊게 해 볼 시간을 지켜 주세요.' },
      flex:    { label: '유연함',    phrase: '상황에 맞춰 바꾸는 유연함', tip: '변화가 많은 환경에서 오히려 실력이 나와요.', care: '맞추다 보면 내 기준이 흐려질 수 있어요.', childTip: '새로운 환경도 차근차근 소개해 주면 잘 적응해요.' }
    },
    map: {
      /* 지문: 오른손 엄지(타고난 나) 유형 */
      fp: { stable: ['steady', 'careful', 'empathy'], research: ['explore', 'careful', 'center'], emotional: ['empathy', 'express', 'passion'], observant: ['careful', 'empathy', 'explore'], relational: ['connect', 'empathy', 'express'], practical: ['act', 'result', 'center'], passionate: ['passion', 'act', 'express'] },
      /* 사주: 일간 0~9 = 甲乙丙丁戊己庚辛壬癸 */
      stem: { 0: ['act', 'center', 'result'], 1: ['flex', 'connect', 'empathy'], 2: ['express', 'passion', 'act'], 3: ['empathy', 'careful', 'passion'], 4: ['center', 'steady', 'careful'], 5: ['steady', 'result', 'empathy'], 6: ['act', 'result', 'center'], 7: ['careful', 'explore', 'express'], 8: ['explore', 'flex', 'connect'], 9: ['empathy', 'flex', 'careful'] },
      /* 구성기학: 본명성·월명성 1~9 (두 별의 단어를 합쳐 '구성기학' 하나로 센다) */
      star: { 1: ['flex', 'careful'], 2: ['steady', 'empathy'], 3: ['act', 'express'], 4: ['connect', 'flex'], 5: ['center', 'steady'], 6: ['result', 'center'], 7: ['express', 'connect'], 8: ['steady', 'careful'], 9: ['passion', 'express'] }
    },
    stemName: ['갑목(甲木)', '을목(乙木)', '병화(丙火)', '정화(丁火)', '무토(戊土)', '기토(己土)', '경금(庚金)', '신금(辛金)', '임수(壬水)', '계수(癸水)'],
    sysName: { fp: '지문', saju: '사주', kyusei: '구성기학' },
    note: '세 체계의 계산은 섞지 않았어요. 각 결과에 붙은 성향 단어가 겹치는 곳을 이어서 읽은 거예요. 자기 이해를 돕는 참고 콘텐츠예요.'
  };
})();

/* v12.27: 통합 해석 — 결제 후 '이렇게 나타나요' 문장 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.integrate) return;
  const deep = {
    act: '일에서는 회의보다 실행에서 빛나고, 관계에서는 말보다 행동으로 마음을 보여 줘요. 막힌 일을 먼저 풀어내는 사람이라는 말을 자주 들어요.',
    result: '일에서는 목표가 분명할수록 힘이 붙고, 관계에서도 "그래서 어떻게 할까"를 먼저 생각해요. 눈에 보이는 성과가 있을 때 가장 뿌듯해해요.',
    empathy: '일에서는 사람의 마음을 읽어야 하는 자리에서 강하고, 관계에서는 상대가 말하기 전에 먼저 알아채요. 그래서 주변에서 고민 상담이 몰리기 쉬워요.',
    careful: '일에서는 실수를 미리 막는 사람이고, 관계에서는 쉽게 약속하지 않는 대신 한번 한 약속은 지켜요. 큰 결정일수록 더 천천히 확인해요.',
    connect: '일에서는 사람과 사람을 이어 주는 역할을 자연스럽게 맡고, 관계에서는 모임의 분위기를 부드럽게 만들어요. 소개와 연결로 기회가 오는 편이에요.',
    steady: '일에서는 오래 맡길수록 믿음이 쌓이는 사람이고, 관계에서는 한결같은 모습으로 신뢰를 얻어요. 큰 변화보다 꾸준한 쌓임에서 결과가 나와요.',
    express: '일에서는 설명하고 설득하는 자리에서 강점이 살아나고, 관계에서는 감정과 생각을 솔직하게 나눠요. 말 한마디로 분위기를 바꾸는 힘이 있어요.',
    explore: '일에서는 깊이 파고들어 원리를 찾아내고, 관계에서는 대화가 깊어질수록 마음을 열어요. 궁금한 게 생기면 끝까지 알아봐야 직성이 풀려요.',
    center: '일에서는 맡아서 이끄는 자리에서 힘이 커지고, 관계에서는 기대고 싶은 든든한 사람이 돼요. 한번 정한 방향은 쉽게 바꾸지 않아요.',
    passion: '일에서는 좋아하는 일일 때 누구보다 몰입하고, 관계에서도 마음이 가면 뜨겁게 다가가요. 설렘이 있을 때 가장 큰 힘이 나와요.',
    flex: '일에서는 변화가 많은 상황에서도 길을 찾아내고, 관계에서는 상대에 맞춰 편하게 어울려요. 낯선 환경에도 비교적 빨리 적응해요.'
  };
  Object.keys(deep).forEach(k => { if (C.integrate.vocab[k]) C.integrate.vocab[k].deep = deep[k]; });
  C.integrate.subAdult = '손끝의 지문, 태어난 날의 사주, 태어난 해와 달의 별이 공통으로 가리키는 {name}이에요.';
  C.integrate.subChild = '손끝의 지문과 태어난 해·달의 별이 공통으로 가리키는 {name}예요.';
  C.integrate.note = '각 결과를 따로 본 뒤, 같은 방향을 가리키는 성향을 모아 읽었어요. 자기 이해를 돕는 참고 콘텐츠예요.';
  if (C.products.bundle) { C.products.bundle.name = '전부 다 (평생 지문 + 나의 별 + 사주 2027 + 궁합 + 통합 해석)'; C.products.bundle.desc = '지문 전체 풀이 · 나의 별 상세 · 사주 풀이 · 궁합 상세 · 지문·사주·나의 별 통합 해석 + 대면 지문검사 할인 쿠폰'; }
})();

/* v12.28: 사용자 관점 개선 — 잠긴 결과 '찔리는 반쪽' 문장, 점수 기준 띠. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.scoreBand = { hi: '높은 편', mid: '보통', lo: '낮은 편' };
  C.together = {
    h3: '지문 · 사주 · 별, 세 군데서 똑같이 나왔어요',
    h2: '두 가지 결과가 똑같이 말했어요',
    h2child: '지문과 별이 똑같이 말했어요',
    none: '세 결과가 서로 다른 면을 보여 줘서, 오히려 입체적인 타입이에요',
    q: '너는 세 군데서 뭐가 똑같이 나왔어?'
  };
})();

/* v12.30: 운세 2단계 — 사주 십성·세운·월운·대운 + 구성기학 연운·월운 + 두 체계 비교. 회사 검수용 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.saju = C.saju || {};
  C.saju.tenGod = {
    비견: '나와 같은 기운 · 내 편, 자립, 경쟁', 겁재: '나와 닮았지만 다른 기운 · 승부욕, 동료, 지출',
    식신: '내가 만들어 내는 기운 · 재능, 여유, 꾸준한 결과물', 상관: '내가 드러내는 기운 · 표현, 변화, 틀을 깨는 힘',
    편재: '내가 다루는 큰 돈 · 기회, 사업 감각, 활동 범위', 정재: '내가 지키는 돈 · 성실한 수입, 관리, 안정',
    편관: '나를 단련하는 기운 · 압박, 도전, 책임', 정관: '나를 바로 세우는 기운 · 규칙, 명예, 신뢰',
    편인: '나를 돕는 독특한 기운 · 직관, 연구, 혼자만의 시간', 정인: '나를 키워 주는 기운 · 배움, 도움, 문서'
  };
  C.saju.monthLine = {
    peer: '사람과 함께 움직이는 달 · 협업은 좋고, 돈 거래는 한 번 더 확인',
    express: '나를 드러내기 좋은 달 · 아이디어·표현·새 시도',
    money: '돈과 기회가 움직이는 달 · 계약·수입 점검, 큰 지출은 비교 후',
    pressure: '책임이 커지는 달 · 일정 관리와 컨디션 조절이 먼저',
    support: '배우고 정리하기 좋은 달 · 공부·문서·도움 요청'
  };
  C.saju.daeunLine = {
    peer: '사람과 경쟁 속에서 나를 세우는 10년', express: '재능과 표현으로 길을 넓히는 10년',
    money: '돈과 활동 범위가 커지는 10년', pressure: '책임과 역할이 무거워지며 단단해지는 10년', support: '배움과 도움으로 기반을 다지는 10년'
  };
  C.saju.genderAsk = '대운(10년 흐름)은 성별에 따라 순서가 달라져서, 성별을 선택하면 볼 수 있어요.';

  /* 구성기학 연운·월운: 내 본명성이 그해·그달 판에서 놓인 자리 */
  C.kyusei.palace = {
    center: { name: '가운데', theme: '정리 · 내실', year: '모든 기운이 모이는 자리예요. 크게 벌이기보다 지금 가진 것을 정리하고 내실을 다지기 좋은 해예요.', month: '새 일보다 정리와 점검이 잘 맞는 달' },
    nw: { name: '서북', theme: '책임 · 성과', year: '맡는 일이 커지고 윗사람과의 관계가 중요해지는 자리예요. 책임을 지면 인정이 따라와요.', month: '맡은 일에서 성과를 보여 주기 좋은 달' },
    w: { name: '서', theme: '즐거움 · 돈', year: '즐거움과 돈이 함께 움직이는 자리예요. 모임과 수입이 늘지만 씀씀이도 커지기 쉬워요.', month: '사람 만나고 즐기기 좋은 달, 지출은 체크' },
    ne: { name: '동북', theme: '변화 · 전환', year: '방향이 바뀌는 자리예요. 이사·이직·관계 정리 같은 전환을 차분히 준비하기 좋아요.', month: '바꾸고 싶은 걸 하나 정리해 보는 달' },
    s: { name: '남', theme: '드러남 · 인정', year: '가장 밝게 드러나는 자리예요. 실력이 보이고 인정받기 쉽지만, 숨기던 것도 드러나요.', month: '나를 알리고 발표하기 좋은 달' },
    n: { name: '북', theme: '쉼 · 준비', year: '기운이 안으로 모이는 자리예요. 겉으로 움직이기보다 쉬고 배우며 다음을 준비하는 해예요.', month: '무리하지 말고 충전하는 달' },
    sw: { name: '서남', theme: '기초 · 노력', year: '땅을 고르는 자리예요. 눈에 띄는 결과보다 꾸준한 노력이 쌓이는 해예요.', month: '기본기와 루틴을 다지는 달' },
    e: { name: '동', theme: '시작 · 발전', year: '새싹이 올라오는 자리예요. 새로운 시작과 도전에 힘이 붙는 해예요.', month: '미뤄 둔 일을 시작하기 좋은 달' },
    se: { name: '동남', theme: '인연 · 신용', year: '바람처럼 인연이 넓어지는 자리예요. 소개와 연결로 좋은 일이 들어오는 해예요.', month: '연락과 소개가 잘 풀리는 달' }
  };

  /* 두 체계 운세 비교: 같은 방향을 가리키는 '운세 주제' (오행·점수 합산 없음) */
  C.fortuneMix = {
    vocab: {
      start: { label: '시작', phrase: '새로 시작하는 힘이 붙어요', tip: '미뤄 둔 계획 하나를 상반기에 시작해 보세요.' },
      shine: { label: '드러남', phrase: '나를 보여 줄 기회가 와요', tip: '발표·포트폴리오·SNS처럼 나를 알리는 일에 시간을 쓰세요.' },
      money: { label: '돈', phrase: '돈과 기회가 움직여요', tip: '수입 구조를 점검하고, 큰 지출은 한 번 더 비교하세요.' },
      duty: { label: '책임', phrase: '맡는 일과 책임이 커져요', tip: '할 일을 줄이고 꼭 해낼 것 세 가지만 정하세요.' },
      people: { label: '인연', phrase: '사람과 인연이 넓어져요', tip: '소개받은 자리는 한 번씩 나가 보세요.' },
      learn: { label: '배움', phrase: '배우고 채우기 좋아요', tip: '자격증·공부·책 한 권처럼 남는 배움을 하나 정하세요.' },
      rest: { label: '쉼', phrase: '속도를 늦추고 충전할 때예요', tip: '일정에 쉬는 날을 먼저 적어 두세요.' },
      tidy: { label: '정리', phrase: '정리하고 내실을 다질 때예요', tip: '안 쓰는 것·안 맞는 관계를 하나씩 정리하세요.' },
      change: { label: '변화', phrase: '방향이 바뀌는 흐름이에요', tip: '바꾸고 싶은 것 하나를 정해 차근차근 준비하세요.' }
    },
    saju: { peer: ['people', 'start'], express: ['shine', 'start'], money: ['money', 'people'], pressure: ['duty', 'change'], support: ['learn', 'rest'] },
    palace: { center: ['tidy', 'rest'], nw: ['duty', 'shine'], w: ['money', 'people'], ne: ['change', 'tidy'], s: ['shine', 'change'], n: ['rest', 'learn'], sw: ['duty', 'learn'], e: ['start', 'shine'], se: ['people', 'start'] },
    note: '사주(세운)와 구성기학(연운)을 각각 계산한 뒤, 같은 방향을 가리키는 주제만 모았어요. 두 체계를 더하거나 섞지 않았어요.'
  };
})();

/* v12.32: 카톡 채널을 결제 앞 관문으로 두지 않고, 마지막 한 화면에서 '무료로 더 보기(카톡)'와 결제를 함께 고르게 함. 예전 방식은 true */
(function () { const C = window.FIL_CONFIG; if (C) C.kakaoFirst = false; })();

/* v12.33: 네 손가락 조합 규칙 (js/finger-rules.js가 읽어요)
 * 엄지 2개 + 검지 2개 = 7 × 7 × 7 × 7 = 2,401가지(v12.48 완벽형 추가 후 8⁴ = 4,096가지). 조합마다 문장을 쓰지 않고 아래 규칙을 조립해요.
 * 손가락별 역할·문구는 전부 회사 검수 전 초안이에요. 대표님 기준이 정해지면 여기 문구만 바꾸면 돼요. */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.fingerRules = {
    roles: {
      L1: { finger: '왼손 엄지', role: '보여지는 나' },
      R1: { finger: '오른손 엄지', role: '타고난 나' },
      L2: { finger: '왼손 검지', role: '사람들 앞에서 생각을 꺼내는 방식', chip: '말할 때', short: '왼손 검지 · 말할 때' },
      R2: { finger: '오른손 검지', role: '혼자 결정하는 방식', chip: '정할 때', short: '오른손 검지 · 정할 때' }
    },
    index: {
      L2: {
        prefix: { adult: '사람들 앞에서는', child: '친구들 앞에서는' },
        text: {
          stable: '말을 아끼고, 확실한 것만 꺼내요.',
          research: '떠오른 생각을 넓게 펼쳐 보여요.',
          emotional: '분위기를 먼저 살피고 말을 골라요.',
          observant: '한발 물러서 지켜보다가 핵심만 짚어요.',
          relational: '여러 의견을 이어 붙여 정리해요.',
          practical: '돌려 말하지 않고 결론부터 말해요.',
          passionate: '느낀 걸 생생하게 표현해요.'
        }
      },
      R2: {
        prefix: { adult: '혼자 정할 때는', child: '혼자 고를 때는' },
        text: {
          stable: '익숙하고 믿을 수 있는 쪽을 골라요.',
          research: '마음이 끌리는지가 먼저예요.',
          emotional: '주변 사람 마음까지 함께 따져요.',
          observant: '직접 보고 확인한 것을 믿어요.',
          relational: '모두에게 무리가 없는 쪽을 찾아요.',
          practical: '바로 써먹을 수 있는지를 봐요.',
          passionate: '꽂히면 고민보다 먼저 움직여요.'
        }
      }
    },
    linkLabel: { left: '왼손 · 겉모습과 말', right: '오른손 · 타고난 성향과 결정' },
    link: {
      left: {
        same: { adult: '보이는 모습과 꺼내는 말이 같은 결이라, 말과 행동이 한결같아 보여요.', child: '보이는 모습과 말이 같아서, 친구들이 마음을 쉽게 알아봐요.' },
        kin: { adult: '겉모습과 말하는 방식이 비슷한 계열이라, 첫인상이 자연스럽게 이어져요.', child: '겉모습과 말하는 방식이 비슷해서, 처음 만난 친구와도 금방 편해져요.' },
        diff: { adult: '보이는 모습과 막상 꺼내는 말이 달라서, "의외네" 소리를 들을 때가 있어요.', child: '보이는 모습과 말이 달라서, 어른들이 "의외네" 할 때가 있어요.' }
      },
      right: {
        same: { adult: '타고난 성향 그대로 결정해요. 한번 정하면 고민이 길지 않은 편이에요.', child: '타고난 성향 그대로 골라요. 마음이 정해지면 망설임이 적어요.' },
        kin: { adult: '타고난 성향과 결정 방식이 같은 계열이라, 큰 결정에서도 크게 흔들리지 않아요.', child: '타고난 성향과 고르는 방식이 비슷해서, 스스로 정한 걸 잘 지켜요.' },
        diff: { adult: '마음 가는 쪽과 실제로 고르는 쪽이 달라서, 결정 앞에서 고민이 길어질 수 있어요.', child: '하고 싶은 것과 실제로 고르는 것이 달라서, 고를 때 시간이 걸릴 수 있어요. 기다려 주세요.' }
      }
    },
    pattern: {
      '4': { adult: '네 손가락이 모두 {main}이에요. 겉과 속, 말과 결정이 한 방향이라 어디서든 같은 모습이에요.', child: '네 손가락이 모두 {main}이에요. 집에서도 밖에서도 같은 모습을 보이는 아이예요.' },
      '3-1': { adult: '네 손가락 중 세 개가 {main}이라 중심이 뚜렷해요. {odd}의 {subI} 숨은 무기예요.', child: '네 손가락 중 세 개가 {main}이라 성향이 뚜렷해요. {odd}의 {subI} 숨은 힘이에요.' },
      '2-2': { adult: '{mainGwa} {subI} 두 개씩 반반이에요. 상황에 따라 두 모습을 자연스럽게 오가요.', child: '{mainGwa} {subI} 두 개씩 반반이에요. 상황에 따라 두 모습을 오가는 아이예요.' },
      '2-1-1': { adult: '{mainI} 두 개로 중심을 잡고, {sub}·{thirdI} 상황마다 다른 색을 더해요.', child: '{mainI} 두 개로 중심을 잡고, {sub}·{thirdI} 상황마다 다른 색을 더해요.' },
      '1-1-1-1': { adult: '네 손가락이 모두 달라요. 한 가지로 정의되지 않고, 상황마다 다른 강점을 꺼내 쓰는 사람이에요.', child: '네 손가락이 모두 달라요. 한 가지로 정의되지 않고, 상황마다 다른 모습을 보이는 아이예요.' }
    },
    /* 주 유형(가장 많이 나온 유형, 같으면 오른손 엄지 우선)별 한 줄 팁 */
    tip: {
      adult: {
        stable: '중요한 일은 미리 계획을 세워 두면 실력이 가장 잘 나와요.',
        research: '떠오른 생각은 바로 적어 두세요. 나중에 큰 무기가 돼요.',
        emotional: '부탁을 거절하는 한 문장을 미리 정해 두면 덜 지쳐요.',
        observant: '알아챈 것을 한 번은 먼저 말해 보세요. 그 한마디가 신뢰가 돼요.',
        relational: '모두를 맞추기 전에 내 기준 하나를 먼저 정해 두세요.',
        practical: '결과만큼 과정도 한 번씩 돌아보면 실수가 줄어요.',
        passionate: '꽂힌 일은 끝나는 날짜를 정해 두면 끝까지 가요.'
      },
      child: {
        stable: '새로운 일은 미리 알려 주고 시간을 주세요.',
        research: '엉뚱한 생각도 끝까지 들어 주세요. 거기서 재능이 자라요.',
        emotional: '기분을 먼저 물어봐 주면 마음을 잘 열어요.',
        observant: '보고 알아챈 것을 말하면 크게 칭찬해 주세요.',
        relational: '친구 사이에서 지쳐 있지 않은지 가끔 물어봐 주세요.',
        practical: '해낸 결과를 눈에 보이게 칭찬해 주세요.',
        passionate: '좋아하는 것에 빠질 시간을 따로 만들어 주세요.'
      }
    },
    note: '손가락마다 맡은 역할로 읽은 참고용 해석이에요.'
  };
  C.algoVersion = 'FIL-2026.12.28-v12';
})();

/* v12.34: 같은 손 엄지 + 검지 짝 문장 (손마다 7 × 7 = 49가지 → v12.48부터 8 × 8 = 64가지, 성인·아이 따로)
 * 왼손 = 보여지는 나(엄지) × 사람들 앞에서 말할 때(검지), 오른손 = 타고난 나(엄지) × 혼자 정할 때(검지)
 * pair.손.대상.엄지유형.검지유형. 전부 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.fingerRules) return;
  C.fingerRules.pair = {
 "left": {
  "adult": {
   "stable": {
    "stable": "겉으로도 말로도 무덤덤해요. 꼭 필요한 말만, 확실할 때 꺼내요.",
    "research": "무덤덤해 보이는데 입을 열면 생각이 넓어서, \"이런 면이 있었어?\" 소리를 들어요.",
    "emotional": "평소엔 말을 아끼다가, 편해지면 상대 기분을 살피며 속마음을 꺼내요.",
    "observant": "조용히 있다가 꼭 필요한 순간에 핵심 한마디를 던져요.",
    "relational": "무뚝뚝해 보여도, 말할 땐 모두의 의견을 차분히 정리해 줘요.",
    "practical": "말수는 적어도, 한번 말하면 돌려 말하지 않고 결론부터 말해요.",
    "passionate": "무덤덤해 보이다가 좋아하는 얘기만 나오면 목소리가 달라져요."
   },
   "research": {
    "stable": "여유로워 보이지만, 말할 땐 확실한 것만 골라 조심스럽게 꺼내요.",
    "research": "겉도 말도 여유롭고 생각이 넓어요. 떠오른 아이디어를 편하게 펼쳐 보여요.",
    "emotional": "부드러운 인상 그대로, 분위기를 살피며 따뜻하게 말을 골라요.",
    "observant": "여유로워 보이지만, 말할 땐 남들이 놓친 부분을 콕 짚어요.",
    "relational": "편안한 분위기로 사람들 의견을 자연스럽게 이어 줘요.",
    "practical": "느긋해 보이는데 말은 의외로 똑 부러지게 결론부터 해요.",
    "passionate": "부드럽게 시작했다가 꽂힌 얘기엔 생생하게 열을 올려요."
   },
   "emotional": {
    "stable": "잘 맞춰 주는 편이지만, 말할 땐 확실하지 않으면 아껴 둬요.",
    "research": "상대에게 맞춰 주다가도, 내 생각을 말할 땐 꿈과 아이디어가 넓게 펼쳐져요.",
    "emotional": "겉도 말도 다정해요. 상대 기분을 먼저 살피고 상처 안 되는 말을 골라요.",
    "observant": "다정하게 맞춰 주면서도, 상대가 놓친 걸 조심스럽게 알려 줘요.",
    "relational": "누구와도 잘 맞추고, 말할 땐 모두가 편한 쪽으로 이야기를 정리해요.",
    "practical": "맞춰 주는 듯하다가도, 필요한 말은 분명하게 결론부터 해요.",
    "passionate": "다정한 인상에 말할 땐 감정을 담아 생생하게 표현해요."
   },
   "observant": {
    "stable": "조용히 지켜보다가도, 말은 확실해진 것만 꺼내요.",
    "research": "조용해 보이지만, 말을 시작하면 남다른 관점이 줄줄 나와요.",
    "emotional": "조용히 보다가, 분위기에 맞는 말을 골라 꺼내요.",
    "observant": "겉도 말도 신중한 관찰자예요. 한발 물러서 보다가 핵심만 짚어요.",
    "relational": "지켜보며 흐름을 읽고, 말할 땐 엇갈린 의견을 이어 줘요.",
    "practical": "조용히 듣다가, 결론이 보이면 바로 짧게 말해요.",
    "passionate": "조용하다가 관심 있는 얘기엔 누구보다 생생하게 말해요."
   },
   "relational": {
    "stable": "두루 잘 지내지만, 말은 신중하게 아껴서 해요.",
    "research": "사람들과 어울리며 새로운 아이디어를 넓게 꺼내 놓아요.",
    "emotional": "누구와도 잘 지내고, 말할 땐 상대 기분을 먼저 챙겨요.",
    "observant": "두루 어울리면서도, 말할 땐 남들이 못 본 부분을 짚어 줘요.",
    "relational": "겉도 말도 연결고리예요. 여러 의견을 이어 붙여 모두가 받아들일 수 있게 정리해요.",
    "practical": "두루 잘 지내면서도, 정리할 땐 결론부터 분명하게 말해요.",
    "passionate": "어울리는 자리에서 분위기를 띄우며 생생하게 이야기해요."
   },
   "practical": {
    "stable": "쿨해 보이고, 말도 확실한 것만 짧게 해요.",
    "research": "현실적으로 보이는데, 말을 하다 보면 의외로 큰 그림을 그려요.",
    "emotional": "쿨해 보여도, 말할 땐 상대 기분을 꽤 신경 써요.",
    "observant": "현실적인 인상 그대로, 말할 땐 핵심과 근거를 짚어요.",
    "relational": "쿨해 보이지만, 말할 땐 서로 다른 의견을 잘 이어 붙여요.",
    "practical": "겉도 말도 시원시원해요. 돌려 말하지 않고 결론부터 말해요.",
    "passionate": "쿨해 보이다가 꽂힌 일엔 감정을 실어 강하게 말해요."
   },
   "passionate": {
    "stable": "에너지 넘쳐 보여도, 중요한 말은 확실해진 뒤에 꺼내요.",
    "research": "반짝이는 인상 그대로, 떠오른 아이디어를 거침없이 펼쳐요.",
    "emotional": "에너지 넘쳐 보여도, 말할 땐 상대 기분부터 살펴요.",
    "observant": "활발해 보이지만, 말할 땐 남들이 못 본 걸 짚어 내요.",
    "relational": "분위기를 띄우면서, 사람들 이야기를 잘 이어 줘요.",
    "practical": "열정적인 인상에 말도 시원하게 결론부터 해요.",
    "passionate": "겉도 말도 뜨거워요. 느낀 걸 숨기지 않고 생생하게 표현해요."
   }
  },
  "child": {
   "stable": {
    "stable": "겉으로도 말로도 차분해요. 꼭 필요한 말만, 확실할 때 해요.",
    "research": "조용해 보이는데, 입을 열면 상상력이 넓어서 어른들이 놀라요.",
    "emotional": "처음엔 말이 적다가, 편해지면 친구 기분을 살피며 속마음을 말해요.",
    "observant": "조용히 있다가 꼭 필요한 순간에 핵심 한마디를 해요.",
    "relational": "무뚝뚝해 보여도, 친구들 사이에서 이야기를 차분히 정리해 줘요.",
    "practical": "말수는 적어도, 말할 땐 하고 싶은 걸 분명하게 말해요.",
    "passionate": "조용하다가 좋아하는 얘기만 나오면 눈이 반짝여요."
   },
   "research": {
    "stable": "느긋해 보이지만, 말할 땐 확실한 것만 조심스럽게 해요.",
    "research": "겉도 말도 여유롭고 상상력이 넓어요. 떠오른 생각을 편하게 펼쳐요.",
    "emotional": "부드러운 인상 그대로, 친구 기분을 살피며 다정하게 말해요.",
    "observant": "느긋해 보여도, 친구들이 놓친 부분을 콕 짚어요.",
    "relational": "편안한 분위기로 친구들 이야기를 자연스럽게 이어 줘요.",
    "practical": "느긋해 보이는데, 말은 의외로 똑 부러지게 해요.",
    "passionate": "부드럽게 시작했다가 좋아하는 얘기엔 신나게 말해요."
   },
   "emotional": {
    "stable": "친구에게 잘 맞춰 주지만, 확실하지 않은 말은 아껴 둬요.",
    "research": "친구에게 맞춰 주다가도, 자기 생각을 말할 땐 상상이 넓게 펼쳐져요.",
    "emotional": "겉도 말도 다정해요. 친구 기분을 먼저 살피고 상처 안 되는 말을 골라요.",
    "observant": "다정하게 맞춰 주면서도, 친구가 놓친 걸 조심스럽게 알려 줘요.",
    "relational": "누구와도 잘 어울리고, 친구들이 다 편한 쪽으로 이야기를 정리해요.",
    "practical": "맞춰 주는 듯하다가도, 필요한 말은 분명하게 해요.",
    "passionate": "다정한 인상에, 말할 땐 감정을 담아 생생하게 표현해요."
   },
   "observant": {
    "stable": "조용히 지켜보다가, 확실해진 것만 말해요.",
    "research": "조용해 보이지만, 말을 시작하면 남다른 생각이 줄줄 나와요.",
    "emotional": "조용히 보다가, 분위기에 맞는 말을 골라서 해요.",
    "observant": "겉도 말도 신중한 관찰자예요. 지켜보다가 핵심만 짚어요.",
    "relational": "지켜보며 흐름을 읽고, 친구들 사이 엇갈린 이야기를 이어 줘요.",
    "practical": "조용히 듣다가, 답이 보이면 바로 짧게 말해요.",
    "passionate": "조용하다가 관심 있는 얘기엔 누구보다 신나게 말해요."
   },
   "relational": {
    "stable": "친구들과 두루 잘 지내지만, 말은 신중하게 해요.",
    "research": "친구들과 어울리며 새로운 놀이 아이디어를 잘 꺼내요.",
    "emotional": "누구와도 잘 지내고, 말할 땐 친구 기분을 먼저 챙겨요.",
    "observant": "두루 어울리면서도, 친구들이 못 본 부분을 짚어 줘요.",
    "relational": "겉도 말도 연결고리예요. 친구들 이야기를 이어 붙여 다 같이 놀 수 있게 정리해요.",
    "practical": "두루 잘 지내면서도, 정할 땐 분명하게 말해요.",
    "passionate": "어울리는 자리에서 분위기를 띄우며 신나게 이야기해요."
   },
   "practical": {
    "stable": "똑 부러져 보이고, 말도 확실한 것만 짧게 해요.",
    "research": "야무져 보이는데, 말하다 보면 상상력이 커요.",
    "emotional": "야무져 보여도, 말할 땐 친구 기분을 꽤 신경 써요.",
    "observant": "야무진 인상 그대로, 말할 땐 이유를 짚어 설명해요.",
    "relational": "야무져 보이지만, 친구들 사이 다른 의견을 잘 이어 줘요.",
    "practical": "겉도 말도 시원시원해요. 하고 싶은 말을 바로 해요.",
    "passionate": "야무져 보이다가 좋아하는 일엔 감정을 실어 힘차게 말해요."
   },
   "passionate": {
    "stable": "활발해 보여도, 중요한 말은 확실해진 뒤에 해요.",
    "research": "반짝이는 인상 그대로, 떠오른 상상을 거침없이 말해요.",
    "emotional": "활발해 보여도, 말할 땐 친구 기분부터 살펴요.",
    "observant": "활발해 보이지만, 말할 땐 친구들이 못 본 걸 짚어 내요.",
    "relational": "분위기를 띄우면서 친구들 이야기를 잘 이어 줘요.",
    "practical": "활발한 인상에 말도 시원하게 해요.",
    "passionate": "겉도 말도 뜨거워요. 느낀 걸 숨기지 않고 생생하게 표현해요."
   }
  }
 },
 "right": {
  "adult": {
   "stable": {
    "stable": "타고난 성향도 결정 방식도 신중해요. 익숙하고 믿을 수 있는 쪽을 골라 끝까지 가요.",
    "research": "지키는 걸 중요하게 여기지만, 정할 땐 마음이 끌리는 쪽에 손이 가요.",
    "emotional": "한번 정하면 지키는 사람인데, 정하기 전엔 주변 사람 마음까지 오래 따져요.",
    "observant": "직접 보고 확인한 뒤에 정하고, 정한 건 끝까지 지켜요.",
    "relational": "모두에게 무리 없는 쪽을 골라서, 한번 정하면 흔들리지 않아요.",
    "practical": "쓸모 있는지 따져 보고 정한 뒤엔 꾸준히 밀고 나가요.",
    "passionate": "평소엔 신중한데, 꽂히는 게 생기면 바로 움직이고 오래 붙잡아요."
   },
   "research": {
    "stable": "큰 그림을 품고 있지만, 정할 땐 검증된 쪽을 골라 안전하게 가요.",
    "research": "타고난 몽상가예요. 마음이 끌리는지가 결정의 첫 기준이에요.",
    "emotional": "이상을 품고 있으면서도, 정할 땐 주변 사람 마음을 먼저 생각해요.",
    "observant": "큰 꿈을 꾸되, 정할 땐 직접 확인한 것만 믿어요.",
    "relational": "큰 그림을 그리면서도, 정할 땐 모두가 함께 갈 수 있는 쪽을 찾아요.",
    "practical": "꿈은 크게 꾸고, 정할 땐 당장 할 수 있는 것부터 골라요.",
    "passionate": "이상이 크고, 꽂히면 고민보다 먼저 움직여요."
   },
   "emotional": {
    "stable": "마음이 쉽게 흔들리는 대신, 정할 땐 익숙하고 안전한 쪽을 골라 마음을 지켜요.",
    "research": "감정이 풍부하고, 정할 때도 마음이 끌리는 쪽을 따라가요.",
    "emotional": "타고난 공감러예요. 정할 때 내 마음보다 주변 사람 마음을 먼저 따져요.",
    "observant": "마음은 쉽게 흔들려도, 정할 땐 직접 보고 확인한 걸 믿어요.",
    "relational": "사람 마음을 잘 느껴서, 모두가 서운하지 않은 쪽을 골라요.",
    "practical": "마음은 여려도, 정할 땐 현실적으로 쓸모 있는 쪽을 골라요.",
    "passionate": "감정이 움직이면 결정도 바로 움직여요."
   },
   "observant": {
    "stable": "남들보다 먼저 알아채지만, 정할 땐 익숙하고 검증된 쪽을 골라요.",
    "research": "눈썰미가 좋고, 정할 땐 마음이 끌리는 쪽을 믿어요.",
    "emotional": "먼저 알아채는 눈이 있어서, 정할 때 다른 사람 마음까지 읽고 정해요.",
    "observant": "타고난 관찰자예요. 직접 보고 확인하기 전엔 쉽게 정하지 않아요.",
    "relational": "상황을 먼저 읽고, 모두에게 무리 없는 쪽을 찾아 정해요.",
    "practical": "핵심을 먼저 알아채고, 바로 써먹을 수 있는 쪽을 골라요.",
    "passionate": "먼저 알아채고, 마음에 꽂히면 누구보다 빨리 움직여요."
   },
   "relational": {
    "stable": "모두의 균형을 생각하고, 정할 땐 익숙하고 안전한 쪽을 골라요.",
    "research": "균형을 챙기면서도, 정할 땐 마음이 끌리는 쪽에 무게를 둬요.",
    "emotional": "모두를 챙기느라 정할 때 주변 마음을 오래 따져요. 내 마음도 한 번 물어봐 주세요.",
    "observant": "균형을 중요하게 여겨서, 직접 확인하고 나서야 정해요.",
    "relational": "타고난 연결고리예요. 모두에게 무리 없는 쪽을 찾느라 결정이 신중해요.",
    "practical": "균형을 챙기면서도, 정할 땐 현실적인 답을 골라요.",
    "passionate": "평소엔 균형을 맞추다가, 꽂히는 게 생기면 과감하게 움직여요."
   },
   "practical": {
    "stable": "결과를 중요하게 여기고, 정할 땐 검증된 방법을 골라요.",
    "research": "결과를 보여 주고 싶으면서도, 정할 땐 마음이 끌리는 쪽을 따라가요.",
    "emotional": "결과로 보여 주고 싶지만, 정할 땐 주변 사람 마음을 신경 써요.",
    "observant": "결과가 중요해서, 직접 확인한 근거로 정해요.",
    "relational": "결과를 내되, 모두가 함께 갈 수 있는 방법을 골라요.",
    "practical": "타고난 해결사예요. 바로 써먹을 수 있는지가 결정의 기준이에요.",
    "passionate": "결과를 내고 싶은 마음에, 꽂히면 고민보다 먼저 실행해요."
   },
   "passionate": {
    "stable": "속은 뜨겁지만, 정할 땐 익숙하고 믿을 수 있는 쪽을 골라요.",
    "research": "열정이 많고, 정할 때도 마음이 끌리는지가 먼저예요.",
    "emotional": "속은 뜨거워도, 정할 땐 주변 사람 마음을 먼저 생각해요.",
    "observant": "열정은 넘쳐도, 정할 땐 직접 보고 확인한 뒤에 움직여요.",
    "relational": "열정이 많으면서도, 정할 땐 모두가 함께할 수 있는 쪽을 골라요.",
    "practical": "열정을 결과로 바꾸는 타입이에요. 정할 땐 바로 써먹을 수 있는지를 봐요.",
    "passionate": "타고난 불꽃이에요. 꽂히면 고민보다 먼저 움직여요."
   }
  },
  "child": {
   "stable": {
    "stable": "타고난 성향도 고르는 방식도 신중해요. 익숙한 걸 골라 꾸준히 해요.",
    "research": "지키는 걸 좋아하지만, 고를 땐 마음이 끌리는 쪽에 손이 가요.",
    "emotional": "한번 정하면 지키는 아이인데, 고르기 전엔 주변 사람 마음을 오래 생각해요.",
    "observant": "직접 보고 확인한 뒤에 고르고, 고른 건 끝까지 해요.",
    "relational": "다 같이 괜찮은 쪽을 골라서, 한번 정하면 흔들리지 않아요.",
    "practical": "쓸모 있는지 따져 보고 고른 뒤엔 꾸준히 해요.",
    "passionate": "평소엔 신중한데, 꽂히는 게 생기면 바로 시작하고 오래 붙잡아요."
   },
   "research": {
    "stable": "상상이 크지만, 고를 땐 익숙하고 안전한 쪽을 골라요.",
    "research": "타고난 몽상가예요. 마음이 끌리는지가 고르는 첫 기준이에요.",
    "emotional": "상상이 풍부하면서도, 고를 땐 주변 사람 마음을 먼저 생각해요.",
    "observant": "큰 꿈을 꾸되, 고를 땐 직접 확인한 것을 믿어요.",
    "relational": "상상이 크면서도, 고를 땐 친구들과 함께할 수 있는 쪽을 찾아요.",
    "practical": "꿈은 크게 꾸고, 고를 땐 지금 할 수 있는 것부터 골라요.",
    "passionate": "상상이 크고, 꽂히면 고민보다 먼저 시작해요."
   },
   "emotional": {
    "stable": "마음이 쉽게 흔들리는 대신, 고를 땐 익숙하고 안전한 쪽을 골라요.",
    "research": "감정이 풍부하고, 고를 때도 마음이 끌리는 쪽을 따라가요.",
    "emotional": "타고난 공감러예요. 고를 때 내 마음보다 다른 사람 마음을 먼저 생각해요.",
    "observant": "마음은 쉽게 흔들려도, 고를 땐 직접 보고 확인한 걸 믿어요.",
    "relational": "사람 마음을 잘 느껴서, 모두가 서운하지 않은 쪽을 골라요.",
    "practical": "마음은 여려도, 고를 땐 쓸모 있는 쪽을 골라요.",
    "passionate": "마음이 움직이면 고르는 것도 바로 움직여요."
   },
   "observant": {
    "stable": "먼저 알아채지만, 고를 땐 익숙한 쪽을 골라요.",
    "research": "눈썰미가 좋고, 고를 땐 마음이 끌리는 쪽을 믿어요.",
    "emotional": "먼저 알아채는 눈이 있어서, 고를 때 다른 사람 마음까지 읽어요.",
    "observant": "타고난 관찰자예요. 직접 보고 확인하기 전엔 쉽게 고르지 않아요.",
    "relational": "상황을 먼저 읽고, 다 같이 괜찮은 쪽을 찾아 골라요.",
    "practical": "핵심을 먼저 알아채고, 바로 쓸 수 있는 쪽을 골라요.",
    "passionate": "먼저 알아채고, 마음에 꽂히면 누구보다 빨리 시작해요."
   },
   "relational": {
    "stable": "친구들 사이 균형을 생각하고, 고를 땐 익숙한 쪽을 골라요.",
    "research": "균형을 챙기면서도, 고를 땐 마음이 끌리는 쪽에 무게를 둬요.",
    "emotional": "모두를 챙기느라 고를 때 오래 고민해요. \"너는 뭐가 좋아?\" 하고 물어봐 주세요.",
    "observant": "균형을 중요하게 여겨서, 직접 확인하고 나서야 골라요.",
    "relational": "타고난 연결고리예요. 다 같이 괜찮은 쪽을 찾느라 고르는 게 신중해요.",
    "practical": "균형을 챙기면서도, 고를 땐 현실적인 답을 골라요.",
    "passionate": "평소엔 맞춰 주다가, 꽂히는 게 생기면 과감하게 골라요."
   },
   "practical": {
    "stable": "해내는 걸 좋아하고, 고를 땐 해 본 방법을 골라요.",
    "research": "해내고 싶으면서도, 고를 땐 마음이 끌리는 쪽을 따라가요.",
    "emotional": "잘 해내고 싶지만, 고를 땐 주변 사람 마음을 신경 써요.",
    "observant": "해내는 게 중요해서, 직접 확인하고 골라요.",
    "relational": "해내되, 친구들과 같이 할 수 있는 방법을 골라요.",
    "practical": "타고난 해결사예요. 바로 쓸 수 있는지가 고르는 기준이에요.",
    "passionate": "해내고 싶은 마음에, 꽂히면 고민보다 먼저 시작해요."
   },
   "passionate": {
    "stable": "속은 뜨겁지만, 고를 땐 익숙하고 믿을 수 있는 쪽을 골라요.",
    "research": "열정이 많고, 고를 때도 마음이 끌리는지가 먼저예요.",
    "emotional": "속은 뜨거워도, 고를 땐 주변 사람 마음을 먼저 생각해요.",
    "observant": "열정은 넘쳐도, 고를 땐 직접 보고 확인한 뒤에 움직여요.",
    "relational": "열정이 많으면서도, 고를 땐 친구들과 함께할 수 있는 쪽을 골라요.",
    "practical": "열정을 결과로 바꾸는 아이예요. 고를 땐 바로 해 볼 수 있는지를 봐요.",
    "passionate": "타고난 불꽃이에요. 꽂히면 고민보다 먼저 시작해요."
   }
  }
 }
};
  C.fingerRules.pairLabel = { adult: { left: '왼손 · 겉모습과 말할 때', right: '오른손 · 타고난 성향과 정할 때' }, child: { left: '왼손 · 겉모습과 말할 때', right: '오른손 · 타고난 성향과 고를 때' } };
  C.fingerRules.linkTag = { same: '엄지·검지 같은 유형', kin: '엄지·검지 같은 계열', diff: '엄지·검지 다른 계열' };
  C.algoVersion = 'FIL-2026.12.28-v13';
})();

/* v12.35: 네 손가락을 한 사람의 이야기로 (FIL_FOUR가 읽어요)
 * 중심 성향 = 네 손가락 전부(주 유형 + 보조 유형) / 겉과 속 = 왼손 2개 짝 문장 + 오른손 2개 짝 문장 + 둘을 비교한 맺음말
 * 말과 결정 = 왼손 검지 × 오른손 검지 49가지(v12.48부터 64가지) (성인·아이 따로). 전부 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.fingerRules) return;
  C.fingerRules.story = {
 "talk": {
  "adult": {
   "stable": {
    "stable": "말도 결정도 신중해서, 한번 한 말과 정한 일은 끝까지 지키는 사람이에요.",
    "research": "말은 아끼지만 마음이 끌리면 조용히 정해서, 주변이 나중에 알고 놀랄 때가 있어요.",
    "emotional": "말을 아끼고 결정 전엔 주변 마음까지 따져서, 시간이 걸려도 그만큼 배려 깊은 결정을 해요.",
    "observant": "확인된 것만 말하고 확인된 것만 믿어서, 말에 무게가 실리는 사람이에요.",
    "relational": "조용히 듣다가 모두에게 무리 없는 답을 골라서, 갈등을 조용히 풀어 주는 사람이에요.",
    "practical": "말은 적지만 쓸모 있는 걸 정확히 골라서, 조용히 결과를 내는 실속파예요.",
    "passionate": "말은 아끼다가 꽂히면 바로 움직여서, 말보다 행동으로 먼저 보여 주는 사람이에요."
   },
   "research": {
    "stable": "생각은 넓게 펼치지만 결정은 검증된 쪽으로 해서, 아이디어와 안정감을 함께 갖췄어요.",
    "research": "말도 결정도 마음 가는 대로라, 새로운 걸 시작하는 데 강해요. 마무리는 계획을 세워 두면 좋아요.",
    "emotional": "아이디어를 펼치면서도 결정할 땐 사람을 먼저 생각해서, 모두가 좋아할 만한 그림을 그려요.",
    "observant": "생각은 넓게 펼치고 결정은 확인한 뒤에 해서, 꿈과 현실 사이 균형을 잘 잡아요.",
    "relational": "넓은 아이디어로 시작해 모두가 함께 갈 수 있는 쪽으로 모아 가는 사람이에요.",
    "practical": "아이디어는 크게, 결정은 실속 있게 해서 생각을 실제로 만들어 내는 사람이에요.",
    "passionate": "떠오르면 말하고 꽂히면 바로 움직여서, 시작하는 힘이 누구보다 강해요."
   },
   "emotional": {
    "stable": "분위기를 살피며 말하고 안전한 쪽으로 정해서, 주변을 편하게 해 주는 사람이에요.",
    "research": "분위기를 살피며 말하지만 결정은 마음 끌리는 쪽으로 해서, 겉으론 맞춰 줘도 속뜻은 분명해요.",
    "emotional": "말할 때도 정할 때도 사람이 먼저라, 주변은 편하지만 정작 내 마음은 뒤로 밀리기 쉬워요.",
    "observant": "분위기는 살피되 결정은 직접 확인하고 해서, 다정하지만 쉽게 휘둘리지 않아요.",
    "relational": "말도 결정도 모두를 챙기는 쪽이라, 어디서든 분위기를 맞추고 사이를 이어 주는 역할을 해요.",
    "practical": "말은 부드럽게 하고 결정은 현실적으로 해서, 사람도 일도 놓치지 않아요.",
    "passionate": "말은 신중하게 고르면서 결정은 바로 하는 타입이라, 말보다 행동으로 먼저 보여 줘요."
   },
   "observant": {
    "stable": "핵심만 말하고 검증된 쪽을 골라서, 실수가 적고 믿음직한 사람이에요.",
    "research": "핵심을 짚는 눈에 마음 끌리는 결정이 더해져서, 남다른 선택을 잘해요.",
    "emotional": "날카롭게 짚으면서도 결정할 땐 사람 마음을 챙겨서, 쓴소리도 따뜻하게 전해요.",
    "observant": "보고 확인한 것만 말하고 정해서, 분석과 판단이 가장 꼼꼼한 조합이에요.",
    "relational": "핵심을 짚고 모두가 받아들일 답을 찾아서, 회의에서 정리 역할을 맡기 좋아요.",
    "practical": "핵심을 짚고 바로 쓸 수 있는 답을 골라서, 문제 해결이 빠른 사람이에요.",
    "passionate": "지켜보다 핵심을 짚고, 확신이 서면 바로 움직이는 사람이에요."
   },
   "relational": {
    "stable": "의견을 모으고 안전한 쪽으로 정해서, 팀을 안정적으로 이끌어요.",
    "research": "의견을 모으되 결정은 내 마음이 끌리는 쪽으로 해서, 부드럽지만 자기 색이 있어요.",
    "emotional": "말도 결정도 사람 중심이라, 모두를 챙기다 혼자 지치지 않게 쉬는 시간이 꼭 필요해요.",
    "observant": "의견을 모은 뒤 직접 확인해서 정하니까, 신중하고 공정한 결정을 해요.",
    "relational": "말도 결정도 모두에게 무리 없는 쪽이라, 사람 사이를 잇는 힘이 가장 큰 조합이에요.",
    "practical": "의견을 모아 실속 있는 답으로 정리해서, 일이 되게 만드는 사람이에요.",
    "passionate": "사람들 이야기를 잇다가도 꽂히면 앞장서서, 분위기를 바꾸는 힘이 있어요."
   },
   "practical": {
    "stable": "결론부터 말하고 검증된 쪽을 골라서, 말과 결정 모두 군더더기가 없어요.",
    "research": "말은 똑 부러지게 하지만 결정은 마음 끌리는 쪽으로 해서, 의외로 감성적인 선택을 할 때가 있어요.",
    "emotional": "말은 시원시원하게 하지만 결정할 땐 사람 마음을 챙겨서, 겉보다 속이 따뜻해요.",
    "observant": "결론부터 말하고 확인한 근거로 정해서, 설득력이 강한 사람이에요.",
    "relational": "결론은 분명하게, 결정은 모두가 함께할 수 있게 해서 이끄는 역할이 잘 맞아요.",
    "practical": "말도 결정도 실속 있어서, 해야 할 일을 가장 빠르게 끝내는 조합이에요.",
    "passionate": "결론부터 말하고 꽂히면 바로 실행해서, 추진력이 누구보다 강해요."
   },
   "passionate": {
    "stable": "말은 생생하게 하지만 결정은 신중하게 해서, 열정과 안정감을 함께 가졌어요.",
    "research": "느낀 대로 말하고 끌리는 대로 정해서, 감성과 상상력이 가장 풍부한 조합이에요.",
    "emotional": "감정을 담아 말하고 사람을 생각해 정해서, 주변을 따뜻하게 물들여요.",
    "observant": "표현은 뜨겁지만 결정은 확인한 뒤에 해서, 열정이 헛돌지 않아요.",
    "relational": "생생하게 말하며 사람들을 끌어들이고, 함께 갈 수 있는 쪽으로 정해요.",
    "practical": "열정적으로 말하고 실속 있게 정해서, 열정을 결과로 바꾸는 사람이에요.",
    "passionate": "말도 결정도 뜨거워서, 한번 꽂히면 누구도 못 말리는 몰입력을 보여요."
   }
  },
  "child": {
   "stable": {
    "stable": "말도 고르는 것도 신중해서, 한번 한 약속은 끝까지 지키는 아이예요.",
    "research": "말은 적지만 마음이 끌리면 조용히 골라서, 나중에 알고 놀랄 때가 있어요.",
    "emotional": "말을 아끼고 고르기 전엔 주변 마음까지 생각해서, 시간이 걸려도 배려 깊은 선택을 해요.",
    "observant": "확인한 것만 말하고 확인한 것만 믿어서, 말에 무게가 있는 아이예요.",
    "relational": "조용히 듣다가 다 같이 괜찮은 답을 골라서, 친구 사이 다툼을 조용히 풀어 줘요.",
    "practical": "말은 적지만 쓸모 있는 걸 정확히 골라서, 조용히 해내는 아이예요.",
    "passionate": "말은 아끼다가 꽂히면 바로 시작해서, 말보다 행동으로 먼저 보여 줘요."
   },
   "research": {
    "stable": "상상은 넓게 펼치지만 고를 땐 익숙한 쪽을 골라서, 상상력과 안정감을 함께 가졌어요.",
    "research": "말도 고르는 것도 마음 가는 대로라, 시작은 잘해요. 마무리는 옆에서 함께 챙겨 주세요.",
    "emotional": "상상을 펼치면서도 고를 땐 친구를 먼저 생각해서, 다 같이 즐거운 놀이를 잘 만들어요.",
    "observant": "상상은 넓게, 고르는 건 확인한 뒤에 해서 꿈과 현실의 균형을 잘 잡아요.",
    "relational": "넓은 상상으로 시작해 친구들과 함께할 수 있는 쪽으로 모아 가요.",
    "practical": "상상은 크게, 고르는 건 실속 있게 해서 생각을 직접 만들어 내는 아이예요.",
    "passionate": "떠오르면 말하고 꽂히면 바로 시작해서, 시작하는 힘이 누구보다 강해요."
   },
   "emotional": {
    "stable": "분위기를 살피며 말하고 안전한 쪽을 골라서, 주변을 편하게 해 주는 아이예요.",
    "research": "분위기를 살피며 말하지만 고를 땐 마음 끌리는 쪽을 골라서, 겉으론 맞춰 줘도 속뜻은 분명해요.",
    "emotional": "말할 때도 고를 때도 친구가 먼저라, 아이 마음이 뒤로 밀리지 않게 \"너는 어때?\"를 자주 물어봐 주세요.",
    "observant": "분위기는 살피되 고를 땐 직접 확인해서, 다정하지만 쉽게 휘둘리지 않아요.",
    "relational": "말도 고르는 것도 모두를 챙기는 쪽이라, 친구들 사이에서 분위기를 잘 맞춰요.",
    "practical": "말은 부드럽게, 고르는 건 현실적으로 해서 친구도 할 일도 잘 챙겨요.",
    "passionate": "말은 신중하게 고르면서 고르는 건 바로 해서, 말보다 행동으로 먼저 보여 줘요."
   },
   "observant": {
    "stable": "핵심만 말하고 익숙한 쪽을 골라서, 실수가 적고 믿음직한 아이예요.",
    "research": "핵심을 짚는 눈에 마음 끌리는 선택이 더해져서, 남다른 선택을 잘해요.",
    "emotional": "날카롭게 알아채면서도 고를 땐 친구 마음을 챙겨서, 말을 다정하게 전해요.",
    "observant": "보고 확인한 것만 말하고 골라서, 관찰과 판단이 가장 꼼꼼한 조합이에요.",
    "relational": "핵심을 짚고 다 같이 괜찮은 답을 찾아서, 친구들 사이에서 정리를 잘해요.",
    "practical": "핵심을 짚고 바로 쓸 수 있는 답을 골라서, 문제를 빨리 해결해요.",
    "passionate": "지켜보다 핵심을 짚고, 확신이 서면 바로 움직이는 아이예요."
   },
   "relational": {
    "stable": "친구들 의견을 모으고 안전한 쪽을 골라서, 무리를 편안하게 이끌어요.",
    "research": "의견을 모으되 고를 땐 마음 끌리는 쪽을 골라서, 부드럽지만 자기 색이 있어요.",
    "emotional": "말도 고르는 것도 친구 중심이라, 친구들 사이에서 지치지 않게 쉬는 시간을 챙겨 주세요.",
    "observant": "의견을 모은 뒤 직접 확인하고 골라서, 신중하고 공평한 선택을 해요.",
    "relational": "말도 고르는 것도 다 같이 괜찮은 쪽이라, 친구 사이를 잇는 힘이 가장 큰 조합이에요.",
    "practical": "의견을 모아 실속 있는 답으로 정리해서, 놀이도 과제도 잘 굴러가게 해요.",
    "passionate": "친구들 이야기를 잇다가도 꽂히면 앞장서서, 분위기를 바꾸는 힘이 있어요."
   },
   "practical": {
    "stable": "하고 싶은 말을 분명히 하고 익숙한 쪽을 골라서, 말과 선택에 군더더기가 없어요.",
    "research": "말은 똑 부러지게 하지만 고를 땐 마음 끌리는 쪽을 골라서, 의외로 감성적인 선택을 해요.",
    "emotional": "말은 시원시원하게 하지만 고를 땐 친구 마음을 챙겨서, 겉보다 속이 따뜻해요.",
    "observant": "분명하게 말하고 확인한 이유로 골라서, 설명을 잘하는 아이예요.",
    "relational": "말은 분명하게, 고르는 건 다 같이 할 수 있게 해서 친구들을 잘 이끌어요.",
    "practical": "말도 고르는 것도 실속 있어서, 할 일을 가장 빠르게 끝내는 조합이에요.",
    "passionate": "분명하게 말하고 꽂히면 바로 시작해서, 밀고 나가는 힘이 누구보다 강해요."
   },
   "passionate": {
    "stable": "말은 생생하게 하지만 고르는 건 신중하게 해서, 열정과 안정감을 함께 가졌어요.",
    "research": "느낀 대로 말하고 끌리는 대로 골라서, 감성과 상상력이 가장 풍부한 조합이에요.",
    "emotional": "감정을 담아 말하고 친구를 생각해 골라서, 주변을 따뜻하게 만들어요.",
    "observant": "표현은 뜨겁지만 고르는 건 확인한 뒤에 해서, 열정이 헛돌지 않아요.",
    "relational": "생생하게 말하며 친구들을 끌어들이고, 다 같이 할 수 있는 쪽으로 골라요.",
    "practical": "신나게 말하고 실속 있게 골라서, 열정을 결과로 바꾸는 아이예요.",
    "passionate": "말도 고르는 것도 뜨거워서, 한번 꽂히면 누구도 못 말리는 몰입력을 보여요."
   }
  }
 },
 "trait": {
  "adult": {
   "stable": "쉽게 흔들리지 않고 한번 정한 걸 지키는 힘이 기본값이에요.",
   "research": "영감을 따라 깊이 파고드는 힘이 기본값이에요.",
   "emotional": "분위기와 사람 마음을 먼저 읽는 힘이 기본값이에요.",
   "observant": "남들이 못 본 걸 먼저 알아채는 힘이 기본값이에요.",
   "relational": "사람과 생각을 잇는 힘이 기본값이에요.",
   "practical": "말보다 실행으로 결과를 내는 힘이 기본값이에요.",
   "passionate": "꽂히면 깊이 빠지는 에너지가 기본값이에요."
  },
  "child": {
   "stable": "쉽게 흔들리지 않고 한번 정한 걸 지키는 힘을 타고났어요.",
   "research": "상상을 따라 깊이 파고드는 힘을 타고났어요.",
   "emotional": "분위기와 친구 마음을 먼저 읽는 힘을 타고났어요.",
   "observant": "남들이 못 본 걸 먼저 알아채는 힘을 타고났어요.",
   "relational": "친구들과 생각을 잇는 힘을 타고났어요.",
   "practical": "직접 해 보고 결과를 내는 힘을 타고났어요.",
   "passionate": "꽂히면 깊이 빠지는 에너지를 타고났어요."
  }
 },
 "add": {
  "stable": "꾸준함",
  "research": "상상력",
  "emotional": "따뜻함",
  "observant": "날카로움",
  "relational": "균형감",
  "practical": "실행력",
  "passionate": "에너지"
 },
 "core": {
  "4": {
   "adult": "네 손가락이 모두 {main}이라, 이 힘이 어디서든 똑같이 나와요. 이 성향이 가장 또렷하게 드러나는 조합이에요.",
   "child": "네 손가락이 모두 {main}이라, 집에서도 밖에서도 이 힘이 똑같이 나와요."
  },
  "3-1": {
   "adult": "여기에 {odd}의 {subI} {subAddEul} 더해 줘요.",
   "child": "여기에 {odd}의 {subI} {subAddEul} 더해 줘요."
  },
  "2-2": {
   "adult": "그리고 {subI} 똑같이 두 개라, 상황에 따라 {mainAddGwa} {subAdd} 사이를 자연스럽게 오가요.",
   "child": "그리고 {subI} 똑같이 두 개라, 상황에 따라 {mainAddGwa} {subAdd} 사이를 오가요."
  },
  "2-1-1": {
   "adult": "여기에 {sub}의 {subAddGwa} {third}의 {thirdAddI} 더해져요.",
   "child": "여기에 {sub}의 {subAddGwa} {third}의 {thirdAddI} 더해져요."
  },
  "1-1-1-1": {
   "adult": "네 손가락이 모두 달라서 한 가지로 정의되지 않아요. 상황마다 {sub}·{third}·{fourth}의 강점을 꺼내 쓰는 사람이에요.",
   "child": "네 손가락이 모두 달라서 한 가지로 정의되지 않아요. 상황마다 {sub}·{third}·{fourth}의 모습을 꺼내 쓰는 아이예요."
  }
 },
 "gap": {
  "lead": {
   "outer": "밖에서 보면, ",
   "inner": "속을 들여다보면, "
  },
  "conn": {
   "same": "",
   "kin": "",
   "diff": "그런데 "
  },
  "close": {
   "adult": {
    "same": "겉과 속이 같은 결이라, 보이는 모습이 곧 진짜 모습이에요.",
    "kin": "겉과 속이 비슷한 결이라, 친해질수록 더 깊은 모습이 자연스럽게 보여요.",
    "diff": "그래서 처음 보는 사람이 아는 모습과 가까운 사람이 아는 모습이 꽤 달라요."
   },
   "child": {
    "same": "겉과 속이 같아서, 보이는 모습이 곧 진짜 모습이에요.",
    "kin": "겉과 속이 비슷해서, 친해질수록 더 깊은 모습을 보여 줘요.",
    "diff": "그래서 밖에서 보이는 모습과 집에서 보이는 모습이 꽤 다를 수 있어요."
   }
  }
 },
 "titles": {
  "core": "중심 성향",
  "gap": "겉과 속",
  "talk": "말과 결정"
 },
 "titlesChild": {
  "core": "중심 성향",
  "gap": "겉과 속",
  "talk": "말과 고르기"
 }
};
  C.algoVersion = 'FIL-2026.12.28-v14';
})();

/* v12.36: 궁합 설문 2판 — 문항마다 보기 5개, 보기마다 숨은 지문 유형(t)이 있어요. 화면에는 보기 글(x)만 보여요.
 * 두 사람 답의 숨은 유형끼리 관계(같은 답 1 / 찰떡 0.85 / 같은 결 0.6 / 채워 줌 0.35 / 불꽃 0.1)로 문항 점수를 내요. 0.6 이상이면 '잘 맞는 점'.
 * 답에서 모은 '답변 유형'은 상대의 오른손 엄지(타고난 나)와도 비교해서 지문 궁합에 섞어요.
 * 문항·보기·숨은 유형 연결은 전부 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.survey) return;
  const S2 = {
 "adultCommon": [
  {
   "id": "contact",
   "label": "연락",
   "q": "그 사람과 연락은?",
   "opts": [
    {
     "t": "passionate",
     "x": "생각날 때마다 바로바로 해"
    },
    {
     "t": "emotional",
     "x": "자주 안부 묻는 게 좋아"
    },
    {
     "t": "stable",
     "x": "정해진 시간에 꾸준히"
    },
    {
     "t": "practical",
     "x": "용건 있을 때 짧고 확실하게"
    },
    {
     "t": "observant",
     "x": "상대 패턴을 보고 맞춰"
    }
   ],
   "good": "연락 온도가 비슷해서 서운할 일이 적어요",
   "bad": "연락에 대한 기대가 서로 달라요",
   "tip": "연락 횟수보다 \"언제 연락할지\"를 미리 정해 두세요"
  },
  {
   "id": "fight",
   "label": "다툴 때",
   "q": "부딪히면 나는?",
   "opts": [
    {
     "t": "practical",
     "x": "바로 얘기해서 결론 내"
    },
    {
     "t": "stable",
     "x": "시간을 두고 정리한 뒤 얘기해"
    },
    {
     "t": "emotional",
     "x": "상대 기분부터 살피고 얘기해"
    },
    {
     "t": "relational",
     "x": "서로 입장을 듣고 중간을 찾아"
    },
    {
     "t": "passionate",
     "x": "감정이 올라오면 그대로 말해"
    }
   ],
   "good": "갈등을 푸는 방식이 비슷해서 오래 안 가요",
   "bad": "갈등을 푸는 속도와 방식이 달라서 한쪽이 답답할 수 있어요",
   "tip": "\"지금 얘기할까, 이따 얘기할까?\"를 먼저 물어보세요"
  },
  {
   "id": "hurt",
   "label": "서운할 때",
   "q": "서운한 게 생기면?",
   "opts": [
    {
     "t": "passionate",
     "x": "바로 티가 나"
    },
    {
     "t": "stable",
     "x": "쌓아 두다가 한참 뒤에 말해"
    },
    {
     "t": "emotional",
     "x": "괜찮은 척하지만 마음에 오래 남아"
    },
    {
     "t": "observant",
     "x": "왜 그랬는지 먼저 생각해 봐"
    },
    {
     "t": "relational",
     "x": "분위기 봐서 가볍게 꺼내"
    }
   ],
   "good": "서운함을 다루는 방식이 비슷해서 오해가 적어요",
   "bad": "서운함을 꺼내는 방식이 달라서 한쪽은 모르고 지나갈 수 있어요",
   "tip": "서운한 건 일주일 안에 한 문장으로 꺼내기로 약속해 보세요"
  },
  {
   "id": "alone",
   "label": "혼자 시간",
   "q": "혼자만의 시간은?",
   "opts": [
    {
     "t": "research",
     "x": "꼭 있어야 생각이 정리돼"
    },
    {
     "t": "stable",
     "x": "규칙적으로 조금씩은 필요해"
    },
    {
     "t": "observant",
     "x": "혼자 보고 듣는 시간이 좋아"
    },
    {
     "t": "relational",
     "x": "같이 있는 게 더 편해"
    },
    {
     "t": "passionate",
     "x": "꽂힌 걸 할 때만 혼자 있고 싶어"
    }
   ],
   "good": "혼자 있고 싶은 정도가 비슷해서 서로 편해요",
   "bad": "혼자 있고 싶은 정도가 달라서 서운함이 생길 수 있어요",
   "tip": "혼자 있는 시간을 \"거절\"이 아니라 \"충전\"이라고 미리 말해 주세요"
  },
  {
   "id": "lead",
   "label": "정할 때",
   "q": "같이 뭘 정할 때 나는?",
   "opts": [
    {
     "t": "practical",
     "x": "내가 순서를 정하고 끌고 가"
    },
    {
     "t": "passionate",
     "x": "하고 싶은 걸 먼저 말해"
    },
    {
     "t": "relational",
     "x": "다들 의견을 듣고 모아"
    },
    {
     "t": "emotional",
     "x": "상대가 좋은 쪽으로 맞춰"
    },
    {
     "t": "research",
     "x": "새로운 아이디어를 던져"
    }
   ],
   "good": "정하는 방식이 잘 맞아서 손발이 잘 맞아요",
   "bad": "정하는 방식이 달라서 결정 앞에서 부딪힐 수 있어요",
   "tip": "영역을 나눠 각자 결정권을 가져 보세요"
  },
  {
   "id": "express",
   "label": "마음 표현",
   "q": "마음 표현은?",
   "opts": [
    {
     "t": "passionate",
     "x": "말과 행동으로 크게 표현해"
    },
    {
     "t": "emotional",
     "x": "작은 거라도 자주 말해"
    },
    {
     "t": "practical",
     "x": "필요한 걸 챙겨 주는 걸로"
    },
    {
     "t": "stable",
     "x": "말은 적어도 늘 곁에 있는 걸로"
    },
    {
     "t": "research",
     "x": "편지나 특별한 이벤트로"
    }
   ],
   "good": "마음을 드러내는 방식이 통해서 오해가 적어요",
   "bad": "마음을 표현하는 방식이 달라서 서로 몰라줄 수 있어요",
   "tip": "서로 \"이렇게 해 주면 사랑받는 느낌이야\"를 하나씩 알려 주세요"
  }
 ],
 "rel": {
  "couple": [
   {
    "id": "jealous",
    "label": "질투",
    "q": "상대가 이성 친구와 단둘이 만나면?",
    "opts": [
     {
      "t": "passionate",
      "x": "솔직히 신경 쓰여서 말해"
     },
     {
      "t": "stable",
      "x": "미리 말만 해 주면 괜찮아"
     },
     {
      "t": "observant",
      "x": "어떤 친구인지부터 알고 싶어"
     },
     {
      "t": "emotional",
      "x": "괜찮다고 하지만 속으론 신경 쓰여"
     },
     {
      "t": "practical",
      "x": "믿으니까 상관없어"
     }
    ],
    "good": "믿음의 기준이 비슷해서 불안할 일이 적어요",
    "bad": "괜찮은 기준이 달라서 오해가 생길 수 있어요",
    "tip": "\"이건 미리 말해 주기\"처럼 둘만의 기준 하나를 정해 두세요"
   },
   {
    "id": "skinship",
    "label": "스킨십",
    "q": "스킨십은?",
    "opts": [
     {
      "t": "passionate",
      "x": "자주, 표현하는 게 좋아"
     },
     {
      "t": "emotional",
      "x": "분위기 따라 자연스럽게"
     },
     {
      "t": "stable",
      "x": "익숙해지면 천천히"
     },
     {
      "t": "research",
      "x": "특별한 순간에 의미 있게"
     },
     {
      "t": "observant",
      "x": "상대 반응을 보면서"
     }
    ],
    "good": "가까워지는 속도가 비슷해요",
    "bad": "원하는 거리와 속도가 달라요",
    "tip": "불편한 건 그때그때 가볍게 말해도 된다고 약속해 두세요"
   },
   {
    "id": "anniv",
    "label": "기념일",
    "q": "기념일은?",
    "opts": [
     {
      "t": "research",
      "x": "특별한 이벤트를 준비해"
     },
     {
      "t": "emotional",
      "x": "작은 거라도 꼭 챙겨"
     },
     {
      "t": "stable",
      "x": "매년 같은 방식으로 꾸준히"
     },
     {
      "t": "practical",
      "x": "필요한 선물로 실속 있게"
     },
     {
      "t": "relational",
      "x": "친구들과 같이 축하하는 것도 좋아"
     }
    ],
    "good": "기념일을 챙기는 온도가 비슷해요",
    "bad": "기념일에 대한 기대가 달라서 서운할 수 있어요",
    "tip": "기념일 한 달 전에 \"올해는 어떻게 할까?\"를 같이 정해 보세요"
   },
   {
    "id": "meet",
    "label": "만남",
    "q": "만나는 횟수는?",
    "opts": [
     {
      "t": "passionate",
      "x": "매일이라도 좋아"
     },
     {
      "t": "emotional",
      "x": "상대가 원하는 만큼 맞춰"
     },
     {
      "t": "stable",
      "x": "정해진 요일에 꾸준히"
     },
     {
      "t": "practical",
      "x": "일정 보고 효율적으로"
     },
     {
      "t": "research",
      "x": "횟수보다 한 번을 깊게"
     }
    ],
    "good": "만나는 리듬이 비슷해요",
    "bad": "만나고 싶은 횟수가 달라요",
    "tip": "만나는 요일을 고정해 두면 서로 덜 서운해요"
   }
  ],
  "spouse": [
   {
    "id": "chores",
    "label": "집안일",
    "q": "집안일은?",
    "opts": [
     {
      "t": "practical",
      "x": "정확히 나눠서"
     },
     {
      "t": "stable",
      "x": "각자 하던 대로 꾸준히"
     },
     {
      "t": "emotional",
      "x": "보이는 사람이 먼저"
     },
     {
      "t": "relational",
      "x": "같이 하면서 얘기 나눠"
     },
     {
      "t": "observant",
      "x": "상대가 힘든 걸 보고 내가 채워"
     }
    ],
    "good": "집안일을 나누는 방식이 잘 맞아요",
    "bad": "집안일 기준이 달라서 \"왜 나만?\"이 생길 수 있어요",
    "tip": "한 달에 한 번 집안일 분담을 다시 맞춰 보세요"
   },
   {
    "id": "purse",
    "label": "돈 관리",
    "q": "돈 관리는?",
    "opts": [
     {
      "t": "stable",
      "x": "한 통장으로 아껴서 같이"
     },
     {
      "t": "practical",
      "x": "목표 세우고 계획적으로"
     },
     {
      "t": "observant",
      "x": "둘 중 꼼꼼한 사람이 맡아"
     },
     {
      "t": "research",
      "x": "각자 관리, 생활비만 같이"
     },
     {
      "t": "passionate",
      "x": "쓸 땐 쓰고 모을 땐 모아"
     }
    ],
    "good": "돈을 대하는 방식이 비슷해요",
    "bad": "돈 관리 방식이 달라서 부딪힐 수 있어요",
    "tip": "금액 기준 하나만 정해 두세요. \"얼마 이상은 같이 정하기\""
   },
   {
    "id": "inlaws",
    "label": "양가",
    "q": "양가 행사는?",
    "opts": [
     {
      "t": "stable",
      "x": "도리니까 빠짐없이"
     },
     {
      "t": "relational",
      "x": "양쪽 다 서운하지 않게 균형 있게"
     },
     {
      "t": "emotional",
      "x": "부모님 마음을 먼저 생각해서"
     },
     {
      "t": "practical",
      "x": "꼭 필요한 때만 확실하게"
     },
     {
      "t": "research",
      "x": "우리 방식대로 새롭게"
     }
    ],
    "good": "양가를 챙기는 기준이 비슷해요",
    "bad": "양가를 챙기는 기준이 달라요",
    "tip": "연초에 양가 행사 달력을 같이 정해 두세요"
   },
   {
    "id": "future",
    "label": "미래 계획",
    "q": "앞으로의 계획은?",
    "opts": [
     {
      "t": "practical",
      "x": "구체적인 숫자로 같이 세워"
     },
     {
      "t": "research",
      "x": "큰 그림부터 그려"
     },
     {
      "t": "stable",
      "x": "지금처럼 안정적으로"
     },
     {
      "t": "passionate",
      "x": "하고 싶은 게 생기면 바로 도전"
     },
     {
      "t": "observant",
      "x": "상황을 보면서 조금씩"
     }
    ],
    "good": "미래를 그리는 방식이 비슷해요",
    "bad": "계획을 세우는 방식이 달라요",
    "tip": "1년에 한 번 \"우리 올해 목표\"를 같이 적어 보세요"
   }
  ],
  "friend": [
   {
    "id": "silence",
    "label": "연락 공백",
    "q": "한동안 연락이 없으면?",
    "opts": [
     {
      "t": "emotional",
      "x": "무슨 일 있나 걱정돼"
     },
     {
      "t": "passionate",
      "x": "서운해서 먼저 연락해"
     },
     {
      "t": "stable",
      "x": "그래도 우린 괜찮아"
     },
     {
      "t": "observant",
      "x": "바쁜가 보다 하고 지켜봐"
     },
     {
      "t": "relational",
      "x": "다른 친구들한테 소식 들어"
     }
    ],
    "good": "연락 공백을 받아들이는 방식이 비슷해요",
    "bad": "연락이 뜸할 때 느끼는 게 달라요",
    "tip": "바쁠 땐 \"요즘 바빠, 곧 연락할게\" 한마디만 남겨 주세요"
   },
   {
    "id": "meetup",
    "label": "약속",
    "q": "약속은?",
    "opts": [
     {
      "t": "practical",
      "x": "미리 날짜와 장소까지 확정"
     },
     {
      "t": "passionate",
      "x": "번개가 좋아"
     },
     {
      "t": "relational",
      "x": "여럿이 모이는 자리로"
     },
     {
      "t": "stable",
      "x": "늘 가던 곳에서"
     },
     {
      "t": "research",
      "x": "새로운 곳을 찾아가"
     }
    ],
    "good": "약속 잡는 방식이 잘 맞아요",
    "bad": "약속을 잡는 방식이 달라요",
    "tip": "번갈아 가며 약속 정하는 사람을 바꿔 보세요"
   },
   {
    "id": "pay",
    "label": "돈",
    "q": "친구끼리 돈은?",
    "opts": [
     {
      "t": "practical",
      "x": "정확하게 나눠"
     },
     {
      "t": "passionate",
      "x": "기분 좋으면 내가 쏴"
     },
     {
      "t": "relational",
      "x": "번갈아 가면서"
     },
     {
      "t": "stable",
      "x": "늘 정해진 방식대로"
     },
     {
      "t": "emotional",
      "x": "상대가 부담 안 되게 맞춰"
     }
    ],
    "good": "돈 계산 방식이 맞아서 편해요",
    "bad": "돈 계산 방식이 달라서 은근히 신경 쓰일 수 있어요",
    "tip": "처음에 한 번 \"우리는 이렇게 하자\" 정해 두세요"
   },
   {
    "id": "listen",
    "label": "고민 상담",
    "q": "고민을 털어놓으면?",
    "opts": [
     {
      "t": "practical",
      "x": "해결책을 말해 줘"
     },
     {
      "t": "emotional",
      "x": "그냥 들어 주고 공감해 줘"
     },
     {
      "t": "observant",
      "x": "상황을 정확히 짚어 줘"
     },
     {
      "t": "research",
      "x": "다른 관점으로 봐 줘"
     },
     {
      "t": "passionate",
      "x": "같이 화내 주고 편들어 줘"
     }
    ],
    "good": "고민을 나누는 방식이 잘 맞아요",
    "bad": "원하는 위로 방식이 달라요",
    "tip": "\"해결책이 필요해, 아니면 들어 주기만 할까?\"를 먼저 물어보세요"
   }
  ],
  "family": [
   {
    "id": "nag",
    "label": "조언",
    "q": "가족의 조언은?",
    "opts": [
     {
      "t": "emotional",
      "x": "걱정이니까 해 줘야지"
     },
     {
      "t": "observant",
      "x": "물어볼 때만 해 줘"
     },
     {
      "t": "practical",
      "x": "필요한 것만 짧게"
     },
     {
      "t": "stable",
      "x": "늘 하던 대로 꾸준히"
     },
     {
      "t": "relational",
      "x": "다 같이 얘기해서 정해"
     }
    ],
    "good": "조언을 주고받는 방식이 비슷해요",
    "bad": "조언에 대한 생각이 달라서 잔소리로 들릴 수 있어요",
    "tip": "조언 전에 \"얘기 하나 해도 돼?\"를 붙여 보세요"
   },
   {
    "id": "space",
    "label": "생활 간섭",
    "q": "서로의 생활은?",
    "opts": [
     {
      "t": "emotional",
      "x": "자주 들여다보는 게 가족"
     },
     {
      "t": "research",
      "x": "알아서 하게 두는 게 가족"
     },
     {
      "t": "stable",
      "x": "정해진 선만 지키면 돼"
     },
     {
      "t": "relational",
      "x": "서로 소식을 자주 나눠"
     },
     {
      "t": "observant",
      "x": "필요할 때 슬쩍 챙겨"
     }
    ],
    "good": "서로의 거리를 비슷하게 생각해요",
    "bad": "가족 사이 거리에 대한 생각이 달라요",
    "tip": "서로 지켜 줬으면 하는 선을 하나씩 말해 보세요"
   },
   {
    "id": "gather",
    "label": "가족 모임",
    "q": "가족 모임은?",
    "opts": [
     {
      "t": "relational",
      "x": "자주 모여야 해"
     },
     {
      "t": "stable",
      "x": "명절·생일은 꼭"
     },
     {
      "t": "passionate",
      "x": "여행처럼 특별하게"
     },
     {
      "t": "practical",
      "x": "중요한 날만 확실하게"
     },
     {
      "t": "emotional",
      "x": "누가 아프거나 힘들 때 바로"
     }
    ],
    "good": "모이는 온도가 비슷해요",
    "bad": "모임에 대한 기대가 달라요",
    "tip": "1년 모임 일정을 미리 같이 정해 두세요"
   },
   {
    "id": "trouble",
    "label": "힘들 때",
    "q": "힘든 일이 생기면?",
    "opts": [
     {
      "t": "emotional",
      "x": "가족한테 먼저 말해"
     },
     {
      "t": "practical",
      "x": "해결하고 나서 말해"
     },
     {
      "t": "observant",
      "x": "혼자 상황부터 정리해"
     },
     {
      "t": "stable",
      "x": "티 안 내고 버텨"
     },
     {
      "t": "passionate",
      "x": "바로 도움을 요청해"
     }
    ],
    "good": "힘든 걸 나누는 방식이 비슷해요",
    "bad": "힘든 걸 꺼내는 시점이 달라서 서운할 수 있어요",
    "tip": "\"말 안 해도 돼, 대신 힘든지만 알려 줘\"라고 약속해 보세요"
   }
  ]
 },
 "kid": [
  {
   "id": "pace",
   "label": "아침 속도",
   "q": "우리 아이는 아침에?",
   "opts": [
    {
     "t": "passionate",
     "x": "눈뜨자마자 신나서 움직여요"
    },
    {
     "t": "practical",
     "x": "할 일 순서대로 빠르게 해요"
    },
    {
     "t": "stable",
     "x": "늘 같은 순서로 천천히 해요"
    },
    {
     "t": "research",
     "x": "멍하니 생각하다 늦어져요"
    },
    {
     "t": "emotional",
     "x": "기분에 따라 달라요"
    }
   ],
   "good": "하루 속도가 비슷해서 아침 전쟁이 적어요",
   "bad": "아침 속도가 달라서 재촉하게 돼요",
   "tip": "전날 밤에 준비를 끝내 두면 아침에 부딪힐 일이 확 줄어요",
   "qp": "나는 아침에?"
  },
  {
   "id": "anger",
   "label": "속상할 때",
   "q": "혼나거나 속상하면 우리 아이는?",
   "opts": [
    {
     "t": "passionate",
     "x": "바로 울거나 크게 말해요"
    },
    {
     "t": "stable",
     "x": "말없이 속으로 삭혀요"
    },
    {
     "t": "emotional",
     "x": "누가 다독여 주면 금방 풀려요"
    },
    {
     "t": "observant",
     "x": "왜 그런지 따져 물어요"
    },
    {
     "t": "relational",
     "x": "다른 사람 눈치를 먼저 봐요"
    }
   ],
   "good": "속상함을 푸는 방식이 비슷해서 금방 풀려요",
   "bad": "속상함을 푸는 방식이 달라서 서로 답답할 수 있어요",
   "tip": "아이가 진정된 뒤에 \"아까 어떤 마음이었어?\"라고 물어봐 주세요",
   "qp": "화가 나면 나는?"
  },
  {
   "id": "praise",
   "label": "칭찬",
   "q": "우리 아이는 어떤 말에 힘이 나요?",
   "opts": [
    {
     "t": "practical",
     "x": "\"잘했어!\" 결과 칭찬",
     "xp": "\"잘했어!\" 결과를 칭찬해요"
    },
    {
     "t": "stable",
     "x": "\"꾸준히 했구나\" 노력 칭찬",
     "xp": "\"꾸준히 했구나\" 노력을 칭찬해요"
    },
    {
     "t": "emotional",
     "x": "\"네 덕분에 기뻐\" 마음 칭찬",
     "xp": "\"네 덕분에 기뻐\" 마음을 전해요"
    },
    {
     "t": "research",
     "x": "\"기발하다!\" 생각 칭찬",
     "xp": "\"기발하다!\" 생각을 칭찬해요"
    },
    {
     "t": "passionate",
     "x": "크게 박수 치고 안아 주기",
     "xp": "크게 박수 치고 안아 줘요"
    }
   ],
   "good": "아이가 원하는 칭찬과 부모의 칭찬이 잘 맞아요",
   "bad": "부모의 칭찬 방식과 아이가 힘을 얻는 말이 달라요",
   "tip": "아이가 좋아하는 칭찬 말을 하루 한 번 해 주세요",
   "qp": "나는 칭찬할 때?"
  },
  {
   "id": "newthing",
   "label": "새로운 일",
   "q": "새로운 걸 시키면 우리 아이는?",
   "opts": [
    {
     "t": "passionate",
     "x": "일단 해 보려고 해요"
    },
    {
     "t": "observant",
     "x": "한참 지켜보고 시작해요"
    },
    {
     "t": "stable",
     "x": "익숙해질 때까지 망설여요"
    },
    {
     "t": "research",
     "x": "이것저것 물어보며 궁금해해요"
    },
    {
     "t": "relational",
     "x": "누가 같이 하면 시작해요"
    }
   ],
   "good": "새로운 일을 대하는 속도가 비슷해요",
   "bad": "새로운 일 앞에서 속도가 달라요",
   "tip": "아이 속도에 맞춰 첫 단계만 같이 해 주세요",
   "qp": "새로운 일 앞에서 나는?"
  },
  {
   "id": "weekend",
   "label": "주말",
   "q": "주말에 우리 아이는?",
   "opts": [
    {
     "t": "passionate",
     "x": "밖에 나가야 신나요"
    },
    {
     "t": "stable",
     "x": "집에서 늘 하던 걸 하며 쉬어요"
    },
    {
     "t": "research",
     "x": "혼자 좋아하는 걸 파고들어요"
    },
    {
     "t": "relational",
     "x": "여럿이 모여 노는 게 좋아요"
    },
    {
     "t": "practical",
     "x": "계획을 세워서 알차게 보내요"
    }
   ],
   "good": "주말을 보내는 방식이 잘 맞아요",
   "bad": "주말에 원하는 게 달라요",
   "tip": "주말 하루는 아이가, 하루는 부모가 정해 보세요",
   "qp": "주말에 나는?"
  },
  {
   "id": "talk",
   "label": "대화",
   "q": "우리 아이는 하루 얘기를?",
   "opts": [
    {
     "t": "passionate",
     "x": "먼저 재잘재잘 말해요"
    },
    {
     "t": "observant",
     "x": "물어봐야 겨우 말해요"
    },
    {
     "t": "emotional",
     "x": "기분 좋을 때만 이야기해요"
    },
    {
     "t": "relational",
     "x": "친구 이야기를 많이 해요"
    },
    {
     "t": "practical",
     "x": "필요한 것만 짧게 말해요"
    }
   ],
   "good": "대화하는 방식이 잘 맞아요",
   "bad": "대화하는 방식이 달라서 서로 답답할 수 있어요",
   "tip": "아이가 말하는 방식에 맞춰 질문을 바꿔 보세요",
   "qp": "대화할 때 나는?"
  },
  {
   "id": "decide",
   "label": "정하는 사람",
   "q": "우리 아이는?",
   "opts": [
    {
     "t": "practical",
     "x": "자기가 정하고 싶어 해요",
     "xp": "내가 정해서 알려 줘요"
    },
    {
     "t": "stable",
     "x": "정해 주면 잘 따라요",
     "xp": "늘 하던 방식대로 정해요"
    },
    {
     "t": "relational",
     "x": "다 같이 얘기해서 정하고 싶어 해요",
     "xp": "다 같이 얘기해서 정해요"
    },
    {
     "t": "emotional",
     "x": "엄마·아빠 기분을 보고 골라요",
     "xp": "아이 기분을 먼저 물어봐요"
    },
    {
     "t": "research",
     "x": "엉뚱한 아이디어를 내요",
     "xp": "아이가 새로운 걸 골라 보게 해요"
    }
   ],
   "good": "정하는 방식이 잘 맞아요",
   "bad": "정하는 방식이 달라서 실랑이가 생길 수 있어요",
   "tip": "작은 것부터 아이가 고르게 해 주세요",
   "qp": "아이 일을 정할 때 나는?"
  },
  {
   "id": "prepare",
   "label": "준비 습관",
   "q": "숙제나 준비물을 우리 아이는?",
   "opts": [
    {
     "t": "practical",
     "x": "미리 해 둬요"
    },
    {
     "t": "passionate",
     "x": "닥쳐서 몰아서 해요"
    },
    {
     "t": "stable",
     "x": "늘 같은 시간에 해요"
    },
    {
     "t": "observant",
     "x": "빠진 게 없나 여러 번 확인해요"
    },
    {
     "t": "research",
     "x": "하다가 딴생각에 빠져요"
    }
   ],
   "good": "할 일을 하는 리듬이 비슷해요",
   "bad": "할 일을 하는 리듬이 달라요",
   "tip": "할 일 목록을 눈에 보이는 곳에 같이 붙여 두세요",
   "qp": "할 일을 나는?"
  },
  {
   "id": "touch",
   "label": "애정 표현",
   "q": "우리 아이는 스킨십을?",
   "opts": [
    {
     "t": "passionate",
     "x": "꼭 안고 자주 표현해요"
    },
    {
     "t": "emotional",
     "x": "마음이 통할 때 자연스럽게"
    },
    {
     "t": "stable",
     "x": "늘 같은 방식으로 조용히"
    },
    {
     "t": "observant",
     "x": "조금 부담스러워해요"
    },
    {
     "t": "practical",
     "x": "말보다 챙겨 주는 걸 좋아해요"
    }
   ],
   "good": "애정을 주고받는 방식이 잘 맞아요",
   "bad": "애정을 표현하는 방식이 달라요",
   "tip": "아이가 편해하는 방식으로 하루 한 번 표현해 주세요",
   "qp": "애정 표현을 나는?"
  },
  {
   "id": "alone",
   "label": "혼자 시간",
   "q": "우리 아이는 혼자 노는 시간이?",
   "opts": [
    {
     "t": "research",
     "x": "꼭 필요해요"
    },
    {
     "t": "relational",
     "x": "같이 노는 게 좋아요"
    },
    {
     "t": "stable",
     "x": "조용히 쉬는 시간이 조금 필요해요"
    },
    {
     "t": "passionate",
     "x": "꽂힌 걸 할 때만 혼자 있고 싶어요"
    },
    {
     "t": "observant",
     "x": "혼자 있으면서 주변을 구경해요"
    }
   ],
   "good": "혼자 있는 시간을 비슷하게 원해요",
   "bad": "혼자 있고 싶은 정도가 달라요",
   "tip": "아이의 혼자 시간을 정해진 시간으로 지켜 주세요",
   "qp": "나는 혼자만의 시간이?"
  }
 ],
 "pairScore": {
  "same": 1,
  "best": 0.85,
  "family": 0.6,
  "fill": 0.35,
  "spark": 0.1
 },
 "goodAt": 0.6,
 "fingerMix": {
  "thumb": 0.5,
  "cross": 0.5
 }
};
  const S = C.survey;
  S.v2 = { pairScore: S2.pairScore, goodAt: S2.goodAt, fingerMix: S2.fingerMix };
  S.axes = S2.adultCommon.concat(S2.rel.couple);
  S.common = S2.adultCommon.map(a => a.id);
  S.relAxes = S2.rel; S.relCount = 4;
  S.kidAxes = S2.kid;
  C.algoVersion = 'FIL-2026.12.28-v15';
})();

/* v12.37: 해시태그 규칙 (FIL_FOUR.tags가 읽어요). 순서가 정해져 있고 같은 입력이면 항상 같은 태그예요.
 * ① 중심 태그: 네 손가락 중심 유형(검지 전엔 왼손 엄지) ② 겉과 속 태그: 같은 결 / 비슷한 결 / 다른 결 (검지 전엔 두 엄지 비교)
 * ③ 말과 결정 태그: 왼손 검지 × 오른손 검지 64가지 (검지 전엔 오른손 엄지 유형의 기존 태그)
 * ④ 생년월일 태그: 어른은 올해 사주 세운(천간 십성), 아이·사주 없는 어른은 나의 별(본명성). 태그 문구는 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.hashtags = {
 "core": {
  "adult": {
   "stable": "#한번정하면끝까지",
   "research": "#생각이깊은몽상가",
   "emotional": "#분위기를읽는사람",
   "observant": "#먼저알아채는눈",
   "relational": "#사람을잇는사람",
   "practical": "#결과로증명",
   "passionate": "#꽂히면직진"
  },
  "child": {
   "stable": "#꾸준한힘",
   "research": "#상상력부자",
   "emotional": "#마음읽는아이",
   "observant": "#눈썰미최고",
   "relational": "#친구부자",
   "practical": "#야무진해결사",
   "passionate": "#반짝이는에너지"
  }
 },
 "gap": {
  "same": "#겉과속같음",
  "kin": "#알수록깊은",
  "diff": "#반전매력"
 },
 "talk": {
  "stable": {
   "stable": "#말한건지킨다",
   "research": "#조용한결단",
   "emotional": "#배려깊은결정",
   "observant": "#말에무게",
   "relational": "#조용한중재자",
   "practical": "#조용한실속파",
   "passionate": "#말보다행동"
  },
  "research": {
   "stable": "#아이디어와안정",
   "research": "#시작은내가",
   "emotional": "#모두를위한그림",
   "observant": "#꿈과현실사이",
   "relational": "#아이디어를모으는",
   "practical": "#생각을현실로",
   "passionate": "#시작하는힘"
  },
  "emotional": {
   "stable": "#편안한사람",
   "research": "#부드럽지만확실",
   "emotional": "#내마음도챙기기",
   "observant": "#다정하지만단단",
   "relational": "#분위기메이커",
   "practical": "#사람도일도",
   "passionate": "#행동으로보여줌"
  },
  "observant": {
   "stable": "#믿음직한판단",
   "research": "#남다른선택",
   "emotional": "#따뜻한쓴소리",
   "observant": "#꼼꼼한분석가",
   "relational": "#정리의달인",
   "practical": "#해결이빠른",
   "passionate": "#확신하면직진"
  },
  "relational": {
   "stable": "#안정적인리더",
   "research": "#부드러운고집",
   "emotional": "#사람중심",
   "observant": "#공정한결정",
   "relational": "#사람을잇는힘",
   "practical": "#일이되게하는",
   "passionate": "#분위기체인저"
  },
  "practical": {
   "stable": "#군더더기없음",
   "research": "#의외의감성",
   "emotional": "#겉차속따",
   "observant": "#설득력갑",
   "relational": "#이끄는사람",
   "practical": "#실속100",
   "passionate": "#추진력갑"
  },
  "passionate": {
   "stable": "#열정과안정",
   "research": "#감성부자",
   "emotional": "#따뜻한에너지",
   "observant": "#헛돌지않는열정",
   "relational": "#함께가는열정",
   "practical": "#열정을결과로",
   "passionate": "#못말리는몰입"
  }
 },
 "year": {
  "peer": "#올해는내편이많은해",
  "express": "#올해매력상승",
  "money": "#올해재물운",
  "support": "#올해귀인운",
  "pressure": "#올해는내실다지기"
 },
 "max": 4
};
  C.algoVersion = 'FIL-2026.12.28-v16';
})();

/* v12.38: 궁합에 나의 별(본명성) 궁합 반영 — 설문 45 · 지문 25 · 사주 15 · 별 15 (없는 항목은 빼고 나머지로 다시 나눠요)
 * 별 점수: 같은 별 0.88 / 서로 살려 주는 오행 0.92 / 같은 오행 0.82 / 서로 누르는 오행 0.66 (사주 궁합과 같은 결). 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.survey) return;
  C.survey.mix = { survey: 0.45, finger: 0.25, saju: 0.15, star: 0.15 };
  C.survey.starScore = { sameStar: 0.88, gen: 0.92, same: 0.82, ctrl: 0.66 };
  C.algoVersion = 'FIL-2026.12.28-v17';
})();

/* v12.41: 타고난 지수 개편
 * ① 비율: 회사 원본 지문 리포트(fingerprint-report POSITION_WEIGHT)와 같게 — 왼손 엄지 60 · 오른손 엄지 40, 검지를 고르면 왼손 검지 30 · 오른손 검지 30을 더해 네 손가락으로 계산
 * ② 구간 4단계 + 겉·속 기울기 3가지 → 지수마다 12가지 문장 (예전 3가지)
 * ③ 표현: 높다·낮다 판정 대신 '두드러진 힘 / 잘 쓰는 힘 / 상황 따라 나오는 힘 / 아직 덜 드러난 힘'
 * 점수표(C.radar.*.scores)·구간 기준·문장은 전부 회사 검수 전 초안이에요. 대표님 기준표가 오면 점수표만 바꾸면 돼요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.radar) return;
  C.radar.posWeight = { L1: 60, R1: 40, L2: 30, R2: 30 };
  C.radar.weights = { outer: 0.6, inner: 0.4 };
  C.radar.band = { cut: { hi: 85, good: 72, mid: 60 }, label: { hi: '두드러짐', good: '잘 쓰는 편', mid: '상황 따라', lo: '덜 드러남' } };
  C.scoreBand = C.radar.band.label;
  C.radar.lean = {
    gap: 6,
    adult: { outer: '특히 사람들 앞에서 더 잘 드러나는 힘이에요.', inner: '겉으론 덜 보여도 속에 더 크게 갖고 있어요.', even: '겉과 속에 고르게 있는 힘이에요.' },
    child: { outer: '특히 밖에서 더 잘 보여요.', inner: '밖에선 덜 보여도 편한 곳에서 더 크게 나와요.', even: '어디서든 비슷하게 나와요.' }
  };
  const T = {
    adult: {
      people: { hi: '사람이 모이는 힘이 두드러져요. 도와주는 사람이 자연스럽게 곁에 생겨요.', good: '필요할 때 손 내밀어 줄 사람이 있는 편이에요. 관계를 꾸준히 챙기면 더 넓어져요.', mid: '넓기보다 깊은 관계에서 힘이 나와요. 소수의 내 사람을 아끼면 돼요.', lo: '아직은 혼자 해내는 쪽이 더 익숙해요. 먼저 도움을 청하는 연습을 하면 이 힘이 자라요.' },
      love: { hi: '가만있어도 끌리는 매력이 두드러져요. 상대를 고르는 눈만 키우면 돼요.', good: '편안함 속에서 매력이 잘 드러나요. 오래 볼수록 좋아지는 타입이에요.', mid: '첫눈보다 알아 갈수록 매력이 나와요. 나를 보여 줄 시간을 충분히 가지세요.', lo: '매력을 겉으로 꺼내는 게 아직 서툰 편이에요. 좋아하는 걸 이야기할 때 가장 빛나요.' },
      biz: { hi: '판을 직접 짜는 기질이 두드러져요. 내 이름을 건 일에서 힘이 나요.', good: '맡은 일을 내 일처럼 끌고 가는 힘이 있어요. 작은 일부터 직접 이끌어 보세요.', mid: '혼자보다 좋은 파트너와 함께할 때 기질이 살아나요.', lo: '아직은 정해진 틀 안에서 실력을 쌓는 쪽이 더 편해요. 경험이 쌓이면 이 힘도 자라요.' },
      mental: { hi: '무너져도 금방 일어나는 힘이 두드러져요. 대신 남의 힘듦도 가볍게 보지 않게 챙겨 주세요.', good: '웬만한 일에는 흔들리지 않아요. 큰일 뒤엔 쉬는 시간을 꼭 챙기세요.', mid: '버티는 힘은 있지만 오래 쌓이면 지쳐요. 털어놓을 사람 한 명이 큰 힘이 돼요.', lo: '마음이 섬세해서 쉽게 지칠 수 있어요. 나만의 회복 루틴을 정해 두면 단단해져요.' },
      intuition: { hi: '첫 느낌이 맞을 때가 많은 촉이 두드러져요. 첫 느낌을 메모해 두세요.', good: '분위기와 사람을 빠르게 읽어요. 촉과 확인을 같이 쓰면 더 정확해요.', mid: '촉보다는 확인하고 움직이는 쪽이라 실수가 적어요.', lo: '느낌보다 사실을 믿는 편이에요. 감보다 근거로 판단할 때 가장 강해요.' }
    },
    child: {
      curious: { hi: '궁금한 게 생기면 끝까지 파고드는 힘이 두드러져요.', good: '새로운 것에 관심이 많아요. "왜 그럴까?"를 같이 물어봐 주세요.', mid: '좋아하는 분야에서 호기심이 크게 살아나요.', lo: '아직은 익숙한 것을 더 편해해요. 작은 새로움부터 함께해 주세요.' },
      grit: { hi: '한번 시작한 걸 끝까지 해내는 힘이 두드러져요.', good: '꾸준히 하는 힘이 있어요. 중간에 칭찬 한마디가 큰 힘이 돼요.', mid: '재미있는 일에서는 오래 집중해요. 할 일을 작게 나눠 주세요.', lo: '아직은 짧게 여러 번이 더 잘 맞아요. 짧은 목표부터 함께 이뤄 보세요.' },
      sense: { hi: '다른 사람 마음을 잘 느끼는 힘이 두드러져요.', good: '감정을 잘 알아채요. 아이 마음을 먼저 말로 짚어 주세요.', mid: '편한 사람 앞에서 감정을 잘 드러내요.', lo: '감정을 말로 꺼내는 게 아직 서툴러요. 기분을 그림이나 색으로 표현해 보게 해 주세요.' },
      express: { hi: '남다른 생각을 떠올리는 힘이 두드러져요.', good: '엉뚱한 아이디어가 많아요. 끝까지 들어 주면 더 커져요.', mid: '정해진 틀 안에서 새 방법을 잘 찾아요.', lo: '아직은 따라 하며 배우는 게 더 편해요. 따라 한 다음 "너라면?"을 물어봐 주세요.' },
      self: { hi: '스스로 정하고 해내려는 힘이 두드러져요. 고를 기회를 많이 주세요.', good: '스스로 하려는 마음이 있어요. 계획을 같이 세우고 맡겨 보세요.', mid: '익숙한 일은 스스로 잘해요. 새 일은 처음만 함께해 주세요.', lo: '아직은 옆에서 이끌어 줄 때 더 편해해요. 작은 선택부터 맡겨 보세요.' },
      adapt: { hi: '새로운 곳에도 금방 적응하는 힘이 두드러져요.', good: '낯선 곳도 조금만 지나면 잘 지내요.', mid: '익숙해질 시간이 있으면 잘 적응해요. 미리 알려 주면 좋아요.', lo: '변화 앞에서 시간이 걸리는 편이에요. 미리 보여 주고 천천히 익숙해지게 해 주세요.' }
    }
  };
  ['adult', 'child'].forEach(k => { if (C.radar[k]) C.radar[k].axes.forEach(ax => { if (T[k][ax.id]) ax.band = T[k][ax.id]; }); });
  C.scoreHow = '고른 지문 모양을 핑거인사이트랩 유형 기준표로 점수로 바꾼 뒤, 회사 지문 리포트와 같은 비율로 섞었어요. 엄지만 골랐을 땐 왼손 엄지 60 : 오른손 엄지 40, 검지까지 고르면 왼손 검지 30 · 오른손 검지 30을 더해 네 손가락으로 다시 계산해요. 같은 모양을 고르면 언제나 같은 점수가 나와요. 점수는 좋고 나쁨이 아니라 어떤 힘이 더 드러나 있는지를 보여 줘요.';
  C.algoVersion = 'FIL-2026.12.28-v18';
})();

/* v12.42: '한눈에 보는 나' · '사용설명서 맛보기' 규칙 (모두 회사 검수 전 초안)
 * 중심 유형: 검지 전엔 엄지 2개 중 회사 비율이 큰 왼손 엄지(두 엄지가 같으면 그 유형), 검지까지 고르면 네 손가락 중심 유형
 * 보조 유형: 검지 전엔 오른손 엄지, 검지 후엔 네 손가락 보조 유형 / 겉과 속: 같은 결·비슷한 결·다른 결
 * 칸별: 강점 = 중심 강점 + 보조가 더하는 힘 · 오늘 바로 써 보기 = 타고난 지수 중 가장 두드러진 힘 활용법
 *       조심 = 중심 주의점 + 겉과 속 관계 · 잘 맞는 사람 = 중심 유형 연애 문장 + 유형 궁합표의 잘 맞는 유형
 *       일이 잘 풀리는 곳 = 돈 버는 스타일 1위 · 지금 해 보면 좋은 한 가지 = 검지 후 네 손가락 팁, 검지 전 중심 유형 한 줄 팁 */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.summaryRules = {
    gapCare: {
      adult: { same: '겉과 속이 같아서, 지치면 바로 티가 나는 편이에요.', kin: '', diff: '보이는 모습과 속마음이 달라서 오해를 사기 쉬워요.' },
      child: { same: '겉과 속이 같아서, 힘들면 바로 티가 나요.', kin: '', diff: '밖에서 보이는 모습과 속마음이 달라서, 괜찮아 보여도 한 번 더 물어봐 주세요.' }
    },
    useTip: {
      adult: { people: '오늘 도움이 필요한 일 하나를 주변에 부탁해 보세요. 사람 운이 일을 쉽게 만들어 줘요.', love: '오늘 만나는 사람에게 먼저 웃으며 말을 걸어 보세요. 첫인상이 가장 큰 무기예요.', biz: '오늘 미뤄 둔 일 하나를 내 방식대로 정해서 직접 시작해 보세요.', mental: '오늘 부담돼서 미룬 일 하나를 먼저 해치워 보세요. 버티는 힘이 받쳐 줘요.', intuition: '오늘 고민되는 선택은 첫 느낌을 따라가 보고, 저녁에 맞았는지 확인해 보세요.' },
      child: { curious: '오늘 아이가 "왜?"라고 물으면 바로 답하지 말고 같이 찾아보세요.', grit: '오늘 아이가 끝까지 해낸 걸 하나 골라 구체적으로 칭찬해 주세요.', sense: '오늘 "친구는 그때 어떤 마음이었을까?"를 같이 이야기해 보세요.', express: '오늘 아이의 엉뚱한 아이디어 하나를 실제로 해 보게 해 주세요.', self: '오늘 저녁 메뉴나 놀이 하나를 아이가 정하게 해 주세요.', adapt: '오늘 처음 가 보는 곳에 아이와 함께 가 보세요.' }
    },
    addLine: { adult: '여기에 {sub}의 {add}{i} 더해져요.', child: '여기에 {sub}의 {add}{i} 더해져요.' },
    matchLine: '지문으로는 {list}과 잘 맞는 편이에요.',
    basis: { thumb: '중심 성향 · 엄지 2개 기준', four: '중심 성향 · 네 손가락 기준' }
  };
  C.algoVersion = 'FIL-2026.12.28-v19';
})();

/* v12.43: 통합 해석 연결표 — 지문 쪽을 회사 지문 리포트 유형 키워드에 맞춰 다시 고름 (사주·구성기학 표는 그대로, 대표님 확인 필요)
 * 안정형(지속성·감정 절제·고집) / 연구형(탐구와 영감·예술적 감각·부드러움) / 감성형(감정 파악·적응성·협력)
 * 관찰형(발견·관찰·독립) / 관계형(연결·중재·융합) / 현실형(행동·성과·현실적 판단) / 열정형(열정·몰입·표현·창의) */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.integrate) return;
  Object.assign(C.integrate.map.fp, {
    stable: ['steady', 'careful', 'center'],
    research: ['explore', 'express', 'flex'],
    emotional: ['empathy', 'flex', 'connect'],
    observant: ['explore', 'careful', 'center'],
    relational: ['connect', 'empathy', 'flex'],
    practical: ['act', 'result', 'careful'],
    passionate: ['passion', 'express', 'explore']
  });
  C.integrate.fpBasis = {
    stable: '안정성 · 고집과 지속성 · 감정 절제', research: '탐구와 영감 · 예술적 감각 · 부드러움', emotional: '감정·분위기 파악 · 적응성 · 협력',
    observant: '발견 · 관찰 · 독립', relational: '연결 · 중재 · 융합·조정', practical: '행동 · 성과 · 현실적 판단', passionate: '열정·몰입 · 표현 · 창의'
  };
  C.algoVersion = 'FIL-2026.12.28-v20';
})();

/* v12.44: 구성기학 별 풀이 다시 정리 — 근거: ① 주역 「설괘전」 팔괘 성질(7장)·자연물(6장)·가족(10장) ② 오행
 * ③ 구성기학 일반 해설서·해설 사이트에 공통으로 나오는 성격(여러 곳에서 겹치는 것만). 문장은 베끼지 않고 새로 씀. 회사 검수 전 초안
 * 아이 풀이: 구성기학 해설에서 흔히 "어릴 때는 태어난 달의 별(월명성) 성격이 먼저 드러난다"고 보는 데 따라 월명성 중심으로 보여 줘요. */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.kyusei) return;
  const S = {"1": {"kw": "유연함 · 속 깊음 · 적응력", "inner": "물처럼 어디든 스며들어 흐르고 싶은 마음", "outer": "조용하고 차분해 보이는 사람", "act": "처음엔 조용히 상대를 살피다가, 상황에 맞춰 유연하게 움직여요.", "adult": {"core": "물처럼 어떤 자리에도 맞춰 흐르는 유연함이 바탕이에요.", "people": "누구와도 무리 없이 지내지만, 속마음은 쉽게 꺼내지 않아요.", "work": "상황이 바뀌어도 빨리 적응해서 길을 찾는 일에 강해요.", "decide": "겉으로 드러내기 전에 속으로 충분히 따져 보고 정해요.", "love": "천천히 스며들 듯 가까워지고, 한번 마음을 주면 깊어요.", "strong": "어떤 환경에도 녹아드는 적응력", "care": "속마음을 말하지 않아서 오해가 쌓일 수 있어요.", "stress": "지치면 연락을 줄이고 혼자 조용히 가라앉아요."}, "child": {"core": "조용히 주변을 살피며 어디서든 잘 적응하는 아이예요.", "play": "혼자서도 여럿이서도, 상황에 맞춰 잘 놀아요.", "talk": "다그치기보다 조용히 기다려 주면 속마음을 꺼내요.", "signal": "힘들어도 말하지 않고 혼자 견디려 해요.", "newp": "처음엔 지켜보다가 천천히 스며들 듯 어울려요.", "feel": "속상한 마음을 겉으로 잘 드러내지 않아요."}}, "2": {"kw": "성실함 · 돌봄 · 끈기", "inner": "땅처럼 묵묵히 받쳐 주고 싶은 마음", "outer": "순하고 믿음직해 보이는 사람", "act": "맡은 일을 묵묵히 해내고, 주변을 먼저 챙겨요.", "adult": {"core": "땅처럼 묵묵히 받쳐 주고 키워 내는 힘이 바탕이에요.", "people": "정이 많아 사람을 잘 챙기고, 믿을 수 있는 사람으로 통해요.", "work": "앞에 나서기보다 든든한 2인자로 일을 완성할 때 빛나요.", "decide": "신중해서 확실해질 때까지 쉽게 정하지 않아요.", "love": "화려하기보다 꾸준히 챙겨 주는 사랑을 해요.", "strong": "끝까지 해내는 끈기와 성실함", "care": "남을 챙기느라 내 몫을 뒤로 미루기 쉬워요.", "stress": "지치면 고집이 세지고 혼자 끙끙 앓아요."}, "child": {"core": "순하고 성실해서 맡은 일을 끝까지 하는 아이예요.", "play": "익숙한 놀이를 오래 꾸준히 즐겨요.", "talk": "차근차근 순서를 알려 주면 잘 따라와요.", "signal": "힘들어도 참다가 갑자기 고집을 부려요.", "newp": "시간이 걸려도 한번 친해지면 오래 가요.", "feel": "서운한 마음을 오래 마음에 담아 둬요."}}, "3": {"kw": "행동력 · 솔직함 · 새로움", "inner": "우레처럼 먼저 움직이고 싶은 마음", "outer": "밝고 활기차 보이는 사람", "act": "생각나면 바로 움직이고, 표현이 솔직해요.", "adult": {"core": "우레처럼 먼저 움직이고 시작하는 힘이 바탕이에요.", "people": "밝고 솔직해서 금방 친해지지만, 직설적인 말로 오해를 사기도 해요.", "work": "새 일을 시작하고 분위기를 띄우는 역할에서 강해요.", "decide": "오래 고민하기보다 빠르게 정하고 움직이며 고쳐 가요.", "love": "마음이 생기면 솔직하게 먼저 다가가요.", "strong": "빠른 행동력과 새로운 아이디어", "care": "빨리 달아오른 만큼 빨리 식을 수 있어요.", "stress": "지치면 말이 날카로워지고 쉽게 상처받아요."}, "child": {"core": "활발하고 솔직해서 생각이 바로 행동으로 나오는 아이예요.", "play": "몸을 움직이고 소리 내는 놀이를 좋아해요.", "talk": "짧고 분명하게 말해 주면 잘 알아들어요.", "signal": "힘들면 짜증이나 큰 소리로 바로 드러나요.", "newp": "새로운 곳에 먼저 뛰어들어요.", "feel": "기분이 얼굴과 말에 바로 나타나요."}}, "4": {"kw": "조화 · 신뢰 · 인맥", "inner": "바람처럼 두루 어울리고 싶은 마음", "outer": "부드럽고 친절해 보이는 사람", "act": "부드럽고 친절해서 누구와도 금방 어울려요.", "adult": {"core": "바람처럼 사람 사이를 부드럽게 잇고, 믿음을 주는 힘이 바탕이에요.", "people": "누구와도 잘 어울리고 소개와 연결을 잘해요.", "work": "사람을 만나고 조율하는 일에서 강점이 나와요.", "decide": "여러 사람의 의견을 듣고 모두가 괜찮은 쪽을 찾느라 시간이 걸려요.", "love": "대화가 잘 통하는 편안한 관계를 원해요. 다정한 말에 약해요.", "strong": "사람을 편하게 해 주는 조화력", "care": "거절을 못 해서 일정과 마음이 꽉 차기 쉬워요.", "stress": "지치면 결정을 미루고 우유부단해져요."}, "child": {"core": "친구들과 두루 잘 지내는 부드러운 아이예요.", "play": "여럿이 함께하는 놀이를 좋아해요.", "talk": "여러 선택지를 주고 고르게 하면 편안해해요.", "signal": "갈등이 생기면 자기 마음을 숨기고 맞춰 줘요.", "newp": "분위기를 읽고 사람들 사이에 자연스럽게 섞여요.", "feel": "갈등이 싫어서 속상해도 웃으며 넘길 때가 많아요."}}, "5": {"kw": "존재감 · 의지 · 포용", "inner": "중심에서 모두를 이끌고 싶은 마음", "outer": "당당하고 존재감 있는 사람", "act": "존재감이 커서 자연스럽게 중심에 서게 돼요.", "adult": {"core": "가운데에서 모두를 아우르는 강한 존재감이 바탕이에요.", "people": "기대 오는 사람을 품어 주는 의리가 있어요.", "work": "맡기기보다 직접 이끌 때 힘이 나요. 늦게 피어도 크게 피는 편이에요.", "decide": "한번 정하면 흔들리지 않고 끝까지 밀고 가요.", "love": "깊고 진하게 사랑하고, 내 사람은 끝까지 지켜요.", "strong": "쉽게 꺾이지 않는 강한 의지", "care": "자기 방식이 강해서 남의 말을 놓칠 수 있어요.", "stress": "지치면 혼자 다 짊어지고 고집이 세져요."}, "child": {"core": "존재감이 크고 의지가 강한 아이예요.", "play": "놀이를 직접 정하고 이끄는 걸 좋아해요.", "talk": "명령보다 \"네 생각은 어때?\"라고 물으면 잘 들어요.", "signal": "힘들면 고집이 세지고 말을 안 들어요.", "newp": "처음부터 무리의 중심에 서려고 해요.", "feel": "속상하면 크게 화내고, 뒤에서 혼자 울기도 해요."}}, "6": {"kw": "책임감 · 원칙 · 자존심", "inner": "하늘처럼 높은 기준을 지키고 싶은 마음", "outer": "당당하고 믿음직한 사람", "act": "맡은 일에 책임감이 강하고, 기준이 분명해요.", "adult": {"core": "하늘처럼 굳세게 원칙을 지키는 힘이 바탕이에요.", "people": "정의감이 있어 믿고 따르는 사람이 생겨요.", "work": "목표가 분명한 자리에서 책임지고 이끌 때 빛나요.", "decide": "원칙과 기준에 맞는지를 먼저 따져요.", "love": "말보다 책임지는 행동으로 사랑을 보여 줘요.", "strong": "끝까지 책임지는 굳센 의지", "care": "약한 모습을 못 보여서 혼자 무리하기 쉬워요.", "stress": "지치면 완벽하게 하려고 자신을 더 몰아붙여요."}, "child": {"core": "스스로 기준이 높고 지기 싫어하는 아이예요.", "play": "규칙이 있는 놀이에서 이기려고 열심이에요.", "talk": "이유를 설명해 주면 스스로 납득하고 따라요.", "signal": "힘들어도 괜찮은 척하다가 갑자기 무너져요.", "newp": "처음엔 의젓하게 행동하며 분위기를 살펴요.", "feel": "지거나 틀리면 크게 속상해해요."}}, "7": {"kw": "즐거움 · 말솜씨 · 사교성", "inner": "연못처럼 사람들과 기쁨을 나누고 싶은 마음", "outer": "밝고 말이 잘 통하는 사람", "act": "말솜씨가 좋아 분위기를 금방 밝게 만들어요.", "adult": {"core": "연못처럼 사람을 모으고 즐겁게 하는 힘이 바탕이에요.", "people": "말이 잘 통하고 분위기를 띄워서 어디서든 사람이 모여요.", "work": "말과 소통으로 사람을 움직이는 일에서 강해요.", "decide": "즐겁고 마음이 가는 쪽을 먼저 골라요.", "love": "함께 웃는 시간이 많은 연애를 좋아해요.", "strong": "사람을 즐겁게 하는 말솜씨", "care": "즐거움을 따라가다 돈과 시간을 쉽게 써요.", "stress": "지치면 외로움을 많이 타고 사람을 찾아요."}, "child": {"core": "밝고 말이 많아 주변을 즐겁게 하는 아이예요.", "play": "친구들과 이야기하며 노는 걸 제일 좋아해요.", "talk": "재미있게 말해 주면 귀를 쫑긋 세워요.", "signal": "힘들면 말수가 줄고 혼자 있기 싫어해요.", "newp": "금방 말을 걸고 친구를 사귀어요.", "feel": "기쁨도 서운함도 말로 바로 표현해요."}}, "8": {"kw": "끈기 · 신중함 · 쌓아 감", "inner": "산처럼 묵직하게 쌓아 가고 싶은 마음", "outer": "듬직하고 말수가 적은 사람", "act": "쉽게 움직이지 않지만, 한번 시작하면 꾸준히 쌓아 가요.", "adult": {"core": "산처럼 묵직하게 버티며 쌓아 가는 힘이 바탕이에요.", "people": "쉽게 마음을 열지 않지만, 믿는 사람과는 오래 가요.", "work": "꾸준히 쌓아 결과를 만드는 일에서 강해요. 윗사람의 신뢰를 얻기 쉬워요.", "decide": "멈춰 서서 충분히 따진 뒤에 정해요.", "love": "천천히 다가가지만, 한번 정하면 오래 지켜요.", "strong": "쉽게 흔들리지 않는 끈기", "care": "고집이 세서 방향을 바꿔야 할 때를 놓칠 수 있어요.", "stress": "지치면 말을 닫고 혼자 버텨요."}, "child": {"core": "신중하고 꾸준해서 한번 시작한 걸 끝까지 하는 아이예요.", "play": "하나를 오래 붙잡고 쌓아 가는 놀이를 좋아해요.", "talk": "재촉하지 말고 충분히 생각할 시간을 주세요.", "signal": "힘들면 고집을 부리고 움직이지 않아요.", "newp": "처음엔 한참 지켜보다가 천천히 다가가요.", "feel": "속상해도 말없이 혼자 삭여요."}}, "9": {"kw": "직관 · 표현 · 감각", "inner": "불처럼 밝게 빛나고 싶은 마음", "outer": "화려하고 감각 있어 보이는 사람", "act": "감각이 빠르고 표현이 분명해서 눈에 띄어요.", "adult": {"core": "불처럼 밝게 비추는 직관과 감각이 바탕이에요.", "people": "첫인상이 강하고, 사람들의 시선을 끄는 매력이 있어요.", "work": "감각과 아이디어를 보여 주는 일에서 강해요.", "decide": "직감으로 빠르게 판단하는 편이에요.", "love": "마음이 뜨겁게 타오르고, 표현도 확실해요.", "strong": "빠른 직관과 표현력", "care": "기분에 따라 열정이 빨리 식을 수 있어요.", "stress": "지치면 감정 기복이 커지고 예민해져요."}, "child": {"core": "감각이 빠르고 표현이 분명한 아이예요.", "play": "그리기나 꾸미기처럼 보여 줄 수 있는 놀이를 좋아해요.", "talk": "칭찬을 먼저 해 주면 말이 쏙쏙 들어가요.", "signal": "힘들면 감정이 크게 오르내려요.", "newp": "금방 눈에 띄고 관심을 받아요.", "feel": "기쁨도 속상함도 크게 드러나요."}}};
  Object.keys(S).forEach(n => { const s = C.kyusei.star[n]; if (!s) return; Object.assign(s, { kw: S[n].kw, inner: S[n].inner, outer: S[n].outer, act: S[n].act }); s.adult = Object.assign({}, s.adult, S[n].adult); s.child = Object.assign({}, s.child, S[n].child); });
  C.kyusei.basis = {"1": {"gua": "감(坎)", "nature": "물", "xing": "빠짐·흐름(陷)", "family": "둘째 아들(中男)", "el": "수(水)", "common": "유연함, 적응력, 사람 사귀기에 능함, 속마음을 잘 드러내지 않음, 냉정·지적, 인내"}, "2": {"gua": "곤(坤)", "nature": "땅", "xing": "따름·순함(順)", "family": "어머니(母)", "el": "토(土)", "common": "다정함, 성실·정직, 끈기, 고집, 돌봄·뒷받침(2인자), 신중함, 결정에 망설임"}, "3": {"gua": "진(震)", "nature": "우레", "xing": "움직임(動)", "family": "맏아들(長男)", "el": "목(木)", "common": "빠른 행동, 밝고 활발함, 솔직함, 새 아이디어, 쉽게 달아오르고 식음, 직설적 말투, 상처받기 쉬움"}, "4": {"gua": "손(巽)", "nature": "바람", "xing": "들어감·스며듦(入)", "family": "맏딸(長女)", "el": "목(木)", "common": "사교성, 조화·조정, 배려, 신뢰·인맥, 우유부단, 결단에 시간이 걸림"}, "5": {"gua": "(가운데·중궁)", "nature": "중심", "xing": "팔괘 없음 · 가운데에서 모든 별을 거느림", "family": "-", "el": "토(土)", "common": "강한 존재감, 리더십, 강한 의지·정신력, 자기 주장, 포용·돌봄, 늦게 크게 핌(대기만성)"}, "6": {"gua": "건(乾)", "nature": "하늘", "xing": "굳셈(健)", "family": "아버지(父)", "el": "금(金)", "common": "책임감, 성실·완벽주의, 자립심, 원칙, 자존심, 약한 모습을 못 보임, 지기 싫어함"}, "7": {"gua": "태(兌)", "nature": "연못", "xing": "기쁨(說)", "family": "막내딸(少女)", "el": "금(金)", "common": "밝고 사교적, 말솜씨, 즐거움·미적 감각, 사람을 즐겁게 함, 외로움을 탐, 낭비 주의"}, "8": {"gua": "간(艮)", "nature": "산", "xing": "그침·멈춤(止)", "family": "막내아들(少男)", "el": "토(土)", "common": "끈기, 신중함, 꾸준히 쌓음, 고집, 변화(끝과 새 시작), 윗사람의 신뢰"}, "9": {"gua": "리(離)", "nature": "불", "xing": "붙음·밝음(麗)", "family": "둘째 딸(中女)", "el": "화(火)", "common": "직관, 표현력, 미적 감각, 화려함, 감정 기복, 쉽게 식음"}};
  C.kyusei.source = '주역 설괘전의 팔괘 성질과 구성기학 일반 해석을 바탕으로 한 참고용 풀이예요.';
  C.algoVersion = 'FIL-2026.12.28-v21';
})();

/* v12.45: 사주 계산 보강 — ① 날짜 바뀌는 시각: 전통대로 자시(밤 11시)부터 다음 날 일주 ('same'으로 바꾸면 밤 12시 기준)
 * ② 출생 지역 경도 보정: (경도 − 표준 자오선) × 4분. 표준 자오선 135°(1954.3.21~1961.8.9는 127.5°), 서머타임 −60분. 지역을 안 고르면 예전처럼 −30분
 * ③ 오행 세기: 지장간(월률분야 일수) + 월령(월지 3배) · 신강/신약 (js/saju-strength.js). 점수 기준·구간·문장은 회사 검수 전 초안 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.saju) return;
  C.saju.yajasi = 'next';
  C.saju.places = [
    ['seoul', '서울', 126.98], ['incheon', '인천', 126.71], ['gyeonggi', '경기(수원)', 127.01], ['chuncheon', '강원 영서(춘천)', 127.73], ['gangneung', '강원 영동(강릉)', 128.88],
    ['cheongju', '충북(청주)', 127.49], ['cheonan', '충남(천안)', 127.15], ['daejeon', '대전·세종', 127.38], ['jeonju', '전북(전주)', 127.15], ['gwangju', '광주', 126.85],
    ['mokpo', '전남(목포)', 126.39], ['daegu', '대구', 128.60], ['pohang', '경북(포항)', 129.36], ['andong', '경북 북부(안동)', 128.73], ['ulsan', '울산', 129.31],
    ['busan', '부산', 129.08], ['changwon', '경남(창원)', 128.68], ['jeju', '제주', 126.53]
  ];
  C.saju.strength = {
    label: { weak2: '신약', weak1: '약간 신약', mid: '중화', strong1: '약간 신강', strong2: '신강' },
    text: {
      weak2: '나를 돕는 기운이 많이 약한 편이에요. 혼자 버티기보다 사람과 배움의 도움을 받을 때 힘이 나요.',
      weak1: '나를 돕는 기운이 조금 약한 편이에요. 혼자 끌고 가기보다 함께할 때 결과가 좋아요.',
      mid: '나를 돕는 기운과 밖으로 쓰는 기운이 고르게 섞인 편이에요. 상황에 맞춰 힘을 조절하기 쉬워요.',
      strong1: '나를 돕는 기운이 조금 강한 편이에요. 내 생각대로 밀고 나가는 힘이 있어요.',
      strong2: '나를 돕는 기운이 많이 강한 편이에요. 주관이 뚜렷해서, 힘을 밖으로 쓰고 나누는 일이 잘 맞아요.'
    },
    check: { deukryeong: ['득령', '태어난 달이 나를 도와요'], deukji: ['득지', '날짜 기둥의 지지가 나를 도와요'], deukse: ['득세', '다른 천간에 나를 돕는 글자가 있어요'] },
    note: '지지 속에 숨은 기운(지장간)과 태어난 달의 기운(월령)을 반영한 세기예요.'
  };
  C.algoVersion = 'FIL-2026.12.28-v22';
})();

/* v12.46: 유형 궁합표 다시 정리 — 회사 지문 리포트 유형 키워드에서 '서로 채워 주는 성질'(찰떡)과 '부딪히기 쉬운 성질'을 근거로 정함 (회사 검수 전 초안)
 * 이 표는 궁합 점수 · 궁합 질문 점수 · '나랑 잘 맞는 사람' · 찰떡 별명 카드에 모두 쓰여요. 이유 문장은 C.compatWhy */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.types) return;
  const T = Object.fromEntries(C.types.map(t => [t.id, t]));
  const pair = {
    stable: [['emotional', 'passionate'], 'observant'],
    research: [['practical', 'relational'], 'stable'],
    emotional: [['stable', 'practical'], 'observant'],
    observant: [['relational', 'practical'], 'emotional'],
    relational: [['observant', 'passionate'], 'practical'],
    practical: [['research', 'observant'], 'relational'],
    passionate: [['stable', 'relational'], 'practical']
  };
  Object.entries(pair).forEach(([id, [m, c]]) => { if (T[id]) { T[id].match = m; T[id].clash = c; } });
  /* 이유: 'a|b'(알파벳순) → 근거 키워드에서 나온 한 줄 */
  C.compatWhy = {
    'emotional|stable': '감성형의 공감이 안정형의 아껴 둔 마음을 열어 주고, 안정형의 꾸준함이 흔들리는 감성형을 붙잡아 줘요.',
    'passionate|stable': '열정형이 표현과 새 시작을 맡고, 안정형이 끝까지 지키는 힘으로 마무리해 줘요.',
    'observant|stable': '익숙한 걸 지키려는 안정형과 새로운 걸 찾는 관찰형이라, 속도와 방향이 자주 엇갈려요.',
    'practical|research': '연구형의 영감과 큰 그림을 현실형이 바로 실행으로 옮겨 줘요.',
    'relational|research': '연구형의 부드러운 생각을 관계형이 사람들과 이어서 현실로 넓혀 줘요.',
    'research|stable': '이상을 그리는 연구형과 현실의 안정을 지키는 안정형이라, 기대하는 그림이 달라 부딪히기 쉬워요.',
    'emotional|practical': '분위기를 챙기는 감성형과 결론을 내는 현실형이라, 사람도 일도 놓치지 않는 짝이에요.',
    'emotional|observant': '분위기에 민감한 감성형에게, 관찰형의 날카로운 한마디가 상처로 남기 쉬워요.',
    'observant|relational': '관찰형이 먼저 발견한 것을 관계형이 사람들과 연결해 키워 줘요.',
    'observant|practical': '관찰형이 찾아낸 가능성을 현실형이 바로 결과로 만들어 줘요.',
    'passionate|relational': '열정형이 몰입해 만든 것을 관계형이 사람들에게 이어 주고 넓혀 줘요.',
    'practical|relational': '과정과 조율을 중시하는 관계형과 결과와 속도를 중시하는 현실형이라, 일하는 순서에서 부딪히기 쉬워요.',
    'passionate|practical': '하고 싶은 것에 몰입하는 열정형과 쓸모를 먼저 따지는 현실형이라, 우선순위가 자주 엇갈려요.'
  };
  C.algoVersion = 'FIL-2026.12.28-v23';
})();

/* v12.47: '나도 몰랐던 성향' 심층 분석 (요청서 3번)
 * 근거: 회사 지문 리포트 유형 자료의 강점·주의점(FIL_REPORT_REF) — 예) 감성형 주의점 "갈등 회피 때문에 자기 의견 표현이 약해질 수 있음" → 갈등 문장
 * 조립 규칙(app.js deepOf): 중심 유형(검지 전 왼손 엄지, 검지 후 네 손가락 중심) · 보조 유형 · 겉과 속 관계 · 유형 궁합표의 부딪히는 유형 · 타고난 지수 · 숨은 유형(검지)
 * 무료: 장점이 단점이 되는 순간 + 평소와 다른 모습(해결책은 잠금) / 유료: 7가지 질문 전부 + 해결책. 문장은 회사 검수 전 초안이에요. */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  C.deep = {"adult": {"stable": {"flip": "끝까지 버티는 힘이, 이미 아닌 일도 놓지 못하게 만드는 순간이 있어요.", "flipFix": "'여기까지 해 보고 다시 정하기'처럼 멈춤 기준을 미리 정해 두세요.", "when": "갑자기 계획이 바뀌거나 내 방식이 무시당할 때", "alt": "말없이 고집을 지키는 단단한 모습", "conflict": "서운한 걸 말하지 않고 쌓아 두다가, 한꺼번에 선을 긋는 일이 반복되기 쉬워요.", "conflictFix": "작게 서운할 때 바로 한 문장으로 말하면 관계가 오래 가요.", "stress": "겉으로는 괜찮다며 버티지만, 속으로 감정을 누르다 한꺼번에 지쳐요.", "stressFix": "버티는 대신 쉬는 날을 일정에 먼저 넣어 두세요.", "avoid": "규칙 없이 자주 바뀌는 환경, 즉흥적인 결정을 계속 요구받는 자리", "pattern": "새로운 방식을 '나중에'로 미루다 기회를 놓치는 패턴", "patternFix": "새로운 시도는 작은 것 하나만, 기한을 정해 해 보세요.", "decide": "충분히 확인한 뒤 정하되, 마감일을 미리 정해 두면 가장 좋은 결정을 해요.", "hidden": "겉으로 드러내지 않을 뿐, 한번 정한 걸 끝까지 지키려는 단단한 고집이 숨어 있어요."}, "research": {"flip": "큰 그림을 그리는 힘이, 막상 시작은 계속 미루게 만드는 순간이 있어요.", "flipFix": "생각이 70% 정리되면 일단 작은 버전부터 만들어 보세요.", "when": "하기 싫은 반복 일을 오래 해야 할 때", "alt": "혼자 생각에 깊이 빠져드는 모습", "conflict": "내 생각을 다 설명하지 않고 '알아주겠지' 하다 서운해지는 일이 반복되기 쉬워요.", "conflictFix": "머릿속 그림을 말이나 글로 한 번 꺼내 보여 주세요.", "stress": "영감이 막히면 의욕이 확 떨어지고, 혼자 동굴에 들어가요.", "stressFix": "막힐 땐 장소를 바꾸거나 전혀 다른 걸 잠깐 하면 흐름이 돌아와요.", "avoid": "똑같은 일을 정해진 방식대로만 반복해야 하는 자리", "pattern": "시작한 일이 여러 개 쌓이고 마무리가 늦어지는 패턴", "patternFix": "동시에 붙잡는 일을 3개 이하로 정해 두세요.", "decide": "마음이 끌리는 방향을 먼저 정하고, 실행 계획은 작게 쪼개요.", "hidden": "겉으론 차분해 보여도, 남들이 생각 못 한 걸 떠올리는 몽상가 기질이 숨어 있어요."}, "emotional": {"flip": "상대 마음을 잘 읽는 힘이, 내 마음은 뒤로 미루게 만드는 순간이 있어요.", "flipFix": "결정하기 전에 '나는 뭘 원하지?'를 먼저 한 번 물어보세요.", "when": "누군가 나를 평가하거나 분위기가 나빠질 때", "alt": "주변 분위기에 맞춰 조용히 양보하는 모습", "conflict": "갈등이 싫어 괜찮다고 넘기다가, 나중에 혼자 서운함이 커지는 일이 반복되기 쉬워요.", "conflictFix": "'나는 이게 좀 불편해'를 부드럽게 말하면 관계가 오히려 지켜져요.", "stress": "남의 한마디에 오래 마음이 흔들리고, 집중이 잘 안 돼요.", "stressFix": "나를 지지해 주는 사람 한 명과 이야기하면 금방 회복돼요.", "avoid": "늘 평가받고 비교당하는 경쟁적인 분위기", "pattern": "거절을 못 해 내 일이 밀리는 패턴", "patternFix": "바로 대답하지 말고 '생각해 보고 알려 줄게'로 시간을 버세요.", "decide": "믿는 사람의 의견을 듣되, 마지막 결정은 내 마음에 맞춰요.", "hidden": "맞춰 주는 듯해도, 속으로는 내 감정을 알아봐 주길 바라는 마음이 커요."}, "observant": {"flip": "남들이 못 보는 걸 보는 힘이, '내 생각이 맞다'는 확신으로 굳어지는 순간이 있어요.", "flipFix": "결론을 말하기 전에 상대의 생각을 먼저 한 번 물어보세요.", "when": "내 관점을 이해받지 못한다고 느낄 때", "alt": "한발 물러서 날카롭게 지켜보는 모습", "conflict": "도와주려던 개입이 상대에겐 간섭이나 통제로 느껴지는 일이 반복되기 쉬워요.", "conflictFix": "도움을 주기 전에 '도와줄까?'라고 먼저 물어보세요.", "stress": "혼자 생각이 많아지고, 주변과 거리를 두며 말이 날카로워져요.", "stressFix": "생각을 종이에 적어 정리하면, 마음과 말이 함께 차분해져요.", "avoid": "정해진 방식만 따르라고 하고 의견을 낼 수 없는 자리", "pattern": "더 나은 방법이 보이면 방향을 자주 바꾸는 패턴", "patternFix": "방향을 바꾸기 전에 지금 것을 한 단계만 마무리하세요.", "decide": "스스로 확인한 근거로 정하고, 정한 뒤엔 한동안 밀고 가요.", "hidden": "조용해 보여도, 주변 사람을 지키고 이끌려는 리더 기질이 숨어 있어요."}, "relational": {"flip": "모두를 이어 주는 힘이, 정작 내 입장은 흐려지게 만드는 순간이 있어요.", "flipFix": "의견을 모으기 전에 내 생각 한 줄을 먼저 적어 두세요.", "when": "선택지가 너무 많거나 양쪽 다 서운하지 않게 해야 할 때", "alt": "상황마다 다르게 맞춰 주는 유연한 모습", "conflict": "사람마다 맞춰 주다 보니 '그때그때 다르다'는 오해를 받는 일이 반복되기 쉬워요.", "conflictFix": "사람이 바뀌어도 지키는 내 기준 하나를 정해 두세요.", "stress": "중재하느라 기운이 빠지고, 결정을 계속 미루게 돼요.", "stressFix": "남의 일에서 한발 빠지는 시간을 정해 두면 기운이 돌아와요.", "avoid": "늘 편을 갈라야 하거나 갈등 한가운데 서야 하는 자리", "pattern": "결정을 미루다 시간에 쫓겨 정하는 패턴", "patternFix": "선택지를 2개로 줄이고 마감 시간을 정한 뒤 고르세요.", "decide": "선택지를 두 개로 좁힌 뒤, 내 기준 하나로 골라요.", "hidden": "두루 맞춰 주는 듯해도, 흩어진 것을 엮어 새 판을 짜는 기획력이 숨어 있어요."}, "practical": {"flip": "빠르게 해결하는 힘이, 꼼꼼히 봐야 할 것을 건너뛰게 만드는 순간이 있어요.", "flipFix": "중요한 일은 끝내기 전 5분만 점검 시간을 가져 보세요.", "when": "일이 느리게 흘러가거나 결과가 안 보일 때", "alt": "답답함을 참지 못하고 바로 나서는 모습", "conflict": "결론부터 말하는 화법이 상대에겐 차갑게 들리는 일이 반복되기 쉬워요.", "conflictFix": "결론 앞에 '네 말도 맞아' 한마디를 붙여 보세요.", "stress": "결과가 안 나오면 조급해지고, 말과 행동이 빨라져요.", "stressFix": "오늘 끝낼 수 있는 작은 일 하나를 끝내면 마음이 정리돼요.", "avoid": "결과 없이 회의와 절차만 길게 이어지는 자리", "pattern": "당장의 결과를 위해 긴 계획을 뒤로 미루는 패턴", "patternFix": "한 달에 한 번, 1년 뒤 그림을 점검하는 시간을 가져 보세요.", "decide": "빨리 정하되, 중요한 일은 하루만 묵혔다 확정해요.", "hidden": "현실적인 겉모습 뒤에, 사람들을 실제로 도우려는 책임감이 숨어 있어요."}, "passionate": {"flip": "강한 몰입이, 다른 중요한 것들을 놓치게 만드는 순간이 있어요.", "flipFix": "빠져들기 전에 꼭 챙길 것 3가지를 먼저 적어 두세요.", "when": "관심 없는 일을 억지로 해야 할 때", "alt": "꽂힌 것에 완전히 빠져드는 뜨거운 모습", "conflict": "인정받고 싶은 마음이 커서, 반응이 없을 때 쉽게 서운해지는 일이 반복되기 쉬워요.", "conflictFix": "기대하는 반응을 먼저 말로 부탁해 보세요. 생각보다 쉽게 채워져요.", "stress": "흥미가 꺼지면 에너지가 확 떨어지고, 감정 기복이 커져요.", "stressFix": "좋아하는 일을 짧게라도 하면 에너지가 다시 차올라요.", "avoid": "표현이 막히고 똑같은 일만 반복되는 자리", "pattern": "몰입했다가 지쳐서 한동안 손을 놓는 패턴", "patternFix": "몰입하는 일에도 쉬는 날을 미리 정해 두세요.", "decide": "설레는 쪽을 고르되, 끝까지 할 수 있는지 한 번 더 물어봐요.", "hidden": "밝아 보여도, 내가 만든 걸 인정받고 싶은 마음이 강한 원동력으로 숨어 있어요."}}, "child": {"stable": {"flip": "끝까지 하려는 힘이, 바꿔야 할 때도 고집으로 나오는 순간이 있어요.", "flipFix": "'이번엔 여기까지'를 함께 정해 주세요.", "when": "계획이 갑자기 바뀌거나 재촉받을 때", "alt": "말없이 버티며 고집을 지키는 모습", "conflict": "속상해도 말하지 않고 참다가, 한꺼번에 터지는 일이 반복되기 쉬워요.", "conflictFix": "'아까 속상했어?'라고 먼저 물어봐 주세요.", "stress": "괜찮은 척 참다가 갑자기 짜증으로 터지기도 해요.", "stressFix": "조용히 쉴 시간과 공간을 주세요.", "avoid": "예고 없이 일정이 자주 바뀌는 환경", "pattern": "새로운 걸 '싫어'로 먼저 거절하는 패턴", "patternFix": "새로운 일은 미리 알려 주고, 작게 한 번 해 보게 해 주세요.", "decide": "고를 시간을 충분히 주고, 마감은 미리 알려 주세요.", "hidden": "조용해 보여도 스스로 정한 약속은 끝까지 지키는 단단함이 있어요."}, "research": {"flip": "상상하는 힘이, 해야 할 일을 자꾸 미루게 만드는 순간이 있어요.", "flipFix": "할 일을 아주 작게 쪼개 첫 단계만 같이 해 주세요.", "when": "재미없는 반복 숙제를 오래 해야 할 때", "alt": "혼자 상상에 깊이 빠지는 모습", "conflict": "생각을 말로 다 하지 않아서, 친구가 오해하는 일이 반복되기 쉬워요.", "conflictFix": "'너는 어떻게 생각했어?'라고 끝까지 들어 주세요.", "stress": "흥미가 꺼지면 멍해지고 혼자 있으려 해요.", "stressFix": "좋아하는 것으로 잠깐 기분을 바꿔 주세요.", "avoid": "똑같은 걸 정해진 방식대로만 반복하는 환경", "pattern": "시작은 많은데 마무리가 늦어지는 패턴", "patternFix": "하나를 끝내면 다음 걸 시작하는 규칙을 함께 정해 주세요.", "decide": "아이가 끌리는 걸 고르게 하고, 실행은 같이 쪼개 주세요.", "hidden": "조용해 보여도 남다른 상상을 하는 꿈꾸는 힘이 있어요."}, "emotional": {"flip": "친구 마음을 잘 읽는 힘이, 자기 마음은 참게 만드는 순간이 있어요.", "flipFix": "'너는 뭐가 하고 싶어?'를 자주 물어봐 주세요.", "when": "꾸중을 듣거나 분위기가 나빠질 때", "alt": "분위기에 맞춰 조용히 양보하는 모습", "conflict": "싫다고 말하지 못하고 맞춰 주다 혼자 속상해지는 일이 반복되기 쉬워요.", "conflictFix": "'싫어'라고 말해도 괜찮다고 알려 주세요.", "stress": "한마디에 오래 마음이 흔들리고, 집중이 잘 안 돼요.", "stressFix": "안아 주거나 마음을 먼저 알아주면 금방 회복돼요.", "avoid": "늘 비교당하고 평가받는 분위기", "pattern": "거절을 못 해 친구 부탁을 다 들어주는 패턴", "patternFix": "거절하는 말 한 문장을 같이 연습해 보세요.", "decide": "아이 마음을 먼저 묻고, 스스로 고를 때까지 기다려 주세요.", "hidden": "맞춰 주는 듯해도, 자기 마음을 알아봐 주길 바라는 마음이 커요."}, "observant": {"flip": "잘 알아채는 힘이, '내 말이 맞아' 고집으로 굳는 순간이 있어요.", "flipFix": "아이 생각을 먼저 인정해 준 뒤 다른 방법도 보여 주세요.", "when": "자기 생각을 몰라준다고 느낄 때", "alt": "한발 물러서 지켜보는 모습", "conflict": "친구를 챙기려던 말이 간섭처럼 들리는 일이 반복되기 쉬워요.", "conflictFix": "'도와줄까?'라고 먼저 묻는 법을 알려 주세요.", "stress": "말수가 줄고 혼자 생각에 빠져요.", "stressFix": "그림이나 글로 생각을 꺼내게 도와주세요.", "avoid": "질문을 못 하게 하고 정해진 답만 요구하는 환경", "pattern": "관심이 자주 바뀌어 하나를 오래 못 하는 패턴", "patternFix": "바꾸기 전에 지금 것을 한 단계만 마무리하게 해 주세요.", "decide": "왜 그렇게 골랐는지 이유를 말해 보게 해 주세요.", "hidden": "조용해 보여도 친구를 지키려는 리더 기질이 있어요."}, "relational": {"flip": "모두와 잘 지내는 힘이, 자기 생각은 흐려지게 만드는 순간이 있어요.", "flipFix": "'너는 어떤 게 좋아?'를 먼저 물어봐 주세요.", "when": "고를 게 너무 많거나 친구들 의견이 갈릴 때", "alt": "상황마다 다르게 맞춰 주는 모습", "conflict": "친구마다 맞춰 주다 보니 '누구 편이야?' 소리를 듣는 일이 반복되기 쉬워요.", "conflictFix": "친구가 달라도 지키는 자기 기준을 함께 정해 주세요.", "stress": "여기저기 맞추다 지쳐서 결정을 못 해요.", "stressFix": "선택지를 두 개로 줄여 주세요.", "avoid": "늘 편을 갈라야 하는 분위기", "pattern": "고르지 못하고 계속 미루는 패턴", "patternFix": "고를 시간을 정해 주고, 고른 걸 칭찬해 주세요.", "decide": "두 가지 중 하나를 고르게 해 주세요.", "hidden": "두루 잘 지내는 듯해도, 친구들을 엮어 새 놀이를 만드는 기획력이 있어요."}, "practical": {"flip": "빨리 해내는 힘이, 꼼꼼히 볼 걸 건너뛰게 만드는 순간이 있어요.", "flipFix": "끝낸 뒤 한 번만 같이 확인하는 습관을 만들어 주세요.", "when": "기다려야 하거나 결과가 안 보일 때", "alt": "답답해서 바로 나서는 모습", "conflict": "하고 싶은 말을 바로 해서 친구가 서운해하는 일이 반복되기 쉬워요.", "conflictFix": "말하기 전에 친구 마음을 한 번 생각해 보게 해 주세요.", "stress": "결과가 안 나오면 짜증이 늘고 서둘러요.", "stressFix": "작은 일 하나를 끝내게 해서 성취감을 주세요.", "avoid": "설명만 길고 직접 해 볼 수 없는 환경", "pattern": "빨리 끝내려다 실수가 생기는 패턴", "patternFix": "속도보다 마무리를 칭찬해 주세요.", "decide": "빨리 고른 걸 존중하되, 한 번만 다시 확인하게 해 주세요.", "hidden": "야무져 보여도, 사람들을 실제로 도우려는 따뜻한 책임감이 있어요."}, "passionate": {"flip": "꽂히는 힘이, 다른 할 일을 잊게 만드는 순간이 있어요.", "flipFix": "좋아하는 걸 하기 전에 꼭 할 일 하나를 먼저 정해 주세요.", "when": "관심 없는 일을 억지로 해야 할 때", "alt": "꽂힌 것에 완전히 빠져드는 모습", "conflict": "칭찬받고 싶은 마음이 커서, 반응이 없으면 쉽게 서운해하는 일이 반복되기 쉬워요.", "conflictFix": "결과보다 과정을 구체적으로 칭찬해 주세요.", "stress": "흥미가 꺼지면 기운이 확 떨어지고 감정이 크게 오르내려요.", "stressFix": "좋아하는 걸 짧게라도 하게 해 주면 금방 회복돼요.", "avoid": "표현을 막고 똑같은 것만 반복하는 환경", "pattern": "몰입했다 지쳐서 한동안 손을 놓는 패턴", "patternFix": "좋아하는 일에도 쉬는 시간을 정해 주세요.", "decide": "설레는 걸 고르게 하고, 끝까지 하는 법을 함께 연습해 주세요.", "hidden": "밝아 보여도, 자기가 만든 걸 인정받고 싶은 마음이 큰 힘이 돼요."}}};
  C.deepQ = {"adult": {"flip": "내 장점이 오히려 단점이 되는 순간은?", "shift": "나는 어떤 상황에서 평소와 다른 모습을 보일까?", "conflict": "인간관계에서 반복되는 갈등의 원인은?", "stress": "스트레스를 받을 때 나타나는 반응은?", "avoid": "나에게 맞지 않는 환경과 반복하기 쉬운 행동 패턴은?", "decide": "내 성향에 맞는 결정 방식은?", "hidden": "내가 미처 몰랐던 나의 성향은?"}, "child": {"flip": "아이의 장점이 오히려 단점이 되는 순간은?", "shift": "아이는 어떤 상황에서 평소와 다른 모습을 보일까?", "conflict": "친구 관계에서 반복되는 갈등의 원인은?", "stress": "아이가 스트레스를 받을 때 나타나는 반응은?", "avoid": "아이에게 맞지 않는 환경과 반복하기 쉬운 행동 패턴은?", "decide": "아이에게 맞는 선택 연습 방법은?", "hidden": "부모가 놓치기 쉬운 아이의 숨은 성향은?"}};
  C.deepFree = ['flip', 'shift'];
  /* 실제 이용 후기만 넣어요 (회사가 동의를 받은 후기). 비어 있으면 후기 목록은 숨겨요. 예) { name: '김○○', who: '30대 · 전부 다', text: '…', date: '2027-01-05' } */
  C.reviews = [];
  C.algoVersion = 'FIL-2026.12.29-v24';
})();
/* v12.47b: '평소와 다른 모습' 문장 — 압박받는 순간에 그 유형이 드러나는 모습으로 다듬음 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.deep) return;
  const A = { research: '혼자 생각에 빠져 연락이 뜸해지는 모습', observant: '한발 물러서 날카롭게 따지는 모습', relational: '이쪽저쪽 맞추느라 결정을 미루는 모습', practical: '답답함을 참지 못하고 직접 해치우는 모습', passionate: '감정이 확 올라와 말과 행동이 강해지는 모습' };
  const K = { research: '혼자 상상에 빠져 대답이 줄어드는 모습', observant: '한발 물러서 따져 묻는 모습', relational: '이쪽저쪽 맞추느라 못 고르는 모습', practical: '답답해서 바로 직접 해 버리는 모습', passionate: '감정이 확 올라와 크게 표현하는 모습' };
  Object.entries(A).forEach(([k, v]) => { C.deep.adult[k].alt = v; }); Object.entries(K).forEach(([k, v]) => { C.deep.child[k].alt = v; });
})();

/* =====================================================================
 * 2026-12-29 v12.48 — 완벽형 추가 (엄지·검지 모두 고를 수 있음) · 회사 검수 전 초안
 * 근거: 회사 유형 자료(완벽형 키워드 독립성·개인주의·자기 기준 / 강점 자기 기준·목표가 분명, 쉽게 포기하지 않음,
 *       독립적 판단, 완성도, 충분히 이해한 뒤 빠르고 정확하게 / 주의 고집, 다른 의견 수용, 완성도 부담, 시작 지연, 협업 경직성)
 * 7유형 표가 모두 8유형 표가 되도록 '완벽형 행'과 '완벽형 열'을 채움 → 엄지2+검지2 = 8⁴ = 4,096가지
 * ===================================================================== */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  const P = 'perfection', T = C.types.find(t => t.id === P); if (!T) return;
  C.activeTypes = ['stable', 'research', 'emotional', 'observant', 'relational', 'practical', 'perfection', 'passionate'];
  T.imageCrop = 'assets/fingerprints/perfection-diagram-crop.jpeg';
  T.inner = '내 기준을 쉽게 양보하지 않는 사람';
  T.match = ['relational', 'emotional']; T.clash = 'practical';
  T.rel = { close: '쉽게 기대지 않지만, 믿는 사람에겐 끝까지 책임을 다해요', conflict: '부딪히면 내 기준이 맞다는 생각에 쉽게 물러서지 않아요', tip: '내 방식을 말하기 전에 상대 방식을 한 번 먼저 물어보세요' };
  Object.assign(C.compatWhy || (C.compatWhy = {}), {
    'emotional|perfection': '감성형의 부드러운 배려가 완벽형의 긴장을 풀어 주고, 완벽형의 분명한 기준이 감성형의 고민을 정리해 줘요.',
    'perfection|relational': '완벽형이 기준과 완성도를 맡고, 관계형이 사람들과 조율해 일을 부드럽게 굴러가게 해 줘요.',
    'perfection|practical': '충분히 준비하고 시작하는 완벽형과 일단 해 보며 고치는 현실형이라, 일의 속도에서 부딪히기 쉬워요.'
  });
  const add = (o, v) => { if (o) o[P] = v; };
  const R = C.fingerRules;
  add(R.index.L2.text, '충분히 정리한 뒤에 정확하게 말해요.');
  add(R.index.R2.text, '내 기준에 맞는지 꼼꼼히 따져요.');
  add(R.tip.adult, '완벽해질 때까지 기다리지 말고 80%에서 먼저 시작해 보세요. 고칠 시간은 충분해요.');
  add(R.tip.child, '"여기까지 잘했어" 하고 중간 과정을 칭찬해 주세요. 완벽하지 않아도 괜찮다는 걸 알려 주세요.');
  add(R.story.trait.adult, '내 기준을 세우고 끝까지 완성해 내는 힘이 기본값이에요.');
  add(R.story.trait.child, '자기 기준을 세우고 끝까지 해내는 힘을 타고났어요.');
  add(R.story.add, '완성도');
  /* 8×8 표 채우기: row = 완벽형이 바깥 키(엄지 또는 왼손 검지)일 때, col = 완벽형이 안쪽 키일 때 */
  const fill = (tbl, row, col) => { if (!tbl) return; tbl[P] = Object.assign({}, row); Object.entries(col).forEach(([k, v]) => { if (k !== P && tbl[k]) tbl[k][P] = v; }); tbl[P][P] = col[P]; };
  /* 왼손: [엄지][검지] — 보이는 모습 + 말할 때 */
  fill(R.pair.left.adult, {
    stable: '혼자서도 척척 해내 보이고, 말도 확실한 것만 아껴서 해요.',
    research: '빈틈없어 보이는데, 말할 땐 떠오른 생각을 자유롭게 펼쳐 보여요.',
    emotional: '혼자서도 척척 해내 보이지만, 말할 땐 상대 기분을 먼저 살펴요.',
    observant: '혼자서도 잘해 보이고, 말할 땐 지켜보다가 핵심만 정확히 짚어요.',
    relational: '똑 부러져 보이지만, 말할 땐 여러 의견을 이어 붙여 정리해 줘요.',
    practical: '빈틈없어 보이고, 말도 돌려 말하지 않고 결론부터 해요.',
    passionate: '차분하고 빈틈없어 보이다가, 꽂힌 얘기엔 생생하게 열을 올려요.'
  }, {
    stable: '무덤덤해 보이는데, 말할 땐 충분히 정리한 뒤 정확하게 짚어서 꺼내요.',
    research: '여유로워 보이지만, 말은 머릿속에서 충분히 다듬은 뒤에 정확하게 꺼내요.',
    emotional: '잘 맞춰 주는 편이지만, 말할 땐 내 생각을 또렷하게 정리해서 전해요.',
    observant: '조용히 지켜보다가, 충분히 정리된 생각을 빈틈없이 꺼내요.',
    relational: '두루 잘 지내지만, 말할 땐 내 생각을 정확하게 정리해서 분명히 전해요.',
    practical: '쿨해 보이고, 말도 준비가 끝난 뒤에 정확하게 해요.',
    passionate: '에너지 넘쳐 보여도, 말은 충분히 정리한 뒤에 빈틈없이 꺼내요.',
    perfection: '겉도 말도 빈틈없어요. 충분히 정리된 말만, 정확하게 꺼내요.'
  });
  fill(R.pair.left.child, {
    stable: '혼자서도 척척 해 보이고, 말도 확실한 것만 아껴서 해요.',
    research: '야무져 보이는데, 말할 땐 엉뚱한 상상을 자유롭게 펼쳐요.',
    emotional: '혼자서도 척척 해 보이지만, 말할 땐 친구 기분을 먼저 살펴요.',
    observant: '야무져 보이고, 지켜보다가 핵심만 정확히 짚어 말해요.',
    relational: '똑 부러져 보이지만, 말할 땐 친구들 이야기를 잘 이어 줘요.',
    practical: '야무져 보이고, 말도 하고 싶은 걸 분명하게 해요.',
    passionate: '차분하고 야무져 보이다가, 좋아하는 얘기엔 신나게 말해요.'
  }, {
    stable: '차분해 보이는데, 말할 땐 생각을 다 정리한 뒤 또박또박 해요.',
    research: '느긋해 보이지만, 말은 머릿속에서 다듬은 뒤에 정확하게 해요.',
    emotional: '친구에게 잘 맞춰 주지만, 말할 땐 자기 생각을 또렷하게 말해요.',
    observant: '조용히 지켜보다가, 다 정리된 생각을 또박또박 말해요.',
    relational: '친구들과 두루 지내지만, 말할 땐 자기 생각을 분명히 말해요.',
    practical: '똑 부러져 보이고, 말도 준비가 끝난 뒤에 정확하게 해요.',
    passionate: '활발해 보여도, 말은 생각을 다 정리한 뒤에 또박또박 해요.',
    perfection: '겉도 말도 야무져요. 정리된 말만 또박또박 정확하게 해요.'
  });
  /* 오른손: [엄지][검지] — 타고난 성향 + 정할 때 */
  fill(R.pair.right.adult, {
    stable: '내 기준이 분명하고, 정할 땐 익숙하고 검증된 쪽을 골라요.',
    research: '기준이 분명하면서도, 정할 땐 마음이 끌리는 쪽을 따라가요.',
    emotional: '기준이 분명하지만, 정할 땐 주변 사람 마음까지 함께 따져요.',
    observant: '기준이 분명해서, 직접 보고 확인한 것만 믿고 정해요.',
    relational: '내 기준은 분명하지만, 정할 땐 모두에게 무리가 없는 쪽을 찾아요.',
    practical: '기준이 분명하고, 정할 땐 바로 써먹을 수 있는지를 봐요.',
    passionate: '평소엔 기준을 꼼꼼히 따지다가, 꽂히면 고민보다 먼저 움직여요.'
  }, {
    stable: '신중한 성향에, 정할 땐 내 기준에 맞는지까지 꼼꼼히 따져요.',
    research: '큰 그림을 품고 있지만, 정할 땐 내 기준에 맞는지 꼼꼼히 따져요.',
    emotional: '마음은 쉽게 흔들려도, 정할 땐 스스로 세운 기준으로 중심을 잡아요.',
    observant: '먼저 알아채고, 정할 땐 내 기준에 맞는지 하나하나 확인해요.',
    relational: '모두의 균형을 생각하지만, 정할 땐 내 기준을 먼저 세워요.',
    practical: '결과가 중요해서, 정할 땐 완성도까지 꼼꼼히 따져요.',
    passionate: '속은 뜨겁지만, 정할 땐 내 기준에 맞는지 차분히 따져요.',
    perfection: '타고난 성향도 결정 방식도 기준이 분명해요. 충분히 따져 본 뒤 정하면 끝까지 가요.'
  });
  fill(R.pair.right.child, {
    stable: '자기 기준이 분명하고, 고를 땐 익숙한 쪽을 골라요.',
    research: '기준이 분명하면서도, 고를 땐 마음이 끌리는 쪽을 따라가요.',
    emotional: '기준이 분명하지만, 고를 땐 친구 마음까지 함께 생각해요.',
    observant: '기준이 분명해서, 직접 보고 확인한 걸 믿고 골라요.',
    relational: '자기 기준은 분명하지만, 고를 땐 모두가 좋은 쪽을 찾아요.',
    practical: '기준이 분명하고, 고를 땐 바로 해 볼 수 있는지를 봐요.',
    passionate: '평소엔 꼼꼼히 따지다가, 꽂히면 고민보다 먼저 시작해요.'
  }, {
    stable: '신중한 성향에, 고를 땐 자기 기준에 맞는지 꼼꼼히 따져요.',
    research: '상상이 크지만, 고를 땐 자기 기준에 맞는지 꼼꼼히 봐요.',
    emotional: '마음은 쉽게 흔들려도, 고를 땐 자기 기준으로 중심을 잡아요.',
    observant: '먼저 알아채고, 고를 땐 자기 기준에 맞는지 하나하나 확인해요.',
    relational: '친구들 사이 균형을 생각하지만, 고를 땐 자기 기준을 먼저 세워요.',
    practical: '해내는 걸 좋아해서, 고를 땐 제대로 할 수 있는지까지 따져요.',
    passionate: '속은 뜨겁지만, 고를 땐 자기 기준에 맞는지 차분히 따져요.',
    perfection: '타고난 성향도 고르는 방식도 기준이 분명해요. 마음에 들 때까지 따져 보고 골라요.'
  });
  /* 말과 결정: [왼손 검지][오른손 검지] */
  fill(R.story.talk.adult, {
    stable: '충분히 정리한 뒤 말하고 검증된 쪽을 골라서, 실수가 거의 없는 사람이에요.',
    research: '말은 정확하게 다듬어 하지만 결정은 마음 끌리는 쪽으로 해서, 빈틈없어 보여도 의외로 감성적이에요.',
    emotional: '정확하게 말하면서도 결정할 땐 사람 마음을 챙겨서, 꼼꼼함과 배려를 함께 가졌어요.',
    observant: '정리된 말만 하고 확인한 근거로 정해서, 믿고 맡길 수 있는 사람이에요.',
    relational: '말은 정확하게, 결정은 모두가 함께할 수 있게 해서 일을 깔끔하게 마무리해요.',
    practical: '정확하게 말하고 쓸모 있는 쪽을 골라서, 일의 완성도가 높아요.',
    passionate: '말은 충분히 다듬어 하지만 꽂히면 바로 움직여서, 준비성과 추진력을 함께 가졌어요.'
  }, {
    stable: '말을 아끼고 기준에 맞는지 꼼꼼히 따져 정해서, 한번 정한 건 쉽게 바뀌지 않아요.',
    research: '생각은 넓게 펼치지만 결정은 내 기준으로 꼼꼼히 해서, 아이디어를 완성까지 끌고 가요.',
    emotional: '분위기를 살피며 말하지만 결정은 내 기준으로 해서, 부드러워 보여도 심지가 굳어요.',
    observant: '핵심만 짚고 기준에 맞는지 따져 정해서, 판단이 정확한 사람이에요.',
    relational: '의견을 두루 모으되 결정은 내 기준으로 해서, 휩쓸리지 않고 중심을 잡아요.',
    practical: '결론부터 말하고 완성도까지 따져 정해서, 결과물의 질이 높아요.',
    passionate: '말은 생생하게 하지만 결정은 꼼꼼하게 해서, 열정에 완성도까지 더해져요.',
    perfection: '말도 결정도 내 기준이 분명해서, 한번 맡은 일은 완성도 높게 끝까지 해내요.'
  });
  fill(R.story.talk.child, {
    stable: '생각을 다 정리한 뒤 말하고 익숙한 쪽을 골라서, 실수가 적은 아이예요.',
    research: '말은 또박또박 정확하게 하지만 고를 땐 마음 끌리는 쪽을 골라서, 야무져 보여도 상상력이 커요.',
    emotional: '또박또박 말하면서도 고를 땐 친구 마음을 챙겨서, 야무지고 다정한 아이예요.',
    observant: '정리된 말만 하고 직접 확인한 걸 골라서, 믿음직한 아이예요.',
    relational: '자기 생각은 분명히 말하고 고를 땐 모두를 생각해서, 친구들 사이를 잘 정리해요.',
    practical: '또박또박 말하고 바로 해 볼 수 있는 걸 골라서, 해야 할 일을 야무지게 끝내요.',
    passionate: '말은 다 정리한 뒤에 하지만 꽂히면 바로 시작해서, 준비성과 추진력을 함께 가졌어요.'
  }, {
    stable: '말을 아끼고 마음에 들 때까지 따져 골라서, 한번 고른 건 오래 지켜요.',
    research: '상상은 넓게 펼치지만 고를 땐 꼼꼼하게 따져서, 상상한 걸 끝까지 만들어 내요.',
    emotional: '분위기를 살피며 말하지만 고를 땐 자기 기준이 있어서, 순해 보여도 심지가 굳어요.',
    observant: '핵심만 말하고 꼼꼼히 따져 골라서, 판단이 정확한 아이예요.',
    relational: '친구들 의견을 모으면서도 고를 땐 자기 기준이 있어서, 휩쓸리지 않아요.',
    practical: '분명하게 말하고 제대로 할 수 있는 걸 골라서, 해낸 결과가 야무져요.',
    passionate: '말은 생생하게 하지만 고를 땐 꼼꼼하게 따져서, 열정에 꼼꼼함까지 갖췄어요.',
    perfection: '말도 고르는 것도 자기 기준이 분명해서, 한번 시작한 건 꼼꼼하게 끝까지 해요.'
  });
  const H = C.hashtags;
  if (H) {
    add(H.core.adult, '#내기준확실'); add(H.core.child, '#야무진완주');
    fill(H.talk, { stable: '#실수제로', research: '#빈틈속감성', emotional: '#꼼꼼한배려', observant: '#믿고맡기는사람', relational: '#깔끔한마무리', practical: '#완성도장인', passionate: '#준비된추진력' },
      { stable: '#한번정하면확실', research: '#아이디어를완성으로', emotional: '#부드러운심지', observant: '#정확한판단', relational: '#휩쓸리지않는중심', practical: '#퀄리티로증명', passionate: '#열정에완성도', perfection: '#끝까지완성' });
  }
  if (C.survey && C.survey.typeQ) add(C.survey.typeQ, { lead: ['일을 맡으면?', '내 방식대로 끝까지 해', '정해진 방식에 맞춰 해'], express: ['마음에 안 드는 게 있으면?', '바로 짚어서 말해', '정리해 뒀다가 말해'], pace: ['새 일을 시작할 땐?', '일단 시작하고 맞춰 가', '준비가 끝나야 시작해'] });
  if (C.hits) {
    add(C.hits.adult, ['일을 맡으면 대충은 못 넘기고 끝까지 다듬죠?', '남이 해 놓은 걸 보면 고칠 점부터 눈에 들어오죠?', '완벽하게 준비될 때까지 시작을 미룬 적 있죠?', '혼자 하는 게 오히려 편하고 빠르다고 느끼죠?', '남들이 괜찮다 해도 내 기준에 안 맞으면 마음이 안 놓이죠?']);
    add(C.hits.child, ['마음에 들 때까지 지우고 다시 하죠?', '자기 방식대로 하고 싶어서 도와주는 걸 싫어할 때가 있죠?', '틀릴까 봐 처음 하는 건 망설이죠?', '정리하고 준비하는 걸 꼼꼼하게 하죠?', '한번 하기로 한 건 끝까지 해내려고 하죠?']);
  }
  if (C.earn && C.earn.scores) add(C.earn.scores, [70, 94, 72, 66, 50]);
  if (C.mirror) { add(C.mirror.adult, { seen: '빈틈없고 혼자서도 척척 해내는 사람', real: '사실은 잘하고 싶은 마음만큼 스스로에게 엄격한 사람' }); add(C.mirror.child, { seen: '야무지고 똑 부러진 아이', real: '잘하고 싶은 마음이 커서 실수에 마음 졸이는 아이' }); }
  if (C.habits) { add(C.habits.adult, ['대충은 못 넘기고 끝까지 다듬어요', '남에게 맡기기보다 직접 하는 게 편해요', '준비가 끝나야 마음 놓고 시작해요']); add(C.habits.child, ['마음에 들 때까지 다시 해요', '자기 방식대로 하고 싶어 해요', '한번 시작한 건 끝까지 하려고 해요']); }
  if (C.fusion && C.fusion.type) add(C.fusion.type, { dir: 'in', word: '내 기준으로 끝까지 완성하는', use: '미뤄 둔 일을 80%에서 먼저 마무리해 보세요', care: '완벽을 기다리다 시작이 늦어지지 않게 하세요' });
  if (C.parenting) add(C.parenting, { explain: '목표와 "여기까지면 잘한 거야" 기준을 먼저 알려 주면 마음 편히 시작해요.', scold: '결과를 지적하기보다, 잘한 부분을 먼저 말하고 고칠 점은 하나만 짚어 주세요.', upset: '마음에 안 들어 속상해할 땐 "이만큼도 충분히 잘했어" 하고 과정을 인정해 주세요.', play: '그리기, 조립, 퍼즐처럼 스스로 완성해 보는 놀이', diff: '엄마·아빠가 빠른 편이라면, 아이가 끝까지 해 볼 시간을 넉넉히 주세요.' });
  if (C.voice) { add(C.voice.adult, ['내 기준으로 끝까지 완성해 내는 힘', '완벽을 기다리다 시작이 늦어질 수 있어요']); add(C.voice.child, ['한번 시작한 걸 꼼꼼하게 끝내는 힘', '마음에 안 들면 쉽게 속상해할 수 있어요']); }
  if (C.birthNumMix && C.birthNumMix.type) add(C.birthNumMix.type, '내 기준으로 끝까지 완성하는');
  if (C.birthNumMixChild && C.birthNumMixChild.type) add(C.birthNumMixChild.type, '끝까지 꼼꼼히 해내는');
  if (C.birthNumCard && C.birthNumCard.fpHalf) { add(C.birthNumCard.fpHalf.adult, '내 기준대로 끝까지 해내고'); add(C.birthNumCard.fpHalf.child, '마음에 들 때까지 꼼꼼히 하고'); }
  if (C.integrate) { add(C.integrate.map.fp, ['center', 'careful', 'result']); add(C.integrate.fpBasis, '독립성 · 자기 기준 · 완성도'); }
  if (C.deep) {
    add(C.deep.adult, { flip: '완성도를 높이는 힘이, 시작 자체를 늦추게 만드는 순간이 있어요.', flipFix: '"80%면 일단 시작"이라는 기준을 미리 정해 두세요. 고칠 시간은 시작한 뒤에도 충분해요.', when: '내 기준에 못 미치는 결과를 그대로 넘겨야 할 때', alt: '말수가 줄고 혼자 끝까지 붙잡고 고치는 모습', conflict: '내 방식이 맞다고 느끼면 다른 의견을 받아들이기 어려워서, 함께하는 사람이 답답해하는 일이 반복되기 쉬워요.', conflictFix: '내 기준을 말하기 전에 "네 방식은 어때?" 한 번만 먼저 물어보세요.', stress: '기준에 못 미치면 스스로를 몰아붙이고, 혼자 다 떠안으려 해요.', stressFix: '오늘 할 일에 "여기까지면 충분" 선을 그어 두면 마음이 한결 가벼워져요.', avoid: '기준 없이 대충 넘어가거나, 내 방식이 전혀 허락되지 않는 자리', pattern: '더 완벽하게 하려고 마감 직전까지 붙잡고 있는 패턴', patternFix: '마감 하루 전을 나만의 마감으로 정해 두세요.', decide: '충분히 이해한 뒤 정하되, 고민 기한을 미리 정해 두면 더 빠르고 정확해져요.', hidden: '빈틈없어 보이는 모습 뒤에, 믿고 맡겨 준 사람을 실망시키고 싶지 않은 마음이 숨어 있어요.' });
    add(C.deep.child, { flip: '꼼꼼하게 하려는 힘이, 시작을 미루게 만드는 순간이 있어요.', flipFix: '"완벽하지 않아도 괜찮아, 일단 해 보자" 하고 시작을 도와주세요.', when: '마음에 들게 안 될 때나 정해진 방식대로만 해야 할 때', alt: '속상해서 처음부터 다시 하겠다고 고집하는 모습', conflict: '자기 방식대로 하고 싶어서 친구와 놀이 규칙으로 부딪히는 일이 반복되기 쉬워요.', conflictFix: '친구 방식으로 한 번, 내 방식으로 한 번 번갈아 해 보게 해 주세요.', stress: '잘 안 되면 스스로에게 속상해하고 "안 할래" 하며 멈춰요.', stressFix: '결과보다 끝까지 해 본 과정을 구체적으로 칭찬해 주세요.', avoid: '대충 빨리 끝내라고 재촉받는 환경', pattern: '틀릴까 봐 새로운 걸 시작하지 않으려는 패턴', patternFix: '틀려도 괜찮은 작은 도전을 자주 하게 해 주세요.', decide: '충분히 살펴볼 시간을 주되, "10분 뒤에 정하자"처럼 기한을 알려 주세요.', hidden: '야무져 보여도, 잘하고 싶은 마음만큼 실수를 걱정하는 여린 마음이 있어요.' });
  }
  C.algoVersion = 'FIL-2026.12.29-v25';
})();

/* =====================================================================
 * 2026-12-29 v12.49 — 추가 개선 요청 반영 (회사 검수 전 초안)
 * 1) 세 가지 분석의 역할 설명  2) 결과 메뉴 이름·설명  3) 구성기학 달 흐름 구분(힘이 실리는 달 / 쉬어 갈 달)
 * 4) 결제 후 다음 단계 안내  5) 전문가 대면 지문검사 안내(신청 화면 하나로 통합)
 * ===================================================================== */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  /* 첫 화면 · 무료 결과에서 쓰는 '세 가지 분석이 하는 일' */
  C.analysisRoles = {
    title: '세 가지 분석, 이렇게 연결돼요',
    items: [
      { id: 'fp', icon: '🖐', name: '지문 분석', tag: '중심', basis: '내 손끝 무늬', adult: '지문 유형으로 타고난 성향 · 강점 · 주의할 점을 봐요. 평생 바뀌지 않는 나의 바탕이에요.', child: '지문 유형으로 아이의 타고난 기질 · 강점 · 살펴 줄 점을 봐요. 평생 바뀌지 않는 바탕이에요.' },
      { id: 'saju', icon: '✨', name: '사주', tag: '생년월일·시간', basis: '태어난 날의 기운', adult: '태어난 순간의 기운(오행) 균형과 2027년 흐름을 봐요.', child: '태어난 순간의 기운(오행)이 어떻게 균형을 이루는지 봐요.' },
      { id: 'star', icon: '🌟', name: '구성기학', tag: '생년월일', basis: '태어난 해·달의 별', adult: '태어난 해와 달의 별로 성향을 한 번 더 비춰 보고, 올해 내 별이 놓인 자리를 봐요.', child: '태어난 해와 달의 별로 아이의 모습을 한 번 더 비춰 봐요.' },
      { id: 'mix', icon: '🔗', name: '종합 분석', tag: '세 가지 연결', basis: '지문 + 사주 + 구성기학', adult: '세 가지가 함께 가리키는 키워드를 찾아 하나의 이야기로 연결해요.', child: '세 가지가 함께 가리키는 키워드를 찾아 아이를 한 문장으로 정리해요.' }
    ],
    note: '지문이 중심이고, 사주·구성기학은 생년월일로 보는 보조 관점이에요. 서로 다른 체계라 점수를 섞지 않고, 같은 말을 하는 부분을 찾아 연결해요.'
  };
  /* 결과 메뉴: 이름과 '여기서 볼 수 있는 것' */
  C.resultMenu = {
    sum: { name: '종합 분석', icon: '🔗', desc: '지문·사주·구성기학을 연결한 통합 해석' },
    detail: { name: '지문 상세분석', icon: '🖐', desc: '엄지·검지 4개로 본 지문 유형과 성향 심층 분석' },
    saju: { name: '사주 상세분석', icon: '✨', desc: '생년월일로 본 타고난 기운과 2027년 흐름' },
    star: { name: '구성기학 분석', icon: '🌟', desc: '태어난 해·달의 별과 올해 달마다의 흐름' },
    manual: { name: '내 사용설명서', childName: '우리 아이 사용설명서', icon: '📘', desc: '겉과 속, 관계에서 나오는 나의 모습', childDesc: '아이의 겉과 속, 양육 사용설명서' },
    radar: { name: '타고난 지수', childName: '타고난 힘', icon: '📊', desc: '인복·연애·사업·멘탈·촉 5가지 지수', childDesc: '호기심·지구력 등 6가지 힘' },
    earn: { name: '일·돈', icon: '💰', desc: '돈 버는 스타일과 맞는 일' },
    compat: { name: '궁합', icon: '💞', desc: '연인·가족·친구와 지문 궁합', childDesc: '엄마·아빠와 지문 궁합' },
    offline: { name: '대면검사 신청', icon: '🧑‍🏫', desc: '전문가가 열 손가락을 직접 보는 정식 검사' }
  };
  /* 구성기학: 내 별이 놓인 자리로 본 달의 결 — 구성기학에서 흔히 쓰는 운기 흐름(남=드러남, 서북=충실, 동·동남=발전, 북=쉼, 가운데=정리, 동북=전환)을 따름 */
  C.kyusei.mood = {
    up: ['s', 'nw', 'e', 'se'], care: ['n', 'center', 'ne'],
    label: { up: '힘이 실리는 달', care: '쉬어 가며 조심할 달' },
    basis: '구성기학에서 흔히 쓰는 운기 흐름을 따랐어요. 내 별이 남·서북·동·동남 자리에 들면 힘이 실리는 달, 북·가운데·동북 자리에 들면 쉬어 가며 조심할 달로 봐요.'
  };
  /* 무료 결과 '2027년 흐름 미리보기' 슬라이드 */
  C.flowTeaser = {
    eyebrow: '지문 + 생년월일',
    title: '{year}년, {who}의 흐름 미리보기',
    lead: '지문은 바뀌지 않는 바탕이고, 사주와 별은 해마다 바뀌는 흐름이에요. 같은 사람이라도 언제 밀고 언제 쉬어야 할지가 달라요.',
    free: ['지문 대표 성향 · 강점 · 주의점', '사주 여덟 글자와 오행 균형', '태어난 해·달의 별', '{year}년 한 줄 키워드'],
    paid: ['{year}년 12달 흐름 전부', '조심할 시기와 대처 방법', '힘이 실리는 시기 활용법', '지문 × 사주 × 별 종합 해석'],
    noBirth: { title: '생년월일만 넣으면\n흐름까지 같이 볼 수 있어요', lead: '지문으로 타고난 성향을 봤다면, 생년월일로는 사주와 나의 별(구성기학)을 봐요. 무료로 세 가지가 어떻게 연결되는지 보여 드려요.' }
  };
  /* 결제 후 다음 단계 안내 */
  C.paidNext = {
    index: {
      title: '결제 완료! 이제 검지 2개만 더 확인해요',
      why: '엄지는 보이는 나와 타고난 나를 보여 줘요. 검지는 말하는 방식과 결정하는 방식을 보여 줘서, 엄지만으로는 안 보이던 숨은 모습이 드러나요.',
      get: ['엄지·검지 4개로 본 지문 상세분석', '장점이 단점이 되는 순간과 해결 방법 7가지', '겉과 속, 말과 결정 방식', '검지로 본 숨은 나와 타고난 지수 재계산'],
      steps: ['엄지 2개 확인', '검지 2개 확인', '상세분석 열림']
    },
    journey: {
      title: '{who}의 분석 단계',
      sub: '단계를 하나씩 더할 때마다 새로운 모습이 보여요.',
      steps: [
        { id: 'thumb', name: '엄지로 본 대표 성향', get: '별명 · 대표 성향 · 강점과 주의점' },
        { id: 'index', name: '지문 상세분석', get: '검지까지 본 숨은 나 · 해결 방법 7가지' },
        { id: 'birth', name: '사주·구성기학 2027 흐름', get: '12달 흐름 · 조심할 시기 · 힘이 실리는 시기' },
        { id: 'mix', name: '종합 분석', get: '지문·사주·구성기학이 함께 가리키는 나' },
        { id: 'offline', name: '전문가 대면 지문검사', get: '열 손가락 전체를 전문가가 직접 판독' }
      ]
    }
  };
  /* 전문가 대면 지문검사 안내 — 대괄호 [ ]가 남은 항목은 화면에 나오지 않아요. 회사 기준으로 채워 주세요 */
  C.offlineGuide = {
    title: '전문가 대면 지문검사',
    lead: '셀프 체크는 내가 고른 엄지·검지로 보는 참고 결과예요. 대면 지문검사에서는 전문가가 열 손가락을 직접 보고 1:1로 결과를 풀어 드려요.',
    rows: [
      { k: '검사 진행 방식', v: '전문가가 열 손가락 지문을 직접 확인하고, 유형과 손가락별 비중을 바탕으로 결과를 정리해요.' },
      { k: '결과 상담', v: '검사 결과를 전문가와 1:1로 함께 보며 성향 · 강점 · 주의할 점을 자세히 들어요.' },
      { k: '전문가 방문 여부', v: '[방문 검사 가능 여부와 지역, 센터 방문 위치를 회사 기준으로 적어 주세요]' },
      { k: '소요 시간', v: '[검사·상담에 걸리는 시간을 적어 주세요]' },
      { k: '신청 방법', v: '아래에서 신청하면 담당자가 연락드려 일정을 함께 정해요.' }
    ]
  };
  C.algoVersion = 'FIL-2026.12.29-v30';
})();

/* v12.51: '전부 다'라는 이름이 무엇인지 알기 어렵다는 의견 → 화면에서는 '전체 결제'로 부름 */
(function () { const C = window.FIL_CONFIG; if (C && C.products && C.products.bundle) C.products.bundle.name = C.products.bundle.name.replace(/^전부 다/, '전체 결제'); })();

/* v12.54: 카메라는 '확대해서 보는 용도'로만 — 사진 업로드와 구분 */
(function () { const C = window.FIL_CONFIG; if (!C || !C.cameraTip) return;
  C.cameraTip.title = '카메라로 확대해서 보면 훨씬 잘 보여요';
  C.cameraTip.lines = ['휴대폰 카메라를 켜고 화면을 2배로 확대해서 엄지를 비춰 보세요', '플래시를 켜면 줄무늬가 또렷하게 보여요', '엄지 가운데 무늬가 어느 쪽으로 흐르는지 보면 돼요']; })();

/* =====================================================================
 * 2026-12-29 v12.55 — 상품 설명 한곳에서 관리 (결제 창 · 상품 상자 · 버튼 모두 여기서 가져감)
 * 이름(name) · 범위(scope) · 들어 있는 것(includes)을 고치면 모든 결제 화면이 같이 바뀌어요.
 * 결제 후 달라지는 점(C.payChange)도 결제 직전 · 결제 직후 화면에 똑같이 들어가요.
 * ===================================================================== */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.products) return;
  C.productInfo = {
    report: { name: '평생 지문 전체 풀이', childName: '우리 아이 평생 지문 전체 풀이', scope: '평생 바뀌지 않는 성향 중심',
      includes: ['검지까지 본 숨은 성향 · 말하는 방식과 결정하는 방식', '장점이 단점이 되는 순간과 해결 방법 7가지', '겉과 속이 다른 이유 · 덜 드러난 힘 키우는 법', '돈 버는 스타일 1~5위 · 맞는 일 TOP 3', '나의 별(구성기학) 성향 상세 풀이'],
      childIncludes: ['검지까지 본 우리 아이 숨은 힘 · 말하는 방식과 고르는 방식', '장점이 단점이 되는 순간과 도와주는 방법 7가지', '겉과 속이 다른 이유 · 덜 드러난 힘 키워 주는 법', '양육 사용설명서 5가지 (설명·꾸중·위로·놀이·성향 차이)', '나의 별(구성기학) 성향 상세 풀이'] },
    saju: { name: '2027년 흐름', scope: '올해 시간 흐름 중심',
      includes: ['사주 12개월 흐름 · 좋은 달과 조심할 달', '나의 별(구성기학) 2027년 달마다 흐름', '지문 × 사주 같이 읽기 · 올해 꼭 할 3가지', '나를 채워 주는 색 · 숫자'] },
    couple: { name: '궁합 상세', childName: '엄마·아빠와 궁합 상세', scope: '두 사람 사이 중심',
      includes: ['잘 맞는 점 · 부딪히는 점 전부', '서로 편하게 대화하는 방법', '결정적 한 가지 (상대는 무료 참여)'] },
    guest: { name: '초대 특가 (궁합 상세 + 내 지문 전체 풀이)', scope: '초대받은 사람 전용',
      includes: ['궁합 상세 · 부딪히는 점 · 대화하는 방법', '검지까지 본 내 숨은 성향', '장점이 단점이 되는 순간과 해결 방법 7가지'] },
    integ: { name: '지문 · 사주 · 나의 별 통합 해석', childName: '지문 · 나의 별 통합 해석', scope: '전체 결제 전용',
      includes: ['세 분석이 똑같이 말한 성향 · 다르게 나온 점', '활용 팁 · 주의할 점'] },
    bundle: { name: '전체 결제 · 모두 열기', scope: '지문 + 2027년 흐름 + 궁합 + 통합 해석 + 대면검사 할인 쿠폰' }
  };
  const PI = C.productInfo;
  ['report', 'saju', 'couple', 'guest'].forEach(k => { if (C.products[k] && PI[k]) { C.products[k].name = PI[k].name; C.products[k].desc = `${PI[k].scope} · ${PI[k].includes.slice(0, 3).join(' · ')}`; } });
  if (C.products.bundle) { C.products.bundle.name = '전체 결제 (평생 지문 + 2027년 흐름 + 궁합 + 통합 해석)'; C.products.bundle.desc = '평생 지문 전체 풀이 · 2027년 흐름 · 궁합 상세 · 통합 해석 + 대면 지문검사 할인 쿠폰'; }
  /* 결제 후 달라지는 점 — 결제 직전(가려 둔 이야기·결제 창)과 결제 직후(검지 안내)에 같은 문장 */
  C.payChange = {
    title: '결제 후 달라지는 점 · 엄지로 본 나에서, 네 손가락으로 본 나로',
    rows: [['지금', '엄지 2개로 본 기본 성향'], ['추가', '검지 2개로 본 말하는 방식과 결정하는 방식'], ['결과', '네 손가락을 종합한 심층 분석']],
    note: '단순히 결과가 늘어나는 게 아니라, 분석에 쓰는 정보가 달라져요.'
  };
  C.indexTime = '검지 2개 추가 선택 · 약 1분';
  /* 결제 확인 서버 주소 (PG 연결 후). 비어 있으면 결제 페이지에서 돌아와도 열지 않고 문의 안내만 보여요 */
  if (C.payment && !('verifyUrl' in C.payment)) C.payment.verifyUrl = null;
  if (C.analysisRoles) { const s = C.analysisRoles.items.find(x => x.id === 'saju'); if (s) s.tag = '생년월일 · 태어난 시간(선택)'; }
  if (C.resultMenu && C.resultMenu.offline) C.resultMenu.offline.name = '전문가 대면 지문검사 신청';
  C.algoVersion = 'FIL-2026.12.29-v31';
})();

/* v13.0 디자인 개편: 큰 모양 색을 네이비·화이트·옐로 바탕에 맞게 (선택 테두리·카드 점 색) */
(function () { const C = window.FIL_CONFIG; if (!C) return;
  const G = { arch: '#6F86E8', loop: '#E58FAE', whorl: '#F6C343', other: '#9FB4E6' };
  (C.patternGroups || []).forEach(g => { if (G[g.id]) g.color = G[g.id]; });
  (C.types || []).forEach(t => { if (G[t.group]) t.color = G[t.group]; t.ink = '#27315b'; });
  const I = { sum: 'link', detail: 'hand', saju: 'sun', star: 'star', manual: 'list', radar: 'chart', earn: 'coin', compat: 'heart', offline: 'chat' };
  Object.entries(I).forEach(([k, v]) => { if (C.resultMenu && C.resultMenu[k]) C.resultMenu[k].icon = v; });
  const R = { fp: 'hand', saju: 'sun', star: 'star', mix: 'link' };
  ((C.analysisRoles && C.analysisRoles.items) || []).forEach(x => { if (R[x.id]) x.icon = R[x.id]; });
  C.hero = {
    adult: { title: '당신은 당신을<br>얼마나 알고 있나요?', lead: '손끝에 담긴 패턴과 태어난 날의 흐름으로, 미처 발견하지 못한 나를 만나 보세요.' },
    child: { title: '우리 아이는<br>어떤 아이일까요?', lead: '손끝에 담긴 패턴과 태어난 날의 흐름으로, 아이의 타고난 기질과 잘 맞는 대화법을 만나 보세요.' },
    time: '처음이라면 2~3분 · 엄지 2개와 생년월일은 무료'
  };
  C.algoVersion = 'FIL-2026.12.29-v32';
})();

/* v13.3: 구성기학(나의 별) 상세 풀이와 2027 달마다 흐름은 전체 결제(3,900원) 전용 — 지문 풀이(990원) · 2027 사주(1,990원)에는 들어 있지 않아요 */
(function () { const C = window.FIL_CONFIG, PI = C && C.productInfo; if (!PI) return;
  const drop = (arr, word) => (arr || []).filter(x => !x.includes(word));
  PI.report.includes = drop(PI.report.includes, '나의 별'); PI.report.childIncludes = drop(PI.report.childIncludes, '나의 별');
  PI.saju.name = '2027년 사주 흐름'; PI.saju.includes = drop(PI.saju.includes, '나의 별');
  PI.star = { name: '나의 별(구성기학) 상세 풀이 · 2027 달마다 흐름', scope: '전체 결제 전용', includes: ['본명성 × 월명성 두 별 상세 풀이', '2027년 내 별의 달마다 자리 · 힘이 실리는 달과 쉬어 갈 달'] };
  ['report', 'saju'].forEach(k => { if (C.products[k]) C.products[k].desc = `${PI[k].scope} · ${PI[k].includes.slice(0, 3).join(' · ')}`; if (C.products[k]) C.products[k].name = PI[k].name; });
  if (C.products.bundle) C.products.bundle.desc = '평생 지문 전체 풀이 · 2027년 사주 흐름 · 나의 별(구성기학) 상세 · 궁합 상세 · 통합 해석 + 대면 지문검사 할인 쿠폰';
  if (C.flowTeaser) C.flowTeaser.paid = ['{year}년 사주 12달 흐름', '나의 별(구성기학) 달마다 흐름', '조심할 시기와 대처 방법', '지문 × 사주 × 별 종합 해석'];
  C.algoVersion = 'FIL-2026.12.29-v33';
})();

/* v13.4 (2026-12-29) 사용자 검수 반영 — 결과 신뢰·다양성·단순한 결제·브랜드 디자인 (문구는 모두 회사 검수 전 초안) */
(function () {
  const C = window.FIL_CONFIG; if (!C) return;
  /* 결과 첫 화면: '한눈에 보기' (무료로 다 보이는 결과) */
  if (C.resultMenu) C.resultMenu.home = { name: '한눈에 보는 나', childName: '한눈에 보는 우리 아이', icon: 'hand', desc: '엄지와 생년월일로 본 대표 성향 · 무료', childDesc: '엄지와 생년월일로 본 아이의 대표 성향 · 무료' };
  if (C.resultMenu && C.resultMenu.earn) C.resultMenu.earn.desc = '돈 버는 스타일과 관심 가져 볼 분야';
  /* '내 강점 쓰는 법' — 운세처럼 들리는 '오늘의 한마디' 대신, 가장 두드러진 지수를 실제로 쓰는 방법 */
  if (C.summaryRules && C.summaryRules.useTip) C.summaryRules.useTip.adult = {
    people: '도움이 필요할 땐 혼자 끌어안지 말고 한 사람에게 구체적으로 부탁해 보세요. 사람을 잇는 힘이 가장 잘 쓰이는 순간이에요.',
    love: '처음 만나는 자리에서 내가 먼저 질문을 건네 보세요. 호감을 주는 힘이 대화를 열어 줘요.',
    biz: '미뤄 둔 일 하나를 내 기준으로 정하고, 끝낼 날짜를 먼저 적어 보세요. 일을 굴리는 힘은 시작에서 나와요.',
    mental: '부담되는 일은 가장 작은 단계 하나만 먼저 끝내 보세요. 버티는 힘은 작은 완료에서 커져요.',
    intuition: '중요한 선택을 앞두면 처음 든 느낌을 적어 두고, 결과와 비교해 보세요. 내 촉이 어디서 잘 맞는지 알게 돼요.'
  };
  /* 상품 설명: '맞는 일' → '관심 가져 볼 분야' (지문으로 직업을 정하지 않음) */
  ['report', 'guest'].forEach(k => { const P = C.products && C.products[k]; if (P && P.desc) P.desc = P.desc.replace('맞는 일 TOP 3', '관심 가져 볼 분야 TOP 3'); });
  /* 카카오 채널: 무료로 잠금을 여는 용도는 정리하고, 소식 받기 용도로만 */
  C.kakaoFirst = false;
  /* 대면검사 정가(250,000원)·특별가(89,000원)는 예전 시안 값. 회사가 실제 정가를 확인하면 true로.
     확인 전에는 실제 오픈(showPlaceholders: false) 때 '정가 → 할인' 표시를 숨겨 거짓 할인 표시가 되지 않게 한다 */
  if (C.price) { if (C.price.offlineConfirmed == null) C.price.offlineConfirmed = false; if (!C.price.offlineConfirmed && !C.showPlaceholders) C.price.offlineList = null; }
  /* 행동 기록: GA4·메타 픽셀 아이디를 넣으면 그쪽으로. 구글 시트에는 아래 이벤트만 */
  C.analytics = Object.assign({ ga4Id: null, metaPixelId: null, sheetEvents: ['pay_pick', 'pay_done', 'offline_apply', 'review_sent'] }, C.analytics || {});
  /* 우리 아이 모드 첫 화면 문구 */
  C.kidFirst = { eyebrow: '부모님께', title: '아이를 바꾸려고 하기 전에,<br>아이를 이해하는 것부터', offline: '전문가에게 열 손가락 모두 확인받기' };
  if (C.hero && C.hero.child) C.hero.child.lead = '아이를 바꾸려고 하기 전에, 아이를 이해하는 것부터. 손끝 패턴과 태어난 날로 아이의 기질과 잘 맞는 대화법을 살펴보세요.';
  C.algoVersion = 'FIL-2026.12.29-v34';
})();

/* v13.4: '매달 1일 이번 달 흐름 카톡' — 12개월 한 번 결제(1,990원) → 매달 결제(월 990원) 구독으로.
   실제 매달 결제는 결제 대행사의 정기결제(빌링) 계약이 따로 필요하고, 결제 전 '매달 자동 결제 · 해지 방법'을 꼭 알려야 해요 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.products || !C.products.monthly) return;
  Object.assign(C.products.monthly, { name: '매달 1일 이번 달 흐름 카톡 (월 구독)', price: 990, cycle: 'month',
    desc: '매달 990원 · 매달 1일, 사주로 본 이번 달 흐름과 실천 팁 한 줄을 카톡 채널로 보내 드려요' });
  if (C.monthlyInfo) {
    C.monthlyInfo.title = '매달 1일, 이번 달 흐름을 카톡으로';
    C.monthlyInfo.billing = '매달 990원이 자동 결제돼요. 원할 때 언제든 해지할 수 있고, 해지하면 다음 달부터 결제되지 않아요.';
  }
})();

/* v13.5 궁합 3판 — 질문이 손지문과 이어지게 (문구·성향표 모두 회사 검수 전 초안)
 * 예전(2판): 질문마다 보기 5개에 지문 유형 하나씩 숨어 있었어요. 유형은 8개라 질문마다 3개가 빠지고, 완벽형은 어디에도 없었어요.
 * 3판: ① 보기 5개는 한쪽 끝(a)부터 다른 끝(e)까지 '정도'예요. ② 질문마다 재는 성향(trait)이 하나씩 있고,
 *      ③ 지문 유형마다 성향 7가지의 기본값(1~5, typeTraits)이 있어서 어떤 유형이든 질문마다 '지문으로 본 자리'가 나와요.
 * 점수 = 실제 답이 맞는 정도(설문) + 두 사람 지문이 말하는 자리가 맞는 정도(지문) + 사주 + 나의 별.
 * 결과에는 질문마다 '지문도 답도 맞음 / 지문은 달라도 답으로 맞춤 / 지문부터 달라 부딪히기 쉬움 / 지문은 맞는데 지금 답이 다름'과
 * '지문대로 답한 질문 수'가 나와요. 보기 a = 그 성향이 가장 강한 쪽.
 */
(function () {
  const C = window.FIL_CONFIG; if (!C || !C.survey) return;
  const S = C.survey;
  const ax = (id, label, trait, q, opts, good, bad, tip, more) => ({ id, label, trait, kind: 'same', q, opts: opts.map(x => (Array.isArray(x) ? { x: x[0], xp: x[1] } : { x })), good, bad, tip, ...(more || {}) });
  S.v3 = {
    traits: { social: '함께하고 싶은 정도', express: '마음을 드러내는 정도', direct: '바로 마주해 푸는 정도', lead: '먼저 정하고 이끄는 정도', alone: '혼자 시간이 필요한 정도', pace: '움직이는 속도', plan: '미리 정해 두는 정도' },
    /* 지문 유형별 기본 성향 (1 약함 ~ 5 강함) — 유형 기준표의 겉·속·연애(처음·깊어지면·다툴 때) 문장을 바탕으로 한 초안 */
    typeTraits: {
      stable:     { social: 3, express: 2, direct: 1, lead: 3, alone: 3, pace: 2, plan: 4 },
      research:   { social: 2, express: 2, direct: 2, lead: 3, alone: 5, pace: 3, plan: 2 },
      emotional:  { social: 4, express: 3, direct: 2, lead: 2, alone: 2, pace: 3, plan: 2 },
      observant:  { social: 2, express: 2, direct: 4, lead: 2, alone: 5, pace: 1, plan: 3 },
      relational: { social: 5, express: 3, direct: 2, lead: 3, alone: 2, pace: 4, plan: 3 },
      practical:  { social: 3, express: 3, direct: 5, lead: 4, alone: 3, pace: 4, plan: 4 },
      perfection: { social: 2, express: 2, direct: 4, lead: 4, alone: 4, pace: 2, plan: 5 },
      passionate: { social: 5, express: 5, direct: 5, lead: 5, alone: 2, pace: 5, plan: 2 }
    },
    /* 지문으로 본 자리 = 오른손 엄지(속) 60% + 왼손 엄지(겉) 40% */
    blend: { R1: 0.6, L1: 0.4 },
    /* 지문 점수 = 엄지끼리 궁합표 50% + 질문별 지문 자리 맞는 정도 50% */
    fingerMix: { thumb: 0.5, axes: 0.5 },
    goodAt: 0.75, badAt: 0.5, fitGap: 1, fpGoodAt: 0.8,   // 답: 1칸 차이까지 '맞음', 3칸 이상 '다름' · 지문 자리: 0.8칸 차이까지 '같은 결'
    cat: {
      born: '지문도 답도 잘 맞아요',
      made: '지문은 달라도 답으로 맞췄어요',
      clash: '지문부터 달라 부딪히기 쉬워요',
      drift: '지문은 맞는데 지금 답이 달라요'
    }
  };
  S.axes = [
    ax('contact', '연락', 'social', '그 사람과 연락은?', ['생각날 때마다 수시로', '하루에도 여러 번', '하루 한두 번 꾸준히', '용건 있을 때 위주로', '며칠 연락이 없어도 괜찮아'],
      '연락 온도가 비슷해서 서운할 일이 적어요', '연락에 대한 기대가 서로 달라요', '연락 횟수보다 "언제 연락할지"를 미리 정해 두세요'),
    ax('fight', '다툴 때', 'direct', '부딪히면 나는?', ['바로 그 자리에서 얘기해', '그날 안에는 풀어야 해', '조금 진정하고 얘기해', '며칠 정리한 뒤 얘기해', '웬만하면 그냥 넘어가'],
      '갈등을 푸는 방식이 비슷해서 오래 안 가요', '갈등을 푸는 속도가 달라서 한쪽이 답답할 수 있어요', '"지금 얘기할까, 이따 얘기할까?"를 먼저 물어보세요'),
    ax('hurt', '서운할 때', 'express', '서운한 게 생기면?', ['바로 티가 나고 말해', '그날 안에 가볍게 말해', '분위기 봐서 꺼내', '쌓였다가 한참 뒤에 말해', '거의 말하지 않고 넘겨'],
      '서운함을 다루는 방식이 비슷해서 오해가 적어요', '서운함을 꺼내는 정도가 달라서 한쪽은 모르고 지나갈 수 있어요', '서운한 건 일주일 안에 한 문장으로 꺼내기로 약속해 보세요'),
    ax('alone', '혼자 시간', 'alone', '혼자만의 시간은?', ['꼭 있어야 해, 자주', '일주일에 몇 번은 필요해', '가끔 있으면 좋아', '거의 필요 없어', '같이 있는 게 훨씬 좋아'],
      '혼자 있고 싶은 정도가 비슷해서 서로 편해요', '혼자 있고 싶은 정도가 달라서 서운함이 생길 수 있어요', '혼자 있는 시간을 "거절"이 아니라 "충전"이라고 미리 말해 주세요'),
    ax('lead', '정할 때', 'lead', '같이 뭘 정할 때 나는?', ['내가 정하고 끌고 가', '내 의견을 먼저 내는 편', '반반, 같이 정해', '상대 의견을 먼저 들어', '상대가 정하면 따라가'],
      '한 명이 이끌고 한 명이 받쳐 줘서 손발이 잘 맞아요', '정하는 방식이 달라서 결정 앞에서 부딪힐 수 있어요', '영역을 나눠 각자 결정권을 가져 보세요',
      { kind: 'comp', badA: '둘 다 이끌려고 해서 주도권 다툼이 생길 수 있어요', badB: '둘 다 기다리다 결정이 자꾸 늦어질 수 있어요', tipA: '영역을 나눠 각자 결정권을 가져 보세요', tipB: '번갈아 가며 "이번엔 내가 정할게" 하는 날을 만들어 보세요' }),
    ax('express', '마음 표현', 'express', '마음 표현은?', ['말과 행동으로 크게, 자주', '말로 자주 표현해', '가끔 말로, 주로 행동으로', '챙겨 주는 행동으로', '표현은 서툴러도 곁에 있어'],
      '마음을 드러내는 정도가 비슷해서 오해가 적어요', '표현하는 정도가 달라서 서로 몰라줄 수 있어요', '서로 "이렇게 해 주면 사랑받는 느낌이야"를 하나씩 알려 주세요')
  ];
  S.common = ['contact', 'fight', 'hurt', 'alone', 'lead', 'express'];
  S.relAxes = {
    couple: [
      ax('jealous', '질투', 'social', '상대가 이성 친구와 단둘이 만나면?', ['솔직히 싫다고 말해', '미리 말해 주면 괜찮아', '누군지 알면 괜찮아', '조금 신경 쓰여도 넘어가', '전혀 신경 안 써'],
        '믿음의 기준이 비슷해서 불안할 일이 적어요', '괜찮은 기준이 달라서 오해가 생길 수 있어요', '"이건 미리 말해 주기"처럼 둘만의 기준 하나를 정해 두세요'),
      ax('skinship', '스킨십', 'pace', '가까워지는 속도는?', ['빠르게, 표현하는 게 좋아', '자연스럽게 금방', '분위기 따라', '익숙해진 뒤 천천히', '아주 천천히, 조심스럽게'],
        '가까워지는 속도가 비슷해요', '원하는 거리와 속도가 달라요', '불편한 건 그때그때 가볍게 말해도 된다고 약속해 두세요'),
      ax('anniv', '기념일', 'plan', '기념일은?', ['이벤트까지 미리 준비해', '꼭 챙기고 작게라도 준비해', '날짜는 꼭 챙겨', '생각나면 챙겨', '크게 신경 안 써'],
        '기념일을 챙기는 온도가 비슷해요', '기념일에 대한 기대가 달라서 서운할 수 있어요', '기념일 한 달 전에 "올해는 어떻게 할까?"를 같이 정해 보세요'),
      ax('meet', '만남', 'social', '만나는 횟수는?', ['매일이라도 좋아', '일주일에 3~4번', '일주일에 1~2번', '2주에 한 번 정도', '한 달에 몇 번이면 충분해'],
        '만나는 리듬이 비슷해요', '만나고 싶은 횟수가 달라요', '만나는 요일을 고정해 두면 서로 덜 서운해요')
    ],
    spouse: [
      ax('chores', '집안일', 'plan', '집안일은?', ['담당과 요일까지 정확히 나눠', '큰 틀만 나눠', '그때그때 같이', '보이는 사람이 해', '정해 두지 않아도 돼'],
        '집안일을 나누는 방식이 잘 맞아요', '집안일 기준이 달라서 "왜 나만?"이 생길 수 있어요', '한 달에 한 번 집안일 분담을 다시 맞춰 보세요'),
      ax('purse', '돈 관리', 'plan', '돈 관리는?', ['예산과 목표까지 꼼꼼히', '큰 목표만 정하고 관리해', '생활비만 같이 정해', '각자 알아서', '그때그때 써'],
        '돈을 대하는 방식이 비슷해요', '돈 관리 방식이 달라서 부딪힐 수 있어요', '금액 기준 하나만 정해 두세요. "얼마 이상은 같이 정하기"'),
      ax('inlaws', '양가', 'social', '양가 행사는?', ['자주, 빠짐없이', '명절·생일은 꼭', '큰 행사 위주로', '꼭 필요할 때만', '우리 생활이 먼저'],
        '양가를 챙기는 기준이 비슷해요', '양가를 챙기는 기준이 달라요', '연초에 양가 행사 달력을 같이 정해 두세요'),
      ax('future', '큰 결정', 'pace', '이사·이직 같은 큰 결정은?', ['하고 싶으면 바로 도전해', '빨리 정하고 고쳐 가', '상황 보며 조금씩', '충분히 따진 뒤에', '지금처럼 안정적으로'],
        '큰 결정을 내리는 속도가 비슷해요', '결정하는 속도가 달라서 한쪽이 불안할 수 있어요', '1년에 한 번 "우리 올해 목표"를 같이 적어 보세요')
    ],
    friend: [
      ax('silence', '연락 공백', 'social', '한동안 연락이 없으면?', ['바로 걱정돼서 연락해', '며칠 지나면 먼저 연락해', '한두 주는 괜찮아', '한 달도 괜찮아', '오래 연락 없어도 그대로야'],
        '연락 공백을 받아들이는 방식이 비슷해요', '연락이 뜸할 때 느끼는 게 달라요', '바쁠 땐 "요즘 바빠, 곧 연락할게" 한마디만 남겨 주세요'),
      ax('meetup', '약속', 'plan', '약속은?', ['날짜·장소까지 미리 확정', '날짜는 미리 정해', '일주일 전쯤', '전날쯤', '그날 번개가 좋아'],
        '약속 잡는 방식이 잘 맞아요', '약속을 잡는 방식이 달라요', '번갈아 가며 약속 정하는 사람을 바꿔 보세요'),
      ax('pay', '돈', 'plan', '친구끼리 돈은?', ['1원까지 정확히 나눠', '대충 반반', '번갈아 가며', '여유 있는 사람이 더', '계산 없이 기분대로'],
        '돈 계산 방식이 맞아서 편해요', '돈 계산 방식이 달라서 은근히 신경 쓰일 수 있어요', '처음에 한 번 "우리는 이렇게 하자" 정해 두세요'),
      ax('listen', '고민 상담', 'direct', '고민을 털어놓으면?', ['바로 해결책을 말해 줘', '해결책 위주로, 공감은 조금', '반반', '공감 위주로, 조언은 조금', '그냥 들어 주기만 해 줘'],
        '고민을 나누는 방식이 잘 맞아요', '원하는 위로 방식이 달라요', '"해결책이 필요해, 아니면 들어 주기만 할까?"를 먼저 물어보세요')
    ],
    family: [
      ax('nag', '조언', 'direct', '가족의 조언은?', ['걱정되면 바로 말해 줘야지', '자주 해 주는 게 좋아', '가끔은 괜찮아', '물어볼 때만', '거의 안 했으면 좋겠어'],
        '조언을 주고받는 방식이 비슷해요', '조언에 대한 생각이 달라서 잔소리로 들릴 수 있어요', '조언 전에 "얘기 하나 해도 돼?"를 붙여 보세요'),
      ax('space', '생활 간섭', 'alone', '서로의 생활은?', ['각자 알아서, 거의 간섭 없이', '큰 일만 나눠', '적당히', '소식을 자주 나눠', '자주 들여다보는 게 가족'],
        '서로의 거리를 비슷하게 생각해요', '가족 사이 거리에 대한 생각이 달라요', '서로 지켜 줬으면 하는 선을 하나씩 말해 보세요'),
      ax('gather', '가족 모임', 'social', '가족 모임은?', ['매주라도 모이고 싶어', '한 달에 한두 번', '명절·생일에', '큰 행사 때만', '꼭 필요할 때만'],
        '모이는 온도가 비슷해요', '모임에 대한 기대가 달라요', '1년 모임 일정을 미리 같이 정해 두세요'),
      ax('trouble', '힘들 때', 'express', '힘든 일이 생기면?', ['바로 가족에게 말해', '금방 말하는 편', '어느 정도 정리하고 말해', '해결하고 나서 말해', '거의 말 안 하고 버텨'],
        '힘든 걸 나누는 방식이 비슷해요', '힘든 걸 꺼내는 시점이 달라서 서운할 수 있어요', '"말 안 해도 돼, 대신 힘든지만 알려 줘"라고 약속해 보세요')
    ]
  };
  /* 아이 세트: q·보기 x = 아이에 대해, qp·보기 xp = 부모 본인에 대해 */
  const kx = (id, label, trait, q, qp, opts, good, bad, tip, more) => ({ ...ax(id, label, trait, q, opts, good, bad, tip, more), qp });
  S.kidAxes = [
    kx('pace', '아침 속도', 'pace', '우리 아이는 아침에?', '나는 아침에?', [['눈뜨자마자 빠르게 움직여요', '눈뜨자마자 빠르게 움직여'], ['할 일 순서대로 빠르게 해요', '순서대로 빠르게 해'], ['보통 속도예요', '보통 속도야'], ['천천히 준비해요', '천천히 준비해'], ['아주 느긋해서 자주 늦어져요', '아주 느긋한 편이야']],
      '하루 속도가 비슷해서 아침 전쟁이 적어요', '아침 속도가 달라서 재촉하게 돼요', '전날 밤에 준비를 끝내 두면 아침에 부딪힐 일이 확 줄어요'),
    kx('anger', '속상할 때', 'express', '혼나거나 속상하면 우리 아이는?', '속상하면 나는?', [['바로 울거나 크게 말해요', '바로 크게 말해'], ['금방 표현해요', '금방 표현해'], ['조금 있다 말해요', '조금 있다 말해'], ['한참 속으로 삭혀요', '한참 속으로 삭혀'], ['거의 표현하지 않아요', '거의 표현하지 않아']],
      '속상함을 드러내는 정도가 비슷해서 금방 풀려요', '속상함을 드러내는 정도가 달라서 서로 답답할 수 있어요', '아이가 진정된 뒤에 "아까 어떤 마음이었어?"라고 물어봐 주세요'),
    kx('praise', '칭찬', 'express', '칭찬을 들으면 우리 아이는?', '나는 칭찬을?', [['크게 기뻐하며 자랑해요', '크게, 자주 표현해'], ['환하게 웃어요', '말로 자주 해'], ['쑥스러워하며 좋아해요', '가끔 말로 해'], ['덤덤해요', '마음으론 해도 말은 적어'], ['부담스러워해요', '거의 안 하는 편이야']],
      '아이가 반기는 칭찬과 부모의 표현이 잘 맞아요', '부모의 칭찬 온도와 아이가 편한 온도가 달라요', '아이가 편해하는 크기로 하루 한 번 칭찬해 주세요'),
    kx('newthing', '새로운 일', 'pace', '새로운 걸 시키면 우리 아이는?', '새로운 일 앞에서 나는?', [['바로 해 보려고 해요', '바로 해 봐'], ['조금 보고 시작해요', '조금 보고 시작해'], ['누가 같이 하면 시작해요', '같이 할 사람이 있으면 해'], ['한참 지켜본 뒤 해요', '한참 따져 본 뒤 해'], ['익숙해질 때까지 망설여요', '익숙한 게 편해']],
      '새로운 일을 대하는 속도가 비슷해요', '새로운 일 앞에서 속도가 달라요', '아이 속도에 맞춰 첫 단계만 같이 해 주세요'),
    kx('weekend', '주말', 'social', '주말에 우리 아이는?', '주말에 나는?', [['밖에서 여럿이 노는 게 좋아요', '밖에서 여럿이 보내는 게 좋아'], ['밖에 나가야 신나요', '밖에 나가는 게 좋아'], ['반반이에요', '반반이야'], ['집에서 쉬는 게 좋아요', '집에서 쉬는 게 좋아'], ['혼자 좋아하는 걸 해요', '혼자 내 시간을 보내']],
      '주말을 보내는 방식이 잘 맞아요', '주말에 원하는 게 달라요', '주말 하루는 아이가, 하루는 부모가 정해 보세요'),
    kx('talk', '대화', 'express', '우리 아이는 하루 얘기를?', '대화할 때 나는?', [['먼저 재잘재잘 말해요', '먼저 이것저것 말해'], ['묻지 않아도 자주 말해요', '자주 말하는 편이야'], ['기분 좋을 때 이야기해요', '기분 좋을 때 말해'], ['물어봐야 말해요', '물어보면 말해'], ['필요한 것만 짧게 말해요', '필요한 것만 짧게']],
      '대화하는 방식이 잘 맞아요', '대화하는 방식이 달라서 서로 답답할 수 있어요', '아이가 말하는 방식에 맞춰 질문을 바꿔 보세요'),
    kx('decide', '정하는 사람', 'lead', '정할 일이 생기면 우리 아이는?', '아이 일을 정할 때 나는?', [['자기가 정하고 싶어 해요', '내가 정해서 알려 줘'], ['의견을 먼저 말해요', '내 의견을 먼저 말해'], ['같이 정하고 싶어 해요', '같이 정해'], ['골라 주면 그중에서 골라요', '아이 의견을 먼저 물어'], ['정해 주면 잘 따라요', '아이가 정하게 해']],
      '한쪽이 정하고 한쪽이 따르는 균형이 잘 맞아요', '정하는 방식이 달라서 실랑이가 생길 수 있어요', '작은 것부터 아이가 고르게 해 주세요',
      { kind: 'comp', badA: '둘 다 자기가 정하고 싶어서 실랑이가 생길 수 있어요', badB: '서로 정해 주길 기다려서 결정이 늦어질 수 있어요', tipA: '아이가 정할 영역과 부모가 정할 영역을 나눠 주세요', tipB: '두세 가지 보기를 주고 아이가 고르게 해 주세요' }),
    kx('prepare', '준비 습관', 'plan', '숙제나 준비물을 우리 아이는?', '할 일을 나는?', [['미리미리 해 둬요', '미리미리 해'], ['대체로 미리 해요', '대체로 미리 해'], ['그때그때 해요', '그때그때 해'], ['닥쳐서 몰아서 해요', '닥쳐서 해'], ['자주 잊어버려요', '자주 놓쳐']],
      '할 일을 하는 리듬이 비슷해요', '할 일을 하는 리듬이 달라요', '할 일 목록을 눈에 보이는 곳에 같이 붙여 두세요'),
    kx('touch', '애정 표현', 'express', '우리 아이는 스킨십을?', '애정 표현을 나는?', [['꼭 안고 자주 표현해요', '꼭 안고 자주 표현해'], ['자주 좋아해요', '자주 하는 편이야'], ['가끔 좋아해요', '가끔 해'], ['조금 부담스러워해요', '조금 쑥스러워'], ['거의 싫어해요', '거의 안 해']],
      '애정을 주고받는 온도가 잘 맞아요', '애정을 표현하는 온도가 달라요', '아이가 편해하는 방식으로 하루 한 번 표현해 주세요'),
    kx('alone', '혼자 시간', 'alone', '우리 아이는 혼자 노는 시간이?', '나는 혼자만의 시간이?', [['꼭 필요해요', '꼭 필요해'], ['자주 필요해요', '자주 필요해'], ['조금 필요해요', '조금 필요해'], ['거의 필요 없어요', '거의 필요 없어'], ['늘 같이 있고 싶어 해요', '늘 같이 있는 게 좋아']],
      '혼자 있는 시간을 비슷하게 원해요', '혼자 있고 싶은 정도가 달라요', '아이의 혼자 시간을 정해진 시간으로 지켜 주세요')
  ];
  C.algoVersion = 'FIL-2026.12.29-v35';
})();

/* =====================================================================
 * 2026-12-30 v14 — 새 첫 화면 · 지문 먼저 · 생년월일은 나중에
 * 유형 8개, 점수표, 계산 규칙은 v13.5 그대로라 algoVersion 도 그대로 둬요.
 * ===================================================================== */
(function () { const C = window.FIL_CONFIG; if (!C) return;
  /* 첫 화면 문구 */
  C.hero = { title: '내 엄지엔<br>누가 살고 있을까?', lead: '엄지 두 개만 보면 만날 수 있어요.', cta: '무료로 만나 보기' };
  /* 캐릭터 이름 (그림은 js/characters.js) */
  C.characters = { stable: { name: '버팀이' }, research: { name: '몽글이' }, emotional: { name: '다정이' }, observant: { name: '탐탐이' }, relational: { name: '고리미' }, practical: { name: '척척이' }, perfection: { name: '꼼꼼이' }, passionate: { name: '반짝이' } };
  /* 결과를 본 뒤 묻는 말 */
  if (C.flowTeaser) C.flowTeaser.noBirth = {
    adult: { title: '나를 더 자세히\n알고 싶으세요?', lead: '태어난 날을 알려주시면 사주와 나의 별(구성기학)도 이어서 볼 수 있어요.', yes: '사주·나의 별도 볼래요' },
    child: { title: '우리 아이를 더 자세히\n알고 싶으세요?', lead: '태어난 날을 알려주시면 아이의 별(구성기학)도 이어서 볼 수 있어요.', yes: '아이의 별도 볼래요' }
  };
  /* 교육자료 문구: 감성형 = 약지 방향, 관찰형 = 엄지 방향 ('(바깥쪽)'은 엄지에서 반대라 뺌) */
  const E = { emotional: '고리 꼬리가 약지 쪽으로 빠져요', observant: '고리 꼬리가 엄지 쪽으로 빠져요' };
  (C.types || []).forEach(t => { if (E[t.id]) t.easy = E[t.id]; });
})();

/* ===== v15: 캐릭터 설정 · 오픈 안전장치 ===== */
(function () { const C = window.FIL_CONFIG; if (!C) return;
  /* 유형 설명을 바탕으로 만든 재미 설정. line 한 줄 소개 · say 말버릇 · like/hate · prop 소품 · ask 친구에게 묻는 말(공유 카드) */
  const K = {
    stable: { line: '모두가 흔들려도 자기 자리를 지키는 친구', say: '괜찮아, 난 여기 있을게.', like: '늘 먹던 메뉴, 조용한 음악', hate: '갑자기 바뀌는 약속', prop: '노란 헤드폰과 따뜻한 컵', ask: '나 힘들 때, 티 났어?' },
    research: { line: '엉뚱한 상상을 현실로 이어 가는 친구', say: '잠깐, 방금 엄청난 게 떠올랐어!', like: '혼자 멍하니 있는 시간, 밤하늘', hate: '정답만 고르라는 말', prop: '별이 달린 고깔모자', ask: '내가 했던 제일 엉뚱한 말은?' },
    emotional: { line: '친구의 작은 표정까지 알아보는 친구', say: '오늘 무슨 일 있었지? 다 들어 줄게.', like: '고맙다는 말, 꼭 안아 주기', hate: '차가운 말투, 읽고 답 없는 메시지', prop: '마음을 담는 하트', ask: '내가 제일 다정했던 순간은?' },
    observant: { line: '궁금한 건 직접 봐야 직성이 풀리는 친구', say: '음… 뭔가 이상한데?', like: '숨은 단서 찾기, 창밖 구경', hate: '대충 넘어가자는 말', prop: '커다란 돋보기', ask: '내가 먼저 눈치챘던 일은?' },
    relational: { line: '혼자보다 함께일 때 더 신나는 친구', say: '다 같이 가자! 너도, 너도!', like: '단체 사진, 갑자기 생긴 모임', hate: '나만 빼고 정한 약속', prop: '여럿이 붙잡는 동그란 튜브', ask: '우리 다음엔 언제 모여?' },
    practical: { line: '생각보다 발이 먼저 나가는 친구', say: '벌써 해 놨는데?', like: '다 지운 할 일 목록, 빠른 답장', hate: '끝나지 않는 회의', prop: '뭐든 들어 있는 작은 가방', ask: '나한테 제일 맡기고 싶은 일은?' },
    perfection: { line: '작은 차이도 놓치지 않는 친구', say: '한 번만 더 확인하고.', like: '깔끔한 정리, 새 연필', hate: '맞춤법 틀린 공지', prop: '잘 깎은 큰 연필', ask: '내가 제일 꼼꼼했던 순간은?' },
    passionate: { line: '좋아하면 온몸으로 표현하는 친구', say: '이거 완전 재밌겠다! 지금 하자!', like: '새로운 도전, 큰 박수', hate: '나중에 하자는 말', prop: '불꽃처럼 휘날리는 망토', ask: '내가 요즘 푹 빠진 건?' }
  };
  Object.entries(K).forEach(([id, v]) => { C.characters[id] = { ...(C.characters[id] || {}), ...v }; });
  /* ★ 참여 횟수 세기: 구글 애널리틱스 측정 ID를 따옴표 사이에 넣으세요. 예) 'G-AB12CD34EF'  비어 있으면 아무것도 보내지 않아요 */
  const GA4_ID = '';
  if (GA4_ID) C.analytics.ga4Id = GA4_ID;
  /* 우리끼리 지문 캐릭터 모으기. on:false 면 숨김. need = 검사를 끝내고 보내 준 친구 수 */
  C.gather = {
    on: true,
    goods: [
      { id: 'wall', need: 1, name: '내 캐릭터 배경화면', desc: '휴대폰 배경으로 써요' },
      { id: 'group', need: 3, name: '우리끼리 단체 사진', desc: '모은 친구가 다 나와요' },
      { id: 'stick', need: 5, name: '내 캐릭터 스티커', desc: '배경이 투명해서 붙여 쓰기 좋아요' }
    ],
    rules: ['친구가 검사를 끝내고 내 캐릭터 보내 주기를 눌러야 1명으로 세요.', '같은 친구가 여러 번 보내도 1명이에요. 이름을 안 쓰고 캐릭터 조합까지 같으면 한 사람으로 봐요.', '내 휴대폰에서 혼자 한 검사는 세지 않아요.', '아이 결과는 모으기에 쓰지 않아요.', '모은 기록은 이 휴대폰에만 저장돼요. 기록을 지우면 함께 사라져요.']
  };
  /* 매달 구독: 자동결제 계약과 해지 처리를 연결한 뒤 true */
  C.monthlyReady = false;
  /* ★ 개발자 확인용: true 면 올린 사이트에서도 결제 버튼을 누를 때 돈 없이 유료 풀이가 열려요(누구나 볼 수 있어요).
     손님에게 알리기 전에 꼭 false 로 바꾸세요. false 여도 주소 뒤에 ?test=1 을 붙이면 열려요. 결제 주소(payment.checkoutUrl)를 넣으면 저절로 실제 결제로 바뀌어요 */
  const OPEN_PAID_FOR_TEST = true;
  C.openPaidForTest = OPEN_PAID_FOR_TEST;
  if (typeof location !== 'undefined' && C.showPlaceholders && !OPEN_PAID_FOR_TEST) {
    let t = false; try { if (/[?&]test=1(&|$)/.test(location.search)) sessionStorage.setItem('fil_test', '1'); t = sessionStorage.getItem('fil_test') === '1'; } catch (e) { /* 저장 막힘 */ }
    if (!t && location.protocol !== 'file:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) C.showPlaceholders = false;
  }
})();
