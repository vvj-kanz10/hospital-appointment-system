import { jsPDF } from 'jspdf'
import { formatDate, formatTime } from './format'

export const downloadTicket = (a, patient) => {
  const doc = new jsPDF({ orientation: 'landscape', format: 'a6' })

  // Header band
  doc.setFillColor(31, 104, 69)
  doc.rect(0, 0, 148, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold').setFontSize(18).text('DocBridge', 10, 14)
  doc.setFontSize(10).text('OP TICKET', 138, 14, { align: 'right' })

  // Token box
  doc.setDrawColor(31, 104, 69).setLineWidth(0.8).roundedRect(103, 30, 35, 35, 3, 3)
  doc.setTextColor(31, 104, 69)
  doc.setFontSize(10).text('TOKEN', 120.5, 39, { align: 'center' })
  doc.setFontSize(32).text(String(a.tokenNumber ?? '-'), 120.5, 56, { align: 'center' })

  // Details
  const rows = [
    ['Patient', patient],
    ['Doctor', a.doctor],
    ['Department', a.department],
    ['Hospital', a.hospital],
    ['Date', formatDate(a.date)],
    ['Time', formatTime(a.startTime)],
  ]
  rows.forEach(([label, value], i) => {
    const y = 34 + i * 9
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(110, 110, 110).text(label, 10, y)
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(20, 20, 20).text(value, 35, y)
  })

  // Footer
  doc.setLineDashPattern([2, 2], 0).setDrawColor(180, 180, 180).line(10, 88, 138, 88)
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(110, 110, 110)
  doc.text(`Booking #${a.id} · Please arrive 15 minutes early.`, 10, 95)
  doc.text('Demo ticket with sample data.', 138, 95, { align: 'right' })

  doc.save(`DocBridge ticket ${a.id}.pdf`)
}