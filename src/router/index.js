import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useSessionsStore } from '@/stores/sessions'
import { useReferentialsStore } from '@/stores/referentials'
import { useEnrolementsStore } from '@/stores/enrolements'
// Admin users store is optional; guard will try/catch
let useAdminUsersStore = null

export const routes = [
  {
    path: '/login',
    component: () => import('@/features/auth/LoginPage.vue'),
    meta: { public: true, title: 'Connexion' }
  },
  {
    path: '/unauthorized',
    component: () => import('@/features/auth/UnauthorizedPage.vue'),
    meta: { public: true, title: '403' }
  },
  { path: '/403', redirect: '/unauthorized', meta: { public: true } },
  {
    path: '/status',
    component: () => import('@/features/public/SystemStatusPage.vue'),
    meta: { public: true, title: 'Statut système' }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/features/errors/NotFoundPage.vue'),
    meta: { public: true, title: '404' }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        component: () => import('@/features/dashboard/DashboardPage.vue'),
        meta: { title: 'Dashboard' }
      },
      {
        path: 'sessions',
        component: () => import('@/features/sessions/SessionsListPage.vue'),
        meta: {
          roles: [
            'SUPER_ADMIN',
            'ADMIN',
            'SUPERVISEUR_CAMPAGNE',
            'ENROLEUR',
            'OPERATEUR',
            'COORDONATEUR_VILLE',
            'CONSULTANT'
          ],
          title: 'Sessions'
        }
      },
      {
        path: 'sessions/:code',
        component: () => import('@/features/sessions/SessionDetailPage.vue'),
        props: true
      },
      {
        path: 'pays',
        component: () => import('@/features/pays/PaysListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Pays'
        }
      },
      {
        path: 'regions',
        component: () => import('@/features/regions/RegionsListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Régions'
        }
      },
      // { path: 'regions/:code', component: () => import('@/features/regions/RegionDetailPage.vue'), props: true },
      {
        path: 'prefectures',
        component: () => import('@/features/prefectures/PrefecturesListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Préfectures'
        }
      },
      {
        path: 'sous-prefectures',
        component: () => import('@/features/sousPrefectures/SousPrefecturesListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Sous-préfectures'
        }
      },
      {
        path: 'prefectures/:code',
        component: () => import('@/features/prefectures/PrefectureDetailPage.vue'),
        props: true
      },
      {
        path: 'villes',
        component: () => import('@/features/villes/VillesListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Villes'
        }
      },
      {
        path: 'sites',
        component: () => import('@/features/sites/SitesListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Sites'
        }
      },
      {
        path: 'stations',
        component: () => import('@/features/stations/StationsListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'CONSULTANT'],
          title: 'Stations'
        }
      },
      {
        path: 'campagnes',
        component: () => import('@/features/campagnes/CampagnesListPage.vue'),
        meta: { roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE'], title: 'Campagnes' }
      },
      // { path: 'campagnes/:code', component: () => import('@/features/campagnes/CampagneDetailPage.vue'), props: true },
      {
        path: 'enrolements',
        component: () => import('@/features/enrolements/EnrolementsListPage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'ENROLEUR', 'OPERATEUR'],
          title: 'Enrôlements'
        }
      },
      {
        path: 'enrolements/ticket/:numeroTicket',
        component: () => import('@/features/enrolements/EnrolementDetailPage.vue'),
        props: true,
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'SUPERVISEUR_CAMPAGNE', 'ENROLEUR', 'OPERATEUR'],
          title: 'Détail enrôlement'
        }
      },
      {
        path: 'coordinateurs-ville',
        component: () => import('@/features/coordinateurs/CoordinateursVillePage.vue'),
        meta: {
          roles: ['SUPER_ADMIN', 'ADMIN', 'COORDONATEUR_VILLE'],
          title: 'Coordinateurs ville'
        }
      },
      {
        path: 'admin/empreintes-cache',
        component: () => import('@/features/admin/EmpreintesCacheAdminPage.vue'),
        meta: { roles: ['SUPER_ADMIN', 'ADMIN'], title: 'Cache empreintes' }
      },
      {
        path: 'admin/biometrie',
        component: () => import('@/features/admin/EmpreintesCacheAdminPage.vue'),
        meta: { roles: ['SUPER_ADMIN', 'ADMIN'], title: 'Biométrie' }
      },
      {
        path: 'admin',
        component: () => import('@/features/admin/AdminDashboardPage.vue'),
        meta: { roles: ['SUPER_ADMIN', 'ADMIN'], title: 'Admin' }
      },
      {
        path: 'utilisateurs',
        component: () => import('@/features/utilisateurs/UtilisateursListPage.vue'),
        meta: { roles: ['SUPER_ADMIN', 'ADMIN'], title: 'Utilisateurs' }
      },
      {
        path: 'utilisateurs/:code',
        component: () => import('@/features/utilisateurs/UtilisateurDetailPage.vue'),
        props: true,
        meta: { roles: ['SUPER_ADMIN', 'ADMIN'], title: 'Détail utilisateur' }
      }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

export const prefetchRouteComponents = async (paths = []) => {
  try {
    const childRoutes = routes.find(r => r.path === '/')?.children || []
    for (const p of paths) {
      const r = childRoutes.find(cr => `/${cr.path}` === p || cr.path === p.replace(/^\//, ''))
      const loader = r && typeof r.component === 'function' ? r.component : null
      if (loader) {
        try {
          await loader()
        } catch (error) {
          console.warn('Error:', error)
        }
      }
    }
  } catch {
    // Ignore prefetch errors
  }
}

router.beforeEach(async to => {
  const auth = useAuthStore()
  if (to.meta && to.meta.public) return true

  // Simple auth check - no Keycloak complexity
  if (!auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta && to.meta.roles && !auth.hasRole(to.meta.roles)) {
    return { path: '/403' }
  }

  // Extra protection: verify access to resources addressed by opaque codes
  try {
    // Sessions detail
    if (/^\/sessions\//.test(to.path) && to.params && to.params.code) {
      const s = useSessionsStore()
      await s.fetchSession(String(to.params.code))
    }
    // Préfecture detail
    if (/^\/prefectures\//.test(to.path) && to.params && to.params.code) {
      const r = useReferentialsStore()
      if (typeof r.fetchPrefecture === 'function') {
        await r.fetchPrefecture(String(to.params.code))
      }
    }
    // Région detail
    if (/^\/regions\//.test(to.path) && to.params && to.params.code) {
      const r = useReferentialsStore()
      if (typeof r.fetchRegion === 'function') {
        await r.fetchRegion(String(to.params.code))
      }
    }
    // Utilisateur detail (admin)
    if (
      /^\/utilisateurs\//.test(to.path) &&
      to.params &&
      to.params.code &&
      typeof useAdminUsersStore === 'function'
    ) {
      const u = useAdminUsersStore()
      if (typeof u.get === 'function') {
        await u.get(String(to.params.code))
      }
    }
    // Enrôlement by ticket
    if (/^\/enrolements\/ticket\//.test(to.path) && to.params && to.params.numeroTicket) {
      const e = useEnrolementsStore()
      if (typeof e.fetchByTicket === 'function') {
        await e.fetchByTicket(String(to.params.numeroTicket))
      }
    }
  } catch (e) {
    return { path: '/unauthorized' }
  }
  return true
})

export default router
