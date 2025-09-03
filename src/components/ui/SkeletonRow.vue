<template>
  <div class="animate-pulse flex gap-2">
    <div v-for="n in columns" :key="n" class="h-4 bg-gray-200 rounded w-full"></div>
  </div>
</template>

<script>
export default { name: 'SkeletonRow', props: { columns: { type: Number, default: 3 } } }
</script>
