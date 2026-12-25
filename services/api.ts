
import { PortfolioData, Project, Experience, AboutData, TechItem } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Shown when the content API cannot be reached.
const ICONS = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';
const tech = (name: string, icon = ''): TechItem => ({ name, iconUrl: icon && `${ICONS}/${icon}/${icon}-original.svg` });

const MOCK_DATA: PortfolioData = {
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

// Helper to manage local storage for mock mode
const getLocalData = (): PortfolioData => {
    const stored = localStorage.getItem('portfolio_mock_data');
    return stored ? JSON.parse(stored) : MOCK_DATA;
};

const saveLocalData = (data: PortfolioData) => {
    localStorage.setItem('portfolio_mock_data', JSON.stringify(data));
};

export const portfolioApi = {
    async fetchAll(): Promise<PortfolioData> {
        try {
            const res = await fetch(`${API_BASE}/content`);
            if (!res.ok) throw new Error('Network response was not ok');
            return await res.json();
        } catch (err) {
            return getLocalData();
        }
    },

    async login(password: string): Promise<boolean> {
        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
                credentials: 'include', // Ensure cookie is stored
            });
            if (res.ok) return true;
            throw new Error('Unauthorized');
        } catch (err) {
            return false;
        }
    },

    async checkAuth(): Promise<boolean> {
        try {
            const res = await fetch(`${API_BASE}/auth/check`, { credentials: 'include' });
            if (res.ok) return true;
        } catch { }
        return false;
    },

    async logout(): Promise<void> {
        try { await fetch(`${API_BASE}/logout`, { method: 'POST', credentials: 'include' }); } catch { }
    },

    async updateAbout(data: AboutData): Promise<void> {
        try {
            const res = await fetch(`${API_BASE}/about`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Update failed');
        } catch (err) {
            const current = getLocalData();
            saveLocalData({ ...current, about: data });
        }
    },

    async upsertProject(project: Partial<Project>): Promise<void> {
        try {
            const method = project.id ? 'PUT' : 'POST';
            const res = await fetch(`${API_BASE}/projects`, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(project),
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Project save failed');
        } catch (err) {
            const current = getLocalData();
            let updatedProjects;
            if (project.id) {
                updatedProjects = current.projects.map(p => p.id === project.id ? { ...p, ...project } as Project : p);
            } else {
                const newProject = { ...project, id: Date.now() } as Project;
                updatedProjects = [newProject, ...current.projects];
            }
            saveLocalData({ ...current, projects: updatedProjects });
        }
    },

    async deleteProject(id: number): Promise<void> {
        try {
            const res = await fetch(`${API_BASE}/projects/${id}`, { method: 'DELETE', credentials: 'include' });
            if (!res.ok) throw new Error('Delete failed');
        } catch (err) {
            const current = getLocalData();
            saveLocalData({ ...current, projects: current.projects.filter(p => p.id !== id) });
        }
    },

    async upsertExperience(exp: Partial<Experience>): Promise<void> {
        try {
            const method = exp.id ? 'PUT' : 'POST';
            const res = await fetch(`${API_BASE}/experience`, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(exp),
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Experience save failed');
        } catch (err) {
            const current = getLocalData();
            let updatedExperience;
            if (exp.id) {
                updatedExperience = current.experience.map(e => e.id === exp.id ? { ...e, ...exp } as Experience : e);
            } else {
                const newExp = { ...exp, id: Date.now() } as Experience;
                updatedExperience = [newExp, ...current.experience];
            }
            saveLocalData({ ...current, experience: updatedExperience });
        }
    },

    async deleteExperience(id: number): Promise<void> {
        try {
            const res = await fetch(`${API_BASE}/experience/${id}`, { method: 'DELETE', credentials: 'include' });
            if (!res.ok) throw new Error('Delete failed');
        } catch (err) {
            const current = getLocalData();
            saveLocalData({ ...current, experience: current.experience.filter(e => e.id !== id) });
        }
    }
};
