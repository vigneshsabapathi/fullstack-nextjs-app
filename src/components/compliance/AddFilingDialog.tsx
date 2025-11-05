'use client';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { generateFinancialYears, getFilingPeriodsByFrequency } from '@/lib/complianceHelpers';

interface AddFilingDialogProps {
  type: 'gst' | 'income-tax' | 'tds' | 'esi' | 'pf' | 'professional-tax';
  formType?: string;
  onSubmit: (data: any) => Promise<{ success: boolean; error?: string }>;
  disabled?: boolean;
}

export function AddFilingDialog({ type, formType, onSubmit, disabled }: AddFilingDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    gstFormType: formType || 'gstr3b',
    financialYear: '',
    filingPeriod: '',
    frequency: 'MONTHLY',
    dueDate: '',
    dateOfFiled: '',
    status: 'Pending',
    referenceNo: '',
    amount: '',
    remarks: '',
  });

  const financialYears = generateFinancialYears();
  const periods = formData.financialYear
    ? getFilingPeriodsByFrequency('3', formData.financialYear)
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await onSubmit({
        ...formData,
        amount: formData.amount ? parseFloat(formData.amount) : undefined,
      });

      if (result.success) {
        setOpen(false);
        setFormData({
          gstFormType: formType || 'gstr3b',
          financialYear: '',
          filingPeriod: '',
          frequency: 'MONTHLY',
          dueDate: '',
          dateOfFiled: '',
          status: 'Pending',
          referenceNo: '',
          amount: '',
          remarks: '',
        });
      } else {
        setError(result.error || 'Failed to add filing');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const gstFormTypes = [
    { value: 'gstr3b', label: 'GSTR-3B' },
    { value: 'gstr1', label: 'GSTR-1' },
    { value: 'gstr9', label: 'GSTR-9' },
    { value: 'gstr9c', label: 'GSTR-9C' },
  ];

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={disabled}>
        Add Filing
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Add GST Filing</DialogTitle>
              <DialogDescription>
                Create a new GST return filing record
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gstFormType">GST Form Type *</Label>
                  <Select
                    id="gstFormType"
                    value={formData.gstFormType}
                    onChange={(e) => setFormData({ ...formData, gstFormType: e.target.value })}
                    required
                  >
                    {gstFormTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="financialYear">Financial Year *</Label>
                  <Select
                    id="financialYear"
                    value={formData.financialYear}
                    onChange={(e) => setFormData({ ...formData, financialYear: e.target.value })}
                    required
                  >
                    <option value="">Select FY</option>
                    {financialYears.map(fy => (
                      <option key={fy.value} value={fy.value}>
                        {fy.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="filingPeriod">Filing Period *</Label>
                  <Select
                    id="filingPeriod"
                    value={formData.filingPeriod}
                    onChange={(e) => setFormData({ ...formData, filingPeriod: e.target.value })}
                    required
                    disabled={!formData.financialYear}
                  >
                    <option value="">Select Period</option>
                    {periods.map(period => (
                      <option key={period.id} value={period.label}>
                        {period.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    id="status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Filed">Filed</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Upcoming">Upcoming</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date *</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfFiled">Date of Filing</Label>
                  <Input
                    id="dateOfFiled"
                    type="date"
                    value={formData.dateOfFiled}
                    onChange={(e) => setFormData({ ...formData, dateOfFiled: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="referenceNo">Reference Number</Label>
                  <Input
                    id="referenceNo"
                    type="text"
                    placeholder="ARN/Reference number"
                    value={formData.referenceNo}
                    onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea
                  id="remarks"
                  placeholder="Add any additional notes..."
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Filing'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
