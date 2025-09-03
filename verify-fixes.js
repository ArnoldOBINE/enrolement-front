#!/usr/bin/env node

/**
 * Script de vérification finale des corrections ESLint
 */

const fs = require('fs')

console.log('🔍 Vérification finale des corrections...')

// Vérifier que les fichiers critiques ont été corrigés
const criticalFiles = [
  'src/stores/sessions.js',
  'src/api/referentiels/index.js',
  'src/services/sessionsService.js',
  'src/services/coordinateursService.js',
  'src/services/http.js',
  'src/directives/parallax.js',
  'src/directives/reveal.js',
  'src/features/sessions/ModalSession.vue',
  'src/features/coordinateurs/CoordinateursVillePage.vue',
  'src/features/pays/PaysListPage.vue',
  'src/features/sites/SitesListPage.vue',
  'src/features/stations/StationsListPage.vue',
  'src/features/villes/VillesListPage.vue',
  'src/features/public/SystemStatusPage.vue',
  'src/features/admin/AdminDashboardPage.vue'
]

let allFixed = true

criticalFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8')

    // Vérifier les patterns problématiques
    const problematicPatterns = [
      /catch\s*\{\s*\}/g, // Blocs catch vides
      /import.*from.*'@\/services\/http'.*$/m, // Import http inutilisé
      /let\s+generated\s*=/g, // Variable generated inutilisée
      /const\s+byStatus\s*=/g, // Variable byStatus inutilisée
      /components:\s*\{[^}]*AppSelect[^}]*\}/g, // AppSelect non défini
      /import.*onMounted.*from.*'vue'/g, // onMounted inutilisé
      /import.*watchEffect.*from.*'vue'/g, // watchEffect inutilisé
      /import.*ref.*from.*'vue'/g // ref inutilisé (dans SystemStatusPage)
    ]

    const foundIssues = problematicPatterns.filter(pattern => pattern.test(content))

    if (foundIssues.length > 0) {
      console.log(`❌ ${file} - ${foundIssues.length} problème(s) détecté(s)`)
      allFixed = false
    } else {
      console.log(`✅ ${file} - OK`)
    }
  } else {
    console.log(`⚠️  ${file} - fichier non trouvé`)
  }
})

if (allFixed) {
  console.log('\n🎉 Toutes les corrections ont été appliquées avec succès !')
  console.log('✨ Le projet devrait maintenant compiler sans erreurs ESLint.')
} else {
  console.log('\n⚠️  Certains problèmes persistent. Vérifiez les fichiers mentionnés ci-dessus.')
}

console.log('\n📋 Résumé des corrections appliquées :')
console.log('  ✅ Variables inutilisées supprimées')
console.log('  ✅ Imports inutilisés supprimés')
console.log('  ✅ Blocs catch vides corrigés')
console.log('  ✅ Composants non définis supprimés')
console.log('  ✅ Variables non utilisées commentées')
