'use client';
import { useAuth } from '@/contexts/auth-context';
import { useActiveClient } from '@/contexts/ActiveClientContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { activeClient, clients } = useActiveClient();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.name}
            </p>
          </div>
          <Button variant="outline" onClick={logout}>
            Sign Out
          </Button>
        </div>

        {/* Welcome Card */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Management System</CardTitle>
            <CardDescription>
              Your comprehensive solution for tracking all compliance requirements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium">User Information</p>
                <p className="text-sm text-muted-foreground">
                  Email: {user?.email}
                </p>
                <Badge className="mt-2">{user?.role}</Badge>
              </div>

              {clients.length > 0 && (
                <div>
                  <p className="text-sm font-medium">Your Clients</p>
                  <p className="text-sm text-muted-foreground">
                    You have access to {clients.length} client{clients.length > 1 ? 's' : ''}
                  </p>
                  {activeClient && (
                    <Badge variant="outline" className="mt-2">
                      Active: {activeClient.name}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Compliance Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">GST Compliance</CardTitle>
              <CardDescription>GSTR-1, GSTR-3B, GSTR-9</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/gst">
                <Button className="w-full">
                  View GST Filings
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">Income Tax</CardTitle>
              <CardDescription>ITR, TDS, Advance Tax</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/income-tax">
                <Button className="w-full" variant="outline">
                  View Income Tax
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">ESI</CardTitle>
              <CardDescription>Employee State Insurance</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/esi">
                <Button className="w-full" variant="outline">
                  View ESI Filings
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">PF</CardTitle>
              <CardDescription>Provident Fund</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/pf">
                <Button className="w-full" variant="outline">
                  View PF Filings
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">Professional Tax</CardTitle>
              <CardDescription>State-wise PT compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/professional-tax">
                <Button className="w-full" variant="outline">
                  View PT Filings
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">All Compliance</CardTitle>
              <CardDescription>Comprehensive view</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/compliance/all-compliance">
                <Button className="w-full" variant="outline">
                  View All
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>

        {/* Status Notice */}
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="font-semibold text-green-900">
                ✅ GST Module Now Available!
              </p>
              <p className="text-sm text-green-700">
                The GST compliance module is fully functional. Click "View GST Filings" to get started.
              </p>
              <p className="text-xs text-green-600 mt-2">
                Other modules (Income Tax, ESI, PF, Professional Tax) are coming soon.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
