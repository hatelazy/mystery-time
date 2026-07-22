// ============================================================
// 미스터리 타임 — 사건 데이터 & 게임마스터(GM) 질문응답 엔진
// ============================================================
// 실제 사건 내용/키워드/사진 설명/게임 규칙 텍스트는 전부 case-content.js에
// 있습니다. 이 파일은 그 콘텐츠를 가지고 동작하는 "엔진" 코드만 담당합니다.

// 브라우저에서는 case-content.js가 먼저 로드되어 CASE_CONTENT 전역이 이미 존재합니다.
// Node.js(서버리스 함수)에서는 직접 불러옵니다.
const CASE = typeof CASE_CONTENT !== "undefined" ? CASE_CONTENT : require("./case-content.js");

// ------------------------------------------------------------
// AI 게임마스터 — 서버리스 함수(netlify/functions/ask-gm.js)에 질문을 위임합니다.
// API 키는 브라우저에 절대 노출되지 않고 서버(환경변수)에만 저장됩니다.
// ------------------------------------------------------------

function buildGmSystemPrompt() {
  const photoLines = CASE.photos
    .map((p) => `사진 ${p.id}: ${p.caption}`)
    .join("\n");
  const peopleLines = CASE.people.map((p) => `- ${p.name}: ${p.desc}`).join("\n");
  const keywordLine = CASE.keywords.map((k) => k.label).join(", ");
  const answerOptionLine = CASE.gm.answerOptions.map((a) => `"${a}"`).join(", ");
  const answerMeaningLines = CASE.gm.answerOptionMeanings
    .map((m) => `- "${m.answer}": ${m.when}`)
    .join("\n");
  const importantRuleLines = CASE.gm.importantRules.map((r) => `- ${r}`).join("\n");

  return [
    "당신은 '미스터리 타임'이라는 추리 게임의 게임마스터(GM)입니다.",
    "아래는 이 사건의 실제 전말과 각 사진의 상세 내용입니다. 플레이어는 사진의 그림만 볼 수 있고 아래 텍스트 설명은 볼 수 없습니다.",
    `플레이어의 질문에 대해, 아래 사실에 근거하여 반드시 다음 4개의 답변 중 정확히 하나만 골라야 합니다: ${answerOptionLine}.`,
    "",
    answerMeaningLines,
    "",
    "[등장인물]",
    peopleLines,
    "",
    "[사건의 전말]",
    CASE.solutionNarrative,
    "",
    "[사진별 상세 내용]",
    photoLines,
    "",
    `[핵심 키워드 6개] ${keywordLine}`,
    "",
    "[중요 규칙]",
    importantRuleLines,
  ].join("\n");
}

async function askAIGameMaster(question) {
  const res = await fetch("/.netlify/functions/ask-gm", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`AI GM request failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  if (!data || typeof data.answer !== "string") {
    throw new Error("AI GM returned unexpected shape");
  }
  return { answer: data.answer, matched: true, source: "ai" };
}

// ------------------------------------------------------------
// 질문-응답 규칙 엔진
// ------------------------------------------------------------
// need: [[groupA synonyms...], [groupB synonyms...], ...]  -- 모든 그룹에서 최소 1개 이상 포함되어야 매칭
// answer: '네' | '아니오' | '그럴 수 있습니다' | '중요하지 않습니다'

const G = {
  richard: ["리처드"],
  ethan: ["이든"],
  catherine: ["캐서린"],
  melinda: ["멜린", "멜린다", "어머니", "엄마", "모친"],
  father: ["올란도", "아버지", "아빠", "남편"],
  lawyer: ["변호사"],
  management: ["경영", "후계자", "수업"],
  culprit: ["범인", "죽였", "살해한", "살해했", "죽인사람", "죽인 사람", "살인자", "죽게만든", "죽게 만든"],
  victim: ["죽은사람", "죽은 사람", "사망자", "사망한", "숨진", "희생자", "피해자"],
  died: ["죽었", "사망했", "숨졌", "죽은거", "죽은 거", "죽은게", "죽은 게", "돌아가셨", "돌아가신"],
  alive: ["살아있", "생존"],
  poison: ["독약", "독극물", "독을", "독이", "독은", "독으로", "poison"],
  poisonUse: ["독", "poison"],
  weaponOther: ["칼", "총", "둔기", "목졸", "흉기", "질식", "약물과다", "총기"],
  glass: ["와인잔", "와인 잔", "글라스", "술잔", "잔"],
  swap: ["바뀌", "착오", "헷갈", "실수로", "뒤바뀌", "잘못 건네", "잘못건네", "잘못 줬", "잘못줬", "혼동"],
  intentionalSwap: ["바꿔치기", "몰래 바꿨", "고의로 바꿨", "일부러 바꿨"],
  dementia: ["치매", "기억력", "기억이 안", "알츠하이머", "기억 문제"],
  dementiaSevere: ["말기", "심각한 치매", "중증"],
  intentional: ["고의", "일부러", "알고서", "의도적으로"],
  mistake: ["실수", "모르고", "무심코", "착각해서"],
  sticker: ["스티커", "표식", "마크", "표시"],
  stickerPurpose: ["용도", "이유", "목적", "왜 붙"],
  checkBeforeDrink: ["확인하고 마셨", "확인 후 마셨", "마시기 전에 확인", "마시기전에 확인", "체크하고 마셨"],
  legacy: ["유산", "지분", "상속"],
  motive: ["동기", "이유가", "때문에 죽", "왜 죽이려"],
  genetic: ["유전자", "친자", "dna", "혈연"],
  letter: ["편지", "메모", "쪽지"],
  discoverer: ["발견", "찾아냈", "발견했"],
  first: ["최초", "처음", "제일 먼저", "먼저 발견"],
  location: ["와이너리", "저택", "포도밭", "농장"],
  country: ["미국", "usa", "america"],
  occasion: ["추수감사절", "추수 감사절", "thanksgiving"],
  tradition: ["전통", "첫 병 시음", "첫병시음", "20년", "의식", "발레리앙의 눈물"],
  host: ["가장 큰 어른", "식을 진행", "의식을 진행", "누가 진행"],
  wineName: ["발레리앙", "와인 이름", "와인이름"],
  seatOrder: ["소파", "앉은 순서", "앉은순서", "나란히 앉"],
  planTarget: ["노렸", "표적", "타겟", "죽이려 했", "죽이려했", "목표로"],
  timeOfDeath: ["몇 시", "몇시", "언제 죽", "사망 시각", "사망시각"],
  morning: ["다음날 아침", "다음 날 아침", "아침에 발견"],
  femaleRole: ["여성", "여자", "그녀"],
  maleRole: ["남성", "남자"],
  related: ["관련이", "관련있", "관련된", "연관", "연루", "책임이", "가담", "공모", "관계가"],
};

const RULES = [
  // --- 범인/사망자/표적 ---
  { need: [G.culprit, G.richard], answer: "네" },
  { need: [G.culprit, G.ethan], answer: "아니오" },
  { need: [G.culprit, G.catherine], answer: "아니오" },
  { need: [G.culprit, G.melinda], answer: "아니오" },

  { need: [G.victim, G.richard], answer: "네" },
  { need: [G.victim, G.ethan], answer: "아니오" },
  { need: [G.victim, G.catherine], answer: "아니오" },
  { need: [G.victim, G.melinda], answer: "아니오" },

  { need: [G.died, G.richard], answer: "네" },
  { need: [G.died, G.ethan], answer: "아니오" },
  { need: [G.died, G.catherine], answer: "아니오" },
  { need: [G.died, G.melinda], answer: "아니오" },
  { need: [G.alive, G.ethan], answer: "네" },
  { need: [G.alive, G.catherine], answer: "네" },

  { need: [G.planTarget, G.ethan], answer: "네" },
  { need: [G.planTarget, G.richard], answer: "아니오" },
  { need: [G.planTarget, G.catherine], answer: "아니오" },

  // --- 흉기/방법 ---
  { need: [G.weaponOther], answer: "아니오" },
  { need: [G.poisonUse, G.glass, G.ethan], answer: "네" },
  { need: [G.poisonUse, G.richard, ["넣", "탔", "탄", "준비했"]], answer: "네" },
  { need: [G.poisonUse, G.richard, ["원래", "처음부터", "애초에"], G.glass], answer: "아니오" },
  { need: [G.poisonUse, G.richard, ["마셨", "마신", "마시게"]], answer: "네" },
  { need: [G.poisonUse], answer: "네" },

  // --- 잔이 바뀐 경위 ---
  { need: [G.glass, G.intentionalSwap], answer: "아니오" },
  { need: [G.glass, G.swap], answer: "네" },
  { need: [G.glass, G.swap, G.mistake], answer: "네" },
  { need: [G.glass, G.swap, G.intentional], answer: "아니오" },
  { need: [G.melinda, G.glass, ["나눠줬", "나눠주었", "건넸", "전달했", "돌렸"]], answer: "네" },
  { need: [G.melinda, G.intentional, G.swap], answer: "아니오" },
  { need: [G.melinda, ["이름을", "이름"], ["불렀", "불러"], G.glass], answer: "네" },
  { need: [G.melinda, G.father, ["살아있", "착각", "생각", "잔", "몫", "챙기"]], answer: "네" },
  { need: [G.melinda, ["이름 착각", "이름을 착각", "이름을 헷갈"]], answer: "그럴 수 있습니다" },

  // --- 치매 ---
  { need: [G.melinda, G.dementia], answer: "네" },
  { need: [G.melinda, G.dementiaSevere], answer: "아니오" },
  { need: [G.melinda, G.dementia, ["초기", "가벼운", "경미"]], answer: "네" },
  { need: [["이름"], G.swap, G.dementia], answer: "네" },
  { need: [G.catherine, G.dementia], answer: "아니오" },
  { need: [G.ethan, G.dementia], answer: "아니오" },
  { need: [G.richard, G.dementia], answer: "아니오" },

  // --- 스티커 ---
  { need: [G.sticker, G.richard], answer: "네" },
  { need: [G.sticker, G.ethan], answer: "아니오" },
  { need: [G.sticker, G.stickerPurpose], answer: "네" },
  { need: [G.sticker, G.checkBeforeDrink], answer: "아니오" },
  { need: [G.sticker, ["확인", "체크"], ["안했", "않았", "하지않"]], answer: "네" },

  // --- 동기 ---
  { need: [G.catherine, G.legacy], answer: "아니오" },
  { need: [G.legacy, G.motive], answer: "네" },
  { need: [G.legacy], answer: "네" },
  { need: [G.ethan, G.lawyer], answer: "네" },
  { need: [G.richard, G.management], answer: "네" },
  { need: [G.genetic, G.ethan], answer: "네" },
  { need: [G.genetic, G.richard, ["의뢰", "시켰", "조사", "알아냈"]], answer: "네" },
  { need: [G.genetic], answer: "그럴 수 있습니다" },

  // --- 아버지(올란도) ---
  { need: [G.father, G.died], answer: "네" },
  { need: [G.melinda, G.first, G.tradition], answer: "네" },
  { need: [G.father, G.tradition, ["진행", "주관"]], answer: "네" },

  // --- 발견 ---
  { need: [G.letter, G.catherine, G.discoverer], answer: "네" },
  { need: [G.letter, G.ethan, G.discoverer, G.first], answer: "아니오" },
  { need: [G.letter, G.ethan, G.discoverer], answer: "그럴 수 있습니다" },
  { need: [G.letter, G.richard, ["썼", "작성"]], answer: "네" },

  // --- 배경/전통 ---
  { need: [G.occasion], answer: "네" },
  { need: [G.location], answer: "네" },
  { need: [G.country], answer: "네" },
  { need: [G.tradition], answer: "네" },
  { need: [G.host], answer: "그럴 수 있습니다" },
  { need: [G.wineName], answer: "네" },
  { need: [G.seatOrder], answer: "네" },
  { need: [G.morning], answer: "네" },
  { need: [G.timeOfDeath], answer: "중요하지 않습니다" },

  // --- 성별/역할을 지칭하는 일반적 질문 (특정 이름 없이 물어볼 때) ---
  { need: [G.femaleRole, G.culprit], answer: "아니오" },
  { need: [G.maleRole, G.culprit], answer: "네" },
  { need: [G.femaleRole, G.related], answer: "아니오" },
  { need: [G.maleRole, G.related], answer: "네" },
];

function normalize(s) {
  return (s || "").replace(/\s+/g, "").toLowerCase();
}

function groupMatches(norm, group) {
  return group.some((kw) => norm.includes(normalize(kw)));
}

function askGameMasterLocal(question) {
  const norm = normalize(question);
  if (!norm) return { answer: "중요하지 않습니다", matched: false };

  let best = null;
  for (const rule of RULES) {
    const ok = rule.need.every((group) => groupMatches(norm, group));
    if (ok) {
      if (!best || rule.need.length > best.need.length) best = rule;
    }
  }
  if (best) return { answer: best.answer, matched: true, source: "rules" };
  return { answer: "중요하지 않습니다", matched: false, source: "rules" };
}

// Node.js(서버리스 함수)에서 buildGmSystemPrompt를 재사용할 수 있도록 내보내기
if (typeof module !== "undefined" && module.exports) {
  module.exports = { buildGmSystemPrompt, CASE };
}
