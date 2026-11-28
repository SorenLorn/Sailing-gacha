/**
 * 舞台背景图与过渡配置（唯一维护入口）。
 *
 * 每张图都可以单独配置：
 * - type: 'fade' | 'slide' | 'zoom'
 * - duration: 过渡时长（毫秒）
 * - easing: 缓动曲线
 */
export const BACKGROUND_STORAGE_KEY = 'smkt-pack-background';
export const BACKGROUND_AUTO_STORAGE_KEY = 'smkt-pack-background-auto';
export const BACKGROUND_AUTO_INTERVAL = 7200;

const EASE_SMOOTH = 'cubic-bezier(0.22, 1, 0.36, 1)';
const transition = (type, duration = 900, easing = EASE_SMOOTH) => ({
  type,
  duration,
  easing,
});

export const STAGE_BACKGROUNDS = [
  { id: 'bg-01', src: 'assets/backgrounds/bg-01.jpg', label: '背景 01', transition: transition('fade', 900) },
  { id: 'bg-02', src: 'assets/backgrounds/bg-02.jpg', label: '背景 02', transition: transition('zoom', 950) },
  { id: 'bg-03', src: 'assets/backgrounds/bg-03.jpg', label: '背景 03', transition: transition('slide', 880) },
  { id: 'bg-04', src: 'assets/backgrounds/bg-04.jpg', label: '背景 04', transition: transition('fade', 900) },
  { id: 'bg-05', src: 'assets/backgrounds/bg-05.jpg', label: '背景 05', transition: transition('zoom', 950) },
  { id: 'bg-06', src: 'assets/backgrounds/bg-06.jpg', label: '背景 06', transition: transition('slide', 880) },
  { id: 'bg-07', src: 'assets/backgrounds/bg-07.jpg', label: '背景 07', transition: transition('fade', 900) },
  { id: 'bg-08', src: 'assets/backgrounds/bg-08.jpg', label: '背景 08', transition: transition('zoom', 950) },
  { id: 'bg-09', src: 'assets/backgrounds/bg-09.jpg', label: '背景 09', transition: transition('slide', 880) },
  { id: 'bg-10', src: 'assets/backgrounds/bg-10.jpg', label: '背景 10', transition: transition('fade', 900) },
  { id: 'bg-11', src: 'assets/backgrounds/bg-11.jpg', label: '背景 11', transition: transition('zoom', 950) },
  { id: 'bg-12', src: 'assets/backgrounds/bg-12.jpg', label: '背景 12', transition: transition('slide', 880) },
];

/** 过渡类型对应的舞台位移/缩放范围，可按需集中调整。 */
export const BACKGROUND_TRANSITION_PRESETS = {
  fade: {
    enterFrom: 'scale(1.012)',
    enterTo: 'scale(1)',
    leaveTo: 'scale(1.004)',
  },
  slide: {
    enterFrom: 'translate3d(7.5%, 0, 0) scale(1.02)',
    enterTo: 'translate3d(0, 0, 0) scale(1)',
    leaveTo: 'translate3d(-4.5%, 0, 0) scale(1.012)',
  },
  zoom: {
    enterFrom: 'scale(1.065)',
    enterTo: 'scale(1)',
    leaveTo: 'scale(0.992)',
  },
};
