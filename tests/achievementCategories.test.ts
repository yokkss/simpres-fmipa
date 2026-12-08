import { test } from "node:test"
import assert from "node:assert/strict"
import { isAcademicCategory } from "../src/services/achievementCategories.ts"

test("research and legacy academic categories count as Akademik", () => {
  for (const category of ["Riset dan Inovasi; STEM", "Riset dan Inovasi; SSH", "Akademik dan Ilmiah", "Teknologi dan Inovasi"]) {
    assert.equal(isAcademicCategory(category), true, category)
  }
})

test("other categories count as Non-Akademik", () => {
  for (const category of ["Olahraga", "Seni dan Budaya", "Minat Khusus", "Kewirausahaan", "Pengabdian dan Sosial", "", null, undefined]) {
    assert.equal(isAcademicCategory(category), false, String(category))
  }
})

test("old misspelled name is no longer treated as academic", () => {
  assert.equal(isAcademicCategory("Riset/ dan Inovasi; STEM"), false)
})
