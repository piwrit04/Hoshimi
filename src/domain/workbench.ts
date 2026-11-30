/**
 * 待办 / 工作台 —— 未完成订单（不含已在到期列表中的托管）
 *            + 进行中托管即将到期 / 未设到期日
 * 示例单规则同概览（statOrders）
 * 隔夜未完成的普通单与当天新开单都列在未完成里，不再按催单分桶。
 * 待办「全部」与侧栏工作台角标用 todoCount（未完成 + 到期）。
 */

import { daysBetween, sameLocalDay, todayISO } from '@/domain/dates'
import { expiryThreshold } from '@/domain/ledger'
import { fromCents, toCents } from '@/domain/money'
import type { Order } from '@/domain/order'
import { statOrders } from '@/domain/dashboard'

export type WorkbenchSettings = { expiryOffsets: number[] }
export { expiryThreshold } from '@/domain/ledger'

function openStatus(o: Order) {
  return o.status === '待处理' || o.status === '进行中'
}

function matchQuery(o: Order, q: string) {
  if (!q) return true
  const hay = [o.orderNo, o.nickname, o.contact, o.note, o.custodyKind, o.server, ...o.items.map((i) => i.product)]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return hay.includes(q)
}

export function workbench(
  orders: Order[],
  settings: WorkbenchSettings,
  query = '',
  now = new Date(),
) {
  const today = todayISO(now)
  const threshold = expiryThreshold(settings.expiryOffsets)
  const scoped = statOrders(orders).orders
  const q = query.trim().toLowerCase()

  /** 仅「进行中」托管进到期；待处理未开工不进。未设结束日也进区，避免进行中托管「消失」 */
  const expiringAll = scoped
    .filter((o) => o.type === '托管' && o.status === '进行中')
    .filter((o) => !o.endDate || daysBetween(today, o.endDate) <= threshold)
    .sort((a, b) => {
      if (!a.endDate && !b.endDate) return b.createdAt.localeCompare(a.createdAt)
      if (!a.endDate) return 1
      if (!b.endDate) return -1
      return a.endDate.localeCompare(b.endDate)
    })

  const dueIds = new Set(expiringAll.map((o) => o.id))
  const openAll = scoped
    .filter((o) => openStatus(o) && !dueIds.has(o.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const open = openAll.filter((o) => matchQuery(o, q))
  const expiring = expiringAll.filter((o) => matchQuery(o, q))

  const doneToday = scoped.filter((o) => o.status === '已完成' && sameLocalDay(o.completedAt, today))
  const todayPayout = fromCents(doneToday.reduce((s, o) => s + toCents(o.payout), 0))

  return {
    today,
    open,
    expiring,
    doneTodayCount: doneToday.length,
    todayPayout,
    threshold,
    /** 未按搜索过滤（角标 / KPI / 分段数字） */
    openCount: openAll.length,
    dueCount: expiringAll.length,
    todoCount: openAll.length + expiringAll.length,
    matchCount: open.length + expiring.length,
  }
}

export function daysUntilLabel(today: string, endDate: string | null | undefined): string {
  if (!endDate) return '未设到期日'
  const days = daysBetween(today, endDate)
  if (days < 0) return `已过期 ${-days} 天`
  if (days === 0) return '今天到期'
  return `还有 ${days} 天`
}
