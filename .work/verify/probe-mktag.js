// 验证 mkTag 重复定义 bug：预览卡上的类型标签是否只显示价格
'use strict'
const { spawn } = require('child_process')
const path = require('path')
const ROOT = path.join(__dirname, '..', '..')
const CHROME = process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9335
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
  const errs = []
  sock.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    if (m.method === 'Runtime.exceptionThrown') errs.push('EXCEPTION: ' + JSON.stringify(m.params.exceptionDetails).slice(0,400))
  }
  const send = (method, params={}) => new Promise(res => { const i=++id; pending.set(i,res); sock.send(JSON.stringify({id:i,method,params})) })
  const evalq = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : null }
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Page.navigate', { url: PAGE })
  await sleep(5000)
  const out = await evalq(`(async () => {
    const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
    const B = window.__BALATRO__;
    const res = {};
    res.hasMaker = !!(B && B.maker);
    if (!res.hasMaker) return JSON.stringify(res);
    // 切到 Mod 制作器
    const names = { Joker:'Joker', Consumable:'Consumable', Booster:'Booster', Voucher:'Voucher', Blind:'Blind', Seal:'Seal', Back:'Back', Enhanced:'Enhanced', Edition:'Edition', Tag:'Tag' };
    res.perType = {};
    B.state.tab = 'maker'; B.render(); await sleep(900);
    for (const [label, type] of Object.entries(names)) {
      try {
        B.maker.typeChip(type);
        await sleep(500);
        const el = document.querySelector('.mkpvname');
        res.perType[label] = el ? el.textContent.trim().slice(0,160) : '(no preview name)';
      } catch (e) { res.perType[label] = 'ERR '+e.message; }
    }
    return JSON.stringify(res);
  })()`, true)
  console.log(out)
  if (errs.length) console.log('ERRORS:', errs)
  chrome.kill()
  await sleep(300)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
