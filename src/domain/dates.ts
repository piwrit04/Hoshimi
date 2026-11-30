/** 本地日期工具（日历日，不掺时区偏移） */

const pad = (n: number) => String(n).padStart(2, '0')

export function todayISO(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function daysBetween(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00Z`)
  const b = Date.parse(`${toDay}T00:00:00Z`)
  return Math.round((b - a) / 86400000)
}

export function sameLocalDay(iso: string | null | undefined, day: string): boolean {
  if (!iso) return false
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return false
  return todayISO(d) === day
}

export function monthKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export type DayPeriod = 'night' | 'morning' | 'forenoon' | 'noon' | 'afternoon' | 'evening'

/** 问候与时钟副标题共用：上午到 12 点，中午 12-14 点。 */
export function dayPeriod(now = new Date()): DayPeriod {
  const h = now.getHours()
  if (h < 5 || h >= 22) return 'night'
  if (h < 9) return 'morning'
  if (h < 12) return 'forenoon'
  if (h < 14) return 'noon'
  if (h < 18) return 'afternoon'
  return 'evening'
}

export function greeting(now = new Date()): string {
  switch (dayPeriod(now)) {
    case 'night':
      return '夜深了'
    case 'morning':
      return '早上好'
    case 'forenoon':
      return '上午好'
    case 'noon':
      return '中午好'
    case 'afternoon':
      return '下午好'
    case 'evening':
      return '晚上好'
  }
}

export function dateLabel(now = new Date()): string {
  return now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })
}
