/** 菜单自身滚动时不要重算定位，否则会一路 setState，下拉框一滑就卡。 */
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
