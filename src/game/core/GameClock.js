import { GAME_CONFIG } from '../config.js';

/**
 * In-game clock independent from the user's device clock.
 * 1 real second advances the simulation by 2.5 in-game seconds.
 */
export class GameClock {
  constructor(onChange) {
    const start = GAME_CONFIG.startDate;
    this.timestamp = new Date(
      start.year,
      start.month,
      start.day,
      start.hour,
      start.minute,
      start.second,
      0,
    ).getTime();

    this.multiplier = GAME_CONFIG.gameSecondsPerRealSecond;
    this.onChange = onChange;
    this.lastRenderedSecond = -1;
    this.timeFormatter = new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    this.weekdayFormatter = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' });
    this.render(true);
  }

  update(realDeltaSeconds) {
    if (!Number.isFinite(realDeltaSeconds) || realDeltaSeconds <= 0) return;

    this.timestamp += realDeltaSeconds * this.multiplier * 1000;
    this.render();
  }

  getDate() {
    return new Date(this.timestamp);
  }

  render(force = false) {
    const date = this.getDate();
    const gameSecond = Math.floor(this.timestamp / 1000);
    if (!force && gameSecond === this.lastRenderedSecond) return;
    this.lastRenderedSecond = gameSecond;

    const weekday = this.weekdayFormatter.format(date);
    const time = this.timeFormatter.format(date);
    const dateText = `${weekday.charAt(0).toLocaleUpperCase('vi-VN')}${weekday.slice(1)}, ${new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date)}`;

    this.onChange?.({ time, date: dateText, timestamp: this.timestamp });
  }
}
