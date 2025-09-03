<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier la campagne' : 'Nouvelle campagne' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Code" v-model="values.code" :error="errors.code" :disabled="isEdit" />
      <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
      <AppInput label="Date début" type="date" v-model="values.dateDebut" />
      <AppInput label="Date fin" type="date" v-model="values.dateFin" />
      <AppInput label="Objectif" v-model="values.objectif" />
      <AppInput label="Pays (code ISO)" v-model="values.paysCodeISO" />
      <AppInput label="Région (code)" v-model="values.regionCode" />
      <AppInput label="Préfecture (code)" v-model="values.prefectureCode" />
      <AppInput label="Sous-préfecture (code)" v-model="values.sousPrefectureCode" />
      <AppInput label="Ville (code)" v-model="values.villeCode" />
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
import { ref, watch } from 'vue'
import { z } from 'zod'
import { useCampagnesStore } from '@/stores/campagnes'
import { useToast } from 'vue-toastification'

const createSchema = z.object({
  code: z.string().min(1, 'Code requis'),
  nom: z.string().min(2, 'Nom requis'),
  dateDebut: z.string().optional(),
  dateFin: z.string().optional(),
  objectif: z.string().optional(),
  paysCodeISO: z.string().optional(),
  regionCode: z.string().optional(),
  prefectureCode: z.string().optional(),
  sousPrefectureCode: z.string().optional(),
  villeCode: z.string().optional()
})
const editSchema = createSchema

export default {
  name: 'ModalCampagne',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false }, campagne: { type: Object, default: null } },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const store = useCampagnesStore()
    const values = ref({
      code: '',
      nom: '',
      dateDebut: '',
      dateFin: '',
      objectif: '',
      paysCodeISO: '',
      regionCode: '',
      prefectureCode: '',
      sousPrefectureCode: '',
      villeCode: ''
    })
    const errors = ref({})
    const submitting = ref(false)
    const isEdit = ref(false)

    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.campagne
          values.value = props.campagne
            ? {
                code: props.campagne.code || '',
                nom: props.campagne.nom || '',
                dateDebut: props.campagne.dateDebut || '',
                dateFin: props.campagne.dateFin || '',
                objectif: props.campagne.objectif || '',
                paysCodeISO: props.campagne.paysCodeISO || '',
                regionCode: props.campagne.regionCode || '',
                prefectureCode: props.campagne.prefectureCode || '',
                sousPrefectureCode: props.campagne.sousPrefectureCode || '',
                villeCode: props.campagne.villeCode || ''
              }
            : values.value
          errors.value = {}
        }
      }
    )

    const onSubmit = async () => {
      errors.value = {}
      const schema = isEdit.value ? editSchema : createSchema
      const parsed = schema.safeParse(values.value)
      if (!parsed.success) {
        errors.value = Object.fromEntries(parsed.error.issues.map(i => [i.path[0], i.message]))
        return
      }
      submitting.value = true
      try {
        if (isEdit.value) {
          await store.updateCampagne(parsed.data.code, parsed.data)
          toast.success('Campagne mise à jour')
        } else {
          await store.createCampagne(parsed.data)
          toast.success('Campagne créée')
        }
        emit('saved')
        emit('close')
      } finally {
        submitting.value = false
      }
    }

    return { values, errors, submitting, isEdit, onSubmit }
  }
}
</script>
