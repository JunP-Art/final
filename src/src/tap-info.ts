import * as ecs from '@8thwall/ecs'

const state = new Map()

ecs.registerComponent({
  name: 'tap-info',
  schema: {
    title: ecs.string,
    message: ecs.string,
  },
  schemaDefaults: {
    title: 'Informacion',
    message: 'Texto de ejemplo. Edita este mensaje en los parametros del componente.',
  },
  add: (world, component) => {
    const { eid } = component
    const title = (component.schema && component.schema.title) || 'Informacion'
    const message = (component.schema && component.schema.message) || ''

    const el = document.createElement('div')
    el.style.position = 'fixed'
    el.style.left = '50%'
    el.style.bottom = '8%'
    el.style.transform = 'translateX(-50%)'
    el.style.maxWidth = '80vw'
    el.style.padding = '16px 18px'
    el.style.background = 'rgba(20,18,32,0.92)'
    el.style.color = '#ffffff'
    el.style.fontFamily = 'system-ui, sans-serif'
    el.style.fontSize = '14px'
    el.style.lineHeight = '1.4'
    el.style.borderRadius = '12px'
    el.style.border = '1px solid rgba(255,255,255,0.2)'
    el.style.boxShadow = '0 8px 24px rgba(0,0,0,0.35)'
    el.style.display = 'none'
    el.style.zIndex = '9999'
    el.style.pointerEvents = 'none'

    const h = document.createElement('div')
    h.textContent = title
    h.style.fontWeight = '700'
    h.style.fontSize = '15px'
    h.style.marginBottom = '6px'

    const p = document.createElement('div')
    p.textContent = message

    el.appendChild(h)
    el.appendChild(p)
    document.body.appendChild(el)

    const onTap = () => {
      el.style.display = el.style.display === 'none' ? 'block' : 'none'
    }

    world.events.addListener(eid, 'click', onTap)
    state.set(eid, { el, onTap })
  },
  remove: (world, component) => {
    const { eid } = component
    const s = state.get(eid)
    if (!s) return
    world.events.removeListener(eid, 'click', s.onTap)
    if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el)
    state.delete(eid)
  },
})
