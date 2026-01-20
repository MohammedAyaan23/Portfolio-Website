
/**
 * Cloudflare Worker Backend Implementation
 * Requires: Cloudflare D1, Environment Variable MASTER_KEY, JWT Secret
 */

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
}

// Simple base64 decode/encode for simulation of JWT in this snippet 
// (In production, use crypto.subtle for real JWT)
const createToken = (payload: any) => btoa(JSON.stringify({ ...payload, exp: Date.now() + 3600000 }));
const verifyToken = (token: string) => {
    try {
        const data = JSON.parse(atob(token));
        return data.exp > Date.now();
    } catch {
        return false;
    }
};

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;

        // CORS configuration - reflect the origin to allow credentials
        const origin = request.headers.get('Origin') || '*';
        const corsHeaders = {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Credentials': 'true',
        };

        // Handle CORS preflight requests
        if (method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        // Helper for CORS & JSON
        const json = (data: any, status = 200) => new Response(JSON.stringify(data), {
            status, headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });

        // --- AUTH CHECK HELPERS ---
        const getAuth = () => {
            const cookie = request.headers.get('Cookie');
            if (!cookie) return false;
            const match = cookie.match(/auth_token=([^;]+)/);
            return match ? verifyToken(match[1]) : false;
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

        if (path === '/api/login' && method === 'POST') {
            const { password } = await request.json() as any;
            if (password === env.MASTER_KEY) {
                const token = createToken({ admin: true });
                return new Response(JSON.stringify({ success: true }), {
                    status: 200,
                    headers: {
                        'Set-Cookie': `auth_token=${token}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=3600`,
                        'Content-Type': 'application/json',
                        ...corsHeaders
                    }
                });
            }
            return json({
                error: 'Unauthorized',
                debug: {
                    receivedPtr: password ? 'exists' : 'null',
                    receivedLen: password?.length,
                    storedLen: env.MASTER_KEY?.length,
                    isMatch: password === env.MASTER_KEY
                }
            }, 401);
        }

        if (path === '/api/auth/check') {
            return getAuth() ? json({ ok: true }) : json({ ok: false }, 401);
        }

        // --- PROTECTED ROUTES ---
        if (!getAuth()) return json({ error: 'Unauthorized' }, 401);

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
