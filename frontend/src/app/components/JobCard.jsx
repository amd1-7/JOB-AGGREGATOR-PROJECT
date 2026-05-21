"use client";
import { MapPin } from "lucide-react";

const CONTRACT_LABELS = { permanent: "CDI", internship: "Stage", freelance: "Freelance", temporary: "CDD" };
const REMOTE_LABELS = { full_remote: "Full Remote", hybrid: "Hybride", on_site: "Présentiel" };

export default function JobCard({ job, showMatch, onClick }) {
  return (
    <div onClick={onClick} className="bg-white rounded-[2rem] border border-slate-200 p-8 hover:shadow-2xl hover:border-blue-300 transition-all group shadow-sm cursor-pointer">
      <div className="flex justify-between items-start">
        <div className="flex gap-6">
          {/* Logo */}
          <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center font-black text-slate-900 text-lg uppercase shadow-sm overflow-hidden shrink-0">
            {job.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={job.logoUrl} alt={`Logo ${job.company}`} className="w-full h-full object-contain p-1" />
            ) : (
              <span>{job.company.slice(0, 2)}</span>
            )}
          </div>

          {/* Infos */}
          <div>
            <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{job.title}</h3>
            <p className="text-blue-600 font-bold text-sm tracking-wide mt-1 uppercase italic">{job.company}</p>
            {job.location && (
              <p className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1">
                <MapPin size={12} className="text-slate-600" /> {job.location}
              </p>
            )}

            {/* Badges */}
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
              {job.salary && <span className="text-[9px] font-black text-slate-600 uppercase tracking-wide">{job.salary}</span>}
              {job.postedAt && (
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-wide">
                  {new Date(job.postedAt).toLocaleDateString()}
                </span>
              )}
            </div>

            {job.description && (
              <p className="text-slate-500 text-sm mt-2 max-w-md line-clamp-2">{job.description}</p>
            )}

            {/* Tags compétences */}
            <div className="flex gap-2 mt-3 flex-wrap">
              {job.tags.map((tag, i) => (
                <span key={`${tag}-${i}`} className="text-[9px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg uppercase tracking-[0.1em]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Match score */}
        {showMatch && (
          <div className="bg-green-50 text-green-700 text-[10px] font-black px-4 py-1.5 rounded-full border border-green-100 italic shrink-0 ml-4">
            MATCH: {job.score}%
          </div>
        )}
      </div>
    </div>
  );
}
