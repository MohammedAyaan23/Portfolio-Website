
export interface TechItem {
    name: string;
    iconUrl: string;
    link?: string;
}

export interface AboutData {
    id: number;
    intro: string;
    techStack: TechItem[];
}

export interface Project {
    id: number;
    title: string;
    description: string;
    imageUrl: string;
    repoUrl: string;
    techStack: TechItem[];
}

export interface Experience {
    id: number;
    company: string;
    role: string;
    duration: string;
    contributions: string[];
}

export interface PortfolioData {
    about: AboutData;
    projects: Project[];
    experience: Experience[];
}

export type SectionType = 'about' | 'projects' | 'experience';
