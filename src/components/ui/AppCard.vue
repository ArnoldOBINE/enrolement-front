<template>
  <div class="bg-white rounded-xl border shadow-sm">
    <div v-if="$slots.header" class="px-4 py-3 border-b">
      <slot name="header" />
    </div>
    <div class="p-4">
      <slot />
    </div>
    <div v-if="$slots.footer" class="px-4 py-3 border-t bg-gray-50 rounded-b-xl">
      <slot name="footer" />
    </div>
  </div>
</template>

<script>
export default { name: 'AppCard' }
</script>
