/** 页面或列表滚动时回调（用来关菜单）。菜单自己滚动不会触发，避免一滑就卡。 */
export function listenOutsideScroll(menu: HTMLElement | null, onMove: () => void) {
  let ticking = false
  const onScroll = (e: Event) => {
    const t = e.target
    if (t instanceof Node && menu?.contains(t)) return
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      onMove()
    })
  }
  document.addEventListener('scroll', onScroll, true)
  return () => document.removeEventListener('scroll', onScroll, true)
}
