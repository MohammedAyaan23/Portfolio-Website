import React from 'react';
import { site } from '../../site.config';

export const Nav: React.FC = () => (
    <nav aria-label="Main" className="site-nav sticky top-0 z-20 border-b border-line">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <a href="#top" className="font-bold text-ink hidden sm:block">{site.firstName} {site.lastName}</a>
            <div className="flex items-center gap-5 sm:gap-7 font-medium">
                <a data-nav="about" href="#about" className="py-2">About</a>
                <a data-nav="projects" href="#projects" className="py-2">Projects</a>
                <a data-nav="experience" href="#experience" className="py-2">Experience</a>
                <a data-nav="contact" href="#contact" className="py-2 text-ac sm:py-1.5 sm:px-4 sm:border sm:border-ac/50 sm:rounded-full">Contact</a>
            </div>
        </div>
    </nav>
);
