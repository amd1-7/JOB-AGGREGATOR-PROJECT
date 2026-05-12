"use client";
<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
=======
import React, { useState } from 'react';
>>>>>>> bafb5e1cc40263f7469353a891cd653a443e760e
import Link from 'next/link';
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";
import { useVoice } from "./hooks/useVoice";
import { useOffers } from "./hooks/useOffers";
import { Search, BarChart3, LayoutDashboard, LogIn, Zap, Loader2 } from "lucide-react";

export default function Home() {
  const { isSignedIn, isLoaded, user } = useUser();
  const { speak } = useVoice();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState({
    skills: "développeur,react,python,javascript,fullstack",
    title: "développeur",
  });

  const isAdmin =
    user?.primaryEmailAddress?.emailAddress.endsWith("@jobaggadmin.com") ||
    user?.primaryEmailAddress?.emailAddress === "ryansalah0@gmail.com";

  const { data: offersRaw, isLoading, isError } = useOffers({
    skills: query.skills,
    title: query.title,
    enabled: isLoaded && isSignedIn,
  });

  function handleSearch() {
    if (!input.trim()) return;
    setQuery({ skills: input.trim(), title: input.trim() });
  }

  const jobs = offersRaw
    ? Object.entries(offersRaw).map(([key, value]) => {
        const offre = value[0] ?? {};
        const meta = value[1] ?? {};
        const desc = value[2] ?? {};
        const profession = offre.profession?.langContent?.en ?? {};
        const skills = (offre.skillsList ?? []).map((s) => s.name).slice(0, 3);
        return {
          id: key,
          title: profession.displayName ?? offre.title ?? key,
          company: offre.companyName ?? offre.company ?? "—",
          score: Math.round((meta.score ?? 0) * 100),
          description: desc.description ?? "",
          tags: skills,
        };
      })
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-black text-blue-600 tracking-tighter uppercase italic flex items-center gap-2">
            <Zap size={20} fill="currentColor" /> JOB_AGGREGATOR
          </Link>
          <div className="flex items-center gap-4">
            {isSignedIn && isAdmin && (
              <Link
                href="/admin"
                onMouseEnter={() => speak("Accéder à la console d'administration")}
                className="hidden md:flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black hover:bg-blue-600 transition-all uppercase tracking-widest"
              >
                <LayoutDashboard size={14} /> Admin_Console
              </Link>
            )}
            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 uppercase tracking-widest">
                  <LogIn size={14} /> Connexion
                </button>
              </SignInButton>
            ) : (
              <div className="flex items-center gap-4 border-l pl-4 border-slate-200">
                <span className="text-[10px] font-black text-slate-400 uppercase hidden lg:block tracking-tighter">
                  Profil: {user?.firstName}
                </span>
                <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-9 h-9 border-2 border-blue-600" } }} />
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero + barre de recherche */}
      <div className="bg-blue-600 py-20 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="relative z-10">
          <h1 className="text-white text-5xl font-black mb-6 tracking-tighter uppercase">
            Propulse ta carrière <span className="text-blue-200 underline decoration-4">Tech</span>.
          </h1>
          <p className="text-blue-100 font-bold mb-10 uppercase text-xs tracking-[0.4em]">Analyse d'offres en temps réel</p>
          <div className="max-w-3xl mx-auto bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 gap-3 border-r border-slate-100">
              <Search className="text-slate-400" size={20} />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="React, Node.js, fullstack..."
                className="w-full py-4 outline-none font-bold text-sm bg-transparent"
              />
            </div>
            <button
              onClick={handleSearch}
              onMouseEnter={() => speak("Analyser les offres")}
              disabled={!isLoaded || !isSignedIn}
              suppressHydrationWarning
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-black hover:bg-blue-800 transition-all uppercase text-xs tracking-widest disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Analyser_Offres
            </button>
          </div>
          {!isSignedIn && (
            <p className="text-blue-200 text-[10px] font-bold mt-4 uppercase tracking-widest">
              Connecte-toi pour lancer une recherche
            </p>
          )}
        </div>
      </div>

      {/* Résultats */}
      <main className="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-12 gap-8 w-full pb-20">
        <section className="col-span-12 lg:col-span-8 space-y-6">
          {isLoading && (
            <div className="flex items-center gap-3 text-slate-400 font-bold uppercase text-xs tracking-widest">
              <Loader2 size={18} className="animate-spin" /> Analyse en cours...
            </div>
          )}
          {isError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-600 font-bold text-sm uppercase tracking-wide">
              Erreur lors de la récupération des offres.
            </div>
          )}
          {!isLoading && !isError && jobs.length === 0 && query.skills && (
            <div className="text-slate-400 font-bold text-sm uppercase tracking-widest">
              Aucune offre correspondante.
            </div>
          )}
          {!isSignedIn && !isLoading && (
            <div className="text-slate-400 font-bold text-sm uppercase tracking-widest">
              Connecte-toi pour voir les offres.
            </div>
          )}

          {jobs.map((job) => (
            <div key={job.id} className="bg-white rounded-[2rem] border border-slate-200 p-8 hover:shadow-2xl hover:border-blue-300 transition-all group relative overflow-hidden shadow-sm">
              <div className="flex justify-between items-start relative z-10">
                <div className="flex gap-6">
                  <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center font-black text-white text-[8px] uppercase tracking-tighter text-center px-2 shadow-lg group-hover:bg-blue-600 transition-colors italic">
                    Tech_Logo
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{job.title}</h3>
                    <p className="text-blue-600 font-bold text-sm tracking-wide mt-1 uppercase italic">{job.company}</p>
                    {job.description && (
                      <p className="text-slate-500 text-sm mt-2 max-w-md line-clamp-2">{job.description}</p>
                    )}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {job.tags.map((tag) => (
                        <span key={tag} className="text-[9px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg uppercase tracking-[0.1em]">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <div className="bg-green-50 text-green-700 text-[10px] font-black px-4 py-1.5 rounded-full border border-green-100 italic inline-block">
                    MATCH: {job.score}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Sidebar */}
        <aside className="hidden lg:block col-span-4">
          <div className="bg-slate-900 rounded-[2.5rem] p-10 sticky top-28 text-white shadow-3xl shadow-blue-900/20 border border-white/5">
            <h3 className="font-black text-[10px] uppercase tracking-[0.4em] mb-10 text-blue-400 flex items-center gap-3">
              <BarChart3 size={18} /> Market_Insights
            </h3>
            <div className="space-y-10">
              <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                <p className="text-[10px] font-black text-slate-500 uppercase mb-3 underline decoration-blue-500">Info_Système</p>
                <p className="text-sm font-medium leading-relaxed italic text-slate-200">
                  {isSignedIn
                    ? `Bienvenue ${user?.firstName}, ton profil intéresse 14 entreprises cette semaine.`
                    : "Connecte-toi pour voir ton score de compatibilité avec les offres."}
                </p>
              </div>
              {jobs.length > 0 && (
                <div className="pt-8 border-t border-white/10">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-3">Offres_Trouvées</p>
                  <p className="text-5xl font-black text-white italic tracking-tighter underline decoration-blue-500 decoration-8 underline-offset-4">
                    {jobs.length}
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
