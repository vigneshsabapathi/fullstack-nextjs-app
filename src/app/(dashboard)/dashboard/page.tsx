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
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">GST Compliance</CardTitle>
              <CardDescription>GSTR-1, GSTR-3B, GSTR-9</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View GST Filings
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">Income Tax</CardTitle>
              <CardDescription>ITR, TDS, Advance Tax</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View Income Tax
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">ESI</CardTitle>
              <CardDescription>Employee State Insurance</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View ESI Filings
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">PF</CardTitle>
              <CardDescription>Provident Fund</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View PF Filings
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">Professional Tax</CardTitle>
              <CardDescription>State-wise PT compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View PT Filings
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg">MCA</CardTitle>
              <CardDescription>Ministry of Corporate Affairs</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                View MCA Filings
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Coming Soon Notice */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="font-semibold text-blue-900">
                🚀 More features coming soon!
              </p>
              <p className="text-sm text-blue-700">
                Compliance views, analytics, file uploads, and more are currently under development.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
