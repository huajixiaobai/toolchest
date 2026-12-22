#!/usr/bin/env node
/**
 * 版本快照脚本 —— 每轮「大改」前留一份可回退的完整版本。
 *
 * 用法：
 *   node .work/version-snap.js <label>     例：node .work/version-snap.js 155
 *   node .work/version-snap.js label list  列出已有快照
 *
 * 产出（放到归档目录，不进 git 仓库—— 因为含构建产物/素材）：
 *   E:\Download\DSH-项目产物\04-Balatro素材图鉴与Mod制作器\_versions\<N>\  （把整个项目快照到那里）
 *
 * 同时：
 *   1) 用 git 打 tag：snapshot-<label>（指向当前 HEAD）
 *   2) 写 <N>\版本信息.md（commit / 时间 / 说明 / 怎么回退）
 *
 * 回退方式（二选一）：
 *   - git 回退：git checkout <tag> / git revert <commit>
 *   - 文件回退：把 _versions\<N>\ 里的文件复制回 C:\Users\18878\Desktop\BalatroAssetViewer\
 */
'use strict'
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const ROOT = path.resolve(__dirname, '..')
const DEST_ROOT = 'E:\\Download\\DSH-项目产物\\04-Balatro素材图鉴与Mod制作器\\_versions'

function sh (cmd) {
  try { const r = execSync(cmd, { cwd: ROOT, encoding: 'utf8' }); return String(r).trim() } catch (e) { return '' }
}
function stamp () {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** 把目录里指定的东西复制过去（不复制 node_modules/.git/缓存这些） */
function copyDir (from, to) {
  fs.mkdirSync(to, { recursive: true })
  const skip = new Set(['.git', 'node_modules', 'chromeprofile-cdp', 'shots', 'third-party', 'out', 'tmp-probe-1', 'tmp-probe-2'])
  for (const name of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(name.name)) continue
    const s = path.join(from, name.name)
    const d = path.join(to, name.name)
    if (name.isDirectory()) copyDir(s, d)
    else fs.copyFileSync(s, d)
  }
}

function list () {
  if (!fs.existsSync(DEST_ROOT)) { console.log('（还没有任何快照）'); return }
  for (const n of fs.readdirSync(DEST_ROOT).sort()) {
    const info = path.join(DEST_ROOT, n, '版本信息.md')
    if (fs.existsSync(info)) {
      const txt = fs.readFileSync(info, 'utf8')
      const m = txt.match(/^- 提交：(.+)$/m); const t = txt.match(/^- 时间：(.+)$/m)
      console.log(`${n.padEnd(8)} ${(t ? t[1] : '').padEnd(22)} ${m ? m[1] : ''}`)
    } else console.log(n)
  }
}

function snap (label) {
  if (!label) { console.error('用法: node .work/version-snap.js <label>'); process.exit(1) }
  const dir = path.join(DEST_ROOT, label)
  const existed = fs.existsSync(dir)
  const commit = sh('git log -1 --format=%h')
  const subject = sh('git log -1 --format=%s')
  const headTag = sh('git describe --tags --always --dirty')
  fs.mkdirSync(dir, { recursive: true })
  copyDir(ROOT, dir)
  const info = [
    `# 版本快照 ${label}`,
    '',
    `- 时间：${stamp()}`,
    `- 提交：${commit}`,
    `- 标题：${subject}`,
    `- 当时 git describe：${headTag}`,
    `- 说明：${existed ? '覆盖更新了同名快照' : '新快照'}`,
    '',
    '## 内容',
    '- 完整项目源码（.work/ 等）+ 构建产物 Balatro素材图鉴.html + DEVELOPMENT.md',
    '- 本目录不含 .git / node_modules / chromeprofile-cdp / third-party / out 等可重生成目录',
    '',
    '## 怎么回退',
    '1. git 方式（推荐）：`git checkout ' + commit + '`，或 `git revert` 到这个 commit；',
    '2. 文件方式：把这个 _versions\\' + label + '\\ 下的文件复制回 C:\\Users\\18878\\Desktop\\BalatroAssetViewer\\（覆盖）。',
    ''
  ].join('\n')
  fs.writeFileSync(path.join(dir, '版本信息.md'), info, 'utf8')
  const tagName = 'snapshot-' + label
  try { execSync(`git tag -f ${tagName} ${commit}`, { cwd: ROOT, stdio: 'pipe' }) } catch (e) { console.log('tag 失败（可能已存在）:', e.message) }
  console.log('快照完成 → ' + dir)
  console.log('  提交 ' + commit + ' | git tag ' + tagName)
}

const args = process.argv.slice(2)
if (args[1] === 'list') list()
else snap(args[0])
