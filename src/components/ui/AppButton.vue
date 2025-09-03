<template>
  <button
    class="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] transition shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed"
    :disabled="disabled"
    v-bind="$attrs"
  >
    <slot />
  </button>
</template>

<script>
export default { name: 'AppButton', props: { disabled: { type: Boolean, default: false } } }
</script>
