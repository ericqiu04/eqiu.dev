// Swarm engine: agent cursors that build the page in front of the visitor.
// Everything it does to the real DOM is temporary and restored on dispose,
// so the page always ends in its normal, server-rendered state.

export const ABORT = Symbol("swarm-abort");

export type Role = "layout" | "copy" | "type" | "media" | "style" | "qa";

export const ROLE_COLOR: Record<Role, string> = {
    layout: "#22d3ee",
    copy: "#f5b83d",
    type: "#a78bfa",
    media: "#4ade80",
    style: "#f472b6",
    qa: "#ff6b4a",
};

export type LogKind = "do" | "flag" | "fix";

export interface LogLine {
    id: number;
    agent: string;
    color: string;
    text: string;
    kind: LogKind;
}

export interface HudState {
    phase: "building" | "idle";
    agents: number;
    spawned: number;
    built: number;
    total: number;
    unit: string;
    lines: LogLine[];
}

export type Pt = { x: number; y: number };
type Target = Element | Pt;
type Xf = { dx: number; dy: number; rot: number; scale: number };

interface MoveOpts {
    fx?: number;
    fy?: number;
    dx?: number;
    dy?: number;
    ms?: number;
}

export type Script = (c: Ctx) => Promise<void>;

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

export function docRect(el: Element) {
    const r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

export function defer() {
    let r!: () => void;
    const p = new Promise<void>((res) => (r = res));
    return { p, r };
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: Element) {
    const el = document.createElement(tag);
    el.className = cls;
    parent?.appendChild(el);
    return el;
}

const CURSOR_SVG =
    '<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2v15.2l4.3-4 2.9 6.6 2.6-1.2-2.9-6.4h5.7z" fill="var(--c)" stroke="var(--sw-cursor-stroke)" stroke-width="1.2" stroke-linejoin="round"/></svg>';

/* ───────────────────────── Agent ───────────────────────── */

export class Agent {
    el: HTMLDivElement;
    x = 0;
    y = 0;
    private sayEl: HTMLSpanElement;
    private sayTimer = 0;

    constructor(private ctx: Ctx, public role: Role, public name: string) {
        this.el = h("div", "sw-cursor", ctx.sw.root);
        this.el.style.setProperty("--c", this.color);
        this.el.innerHTML = CURSOR_SVG;
        const tag = h("span", "sw-tag", this.el);
        h("b", "", tag).textContent = name;
        this.sayEl = h("span", "sw-say", tag);
        this.enter();
    }

    get color() {
        return ROLE_COLOR[this.role];
    }

    place(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.el.style.transform = `translate(${x}px,${y}px)`;
    }

    inView() {
        const vx = this.x - window.scrollX;
        const vy = this.y - window.scrollY;
        return vx > -10 && vy > -10 && vx < window.innerWidth + 10 && vy < window.innerHeight + 10;
    }

    /** Point just outside the viewport, on a random edge. */
    private edge(): Pt {
        const w = window.innerWidth;
        const hh = window.innerHeight;
        const side = Math.floor(Math.random() * 4);
        const p =
            side === 0
                ? { x: -120, y: rnd(0.1, 0.9) * hh }
                : side === 1
                    ? { x: w + 40, y: rnd(0.1, 0.9) * hh }
                    : side === 2
                        ? { x: rnd(0.1, 0.9) * w, y: -50 }
                        : { x: rnd(0.1, 0.9) * w, y: hh + 50 };
        return { x: p.x + window.scrollX, y: p.y + window.scrollY };
    }

    enter() {
        const p = this.edge();
        this.place(p.x, p.y);
    }

    async to(t: Target, o: MoveOpts = {}) {
        const p = this.ctx.point(t, o);
        const sx = this.x;
        const sy = this.y;
        const dx = p.x - sx;
        const dy = p.y - sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return;
        const ms = o.ms ?? clamp(160 + dist * 0.7, 240, 720);
        const bow = rnd(-0.16, 0.16) * dist;
        const cx = sx + dx / 2 + (-dy / dist) * bow;
        const cy = sy + dy / 2 + (dx / dist) * bow;
        await this.ctx.tween(ms, (t) => {
            const u = 1 - t;
            this.place(u * u * sx + 2 * u * t * cx + t * t * p.x, u * u * sy + 2 * u * t * cy + t * t * p.y);
        });
    }

    down() {
        this.el.classList.add("is-down");
    }

    up() {
        this.el.classList.remove("is-down");
    }

    async click() {
        this.down();
        const ring = h("span", "sw-ring", this.ctx.sw.root);
        ring.style.setProperty("--c", this.color);
        ring.style.transform = `translate(${this.x}px,${this.y}px)`;
        window.setTimeout(() => ring.remove(), 400);
        await this.ctx.sleep(110);
        this.up();
    }

    /** Cursor chat bubble. Does not block. */
    say(text: string, hold = 1500) {
        window.clearTimeout(this.sayTimer);
        this.sayEl.textContent = text;
        this.sayTimer = window.setTimeout(() => (this.sayEl.textContent = ""), hold / this.ctx.sw.speed);
    }

    async leave() {
        await this.to(this.edge(), { ms: rnd(380, 620) });
    }

    remove() {
        window.clearTimeout(this.sayTimer);
        this.el.remove();
    }
}

/* ───────────────────────── Editor ───────────────────────── */

/** Types into an element without losing its real children. */
export class Editor {
    text = "";
    caret = 0;
    sel: [number, number] | null = null;
    final: string;
    private saved: Node[];
    private wrap: HTMLSpanElement;
    private pre = document.createTextNode("");
    private post = document.createTextNode("");
    private selEl: HTMLSpanElement;
    private caretEl: HTMLSpanElement;
    private done = false;

    constructor(private ctx: Ctx, public el: HTMLElement, color: string) {
        this.final = (el.textContent ?? "").replace(/\s+/g, " ").trim();
        if (!getComputedStyle(el).display.startsWith("inline")) {
            ctx.style(el, { minHeight: `${el.getBoundingClientRect().height}px` });
        }
        this.saved = Array.from(el.childNodes);
        for (const n of this.saved) el.removeChild(n);
        this.wrap = h("span", "sw-edit", el);
        this.selEl = h("span", "sw-selx");
        this.caretEl = h("span", "sw-caret");
        this.caretEl.style.background = color;
        this.wrap.append(this.pre, this.selEl, this.caretEl, this.post);
        ctx.onDispose(() => this.commit());
    }

    private render() {
        const [a, b] = this.sel ?? [this.caret, this.caret];
        this.pre.data = this.text.slice(0, a);
        this.selEl.textContent = this.text.slice(a, b);
        this.post.data = this.text.slice(b);
    }

    set(text: string) {
        this.text = text;
        this.caret = text.length;
        this.sel = null;
        this.render();
    }

    showCaret(on: boolean) {
        this.caretEl.style.display = on ? "" : "none";
    }

    private insert(s: string) {
        if (this.sel) this.deleteSel();
        this.text = this.text.slice(0, this.caret) + s + this.text.slice(this.caret);
        this.caret += s.length;
        this.render();
    }

    private deleteSel() {
        if (!this.sel) return;
        const [a, b] = this.sel;
        this.text = this.text.slice(0, a) + this.text.slice(b);
        this.caret = a;
        this.sel = null;
        this.render();
    }

    async type(s: string, cps = 24) {
        for (const ch of Array.from(s)) {
            this.insert(ch);
            await this.ctx.sleep((1000 / cps) * rnd(0.55, 1.5));
        }
    }

    async stream(s: string, wps = 40) {
        for (const w of s.match(/\S+\s*/g) ?? []) {
            this.insert(w);
            await this.ctx.sleep((1000 / wps) * rnd(0.6, 1.4));
        }
    }

    /** Backspace n characters, or delete the selection if there is one. */
    async erase(n: number, cps = 30) {
        if (this.sel) {
            this.deleteSel();
            await this.ctx.sleep(120);
            return;
        }
        for (let i = 0; i < n && this.caret > 0; i++) {
            this.text = this.text.slice(0, this.caret - 1) + this.text.slice(this.caret);
            this.caret--;
            this.render();
            await this.ctx.sleep((1000 / cps) * rnd(0.7, 1.3));
        }
    }

    /** Document position of the character boundary at idx. */
    pointAt(idx: number): Pt {
        const keep = { caret: this.caret, sel: this.sel };
        this.sel = null;
        this.caret = this.text.length;
        this.render();
        const len = this.text.length;
        const i = clamp(idx, 0, len);
        let pt: Pt;
        if (len === 0) {
            const r = this.wrap.getBoundingClientRect();
            pt = { x: r.left, y: r.top + r.height * 0.6 };
        } else {
            const range = document.createRange();
            const atEnd = i >= len;
            range.setStart(this.pre, atEnd ? len - 1 : i);
            range.setEnd(this.pre, atEnd ? len : i + 1);
            const rects = range.getClientRects();
            const r = rects.length ? rects[atEnd ? rects.length - 1 : 0] : range.getBoundingClientRect();
            pt = { x: atEnd ? r.right : r.left, y: r.top + r.height * 0.6 };
        }
        this.caret = keep.caret;
        this.sel = keep.sel;
        this.render();
        return { x: pt.x + window.scrollX, y: pt.y + window.scrollY };
    }

    /** Agent drags a selection across [a, b). */
    async select(agent: Agent, a: number, b: number) {
        const pa = this.pointAt(a);
        const pb = this.pointAt(b);
        await agent.to(pa);
        agent.down();
        await this.ctx.tween(clamp((b - a) * 14, 260, 520), (t) => {
            this.sel = [a, Math.round(a + (b - a) * t)];
            this.render();
            agent.place(pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t);
        });
        agent.up();
    }

    commit() {
        if (this.done) return;
        this.done = true;
        this.wrap.remove();
        for (const n of this.saved) this.el.appendChild(n);
    }
}

/* ───────────────────────── Ctx ───────────────────────── */

/** One running build: owns its agents, overlays and every temporary DOM change. */
export class Ctx {
    dead = false;
    agents: Agent[] = [];
    private disposers: (() => void)[] = [];
    private xfs = new Map<HTMLElement, Xf & { nat: ReturnType<typeof docRect> }>();
    private frames: HTMLElement[] = [];
    private pending = new Set<(e: unknown) => void>();

    constructor(public sw: Swarm, public root: HTMLElement, public unit: string) { }

    onDispose(fn: () => void) {
        this.disposers.push(fn);
    }

    private owns(el: Element) {
        return this.root === document.body || el.closest("[data-unit]") === this.root;
    }

    private find(name: string) {
        const out: HTMLElement[] = [];
        if (this.root.dataset.b === name || this.root.dataset.r === name) out.push(this.root);
        this.root.querySelectorAll<HTMLElement>(`[data-b="${name}"],[data-r="${name}"]`).forEach((el) => {
            if (this.owns(el) && el.getClientRects().length > 0) out.push(el);
        });
        return out;
    }

    $(name: string): HTMLElement | null {
        return this.find(name)[0] ?? null;
    }

    $$(name: string) {
        return this.find(name);
    }

    leaves() {
        if (this.root === document.body) return [];
        return Array.from(this.root.querySelectorAll<HTMLElement>("[data-b]")).filter((el) => this.owns(el));
    }

    point(t: Target, o: MoveOpts = {}): Pt {
        if (t instanceof Element) {
            const r = docRect(t);
            return { x: r.x + r.w * (o.fx ?? 0.5) + (o.dx ?? 0), y: r.y + r.h * (o.fy ?? 0.5) + (o.dy ?? 0) };
        }
        return { x: t.x + (o.dx ?? 0), y: t.y + (o.dy ?? 0) };
    }

    sleep(ms: number) {
        return new Promise<void>((res, rej) => {
            if (this.dead) return rej(ABORT);
            this.pending.add(rej);
            window.setTimeout(() => {
                this.pending.delete(rej);
                if (this.dead) rej(ABORT);
                else res();
            }, ms / this.sw.speed);
        });
    }

    tween(ms: number, fn: (t: number) => void, ease = easeIO) {
        const dur = Math.max(1, ms / this.sw.speed);
        return new Promise<void>((res, rej) => {
            if (this.dead) return rej(ABORT);
            this.pending.add(rej);
            const t0 = performance.now();
            const step = (now: number) => {
                if (this.dead) return rej(ABORT);
                const t = clamp((now - t0) / dur, 0, 1);
                fn(ease(t));
                if (t < 1) return requestAnimationFrame(step);
                this.pending.delete(rej);
                res();
            };
            requestAnimationFrame(step);
        });
    }

    spawn(role: Role) {
        const a = new Agent(this, role, this.sw.nameFor(role));
        this.agents.push(a);
        this.sw.emit();
        return a;
    }

    log(agent: Agent, text: string, kind: LogKind = "do") {
        this.sw.log(agent, text, kind);
    }

    /** Set inline styles now, put the previous inline values back on dispose. */
    style(el: HTMLElement, props: Partial<Record<keyof CSSStyleDeclaration, string>>) {
        for (const [k, v] of Object.entries(props)) {
            const key = k as any;
            const prev = (el.style as any)[key] as string;
            (el.style as any)[key] = v;
            this.onDispose(() => ((el.style as any)[key] = prev));
        }
    }

    /** Drop an inline override early. */
    unstyle(el: HTMLElement, ...keys: string[]) {
        for (const k of keys) (el.style as any)[k] = "";
    }

    show(el: HTMLElement) {
        el.style.opacity = "";
    }

    async reveal(el: HTMLElement, o: { ms?: number; y?: number; scale?: number } = {}) {
        const y = o.y ?? 6;
        const s = o.scale ?? 1;
        await this.tween(
            o.ms ?? 220,
            (t) => {
                el.style.opacity = String(t);
                el.style.translate = `0 ${(1 - t) * y}px`;
                if (s !== 1) el.style.scale = String(s + (1 - s) * t);
            },
            easeOut
        );
        el.style.opacity = "";
        el.style.translate = "";
        el.style.scale = "";
    }

    edit(el: HTMLElement, color: string) {
        return new Editor(this, el, color);
    }

    /* ── transforms: drag, drop, resize ── */

    getXf(el: HTMLElement) {
        let x = this.xfs.get(el);
        if (!x) {
            x = { dx: 0, dy: 0, rot: 0, scale: 1, nat: docRect(el) };
            this.xfs.set(el, x);
            this.style(el, { transformOrigin: "0 0", transform: "none" });
        }
        return x;
    }

    xf(el: HTMLElement, v: Partial<Xf>) {
        const x = this.getXf(el);
        Object.assign(x, v);
        const idle = !x.dx && !x.dy && !x.rot && x.scale === 1;
        el.style.transform = idle ? "none" : `translate(${x.dx}px,${x.dy}px) rotate(${x.rot}deg) scale(${x.scale})`;
    }

    private grabPoint(el: HTMLElement, g: [number, number]): Pt {
        const x = this.getXf(el);
        return { x: x.nat.x + x.dx + g[0] * x.nat.w * x.scale, y: x.nat.y + x.dy + g[1] * x.nat.h * x.scale };
    }

    /** Agent grabs el and moves/rotates/scales it to the given transform. */
    async drag(agent: Agent, el: HTMLElement, to: Partial<Xf>, o: { ms?: number; grab?: [number, number]; jump?: boolean } = {}) {
        const g = o.grab ?? [0.5, 0.5];
        const x = this.getXf(el);
        const from = { dx: x.dx, dy: x.dy, rot: x.rot, scale: x.scale };
        const end = { ...from, ...to };
        const p = this.grabPoint(el, g);
        if (o.jump) agent.place(p.x, p.y);
        else await agent.to(p);
        agent.down();
        el.classList.add("sw-held");
        try {
            await this.tween(o.ms ?? 500, (t) => {
                this.xf(el, {
                    dx: from.dx + (end.dx - from.dx) * t,
                    dy: from.dy + (end.dy - from.dy) * t,
                    rot: from.rot + (end.rot - from.rot) * t,
                    scale: from.scale + (end.scale - from.scale) * t,
                });
                const q = this.grabPoint(el, g);
                agent.place(q.x, q.y);
            });
        } finally {
            el.classList.remove("sw-held");
        }
        agent.up();
    }

    /* ── overlays ── */

    private label(el: HTMLElement) {
        const unit = el.closest<HTMLElement>("[data-unit]")?.dataset.unit ?? this.unit;
        const name = el.dataset.b ?? el.dataset.r;
        return { tag: el.tagName.toLowerCase(), cls: name && name !== unit ? `.${unit}__${name}` : `.${unit}` };
    }

    /** DevTools-style highlight with a tooltip. Follows the element. */
    inspect(el: HTMLElement) {
        const root = this.sw.root;
        const box = h("div", "sw-ins", root);
        const pad = h("div", "sw-ins-pad", box);
        const tip = h("div", "sw-tip", root);
        const head = h("div", "sw-tip-head", tip);
        const l = this.label(el);
        h("span", "t", head).textContent = l.tag;
        h("span", "c", head).textContent = l.cls;
        const dims = h("span", "d", head);
        const props = h("div", "sw-tip-props", tip);
        const rows = new Map<string, HTMLElement>();
        const px = (v: string) => Math.max(0, parseFloat(v) || 0);

        const upd = () => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const m = [px(cs.marginTop), px(cs.marginRight), px(cs.marginBottom), px(cs.marginLeft)];
            box.style.transform = `translate(${r.left + window.scrollX - m[3]}px,${r.top + window.scrollY - m[0]}px)`;
            box.style.width = `${r.width + m[1] + m[3]}px`;
            box.style.height = `${r.height + m[0] + m[2]}px`;
            box.style.borderWidth = m.map((v) => `${v}px`).join(" ");
            pad.style.borderWidth = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(" ");
            dims.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
            const tw = tip.offsetWidth;
            const th = tip.offsetHeight;
            let ty = r.bottom + m[2] + 8;
            if (ty + th > window.innerHeight - 8) ty = Math.max(8, r.top - m[0] - 8 - th);
            const tx = clamp(r.left, 8, Math.max(8, window.innerWidth - tw - 8));
            tip.style.transform = `translate(${tx + window.scrollX}px,${ty + window.scrollY}px)`;
        };
        const untrack = this.sw.track(upd);
        upd();

        let closed = false;
        const close = () => {
            if (closed) return;
            closed = true;
            untrack();
            box.remove();
            tip.remove();
        };
        this.onDispose(close);

        return {
            /** Show or update one CSS declaration in the tooltip. */
            prop(k: string, v: string, old?: string) {
                let row = rows.get(k);
                if (!row) {
                    row = h("div", "", props);
                    rows.set(k, row);
                }
                row.textContent = "";
                h("span", "k", row).textContent = k;
                row.append(": ");
                if (old) {
                    h("s", "", row).textContent = old;
                    row.append(" ");
                }
                h("span", "v", row).textContent = v;
                row.append(";");
            },
            close,
        };
    }

    /** Design-tool selection: outline, corner handles, size badge. */
    select(el: HTMLElement) {
        const box = h("div", "sw-box", this.sw.root);
        for (const c of ["tl", "tr", "bl", "br"]) h("i", `sw-handle ${c}`, box);
        const badge = h("span", "sw-badge", box);
        const upd = () => {
            const x = this.xfs.get(el);
            const r = docRect(el);
            // Use the unrotated box when we know it, so the outline hugs the element
            const w = x ? x.nat.w * x.scale : r.w;
            const hh = x ? x.nat.h * x.scale : r.h;
            const left = x ? x.nat.x + x.dx : r.x;
            const top = x ? x.nat.y + x.dy : r.y;
            box.style.transform = `translate(${left}px,${top}px) rotate(${x?.rot ?? 0}deg)`;
            box.style.width = `${w}px`;
            box.style.height = `${hh}px`;
            badge.textContent = `${Math.round(w)} × ${Math.round(hh)}`;
        };
        const untrack = this.sw.track(upd);
        upd();
        let closed = false;
        const close = () => {
            if (closed) return;
            closed = true;
            untrack();
            box.remove();
        };
        this.onDispose(close);
        return { close };
    }

    /** Agent drags out a dashed wireframe around el. */
    async frame(agent: Agent, el: HTMLElement, label: string, o: { fixed?: boolean } = {}) {
        const f = h("div", "sw-frame", this.sw.root);
        h("span", "sw-frame-tag", f).textContent = label;
        this.frames.push(f);
        let p = 0;
        const fixed = o.fixed ? docRect(el) : null;
        const upd = () => {
            const r = fixed ?? docRect(el);
            f.style.transform = `translate(${r.x}px,${r.y}px)`;
            f.style.width = `${r.w * p}px`;
            f.style.height = `${r.h * p}px`;
        };
        const untrack = this.sw.track(upd);
        this.onDispose(() => {
            untrack();
            f.remove();
        });
        await agent.to(el, { fx: 0, fy: 0 });
        agent.down();
        const r0 = docRect(el);
        await this.tween(clamp(Math.hypot(r0.w, r0.h) * 0.7, 300, 620), (t) => {
            p = t;
            const r = fixed ?? docRect(el);
            agent.place(r.x + r.w * t, r.y + r.h * t);
        });
        f.classList.add("is-set");
        agent.up();
    }

    /** Alignment guide across the viewport. */
    guide(axis: "v" | "h", pos: number, hold = 800) {
        const g = h("div", `sw-guide sw-guide-${axis}`, this.sw.root);
        if (axis === "v") {
            g.style.left = `${pos}px`;
            g.style.top = `${window.scrollY}px`;
            g.style.height = `${window.innerHeight}px`;
        } else {
            g.style.top = `${pos}px`;
        }
        const t1 = window.setTimeout(() => g.classList.add("out"), hold);
        const t2 = window.setTimeout(() => g.remove(), hold + 300);
        this.onDispose(() => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
            g.remove();
        });
    }

    /** Normal ending: wireframes fade, agents fly off. */
    async finish() {
        for (const f of this.frames) f.classList.add("out");
        await Promise.all(this.agents.map((a, i) => this.sleep(i * 50).then(() => a.leave())));
    }

    /** Put everything back. Safe to call at any moment, more than once. */
    dispose() {
        if (this.dead && this.disposers.length === 0) return;
        this.dead = true;
        // wake everything that is waiting, so running scripts unwind right away
        this.pending.forEach((rej) => rej(ABORT));
        this.pending.clear();
        for (const fn of this.disposers.reverse()) {
            try {
                fn();
            } catch {
                /* keep restoring */
            }
        }
        this.disposers = [];
        for (const el of this.leaves()) {
            el.style.opacity = "";
            el.style.translate = "";
            el.style.scale = "";
        }
        for (const a of this.agents) a.remove();
        this.agents = [];
        this.sw.emit();
    }
}

/* ───────────────────────── Swarm ───────────────────────── */

export class Swarm {
    speed = 1;
    private ctxs = new Set<Ctx>();
    private idleCtx: Ctx | null = null;
    private io: IntersectionObserver | null = null;
    private ro: ResizeObserver | null = null;
    private started = new WeakSet<Element>();
    private units: HTMLElement[] = [];
    private built = 0;
    private spawned = 0;
    private roleCount: Record<string, number> = {};
    private lines: LogLine[] = [];
    private lineId = 0;
    private tracked = new Set<() => void>();
    private raf = 0;
    private emitQueued = false;
    private off = false;
    private lastUnit = "";
    private gen = 0;

    constructor(
        public root: HTMLElement,
        private scripts: Record<string, Script>,
        private idleScript: Script,
        private onHud: (s: HudState) => void
    ) { }

    start() {
        this.off = false;
        this.units = Array.from(document.querySelectorAll<HTMLElement>("[data-unit]"));
        document.querySelectorAll<HTMLElement>("[data-b]").forEach((el) => (el.style.opacity = "0"));
        document.documentElement.classList.remove("swarm-pending");
        (window as any).__swarm = true;

        const fit = () => (this.root.style.height = `${document.body.scrollHeight}px`);
        this.ro = new ResizeObserver(fit);
        this.ro.observe(document.body);
        fit();

        this.io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) if (e.isIntersecting) this.run(e.target as HTMLElement);
            },
            { rootMargin: "0px 0px -12% 0px", threshold: 0.01 }
        );
        for (const u of this.units) this.io.observe(u);
        window.addEventListener("scroll", this.onScroll, { passive: true });
        this.onScroll();
        this.emit();
    }

    /** At the very bottom nothing can scroll further into view, so build whatever is on screen. */
    private onScroll = () => {
        if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
        for (const u of this.units) {
            if (u.getBoundingClientRect().top < window.innerHeight) this.run(u);
        }
    };

    nameFor(role: Role) {
        this.spawned++;
        const n = (this.roleCount[role] = (this.roleCount[role] ?? 0) + 1);
        return `${role}-${n}`;
    }

    track(fn: () => void) {
        this.tracked.add(fn);
        if (!this.raf) {
            const loop = () => {
                this.tracked.forEach((f) => f());
                this.raf = this.tracked.size ? requestAnimationFrame(loop) : 0;
            };
            this.raf = requestAnimationFrame(loop);
        }
        return () => {
            this.tracked.delete(fn);
        };
    }

    log(agent: Agent, text: string, kind: LogKind) {
        this.lines.push({ id: ++this.lineId, agent: agent.name, color: agent.color, text, kind });
        if (this.lines.length > 4) this.lines.shift();
        this.emit();
    }

    emit() {
        if (this.emitQueued) return;
        this.emitQueued = true;
        queueMicrotask(() => {
            this.emitQueued = false;
            if (this.off) return;
            let agents = 0;
            this.ctxs.forEach((c) => (agents += c.agents.length));
            this.onHud({
                phase: this.ctxs.size ? "building" : "idle",
                agents,
                spawned: this.spawned,
                built: this.built,
                total: this.units.length,
                unit: this.lastUnit,
                lines: this.lines.slice(),
            });
        });
    }

    private async run(el: HTMLElement) {
        if (this.off || this.started.has(el)) return;
        this.started.add(el);
        this.io?.unobserve(el);
        this.stopIdle();
        const name = el.dataset.unit ?? "";
        const script = this.scripts[name];
        const ctx = new Ctx(this, el, name);
        const gen = this.gen;
        this.ctxs.add(ctx);
        this.lastUnit = name;
        this.emit();
        try {
            if (script) await script(ctx);
            await ctx.finish();
        } catch (e) {
            if (e !== ABORT) console.error("[swarm]", name, e);
        } finally {
            ctx.dispose();
            this.ctxs.delete(ctx);
            if (gen === this.gen) this.built++;
            this.emit();
            if (!this.ctxs.size && !this.off && gen === this.gen) this.startIdle();
        }
    }

    private async startIdle() {
        if (this.idleCtx || this.off) return;
        const ctx = new Ctx(this, document.body, "page");
        this.idleCtx = ctx;
        try {
            await this.idleScript(ctx);
        } catch (e) {
            if (e !== ABORT) console.error("[swarm] idle", e);
        } finally {
            ctx.dispose();
            if (this.idleCtx === ctx) this.idleCtx = null;
        }
    }

    private stopIdle() {
        this.idleCtx?.dispose();
        this.idleCtx = null;
    }

    private halt() {
        this.gen++;
        window.removeEventListener("scroll", this.onScroll);
        this.io?.disconnect();
        this.io = null;
        this.stopIdle();
        Array.from(this.ctxs).forEach((c) => c.dispose());
        document.querySelectorAll<HTMLElement>("[data-b]").forEach((el) => {
            el.style.opacity = "";
            el.style.translate = "";
            el.style.scale = "";
        });
    }

    /** Finish instantly: everything visible, agents go idle. */
    skip() {
        this.halt();
        for (const u of this.units) this.started.add(u);
        this.built = this.units.length;
        this.emit();
        // running units clear themselves from ctxs in their finally blocks
        window.setTimeout(() => {
            if (!this.ctxs.size && !this.off) this.startIdle();
        }, 400);
    }

    replay() {
        this.halt();
        this.ro?.disconnect();
        this.started = new WeakSet();
        this.built = 0;
        this.spawned = 0;
        this.roleCount = {};
        this.lines = [];
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        // let aborted builds unwind before starting again
        window.setTimeout(() => {
            if (!this.off) this.start();
        }, 60);
    }

    /** Turn the swarm off for good and leave the page as it is. */
    destroy() {
        this.off = true;
        this.halt();
        this.ro?.disconnect();
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        this.tracked.clear();
        this.root.textContent = "";
        // if we never started, leave the pre-paint hide for whoever starts next
        if (this.units.length) document.documentElement.classList.remove("swarm-pending");
    }
}
