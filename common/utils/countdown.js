/* =============================================================
 * countdown.js  —  [시리즈 공통] 카운트다운 유틸
 * -------------------------------------------------------------
 * 지정한 요소에 숫자를 from → 1 까지 1초 간격으로 표시하고,
 * 끝나면 Promise 가 resolve 됩니다.
 *
 * 사용 예:
 *   await countdown(badgeEl, { from: 3, stepMs: 1000, onTick: n => beep() });
 * ============================================================= */

export function countdown(el, { from = 3, stepMs = 1000, onTick } = {}) {
  return new Promise((resolve) => {
    let n = from;
    el.hidden = false;
    el.textContent = String(n);
    if (onTick) onTick(n);

    const timer = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(timer);
        el.hidden = true;       // 카운트다운 끝 → 숫자 숨김
        resolve();
        return;
      }
      el.textContent = String(n);
      if (onTick) onTick(n);
    }, stepMs);
  });
}
