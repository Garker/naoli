import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'naoli-offline',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('缺少构建输出目录')
        // 包含按需加载的页面和 public 资源。任一文件变化都会触发整版更新。
        const files = readdirSync(dir, { recursive: true, withFileTypes: true })
          // Cloudflare 构建会在输出目录生成部署配置，不属于可访问的站点资源。
          .filter(
            (file) =>
              file.isFile() && !['sw.js', 'wrangler.json', '.assetsignore'].includes(file.name),
          )
          .map((file) => relative(dir, join(file.parentPath, file.name)).replaceAll('\\', '/'))
          .sort()
        const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8')
        const hash = createHash('sha256').update(worker).update(JSON.stringify(files))
        for (const file of files) hash.update(readFileSync(join(dir, file)))
        const config = { files, version: hash.digest('hex').slice(0, 16) }
        writeFileSync(join(dir, 'sw.js'), `const precache = ${JSON.stringify(config)}\n${worker}`)
      },
    },
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
