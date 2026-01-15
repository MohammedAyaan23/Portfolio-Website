
import React from 'react';
import {
    Github,
    ExternalLink,
    Trash2,
    Edit,
    Plus,
    Save,
    X,
    Lock,
    ChevronRight,
    Briefcase,
    Code2,
    UserCircle
} from 'lucide-react';

export const Icons = {
    Github: (props: any) => <Github {...props} size={18} />,
    Link: (props: any) => <ExternalLink {...props} size={18} />,
    Delete: (props: any) => <Trash2 {...props} size={16} />,
    Edit: (props: any) => <Edit {...props} size={16} />,
    Plus: (props: any) => <Plus {...props} size={16} />,
    Save: (props: any) => <Save {...props} size={16} />,
    X: (props: any) => <X {...props} size={20} />,
    Lock: (props: any) => <Lock {...props} size={24} />,
    Chevron: (props: any) => <ChevronRight {...props} size={16} />,
    Work: (props: any) => <Briefcase {...props} size={20} />,
    Code: (props: any) => <Code2 {...props} size={20} />,
    User: (props: any) => <UserCircle {...props} size={20} />,
};
