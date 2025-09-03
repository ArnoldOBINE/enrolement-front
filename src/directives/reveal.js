export default {
  mounted(el, binding) {
    const distance = typeof binding.value === 'number' ? binding.value : 12
    el.style.opacity = '0'
    el.style.transform = `translateY(${distance}px)`
    el.style.transition = 'opacity .5s ease, transform .5s ease'
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            el.style.opacity = '1'
            el.style.transform = 'translateY(0)'
            io.unobserve(el)
          }
        })
      },
      { threshold: 0.12 }
    )
    io.observe(el)
    el.__revealObserver = io
  },
  unmounted(el) {
    try {
      el.__revealObserver?.disconnect()
    } catch (error) {
      // Ignore errors when disconnecting observer
      console.warn('Error disconnecting reveal observer:', error)
    }
  }
}
