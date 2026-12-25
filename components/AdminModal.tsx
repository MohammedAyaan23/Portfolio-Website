
import React, { useState } from 'react';
import { Icons } from './Icons';

interface AdminModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (password: string) => Promise<void>;
    /** Why the login is needed, if a save just failed */
    notice?: string;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose, onLogin, notice }) => {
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
            setPassword('');
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm">
            <div className="w-full max-w-md panel rounded-2xl p-8 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-muted hover:text-ink"
                >
                    <Icons.X />
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="p-3 bg-ac/20 rounded-xl mb-4 text-ac">
                        <Icons.Lock />
                    </div>
                    <h2 className="text-xl font-bold">Admin Authentication</h2>
                    <p className="text-sm text-muted mt-2">{notice || 'Enter your master access key'}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full px-4 py-3 rounded-xl bg-bg border border-line focus:border-ac focus:outline-none transition-colors text-ink"
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-xs text-red-400 text-center">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-ac text-onac hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed font-bold transition-all transform active:scale-[0.98]"
                    >
                        {loading ? 'Authenticating...' : 'Unlock Editor'}
                    </button>
                </form>
            </div>
        </div>
    );
};
