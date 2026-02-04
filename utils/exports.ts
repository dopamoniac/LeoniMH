
import { ComputedKPI, Action, Abnormality } from '../types';

declare const XLSX: any;
declare const jspdf: any;

export const exportToExcel = (kpis: ComputedKPI[], actions: Action[], abnormalities: Abnormality[]) => {
  const wb = XLSX.utils.book_new();
  
  const kpiSheet = XLSX.utils.json_to_sheet(kpis);
  XLSX.utils.book_append_sheet(wb, kpiSheet, "KPIs");
  
  const actionSheet = XLSX.utils.json_to_sheet(actions);
  XLSX.utils.book_append_sheet(wb, actionSheet, "Actions");
  
  const abnormalitySheet = XLSX.utils.json_to_sheet(abnormalities);
  XLSX.utils.book_append_sheet(wb, abnormalitySheet, "Abnormalities");
  
  XLSX.writeFile(wb, `LEONI_MH_OPEX_REPORT_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = (kpis: ComputedKPI[], actions: Action[]) => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.text("LEONI Menzel Hayet - OPEX Daily Report", 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
  
  doc.autoTable({
    startY: 40,
    head: [['Date', 'Efficiency', 'Scrap %', 'Absenteeism %', 'Status']],
    body: kpis.map(k => [k.date, k.efficiency + '%', k.scrapRate + '%', k.absenteeismRate + '%', k.status]),
    theme: 'striped'
  });
  
  doc.text("Active Actions", 14, doc.lastAutoTable.finalY + 15);
  
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Title', 'Owner', 'Due Date', 'Status']],
    body: actions.map(a => [a.title, a.owner, a.dueDate, a.status]),
    theme: 'grid'
  });
  
  doc.save(`LEONI_MH_OPEX_REPORT.pdf`);
};

export const exportToWord = (kpis: ComputedKPI[]) => {
  // Simple Word export via HTML blob
  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
  <head><meta charset='utf-8'><title>Export</title></head><body>`;
  const footer = "</body></html>";
  const content = `
    <h1>LEONI MH - OPEX Executive Summary</h1>
    <p>Daily performance metrics for Menzel Hayet plant.</p>
    <table border="1">
      <tr><th>Date</th><th>Efficiency</th><th>Scrap</th></tr>
      ${kpis.map(k => `<tr><td>${k.date}</td><td>${k.efficiency}%</td><td>${k.scrapRate}%</td></tr>`).join('')}
    </table>
  `;
  const sourceHTML = header + content + footer;
  
  const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
  const fileDownload = document.createElement("a");
  document.body.appendChild(fileDownload);
  fileDownload.href = source;
  fileDownload.download = 'LEONI_OPEX_Summary.doc';
  fileDownload.click();
  document.body.removeChild(fileDownload);
};
