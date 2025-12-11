import { Router, Response } from 'express';
import db from '../db/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
import bcrypt from 'bcryptjs';

const router = Router();

// Dashboard stats
router.get('/stats', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "user"').get() as any;
    const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get() as any;
    const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get() as any;
    const totalRevenue = db.prepare('SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != "cancelled"').get() as any;
    const pendingOrders = db.prepare('SELECT COUNT(*) as count FROM orders WHERE status = "pending"').get() as any;
    const unreadMessages = db.prepare('SELECT COUNT(*) as count FROM contacts WHERE is_read = 0').get() as any;
    const lowStock = db.prepare('SELECT COUNT(*) as count FROM products WHERE stock < 10').get() as any;

    // Dernières commandes
    const recentOrders = db.prepare(`
      SELECT o.*, u.username
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `).all();

    // Produits les plus vendus
    const topProducts = db.prepare(`
      SELECT p.id, p.name, p.image, SUM(oi.quantity) as total_sold
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 5
    `).all();

    res.json({
      totalUsers: totalUsers.count,
      totalProducts: totalProducts.count,
      totalOrders: totalOrders.count,
      totalRevenue: totalRevenue.total,
      pendingOrders: pendingOrders.count,
      unreadMessages: unreadMessages.count,
      lowStock: lowStock.count,
      recentOrders,
      topProducts
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

// Gestion des utilisateurs
router.get('/users', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const users = db.prepare(`
      SELECT id, username, role, created_at
      FROM users
      ORDER BY created_at DESC
    `).all();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' });
  }
});

// Modifier le rôle d'un utilisateur
router.put('/users/:id/role', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Rôle invalide' });
  }

  // Empêcher de modifier son propre rôle
  if (parseInt(id) === req.user!.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas modifier votre propre rôle' });
  }

  try {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    res.json({ message: 'Rôle modifié' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification du rôle' });
  }
});

// Supprimer un utilisateur
router.delete('/users/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  if (parseInt(id) === req.user!.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  }

  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    res.json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

// Réinitialiser le mot de passe d'un utilisateur
router.put('/users/:id/reset-password', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password || password.length < 4) {
    return res.status(400).json({ error: 'Mot de passe de minimum 4 caractères requis' });
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashedPassword, id);
    res.json({ message: 'Mot de passe réinitialisé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la réinitialisation' });
  }
});

export default router;
