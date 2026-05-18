"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";
import { useVoice } from "./hooks/useVoice";
import { useOffers } from "./hooks/useOffers";
import { useProfile } from "./hooks/useProfile";
import { Search, BarChart3, LayoutDashboard, LogIn, Zap, Loader2, UserCircle, X } from "lucide-react";

const CONTRACT_LABELS = { permanent: "CDI", internship: "Stage", freelance: "Freelance", temporary: "CDD" };
const REMOTE_LABELS = { full_remote: "Full Remote", hybrid: "Hybride", on_site: "Présentiel" };

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest transition-all border ${
        active
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white text-slate-500 border-slate-200 hover:border-blue-300 hover:text-blue-600"
      }`}
    >
      {label}
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const { isSignedIn, isLoaded, user } = useUser();
  const { speak } = useVoice();
  const { profile, loaded: profileLoaded } = useProfile();
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState(null);
  const [filterContract, setFilterContract] = useState(null);
  const [filterRemote, setFilterRemote] = useState(null);

  const isAdmin =
    user?.primaryEmailAddress?.emailAddress.endsWith("@jobaggadmin.com") ||
    user?.primaryEmailAddress?.emailAddress === "ryansalah0@gmail.com";

  const DEFAULT_QUERY = { skills: "développeur,react,python,javascript,fullstack,devops,data,java,node", title: "développeur" };

  const activeQuery = searchQuery ?? (profile ? {
    skills: profile.skills.join(","),
    title: profile.title,
  } : DEFAULT_QUERY);

  const { data: offersRaw, isLoading, isError } = useOffers({
    skills: activeQuery.skills,
    title: activeQuery.title,
    enabled: isLoaded && isSignedIn && profileLoaded,
  });

  function handleSearch() {
    if (!input.trim()) return;
    setSearchQuery({ skills: input.trim(), title: input.trim() });
  }

  function toggleContract(key) {
    setFilterContract((prev) => (prev === key ? null : key));
  }

  function toggleRemote(key) {
    setFilterRemote((prev) => (prev === key ? null : key));
  }

  const hasActiveFilter = filterContract || filterRemote;

  const allJobs = offersRaw
    ? Object.entries(offersRaw).map(([key, value]) => {
        const offre = value[0] ?? {};
        const meta = value[1] ?? {};
        const desc = value[2] ?? {};
        const profession = offre.profession?.langContent?.en ?? {};
        const details = offre.details ?? {};
        const salary = details.salary;
        const tags = (offre.skillsList ?? []).map((s) => s.name);
        return {
          id: key,
          rawId: offre.seoAlias ?? offre.id ?? "",
          title: profession.displayName ?? offre.title ?? key,
          company: offre.smallCompany?.name ?? offre.companyName ?? "—",
          score: Math.round((meta.score ?? 0) * 100),
          description: desc.description ?? "",
          tags: tags.slice(0, 3),
          fullTags: tags,
          fullDescription: offre.descriptionPreview ?? "",
          applyUrl: `https://welovedevs.com/app/job/${offre.seoAlias ?? offre.id ?? ""}`,
          location: offre.formattedPlaces?.[0] ?? "",
          contractType: offre.contractTypes?.[0] ?? "",
          remote: details.remotePolicy?.frequency ?? "",
          experience: details.requiredExperience ?? null,
          salary: salary ? `${salary.min ?? "?"}–${salary.max ?? "?"}k€/an` : "",
          postedAt: offre.publishDate ?? null,
        };
      })
    : [];

  const jobs = allJobs
    .filter((j) => !filterContract || j.contractType === filterContract)
    .filter((j) => !filterRemote || j.remote === filterRemote);

  const hasProfileOrSearch = !!profile || !!searchQuery;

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
            {isSignedIn && (
              <Link
                href="/profile"
                className="hidden md:flex items-center gap-2 border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-[10px] font-black hover:border-blue-400 hover:text-blue-600 transition-all uppercase tracking-widest"
              >
                <UserCircle size={14} /> Mon_Profil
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
                  {user?.firstName}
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
                placeholder="Affiner : React, Node.js, DevOps..."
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
          {profile && !searchQuery && (
            <p className="text-blue-200 text-[10px] font-bold mt-4 uppercase tracking-widest">
              Résultats basés sur ton profil · {profile.title}
            </p>
          )}
          {!isSignedIn && (
            <p className="text-blue-200 text-[10px] font-bold mt-4 uppercase tracking-widest">
              Connecte-toi pour lancer une recherche
            </p>
          )}
        </div>
      </div>

      {/* Barre de filtres */}
      {isSignedIn && allJobs.length > 0 && (
        <div className="border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center gap-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">Contrat :</span>
            {Object.entries(CONTRACT_LABELS).map(([key, label]) => (
              <FilterPill key={key} label={label} active={filterContract === key} onClick={() => toggleContract(key)} />
            ))}
            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">Remote :</span>
            {Object.entries(REMOTE_LABELS).map(([key, label]) => (
              <FilterPill key={key} label={label} active={filterRemote === key} onClick={() => toggleRemote(key)} />
            ))}
            {hasActiveFilter && (
              <button
                onClick={() => { setFilterContract(null); setFilterRemote(null); }}
                className="ml-auto flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-widest transition-colors"
              >
                <X size={12} /> Réinitialiser
              </button>
            )}
          </div>
        </div>
      )}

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
          {!isLoading && !isError && jobs.length === 0 && allJobs.length > 0 && (
            <div className="text-slate-400 font-bold text-sm uppercase tracking-widest">
              Aucune offre pour ces filtres.
            </div>
          )}
          {!isLoading && !isError && allJobs.length === 0 && activeQuery && (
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
            <div key={job.id} onClick={() => { sessionStorage.setItem("selectedJob", JSON.stringify(job)); router.push("/job"); }} className="bg-white rounded-[2rem] border border-slate-200 p-8 hover:shadow-2xl hover:border-blue-300 transition-all group relative overflow-hidden shadow-sm cursor-pointer">
              <div className="flex justify-between items-start relative z-10">
                <div className="flex gap-6">
                  <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center font-black text-white text-[8px] uppercase tracking-tighter text-center px-2 shadow-lg group-hover:bg-blue-600 transition-colors italic">
                    Tech_Logo
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{job.title}</h3>
                    <p className="text-blue-600 font-bold text-sm tracking-wide mt-1 uppercase italic">{job.company}</p>
                    <div className="flex flex-wrap gap-2 mt-2 items-center">
                      {job.contractType && (
                        <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-md uppercase tracking-wide">
                          {CONTRACT_LABELS[job.contractType] ?? job.contractType}
                        </span>
                      )}
                      {job.remote && (
                        <span className="text-[9px] font-black bg-blue-50 text-blue-500 px-2 py-1 rounded-md uppercase tracking-wide">
                          {REMOTE_LABELS[job.remote] ?? job.remote}
                        </span>
                      )}
                      {job.salary && (
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">{job.salary}</span>
                      )}
                      {job.postedAt && (
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">
                          {new Date(job.postedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {job.description && (
                      <p className="text-slate-500 text-sm mt-2 max-w-md line-clamp-2">{job.description}</p>
                    )}
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {job.tags.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="text-[9px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg uppercase tracking-[0.1em]">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {hasProfileOrSearch && (
                  <div className="text-right shrink-0 ml-4">
                    <div className="bg-green-50 text-green-700 text-[10px] font-black px-4 py-1.5 rounded-full border border-green-100 italic inline-block">
                      MATCH: {job.score}%
                    </div>
                  </div>
                )}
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
              {profile && (
                <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-3">
                  <p className="text-[10px] font-black text-slate-500 uppercase underline decoration-blue-500">Ton_Profil</p>
                  <p className="text-sm font-bold text-white italic">{profile.title}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {profile.skills.slice(0, 6).map((s) => (
                      <span key={s} className="text-[9px] font-black bg-blue-600/20 text-blue-300 px-2 py-1 rounded-md uppercase tracking-wide">{s}</span>
                    ))}
                    {profile.skills.length > 6 && (
                      <span className="text-[9px] font-black text-slate-500 px-2 py-1">+{profile.skills.length - 6}</span>
                    )}
                  </div>
                  <Link href="/profile" className="block text-[9px] font-black text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors mt-1">
                    Modifier →
                  </Link>
                </div>
              )}
              {!profile && isSignedIn && (
                <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-3 underline decoration-blue-500">Info_Système</p>
                  <p className="text-sm font-medium leading-relaxed italic text-slate-200">
                    Crée ton profil pour voir les offres qui correspondent à tes compétences.
                  </p>
                </div>
              )}
              {allJobs.length > 0 && (
                <div className="pt-8 border-t border-white/10 space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-3">Offres_Trouvées</p>
                  <p className="text-5xl font-black text-white italic tracking-tighter underline decoration-blue-500 decoration-8 underline-offset-4">
                    {jobs.length}
                  </p>
                  {hasActiveFilter && (
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      sur {allJobs.length} total
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
