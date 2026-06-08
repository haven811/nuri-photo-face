/* =============================================================
 * camera-manager.js  —  [시리즈 공통] 카메라 모듈
 * -------------------------------------------------------------
 * 전면(셀피) 카메라 영상을 <video> 에 띄우고, 현재 프레임을
 * 캡처(사진 찍기)하는 기능을 제공합니다.
 *
 * ※ getUserMedia 는 https 또는 localhost 에서만 동작합니다.
 *   (README 의 로컬 서버 실행 방법 참고)
 * ============================================================= */

export class CameraManager {
  /** @param {HTMLVideoElement} videoEl - 카메라 영상을 표시할 video 요소 */
  constructor(videoEl) {
    this.video = videoEl;
    this.stream = null;
  }

  /** 전면 카메라 시작 */
  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" }, // user = 전면(셀피) 카메라
        audio: false,
      });
      this.video.srcObject = this.stream;
      this.video.setAttribute("playsinline", ""); // iOS 인라인 재생
      await this.video.play();
      return true;
    } catch (err) {
      console.error("[CameraManager] 카메라를 열 수 없습니다:", err);
      return false;
    }
  }

  /** 카메라 정지 (트랙 해제) */
  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  /**
   * 현재 영상 프레임을 캡처해서 캔버스에 그려 반환한다.
   * 전면 카메라는 좌우 반전(거울)되어 보이므로, 보이는 대로 저장되도록
   * 가로로 뒤집어 그려 준다.
   * @param {number} w - 결과 가로 픽셀
   * @param {number} h - 결과 세로 픽셀
   * @returns {HTMLCanvasElement} 캡처된 사진이 그려진 캔버스
   */
  capture(w, h) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");

    // 거울 모드로 보이던 화면 그대로 저장 (좌우 반전)
    ctx.translate(w, 0);
    ctx.scale(-1, 1);

    // 카메라 영상이 아직 없으면(권한 거부/미리보기 등) 회색으로 채워 반환
    if (!this.video.videoWidth || this.video.readyState < 2) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#cdbfa6";
      ctx.fillRect(0, 0, w, h);
      return cv;
    }

    // 영상 비율을 화면 비율에 맞춰 가운데를 잘라(cover) 그린다
    const vw = this.video.videoWidth;
    const vh = this.video.videoHeight;
    const scale = Math.max(w / vw, h / vh);
    const dw = vw * scale, dh = vh * scale;
    const dx = (w - dw) / 2, dy = (h - dh) / 2;
    ctx.drawImage(this.video, dx, dy, dw, dh);

    return cv;
  }
}
