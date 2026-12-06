// What the swarm does in each part of the page. Every script ends with the
// element in its real, server-rendered state; the mistakes are only on the way.

import { Agent, Ctx, Editor, Script, clamp, defer, docRect, easeOut, pick, rnd } from "./engine";

/** Swap the last two letters: "Qiu" -> "Qui". */
const swapTail = (s: string) => s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1);

function scatterPoint(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    const top = clamp(r.top, 0, window.innerHeight);
    const bottom = clamp(r.bottom, 0, window.innerHeight);
    return {
        x: rnd(r.left + r.width * 0.1, r.right - r.width * 0.1) + window.scrollX,
        y: rnd(top + (bottom - top) * 0.15, top + (bottom - top) * 0.85) + window.scrollY,
    };
}

const flyIn = (c: Ctx, agents: Agent[], around: HTMLElement) =>
    Promise.all(agents.map((a, i) => c.sleep(i * 70).then(() => a.to(scatterPoint(around)))));

const park = (a: Agent, around: HTMLElement) => a.to(scatterPoint(around));

/** Click into el and type its real text. */
async function write(c: Ctx, a: Agent, el: HTMLElement, cps = 30) {
    await a.to(el, { fx: 0, fy: 0.5, dx: 2 });
    await a.click();
    const e = c.edit(el, a.color);
    c.show(el);
    await e.type(e.final, cps);
    e.commit();
}

/** Click into el and stream its real text word by word. */
async function streamIn(c: Ctx, a: Agent, el: HTMLElement, wps = 55) {
    await a.to(el, { fx: 0, fy: 0, dx: 4, dy: 12 });
    await a.click();
    const e = c.edit(el, a.color);
    c.show(el);
    await e.stream(e.final, wps);
    e.commit();
}

/* ───────────────────────── nav ───────────────────────── */

const nav: Script = async (c) => {
    const bar = c.$("bar");
    const logo = c.$("logo");
    const links = c.$$("link");
    const extras = [c.$("theme"), c.$("menu")].filter(Boolean) as HTMLElement[];
    const layout = c.spawn("layout");

    c.log(layout, "scaffold <nav>");
    if (bar) await c.frame(layout, bar, "nav");
    if (logo) await write(c, layout, logo, 26);

    // links land off the baseline
    const offs = [7, -6, 10, -4];
    for (let i = 0; i < links.length; i++) {
        const l = links[i];
        c.xf(l, { dy: offs[i % offs.length] });
        await layout.to(l);
        await layout.click();
        await c.reveal(l, { ms: 140, y: 0 });
    }
    for (const el of extras) {
        await layout.to(el);
        await layout.click();
        await c.reveal(el, { ms: 160, y: 0, scale: 0.6 });
    }

    if (links.length && bar) {
        const qa = c.spawn("qa");
        const mid = links[Math.min(1, links.length - 1)];
        await qa.to(mid, { fy: 0.9 });
        const ins = c.inspect(mid);
        ins.prop("top", `${offs[Math.min(1, links.length - 1)]}px`);
        qa.say("links are off the baseline");
        c.log(qa, "nav links off baseline", "flag");
        await c.sleep(750);
        ins.close();
        const r = docRect(bar);
        c.guide("h", r.y + r.h / 2, 1500);
        for (const l of links) await c.drag(layout, l, { dy: 0 }, { ms: 200 });
        c.log(layout, "snap links to baseline", "fix");
        await c.sleep(200);
    }
};

/* ───────────────────────── hero ───────────────────────── */

/** Hide every part of the drawn portrait, ready to be traced. */
function portraitParts(c: Ctx, frame: HTMLElement) {
    const parts = Array.from(frame.querySelectorAll<SVGGeometryElement>("[data-draw]"));
    for (const el of parts) c.style(el as unknown as HTMLElement, { opacity: "0" });
    return parts;
}

/** Agent traces one SVG shape, then its fill floods in. */
async function drawPart(c: Ctx, a: Agent, part: SVGGeometryElement) {
    const el = part as unknown as HTMLElement;
    const len = part.getTotalLength();
    const outline = getComputedStyle(part).stroke === "none";
    const fill = parseFloat(getComputedStyle(part).fillOpacity) || 1;
    c.style(el, { strokeDasharray: `${len}`, strokeDashoffset: `${len}`, opacity: "1" });
    if (outline) c.style(el, { stroke: a.color, strokeWidth: "2", fillOpacity: "0" });
    const at = (l: number) => {
        const m = part.getScreenCTM();
        const p = part.getPointAtLength(l);
        const q = m ? new DOMPoint(p.x, p.y).matrixTransform(m) : p;
        return { x: q.x + window.scrollX, y: q.y + window.scrollY };
    };
    await a.to(at(0), { ms: 90 });
    a.down();
    await c.tween(clamp(len * 0.45, 110, 260), (t) => {
        el.style.strokeDashoffset = `${len * (1 - t)}`;
        const p = at(len * t);
        a.place(p.x, p.y);
    });
    a.up();
    if (outline) {
        await c.tween(90, (t) => (el.style.fillOpacity = String(fill * t)), easeOut);
        c.unstyle(el, "stroke", "strokeWidth", "fillOpacity");
    }
    c.unstyle(el, "strokeDasharray", "strokeDashoffset", "opacity");
}

const hero: Script = async (c) => {
    const text = c.$("text");
    const path = c.$("path");
    const title = c.$("title");
    const lede = c.$("lede");
    const ctas = c.$("ctas");
    const cta1 = c.$("cta1");
    const cta2 = c.$("cta2");
    const figure = c.$("figure");
    const photo = c.$("photo");
    const place = c.$("place");
    const status = c.$("status");
    if (!text || !path || !title || !lede || !ctas || !cta1 || !cta2 || !figure || !photo) return;

    const layout = c.spawn("layout");
    const copy = c.spawn("copy");
    const type = c.spawn("type");
    const media = c.spawn("media");
    const style = c.spawn("style");
    const qa = c.spawn("qa");
    await flyIn(c, [layout, copy, type, style, qa], c.root);

    const S = {
        textFrame: defer(),
        slot: defer(),
        titleTyped: defer(),
        titleStyled: defer(),
        typo: defer(),
        titleFixed: defer(),
        lede: defer(),
        ledeFlag: defer(),
        ctas: defer(),
        ctaFlag: defer(),
        drawn: defer(),
        shadesFlag: defer(),
        inSlot: defer(),
    };
    let eTitle!: Editor;
    let eLede!: Editor;
    const titleSize = parseFloat(getComputedStyle(title).fontSize);

    const tLayout = async () => {
        c.log(layout, "scaffold hero grid");
        await c.frame(layout, text, "div.hero__text");
        S.textFrame.r();
        await c.frame(layout, figure, "figure.hero__photo", { fixed: true });
        S.slot.r();
        await park(layout, text);
    };

    const tCopy = async () => {
        await S.textFrame.p;
        c.log(copy, "write path label");
        await write(c, copy, path, 70);

        // the name goes in unstyled, with a typo
        await copy.to(title, { fx: 0, fy: 0.5 });
        await copy.click();
        eTitle = c.edit(title, copy.color);
        c.style(title, { fontFamily: 'Times, "Times New Roman", serif', fontSize: "20px", letterSpacing: "0", fontWeight: "400" });
        c.show(title);
        c.log(copy, "write h1");
        await eTitle.type(swapTail(eTitle.final), 15);
        S.titleTyped.r();

        // intro, with placeholder text left in
        await copy.to(lede, { fx: 0, fy: 0, dx: 4, dy: 12 });
        await copy.click();
        eLede = c.edit(lede, copy.color);
        c.show(lede);
        const final = eLede.final;
        const cut = final.lastIndexOf(". ") + 2;
        const draft = final.slice(0, cut) + "Lorem ipsum dolor sit amet.";
        c.log(copy, "draft intro");
        await eLede.stream(draft, 28);
        S.lede.r();

        await Promise.all([S.typo.p, S.titleStyled.p]);
        await copy.to(eTitle.pointAt(eTitle.text.length));
        await copy.click();
        await eTitle.erase(2, 11);
        await eTitle.type(eTitle.final.slice(-2), 11);
        c.log(copy, "fix typo in h1", "fix");
        eTitle.commit();
        S.titleFixed.r();

        await S.ledeFlag.p;
        await eLede.select(copy, cut, draft.length);
        await c.sleep(220);
        await eLede.erase(0);
        await eLede.type(final.slice(cut), 34);
        c.log(copy, "replace placeholder copy", "fix");
        eLede.commit();

        // caption under the portrait, once the artboard is where it belongs
        await S.inSlot.p;
        if (place) await write(c, copy, place, 40);
        if (status) {
            await copy.to(status);
            await copy.click();
            await c.reveal(status, { ms: 200, y: 0 });
        }
        await park(copy, text);
    };

    const tType = async () => {
        await S.titleTyped.p;
        await type.to(title, { fx: 0.25, fy: 0.6 });
        const ins = c.inspect(title);
        ins.prop("font-family", "Times");
        await c.sleep(450);
        c.log(type, "set h1 typeface");
        c.unstyle(title, "fontFamily", "fontWeight");
        ins.prop("font-family", "IBM Plex Sans", "Times");
        await c.sleep(380);

        const big = Math.round(titleSize * 1.45);
        ins.prop("font-size", "20px");
        await c.tween(
            520,
            (t) => {
                const v = 20 + (big - 20) * t;
                title.style.fontSize = `${v}px`;
                ins.prop("font-size", `${Math.round(v)}px`);
            },
            easeOut
        );
        type.say("too big");
        c.log(type, `h1 at ${big}px is too big`, "flag");
        await c.sleep(520);
        await c.tween(380, (t) => {
            const v = big + (titleSize - big) * t;
            title.style.fontSize = `${v}px`;
            ins.prop("font-size", `${Math.round(v)}px`);
        });
        c.unstyle(title, "fontSize", "letterSpacing");
        ins.prop("letter-spacing", "-0.03em");
        c.log(type, `h1 → ${Math.round(titleSize)}px`, "fix");
        await c.sleep(380);
        ins.close();
        S.titleStyled.r();
        await park(type, text);
    };

    const tQa = async () => {
        await S.titleStyled.p;
        await qa.to(eTitle.pointAt(eTitle.text.length), { dx: 4, dy: 6 });
        const i1 = c.inspect(title);
        qa.say("“Qui”?");
        c.log(qa, "typo in h1: “Qui”", "flag");
        await c.sleep(650);
        i1.close();
        S.typo.r();

        await S.lede.p;
        await qa.to(eLede.pointAt(eLede.text.length - 6), { dy: 4 });
        const i2 = c.inspect(lede);
        qa.say("lorem ipsum? really?");
        c.log(qa, "placeholder text in intro", "flag");
        await c.sleep(700);
        i2.close();
        S.ledeFlag.r();

        await S.ctas.p;
        await qa.to(cta1, { fx: 0.3, fy: 0.85 });
        qa.say("no gradients, no “!!”");
        c.log(qa, "gradient button, shouting label", "flag");
        await c.sleep(500);
        S.ctaFlag.r();

        await S.drawn.p;
        const shades = photo.querySelector<HTMLElement>('[data-part="shades"]');
        if (shades) {
            await qa.to(shades, { fx: 0.5, fy: 1, dy: 6 });
            qa.say("shades are crooked");
            c.log(qa, "sunglasses drawn crooked", "flag");
            await c.sleep(650);
        }
        S.shadesFlag.r();
        await park(qa, text);
    };

    const tMedia = async () => {
        await S.slot.p;
        const fr = docRect(figure);
        const tr = docRect(title);
        const sideBySide = fr.x > tr.x + 80;
        const small = 0.62;
        // arrives from off-screen, carried by the cursor
        c.xf(figure, { dx: window.innerWidth - (fr.x - window.scrollX) + 40, dy: -40, rot: 7, scale: small });
        const parts = portraitParts(c, photo);
        const shades = photo.querySelector<HTMLElement>('[data-part="shades"]');
        c.show(photo);
        c.log(media, "place portrait artboard");
        const wrong = sideBySide ? { dx: -(fr.x - tr.x) * 0.5, dy: 64, rot: -5 } : { dx: 36, dy: -150, rot: -5 };
        await c.drag(media, figure, wrong, { ms: 900, grab: [0.5, 0.4], jump: true });
        await c.sleep(400);
        media.say("wrong spot");
        c.log(media, "artboard overlaps the text", "flag");
        await c.sleep(550);

        const box = c.select(figure);
        await c.drag(media, figure, { dx: 0, dy: 0, rot: 0 }, { ms: 720, grab: [0.5, 0.4] });
        c.guide("v", fr.x);
        c.guide("h", fr.y);
        c.log(media, "move artboard into its slot", "fix");
        await c.sleep(220);
        await c.drag(media, figure, { scale: 1.1 }, { ms: 460, grab: [1, 1] });
        await c.sleep(200);
        await c.drag(media, figure, { scale: 1 }, { ms: 300, grab: [1, 1] });
        c.guide("v", fr.x + fr.w);
        c.guide("h", fr.y + fr.h);
        c.log(media, "resize artboard to fit", "fix");
        await c.sleep(250);
        box.close();
        S.inSlot.r();

        // draw the portrait shape by shape; the sunglasses go on crooked
        const tilt = { x: 5, y: 9, r: 13 };
        const setTilt = (k: number) => shades && (shades.style.transform = `translate(${tilt.x * k}px,${tilt.y * k}px) rotate(${tilt.r * k}deg)`);
        if (shades) {
            c.style(shades, { transformBox: "fill-box", transformOrigin: "center", transform: "none" });
            setTilt(1);
        }
        c.log(media, "draw portrait");
        for (const part of parts) await drawPart(c, media, part);
        S.drawn.r();

        await S.shadesFlag.p;
        if (shades) {
            const sb = c.select(shades);
            await media.to(shades, { fx: 0.92, fy: 0.3 });
            media.down();
            await c.tween(520, (t) => {
                setTilt(1 - t);
                const r = docRect(shades);
                media.place(r.x + r.w * 0.92, r.y + r.h * 0.3);
            });
            media.up();
            c.unstyle(shades, "transform");
            sb.close();
            c.log(media, "straighten sunglasses", "fix");
            await c.sleep(200);
        }

        await park(media, figure);
    };

    const tStyle = async () => {
        await S.lede.p;
        const gap = parseFloat(getComputedStyle(ctas).marginTop) || 40;
        c.style(ctas, { marginTop: "13px" });

        const e1 = c.edit(cta1, style.color);
        e1.set("Say Hello!!");
        e1.showCaret(false);
        c.style(cta1, { isolation: "isolate", position: "relative" });
        const grad = document.createElement("span");
        grad.className = "sw-grad";
        cta1.appendChild(grad);
        c.onDispose(() => grad.remove());

        c.log(style, "add buttons");
        for (const b of [cta1, cta2]) {
            await style.to(b);
            await style.click();
            await c.reveal(b, { ms: 180, y: 0, scale: 0.9 });
        }
        S.ctas.r();

        await style.to(ctas, { fx: 0.5, fy: 0, dy: -5 });
        const i1 = c.inspect(ctas);
        i1.prop("margin-top", "13px");
        style.say("13px? off the grid");
        c.log(style, "margin-top: 13px is off-grid", "flag");
        await c.sleep(650);
        await c.tween(420, (t) => {
            const v = 13 + (gap - 13) * t;
            ctas.style.marginTop = `${v}px`;
            i1.prop("margin-top", `${Math.round(v)}px`);
        });
        c.unstyle(ctas, "marginTop");
        c.log(style, `margin-top → ${gap}px`, "fix");
        await c.sleep(300);
        i1.close();

        await S.ctaFlag.p;
        await style.to(cta1, { fx: 0.75, fy: 0.6 });
        const i2 = c.inspect(cta1);
        i2.prop("background", "linear-gradient(…)");
        await c.sleep(320);
        await c.tween(450, (t) => (grad.style.opacity = String(1 - t)));
        i2.prop("background", "var(--btn-bg)", "linear-gradient(…)");
        e1.showCaret(true);
        await e1.erase(e1.text.length, 34);
        await e1.type(e1.final, 22);
        e1.commit();
        c.log(style, "solid button, plain label", "fix");
        await c.sleep(300);
        i2.close();
        await park(style, text);
    };

    await Promise.all([tLayout(), tCopy(), tType(), tQa(), tMedia(), tStyle()]);
    qa.say("lgtm");
    c.log(qa, "hero passes review", "fix");
    await c.sleep(700);
};

/* ───────────────────────── about ───────────────────────── */

const about: Script = async (c) => {
    const col = c.$("col");
    const heading = c.$("heading");
    const ps = c.$$("p");
    const rows = c.$$("row");
    if (!col || !heading) return;

    const layout = c.spawn("layout");
    const copy = c.spawn("copy");
    const qa = c.spawn("qa");
    await flyIn(c, [layout, copy, qa], col);

    const S = { framed: defer(), headed: defer(), headFlag: defer(), bio: defer(), rows: defer(), rowsFlag: defer() };
    let eHead!: Editor;

    const tCopy = async () => {
        await S.framed.p;
        await copy.to(heading, { fx: 0, fy: 0.5 });
        await copy.click();
        eHead = c.edit(heading, copy.color);
        c.show(heading);
        await eHead.type(`${eHead.final} Me`, 18);
        S.headed.r();
        c.log(copy, "write bio");
        for (const p of ps) await streamIn(c, copy, p, 60);
        S.bio.r();
        await S.headFlag.p;
        await copy.to(eHead.pointAt(eHead.text.length));
        await copy.click();
        await eHead.erase(3, 14);
        eHead.commit();
        c.log(copy, "heading → “About”", "fix");
    };

    const tLayout = async () => {
        c.log(layout, "scaffold about");
        await c.frame(layout, col, "div.about__col");
        S.framed.r();
        if (rows.length < 2) {
            await S.bio.p;
            for (const r of rows) await c.reveal(r);
            S.rows.r();
            return;
        }
        // the education row lands at the bottom of the table
        const hs = rows.map((r) => r.getBoundingClientRect().height);
        const rest = hs.slice(1).reduce((a, b) => a + b, 0);
        c.xf(rows[0], { dy: rest });
        rows.slice(1).forEach((r) => c.xf(r, { dy: -hs[0] }));
        await S.bio.p;
        c.log(layout, "add facts table");
        for (const r of [...rows.slice(1), rows[0]]) {
            await layout.to(r, { fx: 0.08 });
            await layout.click();
            await c.reveal(r, { ms: 160, y: 0 });
        }
        S.rows.r();
        await S.rowsFlag.p;
        const box = c.select(rows[0]);
        await Promise.all([
            c.drag(layout, rows[0], { dy: 0 }, { ms: 650, grab: [0.08, 0.5] }),
            c.tween(650, (t) => rows.slice(1).forEach((r) => c.xf(r, { dy: -hs[0] * (1 - t) }))),
        ]);
        c.guide("h", docRect(rows[0]).y);
        box.close();
        c.log(layout, "move education to the top", "fix");
        await c.sleep(300);
    };

    const tQa = async () => {
        await S.headed.p;
        await qa.to(heading, { fx: 0.9, fy: 0.8 });
        const ins = c.inspect(heading);
        qa.say("just “About”");
        c.log(qa, "heading says “About Me”", "flag");
        await c.sleep(650);
        ins.close();
        S.headFlag.r();
        await S.rows.p;
        if (rows.length > 1) {
            await qa.to(rows[0], { fx: 0.3, fy: 0.6 });
            qa.say("education goes first");
            c.log(qa, "table rows out of order", "flag");
            await c.sleep(650);
        }
        S.rowsFlag.r();
    };

    await Promise.all([tLayout(), tCopy(), tQa()]);
};

/* ───────────────────────── experience ───────────────────────── */

const exp: Script = async (c) => {
    const heading = c.$("heading");
    if (!heading) return;
    const copy = c.spawn("copy");
    c.log(copy, "write section heading");
    await write(c, copy, heading, 22);
};

const expItem: Script = async (c) => {
    const idx = Number(c.root.dataset.idx ?? 0);
    const dates = c.$("dates");
    const company = c.$("company");
    const role = c.$("role");
    const figure = c.$("figure");
    const value = c.$("value");
    const stints = c.$("stints");
    const hls = c.$$("hl");
    const stack = c.$("stack");
    if (!dates || !company || !role) return;
    const name = (company.textContent ?? "").trim();

    const layout = c.spawn("layout");
    const copy = c.spawn("copy");
    const qa = c.spawn("qa");
    await flyIn(c, [layout, copy, qa], c.root);

    const S = { framed: defer(), head: defer(), flag: defer(), body: defer(), placed: defer() };
    let eCompany: Editor | null = null;
    let eValue: Editor | null = null;

    // one mistake per role, by position in the list
    const mistake = (["dot", "figure-10x", "figure-spot", "order", "typo"] as const)[idx % 5];
    const swapHl = mistake === "order" && hls.length > 1;

    const tCopy = async () => {
        await S.framed.p;
        c.log(copy, `write ${name}`);
        await write(c, copy, dates, 70);

        await copy.to(company, { fx: 0, fy: 0.5 });
        await copy.click();
        eCompany = c.edit(company, copy.color);
        c.show(company);
        const full = eCompany.final;
        if (mistake === "typo") {
            // drop a doubled letter: "Inossem" -> "Inosem"
            const m = full.match(/(.)\1/);
            const i = m ? full.indexOf(m[0]) : -1;
            await eCompany.type(i >= 0 ? full.slice(0, i + 1) + full.slice(i + 2) : swapTail(full), 16);
        } else {
            await eCompany.type(full, 18);
            eCompany.commit();
        }
        await streamIn(c, copy, role, 30);
        S.head.r();

        if (swapHl) {
            const h0 = hls[0].getBoundingClientRect().height;
            const h1 = hls[1].getBoundingClientRect().height;
            const gap = hls[1].getBoundingClientRect().top - hls[0].getBoundingClientRect().bottom;
            c.xf(hls[0], { dy: h1 + gap });
            c.xf(hls[1], { dy: -(h0 + gap) });
        }
        for (const li of hls) {
            const t = li.querySelector<HTMLElement>('[data-r="hlt"]');
            c.show(li);
            if (t) await streamIn(c, copy, t, 90);
        }
        if (stack) await write(c, copy, stack, 90);
        S.body.r();

        await S.flag.p;
        if (mistake === "typo" && eCompany) {
            const full2 = eCompany.final;
            const cur = eCompany.text;
            let i = 0;
            while (i < cur.length && cur[i] === full2[i]) i++;
            await copy.to(eCompany.pointAt(cur.length));
            await copy.click();
            await eCompany.erase(cur.length - i, 14);
            await eCompany.type(full2.slice(i), 14);
            eCompany.commit();
            c.log(copy, `fix spelling of ${full2}`, "fix");
        }
        if (swapHl) {
            const box = c.select(hls[1]);
            const from = c.getXf(hls[0]).dy;
            await Promise.all([
                c.drag(copy, hls[1], { dy: 0 }, { ms: 560, grab: [0.05, 0.5] }),
                c.tween(560, (t) => c.xf(hls[0], { dy: from * (1 - t) })),
            ]);
            box.close();
            c.log(copy, "restore bullet order", "fix");
        }
    };

    const tLayout = async () => {
        c.log(layout, `scaffold ${name}`);
        await c.frame(layout, c.root, "li.exp__item");
        S.framed.r();
        await S.head.p;

        if (stints) {
            const dot = c.$("dot");
            const srows = c.$$("srow");
            const cur = dot?.closest<HTMLElement>('[data-r="srow"]');
            const off = dot && cur && srows[0] !== cur ? docRect(srows[0]).y - docRect(cur).y : 0;
            if (dot && off) c.xf(dot, { dy: off });
            await layout.to(stints, { fx: 0.5, fy: 0.2 });
            await layout.click();
            await c.reveal(stints, { ms: 220 });
            S.placed.r();
            if (dot && off) {
                await S.flag.p;
                await c.drag(layout, dot, { dy: 0 }, { ms: 480 });
                c.log(layout, "mark part-time as current", "fix");
            }
        }

        if (figure && value) {
            const fr = docRect(figure);
            const cr = docRect(company);
            const wrongSpot = mistake === "figure-spot";
            if (wrongSpot) {
                const beside = fr.x > cr.x + cr.w;
                c.xf(figure, beside ? { dx: -(fr.x - cr.x) + 24, dy: 14, rot: -3 } : { dx: 72, dy: -44, rot: -3 });
            }
            await layout.to(figure, { fx: 0.7, fy: 0.3 });
            await layout.click();
            eValue = c.edit(value, layout.color);
            eValue.showCaret(false);
            const m = eValue.final.match(/^(\d+)(.*)$/);
            const n = m ? Number(m[1]) : 0;
            const suffix = m ? m[2] : "";
            const target = mistake === "figure-10x" ? n * 10 : n;
            eValue.set(`0${suffix}`);
            c.show(figure);
            c.log(layout, "add headline figure");
            await c.tween(620, (t) => eValue!.set(`${Math.round(target * t)}${suffix}`), easeOut);
            S.placed.r();

            await S.flag.p;
            if (mistake === "figure-10x") {
                eValue.showCaret(true);
                await layout.to(eValue.pointAt(eValue.text.length));
                await layout.click();
                await eValue.erase(1 + suffix.length, 10);
                await eValue.type(suffix, 10);
                c.log(layout, `figure → ${eValue.final}`, "fix");
            }
            if (wrongSpot) {
                const box = c.select(figure);
                await c.drag(layout, figure, { dx: 0, dy: 0, rot: 0 }, { ms: 620, grab: [0.7, 0.3] });
                c.guide("v", fr.x + fr.w);
                c.guide("h", fr.y);
                box.close();
                c.log(layout, "move figure to the right column", "fix");
                await c.sleep(250);
            }
            eValue.commit();
        }
        if (!stints && !figure) S.placed.r();
    };

    const tQa = async () => {
        await Promise.all([S.placed.p, S.body.p]);
        const say = (at: HTMLElement | null, bubble: string, line: string) =>
            (async () => {
                if (at) await qa.to(at, { fx: 0.6, fy: 0.9 });
                qa.say(bubble);
                c.log(qa, line, "flag");
                await c.sleep(650);
            })();
        if (mistake === "dot" && stints) await say(c.$("dot"), "“now” is the part-time row", "current marker on the wrong row");
        else if (mistake === "figure-10x" && value) await say(value, `${(value.textContent ?? "").trim()}? off by 10×`, "figure is 10× too high");
        else if (mistake === "figure-spot" && figure) await say(figure, "that covers the title", "figure overlaps the title");
        else if (mistake === "order" && swapHl) await say(hls[0], "bullets are out of order", "bullets out of order");
        else if (mistake === "typo") await say(company, "check the spelling", `“${(company.textContent ?? "").trim()}” is misspelled`);
        S.flag.r();
    };

    await Promise.all([tLayout(), tCopy(), tQa()]);
    await c.sleep(250);
};

/* ───────────────────────── contact + footer ───────────────────────── */

const contact: Script = async (c) => {
    const col = c.$("col");
    const heading = c.$("heading");
    const p = c.$("p");
    const rows = c.$$("row");
    const icons = c.$$("icon");
    const details = c.$$("detail");
    if (!col || !heading) return;

    const layout = c.spawn("layout");
    const copy = c.spawn("copy");
    const qa = c.spawn("qa");
    await flyIn(c, [layout, copy, qa], col);

    const S = { framed: defer(), rows: defer(), flag: defer(), mail: defer() };
    let eMail: Editor | null = null;
    const bent = icons.filter((_, i) => i % 2 === 1);

    const tLayout = async () => {
        c.log(layout, "scaffold contact");
        await c.frame(layout, col, "div.contact__col");
        S.framed.r();
        await S.mail.p;
        bent.forEach((ic) => c.xf(ic, { dx: 10 }));
        c.log(layout, "add contact links");
        for (const r of rows) {
            await layout.to(r, { fx: 0.1 });
            await layout.click();
            await c.reveal(r, { ms: 150, y: 0 });
        }
        S.rows.r();
        await S.flag.p;
        if (icons[0]) c.guide("v", docRect(icons[0]).x, 1600);
        for (const ic of bent) await c.drag(layout, ic, { dx: 0 }, { ms: 240 });
        c.log(layout, "align icons to one column", "fix");
        await c.sleep(250);
    };

    const tCopy = async () => {
        await S.framed.p;
        c.log(copy, "write contact");
        await write(c, copy, heading, 20);
        if (p) await streamIn(c, copy, p, 50);
        // the email address goes in with the wrong ending
        const mail = details[0];
        if (mail) {
            eMail = c.edit(mail, copy.color);
            eMail.set(eMail.final.replace(/\.ca$/, ".con"));
            eMail.showCaret(false);
        }
        S.mail.r();
        await S.flag.p;
        if (eMail && eMail.text !== eMail.final) {
            await copy.to(eMail.pointAt(eMail.text.length));
            await copy.click();
            eMail.showCaret(true);
            await eMail.erase(2, 12);
            await eMail.type("a", 12);
            c.log(copy, "fix email address", "fix");
        }
        eMail?.commit();
    };

    const tQa = async () => {
        await S.rows.p;
        if (details[0]) {
            await qa.to(details[0], { fx: 0.9, fy: 0.9 });
            qa.say("“.con”?");
            c.log(qa, "email ends in “.con”", "flag");
            await c.sleep(600);
        }
        if (bent[0]) {
            await qa.to(bent[0], { fy: 0.9 });
            qa.say("icons are off the column");
            c.log(qa, "icons misaligned", "flag");
            await c.sleep(600);
        }
        S.flag.r();
    };

    await Promise.all([tLayout(), tCopy(), tQa()]);
};

const footer: Script = async (c) => {
    const copy = c.spawn("copy");
    for (const el of [c.$("copy"), c.$("path")]) if (el) await write(c, copy, el, 60);
    c.log(copy, "sign the footer", "fix");
};

export const scripts: Record<string, Script> = {
    nav,
    hero,
    about,
    exp,
    "exp-item": expItem,
    contact,
    footer,
};

/* ───────────────────────── idle ───────────────────────── */

const REMARKS = ["lgtm", "aligned", "on the grid", "looks right", "ship it"];

/** After the build: a couple of agents keep doing review passes. */
export const idle: Script = async (c) => {
    const crew = [c.spawn("qa"), c.spawn("style")];
    for (; ;) {
        await c.sleep(rnd(4500, 9000));
        if (document.hidden) continue;
        const els = Array.from(document.querySelectorAll<HTMLElement>("[data-b]")).filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 24 && r.height > 8 && r.height < 260 && r.top > 72 && r.bottom < window.innerHeight - 72 && el.style.opacity !== "0";
        });
        if (!els.length) continue;
        const el = pick(els);
        const a = pick(crew);
        if (!a.inView()) a.enter();
        await a.to(el, { fx: rnd(0.2, 0.8), fy: rnd(0.4, 0.8) });
        const ins = c.inspect(el);
        const cs = getComputedStyle(el);
        ins.prop("font", `${Math.round(parseFloat(cs.fontSize))}px/${Math.round(parseFloat(cs.lineHeight) || 0)}px`);
        await c.sleep(rnd(1100, 1700));
        if (Math.random() < 0.4) {
            a.say(pick(REMARKS), 1100);
            await c.sleep(1100);
        }
        ins.close();
        await a.leave();
    }
};
