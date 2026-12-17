/* 第七十八轮（用户反馈的真 bug）：切换预设后效果行没换成那张牌的
   实测证据（连克隆 10 张原版小丑）：
     j_joker → [mult=4]（对）
     j_greedy_joker / j_lusty_joker / j_wrathful_joker / j_gluttenous_joker → 全都显示 [mult=4]
   —— 这四张是"花色小丑"，原版逻辑在源码里是代码、拆不出数值，于是 effects 为空，
   而 mkSet 那句 `effects.length ? effects : MK.effects` **保留了上一张牌（j_joker）的效果行**。
   于是用户看到的是"切了预设，效果没换"（甚至像变成 0）—— 典型的陈旧数据冒充新卡。
   修法：拆不出来就**清空**效果行，把原文留在描述里，并在提示里说清"请自己挑一条"。 */
const fs = require('fs')
const path = require('path')
const F = path.join(__dirname, 'app.js')
let s = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n')
const a = '    effects: effects.length ? effects : MK.effects,'
const hits = s.split(a).length - 1
if (hits !== 1) { console.error('❌ 锚点命中 ' + hits); process.exit(1) }
s = s.replace(a, () => [
  '    /* 拆不出数值就清空效果行，**不再沿用上一张牌的** ——',
  '       否则切换预设时会看着像"效果没换"（实测：四张花色小丑都显示了上一张 j_joker 的 mult=4）。',
  '       原文已经在描述里，效果请用户自己挑一条，生成的 Lua 也如实只带一条注释。 */',
  '    effects: effects,',
].join('\n'))
fs.writeFileSync(F, s)
const b = fs.readFileSync(F, 'utf8')
console.log(b.indexOf('effects: effects,') >= 0 && b.indexOf('effects: effects.length ? effects : MK.effects') < 0
  ? '  ✓ 写回校验：改成清空（旧写法已消失）'
  : '  ❌ 没写进去')
