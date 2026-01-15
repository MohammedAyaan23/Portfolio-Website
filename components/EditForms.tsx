
import React, { useState } from 'react';
import { AboutData, Project, Experience, TechItem } from '../types';
import { Icons } from './Icons';

// --- Tech Stack Editor Component ---
const TechEditor: React.FC<{ items: TechItem[], onChange: (items: TechItem[]) => void }> = ({ items, onChange }) => {
    const [newTech, setNewTech] = useState<TechItem>({ name: '', iconUrl: '', link: '' });

    const addTech = () => {
        if (newTech.name && newTech.iconUrl) {
            onChange([...items, newTech]);
            setNewTech({ name: '', iconUrl: '', link: '' });
        }
    };

    const removeTech = (index: number) => {
        onChange(items.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
            <label className="text-xs font-semibold uppercase text-slate-500">Tech Stack</label>
            <div className="flex flex-wrap gap-2">
                {items.map((t, i) => (
                    <div key={i} className="flex items-center gap-2 bg-slate-800 px-2 py-1 rounded text-xs border border-slate-700">
                        <span>{t.name}</span>
                        <button onClick={() => removeTech(i)} className="text-red-400 hover:text-red-300">
                            <Icons.X size={12} />
                        </button>
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
                <input
                    placeholder="Name"
                    value={newTech.name}
                    onChange={e => setNewTech({ ...newTech, name: e.target.value })}
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs"
                />
                <input
                    placeholder="Icon URL"
                    value={newTech.iconUrl}
                    onChange={e => setNewTech({ ...newTech, iconUrl: e.target.value })}
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs"
                />
                <button onClick={addTech} type="button" className="bg-blue-600 rounded flex items-center justify-center">
                    <Icons.Plus />
                </button>
            </div>
        </div>
    );
};

// --- About Editor ---
export const AboutEditor: React.FC<{ data: AboutData, onSave: (d: AboutData) => void, onCancel: () => void }> = ({ data, onSave, onCancel }) => {
    const [form, setForm] = useState(data);
    return (
        <div className="space-y-4 p-6 glass-card rounded-xl border-blue-500/50">
            <textarea
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 h-32 focus:border-blue-500 outline-none"
                value={form.intro}
                onChange={e => setForm({ ...form, intro: e.target.value })}
            />
            <TechEditor items={form.techStack} onChange={tech => setForm({ ...form, techStack: tech })} />
            <div className="flex justify-end gap-3">
                <button onClick={onCancel} className="px-4 py-2 text-sm text-slate-400">Cancel</button>
                <button onClick={() => onSave(form)} className="px-4 py-2 text-sm bg-blue-600 rounded-lg flex items-center gap-2">
                    <Icons.Save /> Save
                </button>
            </div>
        </div>
    );
};

// --- Project Editor ---
export const ProjectEditor: React.FC<{ data: Project, onSave: (p: Project) => void, onCancel: () => void }> = ({ data, onSave, onCancel }) => {
    const [form, setForm] = useState(data);
    return (
        <div className="space-y-4 p-6 glass-card rounded-xl border-blue-500/50">
            <div className="grid grid-cols-2 gap-4">
                <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2" />
                <input placeholder="Image URL" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2" />
                <input placeholder="Repo URL" value={form.repoUrl} onChange={e => setForm({ ...form, repoUrl: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2 col-span-2" />
            </div>
            <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded p-2 h-20" />
            <TechEditor items={form.techStack} onChange={tech => setForm({ ...form, techStack: tech })} />
            <div className="flex justify-end gap-3">
                <button onClick={onCancel} className="px-4 py-2 text-sm text-slate-400">Cancel</button>
                <button onClick={() => onSave(form)} className="px-4 py-2 text-sm bg-blue-600 rounded-lg flex items-center gap-2">
                    <Icons.Save /> Save Project
                </button>
            </div>
        </div>
    );
};

// --- Experience Editor ---
export const ExperienceEditor: React.FC<{ data: Experience, onSave: (e: Experience) => void, onCancel: () => void }> = ({ data, onSave, onCancel }) => {
    const [form, setForm] = useState(data);
    const [newContrib, setNewContrib] = useState('');

    const addContrib = () => {
        if (newContrib) {
            setForm({ ...form, contributions: [...form.contributions, newContrib] });
            setNewContrib('');
        }
    };

    return (
        <div className="space-y-4 p-6 glass-card rounded-xl border-blue-500/50">
            <div className="grid grid-cols-2 gap-4">
                <input placeholder="Company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2" />
                <input placeholder="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2" />
                <input placeholder="Duration" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} className="bg-slate-900 border border-slate-700 rounded p-2 col-span-2" />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-500">Contributions</label>
                <ul className="space-y-1">
                    {form.contributions.map((c, i) => (
                        <li key={i} className="flex items-center justify-between bg-slate-900 p-2 rounded text-sm border border-slate-800">
                            <span className="truncate">{c}</span>
                            <button onClick={() => setForm({ ...form, contributions: form.contributions.filter((_, idx) => idx !== i) })} className="text-red-400">
                                <Icons.X size={14} />
                            </button>
                        </li>
                    ))}
                </ul>
                <div className="flex gap-2">
                    <input value={newContrib} onChange={e => setNewContrib(e.target.value)} placeholder="Add bullet point..." className="flex-1 bg-slate-900 border border-slate-700 rounded p-2 text-sm" />
                    <button onClick={addContrib} className="bg-slate-800 px-3 rounded"><Icons.Plus /></button>
                </div>
            </div>
            <div className="flex justify-end gap-3">
                <button onClick={onCancel} className="px-4 py-2 text-sm text-slate-400">Cancel</button>
                <button onClick={() => onSave(form)} className="px-4 py-2 text-sm bg-blue-600 rounded-lg flex items-center gap-2">
                    <Icons.Save /> Save Experience
                </button>
            </div>
        </div>
    );
};
