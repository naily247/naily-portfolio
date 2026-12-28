/* eslint-disable */
// Plexus Network Spin — Originkit

// Delivered by Originkit · stack: nextjs
"use client";

import * as React from "react"
import { useEffect, useRef } from "react"
import type { MotionValue } from "motion/react"
/** Tuning values. Stripped at publish; the tuned values are baked in here. */
const ADVANCED_DEFAULTS = {
    seed: 7,
    coreShare: 16,
    coreSpread: 4,
    coreBreath: 120,
    strandCount: 16,
    strandStep: 11,
    strandTurn: 45,
    siblingShare: 55,
    siblingSpread: 4,
    loneShare: 12,
    cloudRadius: 88,
    slab: 50,
    maxLinks: 6,
    cycle: 1760,
    wobble: 3,
    linkPulse: 70,
    turnRate: 0,
    startAngle: 0,
    tilt: 4,
    centerX: 50,
    centerY: 50,
    lineWidth: 10,
    lineAlpha: 100,
    longAlpha: 30,
    backFade: 40,
    nodeSize: 2,
    nodeAlpha: 30,
    whiteShare: 8,
    whiteColor: "#FFD8D4",
    specks: 40,
    speckAlpha: 55,
    pointerTilt: 20,
    glowRadius: 22,
    glowBoost: 120,
    pressSpin: 60,
    hover: 24,
    grain: 0,
    vignette: 0,
}

// ── moved controls (builder) ──
/**
 * Controls moved in the builder: into Advanced, out of it, or into groups of
 * their own. The code reads each one where it was first written, so the props
 * are put back in that shape before anything reads them.
 */
const MOVED_CONTROLS: { into: Record<string, string>; out: Record<string, string> } = {"into":{},"out":{"hover":"advanced"}}
const GROUP_FALLBACKS: Record<string, any> = { advanced: ADVANCED_DEFAULTS }
function withMovedControls(props: any): any {
    const out = { ...props }
    for (const [k, g] of Object.entries(MOVED_CONTROLS.into)) out[k] = props?.[g]?.[k] ?? GROUP_FALLBACKS[g]?.[k]
    for (const [k, g] of Object.entries(MOVED_CONTROLS.out)) {
        if (out[k] !== undefined) out[g] = { ...(out[g] ?? {}), [k]: out[k] }
    }
    return out
}
// ── /moved controls ──

type Adv = typeof ADVANCED_DEFAULTS

type Cloud = {
    n: number
    x: Float32Array
    y: Float32Array
    z: Float32Array
    kind: Uint8Array
    white: Uint8Array
    wa: Float32Array
    wb: Float32Array
    wp: Float32Array
    la: Uint16Array
    lb: Uint16Array
    lp: Float32Array
    links: number
    linkD: number
}

type Specks = {
    n: number
    x: Float32Array
    y: Float32Array
    z: Float32Array
}

function mulberry32(a: number) {
    return function () {
        a |= 0
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function clamp01(v: number) {
    return v < 0 ? 0 : v > 1 ? 1 : v
}

function buildCloud(count: number, linkPct: number, adv: Adv): Cloud {
    const rnd = mulberry32(Math.round(adv.seed) * 9973 + 1)
    const g = () => {
        let u = 0
        while (u === 0) u = rnd()
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * rnd())
    }
    const n = Math.max(8, Math.round(count))
    const xs: number[] = []
    const ys: number[] = []
    const zs: number[] = []
    const kinds: number[] = []
    const push = (x: number, y: number, z: number, k: number) => {
        if (xs.length >= n) return
        xs.push(x)
        ys.push(y)
        zs.push(z)
        kinds.push(k)
    }
    const radius = Math.max(0.2, adv.cloudRadius / 100)
    const coreSpread = Math.max(0.005, adv.coreSpread / 100)
    const nCore = Math.round(n * clamp01(adv.coreShare / 100))
    const nLone = Math.round(n * clamp01(adv.loneShare / 100))
    for (let i = 0; i < nCore; i++) {
        push(g() * coreSpread, g() * coreSpread * 0.85, g() * coreSpread, 0)
    }
    const strands = Math.max(1, Math.round(adv.strandCount))
    const perStrand = Math.max(1, Math.ceil((n - nCore - nLone) / strands))
    const step0 = Math.max(0.02, adv.strandStep / 100)
    const turn = adv.strandTurn / 100
    const sib = clamp01(adv.siblingShare / 100)
    const sibSpread = Math.max(0.005, adv.siblingSpread / 100)
    for (let s = 0; s < strands; s++) {
        let px: number, py: number, pz: number
        if (s % 4 === 0) {
            px = g() * 0.1
            py = g() * 0.1
            pz = g() * 0.1
        } else {
            do {
                px = rnd() * 2 - 1
                py = rnd() * 2 - 1
                pz = rnd() * 2 - 1
            } while (px * px + py * py + pz * pz > 1)
            px *= radius * 0.8
            py *= radius * 0.8
            pz *= radius * 0.8
        }
        let dx = g(),
            dy = g(),
            dz = g()
        let dl = Math.hypot(dx, dy, dz) || 1
        dx /= dl
        dy /= dl
        dz /= dl
        let placed = 0
        while (placed < perStrand && xs.length < n - nLone) {
            push(px, py, pz, 1)
            placed++
            if (rnd() < sib && placed < perStrand) {
                push(px + g() * sibSpread, py + g() * sibSpread, pz + g() * sibSpread, 1)
                placed++
            }
            dx += g() * turn
            dy += g() * turn
            dz += g() * turn
            const r = Math.hypot(px, py, pz)
            if (r > radius * 0.85) {
                dx -= (px / r) * 1.5
                dy -= (py / r) * 1.5
                dz -= (pz / r) * 1.5
            }
            dl = Math.hypot(dx, dy, dz) || 1
            dx /= dl
            dy /= dl
            dz /= dl
            const step = step0 * (0.6 + 0.8 * rnd())
            px += dx * step
            py += dy * step
            pz += dz * step
        }
    }
    while (xs.length < n) {
        let px: number, py: number, pz: number
        do {
            px = rnd() * 2 - 1
            py = rnd() * 2 - 1
            pz = rnd() * 2 - 1
        } while (px * px + py * py + pz * pz > 1)
        push(px * radius, py * radius, pz * radius, 2)
    }
    const slab = Math.max(0.05, adv.slab / 100)
    const N = xs.length
    const x = new Float32Array(N)
    const y = new Float32Array(N)
    const z = new Float32Array(N)
    const kind = new Uint8Array(N)
    const white = new Uint8Array(N)
    const wa = new Float32Array(N * 3)
    const wb = new Float32Array(N * 3)
    const wp = new Float32Array(N)
    const wr = mulberry32(Math.round(adv.seed) * 31 + 5)
    const ws = clamp01(adv.whiteShare / 100)
    for (let i = 0; i < N; i++) {
        x[i] = xs[i]
        y[i] = ys[i]
        z[i] = zs[i] * slab
        kind[i] = kinds[i]
        white[i] = wr() < ws ? 1 : 0
        for (let k = 0; k < 3; k++) {
            wa[i * 3 + k] = g() * 0.6
            wb[i * 3 + k] = g() * 0.6
        }
        wp[i] = rnd() * Math.PI * 2
    }
    const linkD = Math.max(0.02, linkPct / 100)
    const reach = linkD * 1.08
    const pairs: { i: number; j: number; d: number }[] = []
    for (let i = 0; i < N; i++) {
        if (kind[i] === 2) continue
        for (let j = i + 1; j < N; j++) {
            if (kind[j] === 2) continue
            const d = Math.hypot(x[i] - x[j], y[i] - y[j], z[i] - z[j])
            if (d < reach) pairs.push({ i, j, d })
        }
    }
    pairs.sort((a, b) => a.d - b.d)
    const cap = Math.max(1, Math.round(adv.maxLinks)) + 1
    const deg = new Uint8Array(N)
    const la: number[] = []
    const lb: number[] = []
    const lp: number[] = []
    for (const p of pairs) {
        if (deg[p.i] >= cap || deg[p.j] >= cap) continue
        deg[p.i]++
        deg[p.j]++
        la.push(p.i)
        lb.push(p.j)
        if (kind[p.i] === 0 || kind[p.j] === 0) {
            lp.push((rnd() - 0.5) * 0.6)
        } else {
            const mx = (x[p.i] + x[p.j]) * 0.5
            const my = (y[p.i] + y[p.j]) * 0.5
            const mz = (z[p.i] + z[p.j]) * 0.5
            lp.push(2.6 * mx + 1.8 * my - 2.2 * mz + (rnd() - 0.5) * 1.2)
        }
    }
    return {
        n: N,
        x,
        y,
        z,
        kind,
        white,
        wa,
        wb,
        wp,
        la: Uint16Array.from(la),
        lb: Uint16Array.from(lb),
        lp: Float32Array.from(lp),
        links: la.length,
        linkD,
    }
}

function buildSpecks(count: number, seed: number, xMax: number, yMax: number): Specks {
    const rnd = mulberry32(Math.round(seed) * 7919 + 3)
    const n = Math.max(0, Math.round(count))
    const x = new Float32Array(n)
    const y = new Float32Array(n)
    const z = new Float32Array(n)
    for (let i = 0; i < n; i++) {
        const phi = rnd() * Math.PI * 2
        const rho = xMax * Math.sqrt(0.08 + 0.92 * rnd())
        x[i] = rho * Math.cos(phi)
        z[i] = rho * Math.sin(phi)
        y[i] = (rnd() * 2 - 1) * yMax
    }
    return { n, x, y, z }
}

/**
 * Plexus Network Spin — a 3D cloud of red points joined by fine lines around a
 * bright knot; the points drift on a short loop while links fade in and out.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 800
 */
function __OriginkitBase_PlexusNetworkSpin(
    rawProps: Record<string, unknown>
) {
    const props = withMovedControls(rawProps)
    const {
        background = "#000000",
        baseColor = "#2214E3",
        nodeColor = "#5C3BFF",
        speed = 44,
        scale = 100,
        density = 1200,
        linkDistance = 22,
        depth = 100,
        style,
    } = props

    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const propsRef = useRef(props)
    propsRef.current = props

    useEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        if (!root || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        let W = 0
        let H = 0
        let dpr = 1
        const resize = () => {
            W = root.offsetWidth
            H = root.offsetHeight
            dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.max(1, Math.round(W * dpr))
            canvas.height = Math.max(1, Math.round(H * dpr))
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(root)

        const mq =
            typeof window.matchMedia === "function"
                ? window.matchMedia("(prefers-reduced-motion: reduce)")
                : null

        const pointer = { tx: 0.5, ty: 0.5, x: 0.5, y: 0.5, inside: 0, over: 0, isDown: 0, down: 0 }
        const onMove = (e: PointerEvent) => {
            const w = root.offsetWidth || 1
            const h = root.offsetHeight || 1
            pointer.tx = e.offsetX / w
            pointer.ty = e.offsetY / h
            pointer.inside = 1
        }
        const onEnter = (e: PointerEvent) => {
            onMove(e)
            pointer.inside = 1
        }
        const onLeave = () => {
            pointer.inside = 0
        }
        const onDown = (e: PointerEvent) => {
            onMove(e)
            pointer.isDown = 1
        }
        const onUp = () => {
            pointer.isDown = 0
        }
        root.addEventListener("pointermove", onMove)
        root.addEventListener("pointerenter", onEnter)
        root.addEventListener("pointerleave", onLeave)
        root.addEventListener("pointerdown", onDown)
        window.addEventListener("pointerup", onUp)
        window.addEventListener("pointercancel", onUp)

        let grainCanvas: HTMLCanvasElement | null = null
        const getGrain = () => {
            if (grainCanvas) return grainCanvas
            const c = document.createElement("canvas")
            c.width = 128
            c.height = 128
            const gctx = c.getContext("2d")
            if (gctx) {
                const img = gctx.createImageData(128, 128)
                for (let i = 0; i < img.data.length; i += 4) {
                    const v = Math.random() * 255
                    img.data[i] = v
                    img.data[i + 1] = v
                    img.data[i + 2] = v
                    img.data[i + 3] = 255
                }
                gctx.putImageData(img, 0, 0)
            }
            grainCanvas = c
            return c
        }

        let cloud: Cloud | null = null
        let cloudKey = ""
        let specks: Specks | null = null
        let speckKey = ""
        let wx = new Float32Array(0)
        let wy = new Float32Array(0)
        let wz = new Float32Array(0)
        let sx = new Float32Array(0)
        let sy = new Float32Array(0)
        let sf = new Float32Array(0)
        let ss = new Float32Array(0)

        let angle = 0
        let clock = 0
        let last = -1
        let raf = 0
        let onScreen = typeof IntersectionObserver === "undefined"
        let disposed = false

        // Optional per-instance rendering budget.
        const frameInterval = propsRef.current.frameInterval as MotionValue<number> | undefined
        const shouldRender = () =>
            onScreen && !document.hidden && (frameInterval?.get() ?? 0) >= 0

        const tick = (now: number) => {
            raf = 0
            if (disposed || !shouldRender()) {
                last = -1
                return
            }
            raf = requestAnimationFrame(tick)
            const interval = frameInterval?.get() ?? 0
            if (interval > 0 && last >= 0 && now - last < interval) return

            const p = propsRef.current
            const adv: Adv = { ...ADVANCED_DEFAULTS, ...(p.advanced ?? {}) }
            const dt = last < 0 ? 0 : Math.min(1 / 20, (now - last) / 1000)
            last = now
            if (W <= 0 || H <= 0) return

            const dens = p.density ?? 700
            const linkPct = p.linkDistance ?? 22
            const key = [
                dens, linkPct, adv.seed, adv.coreShare, adv.coreSpread, adv.strandCount,
                adv.strandStep, adv.strandTurn, adv.siblingShare, adv.siblingSpread,
                adv.loneShare, adv.cloudRadius, adv.slab, adv.maxLinks, adv.whiteShare,
            ].join("|")
            if (!cloud || key !== cloudKey) {
                cloud = buildCloud(dens, linkPct, adv)
                cloudKey = key
                wx = new Float32Array(cloud.n)
                wy = new Float32Array(cloud.n)
                wz = new Float32Array(cloud.n)
                sx = new Float32Array(cloud.n)
                sy = new Float32Array(cloud.n)
                sf = new Float32Array(cloud.n)
                ss = new Float32Array(cloud.n)
            }

            const scl = Math.max(0.1, (p.scale ?? 100) / 100)
            const R = H * 0.46 * scl
            const xMax = (W * 0.55) / R
            const yMax = (H * 0.48) / R
            const sKey = [adv.specks, adv.seed, xMax.toFixed(2), yMax.toFixed(2)].join("|")
            if (!specks || sKey !== speckKey) {
                specks = buildSpecks(adv.specks, adv.seed, xMax, yMax)
                speckKey = sKey
            }

            // pointer easing
            const hoverK = Math.max(0, adv.hover) / 50
            const ease = 1 - Math.exp(-dt * 6)
            pointer.x += (pointer.tx - pointer.x) * ease
            pointer.y += (pointer.ty - pointer.y) * ease
            pointer.over += (pointer.inside - pointer.over) * (1 - Math.exp(-dt * 4))
            pointer.down += (pointer.isDown - pointer.down) * (1 - Math.exp(-dt * 5))

            const reduce = !!(mq && mq.matches)
            const spd = Math.max(0, p.speed ?? 50) / 50
            if (!reduce) {
                clock += dt * spd
                const spin = adv.turnRate + adv.pressSpin * pointer.down * hoverK
                angle += dt * ((spin * Math.PI) / 180) * spd
            }
            const period = Math.max(200, adv.cycle) / 1000
            const th = ((clock % period) / period) * Math.PI * 2

            const tiltR = (adv.pointerTilt * Math.PI) / 180
            const yaw =
                (adv.startAngle * Math.PI) / 180 +
                angle +
                (pointer.x - 0.5) * 2 * tiltR * pointer.over * hoverK
            const pitch =
                (adv.tilt * Math.PI) / 180 +
                (pointer.y - 0.5) * 2 * tiltR * 0.6 * pointer.over * hoverK
            const cy0 = Math.cos(yaw)
            const sy0 = Math.sin(yaw)
            const cp = Math.cos(pitch)
            const sp = Math.sin(pitch)
            const f = 1.5 + (100 - Math.max(0, Math.min(100, p.depth ?? 60))) * 0.025
            const cx = (W * adv.centerX) / 100
            const cyc = (H * adv.centerY) / 100
            const backFade = clamp01(adv.backFade / 100)

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.globalCompositeOperation = "source-over"
            ctx.globalAlpha = 1
            ctx.fillStyle = p.background ?? "#000000"
            ctx.clearRect(0, 0, W, H)
            ctx.fillRect(0, 0, W, H)

            const c = cloud
            const wob = Math.max(0, adv.wobble) / 100
            const breath = 1 + (Math.max(0, adv.coreBreath) / 100) * (0.5 - 0.5 * Math.cos(th))
            for (let i = 0; i < c.n; i++) {
                let x = c.x[i]
                let y = c.y[i]
                let z = c.z[i]
                if (c.kind[i] === 0) {
                    x *= breath
                    y *= breath
                    z *= breath
                }
                const s1 = Math.sin(th + c.wp[i])
                const c1 = Math.cos(th + c.wp[i] * 1.7)
                const j = i * 3
                x += wob * (c.wa[j] * s1 + c.wb[j] * c1)
                y += wob * (c.wa[j + 1] * s1 + c.wb[j + 1] * c1)
                z += wob * (c.wa[j + 2] * s1 + c.wb[j + 2] * c1)
                wx[i] = x
                wy[i] = y
                wz[i] = z
                const x1 = x * cy0 + z * sy0
                const z1 = -x * sy0 + z * cy0
                const y1 = y * cp - z1 * sp
                const z2 = y * sp + z1 * cp
                const den = f + z2
                const s = den > 0.3 ? f / den : 0
                ss[i] = s
                sx[i] = cx + x1 * s * R
                sy[i] = cyc + y1 * s * R
                sf[i] = backFade + (1 - backFade) * clamp01(0.5 - z2 * 0.7)
            }

            // links: cut by live distance, faded in and out on the loop
            ctx.globalCompositeOperation = "lighter"
            ctx.strokeStyle = p.baseColor ?? "#E3141A"
            ctx.lineWidth = Math.max(0.1, adv.lineWidth / 10)
            ctx.lineCap = "round"
            const lineA = adv.lineAlpha / 100
            const longA = clamp01(adv.longAlpha / 100)
            const pulseK = clamp01(adv.linkPulse / 100)
            const glowR = Math.max(1, (H * adv.glowRadius) / 100)
            const glowK = (adv.glowBoost / 100) * pointer.over * hoverK
            const pxp = pointer.x * W
            const pyp = pointer.y * H
            const linkD = c.linkD
            const baseW = Math.max(0.1, adv.lineWidth / 10)
            // soft light pooled under the pointer
            if (glowK > 0.001) {
                const halo = ctx.createRadialGradient(pxp, pyp, 0, pxp, pyp, glowR * 1.2)
                halo.addColorStop(0, p.baseColor ?? "#E3141A")
                halo.addColorStop(1, "rgba(0,0,0,0)")
                ctx.globalAlpha = Math.min(0.35, 0.08 * glowK)
                ctx.fillStyle = halo
                ctx.fillRect(pxp - glowR * 1.2, pyp - glowR * 1.2, glowR * 2.4, glowR * 2.4)
            }
            for (let k = 0; k < c.links; k++) {
                const a = c.la[k]
                const b = c.lb[k]
                if (ss[a] === 0 || ss[b] === 0) continue
                const d = Math.hypot(wx[a] - wx[b], wy[a] - wy[b], wz[a] - wz[b])
                if (d >= linkD) continue
                const t = 1 - d / linkD
                const edge = t < 0.15 ? t / 0.15 : 1
                const wave = 0.5 + 0.5 * Math.cos(th - c.lp[k])
                const pulse = 1 - pulseK + pulseK * wave * wave
                let alpha =
                    lineA * (longA + (1 - longA) * t * t) * edge * pulse * Math.min(sf[a], sf[b])
                let lh = 0
                if (glowK > 0.001) {
                    const mx = (sx[a] + sx[b]) * 0.5 - pxp
                    const my = (sy[a] + sy[b]) * 0.5 - pyp
                    const q = Math.max(0, 1 - Math.hypot(mx, my) / glowR)
                    lh = glowK * q * q
                    alpha *= 1 + lh * 1.5
                }
                if (alpha <= 0.004) continue
                ctx.globalAlpha = Math.min(1, alpha)
                ctx.beginPath()
                ctx.moveTo(sx[a], sy[a])
                ctx.lineTo(sx[b], sy[b])
                ctx.stroke()
                if (lh > 0.02) {
                    // wide faint second stroke: the line blooms near the pointer
                    ctx.lineWidth = baseW * (2 + 2 * Math.min(1, lh))
                    ctx.globalAlpha = Math.min(0.6, alpha * 0.35 * Math.min(1, lh))
                    ctx.stroke()
                    ctx.lineWidth = baseW
                }
            }

            // nodes
            const unit = (H / 500) * 0.6 * Math.max(0.5, adv.nodeSize)
            const speckA = clamp01(adv.speckAlpha / 100)
            const nodeA = clamp01(adv.nodeAlpha / 100)
            ctx.fillStyle = p.nodeColor ?? "#FF3B3B"
            const nodeGlow = (i: number) => {
                if (glowK <= 0.001) return 0
                const q = Math.max(0, 1 - Math.hypot(sx[i] - pxp, sy[i] - pyp) / glowR)
                return glowK * q * q
            }
            const drawNode = (i: number, r0: number, a0: number) => {
                const h = nodeGlow(i)
                const r = r0 * (1 + 0.7 * Math.min(2, h))
                const a = a0 * (1 + 2.5 * h)
                ctx.globalAlpha = Math.min(1, a)
                ctx.fillRect(sx[i] - r / 2, sy[i] - r / 2, r, r)
                if (h > 0.05) {
                    // halo around nodes in the hovered area
                    ctx.globalAlpha = Math.min(0.5, a0 * 0.6 * Math.min(1.5, h))
                    ctx.beginPath()
                    ctx.arc(sx[i], sy[i], r * 2.2, 0, Math.PI * 2)
                    ctx.fill()
                }
            }
            for (let i = 0; i < c.n; i++) {
                if (ss[i] === 0 || c.white[i]) continue
                drawNode(i, unit * ss[i] * 0.8, (c.kind[i] === 2 ? speckA : nodeA) * sf[i])
            }
            ctx.fillStyle = adv.whiteColor
            for (let i = 0; i < c.n; i++) {
                if (ss[i] === 0 || !c.white[i]) continue
                drawNode(i, unit * ss[i] * 1.2, (c.kind[i] === 2 ? speckA : 0.95) * sf[i])
            }

            // field specks across the wide stage
            const sp2 = specks
            ctx.fillStyle = p.nodeColor ?? "#FF3B3B"
            for (let i = 0; i < sp2.n; i++) {
                const x = sp2.x[i]
                const y = sp2.y[i]
                const z = sp2.z[i]
                const x1 = x * cy0 + z * sy0
                const z1 = -x * sy0 + z * cy0
                const y1 = y * cp - z1 * sp
                const z2 = (y * sp + z1 * cp) * 0.3
                const den = f + z2
                if (den <= 0.3) continue
                const s = f / den
                const px = cx + x1 * s * R
                const py = cyc + y1 * s * R
                if (px < -4 || px > W + 4 || py < -4 || py > H + 4) continue
                const fade = backFade + (1 - backFade) * clamp01(0.5 - z2 * 0.7)
                const r = unit * 0.7 * s
                ctx.globalAlpha = speckA * fade
                ctx.fillRect(px - r / 2, py - r / 2, r, r)
            }

            // overlays
            ctx.globalCompositeOperation = "source-over"
            if (adv.vignette > 0) {
                const v = clamp01(adv.vignette / 100)
                const grad = ctx.createRadialGradient(
                    W / 2, H / 2, Math.min(W, H) * 0.25,
                    W / 2, H / 2, Math.hypot(W, H) * 0.55
                )
                grad.addColorStop(0, "rgba(0,0,0,0)")
                grad.addColorStop(1, `rgba(0,0,0,${v})`)
                ctx.globalAlpha = 1
                ctx.fillStyle = grad
                ctx.fillRect(0, 0, W, H)
            }
            if (adv.grain > 0) {
                const gc = getGrain()
                const pat = ctx.createPattern(gc, "repeat")
                if (pat) {
                    const ox = Math.floor(Math.random() * 128)
                    const oy = Math.floor(Math.random() * 128)
                    ctx.save()
                    ctx.translate(-ox, -oy)
                    ctx.globalAlpha = clamp01(adv.grain / 100) * 0.18
                    ctx.fillStyle = pat
                    ctx.fillRect(0, 0, W + 128, H + 128)
                    ctx.restore()
                }
            }
            ctx.globalAlpha = 1
        }
        const syncLoop = () => {
            if (disposed) return

            if (!shouldRender()) {
                if (raf) cancelAnimationFrame(raf)
                raf = 0
                last = -1
                return
            }

            if (!raf) raf = requestAnimationFrame(tick)
        }

        const observer = typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver(([entry]) => {
                onScreen = Boolean(entry?.isIntersecting)
                syncLoop()
            }, { rootMargin: "150px 0px" })
            : null

        observer?.observe(root)
        document.addEventListener("visibilitychange", syncLoop)
        const unsubscribeFrameInterval = frameInterval?.on("change", syncLoop)
        syncLoop()

        return () => {
            disposed = true
            cancelAnimationFrame(raf)
            observer?.disconnect()
            unsubscribeFrameInterval?.()
            document.removeEventListener("visibilitychange", syncLoop)
            ro.disconnect()
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerenter", onEnter)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointerdown", onDown)
            window.removeEventListener("pointerup", onUp)
            window.removeEventListener("pointercancel", onUp)
        }
    }, [])

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minWidth: 0,
                minHeight: 0,
                overflow: "hidden",
                background,
                touchAction: "pan-y",
                ...style,
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
        </div>
    )
}

const __originkitPresetProps = {
    background: "#171311",
    baseColor: "#AC6944",
    nodeColor: "#E7D2B2",
    speed: 44,
    scale: 200,
    density: 1200,
    linkDistance: 22,
    depth: 100,
    hover: 30,
};

export default function PlexusNetworkSpin(props: Record<string, unknown>) {
  return <__OriginkitBase_PlexusNetworkSpin {...({ ...__originkitPresetProps, ...props } as unknown as import("react").ComponentProps<typeof __OriginkitBase_PlexusNetworkSpin>)} />;
}
