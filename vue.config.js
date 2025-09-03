// Force-disable Vue CLI progress to avoid Progress Plugin errors
process.env.VUE_CLI_PROGRESS = 'false'
const path = require('path')
const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  // Vue CLI expects an array for transpileDependencies
  transpileDependencies: [],
  chainWebpack: config => {
    // Workaround Progress Plugin options mismatch in some environments
    try {
      config.plugins.delete('progress')
    } catch (e) {}
  },
  configureWebpack: config => {
    // Alias any import of progress-webpack-plugin to a no-op implementation
    config.resolve = config.resolve || {}
    config.resolve.alias = Object.assign({}, config.resolve.alias || {}, {
      'progress-webpack-plugin': path.resolve(__dirname, 'build/noop-progress-plugin.js')
    })
    if (!config.plugins) return
    config.plugins = config.plugins.filter(p => {
      const name = p && p.constructor && p.constructor.name
      return name !== 'ProgressPlugin' && name !== 'progressPlugin'
    })
  }
})
