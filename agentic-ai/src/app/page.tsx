"use client";

import { useMemo, useState, useTransition } from "react";
import { Loader2, Download, ExternalLink, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type {
  AgentRunResult,
  AgentDocument,
  AgentTimelineEntry,
} from "@/lib/agent";

type ClientAgentRun = AgentRunResult;

const DEFAULT_PROMPT =
  "Perform a comprehensive analysis of the sustainable aviation fuel market outlook for the next five years.";

export default function Home() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [result, setResult] = useState<ClientAgentRun | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 10) {
      setError("Please provide a bit more detail so the agent can operate.");
      return;
    }

    setError(null);
    setResult(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: trimmed }),
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            payload.error || "Agent run failed. Please try again shortly."
          );
        }

        const payload = (await response.json()) as ClientAgentRun;
        setResult(payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  };

  const downloadReport = () => {
    if (!result?.report.markdown) {
      return;
    }

    const blob = new Blob([result.report.markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "agent-report.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const timeline = useMemo<AgentTimelineEntry[]>(() => {
    return (
      result?.timeline?.map((entry) => ({
        ...entry,
        startedAt: new Date(entry.startedAt).toLocaleTimeString(),
        finishedAt: new Date(entry.finishedAt).toLocaleTimeString(),
      })) ?? []
    );
  }, [result]);

  const handleDownloadDocument = (doc: AgentDocument) => {
    if (doc.binaryBase64) {
      const binary = Uint8Array.from(atob(doc.binaryBase64), (char) =>
        char.charCodeAt(0)
      );
      const blob = new Blob([binary], { type: doc.contentType });
      triggerDownload(blob, doc.fileName ?? "document.pdf");
      return;
    }

    const blob = new Blob([doc.content], {
      type: "text/plain;charset=utf-8",
    });
    triggerDownload(blob, doc.fileName ?? "document.txt");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
      <header className="border-b border-white/10 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-slate-400">
              Axiom Research Lab
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white">
              Agentic Workspace
            </h1>
          </div>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Running
              </>
            ) : (
              <>
                <RefreshCw className="size-4" />
                Run Agent
              </>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-6 py-8">
        <section className="grid flex-1 grid-cols-1 gap-6 xl:grid-cols-[380px_1.3fr_1fr]">
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                Mission Control
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Provide context, goals, and success criteria. The agent performs
                exploratory research, collects materials, and drafts a
                professional report.
              </p>
            </div>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              className="flex-1 rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm leading-relaxed text-white outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/40"
              rows={6}
              placeholder="Describe the problem you want the agent to solve..."
            />
            {error && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </p>
            )}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                Execution Timeline
              </h3>
              <div className="mt-3 flex flex-col gap-3">
                {timeline.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Run the agent to populate the orchestration timeline.
                  </p>
                )}
                {timeline.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3"
                  >
                    <div className="flex items-center justify-between text-sm font-medium text-slate-200">
                      <p>{entry.title}</p>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          entry.status === "completed"
                            ? "bg-emerald-500/15 text-emerald-200"
                            : entry.status === "failed"
                              ? "bg-rose-500/10 text-rose-200"
                              : "bg-slate-700 text-slate-200"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Started {entry.startedAt} · Finished {entry.finishedAt}
                    </p>
                    {entry.detail && (
                      <p className="mt-2 text-sm text-slate-400">
                        {entry.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                Strategic Plan
              </h2>
              <ul className="mt-3 space-y-2">
                {result?.plan?.map((step, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-200"
                  >
                    <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-200">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
                {!result && (
                  <li className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-500">
                    Run the agent to generate an execution plan tailored to your
                    prompt.
                  </li>
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                Web Intelligence Sweep
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {result?.searchResults?.map((hit) => (
                  <article
                    key={hit.url}
                    className="flex flex-col rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm"
                  >
                    <p className="font-semibold text-slate-100">{hit.title}</p>
                    <p className="mt-2 flex-1 text-slate-400">{hit.snippet}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>{hit.source === "tavily" ? "Tavily" : "Bing"}</span>
                      <a
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-xs font-semibold text-emerald-200 transition hover:border-emerald-500/40 hover:text-emerald-100"
                        href={hit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Source
                        <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
                {!result && (
                  <p className="col-span-full rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-500">
                    Source intelligence and ranked references will appear here.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                  Collected Materials
                </h2>
                {result?.documents?.length ? (
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
                    {result.documents.length} captured
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex flex-col gap-3">
                {result?.documents?.map((doc) => (
                  <div
                    key={doc.url}
                    className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm"
                  >
                    <p className="font-semibold text-slate-100">{doc.title}</p>
                    <p className="mt-2 text-xs uppercase tracking-widest text-slate-500">
                      {doc.contentType}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">{doc.summary}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        onClick={() => handleDownloadDocument(doc)}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:border-emerald-500/40 hover:text-emerald-100"
                      >
                        <Download className="size-3.5" />
                        Download
                      </button>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-white/40 hover:text-white"
                      >
                        <ExternalLink className="size-3.5" />
                        Open
                      </a>
                    </div>
                  </div>
                ))}
                {!result && (
                  <p className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-500">
                    Documents captured by the agent will appear here for quick
                    download and review.
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
                  Professional Report
                </h2>
                {result?.report?.markdown && (
                  <button
                    onClick={downloadReport}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:border-emerald-500/40 hover:text-emerald-100"
                  >
                    <Download className="size-3.5" />
                    Save Report
                  </button>
                )}
              </div>
              <div className="mt-4 flex-1 overflow-auto rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-200">
                {result?.report?.markdown ? (
                  <div className="markdown-body">
                    <ReactMarkdown>{result.report.markdown}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Once the agent completes, a structured, executive-ready
                    report will be rendered here.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
