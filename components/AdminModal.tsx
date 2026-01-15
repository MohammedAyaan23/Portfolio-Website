
import React, { useState } from 'react';
import { Icons } from './Icons';

interface AdminModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (password: string) => Promise<void>;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose, onLogin }) => {
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await onLogin(password);
            onClose();
        } catch (err) {
            setError('Invalid master key');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card rounded-2xl p-8 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    <Icons.X />
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="p-3 bg-blue-500/20 rounded-xl mb-4 text-blue-400">
                        <Icons.Lock />
                    </div>
                    <h2 className="text-xl font-bold">Admin Authentication</h2>
                    <p className="text-sm text-slate-400 mt-2">Enter your master access key</p>
                    <div className="mt-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded text-[10px] uppercase font-bold text-blue-400">
                        Demo Mode: Any password will work
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:border-blue-500 focus:outline-none transition-colors text-white"
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-xs text-red-400 text-center">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed font-bold transition-all transform active:scale-[0.98]"
                    >
                        {loading ? 'Authenticating...' : 'Unlock Editor'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">
                        Press Esc to cancel
                    </p>
                </div>
            </div>
        </div>
    );
};
