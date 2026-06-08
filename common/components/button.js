/* =============================================================
 * button.js  —  [시리즈 공통] 이미지 버튼 컴포넌트
 * -------------------------------------------------------------
 * 누름(press) 상태 이미지 교체 + 버튼 효과음 규칙을 함께 처리하는
 * 재사용 버튼입니다.
 *
 * - normal 이미지 / press 이미지 두 장을 받아, 누르는 동안 press 로 교체
 * - 손을 떼면 normal 로 복귀 + onClick 콜백 실행
 * - 효과음은 AudioManager.playButton(파일명) 규칙을 그대로 따름
 *   (파일명이 main 으로 시작하면 button_common, 아니면 button)
 * ============================================================= */

export class Button {
  /**
   * @param {HTMLImageElement} imgEl     - 버튼으로 쓸 <img> 요소
   * @param {object} opts
   * @param {string} opts.normal         - 기본 이미지 경로
   * @param {string} [opts.press]        - 누름 이미지 경로(없으면 교체 안 함)
   * @param {AudioManager} [opts.audio]  - 효과음 매니저
   * @param {function} [opts.onClick]    - 클릭(탭) 시 콜백
   */
  constructor(imgEl, opts) {
    this.img = imgEl;
    this.normal = opts.normal;
    this.press = opts.press || null;
    this.audio = opts.audio || null;
    this.onClick = opts.onClick || (() => {});
    this._enabled = true;

    this.img.src = this.normal;
    this.img.draggable = false;
    this._bind();
  }

  _bind() {
    const down = (e) => {
      if (!this._enabled) return;
      e.preventDefault();
      if (this.press) this.img.src = this.press;
    };
    const up = (e) => {
      if (!this._enabled) return;
      e.preventDefault();
      if (this.press) this.img.src = this.normal;
      // 효과음: normal 이미지 파일명으로 main 여부 판단
      if (this.audio) this.audio.playButton(this.normal);
      this.onClick(e);
    };
    const cancel = () => { if (this.press) this.img.src = this.normal; };

    // 터치/마우스 공통 처리(pointer 이벤트)
    this.img.addEventListener("pointerdown", down);
    this.img.addEventListener("pointerup", up);
    this.img.addEventListener("pointerleave", cancel);
    this.img.addEventListener("pointercancel", cancel);
  }

  /** 버튼 이미지를 다른 것으로 교체 (예: 카메라 → 재촬영) */
  setImages(normal, press) {
    this.normal = normal;
    this.press = press || null;
    this.img.src = this.normal;
  }

  enable(v = true) {
    this._enabled = v;
    this.img.style.opacity = v ? "" : "0.4";
    this.img.style.pointerEvents = v ? "" : "none";
  }
}
