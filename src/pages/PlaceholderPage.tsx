import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

interface PlaceholderPageProps {
  phase: string;
  title: string;
  description: string;
}

export function PlaceholderPage({ phase, title, description }: PlaceholderPageProps) {
  const { slug } = useParams();

  return (
    <main className="flex-1 p-6">
      <div className="hero-glow mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#111827] p-8">
        <span className="inline-flex rounded-full bg-[#3B82F6]/15 px-3 py-1 font-mono text-xs font-medium text-[#60A5FA]">
          {phase}
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-100">
          {slug ? `${title}: ${slug}` : title}
        </h1>
        <p className="mt-2 text-sm text-slate-400">{description}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B0F19] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-[#3B82F6]/50 hover:text-[#60A5FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
