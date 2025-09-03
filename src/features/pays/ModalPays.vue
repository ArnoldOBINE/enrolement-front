<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier le pays' : 'Nouveau pays' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput
        label="Code ISO"
        v-model="values.codeISO"
        :error="errors.codeISO"
        :disabled="isEdit"
      />
      <AppInput label="Alpha3" v-model="values.codeAlpha3" :error="errors.codeAlpha3" />
      <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
      <AppInput label="Continent" v-model="values.continent" />
      <AppInput label="Capitale" v-model="values.capitale" />
      <AppInput label="Devise" v-model="values.devise" />
      <AppInput label="Indicatif" v-model="values.indicatifTelephonique" />
      <AppInput label="Nationalité" v-model="values.nationalite" />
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
import { useReferentialsStore } from '@/stores/referentials'
import { useToast } from 'vue-toastification'

const createSchema = z.object({
  codeISO: z.string().min(2, 'Code ISO requis'),
  codeAlpha3: z.string().min(2).optional(),
  nom: z.string().min(2, 'Nom requis'),
  continent: z.string().optional(),
  capitale: z.string().optional(),
  devise: z.string().optional(),
  indicatifTelephonique: z.string().optional(),
  nationalite: z.string().optional()
})
const editSchema = createSchema

export default {
  name: 'ModalPays',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false }, pays: { type: Object, default: null } },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const store = useReferentialsStore()
    const values = ref({
      codeISO: '',
      codeAlpha3: '',
      nom: '',
      continent: '',
      capitale: '',
      devise: '',
      indicatifTelephonique: '',
      nationalite: ''
    })
    const errors = ref({})
    const submitting = ref(false)

    const isEdit = ref(false)
    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.pays
          values.value = props.pays
            ? {
                codeISO: props.pays.codeISO || '',
                codeAlpha3: props.pays.codeAlpha3 || '',
                nom: props.pays.nom || '',
                continent: props.pays.continent || '',
                capitale: props.pays.capitale || '',
                devise: props.pays.devise || '',
                indicatifTelephonique:
                  props.pays.indicatif || props.pays.indicatifTelephonique || '',
                nationalite: props.pays.nationalite || ''
              }
            : {
                codeISO: '',
                codeAlpha3: '',
                nom: '',
                continent: '',
                capitale: '',
                devise: '',
                indicatifTelephonique: '',
                nationalite: ''
              }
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
          await store.updatePays(parsed.data.codeISO, parsed.data)
          toast.success('Pays mis à jour')
        } else {
          await store.createPays(parsed.data)
          toast.success('Pays créé')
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
