// Achievement categories counted as "Akademik"; every other category
// (Olahraga, Seni dan Budaya, Minat Khusus, Kewirausahaan, ...) is "Non-Akademik".
// Values must match achievements.category exactly. Kept free of imports so it
// can be unit-tested with Node's test runner.
export const ACADEMIC_ACHIEVEMENT_CATEGORIES: readonly string[] = [
  "Riset dan Inovasi; STEM",
  "Riset dan Inovasi; SSH",
  // Older categories still present on existing records.
  "Akademik dan Ilmiah",
  "Teknologi dan Inovasi",
]

export function isAcademicCategory(category: string | null | undefined): boolean {
  return ACADEMIC_ACHIEVEMENT_CATEGORIES.includes(category ?? "")
}
