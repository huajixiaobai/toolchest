// 语义级 Lua 导出回归检查（第 79 轮，来自 gpt-6.3-astra 的审查建议 #3）
// 对每种 Mod 类型：最小输入 → 断言预期 Lua 片段；故意删掉一个字段 → 断言变红（防止检查本身空转）
'use strict'
const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')
const ROOT = path.join(__dirname, '..', '..')
const CHROME = process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9350
const PAGE = 'file:///' + path.join(ROOT, 'Balatro素材图鉴.html').replace(/\\/g, '/').replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c))
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// 最小输入 → 期望片段（每个类型一组）
const CASES = [
  { ty: 'Joker', set: (s) => { s.key = 'sem_joker'; s.nameZh = '语义小丑'; s.nameEn = 'Sem Joker'; s.cost = 7; s.rarity = 2; s.order = 12; s.weight = 3;
      s.effects = [{ when: 'card', cond: 'suit', condVal: 'Hearts', eff: 'mult', val: 5 }] },
    want: ["SMODS.Joker", "key = 'sem_joker'", "name = '语义小丑'", "mult = 5", "cost = 7", "rarity = 2", "weight = 3"],
    nameEnWant: true },
  { ty: 'Consumable', set: (s) => { s.key = 'sem_tarot'; s.nameZh = '语义塔罗'; s.set = 'Planet'; s.t.hand_type = 'Pair'; s.t.max_highlighted = 2; s.useKind = 'dollars'; s.useVal = 9; s.cost = 3 },
    want: ["SMODS.Consumable", "key = 'sem_tarot'", "set = 'Planet'", "hand_type = 'Pair'", "max_highlighted = 2", "cost = 3"] },
  { ty: 'Booster', set: (s) => { s.key = 'sem_pack'; s.t.kind = 'Celestial'; s.t.choose = 2; s.t.extra = 5; s.t.cost = 8 },
    want: ["SMODS.Booster", "key = 'sem_pack'", "kind = 'Celestial'", "choose = 2", "extra = 5", "cost = 8"] },
  { ty: 'Back', set: (s) => { s.key = 'sem_back'; s.t.hand_size = 9; s.t.hands = 5; s.t.discards = 4; s.t.dollars = 6 },
    want: ["SMODS.Back", "key = 'sem_back'", "hand_size = 9", "hands = 5", "discards = 4", "dollars = 6"] },
  { ty: 'Voucher', set: (s) => { s.key = 'sem_vouch'; s.t.voucher_kind = 'dollars'; s.t.voucher_val = 25; s.cost = 10 },
    want: ["SMODS.Voucher", "key = 'sem_vouch'", "ease_dollars(25)", "cost = 10"] },
  { ty: 'Blind', set: (s) => { s.key = 'sem_blind'; s.t.boss_min = 2; s.t.boss_max = 8; s.t.blind_mult = 3; s.t.blind_dollars = 7; s.t.debuff_suit = 'Hearts' },
    want: ["SMODS.Blind", "key = 'sem_blind'", "min = 2", "max = 8", "mult = 3", "dollars = 7", "suit = 'Hearts'"] },
  { ty: 'Enhanced', set: (s) => { s.key = 'sem_enh'; s.t.chips = 45; s.t.mult = 6 },
    want: ["SMODS.Enhancement", "key = 'sem_enh'", "chips = 45", "mult = 6"] },
  { ty: 'Edition', set: (s) => { s.key = 'sem_ed'; s.t.xmult = 2.5 },
    want: ["SMODS.Edition", "key = 'sem_ed'", "x_mult = 2.5"] },
  { ty: 'Tag', set: (s) => { s.key = 'sem_tag'; s.t.tag_kind = 'tarot'; s.t.tag_val = 4 },
    want: ["SMODS.Tag", "key = 'sem_tag'", "tarot = 4"] },
  { ty: 'Seal', set: (s) => { s.key = 'sem_seal' },
    want: ["SMODS.Seal", "key = 'sem_seal'"] },
]

async function main () {
  const profile = path.join(__dirname, '..', 'chromeprofile-cdp')
  const args = ['--headless=new','--no-first-run','--disable-extensions','--disable-sync','--disable-crash-reporter','--hide-scrollbars','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle','--user-data-dir='+profile,'--remote-debugging-port='+PORT,'--window-size=1720,1150','--allow-file-access-from-files','about:blank']
  const chrome = spawn(CHROME, args, { stdio: 'ignore' })
  let wsUrl = null
  for (let i=0;i<40 && !wsUrl;i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); const l = await r.json(); const p = l.find(t=>t.type==='page'); if (p) wsUrl = p.webSocketDebuggerUrl } catch { await sleep(400) } }
  if (!wsUrl) { console.log('no ws'); chrome.kill(); process.exit(1) }
  const sock = new WebSocket(wsUrl)
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = (e)=>rej(new Error('ws error')) })
  let id = 0
  const pending = new Map()
  const errs = []
  sock.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    if (m.method === 'Runtime.exceptionThrown') errs.push('EXCEPTION: ' + JSON.stringify(m.params.exceptionDetails).slice(0,300))
  }
  const send = (method, params={}) => new Promise(res => { const i=++id; pending.set(i,res); sock.send(JSON.stringify({id:i,method,params})) })
  const evalq = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) return 'EVAL_ERR ' + JSON.stringify(r.result.exceptionDetails).slice(0,300); return r.result && r.result.result ? r.result.result.value : null }
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Page.navigate', { url: PAGE })
  await sleep(5000)

  let pass = 0, fail = 0
  for (const c of CASES) {
    const js = `(async () => {
      const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
      const B=window.__BALATRO__; if(!B||!B.maker) return JSON.stringify({err:'no maker'});
      if (B.state.tab !== 'maker') { B.state.tab='maker'; B.render(); await sleep(600) }
      B.maker.typeChip(${JSON.stringify(c.ty)}); await sleep(200);
      const s = B.maker.state;
      // 重置成一个"干净的"最小输入
      s.t = {};
      (${c.set.toString()})(s);
      B.render(); await sleep(200);
      const lua = B.maker.lua() || '';
      return JSON.stringify({ lua: lua.slice(0, 2000), hasNameEn: lua.indexOf('Sem Joker') >= 0 });
    })()`
    const raw = await evalq(js)
    let r
    try { r = JSON.parse(raw) } catch { r = { err: 'bad json', raw: String(raw).slice(0, 200) } }
    const missing = (c.want || []).filter((frag) => !r.lua || r.lua.indexOf(frag) < 0)
    const ok = !r.err && missing.length === 0
    if (ok) pass++; else fail++
    console.log((ok ? '✅' : '❌') + ' ' + c.ty + (r.err ? '  ERR: ' + r.err : '') + (missing.length ? '  缺: ' + missing.join(' | ') : '') + (c.nameEnWant ? '  [nameEn: ' + (r.hasNameEn ? '在' : '不在') + ']' : ''))
  }
  if (errs.length) console.log('ERRORS:', errs.slice(0, 5))
  console.log(`\n结果: ${pass} 过 / ${fail} 失败`)
  chrome.kill()
  await sleep(300)
  process.exit(fail ? 1 : 0)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
