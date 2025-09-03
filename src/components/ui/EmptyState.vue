<template>
  <div class="flex flex-col items-center justify-center text-center py-10 px-4">
    <div v-if="src" class="mb-4">
      <LottiePlayer :src="src" :height="height" />
    </div>
    <h3 class="text-lg font-medium mb-1">{{ title }}</h3>
    <p class="text-sm text-gray-600" v-if="subtitle">{{ subtitle }}</p>
    <div class="mt-4"><slot /></div>
  </div>
</template>

<script>
import LottiePlayer from '@/components/ui/LottiePlayer.vue'
export default {
  name: 'EmptyState',
  components: { LottiePlayer },
  props: {
    title: { type: String, default: 'Aucune donnée' },
    subtitle: { type: String, default: '' },
    src: { type: String, default: '' },
    height: { type: String, default: '180px' }
  }
}
</script>
