<template>
  <main class="app-container">
    <header>
      <h1>QR Code <span>Studio</span></h1>
      <p>Gere e personalize os seus códigos instantaneamente para a Supranet</p>
    </header>

    <div class="main-grid">
      <section class="card settings">
        <h2>Configurações</h2>
        <div class="form-group">
          <label>Texto ou URL</label>
          <input v-model="store.currentConfig.text" placeholder="Digite o texto ou URL" @keyup.enter="handleGenerate" />
        </div>

        <div class="row">
          <div class="form-group">
            <label>Tamanho</label>
            <select v-model="store.currentConfig.size">
              <option value="150x150">150x150</option>
              <option value="300x300">300x300</option>
              <option value="500x500">500x500</option>
            </select>
          </div>
          <div class="form-group">
            <label>Formato</label>
            <select v-model="store.currentConfig.format">
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
              <option value="svg">SVG</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Cor do QR Code (Hex)</label>
          <input type="color" v-model="store.currentConfig.color" />
        </div>

        <button class="btn-generate" @click="handleGenerate" :disabled="loading">
          {{ loading ? 'A processar...' : 'Gerar QR Code' }}
        </button>
      </section>

      <section class="card preview">
        <div v-if="generatedUrl" class="qr-display">
          <img :src="generatedUrl" alt="QR Code" @load="loading = false" />
          <div class="actions">
            <button @click="downloadQR" class="btn-download">Baixar Imagem</button>
          </div>
        </div>
        <div v-else class="empty-state">
          <p>Insira um texto e clique em gerar para visualizar</p>
        </div>
      </section>

      <section class="card history">
        <h2>Histórico</h2>
        <div class="history-list">
          <div v-for="item in store.history" :key="item.id" class="history-item" @click="loadFromHistory(item)">
            <img :src="item.url" width="40" height="40" />
            <div class="info">
              <p class="truncate">{{ item.text }}</p>
              <span>{{ item.size }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQRStore } from '@/stores/qrStore'
import { useQRCode } from '@/composables/useQRCode'

const store = useQRStore()
const { generateUrl } = useQRCode()
const generatedUrl = ref('')
const loading = ref(false)

onMounted(() => {
  store.loadHistory()
})

const handleGenerate = () => {
  if (!store.currentConfig.text) {
    alert('Por favor, insira um texto ou URL válida.')
    return
  }
  
  loading.value = true
  const url = generateUrl(store.currentConfig)
  generatedUrl.value = url

  store.saveToHistory({
    ...store.currentConfig,
    id: Date.now().toString(),
    url,
    timestamp: Date.now()
  })
}

const loadFromHistory = (item: any) => {
  store.currentConfig = { ...item }
  generatedUrl.value = item.url
}

const downloadQR = async () => {
  try {
    const response = await fetch(generatedUrl.value)
    const blob = await response.blob()
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `qrcode-${Date.now()}.${store.currentConfig.format}`
    link.click()
  } catch (err) {
    alert('Erro ao baixar a imagem.')
  }
}
</script>

<style>
:root {
  --primary: #0056b3;
  --bg: #f4f7f6;
  --white: #ffffff;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: var(--bg);
  margin: 0;
}

.app-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px 20px;
}

header {
  text-align: center;
  margin-bottom: 40px;
}

header h1 span { color: var(--primary); }

.main-grid {
  display: grid;
  grid-template-columns: 320px 1fr 280px;
  gap: 20px;
}

.card {
  background: var(--white);
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.form-group { margin-bottom: 15px; }
label { display: block; margin-bottom: 5px; font-weight: bold; font-size: 14px; }
input, select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }

.btn-generate, .btn-download {
  width: 100%;
  background: var(--primary);
  color: white;
  border: none;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.btn-generate:disabled { opacity: 0.6; }

.qr-display img {
  max-width: 100%;
  height: auto;
  border: 1px solid #eee;
  margin-bottom: 15px;
}

.history-list { max-height: 400px; overflow-y: auto; }
.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
}
.history-item:hover { background: #f9f9f9; }
.truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; margin: 0; font-size: 13px; }

@media (max-width: 900px) {
  .main-grid { grid-template-columns: 1fr; }
}
</style>