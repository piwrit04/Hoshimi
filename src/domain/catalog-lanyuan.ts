/**
 * 蓝色星原：旅谣 1.0 官方价目（星澪小铺，2026-11-28 海报）。
 * 价格以本文件为唯一数据源，不要在界面里另写一份。
 */

import type { CatalogCategory, CatalogKind, CatalogProduct, Game, ServerEntry } from '@/storage/types'

export type LanyuanCatalogSlice = {
  games: Game[]
  categories: CatalogCategory[]
  products: CatalogProduct[]
  servers: ServerEntry[]
}

export const LANYUAN_GAME_ID = 'game-lanyuan'
export const LANYUAN_GAME_NAME = '蓝色星原：旅谣'
export const LANYUAN_PREFIX = 'LXY'
export const LANYUAN_VERSION = '1.0'

type SeedProduct = { name: string; price: number | null; note?: string }
type SeedCategory = {
  code: string
  name: string
  kind: CatalogKind
  note?: string
  products: SeedProduct[]
}

const STORY_INCLUDES =
  '含：跑图必备奇波 / 阵容简单养成 / 当天体力清空 / 兑换码兑换 / 新芽山谷部分宝箱解密'
const EXPLORE_INCLUDES =
  '含：跑图必备奇波 / 阵容简单养成 / 当天体力清空 / 兑换码兑换 / 部分宝箱解密'

const LANYUAN_CATS: SeedCategory[] = [
  {
    code: '1',
    name: '日常托管',
    kind: 'custody',
    products: [
      {
        name: '普通托管',
        price: 65,
        note: '元/月；日常、体力、周常、周本、每日家园收菜、签到活动',
      },
      {
        name: '精养托管',
        price: 265,
        note: '元/月；普通托管全部＋版本大小活动，不含深渊',
      },
      { name: '更多需求可定制', price: null, note: '按需求报价' },
    ],
  },
  {
    code: '2',
    name: '版本活动',
    kind: 'normal',
    note: '部分活动需账号练度 / 指定日期开启',
    products: [
      { name: '花会缘结之约', price: 45 },
      { name: '缘是桃玉衔香来', price: 15 },
      { name: '刃鸣！狩猎盛典', price: 45 },
      { name: '祖灵战歌', price: 25 },
      { name: '栗栗花的大计划', price: 15 },
      { name: '五项打包', price: 146 },
    ],
  },
  {
    code: '3',
    name: '地图探索',
    kind: 'normal',
    products: [
      { name: '夏露露村', price: 5 },
      { name: '新芽山谷', price: 115 },
      { name: '弗利斯城邦', price: 135 },
      { name: '三图打包', price: 246 },
    ],
  },
  {
    code: '4',
    name: '奇波对决',
    kind: 'normal',
    products: [
      { name: '夏露露村', price: 5 },
      { name: '新芽山谷', price: 55 },
      { name: '弗利斯城邦', price: 55 },
      { name: '三图打包', price: 88 },
    ],
  },
  {
    code: '5a',
    name: '主线套餐',
    kind: 'normal',
    products: [
      { name: '套餐A · 序章～第一章第3幕', price: 26, note: '5项，推荐' },
      {
        name: '套餐B · 第一章第4幕～第8幕',
        price: 46,
        note: '8项；第4幕需15级，第6幕需20级',
      },
      { name: '套餐C · 第一章第9幕～第15幕', price: 38, note: '7项；第9幕需25级' },
      { name: '套餐D · 第二章第1幕～第4幕', price: 28, note: '4项' },
    ],
  },
  {
    code: '5b',
    name: '主线单买',
    kind: 'normal',
    products: [
      { name: '序章「星轨起始之途」', price: 5 },
      { name: '第一章第1幕「夏露露村见闻」', price: 5 },
      { name: '第一章第2幕「初见新芽山谷」', price: 6 },
      { name: '第一章间幕I「家园解锁」', price: 5 },
      { name: '第一章第3幕「狼的指引」', price: 5 },
      { name: '第一章第4幕「翅膀与尾巴」', price: 5, note: '需15级' },
      { name: '第一章第5幕「迫近的阴影」', price: 8 },
      { name: '第一章第6幕「美食更胜言语」', price: 6, note: '需20级' },
      { name: '第一章第7幕「稚嫩的羽翼I」', price: 6 },
      { name: '第一章间幕II「副本·旧城沉眠于晶骸之下」', price: 5 },
      { name: '第一章第7幕「稚嫩的羽翼II」', price: 5 },
      { name: '第一章间幕III「副本·龙殁逐日之塔」', price: 5 },
      { name: '第一章第8幕「森与雾之庭」', price: 5 },
      { name: '第一章第9幕「圆月破碎之时」', price: 7, note: '需25级' },
      { name: '第一章第10幕「曾忘却的真相」', price: 5 },
      { name: '第一章第11幕「歧路分途」', price: 5 },
      { name: '第一章第12幕「圣树的职责」', price: 7 },
      { name: '第一章第13幕「如雪花纷起」', price: 5 },
      { name: '第一章第14幕「约定的凤愿之星」', price: 6 },
      { name: '第一章第15幕「予你星光」', price: 5 },
      { name: '第二章第1幕「见习骑士的邂逅」', price: 5 },
      { name: '第二章第2幕「欢迎来到弗利斯」', price: 7 },
      { name: '第二章第3幕「鬼魂沉眠于此」', price: 10 },
      { name: '第二章第4幕「护宝少女与小毛贼」', price: 5 },
    ],
  },
  {
    code: '6',
    name: '剧情套餐',
    kind: 'normal',
    note: STORY_INCLUDES,
    products: [
      {
        name: 'A 启程剧情档',
        price: 48,
        note: '推荐；通关至第一章第4幕「翅膀与尾巴」；等级约15级（解锁抽卡与活动）',
      },
      {
        name: 'B 进阶剧情档',
        price: 86,
        note: '通关至第8幕「森与雾之庭」；等级约24级',
      },
      {
        name: 'C 第一章全通档',
        price: 126,
        note: '通关第一章全部（至第15幕「予你星光」）；随主线自然升级',
      },
      {
        name: 'D 全剧情通关档',
        price: 148,
        note: '全剧情通关（序章+第一章+第二章）；随主线自然升级',
      },
    ],
  },
  {
    code: '7',
    name: '探索套餐',
    kind: 'normal',
    note: EXPLORE_INCLUDES,
    products: [
      { name: 'A 初探', price: 88, note: '剧情至第一章第8幕；夏露露村 100%全收集' },
      {
        name: 'B 深耕',
        price: 236,
        note: '剧情至第15幕；夏露露村+新芽山谷 100%全收集',
      },
      { name: 'C 全景', price: 388, note: '全剧情通关；三图 100%全收集' },
    ],
  },
  {
    code: '8',
    name: '大毕业套餐',
    kind: 'normal',
    products: [
      {
        name: '大毕业套餐',
        price: 766,
        note: '1.0版本完全毕业，能拿的一个不落全打包，当自己号宠着养，老板只管抽卡，剩下的小铺全包。剧情：全主线+全支线；探索：三图100%收集；奇波：全奇波对决；活动：全版本活动；托管：42天精养托管。',
      },
    ],
  },
]

export function seedLanyuanCatalog(gameId = LANYUAN_GAME_ID): LanyuanCatalogSlice {
  const games: Game[] = [
    {
      id: gameId,
      name: LANYUAN_GAME_NAME,
      orderPrefix: LANYUAN_PREFIX,
      version: LANYUAN_VERSION,
      sort: 1,
    },
  ]
  const servers: ServerEntry[] = [
    { id: `${gameId}-official`, gameId, name: '官服', enabled: true },
  ]
  const categories: CatalogCategory[] = []
  const products: CatalogProduct[] = []
  LANYUAN_CATS.forEach((cat, i) => {
    const id = `${gameId}-cat-${cat.code}`
    categories.push({
      id,
      gameId,
      code: cat.code,
      name: cat.name,
      kind: cat.kind,
      note: cat.note,
      enabled: true,
      sort: i,
    })
    cat.products.forEach((item, j) => {
      products.push({
        id: `${id}-p-${j}`,
        categoryId: id,
        name: item.name,
        price: item.price,
        note: item.note,
        enabled: true,
        sort: j,
      })
    })
  })
  return { games, categories, products, servers }
}
