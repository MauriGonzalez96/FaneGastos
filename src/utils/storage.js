const STORAGE_KEY = 'fanegastos-data'

/**
 * Capa de persistencia local (un solo dispositivo).
 * Hoy: localStorage. Mañana: Capacitor Preferences / SQLite sin tocar la UI.
 */
export const storage = {
  async load () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      return JSON.parse(raw)
    } catch {
      return null
    }
  },

  async save (data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  },

  async clear () {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export { STORAGE_KEY }
