<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{
      isEdit ? 'Modifier la sous-préfecture' : 'Nouvelle sous-préfecture'
    }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Code" v-model="values.code" :error="errors.code" :disabled="isEdit" />
      <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
      <AppInput
        label="Préfecture (code)"
        v-model="values.prefectureCode"
        :error="errors.prefectureCode"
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
import { ref, watch } from 'vue'
import { z } from 'zod'
import { useReferentialsStore } from '@/stores/referentials'
import { useToast } from 'vue-toastification'

const schema = z.object({
  code: z.string().min(1, 'Code requis'),
  nom: z.string().min(2, 'Nom requis'),
  prefectureCode: z.string().min(1, 'Préfecture requise')
})

export default {
  name: 'ModalSousPrefecture',
  components: { AppDialog, AppButton, AppInput },
  props: {
    open: { type: Boolean, default: false },
    sousPrefecture: { type: Object, default: null }
  },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const store = useReferentialsStore()
    const values = ref({ code: '', nom: '', prefectureCode: '' })
    const errors = ref({})
    const submitting = ref(false)
    const isEdit = ref(false)

    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.sousPrefecture
          values.value = props.sousPrefecture
            ? {
                code: props.sousPrefecture.code || '',
                nom: props.sousPrefecture.nom || '',
                prefectureCode: props.sousPrefecture.prefectureCode || ''
              }
            : { code: '', nom: '', prefectureCode: '' }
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
          await store.updateSousPrefecture(parsed.data.code, parsed.data)
          toast.success('Sous-préfecture mise à jour')
        } else {
          await store.createSousPrefecture(parsed.data)
          toast.success('Sous-préfecture créée')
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
