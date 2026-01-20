
import { PortfolioData, Project, Experience, AboutData, TechItem } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Professional Default Data for initial load/fallback
const DEFAULT_TECH: TechItem[] = [
    { name: 'React', iconUrl: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/react/react-original.svg' },
    { name: 'TypeScript', iconUrl: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/typescript/typescript-original.svg' },
    { name: 'Tailwind CSS', iconUrl: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/tailwindcss/tailwindcss-original.svg' },
    { name: 'Cloudflare', iconUrl: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/cloudflare/cloudflare-original.svg' },
    { name: 'Go', iconUrl: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/go/go-original.svg' },
];

const MOCK_DATA: PortfolioData = {
    about: {
        id: 1,
        intro: "I am a Senior Frontend Engineer with over 8 years of experience building scalable web applications. My focus is on creating performant, accessible, and beautiful user interfaces using modern technologies like React, TypeScript, and Cloudflare Workers.\n\nI love solving complex problems and turning them into simple, elegant designs that provide a seamless user experience.",
        techStack: DEFAULT_TECH
    },
    projects: [
        {
            id: 1,
            title: "CloudAnalytics Pro",
            description: "A real-time data visualization platform for monitoring cloud infrastructure. Built with React and high-performance charting libraries.",
            imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
            repoUrl: "https://github.com/example/cloud-analytics",
            techStack: [DEFAULT_TECH[0], DEFAULT_TECH[1], DEFAULT_TECH[3]]
        },
        {
            id: 2,
            title: "SecureAuth Worker",
            description: "An edge-computing authentication middleware for Cloudflare Workers, providing sub-10ms JWT validation.",
            imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc48?auto=format&fit=crop&q=80&w=800",
            repoUrl: "https://github.com/example/secure-auth",
            techStack: [DEFAULT_TECH[2], DEFAULT_TECH[3], DEFAULT_TECH[4]]
        }
    ],
    experience: [
        {
            id: 1,
            company: "Edge Solutions",
            role: "Lead Frontend Engineer",
            duration: "2021 - Present",
            contributions: [
                "Architected a design system used by 50+ developers, reducing time-to-market by 30%.",
                "Optimized frontend bundle size by 45% through aggressive code-splitting and tree-shaking.",
                "Mentored junior engineers and established best practices for TypeScript usage."
            ]
        },
        {
            id: 2,
            company: "Innovate Tech",
            role: "Senior Software Engineer",
            duration: "2018 - 2021",
            contributions: [
                "Developed a custom React-based CRM that handled over 100k daily active users.",
                "Implemented end-to-end testing with Playwright, increasing code coverage to 92%.",
                "Migrated legacy codebase from Flow to TypeScript."
            ]
        }
    ]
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
