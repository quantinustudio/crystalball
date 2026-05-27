"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [spell, setSpell] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInvoke = async () => {
    if (!input.trim() || loading) return;

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Translation failed");
      }

      setSpell(data.spell);
    } catch (err) {
      setSpell("");
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!spell) return;
    await navigator.clipboard.writeText(spell);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(1.08); }
        }
      `}</style>

      <div className="flex min-h-screen flex-col items-center bg-[#07070f] px-6 py-16 text-zinc-100">
        <main className="flex w-full max-w-2xl flex-col items-center gap-10">
          <header className="flex flex-col items-center gap-3 text-center">
            <h1 className="text-3xl font-light tracking-[0.2em] text-zinc-100 uppercase">
              Crystal Ball
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              Speak naturally. The crystal ball will translate your intention
              into machine spells.
            </p>
          </header>

          <div
            className="relative flex items-center justify-center"
            aria-hidden="true"
          >
            <div
              className="absolute h-32 w-32 rounded-full bg-violet-600/30 blur-3xl"
              style={{ animation: "glow-pulse 4s ease-in-out infinite" }}
            />
            <div
              className="relative h-24 w-24 rounded-full"
              style={{
                animation: "float 4s ease-in-out infinite",
                background:
                  "radial-gradient(circle at 35% 30%, rgba(196, 181, 253, 0.9) 0%, rgba(109, 40, 217, 0.6) 35%, rgba(46, 16, 101, 0.95) 70%, rgba(15, 10, 30, 1) 100%)",
                boxShadow:
                  "0 0 40px rgba(139, 92, 246, 0.45), 0 0 80px rgba(109, 40, 217, 0.2), inset 0 -12px 24px rgba(0, 0, 0, 0.5), inset 0 8px 16px rgba(255, 255, 255, 0.15)",
              }}
            >
              <div
                className="absolute top-[18%] left-[22%] h-3 w-5 rounded-full bg-white/40 blur-[1px]"
                style={{ transform: "rotate(-35deg)" }}
              />
            </div>
          </div>

          <div className="flex w-full flex-col gap-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe what you want in your own words..."
              rows={5}
              className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors focus:border-violet-700/60 focus:ring-1 focus:ring-violet-700/40"
            />

            <button
              type="button"
              onClick={handleInvoke}
              disabled={!input.trim() || loading}
              className="rounded-lg border border-violet-800/50 bg-violet-950/40 px-6 py-3 text-sm tracking-wide text-violet-200 transition-all hover:border-violet-600/60 hover:bg-violet-900/50 hover:shadow-[0_0_24px_rgba(139,92,246,0.15)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Invoking..." : "Invoke Spell"}
            </button>

            {error && (
              <p className="text-sm text-red-400/90">{error}</p>
            )}
          </div>

          {spell && (
            <section className="flex w-full flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs tracking-[0.15em] text-zinc-500 uppercase">
                  Cursor Spell
                </h2>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-md border border-zinc-700/60 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-200"
                >
                  {copied ? "Copied" : "Copy Prompt"}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950/80 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
                {spell}
              </pre>
            </section>
          )}
        </main>
      </div>
    </>
  );
}
