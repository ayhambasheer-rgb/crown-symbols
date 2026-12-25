const $ = s => document.querySelector(s)
const SUFFIX = { outline: '', solid: 'fill1' }, LABEL = { outline: 'Outline', solid: 'Solid' }
const state = { style: 'outline', weight: '300', size: '24', bg: 'light', icon: 'sport_car', live: false }
const url = new URLSearchParams(location.hash.slice(1))
const allowed = { style: Object.keys(SUFFIX), weight: ['200', '300', '400'], size: ['20', '24', '40', '48'], bg: ['light', 'ink', 'orange'] }
for (const k in allowed) if (allowed[k].includes(url.get(k))) state[k] = url.get(k)

let icons = []
const cache = {}
const load = (w = state.weight, z = state.size) => cache[w + z] ??= fetch(`data/${w}-${z}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json() }).catch(e => { delete cache[w + z]; throw e })

// What you see is what you copy: white on ink, ink on everything else.
const colour = bg => bg === 'ink' ? '#FFFFFF' : '#0F1E1D'
function svg(paths, style, size, { bg = state.bg, live = false, shown = size, extra = '' } = {}) {
  const body = `<path d="${style === 'solid' ? paths.s : paths.o}" fill="${live ? 'currentColor' : colour(bg)}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" height="${shown}" viewBox="0 -960 960 960" width="${shown}"${extra}>${body}</svg>`
}
const deco = { extra: ' aria-hidden="true"' }
const fileName = (n = state.icon) => `${n}_wght${state.weight}${SUFFIX[state.style]}_${state.size}px`
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1900) }
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text) }
  catch {
    const a = Object.assign(document.createElement('textarea'), { value: text }); a.style.cssText = 'position:fixed;opacity:0'
    document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove()
    if (!ok) return toast('Copy was blocked by the browser. Use Download instead.')
  }
  toast(done)
}
function save(blob, name) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }

function buildGrid() {
  const by = Map.groupBy ? Map.groupBy(icons, i => i.group) : icons.reduce((m, i) => m.set(i.group, [...(m.get(i.group) ?? []), i]), new Map())
  $('#groups').innerHTML = [...by].map(([g, l]) => `<section><h2>${esc(g)}</h2><ul class="tiles">${l.map(i => `<li data-n="${i.name}" data-k="${esc(`${i.en} ${i.name} ${i.ar} ${g}`.toLowerCase())}"><button type="button" class="tile" aria-pressed="false"><span class="pic"></span><b>${esc(i.en)}</b><small lang="ar" dir="rtl">${esc(i.ar)}</small></button></li>`).join('')}</ul></section>`).join('')
}
let turn = 0
async function draw() {
  const me = ++turn; let data
  try { data = await load() } catch { return toast('The icons did not load. Check your connection and reload.') }
  if (me !== turn) return
  $('#grid').dataset.bg = state.bg
  for (const li of document.querySelectorAll('[data-n]')) {
    li.querySelector('.pic').innerHTML = svg(data[li.dataset.n], state.style, state.size, { shown: 44, ...deco })
    li.firstChild.setAttribute('aria-pressed', li.dataset.n === state.icon)
  }
  await panel(data)
  const h = new URLSearchParams({ icon: state.icon, style: state.style, weight: state.weight, size: state.size, bg: state.bg })
  history.replaceState(null, '', '#' + h)
}
async function panel(data) {
  const me = turn, i = icons.find(x => x.name === state.icon), p = data[i.name]
  const [weights, sizes] = await Promise.all([Promise.all(allowed.weight.map(w => load(w))), Promise.all(allowed.size.map(z => load(state.weight, z)))])
  if (me !== turn) return
  const keep = document.activeElement?.dataset?.id, scroll = $('#panel').scrollTop
  const lines = Array.from({ length: 25 }, (_, k) => `M${k} 0V24M0 ${k}H24`).join('')
  const g = state.bg === 'light' ? '#C5CECC' : state.bg === 'ink' ? '#3A4F4C' : '#D94F00', l = state.bg === 'light' ? '#7C8C89' : state.bg === 'ink' ? '#7C8C89' : '#7A2D00'
  $('#panel').innerHTML = `<div class="top"><div><h2>${esc(i.en)}</h2><p><span lang="ar" dir="rtl">${esc(i.ar)}</span></p></div><button type="button" class="btn quiet close" data-id="close">Close</button></div>
  <div class="pic big" data-bg="${state.bg}"><svg class="guide" viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="${lines}" stroke="${g}" stroke-width=".05"/><path d="M2 2H22V22H2Z" stroke="${l}" stroke-width=".08" stroke-dasharray=".4 .3"/></svg>${svg(p, state.style, state.size, { extra: ` role="img" aria-label="${esc(i.en)}, large preview" style="position:relative"` })}</div>
  <div class="row"><button type="button" class="btn" data-id="copy">Copy SVG</button></div>
  <div class="row"><button type="button" class="btn quiet" data-id="svg">Download SVG</button><button type="button" class="btn quiet" data-id="png">Download PNG</button></div>
  <label class="check"><input type="checkbox" data-id="live" ${state.live ? 'checked' : ''}>Use the text colour in code (currentColor)</label>
  <h3>Every style and weight</h3><div class="matrix">${Object.keys(SUFFIX).map(s => allowed.weight.map((w, k) => `<button type="button" class="pic" data-bg="${state.bg}" data-id="${s}-${w}" data-s="${s}" data-w="${w}" aria-pressed="${s === state.style && w === state.weight}">${svg(weights[k][i.name], s, state.size, { shown: 40, ...deco })}<span>${LABEL[s]} ${w}</span></button>`).join('')).join('')}</div>
  <h3>Real size</h3><div class="pic real" data-bg="${state.bg}">${allowed.size.map((z, k) => `<div>${svg(sizes[k][i.name], state.style, z, deco)}${z}</div>`).join('')}</div>
  <h3>File name</h3><div class="name"><code>${fileName()}.svg</code><button type="button" class="btn" data-id="name">Copy</button></div>
  ${i.mirror_in_arabic ? '<p class="note">Flip this icon left to right in Arabic layouts.</p>' : ''}`
  $('#panel').scrollTop = scroll
  if (keep) $(`#panel [data-id="${keep}"]`)?.focus({ preventScroll: true })
}
const current = async () => svg((await load())[state.icon], state.style, state.size, { live: state.live })

function search() {
  const words = $('#q').value.trim().toLowerCase().replace(/_/g, ' ').split(/\s+/).filter(Boolean); let n = 0
  for (const s of document.querySelectorAll('#groups section')) {
    let here = 0
    for (const li of s.querySelectorAll('li')) { const ok = words.every(w => li.dataset.k.replace(/_/g, ' ').includes(w)); li.hidden = !ok; here += ok }
    s.hidden = !here; n += here
  }
  $('#count').textContent = n === 1 ? '1 icon' : `${n} icons`; $('#count').hidden = !n; $('#none').hidden = !!n
}

$('#bar').addEventListener('change', e => { if (e.target.name in allowed) { state[e.target.name] = e.target.value; draw() } })
$('#q').addEventListener('input', search)
$('#groups').addEventListener('click', e => {
  const li = e.target.closest('[data-n]'); if (!li) return
  state.icon = li.dataset.n; $('#panel').classList.add('open'); $('#panel').scrollTop = 0
  draw().then(() => { if (matchMedia('(max-width:860px)').matches) $('#panel [data-id=close]').focus() })
})
function close() { $('#panel').classList.remove('open'); document.querySelector(`[data-n="${state.icon}"] button`)?.focus() }
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#panel').classList.contains('open')) close() })
$('#panel').addEventListener('click', async e => {
  const b = e.target.closest('[data-id]'); if (!b) return
  const id = b.dataset.id, name = icons.find(x => x.name === state.icon).en
  if (id === 'close') close()
  else if (id === 'copy') copy(await current(), `${name} copied`)
  else if (id === 'name') copy(fileName() + '.svg', 'File name copied')
  else if (id === 'svg') { save(new Blob([await current() + '\n'], { type: 'image/svg+xml' }), fileName() + '.svg'); toast(`${name} downloaded`) }
  else if (id === 'png') {
    const px = 512, img = new Image(), s = svg((await load())[state.icon], state.style, state.size, { shown: px })
    img.src = 'data:image/svg+xml,' + encodeURIComponent(s); await img.decode()
    const c = Object.assign(document.createElement('canvas'), { width: px, height: px }); c.getContext('2d').drawImage(img, 0, 0, px, px)
    c.toBlob(x => { save(x, `${fileName()}_512.png`); toast(`${name} downloaded, 512 px`) })
  } else if (id === 'live') state.live = b.checked
  else if (b.dataset.s) { state.style = b.dataset.s; state.weight = b.dataset.w; sync(); draw() }
})
function sync() { for (const k in allowed) document.querySelector(`input[name="${k}"][value="${state[k]}"]`).checked = true }
const fit = () => document.documentElement.style.setProperty('--bar', $('#bar').offsetHeight + 'px')
addEventListener('resize', fit)

try {
  icons = await fetch('data/icons.json').then(r => r.json())
  if (icons.some(i => i.name === url.get('icon'))) state.icon = url.get('icon')
  buildGrid(); sync(); search(); fit(); await draw()
} catch { $('#count').textContent = 'The icons did not load. Check your connection and reload.' }
