import React from 'react';
import { Mail } from 'lucide-react';
import { site } from '../../site.config';
import { MagneticLink } from '../Links';

const NameLine: React.FC<{ text: string }> = ({ text }) => (
    <span className="ln" aria-hidden="true">
        {[...text].map((letter, i) => (
            <span key={i} className="ch" style={{ '--i': i } as React.CSSProperties}>{letter}</span>
        ))}
    </span>
);

export const Hero: React.FC = () => (
    <header data-bg="33 23 20" className="max-w-6xl mx-auto px-6 min-h-[calc(100vh-64px)] grid lg:grid-cols-12 items-center gap-4 py-10">
        <div className="lg:col-span-7 space-y-7">
            <p className="inline-flex px-3 py-1 rounded-full border border-ac/40 text-ac text-sm font-semibold">Available for hire</p>
            <h1
                aria-label={`${site.firstName} ${site.lastName}`}
                className="text-[14vw] sm:text-8xl lg:text-[112px] font-bold leading-[.98] tracking-[-0.05em] text-ink"
            >
                <NameLine text={site.firstName} />
                <NameLine text={site.lastName} />
            </h1>
            <p className="up text-xl lg:text-2xl leading-relaxed max-w-[40ch] [text-wrap:balance]">{site.tagline}</p>
            <div className="up flex flex-wrap gap-3">
                <MagneticLink href="#contact" className="bg-ac text-onac">
                    <Mail size={18} aria-hidden="true" /> {site.email ? 'Email me' : 'Get in touch'}
                </MagneticLink>
                <MagneticLink href="#projects" className="border border-line bg-pill text-ink">See projects</MagneticLink>
            </div>
            <p className="up text-muted">{site.now}</p>
        </div>
        <div className="anchor lg:col-span-5" data-shape="ribbon" aria-hidden="true" />
    </header>
);
