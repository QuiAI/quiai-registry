import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

function byCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function readGitSha() {
  try {
    return (
      execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim() || null
    )
  } catch {
    return null
  }
}

async function loadRegistryItems(filePath) {
  const data = JSON.parse(await fs.readFile(filePath, 'utf8'))
  const items = (data.items ?? []).map((item) => ({
    ...item,
    files: (item.files ?? []).map((file) => {
      const entry = typeof file === 'string' ? { path: file } : file
      return {
        ...entry,
        path: path
          .relative(root, path.resolve(path.dirname(filePath), entry.path))
          .replaceAll('\\', '/'),
      }
    }),
  }))
  for (const inc of data.include ?? []) {
    const incPath = path.resolve(path.dirname(filePath), inc)
    items.push(...(await loadRegistryItems(incPath)))
  }
  return items
}

async function extractFileExports(relFiles) {
  const names = new Set()
  for (const rel of relFiles) {
    if (!/\.[cm]?[tj]sx?$/.test(rel)) continue
    const source = await fs.readFile(path.join(root, rel), 'utf8')
    for (const m of source.matchAll(
      /export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g,
    )) {
      names.add(m[1])
    }
    for (const m of source.matchAll(/export\s+\{([^}]+)\}/g)) {
      for (const part of m[1].split(',')) {
        const cleaned = part
          .replace(/^type\s+/, '')
          .trim()
          .split(/\s+as\s+/)
          .pop()
          ?.trim()
        if (cleaned) names.add(cleaned)
      }
    }
  }
  return [...names].toSorted(byCodeUnit)
}

function buildKeywords(item) {
  const raw = `${item.name} ${item.title ?? ''} ${item.description ?? ''}`
  const ascii = raw.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []
  const cjk = raw.match(/[\u4e00-\u9fff]{2,}/g) ?? []
  return [...new Set([...ascii, ...cjk])].toSorted(byCodeUnit)
}

const rawItems = await loadRegistryItems(path.join(root, 'registry.json'))
const seen = new Set()
const items = []

for (const item of rawItems) {
  if (!item?.name || seen.has(item.name)) continue
  seen.add(item.name)
  const files = (item.files ?? []).map((f) => (typeof f === 'string' ? f : f.path)).filter(Boolean)
  items.push({
    name: item.name,
    type: item.type ?? 'registry:ui',
    title: item.title ?? item.name,
    description: item.description ?? '',
    keywords: buildKeywords(item),
    dependencies: [...(item.dependencies ?? [])].toSorted(byCodeUnit),
    registry_dependencies: [...(item.registryDependencies ?? [])].toSorted(byCodeUnit),
    install_command: `pnpm dlx shadcn@latest add @quiai/${item.name}`,
    exports: await extractFileExports(files),
    files,
  })
}

items.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name))

const catalog = {
  schema_version: '1.0',
  generated_at: new Date().toISOString(),
  commit_sha: readGitSha(),
  registry: 'QuiAI/quiai-registry',
  total: items.length,
  items,
}

const outDir = path.join(root, 'public', 'r')
await fs.mkdir(outDir, { recursive: true })
await fs.writeFile(
  path.join(outDir, 'catalog-index.json'),
  `${JSON.stringify(catalog, null, 2)}\n`,
  'utf8',
)

const groups = new Map()
for (const item of items) {
  const list = groups.get(item.type) ?? []
  list.push(item)
  groups.set(item.type, list)
}

const lines = [
  '# QuiAI Registry (`@quiai`)',
  '',
  `> Machine-readable component, block, hook, and style catalog (${items.length} items, commit: ${catalog.commit_sha ?? 'working-tree'}).`,
  '> Install via `pnpm dlx shadcn@latest add @quiai/<name>`',
  '> Base UI convention: use `render` prop (with `nativeButton={false}` for non-button triggers) and `data-open:` / `data-pressed:` states.',
  '',
]

for (const [type, list] of groups) {
  lines.push(`## ${type} (${list.length})`, '')
  for (const item of list) {
    const deps = item.dependencies.length ? ` [deps: ${item.dependencies.join(', ')}]` : ''
    const exportsStr = item.exports.length ? ` [exports: ${item.exports.join(', ')}]` : ''
    const desc = item.description ? ` — ${item.description}` : ''
    lines.push(`- \`${item.name}\`: ${item.title}${desc}${deps}${exportsStr}`)
  }
  lines.push('')
}

await fs.writeFile(path.join(outDir, 'llms.txt'), lines.join('\n'), 'utf8')
console.log(`Generated public/r/catalog-index.json and public/r/llms.txt (${items.length} items)`)
