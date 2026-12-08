import { test } from "node:test"
import assert from "node:assert/strict"
import { studentRegistrationError } from "../src/services/studentRegistration.ts"

const valid = {
  name: "Solomon Waleleng",
  nim: "2508561141",
  email: "waleleng.2508561141@student.unud.ac.id",
  prodi: "Informatika",
}

test("accepts a campus email that contains the NIM", () => {
  assert.equal(studentRegistrationError(valid), null)
  assert.equal(studentRegistrationError({ ...valid, email: "2508561141@student.unud.ac.id" }), null)
  assert.equal(studentRegistrationError({ ...valid, email: "  Waleleng.2508561141@Student.Unud.ac.id " }), null)
})

test("rejects emails outside the campus domain", () => {
  assert.match(studentRegistrationError({ ...valid, email: "waleleng.2508561141@gmail.com" }) ?? "", /email kampus/)
  assert.match(studentRegistrationError({ ...valid, email: "2508561141@unud.ac.id" }) ?? "", /email kampus/)
})

test("rejects a NIM that is not in the email", () => {
  assert.match(studentRegistrationError({ ...valid, nim: "2508561999" }) ?? "", /NIM harus sesuai/)
})

test("rejects a malformed NIM or missing name and study program", () => {
  assert.notEqual(studentRegistrationError({ ...valid, nim: "12345" }), null)
  assert.notEqual(studentRegistrationError({ ...valid, nim: "25085611a1" }), null)
  assert.notEqual(studentRegistrationError({ ...valid, name: "   " }), null)
  assert.notEqual(studentRegistrationError({ ...valid, prodi: "" }), null)
})
