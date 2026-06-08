/* =============================================================
 * canvas-helper.js  —  [시리즈 공통] 캔버스 헬퍼
 * -------------------------------------------------------------
 * 사진 위에 그리기/스티커/롤러를 합성하는 꾸미기 활동에서
 * 공통으로 쓰는 좌표 변환·이미지 로딩 헬퍼입니다.
 * ============================================================= */

/**
 * 화면(터치) 좌표 → 캔버스 내부 픽셀 좌표 변환.
 * 캔버스는 CSS 로 늘어나 있으므로(보이는 크기 ≠ 실제 픽셀 크기)
 * 비율을 곱해 실제 그릴 위치를 구한다.
 * @param {HTMLCanvasElement} canvas
 * @param {number} clientX - 포인터의 화면 X (event.clientX)
 * @param {number} clientY - 포인터의 화면 Y (event.clientY)
 * @returns {{x:number, y:number}}
 */
export function toCanvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / rect.width;
  const sy = canvas.height / rect.height;
  return {
    x: (clientX - rect.left) * sx,
    y: (clientY - rect.top) * sy,
  };
}

/** 이미지를 로드해서 Promise<HTMLImageElement> 로 돌려준다 (캐시 포함) */
const _imgCache = new Map();
export function loadImage(src) {
  if (_imgCache.has(src)) return _imgCache.get(src);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  _imgCache.set(src, p);
  return p;
}

/** 두 점 사이를 일정 간격으로 채울 좌표들을 만든다 (롤러 패턴 스탬프용) */
export function pointsBetween(x0, y0, x1, y1, gap) {
  const dx = x1 - x0, dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.floor(dist / gap));
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    pts.push({ x: x0 + (dx * i) / steps, y: y0 + (dy * i) / steps });
  }
  return pts;
}
