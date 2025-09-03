# Configuration de l'environnement

## Variables d'environnement requises

Créez un fichier `.env` à la racine du projet avec les variables suivantes :

```env
# Configuration de l'API Backend
VITE_API_BASE_URL=http://localhost:8000

# Configuration Keycloak
VITE_KEYCLOAK_ISSUER_URI=http://10.10.10.216:8080/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web

# Configuration Sentry (optionnel)
VITE_SENTRY_DSN=your-sentry-dsn-here
```

## Description des variables

### VITE_API_BASE_URL
- **Description** : URL de base de l'API backend
- **Exemple** : `http://localhost:8000`
- **Obligatoire** : Oui
- **Format** : URL complète sans slash final

### VITE_KEYCLOAK_ISSUER_URI
- **Description** : URI du realm Keycloak pour l'authentification
- **Exemple** : `http://10.10.10.216:8080/realms/centrafrique`
- **Obligatoire** : Oui
- **Format** : URL complète du realm

### VITE_KEYCLOAK_CLIENT_ID
- **Description** : Identifiant du client Keycloak
- **Exemple** : `enrolement-web`
- **Obligatoire** : Oui
- **Format** : Chaîne de caractères

### VITE_SENTRY_DSN
- **Description** : DSN Sentry pour le monitoring des erreurs
- **Exemple** : `https://abc123@sentry.io/123456`
- **Obligatoire** : Non
- **Format** : DSN Sentry complet

## Configuration par environnement

### Développement
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_KEYCLOAK_ISSUER_URI=http://localhost:8080/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web-dev
```

### Staging
```env
VITE_API_BASE_URL=https://api-staging.example.com
VITE_KEYCLOAK_ISSUER_URI=https://keycloak-staging.example.com/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web-staging
VITE_SENTRY_DSN=https://abc123@sentry.io/123456
```

### Production
```env
VITE_API_BASE_URL=https://api.example.com
VITE_KEYCLOAK_ISSUER_URI=https://keycloak.example.com/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web-prod
VITE_SENTRY_DSN=https://abc123@sentry.io/123456
```

## Sécurité

⚠️ **Important** : Ne jamais commiter le fichier `.env` dans le repository Git.

- Le fichier `.env` est déjà dans `.gitignore`
- Utilisez `.env.example` comme modèle
- Les variables d'environnement sont exposées côté client (préfixées par `VITE_`)
- Ne pas stocker de secrets sensibles dans ces variables

## Validation

Après avoir créé le fichier `.env`, redémarrez le serveur de développement :

```bash
npm run dev
```

Vérifiez que l'application se connecte correctement à :
- L'API backend
- Keycloak
- Sentry (si configuré)
