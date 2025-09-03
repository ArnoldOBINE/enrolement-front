<template>
  <span :class="classes"><slot /></span>
</template>

<script>
export default {
  name: 'AppBadge',
  props: { variant: { type: String, default: 'default' } },
  computed: {
    classes() {
      const base =
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-indigo-200/60'
      const map = {
        default: 'bg-gray-100 text-gray-800',
        success: 'bg-green-50 text-green-700',
        warning: 'bg-amber-50 text-amber-700',
        danger: 'bg-red-50 text-red-700',
        info: 'bg-indigo-50 text-indigo-700'
      }
      return `${base} ${map[this.variant] || map.default}`
    }
  }
}
</script>
