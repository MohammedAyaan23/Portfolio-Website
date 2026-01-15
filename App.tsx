
import React, { useState, useEffect, useCallback } from 'react';
import { PortfolioData, Project, Experience, AboutData } from './types';
import { portfolioApi } from './services/api';
import { Icons } from './components/Icons';
import { TechStack } from './components/TechStack';
import { AdminModal } from './components/AdminModal';
import { AboutEditor, ProjectEditor, ExperienceEditor } from './components/EditForms';

const App: React.FC = () => {
    const [data, setData] = useState<PortfolioData | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [loading, setLoading] = useState(true);

    // Editing states
    const [editingAbout, setEditingAbout] = useState(false);
    const [editingProject, setEditingProject] = useState<number | 'new' | null>(null);
    const [editingExperience, setEditingExperience] = useState<number | 'new' | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const result = await portfolioApi.fetchAll();
            setData(result);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        portfolioApi.checkAuth().then(setIsAdmin);

        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('admin') === 'true') {
            setShowAdminModal(true);
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'A') {
                e.preventDefault();
                setShowAdminModal(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [fetchData]);

    const handleLogin = async (password: string) => {
        const success = await portfolioApi.login(password);
        if (success) {
            setIsAdmin(true);
            setShowAdminModal(false);
            fetchData(); // Refresh data to ensure we have latest
        } else {
            throw new Error('Invalid');
        }
    };

    const handleLogout = async () => {
        await portfolioApi.logout();
        setIsAdmin(false);
        setEditingAbout(false);
        setEditingProject(null);
        setEditingExperience(null);
    };

    const handleUpdateAbout = async (updated: AboutData) => {
        await portfolioApi.updateAbout(updated);
        setEditingAbout(false);
        fetchData();
    };

    const handleSaveProject = async (p: Partial<Project>) => {
        await portfolioApi.upsertProject(p);
        setEditingProject(null);
        fetchData();
    };

    const handleSaveExperience = async (e: Partial<Experience>) => {
        await portfolioApi.upsertExperience(e);
        setEditingExperience(null);
        fetchData();
    };

    const handleDeleteProject = async (id: number) => {
        if (confirm('Delete this project?')) {
            await portfolioApi.deleteProject(id);
            fetchData();
        }
    };

    const handleDeleteExperience = async (id: number) => {
        if (confirm('Delete this experience entry?')) {
            await portfolioApi.deleteExperience(id);
            fetchData();
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200">
            {/* Admin Floating Bar */}
            {isAdmin && (
                <div className="sticky top-0 z-40 w-full bg-amber-500 text-slate-950 px-4 py-2 flex items-center justify-between shadow-lg font-bold text-xs uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                        <Icons.Lock size={14} /> Admin Mode Active — Real-time Editing Enabled
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-3 py-1 bg-slate-950 text-white rounded hover:bg-slate-800 transition-colors"
                    >
                        Exit Admin
                    </button>
                </div>
            )}

            <div className="max-w-5xl mx-auto px-6 py-12 lg:py-24 space-y-24">
                {/* Admin Modal */}
                <AdminModal
                    isOpen={showAdminModal}
                    onClose={() => setShowAdminModal(false)}
                    onLogin={handleLogin}
                />

                {/* Header / Hero */}
                <header className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="inline-block px-3 py-1 bg-blue-500/10 text-blue-400 text-sm font-semibold rounded-full border border-blue-500/20">
                            Available for hire
                        </div>
                    </div>
                    <h1 className="text-5xl lg:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-slate-500">
                        Professional Portfolio
                    </h1>
                </header>

                {/* About Section */}
                <section id="about" className="space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Icons.User className="text-blue-500" /> About Me
                        </h2>
                        {isAdmin && !editingAbout && (
                            <button
                                onClick={() => setEditingAbout(true)}
                                className="flex items-center gap-2 px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-blue-400 border border-slate-700 transition-all"
                            >
                                <Icons.Edit /> Edit Bio
                            </button>
                        )}
                    </div>
                    {editingAbout && data ? (
                        <AboutEditor data={data.about} onSave={handleUpdateAbout} onCancel={() => setEditingAbout(false)} />
                    ) : (
                        <div className="grid lg:grid-cols-3 gap-12">
                            <div className="lg:col-span-2 space-y-6">
                                <p className="text-lg text-slate-400 leading-relaxed whitespace-pre-wrap">
                                    {data?.about.intro}
                                </p>
                            </div>
                            <div className="space-y-6">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Tech Stack</h3>
                                <TechStack items={data?.about.techStack || []} />
                            </div>
                        </div>
                    )}
                </section>

                {/* Projects Section */}
                <section id="projects" className="space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Icons.Code className="text-blue-500" /> Projects
                        </h2>
                        {isAdmin && (
                            <button onClick={() => setEditingProject('new')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-bold transition-colors">
                                <Icons.Plus /> New Project
                            </button>
                        )}
                    </div>

                    {editingProject === 'new' && (
                        <ProjectEditor
                            data={{ id: 0, title: '', description: '', imageUrl: '', repoUrl: '', techStack: [] }}
                            onSave={handleSaveProject}
                            onCancel={() => setEditingProject(null)}
                        />
                    )}

                    <div className="grid md:grid-cols-2 gap-8">
                        {data?.projects.map((project) => (
                            <div key={project.id} className="group relative">
                                {editingProject === project.id ? (
                                    <ProjectEditor data={project} onSave={handleSaveProject} onCancel={() => setEditingProject(null)} />
                                ) : (
                                    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full hover:border-blue-500/30 transition-all duration-300">
                                        <div className="aspect-video relative overflow-hidden bg-slate-900">
                                            <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            {isAdmin && (
                                                <div className="absolute top-2 right-2 flex gap-2">
                                                    <button onClick={() => setEditingProject(project.id)} className="p-2 bg-blue-600 rounded-lg text-white shadow-xl">
                                                        <Icons.Edit size={14} />
                                                    </button>
                                                    <button onClick={() => handleDeleteProject(project.id)} className="p-2 bg-red-600 rounded-lg text-white shadow-xl">
                                                        <Icons.Delete size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-6 flex-1 flex flex-col space-y-4">
                                            <div className="flex justify-between items-start">
                                                <h3 className="text-xl font-bold">{project.title}</h3>
                                                <a href={project.repoUrl} target="_blank" className="text-slate-400 hover:text-white transition-colors">
                                                    <Icons.Github />
                                                </a>
                                            </div>
                                            <p className="text-slate-400 text-sm line-clamp-3 leading-relaxed">
                                                {project.description}
                                            </p>
                                            <div className="mt-auto pt-4">
                                                <TechStack items={project.techStack} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Experience Section */}
                <section id="experience" className="space-y-8 pb-24">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Icons.Work className="text-blue-500" /> Experience
                        </h2>
                        {isAdmin && (
                            <button onClick={() => setEditingExperience('new')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-bold transition-colors">
                                <Icons.Plus /> Add Experience
                            </button>
                        )}
                    </div>

                    {editingExperience === 'new' && (
                        <ExperienceEditor
                            data={{ id: 0, company: '', role: '', duration: '', contributions: [] }}
                            onSave={handleSaveExperience}
                            onCancel={() => setEditingExperience(null)}
                        />
                    )}

                    <div className="space-y-12">
                        {data?.experience.map((exp) => (
                            <div key={exp.id}>
                                {editingExperience === exp.id ? (
                                    <ExperienceEditor data={exp} onSave={handleSaveExperience} onCancel={() => setEditingExperience(null)} />
                                ) : (
                                    <div className="grid md:grid-cols-4 gap-4 relative pl-8 border-l border-slate-800">
                                        <div className="absolute left-[-5px] top-2 w-[10px] h-[10px] bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                                        <div className="md:col-span-1">
                                            <span className="text-sm font-bold text-slate-500">{exp.duration}</span>
                                        </div>
                                        <div className="md:col-span-3 space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                                                    <p className="text-blue-400 font-medium">{exp.company}</p>
                                                </div>
                                                {isAdmin && (
                                                    <div className="flex gap-2">
                                                        <button onClick={() => setEditingExperience(exp.id)} className="p-2 bg-slate-800 rounded-lg text-blue-400 border border-slate-700">
                                                            <Icons.Edit size={14} />
                                                        </button>
                                                        <button onClick={() => handleDeleteExperience(exp.id)} className="p-2 bg-slate-800 rounded-lg text-red-400 border border-slate-700">
                                                            <Icons.Delete size={14} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            <ul className="space-y-2">
                                                {exp.contributions.map((bullet, idx) => (
                                                    <li key={idx} className="flex gap-3 text-slate-400 text-sm leading-relaxed">
                                                        <Icons.Chevron className="text-blue-500 flex-shrink-0 mt-0.5" />
                                                        {bullet}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-slate-900 pt-12 pb-24 text-center">
                    <p className="text-slate-500 text-sm">
                        &copy; {new Date().getFullYear()} Built with React, Tailwind, and Cloudflare.
                    </p>
                </footer>
            </div>
        </div>
    );
};

export default App;
