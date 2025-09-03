<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier la ville' : 'Nouvelle ville' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Code" v-model="values.code" :error="errors.code" :disabled="isEdit" />
      <AppInput label="Nom" v-model="values.nom" :error="errors.nom" />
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
  code: z.string().min(1, 'Code requis'),
  nom: z.string().min(2, 'Nom requis')
})
const editSchema = z.object({ code: z.string().min(1), nom: z.string().min(2, 'Nom requis') })

export default {
  name: 'ModalVille',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false }, ville: { type: Object, default: null } },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const store = useReferentialsStore()
    const values = ref({ code: '', nom: '' })
    const errors = ref({})
    const submitting = ref(false)

    const isEdit = ref(false)
    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.ville
          values.value = props.ville
            ? { code: props.ville.code, nom: props.ville.nom || props.ville.name || '' }
            : { code: '', nom: '' }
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
          await store.updateVille(parsed.data.code, { nom: parsed.data.nom })
          toast.success('Ville mise à jour')
        } else {
          await store.createVille(parsed.data)
          toast.success('Ville créée')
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
