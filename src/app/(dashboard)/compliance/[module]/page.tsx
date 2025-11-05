'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { complianceModules } from '@/constants/complianceModules';
import { GstView } from '@/views/compliance/GstView';
import { Card, CardContent } from '@/components/ui/card';

export default function CompliancePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = use(params);

  if (!complianceModules[module as keyof typeof complianceModules]) {
    notFound();
  }

  const moduleInfo = complianceModules[module as keyof typeof complianceModules];

  // Render the appropriate view based on module
  const renderModuleView = () => {
    switch (module) {
      case 'gst':
        return <GstView />;

      case 'income-tax':
      case 'esi':
      case 'pf':
      case 'professional-tax':
      case 'all-compliance':
      case 'master-data':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">{moduleInfo.name}</h1>
              <p className="text-gray-600">{moduleInfo.description}</p>
            </div>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center space-y-4 py-12">
                  <div className="text-6xl">🚧</div>
                  <h3 className="text-xl font-semibold">Coming Soon</h3>
                  <p className="text-muted-foreground">
                    This module is currently under development.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The GST module is now available. Other modules will be implemented soon.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return notFound();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {renderModuleView()}
      </div>
    </div>
  );
}
