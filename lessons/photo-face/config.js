/* =============================================================
 * config.js  —  「내 사진 꾸미기」 차시 고유 설정
 * -------------------------------------------------------------
 * 이 파일은 "이 차시(photo-face)에서만 쓰는 리소스 경로와 설정"을
 * 한 곳에 모아둔 곳입니다.
 *
 * ★ 비전문가도 수정 가능: 그림/소리 파일을 바꾸고 싶으면
 *   아래 경로 문자열만 바꾸면 됩니다. (코드 로직은 건드릴 필요 없음)
 *
 * 경로 기준: 이 파일이 있는 lessons/photo-face/ 폴더 기준 상대경로
 * ============================================================= */

// 에셋 폴더 루트 (이 차시 전용 리소스)
const A = "./assets";

/* -------------------------------------------------------------
 * 1) 이미지 아이콘
 *   - 도구 아이콘은 상태가 3개입니다:
 *       normal   = 기본(_1)
 *       selected = 선택됨, 형광 노란 테두리(_2)
 *       dimmed   = 다른 도구가 선택되어 흐려진 상태(_3)
 *   - 카메라/재촬영 버튼은 상태가 2개입니다:
 *       normal(_1) / press(_2)
 * ----------------------------------------------------------- */
export const ICONS = {
  // 화면 상위 조작 버튼 (파일명이 main 으로 시작 → 효과음 button_common)
  menu:     { normal: `${A}/icons/main_menu_btn_n.png` },               // 햄버거 메뉴
  complete: { normal: `${A}/icons/main_complete_btn_n.png` },           // 완료 버튼

  // 카메라(촬영) 버튼 — 화면1
  camera:   { normal: `${A}/icons/camera_1.png`,    press: `${A}/icons/camera_2.png` },
  // 재촬영 버튼 — 촬영 완료 후 카메라 버튼을 이 이미지로 교체
  cameraRe: { normal: `${A}/icons/camera_re_1.png`, press: `${A}/icons/camera_re_2.png` },

  // 화면2 도구 상자 아이콘 (펜 / 롤러(브러시) / 스티커 / 쓰레기통)
  pencil:   { normal: `${A}/icons/pencil_1.png`,  selected: `${A}/icons/pencil_2.png`,  dimmed: `${A}/icons/pencil_3.png` },
  roller:   { normal: `${A}/icons/roller_1.png`,  selected: `${A}/icons/roller_2.png`,  dimmed: `${A}/icons/roller_3.png` },
  sticker:  { normal: `${A}/icons/sticker_1.png`, selected: `${A}/icons/sticker_2.png`, dimmed: `${A}/icons/sticker_3.png` },
  trash:    { normal: `${A}/icons/delete_1.png`,  selected: `${A}/icons/delete_2.png`,  dimmed: `${A}/icons/delete_3.png` },
};

/* -------------------------------------------------------------
 * 2) 펜 색상 팔레트 (말풍선 안에 표시될 항목)
 *   순서: 무지개(전체색) → 빨강 → 노랑 → 초록 → 파랑
 *   icon  = 팔레트에 보일 물감방울 그림
 *   color = 실제 펜 드로잉에 쓰일 색 (무지개는 특수 처리)
 * ----------------------------------------------------------- */
export const PEN_COLORS = [
  { key: "rainbow", icon: `${A}/pencil_colors/rainbow_1.png`, color: "rainbow" },
  { key: "red",     icon: `${A}/pencil_colors/red_1.png`,     color: "#e8362d" },
  { key: "yellow",  icon: `${A}/pencil_colors/yellow_1.png`,  color: "#ffd21e" },
  { key: "green",   icon: `${A}/pencil_colors/green_1.png`,   color: "#36b34a" },
  { key: "blue",    icon: `${A}/pencil_colors/blue_1.png`,    color: "#2f7ff0" },
];

/* -------------------------------------------------------------
 * 3) 스티커 팔레트 (말풍선 안에 표시될 스티커 목록)
 *   sticker_1 ~ sticker_10 (투명배경 png)
 * ----------------------------------------------------------- */
export const STICKERS = Array.from({ length: 10 }, (_, i) => ({
  key: `sticker_${i + 1}`,
  src: `${A}/stickers/sticker_${i + 1}.png`,
}));

/* -------------------------------------------------------------
 * 4) 롤러 패턴 팔레트 (말풍선 안에 표시될 패턴 목록)
 *   roller_1 ~ roller_5 (드래그 시 연속으로 찍히는 패턴 png)
 * ----------------------------------------------------------- */
export const ROLLERS = Array.from({ length: 5 }, (_, i) => ({
  key: `roller_${i + 1}`,
  src: `${A}/rollers/roller_${i + 1}.png`,
}));

/* -------------------------------------------------------------
 * 5) 오디오
 * ----------------------------------------------------------- */
export const AUDIO = {
  bgm:          `${A}/audio/bgm.mp3`,           // 배경음악(반복)
  camera:       `${A}/audio/camera.mp3`,        // 셔터음
  buttonBasic:  `${A}/audio/button.wav`,        // 일반 버튼 효과음 (main 으로 시작 안 하는 버튼)
  buttonCommon: `${A}/audio/button_common.mp3`, // main 으로 시작하는 버튼 효과음

  // 화면1 진입 지시문(나레이션)
  instruction:  `${A}/audio/directive_1.mp3`,

  // 완료(정답) 피드백 음원 3종 — 랜덤 1개 재생
  correctVoices: [
    `${A}/audio/character_cor_1.mp3`,
    `${A}/audio/character_cor_2.mp3`,
    `${A}/audio/character_cor_3.mp3`,
  ],

  // 활동 종료(eop) 연출
  eopParticle:     `${A}/audio/endingparticle.mp3`, // eop 효과음
  endingNarration: `${A}/audio/ending_nar.mp3`,     // eop 후 엔딩 내레이션
};

/* -------------------------------------------------------------
 * 6) 캐릭터 Lottie 애니메이션
 *   guide = 지시문을 말해주는 연출 (화면 진입 시)
 *   idle  = 평소 대기 상태
 * ----------------------------------------------------------- */
export const CHARACTER = {
  guide: `${A}/animations/Guide_Ko_ChaBtn_guide.json`,   // 지시문 말하는 모션
  idle:  `${A}/animations/Guide_Ma_ChaBtn_idle.json`,    // 대기 모션

  // 완료(정답) 피드백 애니메이션 3종 — 랜덤 1개 재생(한 번만)
  correct: [
    `${A}/animations/Guide_En_correct1.json`,
    `${A}/animations/Guide_Ko_correct2.json`,
    `${A}/animations/Guide_Ma_correct3.json`,
  ],

  // 활동 종료(eop) 애니메이션
  eop: `${A}/animations/Guide_Ma_Cha_eop.json`,
};

/* -------------------------------------------------------------
 * 7) 동작 설정값 (만 3세 기준 타이밍 등)
 * ----------------------------------------------------------- */
export const SETTINGS = {
  countdownFrom: 3,      // 카운트다운 시작 숫자 (3 → 2 → 1)
  countdownStepMs: 1000, // 각 숫자 1초
  penWidth: 14,          // 펜 굵기(px) — 만 3세가 보기 좋게 두껍게
  stickerSize: 140,      // 스티커 기본 크기(px)
  rollerStampGap: 18,    // 롤러 패턴을 찍는 간격(px)
};
