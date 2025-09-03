<template>
  <div class="p-4 space-y-6">
    <div class="flex items-center justify-between" v-reveal>
      <div>
        <h1 class="text-2xl font-semibold">Utilisateur {{ user?.username }}</h1>
      </div>
      <div class="flex gap-2">
        <AppButton variant="secondary" @click="$router.back()">Retour</AppButton>
      </div>
    </div>

    <AppCard v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Informations</h2>
      </template>
      <div v-if="loading"><SkeletonRow :columns="1" /></div>
      <div v-else-if="user" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <div class="text-sm text-gray-500">Nom</div>
          <div>{{ user.nom }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Prénoms</div>
          <div>{{ user.prenoms }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Email</div>
          <div>{{ user.email }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Téléphone</div>
          <div>{{ user.telephone }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Rôle</div>
          <div>{{ user.role }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Statut</div>
          <div>
            <span :class="user.actif ? 'text-green-600' : 'text-red-600'">{{
              user.actif ? 'Actif' : 'Inactif'
            }}</span>
          </div>
        </div>
      </div>
    </AppCard>

    <AppCard v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Actions</h2>
      </template>
      <div class="flex flex-wrap gap-2">
        <AppButton
          :disabled="submitting"
          :variant="user?.actif ? 'warning' : 'success'"
          @click="onToggle"
          :aria-label="user?.actif ? 'Désactiver l’utilisateur' : 'Activer l’utilisateur'"
          >{{ user?.actif ? 'Désactiver' : 'Activer' }}</AppButton
        >
        <AppButton
          :disabled="submitting"
          variant="danger"
          @click="onDelete"
          aria-label="Supprimer l’utilisateur"
          >Supprimer</AppButton
        >
      </div>
    </AppCard>

    <AppCard v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Synchroniser rôle</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <AppInput
          label="Keycloak Subject"
          v-model="sync.keycloakSubject"
          placeholder="UUID Keycloak"
        />
        <select class="input" v-model="sync.nouveauRole">
          <option value="Super Administrateur">Super Administrateur</option>
          <option value="Administrateur">Administrateur</option>
          <option value="Coordonnateur">Coordonnateur</option>
          <option value="Superviseur">Superviseur</option>
          <option value="Enrôleur">Enrôleur</option>
          <option value="Opérateur">Opérateur</option>
          <option value="Consultant">Consultant</option>
        </select>
        <AppButton
          :disabled="submitting || !sync.keycloakSubject || !sync.nouveauRole"
          @click="onSyncRole"
          aria-label="Synchroniser le rôle"
          >Synchroniser</AppButton
        >
      </div>
    </AppCard>

    <AppCard v-if="history.length" v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Historique des actions</h2>
      </template>
      <ul class="space-y-2">
        <li v-for="h in history" :key="h.timestamp" class="p-3 border rounded">
          <div class="font-medium">{{ h.action }}</div>
          <div class="text-sm text-gray-600">{{ h.details }}</div>
          <div class="text-xs text-gray-400">{{ formatDate(h.timestamp) }}</div>
        </li>
      </ul>
    </AppCard>

    <AppCard v-if="audit.items && audit.items.length" v-reveal>
      <template #header>
        <div class="space-y-3 w-full">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-medium">Audit trail</h2>
            <div class="text-sm text-gray-500">
              Page {{ audit.page.number + 1 }} / {{ audit.page.totalPages }}
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
            <div>
              <label class="text-sm text-gray-600">Type</label>
              <select v-model="filters.type" class="input w-full">
                <option value="">Tous</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="LOGIN">LOGIN</option>
                <option value="ROLE_SYNC">ROLE_SYNC</option>
              </select>
            </div>
            <div>
              <AppInput
                label="Utilisateur (acteur)"
                v-model="filters.actor"
                placeholder="username ou email"
              />
            </div>
            <div>
              <label class="text-sm text-gray-600">Du</label>
              <input type="date" v-model="filters.from" class="input w-full" />
            </div>
            <div>
              <label class="text-sm text-gray-600">Au</label>
              <input type="date" v-model="filters.to" class="input w-full" />
            </div>
            <div class="flex gap-2">
              <AppButton @click="applyAuditFilters">Filtrer</AppButton>
              <AppButton variant="secondary" @click="exportAuditCsv">Exporter CSV</AppButton>
            </div>
          </div>
        </div>
      </template>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Date
              </th>
              <th
                class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Action
              </th>
              <th
                class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Détails
              </th>
              <th
                class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Par
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="item in audit.items" :key="item.id || item.timestamp">
              <td class="px-4 py-2 whitespace-nowrap">{{ formatDate(item.timestamp) }}</td>
              <td class="px-4 py-2 whitespace-nowrap">{{ item.action || item.type }}</td>
              <td class="px-4 py-2">{{ item.details || item.message }}</td>
              <td class="px-4 py-2 whitespace-nowrap">
                {{ item.user || item.actor || 'Système' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-between mt-3">
        <div class="text-sm text-gray-600">{{ audit.page.totalElements }} éléments</div>
        <div class="flex gap-2">
          <AppButton variant="secondary" :disabled="audit.page.number === 0" @click="prevAuditPage"
            >Précédent</AppButton
          >
          <AppButton
            variant="secondary"
            :disabled="audit.page.number >= audit.page.totalPages - 1"
            @click="nextAuditPage"
            >Suivant</AppButton
          >
        </div>
      </div>
    </AppCard>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useAdminUsersStore } from '@/stores/admin/utilisateurs'
import { useToast } from 'vue-toastification'
import { downloadCsv } from '@/utils/csv'

const formatDate = d => (d ? new Date(d).toLocaleString('fr-FR') : '-')

export default {
  name: 'UtilisateurDetailPage',
  components: { AppCard, AppButton, AppInput, SkeletonRow },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const store = useAdminUsersStore()
    const toast = useToast()

    const loading = computed(() => store.loading)
    const user = computed(() => store.current)
    const submitting = ref(false)
    const history = ref([])
    const audit = computed(() => store.audit)
    const sync = ref({ keycloakSubject: '', nouveauRole: '' })
    const filters = ref({ type: '', actor: '', from: '', to: '' })

    const load = async () => {
      try {
        await store.get(route.params.code)
        try {
          history.value = await store.fetchHistory(route.params.code)
        } catch (error) {
          console.warn('Error:', error)
        }
        try {
          await store.fetchAudit(route.params.code)
        } catch (error) {
          console.warn('Error:', error)
        }
      } catch (e) {
        toast.error('Utilisateur introuvable')
        router.replace('/utilisateurs')
      }
    }

    const onToggle = async () => {
      try {
        submitting.value = true
        if (user.value.actif) {
          await store.deactivate(user.value.code)
          toast.success('Utilisateur désactivé')
        } else {
          await store.activate(user.value.code)
          toast.success('Utilisateur activé')
        }
        await load()
      } catch (e) {
        toast.error('Action impossible')
      } finally {
        submitting.value = false
      }
    }

    const onDelete = async () => {
      if (!confirm('Supprimer cet utilisateur ?')) return
      try {
        submitting.value = true
        await store.remove(user.value.code)
        toast.success('Utilisateur supprimé')
        router.replace('/utilisateurs')
      } catch (e) {
        toast.error('Suppression impossible')
      } finally {
        submitting.value = false
      }
    }

    const onSyncRole = async () => {
      try {
        submitting.value = true
        await store.syncRole(sync.value.keycloakSubject, sync.value.nouveauRole)
        toast.success('Rôle synchronisé')
      } catch (e) {
        toast.error('Synchronisation impossible')
      } finally {
        submitting.value = false
      }
    }

    onMounted(load)

    const nextAuditPage = async () => {
      if (audit.value.page.number >= audit.value.page.totalPages - 1) return
      audit.value.page.number += 1
      await store.fetchAudit(route.params.code, { ...filters.value })
    }
    const prevAuditPage = async () => {
      if (audit.value.page.number === 0) return
      audit.value.page.number -= 1
      await store.fetchAudit(route.params.code, { ...filters.value })
    }

    const applyAuditFilters = async () => {
      audit.value.page.number = 0
      await store.fetchAudit(route.params.code, { ...filters.value })
    }

    const exportAuditCsv = () => {
      const rows = audit.value.items.map(i => ({
        date: formatDate(i.timestamp),
        action: i.action || i.type,
        details: i.details || i.message,
        user: i.user || i.actor || 'Système'
      }))
      downloadCsv(rows, 'audit_utilisateur.csv')
    }

    return {
      loading,
      user,
      submitting,
      history,
      audit,
      formatDate,
      sync,
      filters,
      onToggle,
      onDelete,
      onSyncRole,
      nextAuditPage,
      prevAuditPage,
      applyAuditFilters,
      exportAuditCsv
    }
  }
}
</script>
