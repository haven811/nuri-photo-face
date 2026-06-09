/* =============================================================
 * script.js  —  「내 사진 꾸미기」 차시 메인 로직
 * -------------------------------------------------------------
 * [시리즈 공통 모듈]을 가져와 이 차시의 화면 흐름을 조립합니다.
 *
 * ▣ 화면 흐름 (확정)
 *  화면1(촬영)
 *   - 우중앙 카메라 버튼 터치 → 우상단 3·2·1 카운트다운 → 셔터음 + 캡처
 *   - 캡처되면 그 버튼이 camera_re(재촬영) 이미지로 변신
 *       · 다시 누르면 재촬영(라이브로 복귀)
 *   - 우하단 [완료] 버튼 등장 → 누르면 사진 저장 후 화면2로 이동
 *       (촬영한 사진이 꾸미기 화면의 배경이 됨)
 *  화면2(꾸미기)
 *   - 우중앙 재촬영 버튼 → 화면1로 돌아가 다시 촬영
 *   - 하단 도구(펜/롤러/스티커/쓰레기통) … 4~6단계에서 구현
 *
 * 개발 단계: 1)골격 ✅  2)촬영/카운트다운 ✅  3)전환 ✅
 *           4)펜  5)스티커  6)롤러+쓰레기통  7)보정
 * ============================================================= */

import { ICONS, AUDIO, CHARACTER, SETTINGS,
         PEN_COLORS, STICKERS, ROLLERS } from "./config.js";
import { AudioManager }    from "../../common/utils/audio-manager.js";
import { CameraManager }   from "../../common/utils/camera-manager.js";
import { countdown }       from "../../common/utils/countdown.js";
import { Character }       from "../../common/components/character.js";
import { ScreenManager }   from "../../common/components/screen-manager.js";
import { Button }          from "../../common/components/button.js";
import { DecorateEngine }  from "../../common/components/decorate-engine.js";

/* ---------- 캡처 해상도 (16:9) ---------- */
const PHOTO_W = 1280, PHOTO_H = 720;

/* ---------- 공통 매니저 준비 ---------- */
const audio = new AudioManager({
  buttonBasic:  AUDIO.buttonBasic,
  buttonCommon: AUDIO.buttonCommon,
  bgm:          AUDIO.bgm,
});

const screens = new ScreenManager({
  shoot:    document.getElementById("screen-shoot"),
  decorate: document.getElementById("screen-decorate"),
});

const camera = new CameraManager(document.getElementById("camera"));

const charShoot    = new Character(document.getElementById("char-shoot"));
const charDecorate = new Character(document.getElementById("char-decorate"));
const charEop      = new Character(document.getElementById("eop-anim"));   // 활동 종료 연출용

// 배열에서 무작위 1개 선택
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// 꾸미기 엔진 (펜/스티커/롤러/초기화) — 화면2 캔버스에서 동작
const engine = new DecorateEngine(document.getElementById("decorate-canvas"), {
  penWidth: SETTINGS.penWidth,
  stickerSize: SETTINGS.stickerSize,
  rollerStampGap: SETTINGS.rollerStampGap,
});

/* ---------- DOM 참조 ---------- */
const el = {
  cameraBtn:     document.getElementById("camera-btn"),
  menu1:         document.getElementById("menu-btn-1"),
  menu2:         document.getElementById("menu-btn-2"),
  statusBadge:   document.getElementById("status-badge"),
  completeBtn1:  document.getElementById("complete-btn-1"),
  capturedPhoto: document.getElementById("captured-photo"),

  recamBtn:      document.getElementById("recam-btn"),
  canvas:        document.getElementById("decorate-canvas"),
  toolbar:       document.getElementById("toolbar"),
  palette:       document.getElementById("palette"),
  paletteItems:  document.getElementById("palette-items"),
  tools:         Array.from(document.querySelectorAll(".tool")),

  completeBtn2:   document.getElementById("complete-btn-2"),
  confirmOverlay: document.getElementById("confirm-overlay"),
  confirmIcon:    document.getElementById("confirm-icon"),
  confirmYes:     document.getElementById("confirm-yes"),
  confirmNo:      document.getElementById("confirm-no"),
  eopOverlay:     document.getElementById("eop-overlay"),
};

/* ---------- 앱 상태 ---------- */
const state = {
  cameraMode: "shoot",     // "shoot"(촬영 대기) | "reshoot"(촬영됨, 재촬영 가능)
  busy: false,             // 카운트다운 중 중복 입력 방지
  photo: null,             // 캡처된 사진 캔버스 (꾸미기 배경으로 사용)
  currentTool: null,       // 화면2에서 현재 선택된 도구
  toolSelection: { pencil: 0, sticker: 0, roller: 0 }, // 도구별 마지막 선택한 팔레트 항목
  decorated: false,        // 꾸미기를 1개 이상 진행했는지
  directiveStarted: false, // 지시문 음원이 시작됐는지
  finishing: false,        // 활동 종료(완료) 연출 진행 중인지 (중복 방지)
};

/* =============================================================
 * 버튼 배치 + 동작 연결
 * ============================================================= */

// 햄버거 메뉴 (main → button_common 효과음)
new Button(el.menu1, { normal: ICONS.menu.normal, audio, onClick: openMenu });
new Button(el.menu2, { normal: ICONS.menu.normal, audio, onClick: openMenu });

// 카메라 버튼: 촬영 ↔ 재촬영 두 가지 모드를 한 버튼이 담당
const cameraBtn = new Button(el.cameraBtn, {
  normal: ICONS.camera.normal, press: ICONS.camera.press, audio,
  onClick: onCameraButton,
});

// 완료 버튼 (main → button_common). 촬영 후 등장 → 꾸미기 화면으로
new Button(el.completeBtn1, { normal: ICONS.complete.normal, audio, onClick: goDecorate });

// 화면2 재촬영 버튼 → 화면1로 복귀해 재촬영
new Button(el.recamBtn, {
  normal: ICONS.cameraRe.normal, press: ICONS.cameraRe.press, audio,
  onClick: resetToShoot,
});

// 화면2 완료 버튼 (main → button_common). 꾸미기 1개 이상 시 등장 → 활동 종료 연출
new Button(el.completeBtn2, { normal: ICONS.complete.normal, audio, onClick: finishActivity });

// 꾸미기 동작이 1개라도 일어나면 완료 버튼을 보여준다
engine.onChange = () => {
  state.decorated = true;
  el.completeBtn2.hidden = false;
};

// 캔버스를 터치하기 시작하면 팔레트 창을 닫는다(꾸밀 영역을 가리지 않도록)
// — 선택된 도구 아이콘의 노란 테두리는 그대로 유지된다
engine.onInteractStart = () => { el.palette.hidden = true; };

/* =============================================================
 * 화면2 : 도구 상자 + 말풍선 팔레트
 * ============================================================= */

// 도구별 팔레트 항목 만들기 ({ src, onPick })
const PALETTE_BUILDERS = {
  pencil:  () => PEN_COLORS.map((c) => ({ src: c.icon, onPick: () => engine.setPenColor(c.color) })),
  sticker: () => STICKERS.map((s)  => ({ src: s.src,  onPick: () => engine.setSticker(s.src) })),
  roller:  () => ROLLERS.map((r)   => ({ src: r.src,  onPick: () => engine.setRoller(r.src) })),
};
const TOOL_MODE = { pencil: "pen", sticker: "sticker", roller: "roller" };

// 도구 아이콘 초기 배치 + 탭 연결
el.tools.forEach((img) => {
  img.src = ICONS[img.dataset.tool].normal;
  img.draggable = false;
  img.addEventListener("pointerup", (e) => {
    e.preventDefault();
    onToolTap(img.dataset.tool);
  });
});

function onToolTap(tool) {
  audio.playButton(ICONS[tool].normal);   // 도구는 main 아님 → button 효과음
  if (tool === "trash") { confirmClear(); return; }
  selectTool(tool);
}

// 도구 선택: 아이콘 상태(선택=_2 형광테두리 / 나머지=_3 흐림) + 말풍선 팔레트
function selectTool(tool) {
  state.currentTool = tool;
  engine.setTool(TOOL_MODE[tool]);

  el.tools.forEach((img) => {
    const t = img.dataset.tool;
    const selected = t === tool;
    img.src = selected ? ICONS[t].selected : ICONS[t].dimmed;
    img.classList.toggle("is-selected", selected);
    img.classList.toggle("is-dimmed", !selected);
  });

  const items = PALETTE_BUILDERS[tool]();
  openPalette(items, tool);
  // 이 도구에서 마지막으로 골랐던 항목을 그대로 다시 선택(처음이면 0번)
  const lastIdx = state.toolSelection[tool] ?? 0;
  pickPaletteItem(lastIdx, items);
}

// 도구 선택 해제 (꾸미기 화면 진입/재촬영 시 초기화)
function resetTools() {
  state.currentTool = null;
  engine.setTool(null);
  el.palette.hidden = true;
  el.tools.forEach((img) => {
    img.src = ICONS[img.dataset.tool].normal;
    img.classList.remove("is-selected", "is-dimmed");
  });
}

// 말풍선 팔레트 열기: 항목 이미지들을 채우고, 꼬리를 선택된 도구 위로 맞춤
function openPalette(items, tool) {
  el.paletteItems.innerHTML = "";
  items.forEach((item, i) => {
    const im = document.createElement("img");
    im.src = item.src;
    im.draggable = false;
    im.dataset.idx = String(i);
    im.addEventListener("pointerup", (e) => {
      e.preventDefault();
      audio.play(AUDIO.buttonBasic);    // 팔레트 항목도 일반 버튼음
      pickPaletteItem(i, items);
    });
    el.paletteItems.appendChild(im);
  });
  el.palette.hidden = false;
  positionPaletteTail(tool);
}

// 팔레트 항목 선택 (현재 선택 항목 강조 + 엔진에 반영 + 마지막 선택 기억)
function pickPaletteItem(idx, items) {
  Array.from(el.paletteItems.children).forEach((c, i) =>
    c.classList.toggle("is-picked", i === idx));
  items[idx].onPick();
  if (state.currentTool) state.toolSelection[state.currentTool] = idx; // 다음에 다시 열 때 복원
}

// 말풍선 꼬리를 선택된 도구 아이콘의 가운데로 이동
function positionPaletteTail(tool) {
  const icon = el.toolbar.querySelector(`.tool[data-tool="${tool}"]`);
  const tail = el.palette.querySelector(".palette-tail");
  if (!icon || !tail) return;
  const iconRect = icon.getBoundingClientRect();
  const bubbleRect = el.palette.getBoundingClientRect();
  const left = iconRect.left + iconRect.width / 2 - bubbleRect.left;
  tail.style.left = `${left}px`;
  tail.style.transform = "translateX(-50%)";
}

// 쓰레기통: 꾸민 내용 초기화 — 실수 방지용 확인 오버레이를 띄운다
function confirmClear() {
  // 1) 열려있던 팔레트(말풍선)를 닫는다
  el.palette.hidden = true;
  engine.setTool(null);           // 그리기 입력 잠시 중지
  // 2) 쓰레기통 아이콘을 "누른(선택)" 이미지로, 나머지는 흐리게
  el.tools.forEach((img) => {
    const isTrash = img.dataset.tool === "trash";
    img.src = isTrash ? ICONS.trash.selected : ICONS[img.dataset.tool].dimmed;
    img.classList.toggle("is-selected", isTrash);
    img.classList.toggle("is-dimmed", !isTrash);
  });
  state.currentTool = "trash";
  // 3) 확인 팝업 표시
  el.confirmIcon.src = ICONS.trash.normal;
  el.confirmOverlay.hidden = false;
}
// 확인 오버레이 버튼 (네/아니요)
el.confirmYes.addEventListener("pointerup", (e) => {
  e.preventDefault();
  audio.play(AUDIO.buttonBasic);
  engine.clear();                 // 꾸민 내용만 지움(사진 배경은 유지)
  el.confirmOverlay.hidden = true;
  resetTools();                   // 도구 선택 해제(아이콘 원래대로)
  state.decorated = false;        // 꾸미기 기록 초기화
  el.completeBtn2.hidden = true;  // 완료 버튼 숨김(다시 꾸미면 재등장)
});
el.confirmNo.addEventListener("pointerup", (e) => {
  e.preventDefault();
  audio.play(AUDIO.buttonBasic);
  el.confirmOverlay.hidden = true;
  resetTools();                   // 도구 선택 해제(아이콘 원래대로)
});

/* =============================================================
 * 활동 종료(완료) 연출
 *  1) 정답 피드백: 캐릭터 정답 애니 3종 중 랜덤 + cor 음원 3종 중 랜덤 (동시)
 *  2) 피드백 종료 → 서버에 활동 종료 신호 송출
 *  3) eop: 전체 화면 딤드 + eop 애니메이션 + 효과음 (동시)
 *  4) eop 종료 → 엔딩 내레이션(ending_nar) 재생
 * ============================================================= */
async function finishActivity() {
  if (state.finishing) return;       // 중복 실행 방지
  state.finishing = true;

  // 진행 중 입력 막기 (팔레트/완료 버튼 숨김)
  el.palette.hidden = true;
  el.completeBtn2.hidden = true;
  engine.setTool(null);

  // 1) 정답 피드백 — 애니 + 음원 동시 시작, 둘 다 끝날 때까지 대기
  const animPath  = pickRandom(CHARACTER.correct);
  const voicePath = pickRandom(AUDIO.correctVoices);
  await Promise.all([
    charDecorate.playOnce(animPath),
    audio.playUntilEnd(voicePath),
  ]);

  // 2) 활동 종료 신호를 서버(또는 부모 프레임)로 송출
  sendActivityEndSignal();

  // 3) eop — 딤드 + eop 애니 + 효과음 동시, 둘 다 끝날 때까지 대기
  el.eopOverlay.hidden = false;
  await Promise.all([
    charEop.playOnce(CHARACTER.eop),
    audio.playUntilEnd(AUDIO.eopParticle),
  ]);

  // 4) 엔딩 내레이션
  await audio.playUntilEnd(AUDIO.endingNarration);

  console.info("[activity] 모든 종료 연출 완료");
}

/**
 * 활동 종료 신호 송출.
 * 별도 백엔드가 없으므로, 콘텐츠를 품고 있는 부모 프레임(LMS 등)에 postMessage 로
 * 알리고 window 이벤트도 발생시킵니다. 실제 서버 API 가 정해지면 이 함수만 교체하세요.
 */
function sendActivityEndSignal() {
  const payload = { type: "nuri:activity-complete", lesson: "photo-face", at: Date.now() };
  try { if (window.parent && window.parent !== window) window.parent.postMessage(payload, "*"); } catch (_) {}
  window.dispatchEvent(new CustomEvent("activity-complete", { detail: payload }));
  console.info("[server] 활동 종료 신호 송출:", payload);
}

/* =============================================================
 * 화면1 : 촬영 로직
 * ============================================================= */

function onCameraButton() {
  if (state.busy) return;
  if (state.cameraMode === "shoot") {
    startShoot();          // 촬영 시작 (카운트다운)
  } else {
    backToLive();          // 재촬영 (라이브 영상으로 복귀)
  }
}

// 카운트다운 → 셔터음 → 캡처
async function startShoot() {
  state.busy = true;
  cameraBtn.enable(false);

  // 우상단 3 → 2 → 1 (각 1초)
  await countdown(el.statusBadge, {
    from: SETTINGS.countdownFrom,
    stepMs: SETTINGS.countdownStepMs,
  });

  // 셔터음 + 현재 프레임 캡처
  audio.play(AUDIO.camera);
  const shot = camera.capture(PHOTO_W, PHOTO_H);
  state.photo = shot;

  // 정지 사진 표시(라이브 영상 위에 덮음)
  el.capturedPhoto.src = shot.toDataURL("image/png");
  el.capturedPhoto.hidden = false;

  // 카메라 버튼 → 재촬영(camera_re) 이미지로 변신
  cameraBtn.setImages(ICONS.cameraRe.normal, ICONS.cameraRe.press);
  state.cameraMode = "reshoot";

  // 완료 버튼 등장
  el.completeBtn1.hidden = false;

  cameraBtn.enable(true);
  state.busy = false;
}

// 재촬영: 정지 사진 치우고 라이브로 복귀
function backToLive() {
  el.capturedPhoto.hidden = true;
  el.completeBtn1.hidden = true;
  cameraBtn.setImages(ICONS.camera.normal, ICONS.camera.press);
  state.cameraMode = "shoot";
  state.photo = null;
}

/* =============================================================
 * 화면 전환
 * ============================================================= */

// 완료 → 사진 저장 후 꾸미기 화면으로 (사진을 캔버스 배경으로)
function goDecorate() {
  if (!state.photo) return;     // 안전장치

  // 캔버스 크기 맞추고, 촬영 사진을 배경으로 설정
  el.canvas.width = PHOTO_W;
  el.canvas.height = PHOTO_H;
  engine.setBackground(state.photo);

  resetTools();                 // 도구 선택 초기화
  state.decorated = false;      // 꾸미기 기록 초기화
  state.finishing = false;
  el.completeBtn2.hidden = true; // 완료 버튼은 꾸미기 전까지 숨김
  screens.show("decorate");
  charDecorate.play(CHARACTER.idle, true);
}

// 화면2 재촬영 → 화면1 라이브 촬영 상태로 복귀
function resetToShoot() {
  backToLive();
  screens.show("shoot");
  charShoot.play(CHARACTER.guide, true);
}

/* =============================================================
 * 메뉴 (추후 구현)
 * ============================================================= */
function openMenu() {
  console.info("[menu] 메뉴 열기 (추후 구현)");
}

/* =============================================================
 * 화면1 지시문 재생
 *  - 지시문(directive_1) 재생 중에는 캐릭터가 "말하는" 모션(guide)
 *  - 지시문이 끝나면 "대기" 모션(idle)으로 전환
 *  - 브라우저 자동재생이 막히면 첫 터치 때 다시 시도
 * ============================================================= */
function startDirective() {
  if (state.directiveStarted || !AUDIO.instruction) return;
  const a = new Audio(AUDIO.instruction);
  a.addEventListener("ended", () => charShoot.play(CHARACTER.idle, true), { once: true });
  a.play()
    .then(() => { state.directiveStarted = true; })
    .catch(() => { /* 자동재생 차단 → 첫 터치 때 재시도 */ });
}

/* =============================================================
 * 시작(부팅)
 * ============================================================= */
async function boot() {
  screens.show("shoot");
  charShoot.play(CHARACTER.guide, true);   // 말하는 모션으로 시작

  // 카메라 시작 (실패해도 레이아웃은 보이도록 graceful)
  const ok = await camera.start();
  if (!ok) console.warn("[boot] 카메라 미동작 — localhost/https 와 권한을 확인하세요.");

  // 지시문 음원 재생 시도
  startDirective();

  // 첫 터치 때: 배경음악 시작 + (자동재생 막혔으면) 지시문 재시도
  const onFirstTouch = () => {
    audio.startBgm(0.35);
    startDirective();
    window.removeEventListener("pointerdown", onFirstTouch);
  };
  window.addEventListener("pointerdown", onFirstTouch);
}

boot();
