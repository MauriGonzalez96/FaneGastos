const { defineCapacitorConfig } = require('@quasar/app-vite/capacitor')

module.exports = defineCapacitorConfig({
  appId: 'com.fanegastos.app',
  appName: 'FaneGastos',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
})
