<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>Nouvelle session</template>
    <form @submit.prevent="onSubmit" class="grid gap-3">
      <AppInput label="Nom de la session" v-model="values.name" :error="errors.name" />
      <AppInput
        label="Date de début"
        type="date"
        v-model="values.startDate"
        :error="errors.startDate"
      />
    </form>
    <template #actions>
      <AppButton @click="$emit('close')">Annuler</AppButton>
      <AppButton :disabled="submitting" type="submit" @click="onSubmit">Créer</AppButton>
    </template>
  </AppDialog>
</template>

<script>
import AppDialog from '@/components/ui/AppDialog.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { useToast } from 'vue-toastification'
import { ref } from 'vue'
import { z } from 'zod'
import { createSession } from '@/services/sessionsService'

const schema = z.object({
  name: z.string().min(2, 'Nom requis'),
  startDate: z.string().min(1, 'Date de début requise')
})

export default {
  name: 'ModalCreateSession',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false } },
  emits: ['close', 'created'],
  setup(props, { emit }) {
    const toast = useToast()
    const values = ref({ name: '', startDate: '' })
    const errors = ref({})
    const submitting = ref(false)

    const onSubmit = async () => {
      errors.value = {}
      const parsed = schema.safeParse(values.value)
      if (!parsed.success) {
        errors.value = Object.fromEntries(parsed.error.issues.map(i => [i.path[0], i.message]))
        return
      }
      submitting.value = true
      try {
        await createSession(parsed.data)
        toast.success('Session créée')
        emit('created')
        emit('close')
      } finally {
        submitting.value = false
      }
    }

    return { values, errors, submitting, onSubmit }
  }
}
</script>
