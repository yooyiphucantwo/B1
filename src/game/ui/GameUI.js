/** Creates and updates all Vietnamese HTML/CSS overlays. */
export class GameUI {
  constructor(root, onStart) {
    this.root = root;
    this.onStart = onStart;
    this.toastTimeout = null;
    this.build();
  }

  build() {
    this.root.innerHTML = `
      <div class="game-shell">
        <div class="game-hud" aria-live="polite">
          <section class="clock-card">
            <span class="eyebrow">ĐÊM TRƯỚC NGÀY ĐẶC BIỆT</span>
            <strong id="game-time" class="clock-time">23:00:00</strong>
            <span id="game-date" class="clock-date">Chủ Nhật, 24/01/2027</span>
          </section>
          <div class="hud-note">Một đêm yên tĩnh. Hãy khám phá ngôi nhà.</div>
        </div>

        <div class="crosshair" aria-hidden="true"><span></span><i></i></div>
        <div id="interaction-prompt" class="interaction-prompt" hidden>
          <kbd>E</kbd><span id="interaction-label">Nhấn để tương tác</span>
        </div>
        <div id="toast" class="toast" role="status" aria-live="polite"></div>

        <div id="start-screen" class="start-screen">
          <div class="start-card">
            <span class="start-kicker">MỘT CÂU CHUYỆN NHỎ</span>
            <h1>Đêm trước ngày đặc biệt</h1>
            <p class="start-copy">Có một ngôi nhà vẫn sáng đèn, một chiếc đồng hồ đang lặng lẽ chạy và vài điều chưa được kể.</p>
            <div class="start-controls">
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Di chuyển</span></div>
              <div><kbd>Chuột</kbd><span>Quan sát xung quanh</span></div>
              <div><kbd>Space</kbd><span>Nhảy</span></div>
              <div><kbd>E</kbd><span>Tương tác</span></div>
              <div><kbd>Esc</kbd><span>Thả chuột</span></div>
            </div>
            <button id="start-button" class="start-button" type="button">Bắt đầu khám phá</button>
            <p class="start-footnote">Trải nghiệm tốt nhất trên máy tính có chuột và bàn phím.</p>
          </div>
        </div>

        <div class="bottom-hint">WASD · Chuột · Space · E</div>
      </div>
    `;

    this.timeElement = this.root.querySelector('#game-time');
    this.dateElement = this.root.querySelector('#game-date');
    this.promptElement = this.root.querySelector('#interaction-prompt');
    this.promptLabel = this.root.querySelector('#interaction-label');
    this.toastElement = this.root.querySelector('#toast');
    this.startScreen = this.root.querySelector('#start-screen');
    this.root.querySelector('#start-button').addEventListener('click', () => this.onStart?.());
  }

  updateClock({ time, date }) {
    this.timeElement.textContent = time;
    this.dateElement.textContent = date;
  }

  hideStartScreen() {
    this.startScreen.classList.add('is-hidden');
  }

  showInteractionPrompt(label) {
    this.promptLabel.textContent = `Nhấn E để tương tác · ${label}`;
    this.promptElement.hidden = false;
  }

  hideInteractionPrompt() {
    this.promptElement.hidden = true;
  }

  showToast(message, durationMs = 2600) {
    this.toastElement.textContent = message;
    this.toastElement.classList.add('is-visible');
    window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastElement.classList.remove('is-visible');
    }, durationMs);
  }

  dispose() {
    window.clearTimeout(this.toastTimeout);
  }
}
