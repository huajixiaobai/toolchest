// Assembles the single-file viewer: shell + css + data + textures + app.
'use strict'
const fs = require('fs')
const path = require('path')

const HERE = __dirname
const OUTDIR = path.join(HERE, '..')
const read = (p) => fs.readFileSync(path.join(HERE, p), 'utf8')

const shell = read('shell.html')
/* 单文件版本来就内嵌全部游戏素材，字体也一起内嵌 —— 界面才和原版一个样 */
const css = read('app.css') + '\n' + require('./fontcss.js').fontFace()
const app = read('app.js')
const luaSrc = read('lua.js')
const modSrc = read('modimport.js')
const glSrc = read('glshaders.js')
const data = read('out/data.json')
const atlas = read('out/atlas.js')

/* ---- gate: every inline <script> payload must parse and must not contain a literal
   </script (which would terminate the tag early and silently kill the whole viewer). ---- */
function gate (inline) {
  for (const [name, src] of Object.entries(inline)) {
    const bad = src.toLowerCase().indexOf('</script')
    if (bad >= 0) throw new Error('inline script "' + name + '" contains </script at offset ' + bad)
    try { new Function(src) } catch (e) { throw new Error('syntax error in inline script "' + name + '": ' + e.message) }
  }
  console.log('gate ✓  ' + Object.keys(inline).join(' / ') + ' 全部语法通过')
}
gate({ lua: luaSrc, glshaders: glSrc, modimport: modSrc, app })

/* ---- 防呆检查（第 79 轮，来自 gpt-6.3-astra 的审查建议）----
   这个项目吃过两次亏，都是"能解析但语义坏了"，语法门禁拦不住：
     ① 同名函数声明被后者静默覆盖（mkTag 被定义了两次，旧版把新版盖掉 → 预览标签全错）；
     ② 函数无条件调用自己（mkPlaceholderText 写成 MK.type==='Joker' ? mkPlaceholderText() : … → 栈溢出）。
   下面把这两类错误挡在打包阶段：要么在源码里修掉，要么别打包。 */
function lintApp (src, label) {
  const problems = []
  const lines = src.split(/\r?\n/)

  // ① 同层同名函数声明 —— JS 函数声明提升，后者覆盖前者，不会报错。
  //    只比「同一缩进」的声明：不同缩进通常是不同作用域（例如 GL 内部 vs 外层 IIFE），不算冲突。
  const fnRe = /^([ \t]*)function\s+([A-Za-z_$][\w$]*)\s*\(/gm
  const declared = new Map()
  let m
  while ((m = fnRe.exec(src))) {
    const indent = m[1].length
    const name = m[2]
    const key = indent + ':' + name
    const line = src.slice(0, m.index).split('\n').length
    if (declared.has(key)) problems.push(`同层同名函数声明 "${name}"：第 ${declared.get(key)} 行与第 ${line} 行（缩进 ${indent}，后者会静默覆盖前者）`)
    declared.set(key, line)
  }

  // ② 函数体里直接调用自己：只看「把自我调用当作 return 值」这种最危险的形态
  //    （mkPlaceholderText 就是 `return MK.type==='Joker' ? mkPlaceholderText() : '…'`）
  //    带终止条件的正规递归（如 return n<=1 ? 1 : f(n-1)）不报 —— 那种有可终止的分支。
  const fnStartRe = /function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g
  while ((m = fnStartRe.exec(src))) {
    const name = m[1]
    const start = src.indexOf('{', m.index)
    if (start < 0) continue
    let depth = 0, i = start
    for (; i < src.length; i++) {
      const ch = src[i]
      if (ch === '{') depth++
      else if (ch === '}') { depth--; if (depth === 0) break }
    }
    const body = src.slice(start + 1, i)
    // 去掉注释与字符串再判断
    const code = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/'[^']*'|"[^"]*"|`[^`]*`/g, '""')
    const selfCall = '\\b' + name.replace(/[$]/g, '\\$') + '\\s*\\('
    const selfCalls = (code.match(new RegExp(selfCall, 'g')) || []).length
    if (!selfCalls) continue
    // 只报「把自我调用当作 return 的返回值」这种形态（mkPlaceholderText 就是这样）。
    // 正常递归（如 filesFromEntry 在 Promise.all 里回调自己）不匹配这里，不报。
    const directReturnSelf = new RegExp('\\breturn\\b[^;\\n]*' + selfCall).test(code)
    if (directReturnSelf) {
      const line = src.slice(0, m.index).split('\n').length
      problems.push(`函数 "${name}"（第 ${line} 行）把自我调用直接作为 return 的返回值 —— 疑似无限递归`)
    }
  }

  if (problems.length) {
    console.error(`\n❌ 防呆检查未通过（${label}）：`)
    for (const p of problems) console.error('   · ' + p)
    throw new Error(`lint failed for ${label}: ${problems.length} problem(s)`)
  }
  return fnCount => fnCount
}
lintApp(app, 'app.js')
console.log('lint ✓  ' + 'app.js 无同名函数声明、无自递归调用')

const put = (src, marker, value) => src.replace(marker, () => value)

let html = shell
/* The same build stamp the web build shows in the status bar. It is hashed over the same
   three viewer files in the same order, so both builds report *the same* number for the
   same code — otherwise a screenshot could not be compared between them. */
const appStamp = require('crypto').createHash('sha256')
  .update([glSrc, modSrc, app].join('\n;\n')).digest('hex').slice(0, 8)
html = put(html, '/*__CSS__*/', css)
html = put(html, '/*__DATA__*/', 'window.__BALATRO_DATA__=' + data + ';')
html = put(html, '/*__ATLAS__*/', atlas)
html = put(html, '/*__LUA__*/', luaSrc)
html = put(html, '/*__GLSHADERS__*/', glSrc)
html = put(html, '/*__MODIMPORT__*/', modSrc)
html = put(html, '/*__APP__*/', 'window.__APP_BUILD__=' + JSON.stringify(appStamp) + ';' + app)

const target = path.join(OUTDIR, 'Balatro素材图鉴.html')
fs.writeFileSync(target, html)
console.log('wrote', target)
console.log('size:', (fs.statSync(target).size / 1048576).toFixed(2), 'MB')

// sanity: no placeholder left, and every atlas referenced by the data is embedded
for (const m of ['/*__CSS__*/', '/*__DATA__*/', '/*__ATLAS__*/', '/*__APP__*/', '/*__LUA__*/', '/*__MODIMPORT__*/', '/*__GLSHADERS__*/']) {
  if (html.includes(m)) throw new Error('placeholder left: ' + m)
}
const D = JSON.parse(data)
const embedded = new Set(Object.keys(JSON.parse(atlas.replace(/^window\.__BALATRO_ATLAS__=/, '').replace(/;\s*$/, ''))))
const missing = Object.values(D.atlases).map((a) => a.file).filter((f) => !embedded.has(f))
if (missing.length) throw new Error('atlas not embedded: ' + [...new Set(missing)].join(', '))
console.log('atlases referenced:', Object.keys(D.atlases).length, '| all embedded ✓')
