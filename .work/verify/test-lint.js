// 验证 bundle.js 的 lint 能抓住那两类历史 bug：临时注入样本，确认被拦
'use strict'
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const BUNDLE = path.join(__dirname, '..', 'bundle.js')

function test (label, mutate) {
  // 备份 app.js
  const appPath = path.resolve(__dirname, '..', 'app.js')
  const orig = fs.readFileSync(appPath, 'utf8')
  try {
    const mutated = mutate(orig)
    fs.writeFileSync(appPath, mutated)
    let out = ''
    try {
      out = execFileSync(process.execPath, [BUNDLE], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 })
      console.log('❌ ' + label + ' : 未被拦截（lint 有漏洞）')
      return false
    } catch (e) {
      // Windows 管道下 stdout/stderr 可能是 Buffer，统一转成 utf8 字符串再匹配
      const s = (b) => (Buffer.isBuffer(b) ? b.toString('utf8') : String(b || ''))
      const msg = s(e.stderr) + s(e.stdout)
      const caught = /同名函数声明|无限递归|lint failed|防呆检查/.test(msg)
      console.log((caught ? '✅ ' : '❌ ') + label + ' : ' + (caught ? '被拦截 ✓' : '拦截但信息不对'))
      if (caught) console.log('     -> ' + msg.split('\n').filter(x => /同名|递归|防呆|lint failed/.test(x)).slice(0, 2).join(' | ').trim().slice(0, 200))
      return caught
    }
  } finally {
    fs.writeFileSync(appPath, orig)
  }
}

let allOk = true
// ① 注入同名函数：在末尾加一个重名的 mkTag
allOk = test('注入同名函数(mkTag 重复)', (s) => s + '\n\nfunction mkTag () { return "dup" }\n') && allOk
// ② 注入自递归：把 mkPlaceholderText 改成调自己
allOk = test('注入自递归(mkPlaceholderText)', (s) => s.replace("return MK.type === 'Joker' ? '（还没有效果：点一下上面的预设，或加一条效果）' : '（这个类型还有专属设置没填）';", "return MK.type === 'Joker' ? mkPlaceholderText() : 'x';")) && allOk
console.log(allOk ? '\n全部注入都被拦截 ✅' : '\n有注入没被拦截 ❌')
process.exit(allOk ? 0 : 1)
