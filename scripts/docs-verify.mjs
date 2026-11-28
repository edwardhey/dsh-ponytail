import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
const read = (file) => readFile(resolve(root, file), 'utf8')
const failures = []

// 本地版本号只由 package.json 决定；README 不承载具体版本，CHANGELOG 只保留当前版本。
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) failures.push('package.json.version 必须是本地标准 SemVer')

// README 不承载版本对照（ADR-0010）：版本号散落在多处必然漂移。
// 这里锁两件事：README 仍说出「独立维护 / maintained independently」定性策略，且指向上游仓库。
const readme = await read('README.md')
const readmeZh = await read('README.zh-CN.md').catch(() => '')
for (const text of ['https://github.com/DietrichGebert/ponytail']) {
  if (!readme.includes(text)) failures.push('README 缺少：' + text)
}
if (!readme.includes('maintained independently') && !readmeZh.includes('独立维护')) {
  failures.push('README 缺少独立维护策略说明')
}
const githubInstallSource = `github:${pkg.name.replace(/^@/, '')}#v${pkg.version}`
if (!readme.includes(githubInstallSource) || !readmeZh.includes(githubInstallSource)) {
  failures.push('README 缺少当前版本的 GitHub 安装命令：' + githubInstallSource)
}
if (readme.includes('bump:dsh')) failures.push('README 仍包含已废弃的 bump:dsh')

const changelog = await read('CHANGELOG.md')
const changelogVersions = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((match) => match[1])
if (changelogVersions.length !== 1 || changelogVersions[0] !== pkg.version) {
  failures.push(`CHANGELOG 只能保留当前版本 ${pkg.version}，实际为：${changelogVersions.join(', ') || '无'}`)
}
const changelogLinks = [...changelog.matchAll(/^\[(\d+\.\d+\.\d+)\]:/gm)].map((match) => match[1])
if (changelogLinks.some((version) => version !== pkg.version)) {
  failures.push('CHANGELOG 仍包含旧版本链接')
}

const publish = await read('.github/workflows/publish.yml')
if (publish.includes('Behavior tests (61 cases)')) failures.push('publish workflow 写死旧测试数量')
if (publish.includes('npm publish')) failures.push('GitHub 发布流程仍依赖 npm publish')

const adr = await read('docs/adr/0008-independent-local-versioning.md')
for (const text of ['5.0.0', '4.10.3', '独立', '不再由版本脚本生成']) {  // ADR-0008 是历史决策快照，版本号不随之更新
  if (!adr.includes(text)) failures.push('ADR-0008 缺少：' + text)
}

// 版本对照的真源落点是项目记忆库（ADR-0010）。它被 .gitignore 排除，缺失时不判失败；
// 存在时必须写全「上游参考」与「独立演进」，否则维护者失去版本对照。
const memory = await read('CLAUDE.md').catch(() => null)
if (memory !== null) {
  for (const text of ['上游参考', '独立演进', '4.10.3']) {
    if (!memory.includes(text)) failures.push('CLAUDE.md 缺少版本对照项：' + text)
  }
}

if (failures.length) {
  console.error('[docs-verify] FAIL')
  for (const failure of failures) console.error('- ' + failure)
  process.exit(1)
}
console.log('[docs-verify] PASS: 版本策略文档一致')
