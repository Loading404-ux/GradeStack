import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  FileText,
  FileUp,
  Lock,
  ShieldCheck,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  MOCK_EVALUATION_REPORT,
  RAG_UNVERIFIED_MESSAGE,
  SAMPLE_COURSES,
  type LineFeedbackItem,
} from '../lib/ragContract';

const VERDICT_STYLE: Record<LineFeedbackItem['verdict'], string> = {
  CORRECT: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-inset ring-emerald-500/30',
  PARTIAL: 'bg-amber-500/15 text-amber-400 ring-1 ring-inset ring-amber-500/30',
  MISSING: 'bg-red-500/15 text-red-400 ring-1 ring-inset ring-red-500/30',
  UNVERIFIED: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
};

function VerdictIcon({ verdict }: { verdict: LineFeedbackItem['verdict'] }) {
  if (verdict === 'CORRECT') {
    return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />;
  }
  if (verdict === 'PARTIAL') {
    return <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />;
  }
  if (verdict === 'MISSING') {
    return <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />;
  }
  return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />;
}

export function AnalyzerPage() {
  const [mode, setMode] = useState<'STUDENT' | 'FACULTY'>('STUDENT');
  const [selectedCourse, setSelectedCourse] = useState(SAMPLE_COURSES[0].code);
  const [studentFile, setStudentFile] = useState<string>(MOCK_EVALUATION_REPORT.fileName);
  const [facultyDocType, setFacultyDocType] = useState<'SYLLABUS' | 'RUBRIC'>('SYLLABUS');
  const [facultyFile, setFacultyFile] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const report = MOCK_EVALUATION_REPORT;

  const acceptStudentFile = (file: File | undefined) => {
    if (!file) return;
    setStudentFile(file.name);
    setStatusNote(
      `Selected "${file.name}" for upload to answer-sheets/{entity_id}/${file.name}. Showing preview report until Gemini Lambda is connected.`,
    );
  };

  const acceptFacultyFile = (file: File | undefined) => {
    if (!file) return;
    setFacultyFile(file.name);
    const prefix = facultyDocType === 'RUBRIC' ? 'rubrics/' : 'syllabus-docs/';
    setStatusNote(
      `Prepared "${file.name}" for S3 prefix ${prefix}${selectedCourse}/${file.name} (${
        facultyDocType === 'RUBRIC' ? 'FACULTY only' : 'authenticated read'
      }).`,
    );
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-6">
      {/* Header */}
      <header className="hero-glow rounded-2xl border border-white/[0.08] p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/15 px-3 py-1 font-mono text-xs font-medium text-[#60A5FA]">
              <Sparkles className="h-3.5 w-3.5" />
              Phase 2 · Grounded RAG + Gemini 2.5 Flash
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Answer Sheet <span className="text-[#3B82F6]">Analyzer</span>
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Line by line grading feedback anchored to official syllabus PDFs and marking
              rubrics with exact page and section citations.
            </p>
          </div>

          <div className="flex rounded-xl border border-white/10 bg-[#070B14] p-1">
            <button
              type="button"
              aria-pressed={mode === 'STUDENT'}
              onClick={() => {
                setMode('STUDENT');
                setStatusNote(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                mode === 'STUDENT'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Student View
            </button>
            <button
              type="button"
              aria-pressed={mode === 'FACULTY'}
              onClick={() => {
                setMode('FACULTY');
                setStatusNote(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                mode === 'FACULTY'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Faculty Uploads
            </button>
          </div>
        </div>
      </header>

      {/* Strict Grounding Lock Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-xs text-emerald-200">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <p>
          <strong>Grounding lock active:</strong> Every evaluation is restricted to retrieved
          course chunks. Missing context always returns{' '}
          <span className="font-mono text-emerald-300">"{RAG_UNVERIFIED_MESSAGE}"</span>
        </p>
      </div>

      {statusNote && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-3 text-xs text-blue-200"
        >
          {statusNote}
        </div>
      )}

      {mode === 'STUDENT' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Upload Panel */}
          <section className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0D1321] p-5 lg:col-span-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <FileUp className="h-4 w-4 text-[#60A5FA]" />
              Upload Handwritten Sheet
            </h2>

            <div>
              <label
                htmlFor="student-course"
                className="block text-xs font-medium text-slate-400"
              >
                Course Syllabus
              </label>
              <select
                id="student-course"
                value={selectedCourse}
                onChange={(e) => {
                  setSelectedCourse(e.target.value);
                  setStatusNote(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-[#3B82F6] focus:outline-none"
              >
                {SAMPLE_COURSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </div>

            <label
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                acceptStudentFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition focus-within:ring-2 focus-within:ring-[#3B82F6] ${
                dragActive
                  ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                  : 'border-white/15 bg-[#070B14] hover:border-[#3B82F6]/60'
              }`}
            >
              <Upload className="h-6 w-6 text-[#60A5FA]" />
              <span className="mt-2 text-xs font-medium text-slate-200">
                Drop PDF or photo scan
              </span>
              <span className="mt-1 font-mono text-[10px] text-slate-400">
                answer-sheets/&#123;entity_id&#125;/*
              </span>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => {
                  acceptStudentFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-slate-300">
              <FileText className="h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span className="truncate font-mono">{studentFile}</span>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-[#070B14] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Verified Score (Preview)
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {report.totalScore}
                <span className="text-sm font-normal text-slate-400">
                  /{report.maxScore}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{report.evaluatedAt}</p>
            </div>
          </section>

          {/* Line-by-Line Citation Report */}
          <section className="space-y-4 lg:col-span-8">
            {report.items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-white/[0.08] bg-[#0D1321] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">{item.questionLabel}</h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${VERDICT_STYLE[item.verdict]}`}
                    >
                      {item.verdict}
                    </span>
                    <span className="font-mono text-xs text-slate-300">
                      {item.verdict === 'UNVERIFIED' ? '—' : item.score}/{item.maxScore}
                    </span>
                  </div>
                </div>

                <blockquote className="mt-3 rounded-lg border-l-2 border-[#3B82F6]/60 bg-[#070B14] px-3.5 py-2.5 text-xs italic text-slate-300">
                  “{item.studentExcerpt}”
                </blockquote>

                <div className="mt-3 flex items-start gap-2 text-xs text-slate-200">
                  <VerdictIcon verdict={item.verdict} />
                  <p>{item.feedback}</p>
                </div>

                {item.citation && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-white/10 bg-[#070B14] px-2.5 py-1 font-mono text-[11px] text-[#60A5FA]">
                    <BookOpenCheck className="h-3.5 w-3.5" />
                    {item.citation.documentTitle} · p.{item.citation.pageNumber} ·{' '}
                    {item.citation.sectionTitle}
                  </div>
                )}
              </article>
            ))}
          </section>
        </div>
      ) : (
        <section className="mx-auto max-w-2xl space-y-5 rounded-xl border border-white/[0.08] bg-[#0D1321] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Faculty Course Material Upload
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] text-amber-400">
              <Lock className="h-3 w-3" />
              FACULTY role required
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="faculty-course"
                className="block text-xs font-medium text-slate-400"
              >
                Course
              </label>
              <select
                id="faculty-course"
                value={selectedCourse}
                onChange={(e) => {
                  setSelectedCourse(e.target.value);
                  setStatusNote(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-[#3B82F6] focus:outline-none"
              >
                {SAMPLE_COURSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="faculty-doc-type"
                className="block text-xs font-medium text-slate-400"
              >
                Document Type
              </label>
              <select
                id="faculty-doc-type"
                value={facultyDocType}
                onChange={(e) => {
                  setFacultyDocType(e.target.value as 'SYLLABUS' | 'RUBRIC');
                  setStatusNote(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="SYLLABUS">Official Syllabus PDF (syllabus-docs/*)</option>
                <option value="RUBRIC">Marking Rubric (rubrics/* · Private)</option>
              </select>
            </div>
          </div>

          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              acceptFacultyFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center transition focus-within:ring-2 focus-within:ring-[#3B82F6] ${
              dragActive
                ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                : 'border-white/15 bg-[#070B14] hover:border-[#3B82F6]/60'
            }`}
          >
            <Upload className="h-7 w-7 text-[#60A5FA]" />
            <span className="mt-2 text-sm font-medium text-slate-200">
              Upload {facultyDocType === 'RUBRIC' ? 'Marking Rubric PDF' : 'Syllabus PDF'}
            </span>
            <span className="mt-1 font-mono text-[11px] text-slate-400">
              Target prefix:{' '}
              {facultyDocType === 'RUBRIC' ? 'rubrics/' : 'syllabus-docs/'}
              {selectedCourse}/
            </span>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                acceptFacultyFile(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>

          {facultyFile && (
            <p className="font-mono text-xs text-emerald-400">
              Staged: {facultyFile}
            </p>
          )}
        </section>
      )}
    </main>
  );
}
