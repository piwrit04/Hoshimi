/**
 * 项目目录：种子 + 增删改查纯函数。
 * 录单只存项目名文本，改目录不影响旧单。
 */

import type {
  CatalogCategory,
  CatalogKind,
  CatalogProduct,
  Game,
  ServerEntry,
} from '@/storage/types'
import { seedLanyuanCatalog } from '@/domain/catalog-lanyuan'

export {
  LANYUAN_GAME_ID,
  LANYUAN_GAME_NAME,
  LANYUAN_PREFIX,
  LANYUAN_VERSION,
  seedLanyuanCatalog,
} from '@/domain/catalog-lanyuan'

export const DEFAULT_GAME_ID = 'game-nte'
export const DEFAULT_GAME_NAME = '异环'
export const DEFAULT_PREFIX = 'NTE'

/** 给用户看的游戏名：只用 name，不拼接 version（如 1.0）。匹配仍用 id。 */
export function displayGameName(game: { name: string }): string {
  return game.name
}

/** 明细行可展示的目录说明：去掉「含：…」包套列表，避免挤占编辑位。目录数据本身保留。 */
export function visibleCatalogLineNote(note: string): string {
  return note
    .split(' · ')
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith('含：') && !part.startsWith('含:'))
    .join(' · ')
}

/** 种子用的分类名 → 项目名（与旧静态 CATALOG 一致） */
const SEED_CATS: { code: string; name: string; kind: CatalogKind; products: string[] }[] = [
  { code: 'A', name: '全收集', kind: 'normal', products: ['1.0版本全收集', '1.1版本全收集', '1.3版本全收集', '谕石全收集', '赠礼全收集', '异闻录全收集'] },
  { code: 'B', name: '异象委托', kind: 'normal', products: ['全异象委托', '异象委托（单个）', '无名医院（全结局）', '无名医院（结局一）'] },
  { code: 'C', name: '主线任务', kind: 'normal', products: ['序章', '第一章：生意经与招财宝', '第二章：从捏造开始的恋爱大作战', '第三章：成交？成交！', '第四章：红字的研究', '第五章：游梦洄廊', '第六章：雾巢游戏', '第七章：勇者斗恶龙'] },
  { code: 'D', name: '支线与番外', kind: 'normal', products: ['全支线任务', '月光当铺', '「白藏」不言不知秋', '「哈尼娅」某传奇乐队', '「安魂曲」番茄酱暴走实录'] },
  { code: 'E', name: '都市玩法', kind: 'normal', products: ['都市活力', '轨外之境', '粉爪大劫案', '粉爪大劫案（粉爪币）', '排球之星', '排球之星（周常联赛）', '即刻落槌', '车队比赛', '格斗俱乐部', '徊影憧憧'] },
  { code: 'F', name: '九百九十九夜', kind: 'normal', products: ['套餐1', '套餐2', '套餐3', '升级', '清空商店'] },
  { code: 'G', name: '版本活动', kind: 'normal', products: ['黑暗赛车界（1.1）', '十三日梦醒（1.1）', '争锋赏宴（1.1）', '争锋赏宴（1.3）', '轨外回响（1.3）'] },
  { code: 'H', name: '其它', kind: 'normal', products: ['账号升级', '账号开荒', '锄大地'] },
  { code: '托', name: '托管', kind: 'custody', products: ['普托', '全托'] },
]

export type CatalogSlice = {
  games: Game[]
  categories: CatalogCategory[]
  products: CatalogProduct[]
  servers: ServerEntry[]
}

export function seedNteCatalog(gameId = DEFAULT_GAME_ID): CatalogSlice {
  const games: Game[] = [
    { id: gameId, name: DEFAULT_GAME_NAME, orderPrefix: DEFAULT_PREFIX, sort: 0 },
  ]
  const servers: ServerEntry[] = [
    { id: `${gameId}-official`, gameId, name: '官服', enabled: true },
    { id: `${gameId}-global`, gameId, name: '国际服', enabled: true },
    { id: `${gameId}-b`, gameId, name: 'B服', enabled: true },
  ]
  const categories: CatalogCategory[] = []
  const products: CatalogProduct[] = []
  SEED_CATS.forEach((cat, i) => {
    const id = `${gameId}-cat-${cat.code}`
    categories.push({
      id,
      gameId,
      code: cat.code,
      name: cat.name,
      kind: cat.kind,
      enabled: true,
      sort: i,
    })
    cat.products.forEach((name, j) => {
      products.push({
        id: `${id}-p-${j}`,
        categoryId: id,
        name,
        price: null,
        enabled: true,
        sort: j,
      })
    })
  })
  return { games, categories, products, servers }
}

export function concatCatalog(...slices: CatalogSlice[]): CatalogSlice {
  return {
    games: slices.flatMap((s) => s.games),
    categories: slices.flatMap((s) => s.categories),
    products: slices.flatMap((s) => s.products),
    servers: slices.flatMap((s) => s.servers),
  }
}

/** 只追加账本里还没有的游戏（按 id 或同名），不改已有目录和订单。 */
export function mergeMissingCatalogs(slice: CatalogSlice, incoming: CatalogSlice): CatalogSlice {
  let { games, categories, products, servers } = slice
  for (const game of incoming.games) {
    if (games.some((g) => g.id === game.id || g.name === game.name)) continue
    games = [...games, game]
    const cats = incoming.categories.filter((c) => c.gameId === game.id)
    const catIds = new Set(cats.map((c) => c.id))
    categories = [...categories, ...cats]
    products = [...products, ...incoming.products.filter((p) => catIds.has(p.categoryId))]
    servers = [...servers, ...incoming.servers.filter((s) => s.gameId === game.id)]
  }
  return { games, categories, products, servers }
}

export function seedCatalog(gameId = DEFAULT_GAME_ID): CatalogSlice {
  return concatCatalog(seedNteCatalog(gameId), seedLanyuanCatalog())
}

export function sortedGames(games: Game[]): Game[] {
  return games.slice().sort((a, b) => a.sort - b.sort)
}

export function primaryGameId(games: Game[]): string {
  if (games.some((g) => g.id === DEFAULT_GAME_ID)) return DEFAULT_GAME_ID
  return sortedGames(games)[0]?.id ?? DEFAULT_GAME_ID
}

export function categoriesOf(
  categories: CatalogCategory[],
  gameId: string,
  includeDisabled = false,
): CatalogCategory[] {
  return categories
    .filter((c) => c.gameId === gameId && (includeDisabled || c.enabled))
    .sort((a, b) => a.sort - b.sort)
}

export function productsOfCategory(
  products: CatalogProduct[],
  categoryId: string,
  includeDisabled = false,
): CatalogProduct[] {
  return products
    .filter((p) => p.categoryId === categoryId && (includeDisabled || p.enabled))
    .sort((a, b) => a.sort - b.sort)
}

export function serversOf(
  servers: ServerEntry[],
  gameId: string,
  includeDisabled = false,
): ServerEntry[] {
  return servers.filter((s) => s.gameId === gameId && (includeDisabled || s.enabled))
}

/** 按订单类型筛分类（普通 / 托管） */
export function categoriesForOrderType(
  categories: CatalogCategory[],
  gameId: string,
  type: '普通' | '托管',
): CatalogCategory[] {
  return categoriesOf(categories, gameId).filter((c) =>
    type === '托管' ? c.kind === 'custody' : c.kind === 'normal',
  )
}

/** 某游戏某订单类型下所有分类的启用项目（跨分类聚合，同名去重保序） */
export function productsForOrderType(
  categories: CatalogCategory[],
  products: CatalogProduct[],
  gameId: string,
  type: '普通' | '托管',
): CatalogProduct[] {
  const seen = new Set<string>()
  const out: CatalogProduct[] = []
  for (const cat of categoriesForOrderType(categories, gameId, type)) {
    for (const p of productsOfCategory(products, cat.id)) {
      if (seen.has(p.name)) continue
      seen.add(p.name)
      out.push(p)
    }
  }
  return out
}

export function cleanPrefix(raw: string | null | undefined, fallback = DEFAULT_PREFIX): string {
  const text = String(raw ?? '')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 8)
  return text || fallback
}

/** 订单号：#{prefix}YYMMDDNN，prefix 来自游戏的 orderPrefix */
export function formatOrderNo(seq: number, prefix: string, when: Date = new Date()): string {
  const p = cleanPrefix(prefix)
  const y = String(when.getFullYear()).slice(-2)
  const m = String(when.getMonth() + 1).padStart(2, '0')
  const day = String(when.getDate()).padStart(2, '0')
  const n = String(seq).padStart(2, '0')
  return `#${p}${y}${m}${day}${n}`
}

/** 取主游戏（或第一款）的订单号前缀 */
export function resolveOrderPrefix(games: Game[]): string {
  if (!games.length) return DEFAULT_PREFIX
  const id = primaryGameId(games)
  return games.find((g) => g.id === id)?.orderPrefix ?? games[0]?.orderPrefix ?? DEFAULT_PREFIX
}

function cleanPrice(price: number | null | undefined): number | null {
  if (price == null || !Number.isFinite(price)) return null
  if (price < 0) throw new Error('价格不能为负数')
  return Math.round(price * 100) / 100
}

export function addGame(
  slice: CatalogSlice,
  name: string,
  prefix: string,
): { slice: CatalogSlice; gameId: string } {
  const label = name.trim()
  if (!label) throw new Error('请填写游戏名称')
  if (slice.games.some((g) => g.name === label)) throw new Error(`已有游戏「${label}」`)
  const gameId = crypto.randomUUID()
  const sort = slice.games.reduce((m, g) => Math.max(m, g.sort), -1) + 1
  return {
    gameId,
    slice: {
      ...slice,
      games: [...slice.games, { id: gameId, name: label, orderPrefix: cleanPrefix(prefix), sort }],
      servers: [
        ...slice.servers,
        { id: crypto.randomUUID(), gameId, name: '官服', enabled: true },
      ],
    },
  }
}

export function updateGame(
  slice: CatalogSlice,
  gameId: string,
  patch: { name?: string; orderPrefix?: string },
): CatalogSlice {
  const game = slice.games.find((g) => g.id === gameId)
  if (!game) return slice
  const name = patch.name === undefined ? game.name : patch.name.trim() || game.name
  if (name !== game.name && slice.games.some((g) => g.id !== gameId && g.name === name)) {
    throw new Error(`已有游戏「${name}」`)
  }
  const orderPrefix =
    patch.orderPrefix === undefined ? game.orderPrefix : cleanPrefix(patch.orderPrefix)
  return {
    ...slice,
    games: slice.games.map((g) => (g.id === gameId ? { ...g, name, orderPrefix } : g)),
  }
}

export function removeGame(slice: CatalogSlice, gameId: string): CatalogSlice {
  if (slice.games.length <= 1) throw new Error('至少保留一个游戏')
  const catIds = new Set(slice.categories.filter((c) => c.gameId === gameId).map((c) => c.id))
  return {
    games: slice.games.filter((g) => g.id !== gameId),
    categories: slice.categories.filter((c) => c.gameId !== gameId),
    products: slice.products.filter((p) => !catIds.has(p.categoryId)),
    servers: slice.servers.filter((s) => s.gameId !== gameId),
  }
}

export function addCategory(
  slice: CatalogSlice,
  gameId: string,
  name: string,
  kind: CatalogKind,
  note?: string,
): { slice: CatalogSlice; categoryId: string } {
  const label = name.trim()
  if (!label) throw new Error('请填写分类名称')
  const siblings = slice.categories.filter((c) => c.gameId === gameId)
  if (siblings.some((c) => c.name === label)) throw new Error(`已有分类「${label}」`)
  const categoryId = crypto.randomUUID()
  return {
    categoryId,
    slice: {
      ...slice,
      categories: [
        ...slice.categories,
        {
          id: categoryId,
          gameId,
          code: kind === 'custody' ? '托' : '新',
          name: label,
          kind,
          note: note?.trim() || undefined,
          enabled: true,
          sort: siblings.reduce((m, c) => Math.max(m, c.sort), -1) + 1,
        },
      ],
    },
  }
}

export function updateCategory(
  slice: CatalogSlice,
  categoryId: string,
  patch: { name?: string; enabled?: boolean; kind?: CatalogKind; note?: string },
): CatalogSlice {
  const current = slice.categories.find((c) => c.id === categoryId)
  if (!current) return slice
  const name = patch.name === undefined ? current.name : patch.name.trim() || current.name
  if (
    name !== current.name &&
    slice.categories.some(
      (c) => c.gameId === current.gameId && c.id !== categoryId && c.name === name,
    )
  ) {
    throw new Error(`已有分类「${name}」`)
  }
  const enabled = patch.enabled ?? current.enabled
  const kind = patch.kind ?? current.kind
  const note = patch.note === undefined ? current.note : patch.note.trim() || undefined
  const code =
    patch.kind && patch.kind !== current.kind
      ? patch.kind === 'custody'
        ? '托'
        : current.code === '托'
          ? '新'
          : current.code
      : current.code
  return {
    ...slice,
    categories: slice.categories.map((c) =>
      c.id === categoryId ? { ...c, name, enabled, kind, code, note } : c,
    ),
  }
}

export function removeCategory(slice: CatalogSlice, categoryId: string): CatalogSlice {
  return {
    ...slice,
    categories: slice.categories.filter((c) => c.id !== categoryId),
    products: slice.products.filter((p) => p.categoryId !== categoryId),
  }
}

export function addProduct(
  slice: CatalogSlice,
  categoryId: string,
  name: string,
  price: number | null = null,
  note?: string,
): { slice: CatalogSlice; productId: string } {
  const label = name.trim()
  if (!label) throw new Error('请填写项目名称')
  if (!slice.categories.some((c) => c.id === categoryId)) throw new Error('分类不存在')
  const siblings = slice.products.filter((p) => p.categoryId === categoryId)
  if (siblings.some((p) => p.name === label)) throw new Error(`该分类已有「${label}」`)
  const productId = crypto.randomUUID()
  return {
    productId,
    slice: {
      ...slice,
      products: [
        ...slice.products,
        {
          id: productId,
          categoryId,
          name: label,
          price: cleanPrice(price),
          note: note?.trim() || undefined,
          enabled: true,
          sort: siblings.reduce((m, p) => Math.max(m, p.sort), -1) + 1,
        },
      ],
    },
  }
}

export function updateProduct(
  slice: CatalogSlice,
  productId: string,
  patch: { name?: string; price?: number | null; enabled?: boolean; note?: string },
): CatalogSlice {
  const current = slice.products.find((p) => p.id === productId)
  if (!current) return slice
  const name = patch.name === undefined ? current.name : patch.name.trim() || current.name
  if (
    name !== current.name &&
    slice.products.some(
      (p) => p.categoryId === current.categoryId && p.id !== productId && p.name === name,
    )
  ) {
    throw new Error(`该分类已有「${name}」`)
  }
  const price = patch.price === undefined ? current.price ?? null : cleanPrice(patch.price)
  const enabled = patch.enabled ?? current.enabled
  const note = patch.note === undefined ? current.note : patch.note.trim() || undefined
  return {
    ...slice,
    products: slice.products.map((p) =>
      p.id === productId ? { ...p, name, price, enabled, note } : p,
    ),
  }
}

export function removeProduct(slice: CatalogSlice, productId: string): CatalogSlice {
  return {
    ...slice,
    products: slice.products.filter((p) => p.id !== productId),
  }
}

export function reorderCategory(
  slice: CatalogSlice,
  categoryId: string,
  direction: -1 | 1,
): CatalogSlice {
  const current = slice.categories.find((c) => c.id === categoryId)
  if (!current) return slice
  const siblings = slice.categories
    .filter((c) => c.gameId === current.gameId)
    .sort((a, b) => a.sort - b.sort)
  const idx = siblings.findIndex((c) => c.id === categoryId)
  const other = siblings[idx + direction]
  if (!other) return slice
  return {
    ...slice,
    categories: slice.categories.map((c) => {
      if (c.id === current.id) return { ...c, sort: other.sort }
      if (c.id === other.id) return { ...c, sort: current.sort }
      return c
    }),
  }
}

export function reorderProduct(
  slice: CatalogSlice,
  productId: string,
  direction: -1 | 1,
): CatalogSlice {
  const current = slice.products.find((p) => p.id === productId)
  if (!current) return slice
  const siblings = slice.products
    .filter((p) => p.categoryId === current.categoryId)
    .sort((a, b) => a.sort - b.sort)
  const idx = siblings.findIndex((p) => p.id === productId)
  const other = siblings[idx + direction]
  if (!other) return slice
  return {
    ...slice,
    products: slice.products.map((p) => {
      if (p.id === current.id) return { ...p, sort: other.sort }
      if (p.id === other.id) return { ...p, sort: current.sort }
      return p
    }),
  }
}


/** @deprecated 兼容旧 import；请用 seed / store */
export const SERVERS = ['官服', '国际服', 'B服']

/* ---- 服务器增删改 ---- */

export function addServer(slice: CatalogSlice, gameId: string, name: string): CatalogSlice {
  const label = name.trim()
  if (!label) throw new Error('请填写服务器名称')
  if (!slice.games.some((g) => g.id === gameId)) throw new Error('游戏不存在')
  if (slice.servers.some((s) => s.gameId === gameId && s.name === label)) {
    throw new Error(`已有服务器「${label}」`)
  }
  return {
    ...slice,
    servers: [
      ...slice.servers,
      { id: crypto.randomUUID(), gameId, name: label, enabled: true },
    ],
  }
}

export function updateServer(
  slice: CatalogSlice,
  serverId: string,
  patch: { name?: string; enabled?: boolean },
): CatalogSlice {
  const current = slice.servers.find((s) => s.id === serverId)
  if (!current) return slice
  const name = patch.name === undefined ? current.name : patch.name.trim() || current.name
  if (
    name !== current.name &&
    slice.servers.some(
      (s) => s.gameId === current.gameId && s.id !== serverId && s.name === name,
    )
  ) {
    throw new Error(`已有服务器「${name}」`)
  }
  const enabled = patch.enabled ?? current.enabled
  return {
    ...slice,
    servers: slice.servers.map((s) =>
      s.id === serverId ? { ...s, name, enabled } : s,
    ),
  }
}

export function removeServer(slice: CatalogSlice, serverId: string): CatalogSlice {
  return {
    ...slice,
    servers: slice.servers.filter((s) => s.id !== serverId),
  }
}
