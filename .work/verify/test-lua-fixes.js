// 精确验证 lua.js 的 5 个修复
'use strict'
const L = require('../lua.js')
// 构造 Lua 源码: "\65abc" （Lua 十进制转义 65 = 'A'）
const src1 = '"\\65abc"'
console.log('src1 =', src1)
const t1 = L.tokenize(src1)
console.log('1. \\65abc ->', JSON.stringify(t1[0].v), '期望 Aabc')

const src2 = '"\\u{110000}"'
const t2 = L.tokenize(src2)
console.log('2. \\u{110000} ->', JSON.stringify(t2[0].v), '（不抛错）')

const src3 = '-- SMODS.Joker{ key = "fake" }\nSMODS.Joker{ key = "real" }\n'
const d = L.extractDecls(src3)
console.log('3. extractDecls keys:', d.map((x) => x.table && x.table.key))

const t4 = L.tokenize('[[\r\nabc]]')
console.log('4. long CRLF ->', JSON.stringify(t4[0].v), '期望 abc')

const t5 = L.tokenize('1. 1.e3')
console.log('5. numbers ->', JSON.stringify(t5.filter((x) => x.t === 'num').map((x) => x.v)))
