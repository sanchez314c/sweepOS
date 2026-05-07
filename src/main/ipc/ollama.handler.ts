import { ipcMain, net } from 'electron'

const OLLAMA_BASE = 'http://localhost:11434'

interface OllamaRawModel {
  name: string
  size: number
  digest: string
  modified_at: string
  details?: {
    family: string
    parameter_size: string
    quantization_level: string
  }
}

interface OllamaRawRunning {
  name: string
  size: number
  size_vram: number
  expires_at: string
}

// Return type is unknown because Ollama API shape varies per endpoint
async function ollamaFetch(path: string, options?: { method?: string; body?: string }): Promise<unknown> {
  const url = `${OLLAMA_BASE}${path}`
  const method = options?.method || 'GET'

  return new Promise((resolve, reject) => {
    const request = net.request({ url, method })

    if (options?.body) {
      request.setHeader('Content-Type', 'application/json')
    }

    let data = ''
    request.on('response', (response) => {
      response.on('data', (chunk) => { data += chunk.toString() })
      response.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch {
          resolve(data)
        }
      })
    })

    request.on('error', reject)

    if (options?.body) {
      request.write(options.body)
    }
    request.end()
  })
}

export function registerOllamaHandlers(): void {
  ipcMain.handle('ollama:listModels', async () => {
    try {
      const raw = await ollamaFetch('/api/tags') as { models?: OllamaRawModel[] }
      const models = raw.models ?? []
      return models.map((m) => ({
        name: m.name,
        size: m.size,
        digest: m.digest,
        modifiedAt: m.modified_at,
        details: m.details ? {
          family: m.details.family,
          parameterSize: m.details.parameter_size,
          quantizationLevel: m.details.quantization_level
        } : undefined
      }))
    } catch {
      return []
    }
  })

  ipcMain.handle('ollama:getRunning', async () => {
    try {
      const raw = await ollamaFetch('/api/ps') as { models?: OllamaRawRunning[] }
      const models = raw.models ?? []
      return models.map((m) => ({
        name: m.name,
        size: m.size,
        vramSize: m.size_vram,
        expiresAt: m.expires_at
      }))
    } catch {
      return []
    }
  })

  ipcMain.handle('ollama:loadModel', async (_, name: string, keepAlive: string) => {
    if (typeof name !== 'string' || !name) return false
    const safeKeepAlive = typeof keepAlive === 'string' && /^\d+[smhd]?$/.test(keepAlive) ? keepAlive : '5m'
    try {
      await ollamaFetch('/api/generate', {
        method: 'POST',
        body: JSON.stringify({ model: name, prompt: '', keep_alive: safeKeepAlive })
      })
      return true
    } catch {
      return false
    }
  })

  ipcMain.handle('ollama:unloadModel', async (_, name: string) => {
    if (typeof name !== 'string' || !name) return false
    try {
      await ollamaFetch('/api/generate', {
        method: 'POST',
        body: JSON.stringify({ model: name, keep_alive: 0 })
      })
      return true
    } catch {
      return false
    }
  })

  ipcMain.handle('ollama:deleteModel', async (_, name: string) => {
    if (typeof name !== 'string' || !name) return false
    try {
      await ollamaFetch('/api/delete', {
        method: 'DELETE',
        body: JSON.stringify({ name })
      })
      return true
    } catch {
      return false
    }
  })
}
