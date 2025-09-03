<template>
  <transition name="fade" mode="out-in">
    <RouterView />
  </transition>
</template>

<script>
export default { name: 'App' }
</script>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
}
</style>
