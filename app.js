// ============================================================
// 미스터리 타임 — 앱 로직
// ============================================================

const state = {
  started: false,
  ended: false,
  elapsedMs: 0, // 화면에 표시되는 경과 시간 (배속/페널티의 영향을 받음)
  realElapsedMs: 0, // 게임 시작 후 실제로 흐른 절대 시간 (배속/페널티와 무관, 사진 잠금 해제 기준)
  lastTick: null,
  openPhotos: new Set(),
  revealedKeywords: new Set(),
};

let tickHandle = null;

// ---------------- 유틸 ----------------
function fmtTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function currentMultiplier() {
  const n = state.openPhotos.size;
  return n === 0 ? 1 : n * CASE.rules.photoOpenSpeedMultiplier;
}

function addPenalty(ms) {
  state.elapsedMs += ms;
  renderTimer();
  renderPhotoGrid();
}

// ---------------- 타이머 루프 ----------------
function startTimerLoop() {
  state.lastTick = performance.now();
  tickHandle = setInterval(() => {
    if (!state.started || state.ended) return;
    const now = performance.now();
    const delta = now - state.lastTick;
    state.lastTick = now;
    state.elapsedMs += delta * currentMultiplier();
    state.realElapsedMs += delta;
    renderTimer();
    renderPhotoGrid();
  }, 200);
}

function renderTimer() {
  document.getElementById("timer-display").textContent = fmtTime(state.elapsedMs);
  const speedEl = document.getElementById("timer-speed");
  const mult = currentMultiplier();
  if (mult > 1) {
    speedEl.textContent = `⏩ ×${mult}`;
    speedEl.classList.remove("hidden");
  } else {
    speedEl.classList.add("hidden");
  }
}

// ---------------- 사진 미디어 (이미지 / SVG) ----------------
const PHOTO_IMAGES = {
  1: "assets/photo1.png",
  2: "assets/photo2.png",
  3: "assets/photo3.png",
  4: "assets/photo4.png",
  5: "assets/photo5.png",
};

function isImagePhoto(id) {
  return Object.prototype.hasOwnProperty.call(PHOTO_IMAGES, id);
}

function mediaMarkupForPhoto(id) {
  if (isImagePhoto(id)) {
    return `<img src="${PHOTO_IMAGES[id]}" alt="사진 ${id}" />`;
  }
  return svgForPhoto(id);
}

// ---------------- SVG 삽화 ----------------
function svgForPhoto(id) {
  const P = "#c9a24b", CREAM = "#efe4d2", DARK = "#1a0c10", WINE = "#7a1f2b", WOOD = "#4a2530", SKIN = "#d8b48f";
  switch (id) {
    case 1:
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="${DARK}"/>
        <rect x="20" y="120" width="220" height="90" rx="10" fill="#2c171d" stroke="${WOOD}"/>
        <rect x="30" y="100" width="200" height="30" rx="8" fill="#3a1e26"/>
        <ellipse cx="120" cy="150" rx="70" ry="20" fill="${SKIN}" opacity="0.75"/>
        <rect x="60" y="140" width="150" height="34" rx="14" fill="#5b2530" opacity="0.9"/>
        <circle cx="270" cy="70" r="18" fill="${SKIN}"/>
        <rect x="252" y="88" width="36" height="70" rx="10" fill="${P}"/>
        <path d="M270 88 L290 60" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/>
        <rect x="300" y="150" width="60" height="40" rx="4" fill="#5c3a24"/>
        <rect x="308" y="158" width="30" height="20" fill="${CREAM}" opacity="0.85"/>
        <text x="200" y="228" text-anchor="middle" fill="${CREAM}" font-size="12" font-family="Georgia, serif" opacity="0.6">SCENE 01</text>
      </svg>`;
    case 2:
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="${DARK}"/>
        <rect x="40" y="130" width="320" height="18" fill="#5c3a24"/>
        <rect x="60" y="148" width="10" height="50" fill="#4a2e1c"/>
        <rect x="330" y="148" width="10" height="50" fill="#4a2e1c"/>
        <ellipse cx="200" cy="122" rx="55" ry="20" fill="#8a5a2c"/>
        <ellipse cx="200" cy="112" rx="46" ry="14" fill="#a06b34"/>
        <g fill="${WOOD}" opacity="0.9">
          <rect x="320" y="30" width="40" height="30" rx="3"/>
          <rect x="320" y="66" width="40" height="30" rx="3"/>
          <rect x="320" y="102" width="40" height="30" rx="3"/>
        </g>
        <circle cx="340" cy="117" r="8" fill="${SKIN}"/>
        <rect x="332" y="124" width="16" height="8" fill="#6b4423"/>
        <g fill="${WINE}">
          <rect x="30" y="60" width="24" height="70" rx="4"/>
          <rect x="58" y="70" width="24" height="60" rx="4"/>
          <rect x="30" y="30" width="24" height="24" rx="10"/>
          <rect x="58" y="40" width="24" height="24" rx="10"/>
        </g>
        <text x="200" y="228" text-anchor="middle" fill="${CREAM}" font-size="12" font-family="Georgia, serif" opacity="0.6">SCENE 02</text>
      </svg>`;
    case 3:
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="${DARK}"/>
        <rect x="120" y="30" width="160" height="190" rx="4" fill="${CREAM}" opacity="0.92"/>
        <path d="M240 30 L280 70 L240 70 Z" fill="#cbb98f"/>
        <g stroke="#6b5636" stroke-width="3" stroke-linecap="round" opacity="0.55">
          <line x1="140" y1="70" x2="250" y2="70"/>
          <line x1="140" y1="90" x2="260" y2="90"/>
          <line x1="140" y1="110" x2="240" y2="110"/>
          <line x1="140" y1="140" x2="255" y2="140"/>
          <line x1="140" y1="160" x2="230" y2="160"/>
          <line x1="140" y1="180" x2="245" y2="180"/>
        </g>
        <rect x="70" y="150" width="40" height="60" rx="16" fill="${SKIN}" opacity="0.85"/>
        <text x="200" y="228" text-anchor="middle" fill="${CREAM}" font-size="12" font-family="Georgia, serif" opacity="0.6">SCENE 03</text>
      </svg>`;
    case 4:
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="${DARK}"/>
        <rect x="40" y="130" width="230" height="60" rx="18" fill="#3a1e26" stroke="${WOOD}"/>
        <g fill="${SKIN}">
          <circle cx="90" cy="120" r="16"/>
          <circle cx="155" cy="118" r="16"/>
          <circle cx="220" cy="122" r="17" fill="#e2b98d"/>
        </g>
        <g fill="#5b2530">
          <rect x="76" y="134" width="28" height="46" rx="10"/>
          <rect x="141" y="132" width="28" height="46" rx="10"/>
          <rect x="204" y="136" width="32" height="46" rx="10"/>
        </g>
        <rect x="300" y="150" width="60" height="46" rx="20" fill="#3a1e26" stroke="${WOOD}"/>
        <circle cx="330" cy="140" r="15" fill="${CREAM}" opacity="0.9"/>
        <rect x="317" y="152" width="26" height="40" rx="10" fill="#6b4a55"/>
        <rect x="265" y="170" width="18" height="14" rx="3" fill="${P}" opacity="0.8"/>
        <text x="200" y="228" text-anchor="middle" fill="${CREAM}" font-size="12" font-family="Georgia, serif" opacity="0.6">SCENE 04</text>
      </svg>`;
    case 5:
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="${DARK}"/>
        <rect x="20" y="150" width="360" height="70" fill="#3a2416"/>
        <rect x="60" y="60" width="150" height="100" rx="4" fill="${CREAM}" opacity="0.92" transform="rotate(-3 135 110)"/>
        <g stroke="#6b5636" stroke-width="2.5" stroke-linecap="round" opacity="0.5" transform="rotate(-3 135 110)">
          <path d="M75 80 q20 -8 40 0 t40 0"/>
          <path d="M75 100 q25 10 50 0 t45 -4"/>
          <path d="M75 120 q20 6 40 -2 t45 4"/>
          <path d="M75 140 q30 -6 55 2"/>
        </g>
        <rect x="240" y="120" width="90" height="45" rx="3" fill="#12080a"/>
        <ellipse cx="285" cy="140" rx="14" ry="18" fill="#dfe6e0" opacity="0.5"/>
        <path d="M270 150 L300 150 L295 168 L275 168 Z" fill="${CREAM}" opacity="0.9"/>
        <g>
          <rect x="230" y="60" width="110" height="60" rx="3" fill="#e7dcc4"/>
          <rect x="238" y="68" width="94" height="46" rx="2" fill="#f1e8d3"/>
          <text x="285" y="98" text-anchor="middle" fill="#3a2416" font-size="13" font-family="Georgia, serif" font-weight="700">유전자 검사</text>
        </g>
        <text x="200" y="228" text-anchor="middle" fill="${CREAM}" font-size="12" font-family="Georgia, serif" opacity="0.6">SCENE 05</text>
      </svg>`;
    default:
      return "";
  }
}

// ---------------- 사진 그리드 ----------------
function renderPhotoGrid() {
  const grid = document.getElementById("photo-grid");
  grid.innerHTML = "";
  CASE.photos.forEach((photo) => {
    const card = document.createElement("div");
    card.className = "photo-card";

    const unlockMs = photo.unlockMinutes * 60000;
    const isUnlocked = photo.alwaysOpen || state.realElapsedMs >= unlockMs;
    const isOpen = photo.alwaysOpen || state.openPhotos.has(photo.id);

    const head = document.createElement("div");
    head.className = "photo-card-head";
    const h4 = document.createElement("h4");
    h4.textContent = `사진 ${photo.id}`;
    head.appendChild(h4);

    if (photo.alwaysOpen) {
      const tag = document.createElement("span");
      tag.className = "photo-status";
      tag.textContent = "상시 공개";
      head.appendChild(tag);
    } else if (!isUnlocked) {
      const remain = unlockMs - state.realElapsedMs;
      const tag = document.createElement("span");
      tag.className = "photo-status";
      tag.textContent = `잠김 · ${fmtTime(Math.max(0, remain))} 후 개방`;
      head.appendChild(tag);
    } else {
      const btn = document.createElement("button");
      btn.className = "btn btn-small";
      btn.textContent = isOpen ? "닫기" : "열기";
      if (isOpen) {
        const tag = document.createElement("span");
        tag.className = "photo-status open";
        tag.textContent = "열람 중 (배속 진행)";
        head.appendChild(tag);
      }
      btn.addEventListener("click", () => togglePhoto(photo.id));
      head.appendChild(btn);
    }

    card.appendChild(head);

    if (isUnlocked && isOpen) {
      const body = document.createElement("div");
      body.className = "photo-body";
      const art = document.createElement("div");
      art.className = "photo-art" + (isImagePhoto(photo.id) ? " photo-image" : "");
      art.innerHTML = mediaMarkupForPhoto(photo.id);
      art.addEventListener("click", () => openPhotoModal(photo));
      body.appendChild(art);
      card.appendChild(body);
    } else if (!isUnlocked) {
      const box = document.createElement("div");
      box.className = "locked-box";
      box.innerHTML = `<span class="lock-icon">🔒</span>아직 열람할 수 없습니다.`;
      card.appendChild(box);
    }

    grid.appendChild(card);
  });
}

function togglePhoto(id) {
  if (state.openPhotos.has(id)) state.openPhotos.delete(id);
  else state.openPhotos.add(id);
  renderPhotoGrid();
  renderTimer();
}

function openPhotoModal(photo) {
  const art = document.getElementById("modal-photo-art");
  art.className = "photo-art large" + (isImagePhoto(photo.id) ? " photo-image" : "");
  art.innerHTML = mediaMarkupForPhoto(photo.id);
  showModal("modal-photo");
}

// ---------------- 키워드 ----------------
function renderKeywordStrip() {
  const strip = document.getElementById("keyword-strip");
  strip.innerHTML = "";
  CASE.keywords.forEach((kw) => {
    const chip = document.createElement("div");
    const revealed = state.revealedKeywords.has(kw.id);
    chip.className = "keyword-chip" + (revealed ? " revealed" : "");
    chip.textContent = revealed ? kw.label : "? ? ?";
    strip.appendChild(chip);
  });
}

function renderKeywordModalGrid() {
  const grid = document.getElementById("keyword-modal-grid");
  grid.innerHTML = "";
  CASE.keywords.forEach((kw) => {
    const chip = document.createElement("div");
    const revealed = state.revealedKeywords.has(kw.id);
    chip.className = "keyword-chip" + (revealed ? " revealed" : "");
    chip.textContent = revealed ? kw.label : "? ? ?";
    grid.appendChild(chip);
  });
}

function submitKeyword() {
  const input = document.getElementById("keyword-input");
  const val = normalize(input.value);
  const feedback = document.getElementById("keyword-feedback");
  if (!val) return;

  let hit = null;
  for (const kw of CASE.keywords) {
    if (state.revealedKeywords.has(kw.id)) continue;
    if (kw.accepted.some((a) => normalize(a) === val)) {
      hit = kw;
      break;
    }
  }

  if (hit) {
    state.revealedKeywords.add(hit.id);
    feedback.textContent = `맞습니다! "${hit.label}" 키워드가 공개되었습니다.`;
    feedback.className = "feedback ok";
    renderKeywordModalGrid();
    renderKeywordStrip();
  } else {
    addPenalty(CASE.rules.keywordPenaltyMinutes * 60 * 1000);
    feedback.textContent = `틀렸습니다. (+${CASE.rules.keywordPenaltyMinutes}분)`;
    feedback.className = "feedback bad";
  }
  input.value = "";

  if (state.revealedKeywords.size === CASE.keywords.length) {
    // 전부 공개돼도 게임은 정답 발의로만 종료된다
  }
}

// ---------------- 질문하기 ----------------
async function submitQuestion() {
  const input = document.getElementById("ask-input");
  const submitBtn = document.getElementById("ask-submit");
  const q = input.value.trim();
  if (!q) return;

  addPenalty(CASE.rules.questionPenaltyMinutes * 60 * 1000);
  input.value = "";
  submitBtn.disabled = true;

  const log = document.getElementById("ask-log");
  const entry = document.createElement("div");
  entry.className = "ask-entry";
  entry.innerHTML = `<div class="q">Q. ${escapeHtml(q)}</div><div class="a">GM. 생각 중...</div>`;
  log.prepend(entry);

  let result;
  try {
    result = await askAIGameMaster(q);
  } catch (err) {
    console.error("AI GM failed, falling back to rule engine:", err);
    result = askGameMasterLocal(q);
  }

  entry.querySelector(".a").textContent = `GM. ${result.answer}`;
  submitBtn.disabled = false;
  input.focus();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------------- 정답 발의 (주관식) ----------------
function checkAccusationText(text) {
  const norm = normalize(text);
  if (!norm) return false;
  const hasAllKeywords = CASE.keywords.every((kw) => kw.accepted.some((a) => norm.includes(normalize(a))));
  const namesCulprit = norm.includes(normalize("리처드"));
  return hasAllKeywords && namesCulprit;
}

function submitAccusation() {
  const textEl = document.getElementById("accuse-text");
  const text = textEl.value.trim();
  const feedback = document.getElementById("accuse-feedback");

  if (!text) {
    feedback.textContent = "사건의 전말을 문장으로 작성해주세요.";
    feedback.className = "feedback bad";
    return;
  }

  if (checkAccusationText(text)) {
    endGame();
  } else {
    addPenalty(5 * 60 * 1000);
    feedback.textContent = "틀렸습니다. (+5분)";
    feedback.className = "feedback bad";
  }
}

// ---------------- 게임 종료 ----------------
function endGame() {
  state.ended = true;
  clearInterval(tickHandle);
  document.getElementById("final-time").textContent = fmtTime(state.elapsedMs);
  document.getElementById("final-summary").textContent = CASE.finalSummary;
  closeAllModals();
  showScreen("screen-end");
}

// ---------------- 화면/모달 전환 ----------------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

function showModal(id) {
  document.getElementById(id).classList.remove("hidden");
}
function closeAllModals() {
  document.querySelectorAll(".modal-overlay").forEach((el) => el.classList.add("hidden"));
}

// ---------------- 초기화 ----------------
function resetState() {
  state.started = false;
  state.ended = false;
  state.elapsedMs = 0;
  state.realElapsedMs = 0;
  state.lastTick = null;
  state.openPhotos = new Set();
  state.revealedKeywords = new Set();
  document.getElementById("ask-log").innerHTML = "";
  document.getElementById("ask-input").value = "";
  document.getElementById("keyword-input").value = "";
  document.getElementById("keyword-feedback").textContent = "";
  document.getElementById("accuse-text").value = "";
  document.getElementById("accuse-feedback").textContent = "";
  clearInterval(tickHandle);
}

function initGame() {
  state.started = true;
  renderTimer();
  renderPhotoGrid();
  renderKeywordStrip();
  renderKeywordModalGrid();
  startTimerLoop();
}

// ---------------- 콘텐츠(case-content.js) 반영 ----------------
function renderStaticContent() {
  const introList = document.getElementById("intro-rule-list");
  introList.innerHTML = "";
  CASE.introBullets.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    introList.appendChild(li);
  });

  document.getElementById("detailed-rule-paragraph").textContent = CASE.detailedRuleParagraph;

  const photoRuleList = document.getElementById("photo-rule-list");
  photoRuleList.innerHTML = "";
  CASE.photoRuleBullets.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    photoRuleList.appendChild(li);
  });

  const q = CASE.rules.questionPenaltyMinutes;
  const k = CASE.rules.keywordPenaltyMinutes;
  const a = CASE.rules.accusationPenaltyMinutes;
  document.getElementById("ask-penalty-text").textContent = `+${q}분`;
  document.getElementById("ask-submit").textContent = `질문 제출 (+${q}분)`;
  document.getElementById("keyword-penalty-text").textContent = `+${k}분`;
  document.getElementById("keyword-submit").textContent = `제출 (틀리면 +${k}분)`;
  document.getElementById("accuse-penalty-text").textContent = `+${a}분`;
  document.getElementById("accuse-submit").textContent = `정답 제출 (틀리면 +${a}분)`;

  document.getElementById("intro-story").textContent = CASE.introStory;
  const introRoles = document.getElementById("intro-roles");
  introRoles.innerHTML = "";
  CASE.introRoles.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    introRoles.appendChild(li);
  });

  document.getElementById("game-intro-line").textContent = CASE.gameScreenIntro;
}
renderStaticContent();

// ---------------- 이벤트 바인딩 ----------------
document.getElementById("btn-to-rules").addEventListener("click", () => showScreen("screen-rules"));
document.getElementById("btn-start-game").addEventListener("click", () => {
  showModal("modal-intro");
});
document.getElementById("btn-intro-start").addEventListener("click", () => {
  closeAllModals();
  showScreen("screen-game");
  initGame();
});
document.getElementById("btn-restart").addEventListener("click", () => {
  resetState();
  showScreen("screen-title");
});

document.getElementById("btn-ask").addEventListener("click", () => showModal("modal-ask"));
document.getElementById("btn-keyword").addEventListener("click", () => showModal("modal-keyword"));
document.getElementById("btn-accuse").addEventListener("click", () => showModal("modal-accuse"));

document.getElementById("ask-submit").addEventListener("click", submitQuestion);
document.getElementById("ask-input").addEventListener("keydown", (e) => { if (e.key === "Enter") submitQuestion(); });

document.getElementById("keyword-submit").addEventListener("click", submitKeyword);
document.getElementById("keyword-input").addEventListener("keydown", (e) => { if (e.key === "Enter") submitKeyword(); });

document.getElementById("accuse-submit").addEventListener("click", submitAccusation);

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.target.closest(".modal-overlay").classList.add("hidden");
  });
});
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.add("hidden");
  });
});
