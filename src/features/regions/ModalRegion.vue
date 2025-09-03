<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier la région' : 'Nouvelle région' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Code" v-model="values.code" :error="errors.code" :disabled="isEdit" />
      <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
      <AppSelect
        label="Pays"
        v-model="values.paysCodeISO"
        :error="errors.paysCodeISO"
        :options="paysOptions"
      />
    </form>
    <template #actions>
      <AppButton @click="$emit('close')">Annuler</AppButton>
      <AppButton :disabled="submitting" type="submit" @click="onSubmit">{{
        isEdit ? 'Enregistrer' : 'Créer'
      }}</AppButton>
    </template>
  </AppDialog>
</template>

<script>
import AppDialog from '@/components/ui/AppDialog.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import { ref, watch, onMounted } from 'vue'
import { z } from 'zod'
import { useReferentialsStore } from '@/stores/referentials'
import { useToast } from 'vue-toastification'

const schema = z.object({
  code: z.string().min(1, 'Code requis'),
  nom: z.string().min(2, 'Nom requis'),
  paysCodeISO: z.string().min(1, 'Pays requis')
})

export default {
  name: 'ModalRegion',
  components: { AppDialog, AppButton, AppInput, AppSelect },
  props: {
    open: { type: Boolean, default: false },
    region: { type: Object, default: null }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const store = useReferentialsStore()
    const values = ref({ code: '', nom: '', paysCodeISO: '' })
    const errors = ref({})
    const submitting = ref(false)
    const isEdit = ref(false)
    const paysOptions = ref([])

    const loadPays = async () => {
      const data = await store.fetchPays({ page: 0, size: 200, sort: ['nom,asc'] })
      paysOptions.value = (data?.content || []).map(p => ({
        value: p.codeISO,
        label: `${p.nom} (${p.codeISO})`
      }))
    }

    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.region
          values.value = props.region
            ? {
                code: props.region.code || '',
                nom: props.region.nom || '',
                paysCodeISO: props.region.paysCodeISO || ''
              }
            : { code: '', nom: '', paysCodeISO: '' }
          errors.value = {}
        }
      }
    )

    const onSubmit = async () => {
      errors.value = {}
      const parsed = schema.safeParse(values.value)
      if (!parsed.success) {
        errors.value = Object.fromEntries(parsed.error.issues.map(i => [i.path[0], i.message]))
        return
      }
      submitting.value = true
      try {
        if (isEdit.value) {
          await store.updateRegion(parsed.data.code, parsed.data)
          toast.success('Région mise à jour')
        } else {
          await store.createRegion(parsed.data)
          toast.success('Région créée')
        }
        emit('saved')
        emit('close')
      } finally {
        submitting.value = false
      }
    }

    onMounted(loadPays)

    return { values, errors, submitting, isEdit, paysOptions, onSubmit }
  }
}
</script>
