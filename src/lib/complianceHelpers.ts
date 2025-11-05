import { format, addYears, startOfMonth, endOfMonth, addMonths, addQuarters } from 'date-fns';

export function generateFinancialYears() {
  const currentYear = new Date().getFullYear();
  const years = [];

  for (let year = 2020; year <= currentYear + 1; year++) {
    years.push({
      value: `${year}-${(year + 1).toString().slice(-2)}`,
      label: `${year}-${year + 1}`,
      startYear: year,
      endYear: year + 1
    });
  }

  return years.reverse();
}

export function formatFinancialYearLabel(financialYear: string): string {
  if (!financialYear) return '';
  const [startYear, endYear] = financialYear.split('-');
  return `${startYear}-${startYear.slice(-2) === endYear ? parseInt(startYear) + 1 : endYear}`;
}

export function normalizeFinancialYearId(financialYear: string): string {
  if (!financialYear) return '';

  // Handle various formats: 2024-25, 2024-2025, 2024-25-26, etc.
  const normalized = financialYear.replace(/[^0-9-]/g, '');
  const parts = normalized.split('-');

  if (parts.length >= 2) {
    const startYear = parts[0];
    let endYear = parts[1];

    // Handle 2-digit year formats
    if (endYear.length === 2) {
      endYear = (parseInt(startYear) + 1).toString().slice(-2);
    }

    return `${startYear}-${endYear}`;
  }

  return normalized;
}

interface Period {
  id: string;
  label: string;
  months?: number[];
  month?: number;
  year?: number;
}

export function getFilingPeriodsByFrequency(frequency: string, financialYear: string): Period[] {
  const periods: Period[] = [];
  const [startYear] = financialYear.split('-').map(year => parseInt(year));

  switch (frequency) {
    case '1': // Quarterly
      const quarters = [
        { id: 'Q1', label: `Apr-Jun ${startYear}`, months: [4, 5, 6] },
        { id: 'Q2', label: `Jul-Sep ${startYear}`, months: [7, 8, 9] },
        { id: 'Q3', label: `Oct-Dec ${startYear}`, months: [10, 11, 12] },
        { id: 'Q4', label: `Jan-Mar ${startYear + 1}`, months: [1, 2, 3] }
      ];
      periods.push(...quarters);
      break;

    case '2': // Annual
      periods.push({
        id: 'Annual',
        label: `${financialYear}`,
        months: Array.from({ length: 12 }, (_, i) => i + 1)
      });
      break;

    case '3': // Monthly
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];

      for (let i = 0; i < 12; i++) {
        const monthNum = i + 1;
        const year = monthNum >= 4 ? startYear : startYear + 1;
        periods.push({
          id: `${monthNum.toString().padStart(2, '0')}-${year}`,
          label: `${months[i]} ${year}`,
          month: monthNum,
          year
        });
      }
      break;

    case '4': // Half-Yearly
      periods.push(
        {
          id: 'H1',
          label: `Apr-Sep ${startYear}`,
          months: [4, 5, 6, 7, 8, 9]
        },
        {
          id: 'H2',
          label: `Oct-Mar ${startYear + 1}`,
          months: [10, 11, 12, 1, 2, 3]
        }
      );
      break;
  }

  return periods;
}

export function formatCurrency(amount: number): string {
  if (!amount) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(amount);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'Filed': 'text-green-600 bg-green-50 border-green-200',
    'Pending': 'text-yellow-600 bg-yellow-50 border-yellow-200',
    'Overdue': 'text-red-600 bg-red-50 border-red-200',
    'Upcoming': 'text-blue-600 bg-blue-50 border-blue-200',
    'Filed Late': 'text-orange-600 bg-orange-50 border-orange-200'
  };

  return colors[status] || 'text-gray-600 bg-gray-50 border-gray-200';
}

export function getComplianceIcon(filingType: string): string {
  const icons: Record<string, string> = {
    'GST': 'Receipt',
    'INCOME_TAX': 'IndianRupee',
    'TDS': 'CreditCard',
    'ESI': 'Shield',
    'PF': 'PiggyBank',
    'PROFESSIONAL_TAX': 'Briefcase',
    'MCA': 'Building'
  };

  return icons[filingType] || 'FileText';
}

export function exportToCSV(data: any[], filename: string): void {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0] || {});
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => row[header] || '').join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
