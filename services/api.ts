
import { PortfolioData, Project, Experience, AboutData, TechItem } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Shown when the content API cannot be reached.
const ICONS = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';
const tech = (name: string, icon = ''): TechItem => ({ name, iconUrl: icon && `${ICONS}/${icon}/${icon}-original.svg` });

const FALLBACK_DATA: PortfolioData = {
    about: {
        id: 1,
        intro: [
            "I'm a backend engineer who loves building systems that actually work at scale, and bringing traditional software engineering together with modern AI.",
            "I've spent over 2 years working with Python and a year with Go, designing serverless architectures and managing high-traffic systems. What excites me most is integrating LLMs into production, fine-tuning models with LoRA and QLoRA, and building RAG systems that are practical and fast.",
            "I'm always looking to connect with teams working where scalable infrastructure meets applied AI.",
        ].join('\n'),
        techStack: [
            tech('Python', 'python'), tech('Golang', 'go'), tech('TypeScript', 'typescript'),
            tech('FastAPI', 'fastapi'), tech('Flask'), tech('Echo'), tech('PostgreSQL', 'postgresql'), tech('AWS'),
            tech('PyTorch', 'pytorch'), tech('TensorFlow', 'tensorflow'), tech('HuggingFace'), tech('Scikit-Learn', 'scikitlearn'),
            tech('React', 'react'), tech('ViteJS', 'vitejs'),
        ],
    },
    projects: [
        {
            id: 2,
            title: 'Nebula Message',
            description: [
                'A real-time messaging app with a backend written in Go.',
                'Live chat over WebSockets, with history in PostgreSQL',
                'Sign-in with JWT access and refresh tokens',
                'A custom rate-limiting proxy using a token bucket',
                'Live: https://nebula-chat-az8d.onrender.com/',
            ].join('\n'),
            imageUrl: '/projects/Nebula_Message.png',
            repoUrl: 'https://github.com/MohammedAyaan23/Messge-App-Name-Not-Yet-Finalized',
            techStack: [tech('React', 'react'), tech('Golang', 'go'), tech('TypeScript', 'typescript'), tech('Docker', 'docker')],
        },
        {
            id: 1,
            title: 'RAG CLI',
            description: [
                'Ask questions about your own text files from the command line.',
                'Loads .txt files into a Chroma vector database',
                'An interactive ask mode, so you can keep asking',
                'Async-safe queries and optional metadata',
            ].join('\n'),
            imageUrl: '/projects/RAG_CLI.png',
            repoUrl: 'https://github.com/MohammedAyaan23/RAG-Agent',
            techStack: [tech('Python', 'python'), tech('asyncio'), tech('Google ADK'), tech('Grok')],
        },
    ],
    experience: [
        {
            id: 2,
            company: 'Qu Delta Studios',
            role: 'SDE',
            duration: 'November 2025 to present',
            contributions: [
                'Redesigned the AI interview response pipeline around streaming, to **significantly reduce end-to-end latency**.',
                'Built **real-time audio processing** with Google Cloud Speech-to-Text, so questions are generated during live interviews.',
                'Streamed LLM output as **near-instant audio responses** over WebSockets.',
            ],
        },
        {
            id: 1,
            company: 'FIS Clouds',
            role: 'Associate Software Engineer',
            duration: 'July to October 2025',
            contributions: [
                'Redesigned a file-staging REST API around async workflows, **cutting manual effort by 75%** for data engineers.',
                'Built an LLM-powered schema parser for Excel-to-SQLX conversion, taking code generation **from 30 minutes to 2** per file at about 75% accuracy.',
                'Led the chatbot migration from Amazon Lex to Dialogflow CX: **40% higher conversation completion** and 25% fewer escalations.',
                'Rewrote Lambda functions for Google Cloud Run as the company moved from AWS to GCP.',
            ],
        },
    ],
};

// The API is on another domain, where browsers may block cookies, so the login token is
// sent in a header instead. It is forgotten when the tab closes.
const TOKEN_KEY = 'admin_token';

async function request(path: string, method = 'GET', body?: unknown): Promise<Response> {
    const token = sessionStorage.getItem(TOKEN_KEY);
    return fetch(`${API_BASE}${path}`, {
        method,
        headers: {
            ...(body !== undefined && { 'Content-Type': 'application/json' }),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    }).catch(() => {
        throw new Error('Could not reach the server. Check your connection and try again.');
    });
}

/** Sends a change and throws a readable error if it was not saved. */
async function change(path: string, method: string, body?: unknown): Promise<void> {
    const res = await request(path, method, body);
    if (res.status === 401) throw new SessionExpiredError();
    if (!res.ok) throw new Error(`The server refused the change (error ${res.status}). Nothing was saved.`);
}

export class SessionExpiredError extends Error {
    constructor() {
        super('Your session has expired. Log in again, then save.');
    }
}

export const portfolioApi = {
    async fetchAll(): Promise<PortfolioData> {
        try {
            const res = await request('/content');
            if (!res.ok) throw new Error(`Content request failed: ${res.status}`);
            return await res.json();
        } catch (err) {
            console.warn('Showing built-in content.', err);
            return FALLBACK_DATA;
        }
    },

    async login(password: string): Promise<void> {
        const res = await request('/login', 'POST', { password });
        if (res.status === 401) throw new Error('Invalid master key');
        if (!res.ok) throw new Error(`Login is not available (error ${res.status}).`);
        sessionStorage.setItem(TOKEN_KEY, (await res.json()).token);
    },

    async checkAuth(): Promise<boolean> {
        if (!sessionStorage.getItem(TOKEN_KEY)) return false;
        return request('/auth/check').then((res) => res.ok, () => false);
    },

    logout: () => sessionStorage.removeItem(TOKEN_KEY),
    updateAbout: (data: AboutData) => change('/about', 'PUT', data),
    upsertProject: (project: Partial<Project>) => change('/projects', project.id ? 'PUT' : 'POST', project),
    deleteProject: (id: number) => change(`/projects/${id}`, 'DELETE'),
    upsertExperience: (exp: Partial<Experience>) => change('/experience', exp.id ? 'PUT' : 'POST', exp),
    deleteExperience: (id: number) => change(`/experience/${id}`, 'DELETE'),
};
