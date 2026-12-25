import { animate, createShapes, greeting, Point, ShapeName } from './dotShapes';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const all = <T extends HTMLElement>(selector: string) => Array.from(document.querySelectorAll<T>(selector));

interface Scene {
    /** Looks up the sections again. Call it after the page content changes. */
    refresh: () => void;
    stop: () => void;
}

/**
 * Draws the dot cloud and runs every scroll effect. It works directly on the DOM so that
 * scrolling never re-renders React. The page describes itself through attributes:
 *   data-shape="chat"      the cloud takes this shape here
 *   data-bg="33 23 20"     the background blends to this colour here
 *   .up / .dot             fades in when it enters the screen
 */
export function startScrollScene(canvas: HTMLCanvasElement, flood: HTMLElement): Scene {
    const root = document.documentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = innerWidth < 700 ? 850 : 2200;
    const ctx = canvas.getContext('2d')!;
    const shapes = createShapes(count);
    const seeds = Array.from({ length: count }, () => [Math.random(), Math.random() * Math.PI * 2, Math.random()]);
    const css = getComputedStyle(root);
    const [accent, second, onAccent] = ['--ac', '--sec', '--onac'].map((v) => `rgb(${css.getPropertyValue(v).trim()})`);

    let anchors: HTMLElement[] = [];
    let stops: { el: HTMLElement; rgb: number[] }[] = [];
    let words: HTMLElement[] = [];
    let jobs: HTMLElement[] = [];
    let nameLines: HTMLElement[] = [];
    let statement: HTMLElement | null = null;
    let contact: HTMLElement | null = null;

    let width = 0;
    let height = 0;
    let frameId = 0;
    let startedAt = 0;
    let lastScroll = scrollY;
    let speed = 0;
    let bursts: { x: number; y: number; at: number }[] = [];
    const pointer = { x: -999, y: -999, dx: 0, dy: 0 };
    const tilt = { x: 0, y: 0 };

    function resize() {
        const ratio = Math.min(devicePixelRatio || 1, 2);
        width = innerWidth;
        height = innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        requestFrame();
    }

    function drawCloud(now: number) {
        ctx.clearRect(0, 0, width, height);
        if (anchors.length < 2 || !contact) return;
        startedAt ||= now;
        const time = still ? 0 : now / 1000;
        const arrival = still ? 1 : clamp((now - startedAt) / 1500);
        const hello = still || scrollY > height * 0.6 ? 1 : clamp((now - startedAt - 2500) / 1300);

        speed += (Math.abs(scrollY - lastScroll) - speed) * 0.18;
        lastScroll = scrollY;
        const streak = still ? 0 : speed * 0.55;
        bursts = bursts.filter((b) => now - b.at < 1100);
        tilt.x += (pointer.dy * 0.5 - tilt.x) * 0.06;
        tilt.y += (pointer.dx * 0.9 - tilt.y) * 0.06;

        // Find the two shapes the middle of the screen is between, and how far along it is.
        const places = anchors.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height * 1.05), shape: el.dataset.shape as ShapeName };
        });
        let i = 0;
        while (i < places.length - 2 && places[i + 1].y < height / 2) i++;
        const from = places[i];
        const to = places[i + 1];
        let progress = clamp((height / 2 - from.y) / Math.max(1, to.y - from.y));
        progress = clamp((progress - 0.22) / 0.56);
        if (still) progress = progress < 0.5 ? 0 : 1;

        const contactTop = contact.getBoundingClientRect().top;
        const opacity = (width < 1024 ? 0.75 : 0.95) * (1 - Math.sin(progress * Math.PI) * 0.62);

        let alpha = 1;
        const place = (point: Point, shape: ShapeName): Point => {
            const [x, , z] = point;
            let y = point[1];
            alpha = 1;
            if (!still) [y, alpha] = animate(shape, x, y, time);
            const spins = shape === 'ribbon' || shape === 'db';
            const turn = tilt.y + (spins ? time * 0.4 : Math.sin(time * 0.6) * 0.22);
            const lean = tilt.x * (shape === 'db' ? 0.5 : 1) + (shape === 'ribbon' ? 0.75 : shape === 'db' ? -0.38 : 0);
            const x1 = x * Math.cos(turn) + z * Math.sin(turn);
            const z1 = -x * Math.sin(turn) + z * Math.cos(turn);
            return [x1, y * Math.cos(lean) - z1 * Math.sin(lean), y * Math.sin(lean) + z1 * Math.cos(lean)];
        };

        for (let n = 0; n < count; n++) {
            const [delay, phase, amount] = seeds[n];
            const t = ease(clamp(progress * 1.45 - delay * 0.45));
            const loose = Math.sin(t * Math.PI);

            let a = place(shapes[from.shape][n], from.shape);
            const alphaA = alpha;
            const b = place(shapes[to.shape][n], to.shape);
            const visible = alphaA * (1 - t) + alpha * t;

            if (from.shape === 'ribbon' && hello < 1) {
                const m = ease(clamp(hello * 1.4 - delay * 0.4));
                const g = place(shapes.hi[n], 'hi');
                const swirl = Math.sin(m * Math.PI) * 0.16 * amount;
                a = [
                    g[0] * (1 - m) + a[0] * m + Math.cos(phase + m * 4) * swirl,
                    g[1] * (1 - m) + a[1] * m + Math.sin(phase + m * 4) * swirl,
                    g[2] * (1 - m) + a[2] * m,
                ];
            }

            let x = (from.x + a[0] * from.size) * (1 - t) + (to.x + b[0] * to.size) * t;
            let y = (from.y + a[1] * from.size) * (1 - t) + (to.y + b[1] * to.size) * t;
            const depth = a[2] * (1 - t) + b[2] * t;
            x += Math.cos(phase + t * 5) * loose * width * 0.2 * amount;
            y += Math.sin(phase + t * 5) * loose * height * 0.26 * amount;

            if (!still) {
                x += Math.sin(time + phase) * 1.6;
                y += Math.cos(time * 0.9 + phase) * 1.6;
                const dx = x - pointer.x;
                const dy = y - pointer.y;
                const near = dx * dx + dy * dy;
                if (near < 11000) {
                    const push = ((1 - near / 11000) * 26) / Math.sqrt(near + 1);
                    x += dx * push;
                    y += dy * push;
                }
            }
            if (arrival < 1) {
                const m = ease(clamp(arrival * 1.6 - amount * 0.6));
                x = width * (delay * 1.4 - 0.2) * (1 - m) + x * m;
                y = height * ((phase / (Math.PI * 2)) * 1.4 - 0.2) * (1 - m) + y * m;
            }
            for (const burst of bursts) {
                const dx = x - burst.x;
                const dy = y - burst.y;
                const distance = Math.sqrt(dx * dx + dy * dy) + 1;
                const age = (now - burst.at) / 1000;
                const force = Math.max(0, 1 - Math.abs(distance - age * 620) / 130) * Math.max(0, 1 - age / 1.1) * 70 * (0.4 + amount);
                x += (dx / distance) * force;
                y += (dy / distance) * force;
            }
            if (y < -60 || y > height + 60) continue;

            const radius = Math.max(0.5, (width < 700 ? 1.25 : 1.7) * (1 + depth * 1.6) + amount * 0.6);
            ctx.globalAlpha = visible * opacity * (0.5 + clamp(depth * 1.6 + 0.5) * 0.45);
            ctx.fillStyle = y > contactTop ? onAccent : n % 4 ? accent : second;
            if (streak > 3) {
                const length = Math.min(46, streak * (0.35 + amount));
                ctx.fillRect(x - radius * 0.6, y - length / 2, radius * 1.2, length + radius);
            } else {
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    }

    function updatePage() {
        if (stops.length) {
            let colour = stops[0].rgb;
            for (const stop of stops.slice(1)) {
                const t = clamp((height * 0.8 - stop.el.getBoundingClientRect().top) / (height * 0.6));
                if (t <= 0) break;
                colour = colour.map((v, i) => v + (stop.rgb[i] - v) * t);
            }
            root.style.setProperty('--cur', `rgb(${colour.map(Math.round).join(' ')})`);
        }
        if (contact) {
            const r = contact.getBoundingClientRect();
            const grown = still ? 1 : clamp((height - r.top) / (height * 0.75));
            const corner = (1 - grown) * 56;
            flood.style.height = `${r.height}px`;
            flood.style.transform = `translateY(${r.top}px) scaleX(${0.8 + 0.2 * grown})`;
            flood.style.borderRadius = `${corner}px ${corner}px 0 0`;
            flood.style.visibility = r.top < height ? 'visible' : 'hidden';
        }
        if (still) return;
        if (statement) {
            const r = statement.getBoundingClientRect();
            const lit = Math.round(clamp((height * 0.85 - r.top) / (height * 0.5 + r.height * 0.6)) * words.length);
            words.forEach((word, i) => word.classList.toggle('on', i < lit));
        }
        if (scrollY < height * 1.2) {
            nameLines.forEach((line, i) => (line.style.transform = `translateX(${scrollY * (i ? 0.22 : -0.16)}px)`));
        }
        for (const job of jobs) {
            const r = job.getBoundingClientRect();
            job.style.setProperty('--g', String(clamp((height * 0.65 - r.top) / r.height)));
        }
    }

    function frame(now: number) {
        frameId = 0;
        updatePage();
        drawCloud(now);
        if (!still && !document.hidden) requestFrame();
    }
    function requestFrame() {
        frameId ||= requestAnimationFrame(frame);
    }

    const reveal = new IntersectionObserver(
        (entries) => {
            entries.filter((e) => e.isIntersecting).forEach((e, i) => {
                (e.target as HTMLElement).style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
                e.target.classList.add('in');
                reveal.unobserve(e.target);
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
    const current = new IntersectionObserver(
        (entries) =>
            entries.forEach((e) =>
                document.querySelector(`[data-nav="${e.target.id}"]`)?.setAttribute('aria-current', String(e.isIntersecting)),
            ),
        { rootMargin: '-45% 0px -50% 0px' },
    );

    function refresh() {
        anchors = all('[data-shape]');
        stops = all('[data-bg]').map((el) => ({ el, rgb: el.dataset.bg!.split(' ').map(Number) }));
        words = all('.w');
        jobs = all('.job');
        nameLines = all('.ln');
        statement = document.getElementById('statement');
        contact = document.getElementById('contact');
        all('.up:not(.in), .dot:not(.in)').forEach((el) => reveal.observe(el));
        current.disconnect();
        all('main > section[id]').forEach((el) => current.observe(el));
        requestFrame();
    }

    const events = new AbortController();
    const passive = { passive: true, signal: events.signal };
    addEventListener('scroll', requestFrame, passive);
    addEventListener('resize', resize, passive);
    document.addEventListener('visibilitychange', requestFrame, passive);
    if (!still) {
        addEventListener('pointermove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.dx = e.clientX / width - 0.5;
            pointer.dy = e.clientY / height - 0.5;
        }, passive);
        addEventListener('pointerdown', (e) => bursts.push({ x: e.clientX, y: e.clientY, at: performance.now() }), passive);
    }
    // The greeting is drawn with the web font, so draw it again once that has loaded.
    document.fonts?.load('700 100px Inter').then(() => (shapes.hi = greeting(count)), () => undefined);

    resize();
    refresh();
    return {
        refresh,
        stop() {
            events.abort();
            reveal.disconnect();
            current.disconnect();
            cancelAnimationFrame(frameId);
        },
    };
}
