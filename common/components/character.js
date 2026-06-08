/* =============================================================
 * character.js  —  [시리즈 공통] 메인 캐릭터 (Lottie)
 * -------------------------------------------------------------
 * Lottie JSON 애니메이션을 지정한 컨테이너에 재생합니다.
 * lottie-web 라이브러리(전역 변수 lottie)가 먼저 로드되어 있어야 합니다.
 * (index.html 에서 common/vendor/lottie.min.js 로드)
 * ============================================================= */

export class Character {
  /** @param {HTMLElement} container - 애니메이션을 붙일 요소 */
  constructor(container) {
    this.container = container;
    this.anim = null;
  }

  /**
   * 애니메이션 재생
   * @param {string} jsonPath - Lottie .json 경로
   * @param {boolean} loop     - 반복 여부
   */
  play(jsonPath, loop = true) {
    if (typeof lottie === "undefined") {
      console.warn("[Character] lottie 라이브러리가 없습니다.");
      return;
    }
    this.destroy();
    this.anim = lottie.loadAnimation({
      container: this.container,
      renderer: "svg",
      loop,
      autoplay: true,
      path: jsonPath,
    });
    return this.anim;
  }

  /**
   * 애니메이션을 한 번만 재생하고, 끝나면 resolve 되는 Promise 를 돌려준다.
   * (정답 피드백·eop 처럼 "끝난 뒤 다음 동작"이 필요한 경우 사용)
   * @param {string} jsonPath
   * @returns {Promise<void>}
   */
  playOnce(jsonPath) {
    return new Promise((resolve) => {
      const anim = this.play(jsonPath, false);
      if (!anim) { resolve(); return; }
      anim.addEventListener("complete", () => resolve());
    });
  }

  /** 현재 애니메이션 제거 */
  destroy() {
    if (this.anim) { this.anim.destroy(); this.anim = null; }
  }
}
