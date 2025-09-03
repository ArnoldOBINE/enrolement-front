# 🎨 Guide de Formatage du Code

Ce projet utilise **Prettier** pour maintenir un formatage de code cohérent.

## 📋 Configuration

- **Prettier Version**: 3.3.3
- **Configuration**: `.prettierrc.json`
- **Fichiers ignorés**: `.prettierignore`

## 🚀 Commandes Disponibles

### Formatage automatique

```bash
# Formater tous les fichiers source
npm run format

# Formater tout le projet (fichiers source + config)
npm run format:all

# Linter avec correction automatique
npm run lint:fix
```

### Formatage manuel

```bash
# Formater un fichier spécifique
npx prettier --write src/path/to/file.js

# Formater un dossier
npx prettier --write "src/components/**/*.vue"

# Vérifier le formatage sans modifier
npx prettier --check "src/**/*.{js,vue,json}"
```

## ⚙️ Configuration Prettier

```json
{
  "singleQuote": true, // Utiliser des guillemets simples
  "semi": false, // Pas de point-virgule
  "printWidth": 100, // Largeur maximale de ligne
  "trailingComma": "none", // Pas de virgule finale
  "tabWidth": 2, // 2 espaces pour l'indentation
  "useTabs": false, // Utiliser des espaces, pas des tabs
  "endOfLine": "lf", // Fin de ligne Unix (LF)
  "bracketSpacing": true, // Espaces dans les objets
  "arrowParens": "avoid", // Éviter les parenthèses pour les flèches
  "vueIndentScriptAndStyle": false
}
```

## 🔧 Intégration avec Git

Le projet utilise **lint-staged** et **husky** pour formater automatiquement le code avant les commits :

- Les fichiers sont formatés automatiquement lors du `git commit`
- ESLint corrige les erreurs de style
- Prettier formate le code

## 📁 Fichiers Inclus

- `src/**/*.{js,vue,json}` - Tous les fichiers source
- `*.{js,json,md}` - Fichiers de configuration et documentation

## 📁 Fichiers Exclus

- `node_modules/` - Dépendances
- `dist/` et `build/` - Fichiers de build
- `src/api/generated/` - Fichiers générés automatiquement
- `*.min.js` et `*.min.css` - Fichiers minifiés

## 🐛 Résolution de Problèmes

### Erreurs de formatage

```bash
# Vérifier les erreurs
npm run lint

# Corriger automatiquement
npm run lint:fix
npm run format
```

### Problèmes de fin de ligne

Si vous travaillez sur Windows et rencontrez des problèmes de fin de ligne :

```bash
# Forcer les fins de ligne LF
npx prettier --write "src/**/*" --end-of-line lf
```

## 💡 Conseils

1. **Configurez votre éditeur** pour formater automatiquement avec Prettier
2. **Utilisez les hooks Git** pour un formatage automatique
3. **Vérifiez le formatage** avant de commiter avec `npm run lint`
4. **Mettez à jour Prettier** régulièrement pour les nouvelles fonctionnalités
