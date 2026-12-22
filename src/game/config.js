export const GAME_CONFIG = Object.freeze({
  title: 'Đêm trước ngày đặc biệt',
  startDate: { year: 2027, month: 0, day: 24, hour: 23, minute: 0, second: 0 },
  gameSecondsPerRealSecond: 2.5,
  worldRadius: 20,
  player: {
    height: 1.8,
    radius: 0.35,
    walkSpeed: 4.1,
    jumpSpeed: 5.3,
    eyeOffset: 0.72,
    mouseSensitivity: 0.0022,
  },
  interaction: {
    maxDistance: 3.25,
    key: 'e',
  },
  physics: {
    fixedStep: 1 / 60,
    maxSubSteps: 4,
    gravity: -9.82,
  },
  render: {
    fov: 74,
    near: 0.05,
    far: 120,
    maxPixelRatio: 1.75,
  },
});

export const ASSET_PATHS = Object.freeze({
  models: './assets/models/',
  textures: './assets/textures/',
  videos: './assets/videos/',
  audio: './assets/audio/',
  images: './assets/images/',
  birthdayAudio: './assets/audio/happy-birthday-to-you.m4a',
});
