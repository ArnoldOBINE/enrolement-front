<template>
  <div class="overflow-hidden bg-white rounded-xl border shadow-sm">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th
            v-for="(h, i) in headers"
            :key="i"
            class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
          >
            {{ h }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200">
        <slot />
      </tbody>
    </table>
    <div v-if="$slots.footer" class="p-3 bg-gray-50 border-t">
      <slot name="footer" />
    </div>
  </div>
</template>

<script>
export default { name: 'AppTable', props: { headers: { type: Array, default: () => [] } } }
</script>
