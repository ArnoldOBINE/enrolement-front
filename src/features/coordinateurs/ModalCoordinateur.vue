<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier coordinateur' : 'Nouveau coordinateur' }}</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Utilisateur (code)" v-model="values.userCode" :error="errors.userCode" />
      <AppInput label="Ville (code)" v-model="values.villeCode" :error="errors.villeCode" />
      <label class="flex items-center gap-2">
        <input type="checkbox" v-model="values.active" /> Actif
      </label>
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
import { createCoordinateur, updateCoordinateur } from '@/services/coordinateursService'
import { useToast } from 'vue-toastification'

const schema = z.object({
  userCode: z.string().min(1, 'Requis'),
  villeCode: z.string().min(1, 'Requis'),
  active: z.boolean().optional().default(true)
})

export default {
  name: 'ModalCoordinateur',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false }, coordinateur: { type: Object, default: null } },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const toast = useToast()
    const values = ref({ userCode: '', villeCode: '', active: true })
    const errors = ref({})
    const submitting = ref(false)
    const isEdit = ref(false)

    watch(
      () => props.open,
      o => {
        if (o) {
          isEdit.value = !!props.coordinateur
          values.value = props.coordinateur
            ? {
                userCode: props.coordinateur.userCode || '',
                villeCode: props.coordinateur.villeCode || '',
                active: !!props.coordinateur.active
              }
            : { userCode: '', villeCode: '', active: true }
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
        if (isEdit.value && props.coordinateur?.code) {
          await updateCoordinateur(props.coordinateur.code, parsed.data)
          toast.success('Coordinateur mis à jour')
        } else {
          await createCoordinateur(parsed.data)
          toast.success('Coordinateur créé')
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
