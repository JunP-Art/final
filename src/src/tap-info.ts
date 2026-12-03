import * as ecs from '@8thwall/ecs'
import * as THREE from 'three'

const instances = []
let tapped = false

const camOf = (world) => (world && world.three && world.three.camera) || null

const rootOf = (world, eid) => {
  try {
    const comp = ecs.Threejs.get(world, eid)
    if (!comp) return null
    return comp.object3D || comp
  } catch (e) {
    return null
  }
}

const hideCard = (item) => {
  item.open = false
  item.el.style.display = 'none'
}

const showCard = (item) => {
  instances.forEach((other) => {
    if (other.eid !== item.eid) hideCard(other)
  })
  item.open = true
  item.el.style.display = 'block'
}

const bindTap = (world) => {
  if (tapped) return
  tapped = true
  const raycaster = new THREE.Raycaster()
  const point = new THREE.Vector2()
  const handle = (ev) => {
    const camera = camOf(world)
    if (!camera) return
    const dom = (world.three && world.three.renderer && world.three.renderer.domElement) || document.querySelector('canvas')
    if (!dom) return
    const rect = dom.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    point.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
    point.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(point, camera)
    let hit = null
    let dist = Infinity
    instances.forEach((item) => {
      if (!item.root) item.root = rootOf(world, item.eid)
      if (!item.root) return
      const hits = raycaster.intersectObject(item.root, true)
      if (hits.length && hits[0].distance < dist) {
        dist = hits[0].distance
        hit = item
      }
    })
    if (!hit) {
      instances.forEach((item) => hideCard(item))
      return
    }
    if (hit.open) hideCard(hit)
    else showCard(hit)
  }
  window.addEventListener('pointerup', handle, true)
}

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

    const titleEl = document.createElement('div')
    titleEl.style.fontWeight = '700'
    titleEl.style.fontSize = '15px'
    titleEl.style.marginBottom = '6px'
    titleEl.textContent = title

    const msgEl = document.createElement('div')
    msgEl.textContent = message

    el.appendChild(titleEl)
    el.appendChild(msgEl)
    document.body.appendChild(el)

    instances.push({ eid, el, root: rootOf(world, eid), open: false })
    bindTap(world)
  },
  remove: (world, component) => {
    const i = instances.findIndex((item) => item.eid === component.eid)
    if (i >= 0) {
      instances[i].el.remove()
      instances.splice(i, 1)
    }
  },
})
