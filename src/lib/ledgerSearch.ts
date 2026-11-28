import { pinyin } from 'pinyin-pro'
import type { Order } from '@/domain/order'
import type { Customer } from '@/storage/types'

export type LedgerSearchKind = 'order' | 'customer'

export type LedgerSearchHit = {
  kind: LedgerSearchKind
  id: string
  title: string
  sub: string
}

type Indexed = LedgerSearchHit & { hay: string }

function keysOf(text: string): { full: string; initials: string } {
  const full = pinyin(text, { toneType: 'none', type: 'array' }).join('').toLowerCase()
  const initials = pinyin(text, { pattern: 'first', toneType: 'none', type: 'array' })
    .join('')
    .toLowerCase()
  return { full, initials }
}

function hayOf(parts: string[]): string {
  const keys = parts.flatMap((p) => {
    if (!p) return []
    const k = keysOf(p)
    return [p, k.full, k.initials]
  })
  return keys.join(' ').toLowerCase()
}

/** 把订单和客户编成可拼音检索的索引。已合并客户不出现。 */
export function buildLedgerIndex(orders: Order[], customers: Customer[]): Indexed[] {
  const orderHits: Indexed[] = orders.map((o) => {
    const orderNo = String(o.orderNo || '').replace(/^#/, '')
    const itemText = o.items.map((it) => `${it.category} ${it.product}`).join(' ')
    const products = o.items.map((it) => it.product).join('、')
    const custody = [o.custodyKind, o.settleKind].filter(Boolean).join(' · ')
    const content = products || custody || o.type
    return {
      kind: 'order',
      id: o.id,
      title: `${o.nickname}  #${orderNo}`,
      sub: [content, o.status, o.platform].filter(Boolean).join(' · '),
      hay: hayOf([
        orderNo,
        `#${orderNo}`,
        o.nickname,
        o.contact,
        o.platform,
        o.server,
        o.status,
        o.type,
        o.note,
        itemText,
        products,
        custody,
        o.custodyKind ?? '',
        o.settleKind ?? '',
        ...o.items.map((it) => it.product),
        ...o.items.map((it) => it.category),
      ]),
    }
  })

  const customerHits: Indexed[] = customers
    .filter((c) => !c.mergedIntoId)
    .map((c) => ({
      kind: 'customer',
      id: c.id,
      title: c.nickname,
      sub: c.contact || '无联系方式',
      hay: hayOf([c.nickname, c.contact, c.note]),
    }))

  return [...orderHits, ...customerHits]
}

export function searchLedger(index: Indexed[], query: string, limit = 12): LedgerSearchHit[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const starts: Indexed[] = []
  const contains: Indexed[] = []
  for (const it of index) {
    const title = it.title.toLowerCase()
    const sub = it.sub.toLowerCase()
    if (title.startsWith(q) || it.hay.includes(` ${q}`) || title.includes(q) && it.hay.startsWith(q)) {
      starts.push(it)
    } else if (it.hay.includes(q) || title.includes(q) || sub.includes(q)) {
      contains.push(it)
    }
  }
  return [...starts, ...contains].slice(0, limit).map(({ hay: _hay, ...rest }) => rest)
}

export type { Indexed }
