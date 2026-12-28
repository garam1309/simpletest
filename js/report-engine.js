/* 자동 생성 파일 — 직접 고치지 마세요.
 * 원본: fingerprint-report@b2d182f src/lib/solo/career.ts · src/lib/couple/event.ts(personAxis 구간) · src/lib/fingerprint-types.ts
 * 다시 만들기: node scripts/build_report_engine.mjs */
"use strict";
var FIL_REPORT_ENGINE = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: !0 });
  }, __copyProps = (to, from, except, desc) => {
    if (from && typeof from == "object" || typeof from == "function")
      for (let key of __getOwnPropNames(from))
        !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);

  // ../fingerprint-report/report-engine-entry.ts
  var report_engine_entry_exports = {};
  __export(report_engine_entry_exports, {
    FINGERPRINT_TYPES: () => FINGERPRINT_TYPES,
    WORK_STYLE_DESC: () => WORK_STYLE_DESC,
    computeSoloCareer: () => computeSoloCareer,
    personAxis: () => personAxis,
    resolveFingerprintType: () => resolveFingerprintType,
    typeFamily: () => typeFamily
  });

  // ../fingerprint-report/src/lib/v5-engine/tables.ts
  var POSITION_WEIGHT = {
    1: 60,
    2: 30,
    3: 10,
    4: 10,
    5: 15,
    6: 40,
    7: 30,
    8: 10,
    9: 10,
    10: 15
  }, CORE_POSITIONS = [1, 2, 6, 7];
  var MI_POSITION_NAME = {
    1: "대인관계",
    2: "공간",
    3: "지체율동",
    4: "음악",
    5: "도상",
    6: "자기이해",
    7: "논리수리",
    8: "지체조작",
    9: "언어",
    10: "변식"
  };
  var MI_PRIMARY_AFFINITY = {
    STABLE: ["자기이해", "변식", "지체조작"],
    RESEARCH: ["논리수리", "변식", "공간"],
    EMOTION: ["대인관계", "음악", "지체율동", "언어"],
    OBSERVE: ["공간", "도상", "변식", "논리수리"],
    RELATION: ["대인관계", "언어", "자기이해", "공간"],
    PERFECT: ["논리수리", "변식", "공간", "자기이해"],
    LEADER: ["자기이해", "논리수리", "대인관계", "언어"],
    THINK: ["논리수리", "변식", "자기이해", "공간"],
    REALITY: ["지체조작", "변식", "공간", "자기이해"]
  }, MI_SECONDARY_AFFINITY = {
    STABLE: ["논리수리", "언어", "대인관계"],
    RESEARCH: ["자기이해", "도상", "음악"],
    EMOTION: ["도상", "자기이해", "변식", "지체조작"],
    OBSERVE: ["대인관계", "언어", "자기이해"],
    RELATION: ["도상", "변식", "음악"],
    PERFECT: ["지체조작", "언어", "도상"],
    LEADER: ["공간", "변식", "지체조작"],
    THINK: ["언어", "대인관계", "도상"],
    REALITY: ["논리수리", "대인관계", "언어"]
  };
  var WORK_STYLES = [
    { code: "A", name: "연구·분석형", intelligences: ["논리수리", "변식", "자기이해"] },
    { code: "B", name: "정밀·진단형", intelligences: ["변식", "논리수리", "공간"] },
    { code: "C", name: "스킬·조작형", intelligences: ["지체조작", "공간", "변식"] },
    { code: "D", name: "상담·관계형", intelligences: ["대인관계", "언어", "자기이해"] },
    { code: "E", name: "기획·통합형", intelligences: ["논리수리", "언어", "변식", "공간"] },
    { code: "F", name: "리더·의사결정형", intelligences: ["자기이해", "논리수리", "대인관계"] },
    { code: "G", name: "창작·시각형", intelligences: ["도상", "공간", "변식"] },
    { code: "H", name: "표현·퍼포먼스형", intelligences: ["음악", "지체율동", "언어", "대인관계"] },
    { code: "I", name: "현장·실행형", intelligences: ["지체조작", "공간", "자기이해"] }
  ];

  // ../fingerprint-report/src/lib/fingerprint-types.ts
  var FINGERPRINT_TYPES = [
    { value: "안정", label: "안정형" },
    { value: "감성", label: "감성형" },
    { value: "관찰", label: "관찰형" },
    { value: "관계", label: "관계형" },
    { value: "완벽", label: "완벽형" },
    { value: "리더", label: "리더형" },
    { value: "사고", label: "사고형" },
    { value: "현실", label: "현실형" },
    { value: "연구", label: "연구형" },
    { value: "열정", label: "열정형" },
    { value: "혼합형", label: "혼합형" },
    { value: "특수문형", label: "특수문형" }
    // ★2026-10-05: 고객 노출 라벨에서 "(잡형)" 제거(어감) — 내부 value·매핑은 그대로
  ], FINGERPRINT_TYPE_VALUES = FINGERPRINT_TYPES.map((t) => t.value);
  function resolveFingerprintType(input) {
    let t = input.trim();
    if (!t) return null;
    for (let ft of FINGERPRINT_TYPES) if (t === ft.value || t === ft.label) return ft.value;
    let strip = (s) => s.replace(/형$/, ""), n = strip(t);
    for (let ft of FINGERPRINT_TYPES) if (n === strip(ft.value) || n === strip(ft.label)) return ft.value;
    return null;
  }

  // ../fingerprint-report/src/lib/generate/stageAScores.ts
  var KOREAN_TO_V5 = {
    안정: "STABLE",
    연구: "RESEARCH",
    감성: "EMOTION",
    관찰: "OBSERVE",
    관계: "RELATION",
    완벽: "PERFECT",
    리더: "LEADER",
    사고: "THINK",
    현실: "REALITY",
    열정: "PASSION",
    특수문형: "SPECIAL",
    혼합형: "MIXED"
  };
  function koreanPatternToV5Code(raw) {
    let resolved = resolveFingerprintType(raw) ?? raw.trim();
    return KOREAN_TO_V5[resolved] ?? null;
  }

  // ../fingerprint-report/src/lib/generate/careerMasterData.ts
  var SECTOR_MASTER = [
    { name: "경영·사업 계열", intelligences: ["대인관계", "논리수리", "자기이해"], desc: "조직과 사업을 이끄는 일" },
    { name: "기획·전략 계열", intelligences: ["논리수리", "언어", "대인관계"], desc: "구조를 세우고 방향을 짜는 일" },
    { name: "금융·투자 계열", intelligences: ["논리수리", "대인관계"], desc: "돈의 흐름을 읽고 굴리는 일" },
    { name: "보험·재무설계 계열", intelligences: ["대인관계", "논리수리", "자기이해"], desc: "위험을 대비하고 자산을 설계하는 일" },
    { name: "회계·세무 계열", intelligences: ["논리수리", "자기이해"], desc: "숫자를 정확히 정리하고 관리하는 일" },
    { name: "법률·법무 계열", intelligences: ["언어", "논리수리", "자기이해"], desc: "규칙과 권리를 다루는 일" },
    { name: "행정·공공 계열", intelligences: ["언어", "대인관계", "자기이해"], desc: "공공의 질서를 관리하는 일" },
    { name: "정치·외교 계열", intelligences: ["언어", "대인관계"], desc: "사람과 나라 사이를 조율하는 일" },
    { name: "교육·교수 계열", intelligences: ["언어", "대인관계", "자기이해"], desc: "지식을 전하고 사람을 키우는 일" },
    { name: "상담·심리 계열", intelligences: ["언어", "자기이해", "대인관계"], desc: "마음을 듣고 돌보는 일" },
    { name: "의료·의학 계열", intelligences: ["지체조작", "논리수리", "자기이해"], desc: "생명을 진단하고 치료하는 일" },
    { name: "간호·보건 계열", intelligences: ["지체조작", "대인관계", "자기이해"], desc: "몸을 돌보고 회복을 돕는 일" },
    { name: "생명·바이오 계열", intelligences: ["변식", "논리수리"], desc: "생명의 원리를 밝히는 일" },
    { name: "과학·연구 계열", intelligences: ["논리수리", "변식"], desc: "세상의 원리를 탐구하는 일" },
    { name: "공학·기술 계열", intelligences: ["논리수리", "공간", "지체조작"], desc: "구조를 설계하고 만드는 일" },
    { name: "IT·소프트웨어 계열", intelligences: ["논리수리", "도상"], desc: "코드로 문제를 푸는 일" },
    { name: "AI·데이터 계열", intelligences: ["논리수리", "변식"], desc: "데이터에서 패턴을 찾는 일" },
    { name: "건축·공간 계열", intelligences: ["공간", "도상"], desc: "공간을 설계하고 구성하는 일" },
    { name: "디자인·시각 계열", intelligences: ["도상", "자기이해"], desc: "보이는 것을 아름답게 만드는 일" },
    { name: "미술·창작 계열", intelligences: ["도상", "자기이해"], desc: "손과 눈으로 작품을 빚는 일" },
    { name: "음악·공연 계열", intelligences: ["음악", "자기이해"], desc: "소리와 무대로 감동을 만드는 일" },
    { name: "방송·영상 계열", intelligences: ["언어", "공간", "대인관계"], desc: "장면을 기획하고 담아내는 일" },
    { name: "콘텐츠·미디어 계열", intelligences: ["언어", "대인관계", "자기이해"], desc: "이야기를 만들고 퍼뜨리는 일" },
    { name: "광고·마케팅 계열", intelligences: ["언어", "논리수리", "대인관계"], desc: "마음을 사로잡는 메시지를 만드는 일" },
    { name: "영업·비즈니스 계열", intelligences: ["대인관계", "언어"], desc: "사람을 설득하고 관계를 만드는 일" },
    { name: "서비스·고객관리 계열", intelligences: ["대인관계", "자기이해"], desc: "사람의 마음을 살피고 응대하는 일" },
    { name: "관광·항공·호텔 계열", intelligences: ["대인관계", "언어"], desc: "이동과 환대를 책임지는 일" },
    { name: "스포츠·체육 계열", intelligences: ["지체율동", "자기이해"], desc: "몸으로 한계를 넘는 일" },
    { name: "제조·생산·기능 계열", intelligences: ["지체조작", "논리수리"], desc: "손으로 정확하게 만들어내는 일" },
    { name: "유통·물류·무역 계열", intelligences: ["논리수리", "대인관계"], desc: "물건과 자원의 흐름을 잇는 일" },
    { name: "자연·환경 계열", intelligences: ["변식", "도상", "대인관계"], desc: "자연의 결을 읽고 가꾸고 지키는 일" }
  ], JOB_MASTER = [
    { sector: "경영·사업 계열", job: "비전형 창업가(CEO)", intelligences: ["대인관계", "논리수리"], traits: ["리더형", "열정형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "경영·사업 계열", job: "운영형 경영자(COO)", intelligences: ["대인관계", "논리수리", "자기이해"], traits: ["완벽형", "관계형"], source: "추론", note: "기존 경영·금융·법률 계열에서 재배치" },
    { sector: "경영·사업 계열", job: "ESG·지속가능경영 전문가", intelligences: ["언어", "논리수리", "대인관계"], traits: ["관계형", "사고형"], source: "추론", note: "기존 경영·금융·법률 계열에서 재배치" },
    { sector: "경영·사업 계열", job: "사업개발(BD) 매니저", intelligences: ["대인관계", "논리수리"], traits: ["리더형", "관계형"], source: "추론(초안)", note: null },
    { sector: "경영·사업 계열", job: "프랜차이즈 운영자", intelligences: ["대인관계", "논리수리"], traits: ["현실형", "안정형"], source: "추론(초안)", note: null },
    { sector: "경영·사업 계열", job: "지점장·매장 총괄 관리자", intelligences: ["대인관계", "자기이해"], traits: ["안정형", "리더형"], source: "추론(초안)", note: null },
    { sector: "경영·사업 계열", job: "조직문화·HR 총괄", intelligences: ["대인관계", "자기이해"], traits: ["관계형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "전략 컨설턴트", intelligences: ["논리수리", "언어"], traits: ["사고형", "연구형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "기획·전략 계열", job: "사업기획자(신사업개발)", intelligences: ["논리수리", "언어"], traits: ["연구형", "리더형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "경영기획실 담당자", intelligences: ["논리수리", "언어"], traits: ["완벽형", "사고형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "전사 PM(프로젝트 매니저)", intelligences: ["논리수리", "대인관계"], traits: ["리더형", "관계형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "데이터 기반 의사결정 기획자", intelligences: ["논리수리", "변식"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "그로스해커(스타트업 성장전략)", intelligences: ["논리수리", "언어"], traits: ["열정형", "사고형"], source: "추론(초안)", note: null },
    { sector: "기획·전략 계열", job: "공공정책 기획연구원", intelligences: ["언어", "논리수리"], traits: ["연구형", "안정형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "투자·펀드매니저", intelligences: ["논리수리", "대인관계"], traits: ["리더형", "연구형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "금융·투자 계열", job: "은행원(개인금융)", intelligences: ["논리수리", "대인관계"], traits: ["안정형", "관계형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "증권 트레이더", intelligences: ["논리수리", "자기이해"], traits: ["열정형", "사고형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "자산운용역", intelligences: ["논리수리", "변식"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "PB(프라이빗뱅커)", intelligences: ["대인관계", "논리수리"], traits: ["관계형", "안정형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "벤처캐피털리스트(VC)", intelligences: ["논리수리", "대인관계"], traits: ["리더형", "연구형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "IB(투자은행) 애널리스트", intelligences: ["논리수리", "언어"], traits: ["완벽형", "사고형"], source: "추론(초안)", note: null },
    { sector: "금융·투자 계열", job: "크레딧·신용분석가", intelligences: ["논리수리"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "보험설계사", intelligences: ["대인관계", "자기이해"], traits: ["감성형", "안정형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "손해사정사", intelligences: ["논리수리", "자기이해"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "재무설계사(FP)", intelligences: ["대인관계", "논리수리"], traits: ["안정형", "관계형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "보험 언더라이터(심사역)", intelligences: ["논리수리", "자기이해"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "보험계리사", intelligences: ["논리수리", "변식"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "연금·은퇴설계 전문가", intelligences: ["대인관계", "논리수리"], traits: ["안정형", "관계형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "상속·증여 컨설턴트", intelligences: ["언어", "논리수리"], traits: ["완벽형", "관계형"], source: "추론(초안)", note: null },
    { sector: "보험·재무설계 계열", job: "보험상품 개발자", intelligences: ["논리수리", "언어"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "회계사·재무분석가", intelligences: ["논리수리", "언어"], traits: ["완벽형", "안정형"], source: "경쟁사표", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "회계·세무 계열", job: "세무사", intelligences: ["논리수리", "언어"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "내부감사인", intelligences: ["논리수리", "자기이해"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "원가관리 회계담당자", intelligences: ["논리수리"], traits: ["안정형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "재무제표 분석가", intelligences: ["논리수리", "언어"], traits: ["사고형", "연구형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "세무플래너(절세 컨설턴트)", intelligences: ["논리수리", "대인관계"], traits: ["관계형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "회계·세무 계열", job: "회계법인 컨설턴트", intelligences: ["논리수리", "언어"], traits: ["사고형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "법률·법무 계열", job: "판검사·변호사", intelligences: ["언어", "논리수리", "자기이해"], traits: ["완벽형", "사고형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "법률·법무 계열", job: "노무사·법무사", intelligences: ["언어", "대인관계"], traits: ["관계형", "감성형"], source: "추론", note: "기존 경영·금융·법률 계열에서 재배치" },
    { sector: "법률·법무 계열", job: "법무팀 사내변호사", intelligences: ["언어", "논리수리"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "법률·법무 계열", job: "변리사(특허)", intelligences: ["논리수리", "언어"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "법률·법무 계열", job: "법률사무원(파랄리걸)", intelligences: ["언어", "자기이해"], traits: ["안정형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "법률·법무 계열", job: "법학교수·법학연구자", intelligences: ["언어", "논리수리"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "법률·법무 계열", job: "컴플라이언스·준법감시인", intelligences: ["논리수리", "자기이해"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "행정·공공 계열", job: "정책·공공기획가", intelligences: ["언어", "논리수리"], traits: ["현실형", "리더형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "행정·공공 계열", job: "현장 대응 경찰", intelligences: ["지체율동", "자기이해"], traits: ["리더형", "완벽형"], source: "지문유형자료", note: "기존 공공·안전·체육 계열에서 재배치(원 출처 유지)" },
    { sector: "행정·공공 계열", job: "소방·구조대원", intelligences: ["지체율동", "대인관계"], traits: ["안정형", "감성형"], source: "추론", note: "기존 공공·안전·체육 계열에서 재배치" },
    { sector: "행정·공공 계열", job: "과학수사·감식요원", intelligences: ["논리수리", "지체조작"], traits: ["관찰형", "사고형"], source: "지문유형자료", note: "기존 공공·안전·체육 계열에서 재배치(원 출처 유지)" },
    { sector: "행정·공공 계열", job: "군 장교(조종사·작전 설계 계열)", intelligences: ["대인관계", "지체율동"], traits: ["리더형", "완벽형"], source: "지문유형자료", note: "기존 공공·안전·체육 계열에서 재배치(원 출처 유지)" },
    { sector: "행정·공공 계열", job: "사회운동가·시민단체 활동가", intelligences: ["언어", "대인관계"], traits: ["완벽형", "관계형"], source: "지문유형자료", note: "기존 공공·안전·체육 계열에서 재배치(원 출처 유지)" },
    { sector: "행정·공공 계열", job: "재난안전 전문요원", intelligences: ["지체율동", "논리수리"], traits: ["안정형", "리더형"], source: "추론", note: "기존 공공·안전·체육 계열에서 재배치" },
    { sector: "행정·공공 계열", job: "일반행정 공무원", intelligences: ["언어", "논리수리"], traits: ["안정형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "정치·외교 계열", job: "외교·국제협력 전문가", intelligences: ["언어", "대인관계"], traits: ["현실형", "관계형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "정치·외교 계열", job: "대중 소통형 정치·공공리더", intelligences: ["언어", "대인관계"], traits: ["열정형"], source: "지문유형자료", note: "기존 경영·금융·법률 계열에서 재배치(원 출처 유지)" },
    { sector: "정치·외교 계열", job: "국회의원·지방의원", intelligences: ["언어", "대인관계"], traits: ["리더형", "열정형"], source: "추론(초안)", note: null },
    { sector: "정치·외교 계열", job: "국제기구 종사자(UN 등)", intelligences: ["언어", "대인관계"], traits: ["현실형", "관계형"], source: "추론(초안)", note: null },
    { sector: "정치·외교 계열", job: "정무직 보좌관", intelligences: ["언어", "대인관계"], traits: ["관계형", "사고형"], source: "추론(초안)", note: null },
    { sector: "정치·외교 계열", job: "통상·무역협상가", intelligences: ["언어", "논리수리"], traits: ["사고형", "현실형"], source: "추론(초안)", note: null },
    { sector: "정치·외교 계열", job: "정치평론가·시사평론가", intelligences: ["언어", "자기이해"], traits: ["사고형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "교육·교수 계열", job: "수학·과학 전문강사", intelligences: ["논리수리", "언어"], traits: ["완벽형", "사고형"], source: "추론", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치" },
    { sector: "교육·교수 계열", job: "유치원·초등 교사", intelligences: ["언어", "대인관계"], traits: ["안정형", "열정형"], source: "지문유형자료", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "교육·교수 계열", job: "학교 관리자(교장형)", intelligences: ["대인관계", "논리수리"], traits: ["리더형", "완벽형"], source: "지문유형자료", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "교육·교수 계열", job: "기업교육·강연가", intelligences: ["언어", "대인관계"], traits: ["열정형", "리더형"], source: "지문유형자료", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "교육·교수 계열", job: "에듀테크·교육콘텐츠 기획자", intelligences: ["논리수리", "언어"], traits: ["연구형", "리더형"], source: "추론", note: "기존 교육·상담 계열에서 재배치" },
    { sector: "교육·교수 계열", job: "스토리텔링 교육가(구연동화형)", intelligences: ["언어", "음악"], traits: ["열정형", "감성형"], source: "지문유형자료", note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "교육·교수 계열", job: "대학교수", intelligences: ["언어", "논리수리"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "교육·교수 계열", job: "온라인 강의 크리에이터(교육형)", intelligences: ["언어", "자기이해"], traits: ["열정형", "연구형"], source: "추론(초안)", note: null },
    { sector: "상담·심리 계열", job: "생활지도·상담 교사", intelligences: ["언어", "대인관계", "자기이해"], traits: ["감성형", "관계형"], source: "지문유형자료", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "상담·심리 계열", job: "진로·심리상담사", intelligences: ["언어", "자기이해"], traits: ["안정형", "감성형"], source: "지문유형자료", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치(원 출처 유지)" },
    { sector: "상담·심리 계열", job: "특수교육 전문가", intelligences: ["대인관계", "자기이해"], traits: ["안정형", "관계형"], source: "추론", needsPeople: !0, note: "기존 교육·상담 계열에서 재배치" },
    { sector: "상담·심리 계열", job: "심리치료·임상심리사", intelligences: ["언어", "자기이해"], traits: ["감성형", "관찰형"], source: "경쟁사표", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "상담·심리 계열", job: "코칭 전문가(라이프코치)", intelligences: ["언어", "대인관계"], traits: ["열정형", "관계형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "상담·심리 계열", job: "부부·가족상담사", intelligences: ["언어", "대인관계"], traits: ["감성형", "안정형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "상담·심리 계열", job: "놀이치료사", intelligences: ["대인관계", "자기이해"], traits: ["감성형", "관찰형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "상담·심리 계열", job: "정신건강 사회복지사", intelligences: ["대인관계", "자기이해"], traits: ["안정형", "감성형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "의료·의학 계열", job: "수술형 의사", intelligences: ["지체조작", "논리수리", "공간"], traits: ["리더형", "완벽형"], source: "경쟁사표", note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "의료·의학 계열", job: "상담형 의사(정신건강의학과)", intelligences: ["언어", "대인관계", "자기이해"], traits: ["감성형", "관찰형"], source: "추론", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치" },
    { sector: "의료·의학 계열", job: "임상연구형 의사", intelligences: ["논리수리", "자기이해"], traits: ["연구형", "완벽형"], source: "지문유형자료", note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "의료·의학 계열", job: "전통진단형 한의사", intelligences: ["자기이해", "지체조작"], traits: ["관찰형", "안정형"], source: "추론", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치" },
    { sector: "의료·의학 계열", job: "동물 진료 전문의(수의사)", intelligences: ["지체조작", "자기이해"], traits: ["안정형", "감성형"], source: "경쟁사표", note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "의료·의학 계열", job: "내과 전문의", intelligences: ["논리수리", "자기이해"], traits: ["관찰형", "안정형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "의료·의학 계열", job: "영상의학과 전문의", intelligences: ["논리수리", "도상"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "의료·의학 계열", job: "마취통증의학과 전문의", intelligences: ["지체조작", "논리수리"], traits: ["안정형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "간호·보건 계열", job: "현장 케어형 간호사", intelligences: ["지체조작", "대인관계"], traits: ["안정형", "감성형"], source: "지문유형자료", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "간호·보건 계열", job: "정밀조제형 약사", intelligences: ["논리수리", "지체조작"], traits: ["안정형", "완벽형"], source: "지문유형자료", note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "간호·보건 계열", job: "재활 전문가(물리·작업치료사)", intelligences: ["지체조작", "대인관계"], traits: ["안정형", "감성형"], source: "경쟁사표", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "간호·보건 계열", job: "병원 운영·코디네이터", intelligences: ["대인관계", "논리수리"], traits: ["관계형", "안정형"], source: "경쟁사표", needsPeople: !0, note: "기존 보건·의료 계열에서 재배치(원 출처 유지)" },
    { sector: "간호·보건 계열", job: "응급 현장대응 구조요원", intelligences: ["지체율동", "지체조작"], traits: ["현실형", "리더형"], source: "추론", note: "기존 보건·의료 계열에서 재배치" },
    { sector: "간호·보건 계열", job: "보건정책·의료행정 전문가", intelligences: ["언어", "논리수리"], traits: ["안정형", "완벽형"], source: "추론", note: "기존 보건·의료 계열에서 재배치" },
    { sector: "간호·보건 계열", job: "보건교사", intelligences: ["언어", "대인관계"], traits: ["안정형", "감성형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "간호·보건 계열", job: "임상병리사", intelligences: ["논리수리", "지체조작"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "생명공학 연구원", intelligences: ["변식", "논리수리"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "유전체 분석가", intelligences: ["변식", "논리수리"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "신약개발 연구원", intelligences: ["논리수리", "변식"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "바이오 공정 엔지니어", intelligences: ["논리수리", "지체조작"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "줄기세포·재생의학 연구원", intelligences: ["변식", "자기이해"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "미생물학자", intelligences: ["변식", "논리수리"], traits: ["관찰형", "연구형"], source: "추론(초안)", note: null },
    { sector: "생명·바이오 계열", job: "생물정보학자(바이오인포매틱스)", intelligences: ["논리수리", "변식"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "과학·연구 계열", job: "천문·지구과학 연구원", intelligences: ["논리수리", "공간"], traits: ["연구형", "관찰형"], source: "추론", note: "기존 자연·환경과학 계열에서 재배치" },
    { sector: "과학·연구 계열", job: "신소재·재료공학 연구원", intelligences: ["논리수리", "변식"], traits: ["연구형", "관찰형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "과학·연구 계열", job: "물리학자", intelligences: ["논리수리", "공간"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "과학·연구 계열", job: "화학자", intelligences: ["논리수리", "변식"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "과학·연구 계열", job: "수학자", intelligences: ["논리수리"], traits: ["사고형", "연구형"], source: "추론(초안)", note: null },
    { sector: "과학·연구 계열", job: "기초과학 국책연구소 연구원", intelligences: ["논리수리", "변식"], traits: ["연구형", "안정형"], source: "추론(초안)", note: null },
    { sector: "과학·연구 계열", job: "환경데이터 분석가", intelligences: ["변식", "논리수리"], traits: ["연구형", "사고형"], source: "경쟁사표", note: "기존 자연·환경과학 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "기계설계 엔지니어", intelligences: ["지체조작", "공간"], traits: ["사고형", "완벽형"], source: "지문유형자료", note: "기존 공학·엔지니어링 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "자동차공학 엔지니어", intelligences: ["지체조작", "논리수리"], traits: ["사고형", "완벽형"], source: "지문유형자료", note: "기존 공학·엔지니어링 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "토목·인프라 엔지니어", intelligences: ["공간", "논리수리"], traits: ["사고형", "안정형"], source: "지문유형자료", note: "기존 공학·엔지니어링 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "전기·전자 회로설계 엔지니어", intelligences: ["논리수리", "지체조작"], traits: ["완벽형", "사고형"], source: "지문유형자료", note: "기존 공학·엔지니어링 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "조선·해양공학 엔지니어", intelligences: ["공간", "지체조작"], traits: ["사고형", "완벽형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "공학·기술 계열", job: "에너지·플랜트 엔지니어", intelligences: ["논리수리", "공간"], traits: ["완벽형", "안정형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "공학·기술 계열", job: "특허·기술기획 엔지니어", intelligences: ["논리수리", "언어"], traits: ["사고형", "연구형"], source: "지문유형자료", note: "기존 공학·엔지니어링 계열에서 재배치(원 출처 유지)" },
    { sector: "공학·기술 계열", job: "품질·공정관리 리더", intelligences: ["논리수리", "대인관계"], traits: ["리더형", "완벽형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "하드웨어·임베디드 개발자", intelligences: ["논리수리", "공간", "지체조작"], traits: ["완벽형", "사고형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "서비스·앱 개발자", intelligences: ["논리수리", "도상"], traits: ["연구형", "사고형"], source: "지문유형자료", note: "기존 IT·테크 계열에서 재배치(원 출처 유지)" },
    { sector: "IT·소프트웨어 계열", job: "시스템 아키텍트", intelligences: ["논리수리", "공간"], traits: ["완벽형", "연구형"], source: "지문유형자료", note: "기존 IT·테크 계열에서 재배치(원 출처 유지)" },
    { sector: "IT·소프트웨어 계열", job: "게임 개발자", intelligences: ["논리수리", "도상"], traits: ["사고형", "관찰형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "정보보안 전문가", intelligences: ["논리수리", "자기이해"], traits: ["완벽형", "관찰형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "데이터베이스 관리자", intelligences: ["논리수리"], traits: ["안정형", "완벽형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "IT 컨설턴트", intelligences: ["논리수리", "언어"], traits: ["사고형", "리더형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "IT·소프트웨어 계열", job: "블록체인·웹3 개발자", intelligences: ["논리수리", "공간"], traits: ["사고형", "현실형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "AI·데이터 계열", job: "데이터·AI 분석가", intelligences: ["논리수리", "자기이해"], traits: ["연구형", "관찰형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "AI·데이터 계열", job: "AI·머신러닝 엔지니어", intelligences: ["논리수리", "변식"], traits: ["연구형", "사고형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "AI·데이터 계열", job: "데이터 사이언티스트", intelligences: ["논리수리", "변식"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "AI·데이터 계열", job: "데이터 엔지니어", intelligences: ["논리수리", "공간"], traits: ["완벽형", "사고형"], source: "추론(초안)", note: null },
    { sector: "AI·데이터 계열", job: "MLOps 엔지니어", intelligences: ["논리수리", "공간"], traits: ["완벽형", "연구형"], source: "추론(초안)", note: null },
    { sector: "AI·데이터 계열", job: "컴퓨터비전 연구원", intelligences: ["논리수리", "도상"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "AI·데이터 계열", job: "자연어처리(NLP) 연구원", intelligences: ["논리수리", "언어"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "AI·데이터 계열", job: "추천시스템 엔지니어", intelligences: ["논리수리", "변식"], traits: ["연구형", "사고형"], source: "추론(초안)", note: null },
    { sector: "건축·공간 계열", job: "건축·구조설계 엔지니어", intelligences: ["공간", "논리수리"], traits: ["관찰형", "완벽형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "건축·공간 계열", job: "공간·인테리어 디자이너", intelligences: ["공간", "도상"], traits: ["감성형", "관찰형"], source: "추론", note: "기존 문화·예술 계열에서 재배치" },
    { sector: "건축·공간 계열", job: "조경·도시계획가", intelligences: ["공간", "변식"], traits: ["관찰형", "완벽형"], source: "경쟁사표", note: "기존 자연·환경과학 계열에서 재배치(원 출처 유지)" },
    { sector: "건축·공간 계열", job: "건축가", intelligences: ["공간", "도상"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "건축·공간 계열", job: "도시설계가", intelligences: ["공간", "논리수리"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "건축·공간 계열", job: "실내건축 시공관리자", intelligences: ["공간", "지체조작"], traits: ["현실형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "건축·공간 계열", job: "친환경 건축 컨설턴트", intelligences: ["공간", "변식"], traits: ["연구형", "안정형"], source: "추론(초안)", note: null },
    { sector: "건축·공간 계열", job: "3D프린팅·제조혁신 엔지니어", intelligences: ["공간", "도상"], traits: ["관찰형", "연구형"], source: "추론", note: "기존 공학·엔지니어링 계열에서 재배치" },
    { sector: "디자인·시각 계열", job: "UX/UI 디자이너", intelligences: ["도상", "언어"], traits: ["감성형", "관찰형"], source: "추론", note: "기존 IT·테크 계열에서 재배치" },
    { sector: "디자인·시각 계열", job: "광고 아트디렉터", intelligences: ["도상", "언어"], traits: ["완벽형", "관찰형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "디자인·시각 계열", job: "그래픽 디자이너", intelligences: ["도상", "자기이해"], traits: ["감성형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "디자인·시각 계열", job: "브랜드 아이덴티티(BI) 디자이너", intelligences: ["도상", "언어"], traits: ["완벽형", "감성형"], source: "추론(초안)", note: null },
    { sector: "디자인·시각 계열", job: "프로덕트(제품) 디자이너", intelligences: ["도상", "공간"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "디자인·시각 계열", job: "편집 디자이너", intelligences: ["도상", "언어"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "디자인·시각 계열", job: "모션그래픽 디자이너", intelligences: ["도상", "음악"], traits: ["감성형", "연구형"], source: "추론(초안)", note: null },
    { sector: "디자인·시각 계열", job: "타이포그래피 디자이너", intelligences: ["도상", "언어"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "미술·창작 계열", job: "순수미술·일러스트 작가", intelligences: ["도상", "자기이해"], traits: ["관찰형", "연구형"], source: "지문유형자료", note: "기존 문화·예술 계열에서 재배치(원 출처 유지)" },
    { sector: "미술·창작 계열", job: "패션 디자이너", intelligences: ["도상", "자기이해"], traits: ["감성형", "관찰형"], source: "지문유형자료", note: "기존 문화·예술 계열에서 재배치(원 출처 유지)" },
    { sector: "미술·창작 계열", job: "조각가", intelligences: ["도상", "지체조작"], traits: ["관찰형", "연구형"], source: "추론(초안)", note: null },
    { sector: "미술·창작 계열", job: "공예가(도자기·목공예 등)", intelligences: ["지체조작", "도상"], traits: ["안정형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "미술·창작 계열", job: "상업 일러스트레이터", intelligences: ["도상", "언어"], traits: ["감성형", "연구형"], source: "추론(초안)", note: null },
    { sector: "미술·창작 계열", job: "캐릭터 디자이너", intelligences: ["도상", "자기이해"], traits: ["감성형", "연구형"], source: "추론(초안)", note: null },
    { sector: "미술·창작 계열", job: "만화가", intelligences: ["도상", "언어"], traits: ["관찰형", "연구형"], source: "추론(초안)", note: null },
    { sector: "음악·공연 계열", job: "작곡가·연주가", intelligences: ["음악", "자기이해"], traits: ["감성형", "열정형"], source: "지문유형자료", note: "기존 문화·예술 계열에서 재배치(원 출처 유지)" },
    { sector: "음악·공연 계열", job: "무용가·안무가", intelligences: ["지체율동", "음악"], traits: ["감성형", "열정형"], source: "추론", note: "기존 문화·예술 계열에서 재배치" },
    { sector: "음악·공연 계열", job: "공연 연출가", intelligences: ["언어", "대인관계", "공간"], traits: ["리더형", "열정형"], source: "지문유형자료", note: "기존 문화·예술 계열에서 재배치(원 출처 유지)" },
    { sector: "음악·공연 계열", job: "가수(보컬리스트)", intelligences: ["음악", "자기이해"], traits: ["감성형", "열정형"], source: "추론(초안)", note: null },
    { sector: "음악·공연 계열", job: "지휘자", intelligences: ["음악", "대인관계"], traits: ["리더형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "음악·공연 계열", job: "뮤지컬 배우", intelligences: ["음악", "자기이해"], traits: ["감성형", "열정형"], source: "추론(초안)", note: null },
    { sector: "음악·공연 계열", job: "음향엔지니어", intelligences: ["음악", "논리수리"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "방송·영상 계열", job: "방송 PD·연출", intelligences: ["언어", "대인관계", "공간"], traits: ["리더형", "열정형"], source: "지문유형자료", note: "기존 미디어·콘텐츠 계열에서 재배치(원 출처 유지)" },
    { sector: "방송·영상 계열", job: "영화감독", intelligences: ["언어", "공간"], traits: ["관찰형", "리더형"], source: "지문유형자료", note: "기존 문화·예술 계열에서 재배치(원 출처 유지)" },
    { sector: "방송·영상 계열", job: "영상 편집자·촬영감독", intelligences: ["공간", "도상"], traits: ["관찰형", "완벽형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "방송·영상 계열", job: "뉴미디어 PD(숏폼 전문)", intelligences: ["언어", "공간"], traits: ["열정형", "사고형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "방송·영상 계열", job: "조명감독", intelligences: ["공간", "도상"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "방송·영상 계열", job: "영상제작 프로듀서", intelligences: ["대인관계", "논리수리"], traits: ["리더형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "방송·영상 계열", job: "다큐멘터리 제작자", intelligences: ["언어", "자기이해"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "콘텐츠·미디어 계열", job: "크리에이터(유튜버·스트리머)", intelligences: ["언어", "대인관계"], traits: ["열정형", "감성형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "콘텐츠 작가·에디터", intelligences: ["언어", "자기이해"], traits: ["연구형", "관찰형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "웹툰·웹소설 작가", intelligences: ["언어", "도상"], traits: ["관찰형", "연구형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "팟캐스트·오디오 콘텐츠 제작자", intelligences: ["언어", "음악"], traits: ["감성형", "연구형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "브이로거·라이프스타일 크리에이터", intelligences: ["언어", "자기이해"], traits: ["감성형", "열정형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "방송작가", intelligences: ["언어", "자기이해"], traits: ["관찰형", "연구형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "게임 스트리머·e스포츠 크리에이터", intelligences: ["지체조작", "자기이해"], traits: ["열정형", "완벽형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "콘텐츠·미디어 계열", job: "게임 기획자(콘텐츠 디렉터)", intelligences: ["논리수리", "언어", "도상"], traits: ["사고형", "리더형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "광고·마케팅 계열", job: "브랜드·마케팅 기획자", intelligences: ["언어", "논리수리", "대인관계"], traits: ["관계형", "완벽형"], source: "지문유형자료", note: "기존 미디어·콘텐츠 계열에서 재배치(원 출처 유지)" },
    { sector: "광고·마케팅 계열", job: "SNS·인플루언서 마케터", intelligences: ["언어", "대인관계"], traits: ["열정형", "관계형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "광고·마케팅 계열", job: "광고 카피라이터", intelligences: ["언어", "자기이해"], traits: ["사고형", "감성형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "광고·마케팅 계열", job: "디지털 PR 전문가", intelligences: ["언어", "대인관계"], traits: ["관계형", "열정형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "광고·마케팅 계열", job: "콘텐츠 데이터 분석가", intelligences: ["논리수리", "언어"], traits: ["연구형", "사고형"], source: "추론", note: "기존 미디어·콘텐츠 계열에서 재배치" },
    { sector: "광고·마케팅 계열", job: "퍼포먼스 마케터", intelligences: ["논리수리", "언어"], traits: ["사고형", "연구형"], source: "추론(초안)", note: null },
    { sector: "광고·마케팅 계열", job: "브랜드 매니저", intelligences: ["언어", "대인관계"], traits: ["완벽형", "관계형"], source: "추론(초안)", note: null },
    { sector: "영업·비즈니스 계열", job: "B2B 영업전문가", intelligences: ["대인관계", "언어"], traits: ["관계형", "현실형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "영업·비즈니스 계열", job: "세일즈매니저", intelligences: ["대인관계", "언어"], traits: ["리더형", "열정형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "영업·비즈니스 계열", job: "기술영업(Technical Sales)", intelligences: ["논리수리", "대인관계"], traits: ["사고형", "관계형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "영업·비즈니스 계열", job: "해외영업 담당자", intelligences: ["언어", "대인관계"], traits: ["현실형", "관계형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "영업·비즈니스 계열", job: "영업기획자", intelligences: ["논리수리", "대인관계"], traits: ["사고형", "리더형"], source: "추론(초안)", note: null },
    { sector: "영업·비즈니스 계열", job: "리테일 영업사원", intelligences: ["대인관계", "자기이해"], traits: ["감성형", "열정형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "영업·비즈니스 계열", job: "세일즈 트레이너", intelligences: ["언어", "대인관계"], traits: ["열정형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "서비스·고객관리 계열", job: "고객관리·CS 매니저", intelligences: ["대인관계", "자기이해"], traits: ["감성형", "안정형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "서비스·고객관리 계열", job: "비서·행정지원 전문가", intelligences: ["언어", "자기이해"], traits: ["안정형", "감성형"], source: "지문유형자료", note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "서비스·고객관리 계열", job: "상담원(고객상담)", intelligences: ["언어", "자기이해"], traits: ["감성형", "안정형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "서비스·고객관리 계열", job: "뷰티·헤어 전문가", intelligences: ["도상", "대인관계"], traits: ["감성형", "관찰형"], source: "추론", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치" },
    { sector: "서비스·고객관리 계열", job: "반려동물 훈련사·펫시터", intelligences: ["지체율동", "대인관계"], traits: ["감성형", "안정형"], source: "추론", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치" },
    { sector: "서비스·고객관리 계열", job: "서비스매니저(운영)", intelligences: ["대인관계", "논리수리"], traits: ["안정형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "서비스·고객관리 계열", job: "VOC(고객의견) 분석가", intelligences: ["언어", "논리수리"], traits: ["관찰형", "연구형"], source: "추론(초안)", note: null },
    { sector: "서비스·고객관리 계열", job: "콜센터 슈퍼바이저", intelligences: ["대인관계", "언어"], traits: ["안정형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "관광·항공·호텔 계열", job: "항공·호텔 승무원(케어형)", intelligences: ["대인관계", "언어"], traits: ["감성형", "관계형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "관광·항공·호텔 계열", job: "웨딩·파티 플래너", intelligences: ["대인관계", "도상"], traits: ["감성형", "열정형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "관광·항공·호텔 계열", job: "여행 가이드·인솔자", intelligences: ["언어", "대인관계"], traits: ["감성형", "열정형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "관광·항공·호텔 계열", job: "이벤트 기획·진행자", intelligences: ["대인관계", "언어"], traits: ["감성형", "열정형"], source: "지문유형자료", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "관광·항공·호텔 계열", job: "호텔리어(운영형)", intelligences: ["대인관계", "논리수리"], traits: ["안정형", "관계형"], source: "추론", needsPeople: !0, note: "기존 서비스·환대 계열에서 재배치" },
    { sector: "관광·항공·호텔 계열", job: "여행상품 중개·기획가", intelligences: ["대인관계", "논리수리"], traits: ["관계형", "감성형"], source: "지문유형자료", note: "기존 서비스·환대 계열에서 재배치(원 출처 유지)" },
    { sector: "관광·항공·호텔 계열", job: "크루즈·리조트 매니저", intelligences: ["대인관계", "논리수리"], traits: ["안정형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "관광·항공·호텔 계열", job: "관광통역안내사", intelligences: ["언어", "대인관계"], traits: ["열정형", "관계형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "관광·항공·호텔 계열", job: "요리사(셰프)", intelligences: ["지체조작", "변식"], traits: ["열정형", "현실형"], source: "추론(초안)", note: "사용자 요청(2026-09-02): 열정형 지문을 가진 사람 중 요리사가 많다는 관찰 + 최근 유망 직종이라는 판단. 원본 지문 자료(pdf1~4)는 열정형을 특정 직업군으로 한정하지 않아 직접 인용 근거는 없음 — 열정형 핵심특성(몰입·표현력·독창적 결과물·흥미 분야 고에너지)과 지체조작(손기술)·변식(맛·재료 변별) 지능 정의를 근거로 추론. 검토 필요." },
    { sector: "스포츠·체육 계열", job: "프로 운동선수", intelligences: ["지체율동"], traits: ["열정형", "완벽형"], source: "추론", note: "기존 공공·안전·체육 계열에서 재배치" },
    {
      sector: "스포츠·체육 계열",
      job: "종목 코치·감독",
      intelligences: ["지체율동", "대인관계"],
      traits: ["리더형", "완벽형"],
      source: "지문유형자료",
      needsPeople: !0,
      note: "기존 공공·안전·체육 계열에서 재배치. ★2026-09-06: 리더형='이끄는' 성향이므로 단체 종목, 완벽형='정밀 지향' 성향이므로 개인 종목으로 traitExamples 분리 복원(계열 재배치 과정에서 누락됐던 것을 재계열화 커밋 병합 시 복원).",
      traitExamples: {
        리더형: "축구·농구·배구 등 단체 종목",
        완벽형: "사격·양궁·탁구 등 개인 종목"
      }
    },
    { sector: "스포츠·체육 계열", job: "생활체육 지도자", intelligences: ["지체율동", "대인관계"], traits: ["감성형", "안정형"], source: "추론", needsPeople: !0, note: "기존 공공·안전·체육 계열에서 재배치" },
    { sector: "스포츠·체육 계열", job: "스포츠 트레이너(피트니스)", intelligences: ["지체율동", "지체조작"], traits: ["현실형", "완벽형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "스포츠·체육 계열", job: "스포츠에이전트", intelligences: ["대인관계", "논리수리"], traits: ["관계형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "스포츠·체육 계열", job: "스포츠 마케터", intelligences: ["언어", "대인관계"], traits: ["열정형", "리더형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "스포츠·체육 계열", job: "심판·경기운영위원", intelligences: ["논리수리", "지체율동"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "스포츠·체육 계열", job: "스포츠 재활사", intelligences: ["지체조작", "대인관계"], traits: ["안정형", "관찰형"], source: "추론(초안)", needsPeople: !0, note: null },
    { sector: "제조·생산·기능 계열", job: "생산기술자", intelligences: ["지체조작", "논리수리"], traits: ["사고형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "설비정비사", intelligences: ["지체조작", "논리수리"], traits: ["현실형", "안정형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "품질검사원", intelligences: ["논리수리", "지체조작"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "용접·기계가공 기능인", intelligences: ["지체조작", "공간"], traits: ["현실형", "안정형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "자동차정비사", intelligences: ["지체조작", "논리수리"], traits: ["현실형", "안정형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "CNC 프로그래머", intelligences: ["논리수리", "지체조작"], traits: ["완벽형", "사고형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "생산관리자", intelligences: ["논리수리", "대인관계"], traits: ["리더형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "제조·생산·기능 계열", job: "모형·목형 제작 기능인", intelligences: ["지체조작", "공간"], traits: ["관찰형", "안정형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "물류관리자", intelligences: ["논리수리", "대인관계"], traits: ["안정형", "리더형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "무역전문가(수출입)", intelligences: ["언어", "논리수리"], traits: ["현실형", "사고형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "MD(상품기획자)", intelligences: ["논리수리", "대인관계"], traits: ["관찰형", "리더형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "공급망관리(SCM) 전문가", intelligences: ["논리수리", "대인관계"], traits: ["사고형", "완벽형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "통관사", intelligences: ["언어", "논리수리"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "이커머스 운영 매니저", intelligences: ["논리수리", "언어"], traits: ["리더형", "사고형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "창고·배송 운영관리자", intelligences: ["논리수리", "지체조작"], traits: ["안정형", "현실형"], source: "추론(초안)", note: null },
    { sector: "유통·물류·무역 계열", job: "소싱·바이어", intelligences: ["대인관계", "논리수리"], traits: ["관계형", "현실형"], source: "추론(초안)", note: null },
    { sector: "자연·환경 계열", job: "생태·환경 디자이너", intelligences: ["변식", "도상", "공간"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 공간 설계 작업이라 공간지능이 받쳐줘야 함." },
    { sector: "자연·환경 계열", job: "과학·자연 일러스트레이터", intelligences: ["도상", "변식", "지체조작"], traits: ["관찰형", "감성형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 세밀하게 그리는 손 조작(지체조작)이 받쳐줘야 함." },
    { sector: "자연·환경 계열", job: "플로리스트·플라워 디자이너", intelligences: ["도상", "변식", "지체조작"], traits: ["감성형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 꽃과 식물을 손으로 다루는 작업 — 지체조작." },
    { sector: "자연·환경 계열", job: "정원·가드닝 디자이너", intelligences: ["도상", "변식", "공간"], traits: ["관찰형", "안정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 정원 배치·구성 — 공간지능." },
    { sector: "자연·환경 계열", job: "수목원·식물원 큐레이터", intelligences: ["변식", "도상"], traits: ["관찰형", "연구형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "자연·환경 계열", job: "동물원·수족관 전시 기획자", intelligences: ["변식", "도상", "공간"], traits: ["관찰형", "안정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 전시 동선과 공간 구성 — 공간지능." },
    { sector: "자연·환경 계열", job: "자연 다큐멘터리 PD·촬영감독", intelligences: ["도상", "변식", "공간"], traits: ["관찰형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 영상 감독류는 화면 구성·공간 감각이 받쳐줘야 함(사용자 지적). 방송·영상 계열의 '다큐멘터리 제작자'와 구분: 자연·생태 전문." },
    { sector: "자연·환경 계열", job: "동식물 생태 사진작가", intelligences: ["도상", "변식", "공간"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 프레임 구도·공간 감각 — 공간지능." },
    { sector: "자연·환경 계열", job: "숲·생태 해설가", intelligences: ["변식", "대인관계", "언어"], traits: ["감성형", "관찰형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 자연을 말로 풀어 전달 — 언어지능." },
    { sector: "자연·환경 계열", job: "환경교육·생태체험 기획자", intelligences: ["변식", "대인관계", "도상"], traits: ["관계형", "감성형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "자연·환경 계열", job: "생태관광(에코투어) 가이드", intelligences: ["대인관계", "변식", "언어"], traits: ["관계형", "현실형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 안내·설명 — 언어지능." },
    { sector: "자연·환경 계열", job: "산림·자연치유 지도사", intelligences: ["변식", "대인관계"], traits: ["감성형", "안정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "자연·환경 계열", job: "원예치료사", intelligences: ["변식", "대인관계", "도상"], traits: ["감성형", "안정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "자연·환경 계열", job: "반려동물 행동 상담사", intelligences: ["변식", "대인관계"], traits: ["감성형", "관찰형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 서비스·고객관리 계열의 '반려동물 훈련사·펫시터'와 구분: 행동 관찰·상담 중심." },
    { sector: "자연·환경 계열", job: "스마트팜·도시농업 설계가", intelligences: ["변식", "공간"], traits: ["연구형", "현실형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "자연·환경 계열", job: "조향사(향수·아로마 디자이너)", intelligences: ["변식", "도상"], traits: ["감성형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 자연탐구 연계는 '천연 소재 관찰' 관점 — 검수 시 유지 여부 확인." },
    { sector: "자연·환경 계열", job: "친환경·업사이클 제품 디자이너", intelligences: ["도상", "변식", "공간"], traits: ["연구형", "현실형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 입체 제품 구상 — 공간지능." },
    { sector: "자연·환경 계열", job: "푸드 스타일리스트", intelligences: ["도상", "변식", "지체조작"], traits: ["감성형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 음식을 손으로 정교하게 세팅 — 지체조작(공간지능으로 대체 가능). 자연탐구 연계는 '식재료 관찰' 관점 — 검수 시 유지 여부 확인." },
    { sector: "자연·환경 계열", job: "생태음향(사운드스케이프) 연구원", intelligences: ["변식", "음악"], traits: ["연구형", "관찰형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "이미지 컨설턴트·퍼스널 스타일리스트", intelligences: ["도상", "대인관계", "공간"], traits: ["감성형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 전체 실루엣·코디 균형 — 공간지능(손 조작 쪽이면 지체조작으로 대체 가능)." },
    { sector: "방송·영상 계열", job: "인물·웨딩 포토그래퍼", intelligences: ["도상", "대인관계", "공간"], traits: ["감성형", "열정형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 촬영 구도·공간 감각 — 공간지능." },
    { sector: "미술·창작 계열", job: "전시 기획자·큐레이터(미술관·갤러리)", intelligences: ["도상", "대인관계", "공간"], traits: ["관찰형", "감성형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 전시 공간 배치 — 공간지능." },
    { sector: "광고·마케팅 계열", job: "비주얼 머천다이저(VMD)", intelligences: ["도상", "대인관계", "공간"], traits: ["열정형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 매장 진열·동선 연출 — 공간지능." },
    { sector: "방송·영상 계열", job: "뮤직비디오 감독", intelligences: ["도상", "음악", "공간"], traits: ["열정형", "리더형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 영상 감독류는 공간지능이 받쳐줘야 함(사용자 지적)." },
    { sector: "음악·공연 계열", job: "무대 디자이너(공연 미술)", intelligences: ["도상", "음악", "공간"], traits: ["완벽형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. '조명감독'(기존)과 구분: 무대 미술 중심." },
    { sector: "디자인·시각 계열", job: "앨범 아트워크·음악 비주얼 디자이너", intelligences: ["도상", "음악"], traits: ["감성형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "미술·창작 계열", job: "미디어아트·인터랙티브 아티스트", intelligences: ["도상", "공간", "음악"], traits: ["열정형", "연구형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 설치·체험 작품이라 공간지능이 받쳐줘야 함." },
    { sector: "상담·심리 계열", job: "음악치료사", intelligences: ["음악", "대인관계", "자기이해"], traits: ["감성형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "음악·공연 계열", job: "공연·문화 기획자", intelligences: ["대인관계", "음악"], traits: ["관계형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "교육·교수 계열", job: "실용음악·음악 교육자", intelligences: ["음악", "대인관계"], traits: ["감성형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 받침지능: 가르치는 직업이라 대인관계가 높아야 함(사용자 확인 — 현행 유지)." },
    { sector: "방송·영상 계열", job: "엔터테인먼트 매니저·아티스트 에이전트", intelligences: ["대인관계", "음악"], traits: ["관계형", "열정형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. 스포츠 분야의 '스포츠에이전트'(기존)와 대응되는 연예 분야 직업." },
    { sector: "방송·영상 계열", job: "방송 진행자(MC)·라디오 DJ", intelligences: ["대인관계", "음악", "언어"], traits: ["열정형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "음악·공연 계열", job: "뮤지컬·공연 제작 PD", intelligences: ["대인관계", "음악", "도상"], traits: ["리더형", "열정형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. '공연 연출가'(기존)와 구분: 제작·조율 중심." },
    { sector: "음악·공연 계열", job: "사운드 디자이너(영화·게임 음향)", intelligences: ["음악", "변식"], traits: ["관찰형", "완벽형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요. '음향엔지니어'(기존)와 구분: 소리 창작 중심." },
    { sector: "AI·데이터 계열", job: "음성·음향 분석 연구원", intelligences: ["음악", "변식", "논리수리"], traits: ["연구형", "사고형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "상담·심리 계열", job: "사운드 힐링 전문가", intelligences: ["음악", "변식"], traits: ["감성형", "관찰형"], source: "추론(초안)", note: "2026-10-05 사용자 요청: 도상·대인관계·음악·변식 조합 직업 보강(docs/직업군_신규후보_자연환경_초안.xlsx). 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "헤어 디자이너", intelligences: ["지체조작", "도상", "대인관계"], traits: ["감성형", "관찰형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 손기술(지체조작)·미적 감각(도상)·고객 응대(대인관계) 조합의 뷰티 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "메이크업 아티스트", intelligences: ["지체조작", "도상", "대인관계"], traits: ["감성형", "열정형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 손기술·미적 감각·고객 응대 조합의 뷰티 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "네일 아티스트", intelligences: ["지체조작", "도상", "대인관계"], traits: ["완벽형", "관찰형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 섬세한 손기술·미적 감각·고객 응대 조합의 뷰티 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "피부관리사(에스테티션)", intelligences: ["지체조작", "대인관계", "자기이해"], traits: ["안정형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 손기술·고객 응대·상태 파악 조합의 뷰티 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "서비스·고객관리 계열", job: "바리스타", intelligences: ["지체조작", "대인관계", "변식"], traits: ["안정형", "관계형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 손기술(추출)·맛 변별(변식)·고객 응대 조합의 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "제조·생산·기능 계열", job: "제과·제빵사", intelligences: ["지체조작", "변식"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 손기술·맛과 질감의 변별(변식) 조합의 손기술 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "미술·창작 계열", job: "주얼리·금속공예 디자이너", intelligences: ["지체조작", "도상"], traits: ["완벽형", "관찰형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 정교한 손기술·형태 감각(도상) 조합의 손기술 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "간호·보건 계열", job: "치과기공사", intelligences: ["지체조작", "공간"], traits: ["완벽형", "안정형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 정밀한 손기술·입체 감각(공간) 조합의 보건 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "간호·보건 계열", job: "안경사", intelligences: ["지체조작", "논리수리", "대인관계"], traits: ["안정형", "현실형"], source: "추론(초안)", needsPeople: !0, note: "2026-11-19 사용자 요청: 정밀 가공·측정·고객 상담 조합의 보건 직업 보강. 추론 초안 — 검수 필요." },
    { sector: "교육·교수 계열", job: "교육 콘텐츠 작가(교재·문제집 집필)", intelligences: ["언어", "논리수리"], traits: ["연구형", "완벽형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 사람을 직접 만나지 않고 혼자 준비해 전달하는 비대면 교육 직업 보강(대인관계 순위가 낮은 경우 대비). 추론 초안 — 검수 필요." },
    { sector: "교육·교수 계열", job: "온라인 코딩·IT 강사", intelligences: ["논리수리", "언어"], traits: ["연구형", "사고형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 온라인으로 가르치는 비대면 교육 직업 보강(대인관계 순위가 낮은 경우 대비). 추론 초안 — 검수 필요." },
    { sector: "교육·교수 계열", job: "인터넷 강의 강사(입시·자격증)", intelligences: ["언어", "논리수리"], traits: ["열정형", "완벽형"], source: "추론(초안)", note: "2026-11-19 사용자 요청: 영상 강의 중심의 비대면 교육 직업 보강(대인관계 순위가 낮은 경우 대비). 추론 초안 — 검수 필요." }
  ];

  // ../fingerprint-report/src/lib/generate/careerMaster.ts
  function normalizeTrait(label) {
    return label.endsWith("형") ? label : `${label}형`;
  }
  var SECTOR_TRAIT_AFFINITY = {
    "경영·사업 계열": ["리더형"],
    "영업·비즈니스 계열": ["리더형"],
    "정치·외교 계열": ["관계형"],
    "기획·전략 계열": ["관계형"],
    "상담·심리 계열": ["감성형", "관계형"],
    "교육·교수 계열": ["감성형"],
    "서비스·고객관리 계열": ["감성형"],
    "관광·항공·호텔 계열": ["감성형"],
    "회계·세무 계열": ["완벽형"],
    "법률·법무 계열": ["완벽형"],
    "행정·공공 계열": ["안정형"],
    "간호·보건 계열": ["안정형"],
    "보험·재무설계 계열": ["안정형"],
    "과학·연구 계열": ["연구형", "관찰형"],
    "생명·바이오 계열": ["연구형"],
    "의료·의학 계열": ["관찰형"],
    "AI·데이터 계열": ["연구형", "사고형"],
    "IT·소프트웨어 계열": ["사고형"],
    "공학·기술 계열": ["사고형", "현실형"],
    "제조·생산·기능 계열": ["현실형"],
    "스포츠·체육 계열": ["현실형"],
    "자연·환경 계열": ["관찰형"]
  }, ART_ENTERTAINMENT_SECTORS = /* @__PURE__ */ new Set([
    "음악·공연 계열",
    "방송·영상 계열",
    "콘텐츠·미디어 계열",
    "광고·마케팅 계열",
    "미술·창작 계열"
  ]);
  var CORE_WEIGHT_TOTAL = CORE_POSITIONS.reduce((s, p) => s + (POSITION_WEIGHT[p] ?? 0), 0);
  var ALL_TRAIT_TYPES = ["안정형", "연구형", "감성형", "관찰형", "관계형", "완벽형", "리더형", "사고형", "현실형", "열정형"], AXIS_DEFS = [
    {
      key: "solo-collab",
      label: "솔로 ↔ 협업",
      onLabel: "협업형",
      offLabel: "몰입형",
      onPole: "함께할 때 힘이 나요",
      offPole: "혼자 몰입할 때 힘이 나요",
      scores: { 안정형: 4, 연구형: 3, 감성형: 9, 관찰형: 6, 관계형: 9, 완벽형: 2, 리더형: 2, 사고형: 2, 현실형: 5, 열정형: 6 },
      descFor: (d, names) => d === "on" ? `${names} 기질이 두드러져, 사람과 부대끼며 관계 속에서 에너지를 얻는 편이에요. 팀·현장·서비스 중심의 일에서 강점이 살아납니다.` : `${names} 기질이 두드러져, 혼자 몰입해 깊이 파고들 때 에너지를 얻는 편이에요. 분석·연구 중심의 일에서 강점이 살아납니다.`
    },
    {
      key: "creative-system",
      label: "창의 ↔ 체계",
      onLabel: "체계형",
      offLabel: "창의형",
      onPole: "정해진 틀을 정교하게 다뤄요",
      offPole: "새로운 방식을 만들어요",
      scores: { 안정형: 9, 연구형: 2, 감성형: 5, 관찰형: 2, 관계형: 3, 완벽형: 9, 리더형: 5, 사고형: 6, 현실형: 6, 열정형: 2 },
      descFor: (d, names) => d === "on" ? `${names} 특유의 원칙·꼼꼼함이 더해져, 순서와 기준이 뚜렷한 일을 안정적으로 완수하는 데 강해요.` : `${names} 기질이 더해져, 익숙한 틀보다 새로운 방식을 궁리할 때 몰입도가 올라가는 편이에요.`
    },
    {
      key: "lead-support",
      label: "주도 ↔ 조력",
      onLabel: "조력형",
      offLabel: "주도형",
      onPole: "곁에서 도울 때 빛나요",
      offPole: "직접 앞장서서 이끌어요",
      scores: { 안정형: 8, 연구형: 7, 감성형: 8, 관찰형: 5, 관계형: 5, 완벽형: 2, 리더형: 0, 사고형: 7, 현실형: 2, 열정형: 4 },
      descFor: (d, names) => d === "on" ? `${names} 특유의 조율 감각이 더해져, 앞에 나서기보다 사람들 사이를 매끄럽게 잇는 역할에서 빛을 발해요.` : `${names} 기질이 두드러져, 방향을 정하고 사람들을 이끄는 역할에서 힘을 발휘하는 편이에요.`
    },
    {
      key: "stable-challenge",
      label: "안정 ↔ 도전",
      onLabel: "도전형",
      offLabel: "안정형",
      onPole: "새로운 도전이 설레요",
      offPole: "익숙한 방식일 때 안심돼요",
      scores: { 안정형: 1, 연구형: 7, 감성형: 4, 관찰형: 6, 관계형: 5, 완벽형: 3, 리더형: 8, 사고형: 3, 현실형: 5, 열정형: 8 },
      descFor: (d, names) => d === "on" ? `${names} 기질이 더해지면, 낯선 시도와 변화가 있는 환경에서 오히려 몰입도가 올라가는 편이에요.` : `${names} 기질이 두드러져, 예측 가능하고 익숙한 환경에서 꾸준히 실력을 쌓는 편이에요.`
    }
  ];
  function computeCareerAxes(traits) {
    let countOf = (label) => {
      var _a;
      return ((_a = traits.find((t) => normalizeTrait(t.label) === label)) == null ? void 0 : _a.count) ?? 0;
    }, totalCount = ALL_TRAIT_TYPES.reduce((s, t) => s + countOf(t), 0);
    return AXIS_DEFS.map((def) => {
      let onSum = ALL_TRAIT_TYPES.reduce((s, t) => s + countOf(t) * (def.scores[t] ?? 5), 0), percent = totalCount === 0 ? 50 : Math.round(onSum / (10 * totalCount) * 100), dominant = percent >= 50 ? "on" : "off", present = ALL_TRAIT_TYPES.filter((t) => countOf(t) > 0), leanScore = (t) => dominant === "on" ? def.scores[t] ?? 5 : 10 - (def.scores[t] ?? 5), leaning = present.filter((t) => leanScore(t) > 5).sort((a, b) => leanScore(b) - leanScore(a) || countOf(b) - countOf(a)), fallback = [...present].sort((a, b) => countOf(b) - countOf(a)), chosen = (leaning.length > 0 ? leaning : fallback).slice(0, 2), names = chosen.length > 0 ? chosen.join("·") : dominant === "on" ? def.onLabel : def.offLabel;
      return {
        key: def.key,
        label: def.label,
        onLabel: def.onLabel,
        offLabel: def.offLabel,
        onPole: def.onPole,
        offPole: def.offPole,
        percent,
        dominant,
        desc: def.descFor(dominant, names)
      };
    });
  }

  // ../fingerprint-report/src/lib/solo/career.ts
  var WORK_STYLE_DESC = {
    A: "원리를 깊이 파고들어 답을 찾는 일",
    B: "작은 차이를 잡아내 정확하게 판단하는 일",
    C: "손과 도구로 정교하게 만들어 내는 일",
    D: "사람의 이야기를 듣고 곁에서 돕는 일",
    E: "정보를 모아 큰 그림과 계획을 세우는 일",
    F: "방향을 정하고 사람을 이끄는 일",
    G: "이미지와 공간으로 새로운 것을 만드는 일",
    H: "말·몸·소리로 사람들 앞에서 표현하는 일",
    I: "현장에서 직접 움직이며 결과를 내는 일"
  }, SOURCE_SCORE = { 지문유형자료: 3, 경쟁사표: 2, 추론: 1, "추론(초안)": 1 }, SECTOR_COUNT = 3, JOBS_PER_SECTOR = 4, TRAIT_SECTOR_FACTOR = 0.8, canon = (s) => {
    var _a;
    let v = resolveFingerprintType(s);
    return ((_a = FINGERPRINT_TYPES.find((t) => t.value === v)) == null ? void 0 : _a.label) ?? s.trim();
  };
  function computeSoloCareer(p) {
    let fingers = [
      { type: canon(p.core), pos: 1, w: POSITION_WEIGHT[1] },
      { type: canon(p.coreR), pos: 6, w: POSITION_WEIGHT[6] },
      { type: canon(p.subR), pos: 7, w: POSITION_WEIGHT[7] },
      { type: canon(p.sub), pos: 2, w: POSITION_WEIGHT[2] }
    ], intel = /* @__PURE__ */ new Map(), add = (k, v) => intel.set(k, (intel.get(k) ?? 0) + v);
    for (let f of fingers) {
      let code = koreanPatternToV5Code(f.type);
      if (code === "PASSION") add(MI_POSITION_NAME[f.pos], f.w);
      else if (code && code in MI_PRIMARY_AFFINITY) {
        for (let m of MI_PRIMARY_AFFINITY[code]) add(m, f.w);
        for (let m of MI_SECONDARY_AFFINITY[code]) add(m, f.w * 0.5);
      }
    }
    let est = (m) => intel.get(m) ?? 0, traitWeight = (t) => fingers.reduce((s, f) => f.type === t ? s + f.w : s, 0), workStyles = WORK_STYLES.map((s) => ({ s, score: s.intelligences.reduce((a, m) => a + est(m), 0) / s.intelligences.length })).sort((a, b) => b.score - a.score).slice(0, 2).map(({ s }) => ({ code: s.code, name: s.name, desc: WORK_STYLE_DESC[s.code] ?? "" })), sectors = SECTOR_MASTER.map((sector) => {
      let ws = [3, 2, 1].slice(0, sector.intelligences.length), intelPart = sector.intelligences.reduce((a, m, i) => a + est(m) * ws[i], 0) / ws.reduce((a, b) => a + b, 0), traitPart = (SECTOR_TRAIT_AFFINITY[sector.name] ?? []).reduce((a, t) => a + traitWeight(t) * TRAIT_SECTOR_FACTOR, 0), passionPart = ART_ENTERTAINMENT_SECTORS.has(sector.name) ? traitWeight("열정형") * TRAIT_SECTOR_FACTOR : 0;
      return { sector, score: intelPart + traitPart + passionPart };
    }).sort((a, b) => b.score - a.score).slice(0, SECTOR_COUNT), weightOf = /* @__PURE__ */ new Map();
    for (let f of fingers) weightOf.set(f.type, (weightOf.get(f.type) ?? 0) + f.w);
    let total = [...weightOf.values()].reduce((a, b) => a + b, 0) || 1, balance = [...weightOf.entries()].sort((a, b) => b[1] - a[1]).map(([label, w]) => ({ label, count: Math.round(w / total * 100) })), axes = computeCareerAxes([...weightOf.entries()].map(([label, w]) => ({ label, count: w })));
    return {
      workStyles,
      axes,
      balance,
      sectors: sectors.map(({ sector }) => ({
        name: sector.name,
        desc: sector.desc,
        jobs: JOB_MASTER.filter((j) => j.sector === sector.name).map((job) => {
          var _a;
          let traitPart = job.traits.reduce((a, t) => a + traitWeight(t), 0), intelPart = job.intelligences.reduce((a, m) => a + est(m), 0) / Math.max(1, job.intelligences.length), best = [...job.traits].sort((a, b) => traitWeight(b) - traitWeight(a))[0], example = best && traitWeight(best) > 0 ? (_a = job.traitExamples) == null ? void 0 : _a[best] : void 0;
          return { name: example ? `${job.job}(${example})` : job.job, score: traitPart + intelPart * 0.5 + SOURCE_SCORE[job.source] };
        }).sort((a, b) => b.score - a.score).slice(0, JOBS_PER_SECTOR).map((j) => j.name)
      }))
    };
  }

  // axis:virtual:person-axis
  var EMOTIONAL_FAMILY = /* @__PURE__ */ new Set(["관계형", "감성형", "열정형", "관찰형", "안정형"]);
  function typeFamily(type) {
    return EMOTIONAL_FAMILY.has(type) ? "감성" : "이성";
  }
  function personAxis(p) {
    let weighted = [
      { type: p.core, w: 2 },
      // 왼손 엄지 · 1순위
      { type: p.subR, w: 2 },
      // 오른손 검지 · 1순위
      { type: p.coreR, w: 1 },
      // 오른손 엄지 · 2순위
      { type: p.sub, w: 1 }
      // 왼손 검지 · 2순위
    ], total = weighted.reduce((s, x) => s + x.w, 0), emoW = weighted.filter((x) => typeFamily(x.type) === "감성").reduce((s, x) => s + x.w, 0), emotionalPct = Math.round(emoW / total * 100), rationalPct = 100 - emotionalPct, lean = emotionalPct > rationalPct ? "감성" : emotionalPct < rationalPct ? "이성" : "중립";
    return { emotionalPct, rationalPct, lean };
  }
  return __toCommonJS(report_engine_entry_exports);
})();
