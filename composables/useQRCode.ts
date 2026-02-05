import type { QRConfig } from '../stores/qrStore'


export const useQRCode = () => {
  const apiBase = 'https://api.qrserver.com/v1/create-qr-code/'

  const generateUrl = (config: QRConfig) => {
    const params = new URLSearchParams({
      data: config.text,
      size: config.size,
      color: config.color.replace('#', ''),
      bgcolor: config.bgcolor.replace('#', ''),
      format: config.format
    })
    
    return `${apiBase}?${params.toString()}`
  }

  return { generateUrl }
}