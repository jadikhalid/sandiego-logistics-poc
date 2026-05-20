"use client";

import { useState } from "react";
import { Search, Brain, FileText } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/api/search/technical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
          <Brain className="text-teal-500" /> Assistant IA RAG
        </h1>
        <p className="text-slate-400 mb-8">
          Interrogez la documentation technique des entrepôts de San Diego en
          langage naturel.
        </p>

        <form onSubmit={handleSearch} className="flex gap-4 mb-8">
          <input
            type="text"
            placeholder="Ex : Quel est le protocole d'expédition urgente ?"
            className="flex-grow bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-teal-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-6 py-3 rounded-lg flex items-center gap-2"
          >
            <Search size={18} /> Rechercher
          </button>
        </form>

        {loading ? (
          <div className="text-center text-teal-500 py-12">
            Analyse vectorielle en cours...
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((r, i) => (
              <div
                key={i}
                className="bg-slate-800 p-6 rounded-lg border border-slate-700"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-teal-400 font-bold flex items-center gap-2">
                    <FileText size={16} /> {r.source}
                  </span>
                  <span className="text-xs text-slate-500">
                    Score de similarité : {(r.score * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
