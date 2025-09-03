# Guide de déploiement

## Prérequis

- Node.js 18+ installé sur le serveur
- Accès au serveur de production
- Variables d'environnement configurées
- Serveur web (Nginx, Apache) ou plateforme de déploiement

## Build de production

### 1. Build local

```bash
# Installer les dépendances
npm ci --only=production

# Build de production
npm run build

# Vérifier le contenu du dossier dist/
ls -la dist/
```

### 2. Build sur le serveur

```bash
# Cloner le repository sur le serveur
git clone <repository-url>
cd enrolement-front

# Installer les dépendances
npm ci

# Configurer l'environnement
cp docs/environment-setup.md .env
# Éditer .env avec les valeurs de production

# Build de production
npm run build
```

## Configuration de l'environnement de production

### Variables d'environnement

```env
# Production
VITE_API_BASE_URL=https://api.example.com
VITE_KEYCLOAK_ISSUER_URI=https://keycloak.example.com/realms/centrafrique
VITE_KEYCLOAK_CLIENT_ID=enrolement-web-prod
VITE_SENTRY_DSN=https://abc123@sentry.io/123456
```

### Configuration Keycloak

Assurez-vous que votre client Keycloak de production est configuré avec :
- **Access Type**: `public`
- **Valid Redirect URIs**: `https://your-domain.com/*`
- **Web Origins**: `https://your-domain.com`

## Déploiement

### Option 1: Serveur web traditionnel

#### Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /var/www/enrolement-front/dist;
    index index.html;
    
    # Gestion du routing SPA
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache des assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Headers de sécurité
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

#### Apache

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/enrolement-front/dist
    
    <Directory /var/www/enrolement-front/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    # Gestion du routing SPA
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</VirtualHost>
```

### Option 2: Plateformes cloud

#### Docker

```dockerfile
# Dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build et déploiement
docker build -t enrolement-front .
docker run -p 80:80 enrolement-front
```

#### Vercel

```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "SAMEORIGIN"
        }
      ]
    }
  ]
}
```

#### Netlify

```toml
# netlify.toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Sécurité

### Headers HTTP

```nginx
# Nginx - Headers de sécurité
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';" always;
```

### HTTPS

- Utiliser des certificats SSL/TLS valides
- Rediriger HTTP vers HTTPS
- Configurer HSTS (HTTP Strict Transport Security)

## Monitoring et observabilité

### Sentry

```javascript
// Configuration Sentry de production
import * as Sentry from '@sentry/vue'

Sentry.init({
  app,
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: 'production',
  tracesSampleRate: 0.1,
  integrations: [
    Sentry.browserTracingIntegration()
  ]
})
```

### Logs

- Configurer la rotation des logs
- Monitorer les erreurs 4xx et 5xx
- Surveiller les performances

## Tests de déploiement

### Checklist

- [ ] L'application se charge correctement
- [ ] L'authentification Keycloak fonctionne
- [ ] Les appels API fonctionnent
- [ ] Le routing SPA fonctionne
- [ ] Les assets statiques sont servis
- [ ] HTTPS est configuré
- [ ] Les headers de sécurité sont présents
- [ ] Sentry capture les erreurs
- [ ] Les performances sont acceptables

### Tests automatisés

```bash
# Test de build
npm run build

# Test de linting
npm run lint

# Test de formatage
npm run format

# Vérification des variables d'environnement
node -e "console.log('VITE_API_BASE_URL:', process.env.VITE_API_BASE_URL)"
```

## Rollback

### Stratégie de rollback

1. **Tag Git** : Tagger chaque déploiement
2. **Backup** : Sauvegarder la version précédente
3. **Script de rollback** : Automatiser le processus

```bash
# Rollback rapide
git checkout <previous-tag>
npm ci
npm run build
# Redéployer
```

## Maintenance

### Mises à jour

- Maintenir les dépendances à jour
- Surveiller les vulnérabilités
- Tester les mises à jour en staging
- Planifier les fenêtres de maintenance

### Sauvegarde

- Sauvegarder les configurations
- Documenter les changements
- Maintenir un journal de déploiement

