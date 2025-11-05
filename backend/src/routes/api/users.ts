import express, { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../../middleware/auth';

const router: Router = express.Router();
const prisma = new PrismaClient();

// Apply authentication to all routes
router.use(authenticate);

// ============================================
// Set Active Client Session
// ============================================
router.post('/sessions/activeclient', async (req: AuthRequest, res: Response) => {
  try {
    const { clientId } = req.body;
    const userId = req.user?.id;

    if (!clientId) {
      return res.status(400).json({ error: 'Client ID is required' });
    }

    // Verify user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId,
        clientId
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    // In a production app, you might store this in Redis or a session store
    // For now, we'll just validate and return success
    res.json({
      success: true,
      message: 'Active client set successfully'
    });
  } catch (error) {
    console.error('Set active client error:', error);
    res.status(500).json({ error: 'Failed to set active client' });
  }
});

export default router;
