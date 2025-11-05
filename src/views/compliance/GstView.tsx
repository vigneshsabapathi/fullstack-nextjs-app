'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { GstSummaryCards } from '@/components/compliance/GstSummaryCards';
import { AddFilingDialog } from '@/components/compliance/AddFilingDialog';
import { EditFilingDialog } from '@/components/compliance/EditFilingDialog';
import { useActiveClient } from '@/contexts/ActiveClientContext';
import api from '@/lib/apiHelpers';
import { format } from 'date-fns';
import { generateFinancialYears, getStatusColor } from '@/lib/complianceHelpers';

export function GstView() {
  const { activeClient } = useActiveClient();
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('gstr3b');
  const [filters, setFilters] = useState({
    financialYear: '',
    status: '',
    search: ''
  });

  const gstForms = [
    { id: 'gstr3b', name: 'GSTR-3B', description: 'Monthly GST Return' },
    { id: 'gstr1', name: 'GSTR-1', description: 'Outward Supplies' },
    { id: 'gstr9', name: 'GSTR-9', description: 'Annual GST Return' },
    { id: 'gstr9c', name: 'GSTR-9C', description: 'GST Audit Reconciliation' }
  ];

  useEffect(() => {
    if (activeClient) {
      fetchGSTFilings();
    }
  }, [activeClient, activeTab, filters]);

  const fetchGSTFilings = async () => {
    if (!activeClient) return;

    try {
      setLoading(true);
      const response = await api.get('/compliances', {
        params: {
          action: 'listGSTFiling',
          clientId: activeClient.id,
          type: activeTab,
          ...filters
        }
      });
      setFilings(response.data);
    } catch (error) {
      console.error('Failed to fetch GST filings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFiling = async (filingData: any) => {
    if (!activeClient) return { success: false, error: 'No client selected' };

    try {
      await api.post('/compliances', {
        action: 'addGSTFiling',
        clientId: activeClient.id,
        ...filingData
      });
      fetchGSTFilings();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || 'Failed to add filing' };
    }
  };

  const handleEditFiling = async (id: string, filingData: any) => {
    if (!activeClient) return { success: false, error: 'No client selected' };

    try {
      await api.put('/compliances', {
        action: 'updateGSTFiling',
        clientId: activeClient.id,
        id,
        ...filingData
      });
      fetchGSTFilings();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || 'Failed to update filing' };
    }
  };

  if (!activeClient) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="font-semibold">No Client Selected</p>
              <p className="text-sm text-muted-foreground">
                Please select a client to view GST compliance
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">GST Compliance</h1>
          <p className="text-gray-600">Manage GST returns and filings for {activeClient.name}</p>
        </div>
        <AddFilingDialog
          type="gst"
          formType={activeTab}
          onSubmit={handleAddFiling}
        />
      </div>

      {/* Summary Cards */}
      <GstSummaryCards filings={filings} />

      {/* Form Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {gstForms.map((form) => (
          <button
            key={form.id}
            onClick={() => setActiveTab(form.id)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === form.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {form.name}
          </button>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <Select
              value={filters.financialYear}
              onChange={(e) => setFilters(prev => ({ ...prev, financialYear: e.target.value }))}
              className="max-w-[200px]"
            >
              <option value="">All Financial Years</option>
              {generateFinancialYears().map((fy) => (
                <option key={fy.value} value={fy.value}>{fy.label}</option>
              ))}
            </Select>

            <Select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="max-w-[200px]"
            >
              <option value="">All Status</option>
              <option value="Filed">Filed</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Upcoming">Upcoming</option>
            </Select>

            <Input
              type="text"
              placeholder="Search filings..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="max-w-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Filings List */}
      <Card>
        <CardHeader>
          <CardTitle>GST Filings - {gstForms.find(f => f.id === activeTab)?.name}</CardTitle>
          <CardDescription>
            {gstForms.find(f => f.id === activeTab)?.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No GST filings found for the selected criteria.</p>
              <p className="text-sm mt-2">Click "Add Filing" to create your first record.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filings.map((filing: any) => (
                <div key={filing.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium">{filing.filingPeriod}</h4>
                      <Badge className={getStatusColor(filing.status)}>
                        {filing.status}
                      </Badge>
                      {filing.lateFiling && (
                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                          Filed Late
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Financial Year:</span> {filing.financialYear}
                      </div>
                      <div>
                        <span className="font-medium">Due Date:</span>{' '}
                        {format(new Date(filing.dueDate), 'dd MMM yyyy')}
                      </div>
                      {filing.dateOfFiled && (
                        <div>
                          <span className="font-medium">Filed Date:</span>{' '}
                          {format(new Date(filing.dateOfFiled), 'dd MMM yyyy')}
                        </div>
                      )}
                      {filing.amount && (
                        <div>
                          <span className="font-medium">Amount:</span> ₹{filing.amount.toLocaleString()}
                        </div>
                      )}
                      {filing.referenceNo && (
                        <div>
                          <span className="font-medium">Reference:</span> {filing.referenceNo}
                        </div>
                      )}
                    </div>
                    {filing.remarks && (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Remarks:</span> {filing.remarks}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <EditFilingDialog
                      type="gst"
                      filing={filing}
                      onSubmit={(data) => handleEditFiling(filing.id, data)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('https://services.gst.gov.in/services/login', '_blank')}
                    >
                      GST Portal
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
