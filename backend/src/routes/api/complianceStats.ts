import express, { Router, Response } from 'express';
import { PrismaClient, FilingType, ComplianceStatus } from '@prisma/client';
import { authenticate, AuthRequest } from '../../middleware/auth';

const router: Router = express.Router();
const prisma = new PrismaClient();

// Apply authentication to all routes
router.use(authenticate);

// ============================================
// Get Compliance Statistics
// ============================================
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { action, clientId, financialYear, days } = req.query;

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
      case 'complianceStats':
        return handleComplianceStats(res, clientId as string, financialYear as string);

      case 'complinaceCountByDate':
        return handleComplianceCountByDate(res, clientId as string, financialYear as string);

      case 'upcomingFilings':
        return handleUpcomingFilings(res, clientId as string, parseInt(days as string) || 30);

      case 'complianceHealth':
        return handleComplianceHealth(res, clientId as string, financialYear as string);

      case 'alertActions':
        return handleAlertActions(res, clientId as string);

      default:
        return res.status(400).json({ error: 'Invalid action parameter' });
    }
  } catch (error) {
    console.error('Get compliance stats error:', error);
    res.status(500).json({ error: 'Failed to fetch compliance statistics' });
  }
});

// ============================================
// Helper Functions
// ============================================

async function handleComplianceStats(res: Response, clientId: string, financialYear?: string) {
  const baseWhere: any = {
    clientId,
    ...(financialYear && { financialYear })
  };

  const [
    totalStats,
    gstStats,
    incomeTaxStats,
    esiStats,
    pfStats,
    professionalTaxStats
  ] = await Promise.all([
    getBaseStats(baseWhere),
    getModuleStats(baseWhere, 'GST'),
    getModuleStats(baseWhere, 'INCOME_TAX'),
    getModuleStats(baseWhere, 'ESI'),
    getModuleStats(baseWhere, 'PF'),
    getModuleStats(baseWhere, 'PROFESSIONAL_TAX')
  ]);

  res.json({
    total: totalStats,
    gst: gstStats,
    incomeTax: incomeTaxStats,
    esi: esiStats,
    pf: pfStats,
    professionalTax: professionalTaxStats
  });
}

async function getBaseStats(where: any) {
  const stats = await prisma.complianceFiling.groupBy({
    by: ['status'],
    where,
    _count: { id: true },
    _sum: { amount: true }
  });

  const total = stats.reduce((sum, stat) => sum + stat._count.id, 0);
  const totalAmount = stats.reduce((sum, stat) => sum + Number(stat._sum.amount || 0), 0);

  return {
    total,
    totalAmount,
    breakdown: stats.reduce((acc: any, stat) => {
      acc[stat.status.toLowerCase()] = stat._count.id;
      return acc;
    }, {})
  };
}

async function getModuleStats(where: any, filingType: FilingType) {
  const stats = await prisma.complianceFiling.groupBy({
    by: ['status'],
    where: { ...where, filingType },
    _count: { id: true },
    _sum: { amount: true }
  });

  const total = stats.reduce((sum, stat) => sum + stat._count.id, 0);
  const filed = stats.find(s => s.status === 'Filed')?._count.id || 0;

  return {
    total,
    filed,
    pending: stats.find(s => s.status === 'Pending')?._count.id || 0,
    overdue: stats.find(s => s.status === 'Overdue')?._count.id || 0,
    upcoming: stats.find(s => s.status === 'Upcoming')?._count.id || 0,
    complianceRate: total > 0 ? Math.round((filed / total) * 100) : 0
  };
}

async function handleComplianceCountByDate(res: Response, clientId: string, financialYear?: string) {
  const where: any = {
    clientId,
    ...(financialYear && { financialYear })
  };

  const filings = await prisma.complianceFiling.findMany({
    where,
    select: {
      dueDate: true,
      status: true,
      filingType: true
    },
    orderBy: { dueDate: 'asc' }
  });

  // Group by month
  const monthlyData: any = {};
  filings.forEach(filing => {
    const month = new Date(filing.dueDate).toISOString().slice(0, 7);
    if (!monthlyData[month]) {
      monthlyData[month] = { total: 0, filed: 0, pending: 0, overdue: 0 };
    }
    monthlyData[month].total++;
    if (filing.status === 'Filed') monthlyData[month].filed++;
    if (filing.status === 'Pending') monthlyData[month].pending++;
    if (filing.status === 'Overdue') monthlyData[month].overdue++;
  });

  res.json(monthlyData);
}

async function handleUpcomingFilings(res: Response, clientId: string, days: number) {
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getTime() + (days * 24 * 60 * 60 * 1000));

  const upcomingFilings = await prisma.complianceFiling.findMany({
    where: {
      clientId,
      dueDate: {
        gte: currentDate,
        lte: futureDate
      },
      status: {
        in: ['Pending', 'Upcoming']
      }
    },
    orderBy: { dueDate: 'asc' },
    take: 10,
    include: {
      client: {
        select: { name: true }
      }
    }
  });

  res.json(upcomingFilings);
}

async function handleComplianceHealth(res: Response, clientId: string, financialYear?: string) {
  const where: any = {
    clientId,
    ...(financialYear && { financialYear })
  };

  const [
    totalFilings,
    onTimeFilings,
    lateFilings,
    missedFilings,
    averageDelay
  ] = await Promise.all([
    prisma.complianceFiling.count({ where }),
    prisma.complianceFiling.count({
      where: { ...where, status: 'Filed', lateFiling: false }
    }),
    prisma.complianceFiling.count({
      where: { ...where, status: 'Filed', lateFiling: true }
    }),
    prisma.complianceFiling.count({
      where: { ...where, status: 'Overdue' }
    }),
    prisma.complianceFiling.aggregate({
      where: { ...where, lateFiling: true },
      _avg: { delayDays: true }
    })
  ]);

  const healthScore = calculateHealthScore({
    total: totalFilings,
    onTime: onTimeFilings,
    late: lateFilings,
    missed: missedFilings
  });

  const recommendations = generateRecommendations({
    total: totalFilings,
    onTime: onTimeFilings,
    late: lateFilings,
    missed: missedFilings,
    averageDelay: averageDelay._avg.delayDays || 0
  });

  res.json({
    healthScore,
    totalFilings,
    onTimeFilings,
    lateFilings,
    missedFilings,
    averageDelay: averageDelay._avg.delayDays || 0,
    recommendations
  });
}

async function handleAlertActions(res: Response, clientId: string) {
  const currentDate = new Date();
  const next7Days = new Date(currentDate.getTime() + (7 * 24 * 60 * 60 * 1000));

  const alerts = await prisma.complianceFiling.findMany({
    where: {
      clientId,
      OR: [
        {
          status: 'Overdue'
        },
        {
          dueDate: {
            gte: currentDate,
            lte: next7Days
          },
          status: {
            in: ['Pending', 'Upcoming']
          }
        }
      ]
    },
    orderBy: { dueDate: 'asc' },
    include: {
      client: {
        select: { name: true }
      }
    }
  });

  const formattedAlerts = alerts.map(alert => ({
    ...alert,
    priority: alert.status === 'Overdue' ? 'high' : 'medium',
    message: alert.status === 'Overdue'
      ? `Overdue: ${alert.filingPeriod} filing is past due date`
      : `Upcoming: ${alert.filingPeriod} filing due soon`
  }));

  res.json(formattedAlerts);
}

function calculateHealthScore(metrics: {
  total: number;
  onTime: number;
  late: number;
  missed: number;
}) {
  const { total, onTime, late, missed } = metrics;

  if (total === 0) return 100;

  const onTimeRate = onTime / total;
  const lateRate = late / total;
  const missedRate = missed / total;

  let score = (onTimeRate * 100) - (lateRate * 20) - (missedRate * 50);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function generateRecommendations(metrics: {
  total: number;
  onTime: number;
  late: number;
  missed: number;
  averageDelay: number;
}) {
  const recommendations = [];

  if (metrics.missed > 0) {
    recommendations.push({
      type: 'critical',
      message: `You have ${metrics.missed} missed filings. Immediate attention required.`
    });
  }

  if (metrics.late > metrics.total * 0.2) {
    recommendations.push({
      type: 'warning',
      message: 'High rate of late filings. Consider setting up reminders.'
    });
  }

  if (metrics.averageDelay > 10) {
    recommendations.push({
      type: 'info',
      message: 'Average delay is high. Start filing earlier to avoid penalties.'
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      message: 'Great job! Your compliance health is excellent.'
    });
  }

  return recommendations;
}

export default router;
