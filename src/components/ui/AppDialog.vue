<template>
  <div v-if="open" class="fixed inset-0 z-50 grid place-items-center bg-black/40">
    <div class="bg-white rounded shadow w-full max-w-lg">
      <div class="p-4 border-b flex items-center justify-between">
        <h3 class="text-lg font-medium"><slot name="title" /></h3>
        <button class="text-gray-500" @click="$emit('close')">✕</button>
      </div>
      <div class="p-4">
        <slot />
      </div>
      <div class="p-4 border-t flex gap-2 justify-end">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AppDialog',
  props: { open: { type: Boolean, default: false } },
  emits: ['close']
}
</script>
