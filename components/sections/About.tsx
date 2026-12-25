import React from 'react';
import { AboutData } from '../../types';
import { groupTech, parseIntro } from '../../lib/content';
import { TechStack } from '../TechStack';

export const About: React.FC<{ data: AboutData; controls?: React.ReactNode }> = ({ data, controls }) => {
    const { statement, paragraphs } = parseIntro(data.intro);
    return (
        <section id="about" data-bg="44 30 26" className="max-w-6xl mx-auto px-6 py-28 lg:py-40 space-y-20">
            <h2 className="sr-only">About me</h2>
            {controls}
            <p id="statement" className="text-3xl lg:text-[52px] font-semibold leading-[1.25] lg:leading-[1.22] tracking-[-0.025em] text-ink">
                {statement.split(/\s+/).map((word, i) => (
                    <React.Fragment key={i}><span className="w">{word}</span>{' '}</React.Fragment>
                ))}
            </p>
            <div className="grid lg:grid-cols-12 gap-14 items-center">
                <div className="anchor lg:col-span-5" data-shape="db" aria-hidden="true" />
                <div className="lg:col-span-7 space-y-12">
                    <div className="space-y-6 text-lg leading-relaxed text-muted">
                        {paragraphs.map((text, i) => <p key={i} className="up">{text}</p>)}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-8 content-start">
                        {groupTech(data.techStack).map((group) => (
                            <div key={group.title} className="space-y-3">
                                <h3 className="up font-semibold text-ink">{group.title}</h3>
                                <TechStack items={group.items} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
