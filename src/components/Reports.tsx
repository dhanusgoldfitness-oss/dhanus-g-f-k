import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { Loader2, Download, Share2, Mail, Calendar, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setGenerated(true);
    }, 2000);
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('seo-report.pdf');
  };

  const reportHistory = [
    { date: '2026-06-01', client: 'Acme Corp', type: 'Monthly SEO', status: 'Completed' },
    { date: '2026-05-15', client: 'Globex Inc', type: 'Website Audit', status: 'Completed' },
  ];

  return (
    <div className="space-y-8">
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <h2 className="text-2xl font-bold mb-2">SEO Reports</h2>
        <p className="text-text-sub mb-6">Generate professional client-ready SEO reports automatically.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" placeholder="Client Name" className="p-4 rounded-2xl bg-soft-gray border-none"/>
          <input type="text" placeholder="Business Name" className="p-4 rounded-2xl bg-soft-gray border-none"/>
          <input type="text" placeholder="Website URL" className="p-4 rounded-2xl bg-soft-gray border-none"/>
          <select className="p-4 rounded-2xl bg-soft-gray border-none text-text-sub">
            <option>Select Report Type</option>
            <option>Website Audit</option>
            <option>SEO Optimization</option>
            <option>Keyword Ranking</option>
          </select>
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="md:col-span-2 bg-primary-blue text-white font-bold p-4 rounded-2xl disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Generate Report'}
          </button>
        </div>
      </Card>

      {generated && (
        <div className="space-y-8" ref={reportRef}>
            <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
                <CardTitle className="text-xl mb-6">Report Actions</CardTitle>
                <div className="flex gap-4">
                    <button 
                        onClick={handleDownloadPDF}
                        className="flex items-center gap-2 bg-primary-blue text-white p-4 rounded-2xl shadow-md font-bold"
                    >
                        <Download size={20}/> Download PDF
                    </button>
                    <button className="flex items-center gap-2 bg-soft-gray p-4 rounded-2xl font-bold"><Share2 size={20}/> Share</button>
                    <button className="flex items-center gap-2 bg-soft-gray p-4 rounded-2xl font-bold"><Mail size={20}/> Send to Client</button>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { title: 'SEO Score', value: '89/100' },
                    { title: 'Website Health', value: 'Excellent' },
                    { title: 'Traffic Growth', value: '+35%' },
                    { title: 'Keywords Ranked', value: '128' },
                ].map(item => (
                    <Card key={item.title} className="p-6 rounded-[28px] border-none shadow-sm">
                        <h3 className="text-xs font-semibold text-text-sub mb-1">{item.title}</h3>
                        <p className="text-xl font-bold">{item.value}</p>
                    </Card>
                ))}
            </div>
        </div>
      )}

      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <CardHeader className="p-0 mb-6"><CardTitle className="text-xl font-bold">Report History</CardTitle></CardHeader>
        <table className="w-full text-sm">
            <thead>
                <tr className="text-text-sub border-b border-soft-gray">
                    <th className="text-left pb-4">Date</th>
                    <th className="text-left pb-4">Client</th>
                    <th className="text-left pb-4">Type</th>
                    <th className="text-left pb-4">Status</th>
                </tr>
            </thead>
            <tbody>
                {reportHistory.map((row, i) => (
                    <tr key={i} className="border-b border-soft-gray last:border-none">
                        <td className="py-4">{row.date}</td>
                        <td className="py-4 font-medium">{row.client}</td>
                        <td className="py-4">{row.type}</td>
                        <td className="py-4 text-success-green font-semibold">{row.status}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>
    </div>
  );
}
