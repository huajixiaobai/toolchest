// 验证 encodeGIF 输出以 0x3B trailer 结尾 + 空帧返回 null
'use strict'
const { spawn } = require('child_process')
const path = require('path')
const ROOT = path.join(__dirname, '..', '..')
const CHROME = process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9351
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
      // 用 compose 生成两帧
      const spec = { center: { atlas: 'centers', pos: { x: 0, y: 0 } } };
      const f1 = B.compose(spec, 2, 0), f2 = B.compose(spec, 2, 0.5);
      const gif = B.encodeGIF([f1, f2], 100, [0,0,0], {});
      res.gifLen = gif ? gif.length : null;
      res.lastByte = gif ? gif[gif.length-1] : null;
      res.isTrailer = gif ? gif[gif.length-1] === 0x3b : null;
      res.magic = gif ? String.fromCharCode(gif[0],gif[1],gif[2],gif[3],gif[4],gif[5]) : null;
      // 空帧
      res.empty = B.encodeGIF([], 100, [0,0,0], {});
    } catch(e) { res.err = e.message }
    return JSON.stringify(res);
  })()`, true)
  console.log(out)
  chrome.kill()
  await sleep(300)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
