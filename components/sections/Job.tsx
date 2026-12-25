import React from 'react';
import { Experience } from '../../types';
import { highlight } from '../../lib/content';

export const Job: React.FC<{ job: Experience; controls?: React.ReactNode }> = ({ job, controls }) => {
    const isSkills = (text: string) => /^skills:/i.test(text);
    return (
        <div className="job relative pl-8 lg:pl-12 pb-20 last:pb-0">
            <span className="dot" />
            <p className="up text-muted">{job.duration}</p>
            <h3 className="up text-3xl lg:text-4xl font-bold tracking-tight text-ink mt-2">{job.company}</h3>
            <p className="up text-ac font-medium text-lg mt-1 mb-6">{job.role}</p>
            {controls}
            <ul className="mt-6 space-y-5 text-lg text-muted leading-relaxed">
                {job.contributions.filter((c) => !isSkills(c)).map((text, i) => (
                    <li key={i} className="up">
                        {highlight(text).map((part, n) => (part.strong ? <mark key={n} className="hl">{part.text}</mark> : part.text))}
                    </li>
                ))}
            </ul>
            {job.contributions.filter(isSkills).map((text, i) => <p key={i} className="up mt-6 text-muted">{text}</p>)}
        </div>
    );
};
