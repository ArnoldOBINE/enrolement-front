# Guide de contribution

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+
- npm ou yarn
- Git
- Accès au repository

### Installation

```bash
# Fork et cloner le repository
git clone https://github.com/votre-username/enrolement-front.git
cd enrolement-front

# Installer les dépendances
npm install

# Configurer l'environnement
cp docs/environment-setup.md .env
# Éditer .env avec vos valeurs

# Démarrer le serveur de développement
npm run dev
```

## 🔧 Workflow de développement

### 1. Créer une branche

```bash
# Depuis main
git checkout main
git pull origin main

# Créer une nouvelle branche
git checkout -b feature/nom-de-la-fonctionnalite
# ou
git checkout -b fix/nom-du-bug
```

### 2. Développer

- Suivre les conventions de code
- Tester localement
- Commiter régulièrement avec des messages clairs

### 3. Pousser et créer une PR

```bash
git add .
git commit -m "feat: ajouter la fonctionnalité X"
git push origin feature/nom-de-la-fonctionnalite
```

Créer une Pull Request sur GitHub avec :

- Description claire des changements
- Tests effectués
- Screenshots si applicable

## 📝 Conventions de code

### Vue 3 - Composition API

```vue
<template>
  <div class="container">
    <h1>{{ title }}</h1>
    <AppButton @click="handleClick">Cliquer</AppButton>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'

export default {
  name: 'MonComposant',
  components: { AppButton },
  setup() {
    const title = ref('Mon titre')

    const computedValue = computed(() => title.value.toUpperCase())

    const handleClick = () => {
      console.log('Clic !')
    }

    onMounted(() => {
      console.log('Composant monté')
    })

    return {
      title,
      computedValue,
      handleClick
    }
  }
}
</script>
```

### Nommage

- **Composants** : PascalCase (`UserProfile.vue`)
- **Fichiers** : PascalCase pour composants, camelCase pour autres
- **Variables** : camelCase (`userName`, `isLoading`)
- **Constantes** : UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Fonctions** : camelCase (`fetchUserData`, `handleSubmit`)

### Structure des composants

```vue
<template>
  <!-- Template en premier -->
</template>

<script>
// Script en second
</script>

<style scoped>
/* Styles en dernier, avec scoped si possible */
</style>
```

### Imports

```javascript
// Ordre des imports
// 1. Imports Vue
import { ref, computed } from 'vue'

// 2. Imports tiers
import { z } from 'zod'
import { useToast } from 'vue-toastification'

// 3. Imports locaux (avec alias @)
import AppButton from '@/components/ui/AppButton.vue'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/utils/date'
```

## 🎨 Styles et CSS

### TailwindCSS

```vue
<template>
  <!-- Utiliser les classes Tailwind -->
  <div class="flex items-center justify-between p-4 bg-white rounded-lg shadow">
    <h2 class="text-xl font-semibold text-gray-900">Titre</h2>
    <button class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Action</button>
  </div>
</template>
```

### CSS personnalisé

```vue
<style scoped>
/* Préfixer avec le nom du composant */
.user-profile {
  /* Styles spécifiques */
}

.user-profile__header {
  /* BEM naming convention */
}

.user-profile__button--primary {
  /* Modificateur */
}
</style>
```

## 🔐 Gestion d'état avec Pinia

### Structure des stores

```javascript
// stores/user.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // State
  const user = ref(null)
  const loading = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!user.value)
  const userName = computed(() => user.value?.name || '')

  // Actions
  const fetchUser = async id => {
    loading.value = true
    try {
      const response = await api.getUser(id)
      user.value = response.data
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    loading,
    isAuthenticated,
    userName,
    fetchUser
  }
})
```

## 📱 Composants UI

### Créer un nouveau composant

```vue
<!-- src/components/ui/AppModal.vue -->
<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50">
      <!-- Overlay -->
      <div class="absolute inset-0 bg-black bg-opacity-50" @click="$emit('close')" />

      <!-- Modal -->
      <div class="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
          <!-- Header -->
          <div class="flex items-center justify-between p-4 border-b">
            <h3 class="text-lg font-medium">{{ title }}</h3>
            <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600">
              <XMarkIcon class="w-5 h-5" />
            </button>
          </div>

          <!-- Content -->
          <div class="p-4">
            <slot />
          </div>

          <!-- Footer -->
          <div class="flex justify-end gap-2 p-4 border-t">
            <slot name="actions">
              <AppButton @click="$emit('close')">Annuler</AppButton>
            </slot>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script>
import { XMarkIcon } from '@heroicons/vue/24/outline'
import AppButton from './AppButton.vue'

export default {
  name: 'AppModal',
  components: { XMarkIcon, AppButton },
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: '' }
  },
  emits: ['close']
}
</script>
```

## ✅ Tests

### Tests unitaires (à implémenter)

```javascript
// tests/unit/components/AppButton.spec.js
import { mount } from '@vue/test-utils'
import AppButton from '@/components/ui/AppButton.vue'

describe('AppButton', () => {
  it('renders correctly', () => {
    const wrapper = mount(AppButton, {
      props: { variant: 'primary' },
      slots: { default: 'Cliquer' }
    })

    expect(wrapper.text()).toContain('Cliquer')
    expect(wrapper.classes()).toContain('bg-blue-600')
  })
})
```

### Tests d'intégration

- Tester les interactions utilisateur
- Vérifier les appels API
- Tester la navigation

## 🚀 Performance

### Lazy loading

```javascript
// Router
const routes = [
  {
    path: '/dashboard',
    component: () => import('@/features/dashboard/DashboardPage.vue')
  }
]
```

### Optimisation des composants

```vue
<script>
// Utiliser defineAsyncComponent pour les composants lourds
import { defineAsyncComponent } from 'vue'

const HeavyComponent = defineAsyncComponent(() => import('./HeavyComponent.vue'))
</script>
```

## 🔍 Linting et formatage

### ESLint

```bash
# Vérifier le code
npm run lint

# Corriger automatiquement
npm run lint:fix
```

### Prettier

```bash
# Formater le code
npm run format
```

### Pre-commit hooks

Les hooks Git s'exécutent automatiquement :

- Linting avant commit
- Formatage automatique
- Vérifications de qualité

## 📚 Documentation

### Commenter le code

```javascript
/**
 * Récupère la liste des utilisateurs avec pagination
 * @param {Object} params - Paramètres de pagination
 * @param {number} params.page - Numéro de page (0-based)
 * @param {number} params.size - Taille de la page
 * @param {string[]} params.sort - Critères de tri
 * @returns {Promise<Object>} Données paginées
 */
async function fetchUsers({ page = 0, size = 10, sort = ['name,asc'] }) {
  // Implémentation...
}
```

### JSDoc pour les composants

```vue
<script>
/**
 * Composant de formulaire utilisateur
 * @component UserForm
 * @example
 * <UserForm
 *   :user="userData"
 *   @submit="handleSubmit"
 *   @cancel="handleCancel"
 * />
 */
export default {
  name: 'UserForm'
  // ...
}
</script>
```

## 🐛 Débogage

### Vue DevTools

- Installer l'extension Vue DevTools
- Inspecter l'état des composants
- Déboguer les stores Pinia

### Console et logs

```javascript
// Logs de développement
if (import.meta.env.DEV) {
  console.log('Données utilisateur:', userData)
}

// Logs d'erreur
console.error('Erreur lors du chargement:', error)
```

### Sentry

```javascript
// Capturer les erreurs
import * as Sentry from '@sentry/vue'

try {
  // Code qui peut échouer
} catch (error) {
  Sentry.captureException(error)
  throw error
}
```

## 🤝 Pull Requests

### Checklist avant PR

- [ ] Code linté et formaté
- [ ] Tests passent
- [ ] Documentation mise à jour
- [ ] Variables d'environnement documentées
- [ ] Screenshots ajoutés si UI modifiée

### Template de PR

```markdown
## Description

Brève description des changements

## Type de changement

- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Breaking change
- [ ] Documentation

## Tests

- [ ] Tests unitaires
- [ ] Tests d'intégration
- [ ] Tests manuels

## Screenshots

Ajouter des captures d'écran si applicable

## Checklist

- [ ] Mon code suit les conventions du projet
- [ ] J'ai testé mes changements
- [ ] J'ai mis à jour la documentation
```

## 📞 Support

### Questions et problèmes

1. **Documentation** : Vérifier ce guide et le README
2. **Issues GitHub** : Rechercher des problèmes similaires
3. **Discussions** : Utiliser les discussions GitHub
4. **Contact** : Contacter l'équipe de développement

### Ressources utiles

- [Vue 3 Documentation](https://vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [Vue Router Documentation](https://router.vuejs.org/)

---

**Merci de contribuer au projet ! 🎉**
