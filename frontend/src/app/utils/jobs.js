// Transforme une offre brute (IA microservice) en objet exploitable côté UI.
export function normalizeJob(key, rawValue) {
  const offre = rawValue[0] ?? {};
  const meta = rawValue[1] ?? {};
  const desc = rawValue[2] ?? {};
  const profession = offre.profession?.langContent?.en ?? {};
  const details = offre.details ?? {};
  const salary = details.salary;
  const tags = (offre.skillsList ?? []).map((s) => s.name);
  const handle = offre.smallCompany?.handle;

  return {
    id: key,
    rawId: offre.seoAlias ?? offre.id ?? "",
    title: profession.displayName ?? offre.title ?? key,
    company: offre.smallCompany?.companyName ?? offre.companyName ?? "—",
    logoUrl: handle
      ? `https://process.filestackapi.com/resize=width:120/output=quality:80/no_metadata/auto_image/compress/${handle}`
      : null,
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
    salaryMin: salary?.min ?? null,
    salaryMax: salary?.max ?? null,
    postedAt: offre.publishDate ?? null,
  };
}

// Renvoie true si une offre matche un niveau d'expérience donné.
export function matchExperience(filter, years) {
  if (!filter) return true;
  if (years == null) return false;
  if (filter === "junior") return years <= 2;
  if (filter === "confirme") return years >= 3 && years <= 5;
  if (filter === "senior") return years > 5;
  return true;
}

// Stats agrégées sur une liste d'offres (data feature du dashboard).
export function computeStats(jobs) {
  if (jobs.length === 0) return null;
  const salaries = jobs.flatMap((j) => [j.salaryMin, j.salaryMax].filter((n) => typeof n === "number"));
  const sorted = [...salaries].sort((a, b) => a - b);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  const remoteCount = jobs.filter((j) => j.remote === "full_remote" || j.remote === "hybrid").length;
  const counts = {};
  jobs.forEach((j) => j.fullTags.forEach((t) => { counts[t] = (counts[t] ?? 0) + 1; }));
  const topSkill = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  return {
    total: jobs.length,
    medianSalary: median,
    remotePct: Math.round((remoteCount / jobs.length) * 100),
    topSkill,
  };
}
