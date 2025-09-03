<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">Enrôlement</div>
      <nav class="nav">
        <template v-for="item in visibleMenu" :key="item.label">
          <template v-if="item.children && item.children.length">
            <div class="section">{{ item.label }}</div>
            <RouterLink
              v-for="child in item.children"
              :key="child.to"
              :to="child.to"
              :class="({ isActive }) => ['nav-link', isActive ? 'active' : ''].join(' ')"
            >
              {{ child.label }}
            </RouterLink>
          </template>
          <RouterLink
            v-else
            :to="item.to"
            :class="({ isActive }) => ['nav-link', isActive ? 'active' : ''].join(' ')"
          >
            {{ item.label }}
          </RouterLink>
        </template>
      </nav>
    </aside>
    <main class="content">
      <header class="topbar">
        <div class="spaced" style="width: 100%">
          <div class="row" style="gap: 12px; align-items: center">
            <img src="/logo.svg" alt="logo" style="height: 24px" />
            <strong>Enrôlement</strong>
            <span class="crumbs">{{ breadcrumbs.join(' / ') }}</span>
          </div>
          <div class="row" style="gap: 8px; align-items: center">
            <span v-if="auth.user">{{ auth.user?.username || auth.user?.name }}</span>
            <select
              v-if="auth.roles?.length"
              v-model="selectedRole"
              @change="onRoleChange"
              class="role-select"
            >
              <option v-for="r in auth.roles" :key="r" :value="r">{{ r }}</option>
            </select>
            <button class="btn ghost" @click="logout">Déconnexion</button>
          </div>
        </div>
      </header>
      <div class="p" v-reveal>
        <RouterView />
      </div>
    </main>
  </div>
</template>

<script>
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'
import { computed, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { menuConfig } from '@/constants/menu'

export default {
  name: 'MainLayout',
  setup() {
    const auth = useAuthStore()
    const route = useRoute()
    const toast = useToast()
    const menu = menuConfig
    const visibleMenu = computed(() =>
      menu
        .filter(m => !m.roles || auth.hasRole(m.roles))
        .map(m => ({
          ...m,
          children: m.children ? m.children.filter(c => !c.roles || auth.hasRole(c.roles)) : null
        }))
        .filter(m => !m.children || m.children.length > 0)
    )
    const breadcrumbs = computed(() => {
      const parts = route.path.split('/').filter(Boolean)
      const mapTitle = p => p
      return parts.length ? ['Accueil', ...parts.map(mapTitle)] : ['Accueil']
    })
    const selectedRole = ref(auth.currentRole)
    watch(
      () => auth.currentRole,
      r => {
        selectedRole.value = r
      }
    )
    const onRoleChange = () => {
      auth.setCurrentRole(selectedRole.value)
    }
    const currentTitle = computed(() => route.meta?.title || 'Tableau de bord')
    const logout = () => {
      if (window.confirm('Voulez-vous vraiment vous déconnecter ?')) {
        try {
          toast.success('Déconnexion réussie')
        } catch (e) {
          // Ignore errors during logout
        }
        auth.logout()
      }
    }
    return { logout, currentTitle, visibleMenu, breadcrumbs, auth, selectedRole, onRoleChange }
  }
}
</script>

<style>
.layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
  background: linear-gradient(180deg, #f7f8fb, #ffffff);
}
.sidebar {
  padding: 16px;
  border-right: 1px solid #e5e7eb;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
}
.brand {
  font-weight: 700;
  font-size: 18px;
  margin-bottom: 12px;
}
.content {
  display: flex;
  flex-direction: column;
}
.topbar {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #e5e7eb;
  padding: 8px 16px;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}
.nav-link {
  padding: 8px 10px;
  border-radius: 8px;
  color: #0f172a;
  text-decoration: none;
}
.nav-link:hover {
  background: #f1f5f9;
}
.nav-link.active {
  background: #eef2ff;
  color: #1e3a8a;
}
.p {
  padding: 16px;
}
.section {
  margin-top: 10px;
  font-size: 12px;
  text-transform: uppercase;
  color: #64748b;
}
.role-select {
  padding: 4px 6px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: white;
}
</style>
