import React from 'react';
import { ChevronRight, ExternalLink, Github } from 'lucide-react';
import { Project } from '../../types';
import { parseProject } from '../../lib/content';
import { ShapeName } from '../../lib/dotShapes';
import { TextLink } from '../Links';
import { TechStack } from '../TechStack';

const BACKGROUNDS = ['61 42 35', '29 56 47'];

/** Picks the dot shape from the project's own words, so new projects get one too. */
function shapeFor(project: Project): ShapeName {
    const text = `${project.title} ${project.description}`.toLowerCase();
    if (/\b(cli|terminal|command)\b/.test(text)) return 'term';
    if (/\b(chat|messag\w*)\b/.test(text)) return 'chat';
    if (/\b(database|storage|warehouse)\b/.test(text)) return 'db';
    return 'code';
}

export const ProjectScene: React.FC<{ project: Project; index: number; controls?: React.ReactNode }> = ({ project, index, controls }) => {
    const { summary, points, liveUrl } = parseProject(project.description);
    return (
        <div className="pin" data-bg={BACKGROUNDS[index % BACKGROUNDS.length]}>
            <article className="min-h-screen grid lg:grid-cols-2 gap-8 lg:gap-20 items-center py-16">
                <div className={`anchor ${index % 2 ? '' : 'lg:order-2'}`} data-shape={shapeFor(project)} aria-hidden="true" />
                <div className="space-y-7">
                    {controls}
                    <h3 className="up text-5xl lg:text-7xl font-bold tracking-[-0.04em] text-ink">{project.title}</h3>
                    <p className="up text-xl lg:text-2xl leading-relaxed">{summary}</p>
                    {points.length > 0 && (
                        <ul className="space-y-3 text-lg text-muted leading-relaxed">
                            {points.map((point, i) => (
                                <li key={i} className="up flex gap-3">
                                    <ChevronRight size={18} className="text-sec mt-1.5 shrink-0" aria-hidden="true" />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <TechStack items={project.techStack} />
                    <div className="up flex flex-wrap gap-x-8">
                        {liveUrl && <TextLink href={liveUrl} icon={<ExternalLink size={18} aria-hidden="true" />}>Open live app</TextLink>}
                        {project.repoUrl && <TextLink href={project.repoUrl} icon={<Github size={18} aria-hidden="true" />}>View source</TextLink>}
                    </div>
                </div>
            </article>
        </div>
    );
};
