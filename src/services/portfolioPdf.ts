import { jsPDF } from "jspdf"
import { autoTable } from "jspdf-autotable"
import type { ReviewItem } from "../types"
import type { StudentAccount } from "./accountSettings"

async function loadPdfAsset(path: string) {
  const response = await fetch(path)
  if (!response.ok) throw new Error("Aset PDF belum dapat dimuat. Coba lagi.")
  return new Uint8Array(await response.arrayBuffer())
}

function fontBase64(bytes: Uint8Array) {
  const chunks: string[] = []
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)))
  }
  return btoa(chunks.join(""))
}

export async function createPortfolioPdf(account: StudentAccount, reviews: ReviewItem[]) {
  const approved = reviews.filter((item) => item.studentId === account.id && item.status === "Disetujui")
  if (!approved.length) throw new Error("Belum ada prestasi disetujui yang dapat diunduh.")
  const [regular, bold, logo] = await Promise.all([
    loadPdfAsset("/fonts/NotoSans-Regular.ttf"),
    loadPdfAsset("/fonts/NotoSans-Bold.ttf"),
    loadPdfAsset("/logo.png"),
  ])
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true, putOnlyUsedFonts: true })
  doc.addFileToVFS("NotoSans-Regular.ttf", fontBase64(regular))
  doc.addFileToVFS("NotoSans-Bold.ttf", fontBase64(bold))
  doc.addFont("NotoSans-Regular.ttf", "NotoSans", "normal")
  doc.addFont("NotoSans-Bold.ttf", "NotoSans", "bold")
  doc.setProperties({ title: `Portofolio Prestasi Mahasiswa - ${account.name}`, author: "SIMPRES FMIPA" })

  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  const left = 42
  const right = width - 42
  const contentWidth = right - left
  const navy = "#0C1446"
  const blue = "#2B5C92"
  const muted = "#64748B"
  const border = "#DDE5EF"
  const text = (value: string | string[], x: number, y: number, size = 10, weight = "normal", color = navy) => {
    doc.setFont("NotoSans", weight).setFontSize(size).setTextColor(color)
    doc.text(value, x, y)
  }

  doc.addImage(logo, "PNG", left, 44, 42, 42)
  text("SIMPRES FMIPA", left + 55, 57, 12, "bold", blue)
  text("Fakultas MIPA - Universitas Udayana", left + 55, 73, 9.5, "normal", muted)
  doc.setDrawColor(blue).setLineWidth(1.3).line(left, 101, right, 101)
  text("Portofolio Prestasi Mahasiswa", left, 135, 21, "bold")

  let identityY = 174
  const identityRows = [
    [["Nama mahasiswa", account.name], ["NIM", account.nim]],
    [["Program studi", account.prodi], ["Angkatan", String(account.entryYear)]],
  ]
  for (const row of identityRows) {
    let rowHeight = 43
    row.forEach(([label, value], index) => {
      const x = left + index * 267
      text(label, x, identityY, 8, "normal", muted)
      doc.setFont("NotoSans", "bold").setFontSize(11)
      const lines: string[] = doc.splitTextToSize(value, contentWidth / 2 - 25)
      text(lines, x, identityY + 17, 11, "bold")
      rowHeight = Math.max(rowHeight, lines.length * 13 + 30)
    })
    identityY += rowHeight
  }

  const summaryTop = identityY + 18
  const totalPoints = approved.reduce((total, item) => total + (item.skpiPoints ?? 0), 0)
  doc.setFillColor("#F2F6FA").roundedRect(left, summaryTop, contentWidth, 65, 8, 8, "F")
  text("Prestasi terverifikasi", left + 17, summaryTop + 22, 8.5, "normal", muted)
  text(`${approved.length} prestasi`, left + 17, summaryTop + 47, 16, "bold", blue)
  text("Total poin SKPI", left + 267, summaryTop + 22, 8.5, "normal", muted)
  text(`${totalPoints} poin`, left + 267, summaryTop + 47, 16, "bold", blue)

  const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" })
  autoTable(doc, {
    startY: summaryTop + 92,
    margin: { top: 78, bottom: 76, left, right: left },
    theme: "plain",
    showHead: "everyPage",
    rowPageBreak: "avoid",
    head: [["No.", "Nama kegiatan", "Tanggal", "Tingkat", "Capaian", "Poin SKPI"]],
    body: approved.map((item, index) => [
      String(index + 1), item.title,
      dateFormat.format(new Date(`${item.date}T00:00:00`)),
      item.level, item.rank || item.skpiResult || "—",
      item.skpiPoints == null ? "Belum ditetapkan" : String(item.skpiPoints),
    ]),
    styles: { font: "NotoSans", fontSize: 9, textColor: navy, cellPadding: { top: 15, bottom: 15, left: 9, right: 9 }, valign: "top", overflow: "linebreak", lineColor: border },
    headStyles: { fillColor: blue, textColor: "#FFFFFF", fontStyle: "bold", fontSize: 8.5, cellPadding: { top: 11, bottom: 11, left: 9, right: 9 } },
    bodyStyles: { lineWidth: { bottom: 0.5 } },
    alternateRowStyles: { fillColor: "#F8FAFC" },
    columnStyles: {
      0: { cellWidth: 35 }, 1: { cellWidth: 126 }, 2: { cellWidth: 84 },
      3: { cellWidth: 76 }, 4: { cellWidth: 75 }, 5: { cellWidth: contentWidth - 396 },
    },
    willDrawPage: ({ pageNumber }) => {
      if (pageNumber > 1) {
        text("Portofolio Prestasi Mahasiswa", left, 42, 14, "bold", blue)
        text(`NIM ${account.nim}`, left, 60, 9, "normal", muted)
      }
    },
  })

  const downloadedOn = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date())
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setDrawColor(border).setLineWidth(0.6).line(left, height - 56, right, height - 56)
    text(`Diunduh pada ${downloadedOn}`, left, height - 39, 8, "normal", muted)
    doc.text(`Halaman ${page} dari ${pages}`, right, height - 39, { align: "right" })
  }
  return doc
}
