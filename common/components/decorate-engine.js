/* =============================================================
 * decorate-engine.js  —  [시리즈 공통] 사진 꾸미기 엔진
 * -------------------------------------------------------------
 * 하나의 <canvas> 위에서 펜/스티커/롤러를 합성하고 초기화(쓰레기통)까지
 * 처리합니다. 배경 사진은 따로 보관해 두었다가, 초기화 시 사진만 다시
 * 그려 꾸민 내용만 지웁니다.
 *
 * 도구(mode):
 *   "pen"     - 드래그하면 선이 그려짐 (색상 지정, "rainbow" 지원)
 *   "sticker" - 터치한 위치에 스티커 1개 붙음
 *   "roller"  - 드래그하면 패턴 이미지가 연속으로 찍힘
 * ============================================================= */

import { toCanvasPoint, loadImage, pointsBetween } from "../utils/canvas-helper.js";

export class DecorateEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} settings - { penWidth, stickerSize, rollerStampGap, rollerSize }
   */
  constructor(canvas, settings = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.s = {
      penWidth: 14,
      stickerSize: 140,
      rollerStampGap: 18,
      rollerSize: 110,
      ...settings,
    };

    this.mode = null;        // 현재 도구
    this.penColor = "#e8362d";
    this.stickerImg = null;  // 선택된 스티커 Image
    this.rollerImg = null;   // 선택된 롤러 패턴 Image

    this._bg = null;         // 배경 사진(캔버스/이미지)
    this._drawing = false;
    this._last = null;       // 직전 포인터 좌표
    this._hue = 0;           // 무지개 펜 색상 진행값

    // 꾸미기 동작(그리기/스티커/롤러)이 일어날 때마다 호출되는 콜백
    // (예: 1개 이상 꾸미면 완료 버튼 보여주기)
    this.onChange = null;

    // 캔버스를 터치하기 "시작"할 때 1회 호출되는 콜백
    // (예: 그리기 시작하면 팔레트 창 닫기)
    this.onInteractStart = null;

    this._bindPointer();
  }

  /** 꾸미기 동작 발생 알림 */
  _notify() { if (typeof this.onChange === "function") this.onChange(); }

  /** 배경 사진을 설정하고 캔버스에 그린다 (꾸미기 시작 시 호출) */
  setBackground(imageOrCanvas) {
    this._bg = imageOrCanvas;
    this.redrawBackground();
  }

  /** 배경 사진만 다시 그린다 (꾸민 내용은 지워짐) */
  redrawBackground() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (this._bg) ctx.drawImage(this._bg, 0, 0, canvas.width, canvas.height);
  }

  /* ---------- 도구 선택 ---------- */
  setTool(mode)   { this.mode = mode; }
  setPenColor(c)  { this.penColor = c; }
  async setSticker(src) { this.stickerImg = await loadImage(src); }
  async setRoller(src)  { this.rollerImg  = await loadImage(src); }

  /** 꾸민 내용 초기화 (배경 사진만 남김) */
  clear() { this.redrawBackground(); }

  /* ---------- 포인터(터치/마우스) 처리 ---------- */
  _bindPointer() {
    const c = this.canvas;
    c.addEventListener("pointerdown", (e) => this._onDown(e));
    c.addEventListener("pointermove", (e) => this._onMove(e));
    // 포인터 캡처를 쓰므로 종료는 pointerup/cancel 로만 처리 (pointerleave 로 끊지 않음)
    c.addEventListener("pointerup", () => this._onUp());
    c.addEventListener("pointercancel", () => this._onUp());
    window.addEventListener("pointerup", () => this._onUp());
  }

  _pt(e) { return toCanvasPoint(this.canvas, e.clientX, e.clientY); }

  _onDown(e) {
    if (!this.mode) return;
    e.preventDefault();
    const p = this._pt(e);

    // 캔버스를 터치하기 시작 → 팔레트 닫기 등 (1회)
    if (typeof this.onInteractStart === "function") this.onInteractStart();

    if (this.mode === "sticker") {
      this._stamp(this.stickerImg, p, this.s.stickerSize);   // 한 번 터치 = 스티커 1개
      return;
    }

    // 펜/롤러: 드래그 시작 (포인터 캡처 → UI 위로 벗어나도 선이 끊기지 않음)
    this._drawing = true;
    this._last = p;
    try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (this.mode === "pen")    this._penDot(p);
    if (this.mode === "roller") this._stamp(this.rollerImg, p, this.s.rollerSize);
  }

  _onMove(e) {
    if (!this._drawing || !this.mode) return;
    e.preventDefault();
    const p = this._pt(e);

    if (this.mode === "pen")    this._penLine(this._last, p);
    if (this.mode === "roller") {
      // 직전 점 ~ 현재 점 사이를 일정 간격으로 패턴 스탬프
      for (const q of pointsBetween(this._last.x, this._last.y, p.x, p.y, this.s.rollerStampGap)) {
        this._stamp(this.rollerImg, q, this.s.rollerSize);
      }
    }
    this._last = p;
  }

  _onUp() { this._drawing = false; this._last = null; }

  /* ---------- 그리기 도구 ---------- */
  _strokeStyle() {
    if (this.penColor === "rainbow") {
      this._hue = (this._hue + 8) % 360;          // 그릴수록 색이 돌아감
      return `hsl(${this._hue}, 85%, 55%)`;
    }
    return this.penColor;
  }

  _penDot(p) {
    const ctx = this.ctx;
    ctx.fillStyle = this._strokeStyle();
    ctx.beginPath();
    ctx.arc(p.x, p.y, this.s.penWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    this._notify();
  }

  _penLine(a, b) {
    const ctx = this.ctx;
    ctx.strokeStyle = this._strokeStyle();
    ctx.lineWidth = this.s.penWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  /** 이미지(스티커/롤러 패턴)를 중심점 기준으로 찍는다 */
  _stamp(img, p, size) {
    if (!img) return;
    const r = img.width / img.height || 1;     // 가로세로 비율 유지
    const w = size, h = size / r;
    this.ctx.drawImage(img, p.x - w / 2, p.y - h / 2, w, h);
    this._notify();
  }
}
