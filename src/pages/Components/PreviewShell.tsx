import { PageHeader } from '@/components/ui/PageHeader'

/**
 * 组件预览的轻量壳：必须能进主包、立刻渲染。
 * 不能从本文件 import 预览页或示例模块，否则又会把重 chunk 拖进首屏。
 * 给 /components 的 Suspense fallback 用；chunk 加载期间主区不能空。
 */
export function ComponentsPreviewShell({
  message = '正在加载组件预览…',
}: {
  message?: string
}) {
  return (
    <div className="mx-auto w-full max-w-[1500px] px-8 pt-6 pb-16">
      <PageHeader
        className="mb-6"
        title="组件预览"
        description="组件库全部组件的实时样例与规格"
      />
      <p className="ds-caption py-6" aria-live="polite">
        {message}
      </p>
    </div>
  )
}
