export function isValidAcademicYear(value: string): boolean {
  if (!/^[0-9]{4}\/[0-9]{4}$/.test(value)) return false
  const [start, end] = value.split("/").map(Number)
  return start >= 1900 && end <= 2200 && end === start + 1
}
