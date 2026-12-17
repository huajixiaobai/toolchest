// 验证 lua 语义检查的"反向"：把一个期望字段从源码删掉，确认检查变红（防止检查空转）
'use strict'
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const APP = path.join(__dirname, '..', 'app.js')
const FILE = path.join(__dirname, 'test-lua-semantic.js')

// 注意：不能用 process.exit() 提前退出 —— 那会跳过 finally，导致 app.js 留下被改坏的版本！
// 所以改成：把结果算完、还原完，最后再 exit。
const orig = fs.readFileSync(APP, 'utf8')
const needle = "L.push('    cost = ' + MK.cost + ',');"
const hits = orig.split(needle).length - 1
if (hits < 1) { console.log('锚点没找到'); process.exit(1) }
const mutated = orig.replace(needle, "L.push('    cost = 999 + ' + 0);")
let red = false
try {
  fs.writeFileSync(APP, mutated)
  execFileSync(process.execPath, [path.join(__dirname, '..', 'bundle.js')], { stdio: 'ignore', timeout: 120000 })
  let out = ''
  try { out = execFileSync(process.execPath, [FILE], { encoding: 'utf8', stdio: ['ignore','pipe','pipe'], timeout: 300000 }) } catch (e) { out = (e.stdout || '') + (e.stderr || '') }
  red = /❌/.test(out) && /cost = 7/.test(out)
  console.log(red ? '✅ 反向验证通过：删掉 cost 后检查变红' : '❌ 反向验证失败：检查没变红')
  console.log(out.split('\n').filter(x => /Joker|结果/.test(x)).join('\n').slice(0, 300))
} finally {
  fs.writeFileSync(APP, orig)
  execFileSync(process.execPath, [path.join(__dirname, '..', 'bundle.js')], { stdio: 'ignore', timeout: 120000 })
  console.log('(已还原源码并重建)')
}
process.exit(red ? 0 : 1)
