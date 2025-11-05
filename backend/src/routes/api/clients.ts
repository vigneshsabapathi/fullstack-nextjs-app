import express, { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../../middleware/auth';

const router: Router = express.Router();
const prisma = new PrismaClient();

// Apply authentication to all routes
router.use(authenticate);

// ============================================
// Get All Clients for User
// ============================================
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const userClients = await prisma.userClient.findMany({
      where: { userId },
      include: {
        client: true
      }
    });

    const clients = userClients.map(uc => uc.client);

    res.json(clients);
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// ============================================
// Get Client by ID
// ============================================
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Check if user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId,
        clientId: id
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        complianceSettings: true
      }
    });

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json(client);
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// ============================================
// Create Client
// ============================================
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { name, email, phone, cin, pan, tan, gstin, entityType, address } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({ error: 'Client name is required' });
    }

    // Create client
    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone,
        cin,
        pan,
        tan,
        gstin,
        entityType,
        address,
        users: {
          create: {
            userId: userId!
          }
        }
      }
    });

    res.status(201).json(client);
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// ============================================
// Update Client
// ============================================
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const updateData = req.body;

    // Check if user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId,
        clientId: id
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    // Update client
    const client = await prisma.client.update({
      where: { id },
      data: updateData
    });

    res.json(client);
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

// ============================================
// Delete Client
// ============================================
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Check if user has access to this client
    const userClient = await prisma.userClient.findFirst({
      where: {
        userId,
        clientId: id
      }
    });

    if (!userClient) {
      return res.status(403).json({ error: 'Access denied to this client' });
    }

    // Delete client
    await prisma.client.delete({
      where: { id }
    });

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

export default router;
