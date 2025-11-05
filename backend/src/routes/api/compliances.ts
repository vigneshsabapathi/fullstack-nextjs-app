import express, { Router, Response } from 'express';
import { PrismaClient, FilingType, Frequency, ComplianceStatus } from '@prisma/client';
import { authenticate, AuthRequest } from '../../middleware/auth';

const router: Router = express.Router();
const prisma = new PrismaClient();

// Apply authentication to all routes
router.use(authenticate);

// ============================================
// Get Compliance Filings
// ============================================
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      action,
      clientId,
      type,
      financialYear,
      status,
      search,
      module
    } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Client ID is required' });
    }

    // Verify user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId: req.user?.id,
        clientId: clientId as string
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    switch (action) {
      case 'complianceForms':
        return handleComplianceForms(res, clientId as string, module as string);

      case 'listGSTFiling':
        return handleListGSTFilings(res, clientId as string, {
          type: type as string,
          financialYear: financialYear as string,
          status: status as string,
          search: search as string
        });

      case 'listIncomeTax':
        return handleListFilings(res, clientId as string, 'INCOME_TAX', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listTDS':
        return handleListFilings(res, clientId as string, 'TDS', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listESI':
        return handleListFilings(res, clientId as string, 'ESI', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listPF':
        return handleListFilings(res, clientId as string, 'PF', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listProfessionalTax':
        return handleListFilings(res, clientId as string, 'PROFESSIONAL_TAX', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listMCA':
        return handleListFilings(res, clientId as string, 'MCA', {
          financialYear: financialYear as string,
          status: status as string
        });

      case 'listAllCompliance':
        return handleListAllCompliance(res, clientId as string, {
          financialYear: financialYear as string,
          status: status as string
        });

      default:
        return res.status(400).json({ error: 'Invalid action parameter' });
    }
  } catch (error) {
    console.error('Get compliance error:', error);
    res.status(500).json({ error: 'Failed to fetch compliance data' });
  }
});

// ============================================
// Create Compliance Filing
// ============================================
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { action, clientId, ...data } = req.body;

    if (!clientId) {
      return res.status(400).json({ error: 'Client ID is required' });
    }

    // Verify user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId: req.user?.id,
        clientId
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    switch (action) {
      case 'addGSTFiling':
        return handleAddGSTFiling(res, clientId, data, req.user?.id);

      case 'addIncomeTaxForm':
        return handleAddFiling(res, clientId, 'INCOME_TAX', data, req.user?.id);

      case 'addTDSForm':
        return handleAddFiling(res, clientId, 'TDS', data, req.user?.id);

      case 'addESIForm':
        return handleAddFiling(res, clientId, 'ESI', data, req.user?.id);

      case 'addPFForm':
        return handleAddFiling(res, clientId, 'PF', data, req.user?.id);

      case 'addProfessionalTaxForm':
        return handleAddFiling(res, clientId, 'PROFESSIONAL_TAX', data, req.user?.id);

      case 'addMCAForm':
        return handleAddFiling(res, clientId, 'MCA', data, req.user?.id);

      case 'updateComplianceSettings':
        return handleUpdateSettings(res, clientId, data);

      default:
        return res.status(400).json({ error: 'Invalid action parameter' });
    }
  } catch (error) {
    console.error('Create compliance error:', error);
    res.status(500).json({ error: 'Failed to create compliance filing' });
  }
});

// ============================================
// Update Compliance Filing
// ============================================
router.put('/', async (req: AuthRequest, res: Response) => {
  try {
    const { action, id, clientId, ...data } = req.body;

    if (!clientId || !id) {
      return res.status(400).json({ error: 'Client ID and filing ID are required' });
    }

    // Verify user has access
    const filing = await prisma.complianceFiling.findUnique({
      where: { id },
      include: { client: true }
    });

    if (!filing || filing.clientId !== clientId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update filing
    const updatedFiling = await prisma.complianceFiling.update({
      where: { id },
      data: {
        ...data,
        updatedBy: req.user?.id,
        attachments: data.attachments ? {
          deleteMany: {},
          create: data.attachments
        } : undefined
      },
      include: {
        attachments: true
      }
    });

    res.json({ success: true, filing: updatedFiling });
  } catch (error) {
    console.error('Update compliance error:', error);
    res.status(500).json({ error: 'Failed to update compliance filing' });
  }
});

// ============================================
// Delete Compliance Filing
// ============================================
router.delete('/', async (req: AuthRequest, res: Response) => {
  try {
    const { id, clientId } = req.query;

    if (!clientId || !id) {
      return res.status(400).json({ error: 'Client ID and filing ID are required' });
    }

    // Verify user has access
    const filing = await prisma.complianceFiling.findUnique({
      where: { id: id as string }
    });

    if (!filing || filing.clientId !== clientId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete filing
    await prisma.complianceFiling.delete({
      where: { id: id as string }
    });

    res.json({ success: true, message: 'Filing deleted successfully' });
  } catch (error) {
    console.error('Delete compliance error:', error);
    res.status(500).json({ error: 'Failed to delete compliance filing' });
  }
});

// ============================================
// Helper Functions
// ============================================

async function handleComplianceForms(res: Response, clientId: string, module?: string) {
  const where = module ? { module } : {};

  const forms = await prisma.complianceForm.findMany({
    where,
    orderBy: { name: 'asc' }
  });

  const settings = await prisma.complianceSetting.findUnique({
    where: { clientId }
  });

  res.json({
    forms,
    settings: settings?.config || {}
  });
}

async function handleListGSTFilings(
  res: Response,
  clientId: string,
  filters: { type?: string; financialYear?: string; status?: string; search?: string }
) {
  const where: any = {
    clientId,
    filingType: 'GST' as FilingType,
    ...(filters.type && { gstFormType: filters.type }),
    ...(filters.financialYear && { financialYear: filters.financialYear }),
    ...(filters.status && { status: filters.status as ComplianceStatus }),
    ...(filters.search && {
      OR: [
        { referenceNo: { contains: filters.search, mode: 'insensitive' } },
        { remarks: { contains: filters.search, mode: 'insensitive' } }
      ]
    })
  };

  const filings = await prisma.complianceFiling.findMany({
    where,
    orderBy: { dueDate: 'desc' },
    include: {
      attachments: true
    }
  });

  res.json(filings);
}

async function handleListFilings(
  res: Response,
  clientId: string,
  filingType: FilingType,
  filters: { financialYear?: string; status?: string }
) {
  const where: any = {
    clientId,
    filingType,
    ...(filters.financialYear && { financialYear: filters.financialYear }),
    ...(filters.status && { status: filters.status as ComplianceStatus })
  };

  const filings = await prisma.complianceFiling.findMany({
    where,
    orderBy: { dueDate: 'desc' },
    include: {
      attachments: true
    }
  });

  res.json(filings);
}

async function handleListAllCompliance(
  res: Response,
  clientId: string,
  filters: { financialYear?: string; status?: string }
) {
  const where: any = {
    clientId,
    ...(filters.financialYear && { financialYear: filters.financialYear }),
    ...(filters.status && { status: filters.status as ComplianceStatus })
  };

  const filings = await prisma.complianceFiling.findMany({
    where,
    orderBy: { dueDate: 'desc' },
    include: {
      attachments: true
    }
  });

  res.json(filings);
}

async function handleAddGSTFiling(res: Response, clientId: string, data: any, userId?: string) {
  const filing = await prisma.complianceFiling.create({
    data: {
      clientId,
      filingType: 'GST' as FilingType,
      gstFormType: data.gstFormType,
      financialYear: data.financialYear,
      filingPeriod: data.filingPeriod,
      frequency: data.frequency as Frequency,
      dueDate: new Date(data.dueDate),
      dateOfFiled: data.dateOfFiled ? new Date(data.dateOfFiled) : null,
      status: data.status as ComplianceStatus,
      referenceNo: data.referenceNo,
      amount: data.amount,
      remarks: data.remarks,
      lateFiling: data.lateFiling || false,
      createdBy: userId,
      attachments: data.attachments ? {
        create: data.attachments
      } : undefined
    },
    include: {
      attachments: true
    }
  });

  res.status(201).json({ success: true, filing });
}

async function handleAddFiling(
  res: Response,
  clientId: string,
  filingType: FilingType,
  data: any,
  userId?: string
) {
  const filing = await prisma.complianceFiling.create({
    data: {
      clientId,
      filingType,
      financialYear: data.financialYear,
      filingPeriod: data.filingPeriod,
      frequency: data.frequency as Frequency,
      dueDate: new Date(data.dueDate),
      dateOfFiled: data.dateOfFiled ? new Date(data.dateOfFiled) : null,
      status: data.status as ComplianceStatus,
      referenceNo: data.referenceNo,
      amount: data.amount,
      remarks: data.remarks,
      lateFiling: data.lateFiling || false,
      createdBy: userId,
      // Type-specific fields
      ...(filingType === 'INCOME_TAX' && { incomeTaxFormType: data.incomeTaxFormType }),
      ...(filingType === 'TDS' && { tdsSection: data.tdsSection, deductorType: data.deductorType }),
      ...(filingType === 'ESI' && { esiRegNumber: data.esiRegNumber }),
      ...(filingType === 'PF' && { pfEstablishmentId: data.pfEstablishmentId }),
      ...(filingType === 'PROFESSIONAL_TAX' && { ptState: data.ptState }),
      ...(filingType === 'MCA' && { mcaFormType: data.mcaFormType }),
      attachments: data.attachments ? {
        create: data.attachments
      } : undefined
    },
    include: {
      attachments: true
    }
  });

  res.status(201).json({ success: true, filing });
}

async function handleUpdateSettings(res: Response, clientId: string, data: any) {
  const settings = await prisma.complianceSetting.upsert({
    where: { clientId },
    update: { config: data.settings },
    create: {
      clientId,
      config: data.settings
    }
  });

  res.json({ success: true, settings });
}

export default router;
