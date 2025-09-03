# Frontend Enrôlement - Vue 3 Application

Application frontend moderne et performante pour la gestion des enrôlements, construite avec Vue 3, Vite, et TailwindCSS.

## 🚀 Technologies

- **Vue 3** - Framework JavaScript progressif
- **Vite** - Build tool rapide et moderne
- **Pinia** - Gestion d'état intuitive
- **Vue Router** - Routing côté client
- **TailwindCSS** - Framework CSS utilitaire
- **Keycloak** - Authentification et autorisation
- **Axios** - Client HTTP avec intercepteurs
- **VeeValidate + Zod** - Validation de formulaires
- **Vue-Toastification** - Notifications utilisateur
- **Sentry** - Monitoring et observabilité

## 📋 Prérequis

- Node.js 18+
- npm ou yarn
- Accès au serveur Keycloak
- Backend API accessible

## 🛠️ Installation

```bash
# Cloner le repository
git clone <repository-url>
cd enrolement-front

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env
```

## ⚙️ Configuration

### Variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
# API Backend
VITE_API_BASE_URL=http://localhost:8000

# Keycloak
VITE_KEYCLOAK_ISSUER_URI=http://10.10.10.216:8080/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web

# Sentry (optionnel)
VITE_SENTRY_DSN=your-sentry-dsn
```

### Configuration Keycloak

Assurez-vous que votre client Keycloak est configuré avec :

- **Access Type**: `public`
- **Valid Redirect URIs**: `http://localhost:3000/*`
- **Web Origins**: `http://localhost:3000`

## 🚀 Scripts disponibles

```bash
# Développement
npm run dev          # Démarrer le serveur de développement
npm run build        # Build de production
npm run preview      # Prévisualiser le build de production

# Qualité de code
npm run lint         # Linter ESLint
npm run lint:fix     # Corriger automatiquement les erreurs de linting
npm run format       # Formater le code avec Prettier

# Génération API
npm run openapi:gen  # Générer les clients API depuis OpenAPI

# Préparation
npm run prepare      # Installer les hooks Git (Husky)
```

## 🏗️ Structure du projet

```
src/
├── api/                 # Clients API générés et modules
├── assets/              # Ressources statiques
├── components/          # Composants réutilisables
│   └── ui/             # Composants UI de base
├── constants/           # Constantes de l'application
├── features/            # Fonctionnalités par domaine
│   ├── auth/           # Authentification
│   ├── dashboard/      # Tableau de bord
│   ├── regions/        # Gestion des régions
│   ├── villes/         # Gestion des villes
│   ├── sites/          # Gestion des sites
│   ├── stations/       # Gestion des stations
│   ├── pays/           # Gestion des pays
│   ├── prefectures/    # Gestion des préfectures
│   ├── sousPrefectures/# Gestion des sous-préfectures
│   ├── campagnes/      # Gestion des campagnes
│   ├── coordinateurs/  # Coordinateurs de ville
│   └── enrolements/    # Gestion des enrôlements
├── layouts/             # Layouts de l'application
├── plugins/             # Plugins Vue
├── router/              # Configuration du routing
├── services/            # Services métier
├── stores/              # Stores Pinia
└── utils/               # Utilitaires
```

## 🔐 Authentification

L'application utilise Keycloak pour l'authentification avec :

- **Flow OIDC** : Authorization Code + PKCE
- **Gestion automatique des tokens** : Refresh automatique
- **Rôles et permissions** : Contrôle d'accès basé sur les rôles
- **Sécurité des routes** : Guards de navigation

### Rôles disponibles

- `SUPER_ADMIN` : Accès complet
- `ADMIN` : Administration générale
- `SUPERVISEUR_CAMPAGNE` : Gestion des campagnes
- `COORDONATEUR_VILLE` : Coordination par ville
- `ENROLEUR` : Enrôlement des personnes
- `OPERATEUR` : Opérations de base
- `CONSULTANT` : Consultation seule

## 📊 Fonctionnalités

### Référentiels

- **Pays** : CRUD complet avec recherche et pagination
- **Préfectures** : Gestion des préfectures par pays
- **Sous-Préfectures** : Gestion des sous-préfectures
- **Régions** : Gestion des régions avec statistiques
- **Villes** : Gestion des villes par région
- **Sites** : Gestion des sites d'enrôlement
- **Stations** : Gestion des stations par site

### Gestion

- **Campagnes** : Gestion des campagnes d'enrôlement
- **Coordinateurs** : Gestion des coordinateurs de ville
- **Enrôlements** : Suivi des enrôlements

### Dashboard

- **KPIs** : Indicateurs de performance
- **Statistiques** : Données agrégées
- **Rafraîchissement automatique** : Mise à jour en temps réel

## 🔧 Développement

### Composants UI

L'application fournit une bibliothèque de composants réutilisables :

- `AppButton` : Boutons avec variantes
- `AppInput` : Champs de saisie
- `AppSelect` : Sélecteurs
- `AppTable` : Tableaux avec pagination
- `AppDialog` : Modales et dialogues
- `AppCard` : Cartes d'information
- `AppToolbar` : Barres d'outils avec recherche
- `SkeletonRow` : Indicateurs de chargement

### Validation des formulaires

Utilisation de VeeValidate + Zod pour :

- Validation côté client
- Messages d'erreur personnalisés
- Schémas de validation réutilisables

### Gestion d'état

Pinia stores pour :

- **Auth** : État d'authentification
- **Referentials** : Données référentielles avec cache SWR
- **Campagnes** : Gestion des campagnes

## 🚀 Déploiement

### Build de production

```bash
npm run build
```

Les fichiers de production sont générés dans le dossier `dist/`.

### Variables d'environnement de production

Assurez-vous de configurer les variables d'environnement appropriées pour la production :

- URLs des APIs de production
- Configuration Keycloak de production
- DSN Sentry de production

## 📝 Scripts Git Hooks

Le projet utilise Husky pour exécuter automatiquement :

- **Pre-commit** : Linting et formatage automatique
- **Pre-push** : Vérifications de qualité

## 🐛 Débogage

### Mode développement

```bash
npm run dev
```

L'application est accessible sur `http://localhost:3000` avec :

- Hot reload automatique
- Vue DevTools
- Logs détaillés des requêtes API
- Validation des composants

### Monitoring

- **Sentry** : Suivi des erreurs en production
- **Logs** : Logs des requêtes API en développement
- **Vue DevTools** : Inspection de l'état et des composants

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

### Standards de code

- **ESLint** : Règles de linting strictes
- **Prettier** : Formatage automatique du code
- **Conventions Vue 3** : Composition API, script setup
- **Tests** : Tests unitaires et d'intégration (à implémenter)

## 📄 Licence

Ce projet est sous licence [MIT](LICENSE).

## 🆘 Support

Pour toute question ou problème :

1. Vérifier la documentation
2. Consulter les issues GitHub
3. Contacter l'équipe de développement

---

**Développé avec ❤️ par l'équipe Enrôlement**
