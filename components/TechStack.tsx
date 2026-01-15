
import React from 'react';
import { TechItem } from '../types';

interface TechStackProps {
    items: TechItem[];
    className?: string;
}

export const TechStack: React.FC<TechStackProps> = ({ items, className = "" }) => {
    return (
        <div className={`flex flex-wrap gap-3 ${className}`}>
            {items.map((tech, idx) => (
                <a
                    key={`${tech.name}-${idx}`}
                    href={tech.link || "#"}
                    target={tech.link ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700 hover:border-blue-500 transition-colors group"
                >
                    <img
                        src={tech.iconUrl}
                        alt={tech.name}
                        className="w-4 h-4 object-contain opacity-70 group-hover:opacity-100 transition-opacity"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://cdn-icons-png.flaticon.com/512/2103/2103633.png';
                        }}
                    />
                    <span className="text-xs font-medium text-slate-300 group-hover:text-white">{tech.name}</span>
                </a>
            ))}
        </div>
    );
};
