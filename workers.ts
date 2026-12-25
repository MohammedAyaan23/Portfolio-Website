
/**
 * Cloudflare Worker Backend Implementation
 * Requires: Cloudflare D1, secrets MASTER_KEY and JWT_SECRET, variable ALLOWED_ORIGINS
 */

import { createSession, isSameSecret, isValidSession, SESSION_SECONDS } from './lib/session';

// Added missing D1Database and D1PreparedStatement interface definitions to fix compilation error
interface D1Database {
    prepare(query: string): D1PreparedStatement;
}

interface D1PreparedStatement {
    bind(...values: any[]): D1PreparedStatement;
    first<T = any>(column?: string): Promise<T | null>;
    run(): Promise<any>;
    all<T = any>(): Promise<{ results: T[] }>;
}

export interface Env {
    DB: D1Database;
    MASTER_KEY: string;
    JWT_SECRET: string;
    /** Comma-separated site addresses that may use the admin, e.g. "https://example.com" */
    ALLOWED_ORIGINS?: string;
}

// Shorter values are refused, which also rules out the keys that were once committed to git.
const MIN_MASTER_KEY = 16;
const MIN_JWT_SECRET = 32;

const isConfigured = (env: Env) =>
    (env.MASTER_KEY?.length ?? 0) >= MIN_MASTER_KEY && (env.JWT_SECRET?.length ?? 0) >= MIN_JWT_SECRET;

const sessionCookie = (value: string, maxAge: number) =>
    `auth_token=${value}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${maxAge}`;

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;

        // Anyone may read the public content. Only our own sites may send the admin cookie.
        const origin = request.headers.get('Origin');
        const allowedOrigins = (env.ALLOWED_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean);
        const isAllowedOrigin = origin !== null && allowedOrigins.includes(origin);
        const corsHeaders: Record<string, string> = {
            'Access-Control-Allow-Origin': isAllowedOrigin ? origin : '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Vary': 'Origin',
            ...(isAllowedOrigin && { 'Access-Control-Allow-Credentials': 'true' }),
        };

        // Handle CORS preflight requests
        if (method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        // Helper for CORS & JSON
        const json = (data: any, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(data), {
            status, headers: { 'Content-Type': 'application/json', ...corsHeaders, ...headers }
        });

        // --- AUTH CHECK HELPERS ---
        const getAuth = async () => {
            const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)auth_token=([^;]+)/)?.[1];
            return token !== undefined && isConfigured(env) && isValidSession(token, env.JWT_SECRET);
        };

        // --- PUBLIC ROUTES ---
        if (path === '/api/content' && method === 'GET') {
            const about = await env.DB.prepare('SELECT * FROM about WHERE id = 1').first();
            const projects = await env.DB.prepare('SELECT * FROM projects ORDER BY id DESC').all();
            const experience = await env.DB.prepare('SELECT * FROM experience ORDER BY id DESC').all();

            return json({
                about: {
                    ...about,
                    techStack: JSON.parse(about.tech_stack as string)
                },
                projects: projects.results.map(p => ({
                    id: p.id,
                    title: p.title,
                    description: p.description,
                    imageUrl: p.image_url as string,
                    repoUrl: p.repo_url as string,
                    techStack: JSON.parse(p.tech_stack as string)
                })),
                experience: experience.results.map(e => ({
                    ...e,
                    contributions: JSON.parse(e.contributions as string)
                }))
            });
        }

        if (path === '/api/auth/check' && method === 'GET') {
            return (await getAuth()) ? json({ ok: true }) : json({ ok: false }, 401);
        }

        // Everything below changes something, so it must come from our own site.
        if (!isAllowedOrigin) return json({ error: 'Origin not allowed' }, 403);

        if (path === '/api/login' && method === 'POST') {
            if (!isConfigured(env)) {
                console.error(`Login is disabled: MASTER_KEY needs ${MIN_MASTER_KEY}+ and JWT_SECRET ${MIN_JWT_SECRET}+ characters`);
                return json({ error: 'Login is not configured' }, 503);
            }
            const body = await request.json().catch(() => null) as { password?: unknown } | null;
            const password = body?.password;
            if (typeof password !== 'string' || !(await isSameSecret(password, env.MASTER_KEY, env.JWT_SECRET))) {
                return json({ error: 'Unauthorized' }, 401);
            }
            return json({ success: true }, 200, { 'Set-Cookie': sessionCookie(await createSession(env.JWT_SECRET), SESSION_SECONDS) });
        }

        if (path === '/api/logout' && method === 'POST') {
            return json({ success: true }, 200, { 'Set-Cookie': sessionCookie('', 0) });
        }

        // --- PROTECTED ROUTES ---
        if (!(await getAuth())) return json({ error: 'Unauthorized' }, 401);

        if (path === '/api/about' && method === 'PUT') {
            const body = await request.json() as any;
            await env.DB.prepare('UPDATE about SET intro = ?, tech_stack = ? WHERE id = 1')
                .bind(body.intro, JSON.stringify(body.techStack))
                .run();
            return json({ success: true });
        }

        if (path === '/api/projects') {
            const body = await request.json() as any;
            if (method === 'POST') {
                await env.DB.prepare('INSERT INTO projects (title, description, image_url, repo_url, tech_stack) VALUES (?, ?, ?, ?, ?)')
                    .bind(body.title, body.description, body.imageUrl, body.repoUrl, JSON.stringify(body.techStack))
                    .run();
            } else if (method === 'PUT') {
                await env.DB.prepare('UPDATE projects SET title = ?, description = ?, image_url = ?, repo_url = ?, tech_stack = ? WHERE id = ?')
                    .bind(body.title, body.description, body.imageUrl, body.repoUrl, JSON.stringify(body.techStack), body.id)
                    .run();
            }
            return json({ success: true });
        }

        if (path.startsWith('/api/projects/') && method === 'DELETE') {
            const id = path.split('/').pop();
            await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
            return json({ success: true });
        }

        if (path === '/api/experience') {
            const body = await request.json() as any;
            if (method === 'POST') {
                await env.DB.prepare('INSERT INTO experience (company, role, duration, contributions) VALUES (?, ?, ?, ?)')
                    .bind(body.company, body.role, body.duration, JSON.stringify(body.contributions))
                    .run();
            } else if (method === 'PUT') {
                await env.DB.prepare('UPDATE experience SET company = ?, role = ?, duration = ?, contributions = ? WHERE id = ?')
                    .bind(body.company, body.role, body.duration, JSON.stringify(body.contributions), body.id)
                    .run();
            }
            return json({ success: true });
        }

        if (path.startsWith('/api/experience/') && method === 'DELETE') {
            const id = path.split('/').pop();
            await env.DB.prepare('DELETE FROM experience WHERE id = ?').bind(id).run();
            return json({ success: true });
        }

        return new Response('Not Found', { status: 404 });
    }
};
