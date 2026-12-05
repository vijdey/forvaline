// Shared in-memory store for the running server (full-stack demo data layer).
// In production you'd swap this for a database — the API contract stays the same.
export type LoveNote = { id: string; name: string; message: string; createdAt: string };

type Store = { loveCount: number; notes: LoveNote[] };

const g = globalThis as unknown as { __loveStore?: Store };

if (!g.__loveStore) {
  g.__loveStore = {
    loveCount: 1461, // one heart for every day of 4+ beautiful years
    notes: [
      { id: "seed-1", name: "Forever Yours", message: "Day one or day 1,461 — I would choose you again in every lifetime, in every universe, in every version of reality.", createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "seed-2", name: "Your Person", message: "Pooja, you are not just my girlfriend. You are my home, my peace, my favorite hello and my hardest goodbye.", createdAt: new Date(Date.now() - 86400000).toISOString() },
      { id: "seed-3", name: "Always", message: "Four years down, forever to go. Thank you for loving me the way you do — gently, patiently, completely.", createdAt: new Date().toISOString() },
    ],
  };
}

export const store = g.__loveStore;
