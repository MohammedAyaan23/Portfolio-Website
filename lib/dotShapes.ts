export type Point = [x: number, y: number, z: number];
export type ShapeName = 'hi' | 'ribbon' | 'db' | 'chat' | 'term' | 'code' | 'steps' | 'people';

const SIZE = 240;
const GOLDEN = 0.61803399;

/** Draws a shape once on a small canvas and spreads the dots over its painted pixels. */
function sample(count: number, draw: (g: CanvasRenderingContext2D) => void): Point[] {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const g = canvas.getContext('2d')!;
    g.lineCap = g.lineJoin = 'round';
    draw(g);
    const { data } = g.getImageData(0, 0, SIZE, SIZE);
    const filled: [number, number][] = [];
    for (let y = 0; y < SIZE; y += 2) {
        for (let x = 0; x < SIZE; x += 2) {
            if (data[(y * SIZE + x) * 4 + 3] > 120) filled.push([x / SIZE - 0.5, y / SIZE - 0.5]);
        }
    }
    const jitter = (amount: number) => (Math.random() - 0.5) * amount;
    return Array.from({ length: count }, (_, i): Point => {
        const [x, y] = filled[Math.floor(((i * GOLDEN) % 1) * filled.length)] ?? [0, 0];
        return [x + jitter(0.008), y + jitter(0.008), jitter(0.09)];
    });
}

const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
};

const path = (g: CanvasRenderingContext2D, ...points: [number, number][]) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
};

const discs = (g: CanvasRenderingContext2D, xs: number[], y: number, r: number) =>
    xs.forEach((x) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
    });

function ribbon(count: number): Point[] {
    return Array.from({ length: count }, (_, i): Point => {
        const angle = (i / count) * Math.PI * 2;
        const across = ((i * GOLDEN) % 1) * 2 - 1;
        const twist = angle * 1.5;
        const radius = 0.35 + across * 0.13 * Math.cos(twist);
        return [radius * Math.cos(angle), radius * Math.sin(angle), across * 0.13 * Math.sin(twist)];
    });
}

function database(count: number): Point[] {
    const radius = 0.31;
    const height = 0.19;
    return Array.from({ length: count }, (_, i): Point => {
        const angle = i * 2.399963;
        const top = [-0.36, -0.1, 0.16][i % 3];
        const part = i % 10;
        if (part >= 8) {
            const r = radius * Math.sqrt(Math.random());
            return [r * Math.cos(angle), top, r * Math.sin(angle)];
        }
        const y = part < 5 ? top + Math.random() * height : part === 7 ? top + height : top;
        return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
    });
}

export function greeting(count: number): Point[] {
    return sample(count, (g) => {
        g.font = '700 210px Inter, Helvetica, Arial, sans-serif';
        g.textAlign = 'center';
        g.fillText('Hi', 120, 195);
    });
}

export function createShapes(count: number): Record<ShapeName, Point[]> {
    return {
        hi: greeting(count),
        ribbon: ribbon(count),
        db: database(count),
        chat: sample(count, (g) => {
            g.lineWidth = 9;
            box(g, 16, 34, 168, 112, 26);
            g.stroke();
            path(g, [52, 146], [46, 184], [88, 146]);
            discs(g, [62, 100, 138], 90, 10);
            box(g, 118, 166, 106, 54, 22);
            g.fill();
        }),
        term: sample(count, (g) => {
            g.lineWidth = 8;
            box(g, 12, 34, 216, 172, 20);
            g.stroke();
            path(g, [12, 74], [228, 74]);
            discs(g, [36, 56, 76], 54, 6);
            g.lineWidth = 15;
            path(g, [50, 106], [84, 136], [50, 166]);
            path(g, [106, 168], [156, 168]);
        }),
        code: sample(count, (g) => {
            g.lineWidth = 17;
            path(g, [72, 64], [18, 120], [72, 176]);
            path(g, [168, 64], [222, 120], [168, 176]);
            path(g, [140, 46], [100, 194]);
        }),
        steps: sample(count, (g) => {
            [[18, 150], [66, 116], [114, 78], [162, 34]].forEach(([x, y]) => {
                box(g, x, y, 36, 206 - y, 8);
                g.fill();
            });
        }),
        people: sample(count, (g) => {
            g.lineWidth = 9;
            [[60, 64], [180, 176]].forEach(([x, y]) => {
                g.beginPath();
                g.arc(x, y, 47, 0, Math.PI * 2);
                g.stroke();
                discs(g, [x], y - 13, 13);
                g.beginPath();
                g.ellipse(x, y + 28, 24, 21, 0, Math.PI, Math.PI * 2);
                g.fill();
            });
            path(g, [100, 101], [140, 139]);
        }),
    };
}

/** Small movements that belong to each shape. Returns the new y and how visible the dot is. */
export function animate(shape: ShapeName, x: number, y: number, time: number): [y: number, alpha: number] {
    if (shape === 'chat' && y > -0.18 && y < -0.07 && Math.abs(x + 0.083) < 0.21) {
        const dot = Math.round((x + 0.242) / 0.158);
        return [y - Math.max(0, Math.sin(time * 4.2 - dot * 0.8)) * 0.05, 1];
    }
    if (shape === 'term' && x > -0.09 && x < 0.19 && y > 0.15 && y < 0.25) {
        return [y, Math.sin(time * 5) > -0.2 ? 1 : 0.06];
    }
    if (shape === 'steps') {
        const bar = Math.floor((x + 0.43) / 0.2);
        return [0.358 - (0.358 - y) * (0.9 + 0.12 * Math.sin(time * 1.7 - bar * 0.8)), 1];
    }
    if (shape === 'people' && Math.abs(x) < 0.1 && Math.abs(y - x * 0.93) < 0.04) {
        // A signal runs along the line that joins them.
        return [y, 0.35 + 0.65 * Math.max(0, Math.sin(time * 4 - x * 24))];
    }
    return [y, 1];
}
