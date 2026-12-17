/* 第七十七轮（用户反馈：切换预设后效果没变成那张牌的，只是从 +4 变成 +0）
   先量清楚：连续克隆 10 张原版小丑，每张都记录「效果行实际是什么」「那张牌的数据里有什么」。
   我怀疑的根因：第四十九轮我把"找不到数字就编一个 4"改成"找不到就跳过"，
   于是很多小丑拆不出数值 → effects 为空 → mkSet 里那句 `effects.length ? effects : MK.effects`
   会保留**上一张牌的效果**；而若有 config.extra.mult = 0 之类，就会直接显示 0。哪种是真的，看数据。 */
const fs = require('fs')
const path = require('path')
const F = path.join(__dirname, 'verify', 'cdp.js')
let s = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n')
const a = '    r.cloneSummary=(r.cloneByType||[]).map(function(x){'
if (s.split(a).length - 1 !== 1) { console.error('❌ 锚点'); process.exit(1) }
s = s.replace(a, () => [
  '    /* 用户反馈：切换预设后效果行没换成那张牌的。逐张原版小丑量清楚 */',
  '    r.jokerEffects=[];',
  '    {',
  '      const jids=B.maker.itemsByCat("Joker").slice(0,10);',
  '      for (const jid of jids) {',
  '        B.maker.select(0); B.maker.typeChip("Joker"); await __V.wait(220);',
  '        const res2=B.maker.applyClone(jid); await __V.wait(420);',
  '        const st=B.maker.state;',
  '        const d2=B.maker.itemData(jid);',
  '        r.jokerEffects.push({ id:jid,',
  '          effects:(st.effects||[]).map(function(e){ return e.eff+"="+e.val }),',
  '          n:(st.effects||[]).length,',
  '          cfg:(d2&&d2.config)?d2.config.slice(0,90):"",',
  '          text:(st.textZh||"").slice(0,20) });',
  '      }',
  '      r.jokerEffectsSummary=r.jokerEffects.map(function(x){ return x.id+" → ["+x.effects.join(",")+"]"+(x.n?"":"（空！）") }).join("  ||  ");',
  '    }',
  a,
].join('\n'))
fs.writeFileSync(F, s)
console.log('  ✓ 场景加入「10 张小丑克隆后的效果行」测量')
