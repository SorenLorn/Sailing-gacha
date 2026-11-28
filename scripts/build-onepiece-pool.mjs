#!/usr/bin/env node
/**
 * 统一生成 One Piece 卡池、卡包配置与包装资源。
 *
 * 数据源：
 *   1) G:/deepseek-harness/one pice/ONEPIECECARD           （EB-05 / EB-04 / EB-02）
 *   2) G:/deepseek-harness/one pice/ONEPIECECARD3          （PRB-01 / PRB-02）
 *
 * 可用环境变量覆盖：
 *   ONEPIECE_SOURCE=...        覆盖第一个清单目录
 *   ONEPIECE_PREMIUM_SOURCE=... 覆盖第二个清单目录
 *
 * 输出：
 *   src/onepiece-cards.js   567 张卡的统一卡池
 *   src/onepiece-packs.js   5 个真实卡包的分类、品阶与关联统计
 *   assets/onepiece/        全部卡图
 *   assets/packaging/       全部卡包包装图
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = [
  { key: 'EB', root: process.env.ONEPIECE_SOURCE || 'G:/deepseek-harness/one pice/ONEPIECECARD' },
  { key: 'PRB', root: process.env.ONEPIECE_PREMIUM_SOURCE || 'G:/deepseek-harness/one pice/ONEPIECECARD3' },
];

const OUTPUT_CARDS = path.join(ROOT, 'src', 'onepiece-cards.js');
const OUTPUT_PACKS = path.join(ROOT, 'src', 'onepiece-packs.js');
const OUTPUT_ASSETS = path.join(ROOT, 'assets', 'onepiece');
const OUTPUT_PACKAGING = path.join(ROOT, 'assets', 'packaging');

const PACK_ORDER = ['EB-05', 'EB-04', 'EB-02', 'PRB-01', 'PRB-02'];

function assertInside(root, target, label) {
  const rel = path.relative(path.resolve(root), path.resolve(target));
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`${label} 越界: ${target}`);
  }
}

function validateRelativeAssetPath(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_\-/]+\.png$/i.test(value) || value.includes('..') || value.startsWith('/')) {
    throw new Error(`非法卡图相对路径: ${value}`);
  }
}

function validateTextField(value, label) {
  if (typeof value !== 'string') throw new Error(`${label} 不是字符串: ${value}`);
  if (/[<>]/ .test(value)) throw new Error(`${label} 含非法字符: ${value}`);
  return value;
}

const RARITY_FOLDER = {
  'SPカード': 'SP',
};

const PACK_LABELS = {
  'EB-05': '补充包 海贼王 女角色合集第 2 弹【EB-05】',
  'EB-04': '补充包 蛋头岛危机【EB-04】',
  'EB-02': '补充包 动画 25 周年合集【EB-02】',
  'PRB-01': '豪华补充包 历代典藏合集【PRB-01】',
  'PRB-02': '豪华补充包 历代典藏合集 Vol.2【PRB-02】',
};

const PACK_VISUALS = {
  'EB-05': { name: 'HEROINES', color: '#c42b74', highlight: '#ff91c7', shadow: '#3d0823' },
  'EB-04': { name: 'EGGHEAD', color: '#1e38dc', highlight: '#7ba2ff', shadow: '#081042' },
  'EB-02': { name: '25TH', color: '#5928db', highlight: '#b594ff', shadow: '#180742' },
  'PRB-01': { name: 'THE BEST', color: '#b82a2e', highlight: '#ffd88a', shadow: '#3a0b0d' },
  'PRB-02': { name: 'THE BEST VOL.2', color: '#2b5fa8', highlight: '#9ed4ff', shadow: '#0b2040' },
};

const PACKAGING_SOURCES = {
  'EB-05': 'G:/workbuddy-Demo/ONECARDGAME/PACKAGING_HD/补充包 海贼王女角色合集第2弹【EB-05】.png',
  'EB-04': 'G:/workbuddy-Demo/ONECARDGAME/PACKAGING_HD/补充包 蛋头岛危机【EB-04】.png',
  'EB-02': 'G:/workbuddy-Demo/ONECARDGAME/PACKAGING_HD/补充包 动画25周年合集【EB-02】.png',
  'PRB-01': 'G:/deepseek-harness/one pice/ONEPIECECARD3/包装袋/プレミアムブースター ONE PIECE CARD THE BEST【PRB-01】.png',
  'PRB-02': 'G:/deepseek-harness/one pice/ONEPIECECARD3/包装袋/プレミアムブースター ONE PIECE CARD THE BEST vol.2【PRB-02】.png',
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((value) => value !== '')) rows.push(row);
  }

  return rows;
}

function packCodeFromName(packName) {
  const eb = packName.match(/【(EB-\d+)】/);
  if (eb) return eb[1];
  const prb = packName.match(/【PRBC?-(\d+)】/);
  if (prb) return `PRB-${prb[1]}`;
  throw new Error(`无法从卡包名解析编号: ${packName}`);
}

function variantFromFilename(filename, cardNo) {
  const base = filename.replace(/\.png$/i, '');
  if (!base.startsWith(cardNo)) return '';
  const rest = base.slice(cardNo.length);
  const match = rest.match(/^(_p\d+)/i);
  return match ? match[1].toLowerCase() : '';
}

function readManifest(sourceRoot) {
  const manifestPath = path.join(sourceRoot, 'manifest.csv');
  const rawText = fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, '');
  const rows = parseCsv(rawText);
  const header = rows.shift();
  if (!header) throw new Error(`manifest.csv 为空: ${manifestPath}`);

  return rows.map((cells) => {
    const row = {};
    header.forEach((key, index) => {
      row[key] = cells[index] ?? '';
    });
    return row;
  });
}

function createPackMeta(packCode, packName) {
  const visual = PACK_VISUALS[packCode] || {};
  return {
    code: packCode,
    packCode,
    name: visual.name || packCode,
    label: PACK_LABELS[packCode] || packName,
    packaging: `assets/packaging/${packCode}.png`,
    color: visual.color || '#5c6470',
    highlight: visual.highlight || '#c7d0dc',
    shadow: visual.shadow || '#1b1f26',
    sourceNames: [],
    rarityCounts: {},
    typeCounts: {},
    cardCount: 0,
  };
}

function copyPackaging() {
  fs.mkdirSync(OUTPUT_PACKAGING, { recursive: true });

  for (const [packCode, source] of Object.entries(PACKAGING_SOURCES)) {
    if (!fs.existsSync(source)) {
      throw new Error(`缺少包装图文件: ${source}`);
    }
    fs.copyFileSync(source, path.join(OUTPUT_PACKAGING, `${packCode}.png`));
  }
}

function main() {
  const cards = [];
  const packs = new Map();
  const usedIds = new Set();
  const usedAssetPaths = new Set();

  for (const source of SOURCES) {
    const records = readManifest(source.root);

    for (const row of records) {
      const packName = row['卡包组'];
      const packCode = packCodeFromName(packName);
      const rarityCode = row['稀有度'];
      const cardNo = row['卡片编号'];
      const filename = row['文件名'];
      const variant = variantFromFilename(filename, cardNo);
      const rarityFolder = RARITY_FOLDER[rarityCode] || rarityCode;

      let id = `${packCode}-${cardNo}${variant}`;
      let idSuffix = 2;
      while (usedIds.has(id)) id = `${packCode}-${cardNo}${variant}-${idSuffix++}`;
      usedIds.add(id);

      let assetBase = `${cardNo}${variant}`;
      let assetSuffix = 2;
      while (usedAssetPaths.has(`${packCode}/${rarityFolder}/${assetBase}`)) {
        assetBase = `${cardNo}${variant}-${assetSuffix++}`;
      }
      usedAssetPaths.add(`${packCode}/${rarityFolder}/${assetBase}`);

      validateRelativeAssetPath(row['相对路径']);
      const sourceFile = path.resolve(source.root, ...row['相对路径'].split('/'));
      assertInside(source.root, sourceFile, '源卡图路径');
      const destinationDir = path.join(OUTPUT_ASSETS, packCode, rarityFolder);
      const destinationFile = path.join(destinationDir, `${assetBase}.png`);
      assertInside(OUTPUT_ASSETS, destinationFile, '目标卡图路径');

      if (!fs.existsSync(sourceFile)) {
        throw new Error(`缺少卡图文件: ${sourceFile}`);
      }

      fs.mkdirSync(destinationDir, { recursive: true });
      fs.copyFileSync(sourceFile, destinationFile);

      cards.push({
        id,
        name: validateTextField(row['卡片名称'], '卡片名称'),
        serial: `${cardNo}${variant ? ` ${variant.slice(1).toUpperCase()}` : ''}`,
        rarityCode,
        cardType: validateTextField(row['卡片类型'], '卡片类型'),
        packCode,
        image: `assets/onepiece/${packCode}/${rarityFolder}/${assetBase}.png`,
      });

      if (!packs.has(packCode)) packs.set(packCode, createPackMeta(packCode, packName));
      const pack = packs.get(packCode);
      const normalizedRarity = RARITY_FOLDER[rarityCode] || rarityCode;
      pack.cardCount += 1;
      pack.rarityCounts[normalizedRarity] = (pack.rarityCounts[normalizedRarity] || 0) + 1;
      pack.typeCounts[row['卡片类型']] = (pack.typeCounts[row['卡片类型']] || 0) + 1;
      if (!pack.sourceNames.includes(packName)) pack.sourceNames.push(packName);
    }
  }

  const orderedPacks = PACK_ORDER
    .filter((code) => packs.has(code))
    .map((code) => packs.get(code))
    .concat([...packs.values()].filter((pack) => !PACK_ORDER.includes(pack.code)));

  copyPackaging();

  const cardsOutput = [
    '// 此文件由 scripts/build-onepiece-pool.mjs 自动生成，请勿手工编辑。',
    `// 数据源: ${SOURCES.map((source) => source.root).join(' | ')}`,
    `export const ONEPIECE_CARDS = ${JSON.stringify(cards, null, 2)};`,
    '',
  ].join('\n');

  const packsOutput = [
    '// 此文件由 scripts/build-onepiece-pool.mjs 自动生成，请勿手工编辑。',
    `export const ONEPIECE_PACKS = ${JSON.stringify(orderedPacks, null, 2)};`,
    '',
  ].join('\n');

  fs.mkdirSync(path.dirname(OUTPUT_CARDS), { recursive: true });
  fs.writeFileSync(OUTPUT_CARDS, cardsOutput, 'utf8');
  fs.writeFileSync(OUTPUT_PACKS, packsOutput, 'utf8');

  console.log(`已生成 ${cards.length} 张卡: ${OUTPUT_CARDS}`);
  console.log(`已生成 ${orderedPacks.length} 个卡包: ${OUTPUT_PACKS}`);
  console.log(`已复制 ${cards.length} 张卡图到: ${OUTPUT_ASSETS}`);
  console.log(`已复制 ${Object.keys(PACKAGING_SOURCES).length} 张包装图到: ${OUTPUT_PACKAGING}`);

  for (const pack of orderedPacks) {
    console.log(`${pack.code}: ${pack.cardCount} 张 · ${JSON.stringify(pack.rarityCounts)}`);
  }
}

main();
