/* =============================================================
 * audio-manager.js  —  [시리즈 공통] 음원 재생 모듈
 * -------------------------------------------------------------
 * 모든 차시에서 재사용하는 소리 재생 헬퍼입니다.
 *  - 배경음악(bgm) 재생/정지
 *  - 효과음 재생
 *  - 지시문(나레이션) 재생
 *  - 버튼 효과음 규칙 처리:
 *      · 파일명이 "main" 으로 시작하는 버튼  → button_common 음원
 *      · 그 외 일반 버튼                      → button 음원
 * ============================================================= */

export class AudioManager {
  /**
   * @param {object} cfg
   * @param {string} cfg.buttonBasic  - 일반 버튼 효과음 경로
   * @param {string} cfg.buttonCommon - main 버튼 효과음 경로
   * @param {string} [cfg.bgm]        - 배경음악 경로
   */
  constructor(cfg) {
    this.cfg = cfg;
    this._bgm = null;
    // 미리 만들어 두는 Audio 객체 캐시 (같은 소리를 여러 번 재생할 때 빠름)
    this._cache = new Map();
  }

  /** 경로로 Audio 객체를 가져오거나 새로 만든다 (효과음용) */
  _get(src) {
    if (!src) return null;
    if (!this._cache.has(src)) this._cache.set(src, new Audio(src));
    return this._cache.get(src);
  }

  /** 효과음/짧은 소리 1회 재생 (겹쳐 재생되도록 매번 복제) */
  play(src) {
    if (!src) return;
    const base = this._get(src);
    const a = base.cloneNode(); // 빠르게 연타해도 겹쳐 들리도록 복제
    a.play().catch(() => {/* 자동재생 정책으로 막혀도 조용히 무시 */});
  }

  /**
   * 버튼 효과음 규칙에 따라 알맞은 소리를 재생한다.
   * @param {string} iconFileName - 버튼 아이콘 파일명(또는 경로). "main"으로 시작하는지로 판단.
   */
  playButton(iconFileName) {
    const name = (iconFileName || "").split("/").pop(); // 경로면 파일명만 추출
    const isMain = name.toLowerCase().startsWith("main");
    this.play(isMain ? this.cfg.buttonCommon : this.cfg.buttonBasic);
  }

  /**
   * 소리를 재생하고, 다 끝나면 resolve 되는 Promise 를 돌려준다.
   * (정답 피드백·엔딩 내레이션처럼 "끝난 뒤 다음 단계"가 필요할 때 사용)
   * @param {string} src
   * @returns {Promise<void>}
   */
  playUntilEnd(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(); return; }
      const a = new Audio(src);
      a.addEventListener("ended", () => resolve(), { once: true });
      a.play().catch(() => resolve()); // 재생 실패(자동재생 차단 등) 시에도 멈추지 않도록
    });
  }

  /** 지시문/나레이션 재생 (없으면 조용히 무시) — placeholder 대응 */
  playInstruction(src) {
    if (!src) {
      console.info("[AudioManager] 지시문 음원이 없습니다(placeholder). 파일을 추가하면 자동 재생됩니다.");
      return null;
    }
    const a = new Audio(src);
    a.play().catch(() => {});
    return a;
  }

  /** 배경음악 재생 (반복) */
  startBgm(volume = 0.4) {
    if (!this.cfg.bgm) return;
    if (!this._bgm) {
      this._bgm = new Audio(this.cfg.bgm);
      this._bgm.loop = true;
      this._bgm.volume = volume;
    }
    this._bgm.play().catch(() => {});
  }

  /** 배경음악 정지 */
  stopBgm() {
    if (this._bgm) { this._bgm.pause(); this._bgm.currentTime = 0; }
  }
}
