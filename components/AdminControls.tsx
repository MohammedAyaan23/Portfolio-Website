import React from 'react';
import { Icons } from './Icons';

const button = 'inline-flex items-center gap-2 px-4 min-h-[40px] rounded-lg text-sm font-semibold border border-line bg-bg2 text-ink hover:border-ac';

export const AddButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
    <button onClick={onClick} className={button}><Icons.Plus /> {children}</button>
);

export const EditControls: React.FC<{ label: string; onEdit: () => void; onDelete?: () => void }> = ({ label, onEdit, onDelete }) => (
    <div className="flex gap-2">
        <button onClick={onEdit} aria-label={`Edit ${label}`} className={button}><Icons.Edit /> Edit</button>
        {onDelete && (
            <button onClick={onDelete} aria-label={`Delete ${label}`} className={`${button} text-sec`}><Icons.Delete /> Delete</button>
        )}
    </div>
);
