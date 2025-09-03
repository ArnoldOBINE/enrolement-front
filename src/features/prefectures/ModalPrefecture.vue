<template>
  <AppDialog :open="open" @close="$emit('close')">
    <template #title>{{ isEdit ? 'Modifier la préfecture' : 'Nouvelle préfecture' }}</template>
    <div class="grid gap-3">
      <AppInput label="Code" v-model="form.code" :disabled="isEdit" />
      <AppInput label="Nom" v-model="form.nom" />
      <AppInput label="Code région" v-model="form.regionCode" />
    </div>
    <template #actions>
      <AppButton variant="secondary" @click="$emit('close')">Annuler</AppButton>
      <AppButton :disabled="submitting || !form.code || !form.nom" @click="onSave"
        >Enregistrer</AppButton
      >
    </template>
  </AppDialog>
</template>

<script>
import { computed, ref, watch } from 'vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { useReferentialsStore } from '@/stores/referentials'
import { useToast } from 'vue-toastification'

export default {
  name: 'ModalPrefecture',
  components: { AppDialog, AppButton, AppInput },
  props: { open: { type: Boolean, default: false }, prefecture: { type: Object, default: null } },
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const store = useReferentialsStore()
    const toast = useToast()
    const submitting = ref(false)
    const form = ref({ code: '', nom: '', regionCode: '' })
    const isEdit = computed(() => !!props.prefecture)

    watch(
      () => props.prefecture,
      p => {
        form.value = p
          ? { code: p.code || '', nom: p.nom || '', regionCode: p.regionCode || '' }
          : { code: '', nom: '', regionCode: '' }
      },
      { immediate: true }
    )

    const onSave = async () => {
      try {
        submitting.value = true
        if (isEdit.value) {
          await store.updatePrefecture(form.value.code, {
            nom: form.value.nom,
            regionCode: form.value.regionCode
          })
        } else {
          await store.createPrefecture({ ...form.value })
        }
        toast.success('Préfecture enregistrée')
        emit('saved')
        emit('close')
      } catch (e) {
        toast.error('Sauvegarde impossible')
      } finally {
        submitting.value = false
      }
    }

    return { form, isEdit, submitting, onSave }
  }
}
</script>
