import React from 'react';
import { TechItem } from '../types';

export const TechStack: React.FC<{ items: TechItem[] }> = ({ items }) => (
    <ul className="up flex flex-wrap gap-2.5">
        {items.map((tech, i) => (
            <li key={`${tech.name}-${i}`} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pill border border-line text-sm font-medium">
                {tech.iconUrl && (
                    <img
                        src={tech.iconUrl}
                        alt=""
                        className="w-4 h-4 object-contain"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                )}
                {tech.link ? (
                    <a href={tech.link} target="_blank" rel="noopener noreferrer" className="hover:text-ac">{tech.name}</a>
                ) : tech.name}
            </li>
        ))}
    </ul>
);
