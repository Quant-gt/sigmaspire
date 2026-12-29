"use client";

import React, { useEffect, useState } from "react";
import { Layers, Search, Sparkles } from "lucide-react";

interface PillarInfo {
  id: string;
  title: string;
  summary: string;
  persona_count: number;
}

interface PersonaSummary {
  id: string;
  name: string;
  pillar: string;
  category: string;
  emoji: string;
  description: string;
}

export function AviaryCitadelPanel() {
  const [totalPersonas, setTotalPersonas] = useState(0);
  const [pillars, setPillars] = useState<PillarInfo[]>([]);
  const [selectedPillar, setSelectedPillar] = useState<string>("");
  const [query, setQuery] = useState("");
  const [personas, setPersonas] = useState<PersonaSummary[]>([]);
  const [activePrompt, setActivePrompt] = useState<{ name: string; prompt: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/citadel/aviary/pillars")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        setTotalPersonas(data.total_personas || 0);
        setPillars(data.pillars || []);
      })
      .catch(() => setError("Start FastAPI on :8000 to browse live Aviary pillars."));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedPillar) params.set("pillar", selectedPillar);
    if (query.trim()) params.set("q", query.trim());
    params.set("limit", "12");
    fetch(`/api/v1/citadel/aviary/personas?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setPersonas(data.personas || []))
      .catch(() => {});
  }, [selectedPillar, query]);

  const inspectPersona = async (id: string) => {
    const res = await fetch(`/api/v1/citadel/aviary/personas/${id}`);
    if (res.ok) {
      const data = await res.json();
      setActivePrompt({ name: data.name, prompt: data.prompt });
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-violet-500/30 bg-slate-900/70 p-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-violet-500/10 p-2 border border-violet-500/30">
            <Layers className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Aviary 7-Pillar Agency Hub
            </h2>
            <p className="text-[11px] text-slate-400">
              {totalPersonas} Integrated Specialists • Sales, Marketing, Product, Engineering, Harness, Scraper, Outreach
            </p>
          </div>
        </div>
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Aviary personas..."
            className="rounded-lg border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-200">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedPillar("")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
            selectedPillar === ""
              ? "bg-violet-500 text-slate-950 border-violet-400 font-bold"
              : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800"
          }`}
        >
          All ({totalPersonas})
        </button>
        {pillars.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPillar(p.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
              selectedPillar === p.id
                ? "bg-violet-500 text-slate-950 border-violet-400 font-bold"
                : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800"
            }`}
          >
            {p.title} ({p.persona_count})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {personas.map((p) => (
          <button
            key={p.id}
            onClick={() => inspectPersona(p.id)}
            className="text-left rounded-xl border border-slate-800 bg-slate-950/80 hover:border-violet-500/50 p-3.5 space-y-1.5 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white truncate">
                {p.emoji} {p.name}
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-violet-300">
                {p.pillar}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 line-clamp-2">{p.description}</p>
          </button>
        ))}
      </div>

      {activePrompt && (
        <div className="rounded-xl border border-violet-500/40 bg-slate-950 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-violet-300 inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> {activePrompt.name} — Directive Prompt
            </span>
            <button
              onClick={() => setActivePrompt(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap text-[11px] font-mono text-slate-300">
            {activePrompt.prompt}
          </pre>
        </div>
      )}
    </section>
  );
}
