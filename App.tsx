import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PortfolioData, Project, Experience, AboutData } from './types';
import { portfolioApi } from './services/api';
import { startScrollScene } from './lib/scrollScene';
import { AdminModal } from './components/AdminModal';
import { AddButton, EditControls } from './components/AdminControls';
import { AboutEditor, ProjectEditor, ExperienceEditor } from './components/EditForms';
import { Nav } from './components/sections/Nav';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { ProjectScene } from './components/sections/ProjectScene';
import { Job } from './components/sections/Job';
import { Contact } from './components/sections/Contact';

const App: React.FC = () => {
    const [data, setData] = useState<PortfolioData | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [showAdminModal, setShowAdminModal] = useState(false);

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
        }
    }, []);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const floodRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<ReturnType<typeof startScrollScene> | null>(null);

    useEffect(() => {
        const scene = startScrollScene(canvasRef.current!, floodRef.current!);
        sceneRef.current = scene;
        return () => scene.stop();
    }, []);

    // Sections appear or disappear when data loads or an editor opens.
    useEffect(() => {
        sceneRef.current?.refresh();
    }, [data, isAdmin, editingAbout, editingProject, editingExperience]);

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

    return (
        <>
            <div className="layer-base" />
            <div ref={floodRef} className="layer-flood" />
            <div className="layer-grain" />
            <canvas ref={canvasRef} className="layer-cloud" aria-hidden="true" />

            <AdminModal isOpen={showAdminModal} onClose={() => setShowAdminModal(false)} onLogin={handleLogin} />
            {isAdmin && (
                <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 whitespace-nowrap rounded-full bg-sec text-bg pl-5 pr-2 py-2 text-sm font-semibold">
                    <span>Admin mode</span>
                    <button onClick={handleLogout} className="px-4 min-h-[36px] rounded-full bg-bg text-ink">Exit</button>
                </div>
            )}

            <div className="page">
                <Nav />
                <main id="top">
                    <Hero />
                    {data && (
                        <>
                            {editingAbout ? (
                                <section id="about" data-bg="44 30 26" className="max-w-6xl mx-auto px-6 py-28">
                                    <AboutEditor data={data.about} onSave={handleUpdateAbout} onCancel={() => setEditingAbout(false)} />
                                </section>
                            ) : (
                                <About data={data.about} controls={isAdmin && <EditControls label="bio" onEdit={() => setEditingAbout(true)} />} />
                            )}

                            <section id="projects" className="max-w-6xl mx-auto px-6">
                                <h2 className="sr-only">Projects</h2>
                                {isAdmin && editingProject !== 'new' && <AddButton onClick={() => setEditingProject('new')}>New project</AddButton>}
                                {editingProject === 'new' && (
                                    <ProjectEditor
                                        data={{ id: 0, title: '', description: '', imageUrl: '', repoUrl: '', techStack: [] }}
                                        onSave={handleSaveProject}
                                        onCancel={() => setEditingProject(null)}
                                    />
                                )}
                                {data.projects.map((project, i) =>
                                    editingProject === project.id ? (
                                        <div key={project.id} className="py-16">
                                            <ProjectEditor data={project} onSave={handleSaveProject} onCancel={() => setEditingProject(null)} />
                                        </div>
                                    ) : (
                                        <ProjectScene
                                            key={project.id}
                                            project={project}
                                            index={i}
                                            controls={isAdmin && (
                                                <EditControls
                                                    label={project.title}
                                                    onEdit={() => setEditingProject(project.id)}
                                                    onDelete={() => handleDeleteProject(project.id)}
                                                />
                                            )}
                                        />
                                    ),
                                )}
                            </section>

                            <section id="experience" data-bg="33 23 20" className="max-w-6xl mx-auto px-6 py-28 lg:py-40 grid lg:grid-cols-12 gap-12">
                                <div className="lg:col-span-5">
                                    <div className="lg:sticky lg:top-24">
                                        <h2 className="up text-5xl lg:text-7xl font-bold tracking-[-0.04em] text-ink">Experience</h2>
                                        <div className="anchor max-h-[400px]" data-shape="steps" aria-hidden="true" />
                                    </div>
                                </div>
                                <div className="lg:col-span-7 lg:pt-4">
                                    {isAdmin && editingExperience !== 'new' && (
                                        <div className="mb-10"><AddButton onClick={() => setEditingExperience('new')}>Add experience</AddButton></div>
                                    )}
                                    {editingExperience === 'new' && (
                                        <div className="mb-10">
                                            <ExperienceEditor
                                                data={{ id: 0, company: '', role: '', duration: '', contributions: [] }}
                                                onSave={handleSaveExperience}
                                                onCancel={() => setEditingExperience(null)}
                                            />
                                        </div>
                                    )}
                                    {data.experience.map((job) =>
                                        editingExperience === job.id ? (
                                            <div key={job.id} className="mb-10">
                                                <ExperienceEditor data={job} onSave={handleSaveExperience} onCancel={() => setEditingExperience(null)} />
                                            </div>
                                        ) : (
                                            <Job
                                                key={job.id}
                                                job={job}
                                                controls={isAdmin && (
                                                    <EditControls
                                                        label={job.company}
                                                        onEdit={() => setEditingExperience(job.id)}
                                                        onDelete={() => handleDeleteExperience(job.id)}
                                                    />
                                                )}
                                            />
                                        ),
                                    )}
                                </div>
                            </section>
                        </>
                    )}
                    <Contact />
                </main>
            </div>
        </>
    );
};

export default App;
