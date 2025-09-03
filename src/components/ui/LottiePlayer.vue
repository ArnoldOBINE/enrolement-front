<template>
  <div ref="container" :style="{ width, height }"></div>
</template>

<script>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'

export default {
  name: 'LottiePlayer',
  props: {
    src: { type: String, required: true },
    loop: { type: Boolean, default: true },
    autoplay: { type: Boolean, default: true },
    width: { type: String, default: '100%' },
    height: { type: String, default: '280px' }
  },
  setup(props) {
    const container = ref(null)
    let anim = null
    let lottie = null

    const load = async () => {
      const mod = await import('lottie-web')
      lottie = mod.default || mod
      anim = lottie.loadAnimation({
        container: container.value,
        renderer: 'svg',
        loop: props.loop,
        autoplay: props.autoplay,
        path: props.src
      })
    }

    onMounted(load)
    onBeforeUnmount(() => {
      try {
        anim?.destroy()
      } catch (error) {
        console.warn('Error:', error)
      }
    })
    watch(
      () => props.src,
      async () => {
        try {
          anim?.destroy()
        } catch (error) {
          console.warn('Error:', error)
        }
        await load()
      }
    )

    return { container }
  }
}
</script>
