import React from 'react';
import { Github, Mail } from 'lucide-react';
import { site } from '../../site.config';
import { MagneticLink } from '../Links';

export const Contact: React.FC = () => (
    <section id="contact" className="text-onac min-h-screen flex flex-col">
        <div className="flex-1 max-w-6xl w-full mx-auto px-6 pt-20 pb-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-8">
                <h2 className="up text-5xl lg:text-8xl font-bold tracking-[-0.045em] leading-[1]">Building something ambitious?</h2>
                <p className="up text-xl lg:text-2xl leading-relaxed">Tell me about it, whether it's a role, a project or an idea.</p>
                <div className="up flex flex-wrap gap-3">
                    {site.email && (
                        <MagneticLink href={`mailto:${site.email}`} className="bg-onac text-ac">
                            <Mail size={18} aria-hidden="true" /> Email me
                        </MagneticLink>
                    )}
                    <MagneticLink href={site.github} className="border-2 border-onac">
                        <Github size={18} aria-hidden="true" /> GitHub
                    </MagneticLink>
                </div>
            </div>
            <div className="anchor lg:col-span-5" data-shape="mail" aria-hidden="true" />
        </div>
        <footer className="max-w-6xl w-full mx-auto px-6 pb-10">Built with React, Tailwind and Cloudflare.</footer>
    </section>
);
