/**
 * 卡池、卡包、稀有度概率与包装配置（唯一数据入口）
 *
 * 卡池数据来自 5 个 One Piece 卡包：
 *   EB-05 / EB-04 / EB-02（286 张）
 *   PRB-01 / PRB-02（281 张）
 *
 * `src/onepiece-cards.js` 与 `src/onepiece-packs.js` 由
 * `scripts/build-onepiece-pool.mjs` 自动生成；本文件只负责把原始清单
 * 映射为页面渲染与抽卡所需的视觉字段、品阶定义和抽取规则。
 */
import { ONEPIECE_CARDS } from './onepiece-cards.js';
import { ONEPIECE_PACKS } from './onepiece-packs.js';

export const TOTAL_CARD_COUNT = ONEPIECE_CARDS.length;

export const PACK_BRAND = {
  logo: 'PRISM',
  seriesCode: 'ONE PIECE · ALL SERIES',
  tearHint: '◀ TEAR SEAL ⟶',
  footerLeft: 'ONE PIECE // ALL SERIES',
  footerRight: '5 FOIL CARDS',
  microSpec: 'METALLIZED EDITION · HOLO GUARANTEED',
  backHeadline: `${TOTAL_CARD_COUNT} Archival Cards\nHolo Foil or Higher Guaranteed`,
  backSpec: 'AUTHENTIC MYLAR FOIL PACK · LOT 2026-ONEPIECE',
};

/**
 * 通用包规则参数：
 * - packCode: 'ALL'，getPackPool('ALL') 会回退为完整 CARD_POOL
 * - unlockPacks: 0，通用包默认可用，无需解锁
 * - cardsPerPack: 每包固定 5 张
 * - scope: 覆盖全部卡牌与全部卡牌类型
 * - packRatio: 0.5846，匹配乔巴包装图 1216x2080 的原始比例
 * - packagingFit: 'contain'，作为比例舍入时的防拉伸兜底
 */
export const UNIVERSAL_PACK_RULES = {
  packCode: 'ALL',
  unlockPacks: 0,
  cardsPerPack: 5,
  scope: 'all',
  packRatio: 0.5846,
  packagingFit: 'contain',
};

// 真实卡包配置由生成脚本统一输出，避免卡包信息与卡池脱节
const REAL_PACK_THEMES = ONEPIECE_PACKS.map((pack) => ({
  name: pack.name,
  code: pack.packCode,
  packCode: pack.packCode,
  label: pack.label,
  packaging: pack.packaging,
  color: pack.color,
  highlight: pack.highlight,
  shadow: pack.shadow,
  cardCount: pack.cardCount,
  rarityCounts: pack.rarityCounts,
  typeCounts: pack.typeCounts,
}));

export const PACK_THEMES = [
  ...REAL_PACK_THEMES,
  {
    // 乔巴通用包：默认选中，从全部卡牌中抽取，不受单包卡池限制
    name: '乔巴通用包',
    code: 'ALL-01',
    packCode: UNIVERSAL_PACK_RULES.packCode,
    label: '乔巴通用包',
    packaging: 'assets/packaging/ALL-01.png',
    packagingDesktop: 'assets/packaging/ALL-01-desktop.jpg',
    packagingMobile: 'assets/packaging/ALL-01-mobile.jpg',
    packagingFit: UNIVERSAL_PACK_RULES.packagingFit,
    packRatio: UNIVERSAL_PACK_RULES.packRatio,
    isUniversal: true,
    isDefault: true,
    unlockPacks: UNIVERSAL_PACK_RULES.unlockPacks,
    cardsPerPack: UNIVERSAL_PACK_RULES.cardsPerPack,
    cardCount: TOTAL_CARD_COUNT,
    color: '#b83263',
    highlight: '#ffb3d0',
    shadow: '#3a0b20',
  },
];

// 稀有度视觉与悬念光环定义（内部动画/音效仍复用现有 5 档）
export const RARITY_META = {
  common: { rank: 1, aura: 'rgba(180, 195, 220, 0.0)', shockColor: '#ffffff', autoFlip: true },
  rare: { rank: 2, aura: '#7c6bff', shockColor: '#9b8cff', autoFlip: false },
  holo: { rank: 3, aura: '#3ad8ff', shockColor: '#5ce6ff', autoFlip: false },
  ultra: { rank: 4, aura: '#ffbe2e', shockColor: '#ffd454', autoFlip: false },
  secret: { rank: 5, aura: '#ff5cd6', shockColor: '#ff7ae6', autoFlip: false },
};

/**
 * 万代《海贼王卡牌对战》单卡稀有度概率（合计 100%）。
 * 抽卡时每张卡独立按此权重决定稀有度，再在该稀有度内等概率取卡。
 */
export const RARITY_DRAW_RATES = [
  ['C', 55],
  ['UC', 28],
  ['R', 12],
  ['L', 2.5],
  ['SR', 2],
  ['SEC', 0.4],
  ['SP', 0.08],
  ['TR', 0.02],
];

/**
 * 品阶抽取兜底映射：
 * - UC 在 PRB 卡包中真实存在，优先使用自身 28% 概率；EB 卡包没有 UC 时才并入 C。
 * - TR 漫画卡当前没有实体卡，并入 SP。
 * - P 为宣传卡，展示为 P，但抽取时通过 RARITY_STYLE.P.drawCode 归入 SP 概率池。
 */
export const RARITY_DRAW_ALIASES = {
  UC: 'C',
  TR: 'SP',
};

/** 品阶展示顺序；图鉴筛选按 CARD_POOL 中实际存在的品阶动态生成。 */
export const RARITY_ORDER = ['C', 'UC', 'R', 'L', 'SR', 'SEC', 'SP', 'P', 'TR'];

/**
 * 默认关闭自动保底与随机欧皇包，确保普通抽卡严格符合上面的万代概率表。
 * 手动「欧皇待命」仍可强制生成欧皇包，用于演示。
 */
export const DRAW_RULES = {
  enablePity: false,
  randomGodPackChance: 0,
};

export const MASCOT_CONFIG = {
  image: 'assets/characters/mascot.png',
  eyeLeft: { x: 37.5, y: 45.5, size: 7.4 },
  eyeRight: { x: 54.5, y: 44.5, size: 7.4 },
  mouth: { x: 46.2, y: 52.5, width: 7.2 },
  sweat: { x: 63.0, y: 34.0, width: 6.2 },
};

const PACK_LABELS = Object.fromEntries(
  ONEPIECE_PACKS.map((pack) => [
    pack.packCode,
    pack.label.replace(/【[^】]*】/g, '').trim(),
  ]),
);

const RARITY_STYLE = {
  C: {
    tier: 'common',
    mark: '◆',
    label: 'C',
    frameBg: 'linear-gradient(155deg, #e8e4dc 0%, #cfc6b8 48%, #9e9486 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(250, 248, 244, 0.95), rgba(236, 231, 222, 0.97))',
    edgeColor: '#8c8172',
    textColor: '#231f18',
    windowBg: 'linear-gradient(170deg, #f4efe6 0%, #cfc3b0 58%, #6c6254 100%)',
  },
  UC: {
    tier: 'common',
    mark: '◆◇',
    label: 'UC',
    frameBg: 'linear-gradient(155deg, #dfe6da 0%, #aab8a5 48%, #6f7d6d 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(245, 249, 243, 0.95), rgba(224, 232, 220, 0.97))',
    edgeColor: '#6f7d6d',
    textColor: '#1d2a1d',
    windowBg: 'linear-gradient(170deg, #eaf1e6 0%, #b7c6b1 58%, #687664 100%)',
  },
  L: {
    tier: 'rare',
    mark: '★',
    label: 'LEADER',
    frameBg: 'linear-gradient(155deg, #1c3b57 0%, #0d2033 50%, #06101c 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(9, 24, 38, 0.94), rgba(5, 14, 24, 0.97))',
    edgeColor: '#07131f',
    textColor: '#eaf7ff',
    windowBg: 'linear-gradient(175deg, #155a7a 0%, #0a3049 58%, #03101d 100%)',
  },
  R: {
    tier: 'rare',
    mark: '◆◆',
    label: 'R',
    frameBg: 'linear-gradient(155deg, #59202b 0%, #2e0f17 50%, #17070c 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(40, 14, 21, 0.93), rgba(24, 8, 13, 0.96))',
    edgeColor: '#1f080e',
    textColor: '#fff0f2',
    windowBg: 'linear-gradient(175deg, #5c1020 0%, #2e0712 62%, #120308 100%)',
  },
  SR: {
    tier: 'holo',
    mark: '◆◆◆',
    label: 'SR',
    frameBg: 'linear-gradient(155deg, #2b3f8c 0%, #152052 48%, #0b102e 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(18, 28, 68, 0.93), rgba(10, 16, 42, 0.96))',
    edgeColor: '#0c1336',
    textColor: '#edf3ff',
    windowBg: 'linear-gradient(170deg, #0b133b 0%, #162b78 55%, #070b24 100%)',
  },
  SEC: {
    tier: 'secret',
    mark: '✦✦✦',
    label: 'SEC',
    frameBg: 'linear-gradient(135deg, #242033 0%, #40325e 28%, #14121f 52%, #2d3c59 76%, #181526 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(24, 21, 36, 0.94), rgba(14, 12, 23, 0.97))',
    edgeColor: '#d4af5a',
    textColor: '#fff5d6',
    windowBg: 'linear-gradient(165deg, #0d0b18 0%, #22163d 52%, #090812 100%)',
  },
  SP: {
    tier: 'ultra',
    mark: '★★★★',
    label: 'SP',
    frameBg: 'linear-gradient(135deg, #fff0ba 0%, #d9a136 28%, #fff7d6 50%, #bd821c 74%, #f5d67f 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(255, 249, 232, 0.94), rgba(244, 228, 188, 0.97))',
    edgeColor: '#8c5e14',
    textColor: '#2e1c00',
    windowBg: 'linear-gradient(165deg, #6e2219 0%, #b8531e 48%, #36100d 100%)',
  },
  P: {
    tier: 'ultra',
    drawCode: 'SP',
    mark: '★P★',
    label: 'P',
    frameBg: 'linear-gradient(135deg, #fff7d6 0%, #ffb64d 22%, #fff0a8 48%, #ff6fb5 72%, #ffe7a0 100%)',
    plaqueBg: 'linear-gradient(180deg, rgba(255, 250, 232, 0.95), rgba(248, 224, 186, 0.97))',
    edgeColor: '#b46a16',
    textColor: '#3a1f05',
    windowBg: 'linear-gradient(165deg, #7a2b16 0%, #c35b2c 48%, #3a120e 100%)',
  },
};

// 统一卡池：5 个卡包共 567 张卡
export const CARD_POOL = ONEPIECE_CARDS.map((card) => {
  const rarityCode = card.rarityCode === 'SPカード' ? 'SP' : card.rarityCode;
  const style = RARITY_STYLE[rarityCode] || RARITY_STYLE.C;

  return {
    id: card.id,
    name: card.name,
    tag: card.cardType,
    trait: `${PACK_LABELS[card.packCode] || card.packCode} · ${card.cardType}`,
    serial: card.serial,
    rarity: style.tier,
    rarityCode,
    drawCode: style.drawCode || rarityCode,
    rarityMark: style.mark,
    rarityLabel: style.label,
    frameBg: style.frameBg,
    plaqueBg: style.plaqueBg,
    edgeColor: style.edgeColor,
    textColor: style.textColor,
    windowBg: style.windowBg,
    fullArtImage: card.image,
    character: {
      image: card.image,
      rigged: false,
    },
    packCode: card.packCode,
    cardType: card.cardType,
  };
});
