/**
 * 待办 / 工作台 —— 普通未完成且创建日早于今天（催单）
 *            + 进行中托管即将到期 / 未设到期日
 * 示例单规则同概览（statOrders）
 * 当天新记下的普通单（待处理 / 进行中）不当催，从下一个本地自然日起进入待催。
 * 这些单进入 openToday，供工作台 / 待办单独列出，不计入催单（followCount）。
 * 待办「全部」与侧栏工作台角标用 todoCount（催单 + 到期 + 今日未完成）。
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

/** 催单：普通 + 未完成 + 不是今天创建的。刚记下的单不当天催。 */
function isChaseNormal(o: Order, today: string) {
  return o.type === '普通' && openStatus(o) && !sameLocalDay(o.createdAt, today)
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

  const openNormalAll = scoped
    .filter((o) => isChaseNormal(o, today))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  /** 仅「进行中」托管进到期；待处理未开工不催。未设结束日也进区，避免进行中托管「消失」 */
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
  const openTodayAll = scoped
    .filter((o) => openStatus(o) && sameLocalDay(o.createdAt, today) && !dueIds.has(o.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const openNormal = openNormalAll.filter((o) => matchQuery(o, q))
  const expiring = expiringAll.filter((o) => matchQuery(o, q))
  const openToday = openTodayAll.filter((o) => matchQuery(o, q))

  const doneToday = scoped.filter((o) => o.status === '已完成' && sameLocalDay(o.completedAt, today))
  const todayPayout = fromCents(doneToday.reduce((s, o) => s + toCents(o.payout), 0))

  return {
    today,
    openNormal,
    expiring,
    openToday,
    doneTodayCount: doneToday.length,
    todayPayout,
    threshold,
    /** 未按搜索过滤（角标 / KPI / 分段数字） */
    chaseCount: openNormalAll.length,
    dueCount: expiringAll.length,
    followCount: openNormalAll.length + expiringAll.length,
    openTodayCount: openTodayAll.length,
    todoCount: openNormalAll.length + expiringAll.length + openTodayAll.length,
    matchCount: openNormal.length + expiring.length + openToday.length,
  }
}

export function daysUntilLabel(today: string, endDate: string | null | undefined): string {
  if (!endDate) return '未设到期日'
  const days = daysBetween(today, endDate)
  if (days < 0) return `已过期 ${-days} 天`
  if (days === 0) return '今天到期'
  return `还有 ${days} 天`
}
