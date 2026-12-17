// 验证 Enhanced/Edition 默认 config 缺失 bug
'use strict'
const { spawn } = require('child_process')
const path = require('path')
const ROOT = path.join(__dirname, '..', '..')
const CHROME = process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9339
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
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const B=window.__BALATRO__; const R={};
    B.state.tab='maker'; B.render(); await sleep(800);
    R.enhanced={};
    B.maker.typeChip('Enhanced'); await sleep(200);
    // UI 显示的默认值
    const inp = document.querySelector('[data-mkt=chips]');
    R.enhanced.uiChips = inp ? inp.value : null;
    R.enhanced.tBefore = JSON.stringify(B.maker.state.t);
    R.enhanced.luaBefore = (B.maker.lua().match(/config = \\{[^}]*\\}/) || [''])[0];
    // 手动改一次
    if(inp){ inp.value='45'; inp.dispatchEvent(new Event('input',{bubbles:true})); await sleep(200) }
    R.enhanced.tAfter = JSON.stringify(B.maker.state.t);
    R.enhanced.luaAfter = (B.maker.lua().match(/config = \\{[^}]*\\}/) || [''])[0];
    return JSON.stringify(R);
  })()`, true)
  console.log(out)
  chrome.kill()
  await sleep(300)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
