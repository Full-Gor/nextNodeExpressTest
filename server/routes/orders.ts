import { Router, Response } from 'express';
import db from '../db/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Obtenir les commandes de l'utilisateur
router.get('/my-orders', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const orders = db.prepare(`
      SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC
    `).all(req.user!.id);

    // Récupérer les items pour chaque commande
    const getOrderItems = db.prepare(`
      SELECT oi.*, p.name, p.image
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `);

    const ordersWithItems = orders.map((order: any) => ({
      ...order,
      items: getOrderItems.all(order.id)
    }));

    res.json(ordersWithItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

// Obtenir toutes les commandes (admin)
router.get('/all', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const orders = db.prepare(`
      SELECT o.*, u.username
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `).all();

    const getOrderItems = db.prepare(`
      SELECT oi.*, p.name, p.image
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `);

    const ordersWithItems = orders.map((order: any) => ({
      ...order,
      items: getOrderItems.all(order.id)
    }));

    res.json(ordersWithItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

// Modifier le statut d'une commande (admin)
router.put('/:id/status', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide' });
  }

  try {
    const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification du statut' });
  }
});

export default router;
