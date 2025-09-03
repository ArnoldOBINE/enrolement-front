<template>
  <AppDialog :open="open" @close="$emit('close')" size="lg">
    <template #title>{{ isEdit ? 'Modifier la session' : 'Nouvelle session' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-4">
      <!-- Informations de base -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AppInput label="Code" v-model="values.code" :error="errors.code" :disabled="isEdit" />
        <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
      </div>

      <!-- Sélection campagne et site -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Campagne</label>
          <select
            v-model="values.campagneCode"
            class="input"
            :class="{ 'border-red-500': errors.campagneCode }"
          >
            <option value="">Sélectionner une campagne</option>
            <option v-for="option in campagnesOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <span v-if="errors.campagneCode" class="text-red-500 text-sm">{{
            errors.campagneCode
          }}</span>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Site</label>
          <select
            v-model="values.siteCode"
            class="input"
            :class="{ 'border-red-500': errors.siteCode }"
          >
            <option value="">Sélectionner un site</option>
            <option v-for="option in sitesOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <span v-if="errors.siteCode" class="text-red-500 text-sm">{{ errors.siteCode }}</span>
        </div>
      </div>

      <!-- Chef de site -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Chef de site</label>
        <select
          v-model="values.chefSiteCode"
          class="input"
          :class="{ 'border-red-500': errors.chefSiteCode }"
        >
          <option value="">Sélectionner un chef de site</option>
          <option v-for="option in chefsSiteOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <span v-if="errors.chefSiteCode" class="text-red-500 text-sm">{{
          errors.chefSiteCode
        }}</span>
      </div>

      <!-- Date et heures -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AppInput label="Date" type="date" v-model="values.date" :error="errors.date" />
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Heure début</label>
          <div class="grid grid-cols-2 gap-2">
            <select v-model="values.heureDebut.hour" class="input">
              <option v-for="h in 24" :key="h" :value="h - 1">
                {{ (h - 1).toString().padStart(2, '0') }}
              </option>
            </select>
            <select v-model="values.heureDebut.minute" class="input">
              <option v-for="m in 60" :key="m" :value="m - 1">
                {{ (m - 1).toString().padStart(2, '0') }}
              </option>
            </select>
          </div>
          <span v-if="errors.heureDebut" class="text-red-500 text-sm">{{ errors.heureDebut }}</span>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Heure fin</label>
          <div class="grid grid-cols-2 gap-2">
            <select v-model="values.heureFin.hour" class="input">
              <option v-for="h in 24" :key="h" :value="h - 1">
                {{ (h - 1).toString().padStart(2, '0') }}
              </option>
            </select>
            <select v-model="values.heureFin.minute" class="input">
              <option v-for="m in 60" :key="m" :value="m - 1">
                {{ (m - 1).toString().padStart(2, '0') }}
              </option>
            </select>
          </div>
          <span v-if="errors.heureFin" class="text-red-500 text-sm">{{ errors.heureFin }}</span>
        </div>
      </div>

      <!-- Notes -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          v-model="values.notes"
          rows="3"
          class="w-full input resize-none"
          placeholder="Notes additionnelles sur la session..."
        ></textarea>
        <span v-if="errors.notes" class="text-red-500 text-sm">{{ errors.notes }}</span>
      </div>

      <!-- Validation des heures -->
      <div v-if="timeError" class="bg-red-50 border border-red-200 rounded-md p-3">
        <div class="text-red-800 text-sm">{{ timeError }}</div>
      </div>
    </form>
    <template #actions>
      <AppButton @click="$emit('close')">Annuler</AppButton>
      <AppButton :disabled="submitting || !!timeError" type="submit" @click="onSubmit">
        {{ isEdit ? 'Enregistrer' : 'Créer' }}
      </AppButton>
    </template>
  </AppDialog>
</template>

<script>
import AppDialog from '@/components/ui/AppDialog.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { ref, watch, onMounted, computed } from 'vue'
import { z } from 'zod'
import { useSessionsStore } from '@/stores/sessions'
import { useReferentialsStore } from '@/stores/referentials'
import { useToast } from 'vue-toastification'

const schema = z.object({
  code: z.string().min(1, 'Code requis'),
  nom: z.string().min(2, 'Nom requis'),
  campagneCode: z.string().min(1, 'Campagne requise'),
  siteCode: z.string().min(1, 'Site requis'),
  chefSiteCode: z.string().min(1, 'Chef de site requis'),
  date: z.string().min(1, 'Date requise'),
  heureDebut: z.object({
    hour: z.number().min(0).max(23),
    minute: z.number().min(0).max(59),
    second: z.number().default(0),
    nano: z.number().default(0)
  }),
  heureFin: z.object({
    hour: z.number().min(0).max(23),
    minute: z.number().min(0).max(59),
    second: z.number().default(0),
    nano: z.number().default(0)
  }),
  notes: z.string().optional()
})

export default {
  name: 'ModalSession',
  components: { AppDialog, AppButton, AppInput },
  props: {
    open: { type: Boolean, default: false },
    session: { type: Object, default: null }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const sessionsStore = useSessionsStore()
    const referentialsStore = useReferentialsStore()

    const values = ref({
      code: '',
      nom: '',
      campagneCode: '',
      siteCode: '',
      chefSiteCode: '',
      date: '',
      heureDebut: { hour: 8, minute: 0, second: 0, nano: 0 },
      heureFin: { hour: 17, minute: 0, second: 0, nano: 0 },
      notes: ''
    })

    const errors = ref({})
    const submitting = ref(false)
    const isEdit = ref(false)

    // Options pour les sélecteurs
    const campagnesOptions = ref([])
    const sitesOptions = ref([])
    const chefsSiteOptions = ref([])

    // Validation des heures
    const timeError = computed(() => {
      const { heureDebut, heureFin } = values.value
      const debutMinutes = heureDebut.hour * 60 + heureDebut.minute
      const finMinutes = heureFin.hour * 60 + heureFin.minute

      if (finMinutes <= debutMinutes) {
        return "L'heure de fin doit être postérieure à l'heure de début"
      }

      if (finMinutes - debutMinutes < 60) {
        return 'Une session doit durer au moins 1 heure'
      }

      return null
    })

    const loadOptions = async () => {
      const [campagnesData, sitesData] = await Promise.all([
        referentialsStore.fetchCampagnes({ page: 0, size: 200, sort: ['nom,asc'] }),
        referentialsStore.fetchSites({ page: 0, size: 200, sort: ['nom,asc'] })
      ])

      campagnesOptions.value = (campagnesData?.content || []).map(c => ({
        value: c.code,
        label: `${c.nom} (${c.code})`
      }))

      sitesOptions.value = (sitesData?.content || []).map(s => ({
        value: s.code,
        label: `${s.nom} (${s.code})`
      }))

      // Charger les coordinateurs de ville pour les sites sélectionnés
      await loadChefsSite()
    }

    const loadChefsSite = async () => {
      if (values.value.siteCode) {
        try {
          const coordinateursData = await referentialsStore.fetchCoordinateursVille({
            page: 0,
            size: 200,
            sort: ['nom,asc'],
            siteCode: values.value.siteCode
          })

          chefsSiteOptions.value = (coordinateursData?.content || []).map(c => ({
            value: c.code,
            label: `${c.nom} ${c.prenom} (${c.code})`
          }))
        } catch (error) {
          chefsSiteOptions.value = []
        }
      } else {
        chefsSiteOptions.value = []
      }
    }

    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.session
          if (props.session) {
            // Mode édition
            values.value = {
              code: props.session.code || '',
              nom: props.session.nom || '',
              campagneCode: props.session.campagneCode || '',
              siteCode: props.session.siteCode || '',
              chefSiteCode: props.session.chefSiteCode || props.session.chefSiteUsername || '',
              date: props.session.date || '',
              heureDebut: props.session.heureDebut || { hour: 8, minute: 0, second: 0, nano: 0 },
              heureFin: props.session.heureFin || { hour: 17, minute: 0, second: 0, nano: 0 },
              notes: props.session.notes || ''
            }
          } else {
            // Mode création
            values.value = {
              code: '',
              nom: '',
              campagneCode: '',
              siteCode: '',
              chefSiteCode: '',
              date: new Date().toISOString().split('T')[0],
              heureDebut: { hour: 8, minute: 0, second: 0, nano: 0 },
              heureFin: { hour: 17, minute: 0, second: 0, nano: 0 },
              notes: ''
            }
          }
          errors.value = {}
        }
      }
    )

    // Recharger les chefs de site quand le site change
    watch(
      () => values.value.siteCode,
      () => {
        values.value.chefSiteCode = ''
        loadChefsSite()
      }
    )

    const onSubmit = async () => {
      errors.value = {}

      // Validation Zod
      const parsed = schema.safeParse(values.value)
      if (!parsed.success) {
        errors.value = Object.fromEntries(parsed.error.issues.map(i => [i.path[0], i.message]))
        return
      }

      // Validation des heures
      if (timeError.value) {
        return
      }

      submitting.value = true
      try {
        if (isEdit.value) {
          await sessionsStore.updateSession(parsed.data.code, parsed.data)
          toast.success('Session mise à jour')
        } else {
          await sessionsStore.createSession(parsed.data)
          toast.success('Session créée')
        }
        emit('saved')
        emit('close')
      } catch (error) {
        toast.error('Erreur lors de la sauvegarde')
        console.error('Erreur session:', error)
      } finally {
        submitting.value = false
      }
    }

    onMounted(loadOptions)

    return {
      values,
      errors,
      submitting,
      isEdit,
      campagnesOptions,
      sitesOptions,
      chefsSiteOptions,
      timeError,
      onSubmit
    }
  }
}
</script>
