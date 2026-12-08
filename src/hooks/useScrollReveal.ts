import { useEffect, useRef } from "react"

/**
 * Reveals elements marked with `data-reveal` (and the children of any
 * `data-reveal-stagger` container) as they scroll into view.
 *
 * Elements are only hidden once the hook has mounted (via `data-reveal-ready`
 * on the root), so content stays visible if JS or IntersectionObserver is
 * unavailable. Reduced-motion users get no animation at all. Children
 * rendered later (e.g. after data loads) are picked up by a MutationObserver.
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || typeof IntersectionObserver === "undefined") return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return

    const observed = new WeakSet<Element>()
    // Reveal once an element is meaningfully in view (12% or more, above the bottom 8%)...
    const showIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const minVisible = (entry.rootBounds?.height ?? window.innerHeight) * 0.12
          if (entry.isIntersecting && (entry.intersectionRatio >= 0.12 || entry.intersectionRect.height >= minVisible)) {
            entry.target.setAttribute("data-revealed", "")
          }
        })
      },
      { rootMargin: "0px 0px -8% 0px", threshold: [0, 0.12] },
    )
    // ...and hide it again only once it is fully out of the viewport, so it replays next time.
    const hideIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) entry.target.removeAttribute("data-revealed")
      })
    })

    const scan = () => {
      root.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((group) => {
        Array.from(group.children).forEach((child, i) => {
          if (!(child instanceof HTMLElement) || child.hasAttribute("data-reveal")) return
          child.setAttribute("data-reveal", "")
          child.style.setProperty("--reveal-i", String(i))
        })
      })
      root.querySelectorAll("[data-reveal]").forEach((el) => {
        if (observed.has(el)) return
        observed.add(el)
        showIo.observe(el)
        hideIo.observe(el)
      })
    }

    scan()
    root.setAttribute("data-reveal-ready", "")
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      mo.disconnect()
      showIo.disconnect()
      hideIo.disconnect()
      root.removeAttribute("data-reveal-ready")
    }
  }, [])

  return ref
}
