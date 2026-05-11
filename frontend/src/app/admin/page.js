"use client";

/**
 * ADMIN PANEL - Système de gestion sécurisé.
 * Restriction d'accès basée sur le domaine d'email utilisateur.
 */

import { useUser, RedirectToSignIn } from "@clerk/nextjs";
import Link from 'next/link';
import { LayoutDashboard, Users, Briefcase, LogOut, ShieldAlert } from 'lucide-react';

export default function AdminPanel() {
  const { isLoaded, isSignedIn, user } = useUser();

  // Empêche le rendu pendant la vérification de la session Clerk
  if (!isLoaded) return null;

  // Redirection forcée vers le login si aucune session active
  if (!isSignedIn) return <RedirectToSignIn />;

  // Sécurité renforcée : Vérification du domaine d'email autorisé
  const isAdmin = user.primaryEmailAddress?.emailAddress.endsWith("@jobaggadmin.com") || user.primaryEmailAddress?.emailAddress === "ryansalah0@gmail.com";

  
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <ShieldAlert className="mx-auto text-red-500 mb-4" size={48} />
          <h1 className="text-white font-black uppercase tracking-tighter text-xl">
            Access_Denied: Unauthorized_Domain
          </h1>
          <p className="text-slate-500 text-[10px] mt-2 uppercase font-bold">
            Contact system administrator for elevation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Barre de navigation latérale (Sidebar) */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col p-6 border-r border-slate-800">
        <h2 className="text-xl font-black text-blue-400 mb-10 tracking-tighter italic uppercase">
          Admin_Hub
        </h2>

        <nav className="flex-1 space-y-2">
          <div className="flex items-center gap-3 text-[10px] font-black text-blue-400 bg-blue-500/10 p-4 rounded-xl border-l-4 border-blue-500 uppercase tracking-widest">
            <LayoutDashboard size={16} /> Dashboard
          </div>
          {/* Les autres liens du menu ici... */}
        </nav>

        <Link href="/" className="flex items-center gap-3 text-[10px] font-black text-red-400 p-4 mt-auto hover:bg-red-500/10 rounded-xl transition-all uppercase tracking-widest">
          <LogOut size={16} /> Exit_Portal
        </Link>
      </aside>

      {/* Zone de contenu principale (Statistiques) */}
      <main className="flex-1 p-12 overflow-y-auto">
        <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-8">
          Global_Statistics
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-200">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Total_Jobs</p>
            <p className="text-4xl font-black text-slate-900 italic">1,280</p>
          </div>
          {/* Ajoute tes autres cartes de stats ici... */}
        </div>
      </main>
    </div>
  );
}