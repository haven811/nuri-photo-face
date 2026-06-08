/* =============================================================
 * screen-manager.js  —  [시리즈 공통] 화면 전환 모듈
 * -------------------------------------------------------------
 * 여러 개의 <section class="screen"> 중 하나만 보이도록 전환합니다.
 * 부드러운 페이드 전환(CSS)과 함께 동작합니다.
 * ============================================================= */

export class ScreenManager {
  /** @param {Object<string, HTMLElement>} screens - { 이름: 요소 } 맵 */
  constructor(screens) {
    this.screens = screens;
    this.current = null;
  }

  /**
   * 지정한 이름의 화면을 보여주고 나머지는 숨긴다.
   * @param {string} name
   */
  show(name) {
    Object.entries(this.screens).forEach(([key, el]) => {
      const active = key === name;
      el.classList.toggle("screen--active", active);
      el.setAttribute("aria-hidden", String(!active));
    });
    this.current = name;
  }
}
