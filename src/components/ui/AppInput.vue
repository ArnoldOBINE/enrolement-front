<template>
  <div class="flex flex-col gap-1">
    <label v-if="label" class="text-sm text-gray-700">{{ label }}</label>
    <input
      class="border rounded px-3 py-2 focus:outline-none focus:ring w-full"
      :type="type"
      v-model="model"
      v-bind="$attrs"
    />
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
  </div>
</template>

<script>
import { computed } from 'vue'
export default {
  name: 'AppInput',
  props: {
    modelValue: [String, Number],
    label: String,
    error: String,
    type: { type: String, default: 'text' }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const model = computed({
      get: () => props.modelValue,
      set: v => emit('update:modelValue', v)
    })
    return { model }
  }
}
</script>
