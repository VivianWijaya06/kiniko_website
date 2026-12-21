export function scrollToElement(elementId, { focusSelector } = {}) {
  window.requestAnimationFrame(() => {
    const element = document.getElementById(elementId)
    if (!element) return
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (focusSelector) {
      element.querySelector(focusSelector)?.focus({ preventScroll: true })
    }
  })
}
