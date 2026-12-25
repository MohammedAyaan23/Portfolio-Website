import type { TechItem } from '../types';

/** Splits the bio into one opening statement and the paragraphs that follow it. */
export function parseIntro(intro: string): { statement: string; paragraphs: string[] } {
    const [first = '', ...rest] = lines(intro);
    const match = first.match(/^(.+?[.!?])\s+(.+)$/);
    return match
        ? { statement: match[1], paragraphs: [match[2], ...rest] }
        : { statement: first, paragraphs: rest };
}

/**
 * A project description is plain text: the first line is the summary, each further
 * line is a bullet point, and a line such as "Live: https://..." becomes a link.
 */
export function parseProject(description: string): { summary: string; points: string[]; liveUrl?: string } {
    const [summary = '', ...rest] = lines(description);
    const points: string[] = [];
    let liveUrl: string | undefined;
    for (const line of rest) {
        const live = line.match(/^live:\s*(https?:\/\/\S+)$/i);
        if (live) liveUrl = live[1];
        else points.push(line.replace(/^[-*•]\s+/, ''));
    }
    return { summary, points, liveUrl };
}

const RESULT = /(from \d+ \w+ to \d+(?: minutes| hours| seconds| days)?|by \d+%|\d+% (?:higher|lower|fewer|less|more|faster))/i;

/** Finds the parts of a bullet to underline: **marked** text, or measurable results if nothing is marked. */
export function highlight(text: string): { text: string; strong: boolean }[] {
    const pattern = /\*\*.+?\*\*/.test(text) ? /\*\*(.+?)\*\*/ : RESULT;
    // split() with one capture group puts the matches at the odd positions.
    return text
        .split(new RegExp(pattern.source, 'gi'))
        .map((part, i) => ({ text: part, strong: i % 2 === 1 }))
        .filter((part) => part.text);
}

const GROUPS: [string, string[]][] = [
    ['Languages', ['python', 'golang', 'go', 'typescript', 'javascript', 'java', 'rust', 'sql']],
    ['Backend and data', ['fastapi', 'flask', 'echo', 'postgresql', 'aws', 'gcp', 'docker', 'redis', 'cloudflare', 'node.js']],
    ['AI and machine learning', ['pytorch', 'tensorflow', 'huggingface', 'scikit-learn', 'langchain']],
    ['Frontend', ['react', 'vitejs', 'vite', 'tailwind css', 'next.js']],
];

export function groupTech(items: TechItem[]): { title: string; items: TechItem[] }[] {
    const known = new Set(GROUPS.flatMap(([, names]) => names));
    const has = (names: string[]) => (t: TechItem) => names.includes(t.name.toLowerCase());
    return [
        ...GROUPS.map(([title, names]) => ({ title, items: items.filter(has(names)) })),
        { title: 'Also', items: items.filter((t) => !known.has(t.name.toLowerCase())) },
    ].filter((group) => group.items.length > 0);
}

function lines(text: string): string[] {
    return (text || '').split('\n').map((l) => l.trim()).filter(Boolean);
}
