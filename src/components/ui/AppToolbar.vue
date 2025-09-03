<template>
  <div class="flex flex-wrap items-center gap-2 bg-white border rounded-xl px-3 py-2 shadow-sm">
    <div class="flex items-center gap-2 flex-1 min-w-[200px]">
      <input class="input w-full" :placeholder="searchPlaceholder" v-model="searchModel" />
    </div>
    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
export default {
  name: 'AppToolbar',
  props: { modelValue: String, searchPlaceholder: { type: String, default: 'Rechercher…' } },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const searchModel = computed({
      get: () => props.modelValue,
      set: v => emit('update:modelValue', v)
    })
    return { searchModel }
  }
}
</script>
