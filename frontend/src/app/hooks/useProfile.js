"use client";
import { useState, useEffect } from "react";

function readProfile() {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("userProfile");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function useProfile() {
  // Lazy init : lit localStorage AU PREMIER render (et pas via useEffect).
  // Évite que la queryKey React Query change après le mount.
  const [profile, setProfile] = useState(readProfile);
  const [loaded, setLoaded] = useState(false);

  // On marque "loaded=true" après mount pour ne pas casser l'hydratation SSR.
  useEffect(() => {
    setLoaded(true);
  }, []);

  function saveProfile(data) {
    localStorage.setItem("userProfile", JSON.stringify(data));
    setProfile(data);
  }

  function clearProfile() {
    localStorage.removeItem("userProfile");
    setProfile(null);
  }

  return { profile, saveProfile, clearProfile, loaded };
}
