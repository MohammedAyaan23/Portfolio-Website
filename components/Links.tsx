import React from 'react';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** A button-shaped link that leans slightly towards the pointer. */
export const MagneticLink: React.FC<{ href: string; className: string; children: React.ReactNode }> = ({ href, className, children }) => (
    <a
        href={href}
        {...external(href)}
        className={`magnetic inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-xl font-semibold ${className}`}
        onPointerMove={(e) => {
            if (still()) return;
            const r = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width / 2) * 0.18;
            const y = (e.clientY - r.top - r.height / 2) * 0.28;
            e.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
        }}
        onPointerLeave={(e) => { e.currentTarget.style.transform = ''; }}
    >
        {children}
    </a>
);

export const TextLink: React.FC<{ href: string; icon: React.ReactNode; children: React.ReactNode }> = ({ href, icon, children }) => (
    <a href={href} {...external(href)} className="underline-link inline-flex items-center gap-2 min-h-[44px] font-semibold text-ac">
        {icon}
        <span>{children}</span>
    </a>
);
