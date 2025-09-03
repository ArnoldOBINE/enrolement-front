export default {
  mounted(el, binding) {
    const speed = typeof binding.value === 'number' ? binding.value : 0.2
    el.classList.add('parallax')
    const onScroll = () => {
      const y = window.scrollY * speed
      el.style.transform = `translate3d(0, ${y}px, 0)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    el.__parallaxHandler = onScroll
  },
  unmounted(el) {
    try {
      window.removeEventListener('scroll', el.__parallaxHandler)
    } catch (error) {
      // Ignore errors when removing event listener
      console.warn('Error removing parallax event listener:', error)
    }
  }
}
