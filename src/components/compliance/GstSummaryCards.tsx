'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/complianceHelpers';

interface Filing {
  id: string;
  status: string;
  amount?: number;
  lateFiling?: boolean;
}

interface GstSummaryCardsProps {
  filings: Filing[];
}

export function GstSummaryCards({ filings }: GstSummaryCardsProps) {
  const stats = {
    total: filings.length,
    filed: filings.filter(f => f.status === 'Filed').length,
    pending: filings.filter(f => f.status === 'Pending').length,
    overdue: filings.filter(f => f.status === 'Overdue').length,
    upcoming: filings.filter(f => f.status === 'Upcoming').length,
    lateFiled: filings.filter(f => f.status === 'Filed' && f.lateFiling).length,
    totalAmount: filings.reduce((sum, f) => sum + (Number(f.amount) || 0), 0),
  };

  const complianceRate = stats.total > 0
    ? Math.round((stats.filed / stats.total) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Filings</CardTitle>
          <Badge variant="secondary">{stats.total}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total}</div>
          <p className="text-xs text-muted-foreground">
            All GST returns
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Filed</CardTitle>
          <Badge className="bg-green-100 text-green-800">{stats.filed}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.filed}</div>
          <p className="text-xs text-muted-foreground">
            {stats.lateFiled > 0 && `${stats.lateFiled} filed late`}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending</CardTitle>
          <Badge className="bg-yellow-100 text-yellow-800">{stats.pending}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.pending}</div>
          <p className="text-xs text-muted-foreground">
            Action required
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
          <Badge
            className={
              complianceRate >= 90 ? 'bg-green-100 text-green-800' :
              complianceRate >= 70 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }
          >
            {complianceRate}%
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{complianceRate}%</div>
          <p className="text-xs text-muted-foreground">
            {stats.overdue > 0 ? `${stats.overdue} overdue` : 'On track'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
