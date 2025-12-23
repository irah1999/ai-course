import Link from 'next/link';
import { Sparkles, Github } from 'lucide-react';

export default function Header() {
    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-md border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:shadow-glow transition-all duration-300">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white group-hover:text-primary-light transition-colors">
                        AI<span className="text-primary-light">Course</span>
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-text-secondary">
                        <a href="#" className="hover:text-white transition-colors">Features</a>
                        <a href="#" className="hover:text-white transition-colors">How it Works</a>
                        <a href="#" className="hover:text-white transition-colors">Pricing</a>
                    </div>

                    <div className="w-px h-6 bg-white/10 hidden md:block" />

                    <a
                        href="https://github.com/retellai/retell-client-js-sdk"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated hover:bg-surface-hover border border-white/5 transition-all text-sm font-medium text-text-secondary hover:text-white"
                    >
                        <Github className="w-4 h-4" />
                        <span>Star on GitHub</span>
                    </a>
                </div>
            </div>
        </header>
    );
}
