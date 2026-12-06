// @astrojs/vercel 7.x (the last line for Astro 4) only knows Node 18 and 20, and falls
// back to nodejs18.x for anything newer. Vercel no longer accepts that runtime, so the
// deployment fails. Point the generated functions to the Node version used by the build.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const SUPPORTED = ['22', '24', '26']
const major = process.versions.node.split('.')[0]
const runtime = `nodejs${SUPPORTED.includes(major) ? major : '24'}.x`
const root = '.vercel/output/functions'

const entries = await readdir(root, { recursive: true }).catch(() => [])
for (const entry of entries.filter((e) => e.endsWith('.vc-config.json'))) {
	const file = join(root, entry)
	const config = JSON.parse(await readFile(file, 'utf8'))
	if (config.runtime?.startsWith('nodejs') && config.runtime !== runtime) {
		console.log(`${entry}: ${config.runtime} -> ${runtime}`)
		await writeFile(file, JSON.stringify({ ...config, runtime }, null, '\t'))
	}
}
