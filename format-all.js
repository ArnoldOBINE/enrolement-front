#!/usr/bin/env node

/**
 * Script de formatage complet pour le projet
 * Utilise Prettier pour formater tous les fichiers
 */

const { execSync } = require('child_process')
const path = require('path')

console.log('🎨 Formatage du code avec Prettier...')

try {
  // Formater les fichiers source
  console.log('📁 Formatage des fichiers src/...')
  execSync('npx prettier --write "src/**/*.{js,vue,json}" --config .prettierrc.json', {
    stdio: 'inherit',
    cwd: process.cwd()
  })

  // Formater les fichiers de configuration
  console.log('⚙️  Formatage des fichiers de configuration...')
  execSync('npx prettier --write "*.{js,json,md}" --config .prettierrc.json', {
    stdio: 'inherit',
    cwd: process.cwd()
  })

  console.log('✅ Formatage terminé avec succès !')
} catch (error) {
  console.error('❌ Erreur lors du formatage:', error.message)
  process.exit(1)
}
