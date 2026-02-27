import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface Review {
  id: string;
  visitor_name: string;
  rating: number;
  message: string | null;
  form_data: any;
  reward_won: string | null;
  created_at: string;
}

interface Stats {
  totalReviews: number;
  averageRating: number;
  totalVisitors: number;
  recentReviews: number;
}

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Escape quotes and wrap in quotes if contains comma
        const stringValue = String(value ?? '');
        return stringValue.includes(',') || stringValue.includes('"') 
          ? `"${stringValue.replace(/"/g, '""')}"` 
          : stringValue;
      }).join(',')
    )
  ].join('\n');

  downloadFile(csvContent, `${filename}.csv`, 'text/csv');
};

export const exportReviewsToCSV = (reviews: Review[]) => {
  const data = reviews.map(review => ({
    Date: new Date(review.created_at).toLocaleString(),
    Name: review.visitor_name,
    Rating: review.rating,
    'Reward Won': review.reward_won || 'N/A',
    Message: review.message || '',
    ...Object.entries(review.form_data || {}).reduce((acc, [key, value]) => ({
      ...acc,
      [key]: value
    }), {})
  }));

  exportToCSV(data, 'reviews-export');
};

export const exportOverviewToCSV = (stats: Stats, ratingDistribution: any[], reviewTrend: any[]) => {
  const statsData = [{
    'Total Reviews': stats.totalReviews,
    'Average Rating': stats.averageRating.toFixed(2),
    'Total Visitors': stats.totalVisitors,
    'Recent Reviews (7 days)': stats.recentReviews,
  }];

  exportToCSV(statsData, 'overview-stats');
};

export const exportReviewsToPDF = (reviews: Review[]) => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text('Reviews Report', 14, 22);
  
  doc.setFontSize(11);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
  doc.text(`Total Reviews: ${reviews.length}`, 14, 36);

  const tableData = reviews.map(review => [
    new Date(review.created_at).toLocaleDateString(),
    review.visitor_name,
    review.rating.toString(),
    review.reward_won || 'N/A',
    (review.message || 'N/A').substring(0, 50) + ((review.message || '').length > 50 ? '...' : ''),
  ]);

  autoTable(doc, {
    startY: 42,
    head: [['Date', 'Name', 'Rating', 'Reward', 'Message']],
    body: tableData,
    theme: 'grid',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [59, 130, 246] },
  });

  doc.save('reviews-report.pdf');
};

export const exportOverviewToPDF = (stats: Stats, ratingDistribution: any[], reviewTrend: any[]) => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text('Overview Report', 14, 22);
  
  doc.setFontSize(11);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  // Stats
  doc.setFontSize(14);
  doc.text('Summary Statistics', 14, 42);
  doc.setFontSize(10);
  doc.text(`Total Reviews: ${stats.totalReviews}`, 14, 50);
  doc.text(`Average Rating: ${stats.averageRating.toFixed(2)} / 5`, 14, 56);
  doc.text(`Total Visitors: ${stats.totalVisitors}`, 14, 62);
  doc.text(`Recent Reviews (7 days): ${stats.recentReviews}`, 14, 68);

  // Rating Distribution
  doc.setFontSize(14);
  doc.text('Rating Distribution', 14, 80);
  
  const ratingData = ratingDistribution.map(item => [
    item.rating,
    item.count.toString()
  ]);

  autoTable(doc, {
    startY: 86,
    head: [['Rating', 'Count']],
    body: ratingData,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [59, 130, 246] },
  });

  doc.save('overview-report.pdf');
};

const downloadFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
