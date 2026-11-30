import { useMemo, useState, useEffect, memo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Check,
  ListTodo,
  MoreHorizontal,
  Play,
  PlusCircle,
  Search,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DataTable, Tag, type DataTableColumn } from '@/components/ui/data'
import { modalConfirm } from '@/components/ui/ModalConfirm'
import { Dropdown } from '@/components/ui/overlay'
import {
  captureOrderSlice,
  useOrdersStore,
  type Order,
  type OrderStatus,
} from '@/store/useOrdersStore'
import { useNewOrderStore } from '@/store/useNewOrderStore'
import { toastUndo, useToastStore } from '@/store/useToastStore'
import { daysUntilLabel, workbench } from '@/domain/workbench'
import { actionLabel, nextStatuses, payoutVoid, NO_PAYOUT } from '@/domain/status'
import { cn } from '@/lib/utils'
import { yuan, yuan2 } from '@/lib/format'

const PAGE = 24

type Tab = 'all' | 'open' | 'due'

const statusTone: Record<OrderStatus, 'brand' | 'warning' | 'success' | 'danger' | 'default'> = {
  待处理: 'warning',
  进行中: 'brand',
  已完成: 'success',
  已退款: 'danger',
  已取消: 'default',
}

type TodoRow = Order & { dueLabel?: string; section: 'open' | 'due' }

export default function TodoPage() {
  const orders = useOrdersStore((s) => s.orders)
  const settings = useOrdersStore((s) => s.settings)
  const setOrderStatus = useOrdersStore((s) => s.setOrderStatus)
  const restoreOrder = useOrdersStore((s) => s.restoreOrder)
  const openNew = useNewOrderStore((s) => s.open)
  const openEdit = useNewOrderStore((s) => s.openEdit)
  const addToast = useToastStore((s) => s.addToast)

  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [openLimit, setOpenLimit] = useState(PAGE)
  const [expireLimit, setExpireLimit] = useState(PAGE)

  useEffect(() => {
    const raw = searchParams.get('tab')
    // 旧书签 ?tab=chase 落到未完成，不再单独分催单
    if (raw === 'open' || raw === 'chase') setTab('open')
    else if (raw === 'due' || raw === 'all') setTab(raw)
  }, [searchParams])

  const model = useMemo(() => workbench(orders, settings, query), [orders, settings, query])
  const searching = Boolean(query.trim())
  const follow = model.todoCount
  const showOpen = tab === 'all' || tab === 'open'
  const showDue = tab === 'all' || tab === 'due'
  const visibleOpen = showOpen ? model.open : []
  const visibleDue = showDue ? model.expiring : []
  const quiet = visibleOpen.length === 0 && visibleDue.length === 0

  // 到手：dd-money-gold = 品牌柔粉 #D8A0BC（同 Orders da437eb / Customers）
  const meta =
    orders.length === 0
      ? '未完成 + 进行中托管到期'
      : [
          `今日完成 ${model.doneTodayCount}`,
          <>
            今日到手 <span className="dd-money-gold">{yuan(model.todayPayout)}</span>
          </>,
          follow ? `待收口 ${follow}` : '待办都已清完',
          searching
            ? model.matchCount
              ? `${model.matchCount} 条匹配`
              : '无匹配结果'
            : null,
        ]
          .filter(Boolean)
          .reduce<ReactNode[]>((acc, part, i) => {
            if (i > 0) acc.push(' · ')
            acc.push(part)
            return acc
          }, [])

  const move = (order: Order, to: OrderStatus) => {
    const slice = captureOrderSlice(useOrdersStore.getState().orders, order.id)
    const next = setOrderStatus(order.id, to)
    if (!next) {
      addToast({ type: 'error', message: `无法改为「${to}」` })
      return
    }
    const message =
      to === '已完成'
        ? '已完成（可撤销）'
        : to === '进行中'
          ? '已开始处理'
          : `${actionLabel(to)}成功`
    if (slice) {
      toastUndo(message, () => restoreOrder(slice.order, slice.index))
    } else {
      addToast({ type: 'success', message })
    }
  }

  const cancel = (order: Order) => {
    if (!nextStatuses(order.status).includes('已取消')) {
      addToast({ type: 'error', message: '当前状态不能取消' })
      return
    }
    void modalConfirm({
      title: '取消这单？',
      content: `「${order.nickname || order.orderNo}」将标为已取消，不再计入待办。`,
      okText: '取消订单',
      tone: 'danger',
      onOk: () => move(order, '已取消'),
    })
  }

  const openRows: TodoRow[] = useMemo(
    () =>
      visibleOpen.slice(0, openLimit).map((o) => ({
        ...o,
        section: 'open' as const,
      })),
    [visibleOpen, openLimit],
  )

  const dueRows: TodoRow[] = useMemo(
    () =>
      visibleDue.slice(0, expireLimit).map((o) => ({
        ...o,
        dueLabel: daysUntilLabel(model.today, o.endDate),
        section: 'due' as const,
      })),
    [visibleDue, expireLimit, model.today],
  )

  const allRows: TodoRow[] = useMemo(
    () => [...openRows, ...dueRows],
    [openRows, dueRows],
  )

  const showTypeCol = tab === 'all'

  const columns: DataTableColumn<TodoRow>[] = useMemo(() => {
    const cols: DataTableColumn<TodoRow>[] = []

    if (showTypeCol) {
      cols.push({
        key: 'kind',
        title: '类型',
        width: '8%',
        align: 'center',
        render: (r) => (
          <Tag tone={r.section === 'due' ? 'brand' : 'default'}>
            {r.section === 'due' ? '到期' : '未完成'}
          </Tag>
        ),
      })
    }

    cols.push(
      {
        key: 'customer',
        title: '客户',
        width: showTypeCol ? '16%' : '18%',
        align: 'center',
        emphasis: 'primary',
        render: (r) => (
          <div className="dd-cell-dual">
            <div className="dd-cell-dual__top">
              <span className="dd-cell-dual__title">{r.nickname || '未命名'}</span>
            </div>
            <div className="dd-cell-dual__bot truncate tabular-nums" title={r.orderNo}>
              {r.orderNo}
            </div>
          </div>
        ),
      },
      {
        key: 'content',
        title: '订单内容',
        width: showTypeCol ? '22%' : '24%',
        align: 'center',
        render: (r) => {
          const summary =
            r.type === '托管'
              ? [r.custodyKind, r.settleKind].filter(Boolean).join(' · ') || '托管'
              : r.items.map((i) => i.product).join('、') || '—'
          const bot =
            r.section === 'due' && r.dueLabel
              ? r.dueLabel
              : [r.platform, r.server].filter(Boolean).join(' · ') || '—'
          const dueHot =
            r.dueLabel &&
            (r.dueLabel.startsWith('已过期') || r.dueLabel === '未设到期日')
          return (
            <div className="dd-cell-dual">
              <div className="dd-cell-dual__top truncate" title={summary}>
                {summary}
              </div>
              <div
                className={cn(
                  'dd-cell-dual__bot truncate',
                  r.section === 'due' && (dueHot ? 'text-destructive' : 'dd-cell-dual__due text-warning'),
                )}
                title={bot}
              >
                {bot}
              </div>
            </div>
          )
        },
      },
      {
        key: 'amount',
        title: '金额 · 到手',
        width: '14%',
        align: 'center',
        emphasis: 'anchor',
        render: (r) => (
          <div className="dd-cell-dual">
            <div className="dd-cell-dual__top tabular-nums dd-money-flow">{yuan2(r.amount)}</div>
            {payoutVoid(r) ? (
              <div className="dd-cell-dual__bot tabular-nums text-muted-foreground">{NO_PAYOUT}</div>
            ) : (
              <div className="dd-cell-dual__bot tabular-nums dd-money-gold">{yuan2(r.payout)}</div>
            )}
          </div>
        ),
      },
      {
        key: 'status',
        title: '状态',
        width: '12%',
        align: 'center',
        emphasis: 'anchor',
        render: (r) => <Tag tone={statusTone[r.status]}>{r.status}</Tag>,
      },
      {
        key: 'actions',
        title: '操作',
        width: '16%',
        align: 'center',
        render: (r) => (
          <TodoRowActions
            order={r}
            onMove={move}
            onCancel={() => cancel(r)}
            onEdit={() => openEdit(r.id)}
          />
        ),
      },
    )

    return cols
    // move/cancel/openEdit are stable enough for this page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showTypeCol])

  const emptyReason = searching
    ? `没有符合「${query.trim()}」的待办`
    : tab === 'open'
      ? '没有未完成的订单'
      : tab === 'due'
        ? '没有即将到期的进行中托管'
        : '没有待办订单'

  const emptyHint = searching
    ? '试试清空搜索，或切换未完成 / 到期'
    : tab === 'open'
      ? '待处理或进行中的订单会出现在这里'
      : tab === 'due'
        ? '进行中托管进入到期窗口后会出现在这里'
        : '未完成和即将到期的托管会出现在这里'

  const resetLimits = () => {
    setOpenLimit(PAGE)
    setExpireLimit(PAGE)
  }

  const emptyBlock = (
    <div className="py-16 text-center text-muted-foreground">
      <ListTodo size={36} className="mx-auto mb-3 opacity-30" />
      <p className="text-sm text-foreground/80">{emptyReason}</p>
      <p className="ds-caption mt-1">{emptyHint}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {searching ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setQuery('')
              resetLimits()
            }}
          >
            清空搜索
          </Button>
        ) : null}
        {tab !== 'all' ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setTab('all')
              resetLimits()
            }}
          >
            看全部待办
          </Button>
        ) : null}
        <Button size="sm" variant="primary" icon={PlusCircle} onClick={openNew}>
          新建订单
        </Button>
      </div>
    </div>
  )

  const moreOpen = visibleOpen.length > openLimit
  const moreDue = visibleDue.length > expireLimit
  const loadMore = (
    <>
      {tab === 'all' && (moreOpen || moreDue) ? (
        <div className="flex justify-center pt-1">
          <Button
            variant="secondary"
            onClick={() => {
              if (moreOpen) setOpenLimit((n) => n + PAGE)
              if (moreDue) setExpireLimit((n) => n + PAGE)
            }}
          >
            加载更多（还有{' '}
            {(moreOpen ? visibleOpen.length - openLimit : 0) +
              (moreDue ? visibleDue.length - expireLimit : 0)}{' '}
            单）
          </Button>
        </div>
      ) : null}
      {tab === 'open' && moreOpen ? (
        <div className="flex justify-center pt-1">
          <Button variant="secondary" onClick={() => setOpenLimit((n) => n + PAGE)}>
            加载更多（还有 {visibleOpen.length - openLimit} 单）
          </Button>
        </div>
      ) : null}
      {tab === 'due' && moreDue ? (
        <div className="flex justify-center pt-1">
          <Button variant="secondary" onClick={() => setExpireLimit((n) => n + PAGE)}>
            加载更多（还有 {visibleDue.length - expireLimit} 单）
          </Button>
        </div>
      ) : null}
    </>
  )

  return (
    <div className="ds-page--console">
      <div className="l2g-orders-head">
        <div className="l2g-orders-head__title-group">
          <h1 className="l2g-orders-head__title title">待办</h1>
          <p className="l2g-orders-head__sub subtitle">{meta}</p>
        </div>
        <div className="l2g-orders-head__actions">
          <Button variant="primary" icon={PlusCircle} onClick={openNew}>
            新建订单
          </Button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="table-container l2g-table">
          <div className="py-16 text-center text-muted-foreground">
            <ListTodo size={36} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm text-foreground/80">还没有订单</p>
            <p className="ds-caption mt-1">
              记第一单后，未完成与进行中托管到期会出现在这里
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <Button size="sm" variant="primary" icon={PlusCircle} onClick={openNew}>
                新建订单
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="l2g-filter-bar">
            <div className="l2g-seg" role="tablist" aria-label="待办筛选">
              {(
                [
                  { id: 'all' as Tab, label: '全部', count: follow },
                  { id: 'open' as Tab, label: '未完成', count: model.openCount },
                  { id: 'due' as Tab, label: '到期', count: model.dueCount },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={
                    tab === t.id ? 'l2g-seg__btn l2g-seg__btn--on' : 'l2g-seg__btn'
                  }
                  onClick={() => {
                    setTab(t.id)
                    resetLimits()
                  }}
                >
                  {t.label}
                  {t.count ? <span className="l2g-seg__count">{t.count}</span> : null}
                </button>
              ))}
            </div>
            <div className="ds-toolbar">
              <div className="relative l2g-page-search" data-page-search>
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  className="dd-control w-full !pl-9 !pr-8"
                  placeholder="搜索客户、单号、项目"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    resetLimits()
                  }}
                />
                {query.trim() ? (
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="清除搜索"
                    onClick={() => {
                      setQuery('')
                      resetLimits()
                    }}
                  >
                    <X size={14} />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {quiet ? (
            <div className="table-container l2g-table">{emptyBlock}</div>
          ) : tab === 'all' ? (
            <section className="flex flex-col gap-2">
              <div className="table-container l2g-table">
                <DataTable
                  columns={columns}
                  data={allRows}
                  rowKey={(r) => r.id}
                  compact
                  onRowClick={(r) => openEdit(r.id)}
                />
              </div>
              {loadMore}
            </section>
          ) : (
            <>
              {tab === 'open' && visibleOpen.length > 0 ? (
                <section className="flex flex-col gap-2">
                  <div className="table-container l2g-table">
                    <DataTable
                      columns={columns}
                      data={openRows}
                      rowKey={(r) => r.id}
                      compact
                      onRowClick={(r) => openEdit(r.id)}
                    />
                  </div>
                  {loadMore}
                </section>
              ) : null}
              {tab === 'due' && visibleDue.length > 0 ? (
                <section className="flex flex-col gap-2">
                  <div className="table-container l2g-table">
                    <DataTable
                      columns={columns}
                      data={dueRows}
                      rowKey={(r) => r.id}
                      compact
                      onRowClick={(r) => openEdit(r.id)}
                    />
                  </div>
                  {loadMore}
                </section>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  )
}

const TodoRowActions = memo(function TodoRowActions({
  order,
  onMove,
  onCancel,
  onEdit,
}: {
  order: Order
  onMove: (o: Order, to: OrderStatus) => void
  onCancel: () => void
  onEdit: () => void
}) {
  const next = nextStatuses(order.status)
  const main: OrderStatus | null =
    order.status === '待处理' ? '进行中' : order.status === '进行中' ? '已完成' : null
  const canCancel = next.includes('已取消')

  const menuItems = [
    { key: 'edit', label: '编辑' },
    ...(canCancel ? [{ key: 'cancel', label: '取消订单', danger: true as const }] : []),
  ]

  return (
    <div
      className="flex items-center justify-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {main && next.includes(main) ? (
        <Button
          variant="ghost"
          size="sm"
          icon={main === '进行中' ? Play : Check}
          iconOnly
          aria-label={main === '进行中' ? '开始' : '完成'}
          onClick={() => onMove(order, main)}
        />
      ) : null}

      <Dropdown
        align="end"
        trigger={
          <span className="inline-flex">
            <Button
              variant="ghost"
              size="sm"
              icon={MoreHorizontal}
              iconOnly
              aria-label="更多操作"
            />
          </span>
        }
        items={menuItems}
        onSelect={(key) => {
          if (key === 'edit') onEdit()
          else if (key === 'cancel') onCancel()
        }}
      />
    </div>
  )
})
