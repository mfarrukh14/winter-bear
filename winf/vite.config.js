import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { exec } from 'node:child_process'

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'save-audio-middleware',
      configureServer(server) {
  // Save raw audio bytes to gen_audio/<model>/<filename>
        server.middlewares.use('/api/save-audio', async (req, res, next) => {
          try {
            if (req.method !== 'POST') return next()
            const url = new URL(req.url || '', 'http://localhost')
            const model = (url.searchParams.get('model') || 'Default').replace(/[^\w\-\.]/g, '_')
            const filename = (url.searchParams.get('filename') || 'gen_audio.wav').replace(/[^\w\-\.]/g, '_')
      const outDir = path.join(process.cwd(), 'gen_audio', model)
      await fsp.mkdir(outDir, { recursive: true })

            const chunks = []
            req.on('data', (c) => chunks.push(c))
            req.on('end', async () => {
              try {
                const buf = Buffer.concat(chunks)
                const outPath = path.join(outDir, filename)
                await fsp.writeFile(outPath, buf)
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: true, url: `/gen_audio/${encodeURIComponent(model)}/${encodeURIComponent(filename)}` }))
              } catch (err) {
                res.statusCode = 500
                res.end(JSON.stringify({ ok: false, error: String(err) }))
              }
            })
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(err) }))
          }
        })

        // Save audio by fetching from a given URL (avoids browser CORS on remote Gradio)
        server.middlewares.use('/api/save-audio-from-url', async (req, res, next) => {
          try {
            if (req.method !== 'POST') return next()
            const chunks = []
            req.on('data', (c) => chunks.push(c))
            req.on('end', async () => {
              try {
                const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
                let src = String(body.src || '')
                const model = String(body.model || 'Default').replace(/[^\w\-\.]/g, '_')
                const filename = String(body.filename || 'gen_audio.wav').replace(/[^\w\-\.]/g, '_')
                if (!src) {
                  res.statusCode = 400
                  res.end(JSON.stringify({ ok: false, error: 'Missing src' }))
                  return
                }
                // Normalize src: if relative or proxied path, rewrite to RVC_URL target
                const rvcBase = process.env.RVC_URL || 'http://0.0.0.0:7865'
                if (src.startsWith('/rvc/')) {
                  src = rvcBase.replace(/\/$/, '') + src.replace(/^\/rvc/, '')
                } else if (src.startsWith('/file=')) {
                  src = rvcBase.replace(/\/$/, '') + src
                } else if (!/^https?:\/\//i.test(src)) {
                  // Any other relative path -> treat as RVC-relative
                  src = rvcBase.replace(/\/$/, '') + (src.startsWith('/') ? '' : '/') + src
                }
                const outDir = path.join(process.cwd(), 'gen_audio', model)
                await fsp.mkdir(outDir, { recursive: true })

                // Use Node's undici/fetch when available in Vite dev runtime
                const fetchImpl = globalThis.fetch || (await import('node-fetch')).default
                const r = await fetchImpl(src)
                if (!r.ok) {
                  res.statusCode = r.status || 500
                  res.end(JSON.stringify({ ok: false, error: `fetch ${r.status}` }))
                  return
                }
                const arrayBuf = await r.arrayBuffer()
                const buf = Buffer.from(arrayBuf)
                const outPath = path.join(outDir, filename)
                await fsp.writeFile(outPath, buf)
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: true, url: `/gen_audio/${encodeURIComponent(model)}/${encodeURIComponent(filename)}` }))
              } catch (err) {
                res.statusCode = 500
                res.end(JSON.stringify({ ok: false, error: String(err) }))
              }
            })
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(err) }))
          }
        })

        // Serve files from gen_audio/*
  server.middlewares.use('/gen_audio', async (req, res, next) => {
          try {
            const rel = decodeURIComponent((req.url || '').replace(/^\/gen_audio\/?/, ''))
            const abs = path.join(process.cwd(), 'gen_audio', rel)
            if (!abs.startsWith(path.join(process.cwd(), 'gen_audio'))) return next()
            if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) return next()
            const ext = path.extname(abs).toLowerCase()
            const ct = ext === '.mp3' ? 'audio/mpeg' : ext === '.flac' ? 'audio/flac' : 'audio/wav'
            res.setHeader('Content-Type', ct)
            fs.createReadStream(abs).pipe(res)
          } catch (err) {
            next()
          }
        })

        // Open the directory that contains a given file path or URL
        server.middlewares.use('/api/open-dir', async (req, res, next) => {
          try {
            if (req.method !== 'POST') return next()
            const chunks = []
            req.on('data', (c) => chunks.push(c))
            req.on('end', async () => {
              try {
                const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
                let src = String(body.path || body.url || '')
                if (!src) {
                  res.statusCode = 400
                  res.end(JSON.stringify({ ok: false, error: 'Missing path/url' }))
                  return
                }
                // Normalize src to a filesystem path on this host
                try {
                  if (/^https?:\/\//i.test(src)) {
                    const u = new URL(src)
                    src = u.pathname
                  }
                } catch {}
                if (src.startsWith('/rvc/')) src = src.replace(/^\/rvc/, '')
                if (src.startsWith('/file=')) src = src.replace(/^\/file=/, '')
                const dirPath = path.dirname(src)

                // Basic safety: allow only under /tmp or workspace
                const allow = dirPath.startsWith('/tmp/') || dirPath.startsWith(process.cwd())
                if (!allow) {
                  res.statusCode = 400
                  res.end(JSON.stringify({ ok: false, error: 'Path not allowed' }))
                  return
                }

                const openCmd = process.platform === 'linux' ? `xdg-open "${dirPath}"`
                                : process.platform === 'darwin' ? `open "${dirPath}"`
                                : `start "" "${dirPath}"`
                exec(openCmd, (err) => {
                  if (err) {
                    res.statusCode = 500
                    res.end(JSON.stringify({ ok: false, error: String(err) }))
                  } else {
                    res.setHeader('Content-Type', 'application/json')
                    res.end(JSON.stringify({ ok: true, dir: dirPath }))
                  }
                })
              } catch (err) {
                res.statusCode = 500
                res.end(JSON.stringify({ ok: false, error: String(err) }))
              }
            })
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: String(err) }))
          }
        })

        // Stream a local file (restricted to /tmp or workspace) for preview without copying
        server.middlewares.use('/api/serve-tmp-file', async (req, res, next) => {
          try {
            if (req.method !== 'GET') return next()
            const url = new URL(req.url || '', 'http://localhost')
            let p = String(url.searchParams.get('path') || '')
            if (!p) { res.statusCode = 400; res.end('Missing path'); return }
            // Normalize potential URL-like inputs
            try {
              if (/^https?:\/\//i.test(p)) {
                const u = new URL(p)
                p = u.pathname
              }
            } catch {}
            if (p.startsWith('/rvc/')) p = p.replace(/^\/rvc/, '')
            if (p.startsWith('/file=')) p = p.replace(/^\/file=/, '')
            const abs = p
            // Safety: allow only under /tmp or workspace
            const allow = abs.startsWith('/tmp/') || abs.startsWith(process.cwd())
            if (!allow) { res.statusCode = 400; res.end('Path not allowed'); return }
            if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) { res.statusCode = 404; res.end('Not found'); return }
            const ext = path.extname(abs).toLowerCase()
            const ct = ext === '.mp3' ? 'audio/mpeg' : ext === '.flac' ? 'audio/flac' : 'audio/wav'
            res.setHeader('Content-Type', ct)
            fs.createReadStream(abs).pipe(res)
          } catch (err) {
            res.statusCode = 500
            res.end(String(err))
          }
        })
      }
    }
  ],
  server: {
    host: '0.0.0.0',   // listen on all interfaces
    strictPort: false, // let Vite pick another port if busy
    proxy: {
      // Proxy all RVC WebUI requests through Vite to avoid CORS and to keep a stable base URL in the app
      '/rvc': {
        target: process.env.RVC_URL || 'http://0.0.0.0:7865',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/rvc\/?/, '/'),
        ws: true,
      },
    },
  },
})
