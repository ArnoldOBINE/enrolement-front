<template>
  <div class="p-4">
    <div class="flex items-center justify-between mb-4" v-reveal>
      <h1 class="text-2xl font-semibold">Utilisateurs</h1>
      <div class="flex gap-2">
        <AppButton variant="secondary" @click="onDiagnostics">Diagnostic synchro rôles</AppButton>
      </div>
    </div>

    <AppCard v-reveal>
      <template #header>
        <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-2">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2 w-full">
            <AppInput v-model="search" placeholder="Rechercher (nom, username)" />
            <select v-model="role" class="input">
              <option value="">Tous les rôles</option>
              <option value="ADMIN">Administrateur</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="COORDONATEUR">Coordonnateur</option>
              <option value="ENROLEUR">Enrôleur</option>
              <option value="OPERATEUR">Opérateur</option>
              <option value="CONSULTANT">Consultant</option>
            </select>
            <select v-model="sort" class="input">
              <option value="nom,asc">Nom (A→Z)</option>
              <option value="nom,desc">Nom (Z→A)</option>
              <option value="username,asc">Username (A→Z)</option>
              <option value="username,desc">Username (Z→A)</option>
            </select>
          </div>
          <div class="flex gap-2">
            <AppButton @click="refresh">Actualiser</AppButton>
          </div>
        </div>
      </template>

      <div v-if="loading"><SkeletonRow :rows="5" /></div>
      <div v-else v-reveal>
        <AppTable :columns="columns" :rows="rows" :loading="loading">
          <template #cell-actif="{ row }">
            <span :class="row.actif ? 'text-green-600' : 'text-red-600'">{{
              row.actif ? 'Actif' : 'Inactif'
            }}</span>
          </template>
          <template #cell-actions="{ row }">
            <div class="flex gap-2">
              <AppButton
                size="sm"
                variant="secondary"
                @click="onEdit(row)"
                aria-label="Éditer l’utilisateur"
                >Éditer</AppButton
              >
              <AppButton
                size="sm"
                :variant="row.actif ? 'warning' : 'success'"
                @click="onToggle(row)"
                :aria-label="row.actif ? 'Désactiver l’utilisateur' : 'Activer l’utilisateur'"
                >{{ row.actif ? 'Désactiver' : 'Activer' }}</AppButton
              >
              <AppButton
                size="sm"
                variant="secondary"
                @click="onOpenSync(row)"
                aria-label="Synchroniser le rôle"
                >Synchroniser rôle</AppButton
              >
              <AppButton
                size="sm"
                variant="danger"
                @click="onDelete(row)"
                aria-label="Supprimer l’utilisateur"
                >Supprimer</AppButton
              >
            </div>
          </template>
        </AppTable>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-600">
            Page {{ page.number + 1 }} / {{ page.totalPages }} ({{ page.totalElements }} éléments)
          </div>
          <div class="flex gap-2">
            <AppButton variant="secondary" :disabled="page.number === 0" @click="prevPage"
              >Précédent</AppButton
            >
            <AppButton
              variant="secondary"
              :disabled="page.number >= page.totalPages - 1"
              @click="nextPage"
              >Suivant</AppButton
            >
          </div>
        </div>
      </div>
    </AppCard>

    <!-- Modale Édition -->
    <AppDialog :open="showEdit" @close="showEdit = false">
      <template #title>Éditer l'utilisateur</template>
      <div class="grid gap-3">
        <AppInput label="Nom" v-model="form.nom" />
        <AppInput label="Prénoms" v-model="form.prenoms" />
        <AppInput label="Email" type="email" v-model="form.email" />
        <AppInput label="Téléphone" v-model="form.telephone" />
        <label class="text-sm text-gray-600">Rôle</label>
        <select v-model="form.role" class="input">
          <option value="ADMIN">Administrateur</option>
          <option value="SUPERVISEUR">Superviseur</option>
          <option value="COORDONATEUR">Coordonnateur</option>
          <option value="ENROLEUR">Enrôleur</option>
          <option value="OPERATEUR">Opérateur</option>
          <option value="CONSULTANT">Consultant</option>
        </select>
      </div>
      <template #actions>
        <AppButton variant="secondary" @click="showEdit = false">Annuler</AppButton>
        <AppButton :disabled="submitting" @click="onSave">Enregistrer</AppButton>
      </template>
    </AppDialog>

    <!-- Modale Synchroniser rôle -->
    <AppDialog :open="showSync" @close="showSync = false">
      <template #title>Synchroniser le rôle</template>
      <div class="grid gap-3">
        <AppInput
          label="Keycloak Subject"
          v-model="sync.keycloakSubject"
          placeholder="UUID Keycloak"
        />
        <label class="text-sm text-gray-600">Nouveau rôle</label>
        <select v-model="sync.nouveauRole" class="input">
          <option value="Super Administrateur">Super Administrateur</option>
          <option value="Administrateur">Administrateur</option>
          <option value="Coordonnateur">Coordonnateur</option>
          <option value="Superviseur">Superviseur</option>
          <option value="Enrôleur">Enrôleur</option>
          <option value="Opérateur">Opérateur</option>
          <option value="Consultant">Consultant</option>
        </select>
      </div>
      <template #actions>
        <AppButton variant="secondary" @click="showSync = false">Fermer</AppButton>
        <AppButton
          :disabled="submitting || !sync.keycloakSubject || !sync.nouveauRole"
          @click="onSyncRole"
          >Synchroniser</AppButton
        >
      </template>
    </AppDialog>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useAdminUsersStore } from '@/stores/admin/utilisateurs'
import { useToast } from 'vue-toastification'

export default {
  name: 'UtilisateursListPage',
  components: { AppCard, AppTable, AppButton, AppInput, AppDialog, SkeletonRow },
  setup() {
    const store = useAdminUsersStore()
    const toast = useToast()

    const loading = computed(() => store.loading)
    const page = computed(() => store.page)
    const users = computed(() => store.users)

    const search = ref('')
    const role = ref('')
    const sort = ref('nom,asc')
    const submitting = ref(false)
    const showEdit = ref(false)
    const form = ref({ code: '', nom: '', prenoms: '', email: '', telephone: '', role: '' })
    const showSync = ref(false)
    const sync = ref({ keycloakSubject: '', nouveauRole: '' })

    const columns = [
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'nom', label: 'Nom' },
      { key: 'prenoms', label: 'Prénoms' },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'role', label: 'Rôle' },
      { key: 'actif', label: 'Statut' },
      { key: 'actions', label: 'Actions', sortable: false }
    ]

    const rows = computed(() => users.value)

    const refresh = async () => {
      store.setSort(sort.value)
      if (search.value) {
        await store.search(search.value)
      } else if (role.value) {
        await store.fetchByRole(role.value)
      } else {
        await store.fetch()
      }
    }

    const prevPage = async () => {
      if (page.value.number === 0) return
      store.setPage(page.value.number - 1)
      await refresh()
    }
    const nextPage = async () => {
      if (page.value.number >= page.value.totalPages - 1) return
      store.setPage(page.value.number + 1)
      await refresh()
    }

    const onEdit = row => {
      form.value = {
        code: row.code,
        nom: row.nom || '',
        prenoms: row.prenoms || '',
        email: row.email || '',
        telephone: row.telephone || '',
        role: row.role || ''
      }
      showEdit.value = true
    }

    const onSave = async () => {
      try {
        submitting.value = true
        const { code, ...payload } = form.value
        await store.update(code, payload)
        toast.success('Utilisateur mis à jour')
        showEdit.value = false
        await refresh()
      } catch (e) {
        toast.error('Mise à jour impossible')
      } finally {
        submitting.value = false
      }
    }
    const onToggle = async row => {
      try {
        if (row.actif) {
          await store.deactivate(row.code)
          toast.success('Utilisateur désactivé')
        } else {
          await store.activate(row.code)
          toast.success('Utilisateur activé')
        }
        await refresh()
      } catch (e) {
        toast.error('Action impossible')
      }
    }
    const onDelete = async row => {
      if (!confirm('Supprimer cet utilisateur ?')) return
      try {
        await store.remove(row.code)
        toast.success('Utilisateur supprimé')
        await refresh()
      } catch (e) {
        toast.error('Suppression impossible')
      }
    }

    const onDiagnostics = async () => {
      try {
        const res = await store.diagnostics?.()
        toast.success('Diagnostic lancé')
        console.log(res)
      } catch (e) {
        toast.error('Diagnostic indisponible')
      }
    }

    const onOpenSync = row => {
      sync.value.keycloakSubject = row.keycloakSubject || row.sub || ''
      sync.value.nouveauRole = ''
      showSync.value = true
    }

    const onSyncRole = async () => {
      try {
        submitting.value = true
        await store.syncRole(sync.value.keycloakSubject, sync.value.nouveauRole)
        toast.success('Rôle synchronisé')
        showSync.value = false
        await refresh()
      } catch (e) {
        toast.error('Synchronisation impossible')
      } finally {
        submitting.value = false
      }
    }

    watch([search, role, sort], refresh)
    onMounted(refresh)

    return {
      loading,
      page,
      columns,
      rows,
      search,
      role,
      sort,
      submitting,
      showEdit,
      form,
      showSync,
      sync,
      refresh,
      prevPage,
      nextPage,
      onEdit,
      onSave,
      onToggle,
      onDelete,
      onDiagnostics,
      onOpenSync,
      onSyncRole
    }
  }
}
</script>
