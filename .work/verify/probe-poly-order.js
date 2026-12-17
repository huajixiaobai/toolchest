// 验证多彩版本 ×1.5 的结算顺序：应当在小丑自身效果之后
'use strict'
const { spawn } = require('child_process')
const path = require('path')
const ROOT = path.join(__dirname, '..', '..')
const CHROME = process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9352
const PAGE = 'file:///' + path.join(ROOT, 'Balatro素材图鉴.html').replace(/\\/g, '/').replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c))
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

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
  sock.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } }
  const send = (method, params={}) => new Promise(res => { const i=++id; pending.set(i,res); sock.send(JSON.stringify({id:i,method,params})) })
  const evalq = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) return 'EVAL_ERR ' + JSON.stringify(r.result.exceptionDetails).slice(0,300); return r.result && r.result.result ? r.result.result.value : null }
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Page.navigate', { url: PAGE })
  await sleep(5000)

  const out = await evalq(`(async () => {
    const B = window.__BALATRO__;
    const res = {};
    try {
      // 一手对子：2 张 Q（10 筹码 + 20 筹码 = 30）+ 3 张杂牌；基础 10 筹码 + 2 倍率（Pair）
      // 加一张 +4 倍率的小丑 j_joker，版本设成 e_polychrome
      B.score.setHand([['Q','H'],['Q','S']], ['j_joker']);
      // 找 state
      const st = B.score.state; // SC
      // 设版本
      if (st && st.jokers && st.jokers[0]) st.jokers[0].ed = 'e_polychrome';
      B.render && B.render();
      const c1 = B.score.compute();
      res.withPoly = { chips: c1.chips, mult: c1.mult, score: c1.score };
      // 不带版本
      if (st && st.jokers && st.jokers[0]) st.jokers[0].ed = '';
      const c2 = B.score.compute();
      res.noPoly = { chips: c2.chips, mult: c2.mult, score: c2.score };
      // 预期: 基础 mult=2, j_joker +4 => (2+4)*1.5 = 9（旧行为 2*1.5+4 = 7）
      res.expectPolyMult = (c2.mult + 4) * 1.5;
    } catch(e) { res.err = e.message }
    return JSON.stringify(res);
  })()`, true)
  console.log(out)
  chrome.kill()
  await sleep(300)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
