<template>
  <div class="p-4">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-semibold">Enrôlement {{ enrolement?.numeroTicket || '' }}</h1>
      </div>
      <div class="flex gap-2 items-center">
        <span :class="statusClass(enrolement?.statut)" class="px-2 py-1 rounded text-xs">{{
          enrolement?.statut
        }}</span>
        <AppButton variant="secondary" @click="$router.go(-1)">Retour</AppButton>
      </div>
    </div>

    <div v-if="loading"><SkeletonRow :columns="1" /></div>
    <div v-else-if="enrolement" class="space-y-6">
      <!-- KPI session associée -->
      <div v-if="sessionInfo" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AppCard>
          <template #header>
            <span class="text-sm text-gray-500">Session</span>
          </template>
          <div class="text-lg font-semibold">{{ sessionInfo.nom }}</div>
        </AppCard>
        <AppCard>
          <template #header>
            <span class="text-sm text-gray-500">Total enrôlés</span>
          </template>
          <div class="text-2xl font-bold text-blue-600">{{ sessionKpis.totalEnroles || 0 }}</div>
        </AppCard>
        <AppCard>
          <template #header>
            <span class="text-sm text-gray-500">Aujourd'hui</span>
          </template>
          <div class="text-2xl font-bold text-green-600">{{ sessionKpis.aujourdhui || 0 }}</div>
        </AppCard>
      </div>
      <!-- Informations principales -->
      <AppCard>
        <template #header>
          <h2 class="text-lg font-medium">Informations</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div class="text-sm text-gray-500">Ticket</div>
            <div class="font-mono">{{ enrolement.numeroTicket }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Date création</div>
            <div>{{ formatDate(enrolement.dateCreation) }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Statut</div>
            <div>
              <span :class="statusClass(enrolement.statut)" class="px-2 py-1 rounded text-xs">{{
                enrolement.statut
              }}</span>
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Site</div>
            <div>{{ enrolement.siteNom }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Station</div>
            <div>{{ enrolement.stationNom || '-' }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500">Opérateur</div>
            <div>
              {{ enrolement.operateurNom }}
              <span class="font-mono">({{ enrolement.operateurUsername }})</span>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- Timeline des actions -->
      <AppCard v-if="Array.isArray(enrolement.historique) && enrolement.historique.length">
        <template #header>
          <h2 class="text-lg font-medium">Historique des actions</h2>
        </template>
        <ul class="relative border-s border-gray-200 ps-6">
          <li v-for="(log, i) in enrolement.historique" :key="i" class="mb-4">
            <span class="absolute -start-2 top-1.5 w-3 h-3 rounded-full bg-blue-500"></span>
            <div class="text-sm text-gray-500">{{ formatDate(log.date) }}</div>
            <div class="font-medium">{{ log.action }}</div>
            <div class="text-sm text-gray-600" v-if="log.details">{{ log.details }}</div>
            <div class="text-xs text-gray-400" v-if="log.user">par {{ log.user }}</div>
          </li>
        </ul>
      </AppCard>

      <!-- Mise à jour empreintes -->
      <AppCard>
        <template #header>
          <h2 class="text-lg font-medium">Empreintes</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <AppInput
            label="Nombre d'empreintes"
            type="number"
            min="0"
            v-model.number="empreintes.nombre"
          />
          <AppInput
            label="Qualité moyenne"
            type="number"
            step="0.1"
            min="0"
            max="100"
            v-model.number="empreintes.qualite"
          />
          <AppButton :disabled="updating" @click="onUpdateEmpreintes">Mettre à jour</AppButton>
        </div>
      </AppCard>

      <!-- Statistiques de qualité -->
      <AppCard v-if="empreintesStore.qualityStats">
        <template #header>
          <h2 class="text-lg font-medium">Statistiques de qualité</h2>
        </template>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">
              {{ empreintesStore.qualityStats.excellente }}
            </div>
            <div class="text-sm text-gray-500">Excellente</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">
              {{ empreintesStore.qualityStats.bonne }}
            </div>
            <div class="text-sm text-gray-500">Bonne</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-yellow-600">
              {{ empreintesStore.qualityStats.moyenne }}
            </div>
            <div class="text-sm text-gray-500">Moyenne</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-orange-600">
              {{ empreintesStore.qualityStats.faible }}
            </div>
            <div class="text-sm text-gray-500">Faible</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-red-600">
              {{ empreintesStore.qualityStats.insuffisante }}
            </div>
            <div class="text-sm text-gray-500">Insuffisante</div>
          </div>
        </div>
        <div class="mt-4 text-center">
          <div class="text-lg font-semibold">
            Qualité moyenne: {{ empreintesStore.qualityStats.moyenne }}%
          </div>
        </div>
      </AppCard>

      <!-- État des empreintes -->
      <AppCard v-if="empreintesStore.captureStatus">
        <template #header>
          <h2 class="text-lg font-medium">État des empreintes</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-medium text-green-600 mb-2">
              Capturées ({{ empreintesStore.captureStatus.captures.length }})
            </h3>
            <div class="space-y-1">
              <div
                v-for="doigt in empreintesStore.captureStatus.captures"
                :key="doigt"
                class="text-sm"
              >
                <span
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"
                >
                  {{ getFingerLabel(doigt) }}
                </span>
              </div>
            </div>
          </div>
          <div>
            <h3 class="font-medium text-red-600 mb-2">
              Manquantes ({{ empreintesStore.captureStatus.manquants.length }})
            </h3>
            <div class="space-y-1">
              <div
                v-for="doigt in empreintesStore.captureStatus.manquants"
                :key="doigt"
                class="text-sm"
              >
                <span
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800"
                >
                  {{ getFingerLabel(doigt) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- Liste des empreintes -->
      <AppCard v-if="empreintesStore.empreintes.length > 0">
        <template #header>
          <h2 class="text-lg font-medium">Empreintes capturées</h2>
        </template>
        <div class="space-y-4">
          <div
            v-for="empreinte in empreintesStore.empreintes"
            :key="empreinte.code"
            class="border rounded-lg p-4"
          >
            <div class="flex items-center justify-between">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-2">
                  <h3 class="font-medium">{{ getFingerLabel(empreinte.finger) }}</h3>
                  <span
                    :class="getQualityColor(empreinte.quality)"
                    class="px-2 py-1 rounded text-xs"
                  >
                    {{ empreinte.quality }}
                  </span>
                  <span class="text-sm text-gray-500">Score: {{ empreinte.qualityScore }}%</span>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                  <div>
                    <span class="font-medium">Taille:</span>
                    {{ formatFileSize(empreinte.templateSize) }}
                  </div>
                  <div>
                    <span class="font-medium">Résolution:</span> {{ empreinte.resolution }} DPI
                  </div>
                  <div>
                    <span class="font-medium">Capturé:</span>
                    {{ formatCaptureTime(empreinte.captureTime) }}
                  </div>
                  <div><span class="font-medium">Méthode:</span> {{ empreinte.captureMethod }}</div>
                </div>
                <div v-if="empreinte.comments" class="mt-2 text-sm text-gray-600">
                  <span class="font-medium">Commentaires:</span> {{ empreinte.comments }}
                </div>
              </div>
              <div class="flex gap-2 ml-4">
                <AppButton
                  v-if="empreinte.imageData"
                  variant="secondary"
                  size="sm"
                  @click="onDownloadImage(empreinte.imageData)"
                >
                  Télécharger
                </AppButton>
                <AppButton variant="danger" size="sm" @click="onDeleteEmpreinte(empreinte.code)">
                  Supprimer
                </AppButton>
              </div>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- Actions d'état -->
      <AppCard>
        <template #header>
          <h2 class="text-lg font-medium">Actions</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="flex gap-2">
            <AppButton :disabled="submitting" @click="onTerminer" v-if="canTerminer"
              >Terminer</AppButton
            >
            <AppButton
              :disabled="submitting"
              variant="secondary"
              @click="showAnnuler = true"
              v-if="canAnnuler"
              >Annuler</AppButton
            >
            <AppButton
              :disabled="submitting"
              variant="danger"
              @click="showEchec = true"
              v-if="canEchec"
              >Échec</AppButton
            >
          </div>
          <div class="flex gap-2">
            <AppButton :disabled="submitting" variant="success" @click="onValider" v-if="canValider"
              >Valider</AppButton
            >
            <div class="flex gap-2" v-if="canRejeter">
              <AppInput placeholder="Raison du rejet" v-model="raisonRejet" />
              <AppButton :disabled="submitting || !raisonRejet" variant="warning" @click="onRejeter"
                >Rejeter</AppButton
              >
            </div>
          </div>
        </div>
      </AppCard>

      <!-- AFIS -->
      <AppCard>
        <template #header>
          <h2 class="text-lg font-medium">AFIS</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div class="space-y-2">
            <div class="text-sm font-medium">Valider ZIP</div>
            <input type="file" @change="onSelectZip($event, 'validate')" accept=".zip" />
            <AppButton :disabled="!zipValidate" @click="onAfisValidate">Valider ZIP</AppButton>
          </div>
          <div class="space-y-2">
            <div class="text-sm font-medium">Uploader vers AFIS</div>
            <input type="file" @change="onSelectZip($event, 'upload')" accept=".zip" />
            <AppButton :disabled="!zipUpload" @click="onAfisUpload">Envoyer</AppButton>
          </div>
          <div class="space-y-2">
            <div class="text-sm font-medium">Identifier 1:N</div>
            <select class="input" v-model="doigt">
              <option value="POUCE_DROIT">Pouce droit</option>
              <option value="POUCE_GAUCHE">Pouce gauche</option>
              <option value="INDEX_DROIT">Index droit</option>
              <option value="INDEX_GAUCHE">Index gauche</option>
            </select>
            <input
              type="file"
              @change="onSelectFingerImage"
              accept="image/png,image/jpg,image/jpeg"
            />
            <AppButton :disabled="!fingerImage" @click="onAfisIdentify">Identifier</AppButton>
          </div>
        </div>
      </AppCard>

      <!-- Actions session -->
      <AppCard v-if="sessionInfo">
        <template #header>
          <h2 class="text-lg font-medium">Session associée</h2>
        </template>
        <div class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <AppButton @click="goToSession">Voir la session</AppButton>
            <AppButton variant="secondary" @click="checkSessionStartable"
              >Vérifier démarrage possible</AppButton
            >
          </div>

          <!-- Actions de contrôle session -->
          <div v-if="sessionInfo.statut" class="border-t pt-4">
            <div class="text-sm text-gray-600 mb-3">
              Contrôle de session ({{ sessionInfo.statut }})
            </div>
            <div class="flex flex-wrap gap-2">
              <AppButton
                v-if="sessionInfo.statut === 'PLANIFIEE'"
                :disabled="submitting"
                variant="success"
                @click="onStartSession"
              >
                Démarrer
              </AppButton>
              <AppButton
                v-if="sessionInfo.statut === 'EN_COURS'"
                :disabled="submitting"
                variant="warning"
                @click="onSuspendSession"
              >
                Suspendre
              </AppButton>
              <AppButton
                v-if="sessionInfo.statut === 'SUSPENDUE'"
                :disabled="submitting"
                variant="success"
                @click="onResumeSession"
              >
                Reprendre
              </AppButton>
              <AppButton
                v-if="['EN_COURS', 'SUSPENDUE'].includes(sessionInfo.statut)"
                :disabled="submitting"
                variant="danger"
                @click="onStopSession"
              >
                Arrêter
              </AppButton>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- Modales simples -->
      <AppDialog :open="showAnnuler" @close="showAnnuler = false">
        <template #title>Annuler l'enrôlement</template>
        <div class="grid gap-3">
          <AppInput label="Raison" v-model="raisonAnnulation" />
        </div>
        <template #actions>
          <AppButton @click="showAnnuler = false">Fermer</AppButton>
          <AppButton :disabled="submitting || !raisonAnnulation" @click="onAnnuler"
            >Annuler</AppButton
          >
        </template>
      </AppDialog>

      <AppDialog :open="showEchec" @close="showEchec = false">
        <template #title>Marquer en échec</template>
        <div class="grid gap-3">
          <AppInput label="Raison" v-model="echec.raison" />
          <AppInput label="Détails" v-model="echec.details" />
        </div>
        <template #actions>
          <AppButton @click="showEchec = false">Fermer</AppButton>
          <AppButton :disabled="submitting || !echec.raison" variant="danger" @click="onEchec"
            >Confirmer</AppButton
          >
        </template>
      </AppDialog>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useEnrolementsStore } from '@/stores/enrolements'
import { useSessionsStore } from '@/stores/sessions'
import { useEmpreintesStore } from '@/stores/empreintes'
import { statusBadgeClass } from '@/api/enrolements'
import {
  getFingerLabel,
  getQualityColor,
  formatFileSize,
  formatCaptureTime
} from '@/api/empreintes'
import { useToast } from 'vue-toastification'

const formatDate = d => (d ? new Date(d).toLocaleString('fr-FR') : '-')

export default {
  name: 'EnrolementDetailPage',
  components: { AppCard, AppButton, AppInput, AppDialog, SkeletonRow },
  setup() {
    const route = useRoute()
    const store = useEnrolementsStore()
    const sessionsStore = useSessionsStore()
    const empreintesStore = useEmpreintesStore()
    const toast = useToast()

    const loading = store.loading
    const enrolement = computed(() => store.current)

    const submitting = ref(false)
    const updating = ref(false)
    const sessionInfo = ref(null)
    const sessionKpis = ref({})

    // Empreintes form
    const empreintes = ref({ nombre: 0, qualite: 0 })

    // Actions state
    const showAnnuler = ref(false)
    const raisonAnnulation = ref('')
    const showEchec = ref(false)
    const echec = ref({ raison: '', details: '' })
    const raisonRejet = ref('')

    // AFIS
    const zipValidate = ref(null)
    const zipUpload = ref(null)
    const doigt = ref('POUCE_DROIT')
    const fingerImage = ref(null)

    const statusClass = s => statusBadgeClass(s)

    const load = async () => {
      await store.fetchByTicket(route.params.numeroTicket)
      if (enrolement.value) {
        empreintes.value.nombre = enrolement.value.nombreEmpreintes || 0
        empreintes.value.qualite = enrolement.value.qualiteMoyenne || 0
        try {
          await sessionsStore.fetchSession(enrolement.value.sessionCode)
          const stats = await sessionsStore.fetchSessionStats(enrolement.value.sessionCode)
          sessionInfo.value = sessionsStore.currentSession
          sessionKpis.value = stats || {}
        } catch (e) {
          sessionInfo.value = null
          sessionKpis.value = {}
        }

        // Charger les données d'empreintes
        try {
          await empreintesStore.loadEnrollmentData(enrolement.value.code)
        } catch (e) {
          console.warn('Erreur lors du chargement des empreintes:', e)
        }
      }
    }

    // Permissions simples selon statut
    const canTerminer = computed(() => enrolement.value?.statut === 'EN_COURS')
    const canAnnuler = computed(() => enrolement.value?.statut === 'EN_COURS')
    const canEchec = computed(() => enrolement.value?.statut === 'EN_COURS')
    const canValider = computed(() => enrolement.value?.statut === 'EN_ATTENTE_VALIDATION')
    const canRejeter = computed(() => enrolement.value?.statut === 'EN_ATTENTE_VALIDATION')

    const onUpdateEmpreintes = async () => {
      try {
        updating.value = true
        await store.updateEmpreintes(enrolement.value.code, {
          nombreEmpreintes: empreintes.value.nombre,
          qualiteMoyenne: empreintes.value.qualite
        })
        toast.success('Empreintes mises à jour')
        await load()
      } finally {
        updating.value = false
      }
    }

    const onTerminer = async () => {
      try {
        submitting.value = true
        await store.terminer(enrolement.value.code, {
          commentaire: '',
          dateTerminaison: new Date().toISOString()
        })
        toast.success('Enrôlement terminé')
        await load()
      } finally {
        submitting.value = false
      }
    }

    const onAnnuler = async () => {
      try {
        submitting.value = true
        await store.annuler(enrolement.value.code, raisonAnnulation.value)
        toast.success('Enrôlement annulé')
        showAnnuler.value = false
        await load()
      } finally {
        submitting.value = false
      }
    }

    const onEchec = async () => {
      try {
        submitting.value = true
        await store.marquerEchec(enrolement.value.code, {
          raisonEchec: echec.value.raison,
          details: echec.value.details,
          dateEchec: new Date().toISOString()
        })
        toast.success('Enrôlement marqué en échec')
        showEchec.value = false
        await load()
      } finally {
        submitting.value = false
      }
    }

    const onValider = async () => {
      try {
        submitting.value = true
        await store.valider(enrolement.value.numeroTicket)
        toast.success('Enrôlement validé')
        await load()
      } finally {
        submitting.value = false
      }
    }

    const onRejeter = async () => {
      try {
        submitting.value = true
        await store.rejeter(enrolement.value.numeroTicket, raisonRejet.value)
        toast.success('Enrôlement rejeté')
        raisonRejet.value = ''
        await load()
      } finally {
        submitting.value = false
      }
    }

    const onSelectZip = (e, target) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (target === 'validate') zipValidate.value = file
      if (target === 'upload') zipUpload.value = file
    }

    const onAfisValidate = async () => {
      if (!zipValidate.value) return
      await store.afisValidate(zipValidate.value)
      toast.success('ZIP validé')
      zipValidate.value = null
    }

    const onAfisUpload = async () => {
      if (!zipUpload.value) return
      const identite = { nuid: enrolement.value.nuid, sessionCode: enrolement.value.sessionCode }
      await store.afisUpload(identite, zipUpload.value)
      toast.success('Empreintes envoyées')
      zipUpload.value = null
    }

    const onSelectFingerImage = e => {
      const f = e.target.files?.[0]
      fingerImage.value = f || null
    }

    const onAfisIdentify = async () => {
      if (!fingerImage.value) return
      await store.afisIdentifier({
        doigt: doigt.value,
        niudUser: enrolement.value.operateurUsername || 'unknown',
        fingerImage: fingerImage.value
      })
      toast.success("Requête d'identification envoyée")
      fingerImage.value = null
    }

    // Actions session
    const goToSession = () => {
      if (enrolement.value?.sessionCode) {
        window.location.href = `/sessions/${encodeURIComponent(enrolement.value.sessionCode)}`
      }
    }

    const checkSessionStartable = async () => {
      if (!enrolement.value?.sessionCode) return
      const ok = await sessionsStore.canStartSession(enrolement.value.sessionCode)
      toast[ok ? 'success' : 'warning'](ok ? 'Session démarrable' : 'Session non démarrable')
    }

    const onStartSession = async () => {
      if (!enrolement.value?.sessionCode) return
      try {
        submitting.value = true
        await sessionsStore.startSession(enrolement.value.sessionCode)
        toast.success('Session démarrée')
        await load()
      } catch (e) {
        toast.error('Erreur lors du démarrage')
      } finally {
        submitting.value = false
      }
    }

    const onStopSession = async () => {
      if (!enrolement.value?.sessionCode) return
      try {
        submitting.value = true
        await sessionsStore.stopSession(enrolement.value.sessionCode)
        toast.success('Session arrêtée')
        await load()
      } catch (e) {
        toast.error("Erreur lors de l'arrêt")
      } finally {
        submitting.value = false
      }
    }

    const onSuspendSession = async () => {
      if (!enrolement.value?.sessionCode) return
      try {
        submitting.value = true
        await sessionsStore.suspendSession(enrolement.value.sessionCode)
        toast.success('Session suspendue')
        await load()
      } catch (e) {
        toast.error('Erreur lors de la suspension')
      } finally {
        submitting.value = false
      }
    }

    const onResumeSession = async () => {
      if (!enrolement.value?.sessionCode) return
      try {
        submitting.value = true
        await sessionsStore.resumeSession(enrolement.value.sessionCode)
        toast.success('Session reprise')
        await load()
      } catch (e) {
        toast.error('Erreur lors de la reprise')
      } finally {
        submitting.value = false
      }
    }

    // Actions empreintes
    const onDeleteEmpreinte = async empreinteCode => {
      if (!confirm('Êtes-vous sûr de vouloir supprimer cette empreinte ?')) return
      try {
        submitting.value = true
        await empreintesStore.deleteEmpreinte(empreinteCode)
        toast.success('Empreinte supprimée')
        await load()
      } catch (e) {
        toast.error('Erreur lors de la suppression')
      } finally {
        submitting.value = false
      }
    }

    const onDownloadImage = async filename => {
      try {
        const blob = await empreintesStore.downloadImage(filename)
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success('Image téléchargée')
      } catch (e) {
        toast.error('Erreur lors du téléchargement')
      }
    }

    onMounted(load)

    return {
      loading,
      enrolement,
      formatDate,
      statusClass,
      empreintes,
      updating,
      onUpdateEmpreintes,
      canTerminer,
      canAnnuler,
      canEchec,
      canValider,
      canRejeter,
      onTerminer,
      onAnnuler,
      onEchec,
      onValider,
      onRejeter,
      showAnnuler,
      raisonAnnulation,
      showEchec,
      echec,
      raisonRejet,
      zipValidate,
      zipUpload,
      doigt,
      fingerImage,
      onSelectZip,
      onAfisValidate,
      onAfisUpload,
      onSelectFingerImage,
      onAfisIdentify,
      // KPIs session
      sessionInfo,
      sessionKpis,
      // Actions session
      goToSession,
      checkSessionStartable,
      onStartSession,
      onStopSession,
      onSuspendSession,
      onResumeSession,
      // Actions empreintes
      onDeleteEmpreinte,
      onDownloadImage,
      // Store empreintes
      empreintesStore,
      // Utils empreintes
      getFingerLabel,
      getQualityColor,
      formatFileSize,
      formatCaptureTime
    }
  }
}
</script>
