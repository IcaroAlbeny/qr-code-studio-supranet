import { defineStore } from 'pinia'

export interface QRConfig {
  text: string
  size: string
  color: string
  bgcolor: string
  format: string
}

export interface QRHistoryItem extends QRConfig {
  id: string
  url: string
  timestamp: number
}

export const useQRStore = defineStore('qrStore', {
  state: () => ({
    history: [] as QRHistoryItem[],
    currentConfig: {
      text: '',
      size: '300x300',
      color: '000000',
      bgcolor: 'ffffff',
      format: 'png'
    } as QRConfig
  }),
  actions: {
    saveToHistory(item: QRHistoryItem) {
      this.history = [item, ...this.history].slice(0, 10)
      if (process.client) {
        localStorage.setItem('qr_history', JSON.stringify(this.history))
      }
    },
    loadHistory() {
      if (process.client) {
        const saved = localStorage.getItem('qr_history')
        if (saved) this.history = JSON.parse(saved)
      }
    }
  }
})