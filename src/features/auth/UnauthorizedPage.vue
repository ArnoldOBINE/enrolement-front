<template>
  <div class="container">
    <h2>Accès refusé</h2>
    <p>Vous n'avez pas les droits nécessaires.</p>
    <RouterLink to="/">Retour</RouterLink>
  </div>
</template>

<script>
export default { name: 'UnauthorizedPage' }
</script>

<style>
.container {
  max-width: 420px;
  margin: 64px auto;
  padding: 24px;
  text-align: center;
}
</style>
