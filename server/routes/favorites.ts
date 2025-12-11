import { Router, Response } from 'express';
import db from '../db/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Obtenir les favoris de l'utilisateur
router.get('/', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const favorites = db.prepare(`
      SELECT f.id as favorite_id, f.created_at as added_at, p.*, c.name as category_name
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `).all(req.user!.id);

    res.json(favorites);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des favoris' });
  }
});

// Ajouter aux favoris
router.post('/add', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id } = req.body;

  if (!product_id) {
    return res.status(400).json({ error: 'ID produit requis' });
  }

  try {
    const product = db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    const existing = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND product_id = ?').get(req.user!.id, product_id);
    if (existing) {
      return res.status(400).json({ error: 'Produit déjà dans les favoris' });
    }

    db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)').run(req.user!.id, product_id);

    res.json({ message: 'Produit ajouté aux favoris' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout aux favoris' });
  }
});

// Supprimer des favoris
router.delete('/remove/:product_id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id } = req.params;

  try {
    const result = db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?').run(req.user!.id, product_id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Produit non trouvé dans les favoris' });
    }

    res.json({ message: 'Produit retiré des favoris' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression des favoris' });
  }
});

// Vérifier si un produit est dans les favoris
router.get('/check/:product_id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id } = req.params;

  try {
    const favorite = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND product_id = ?').get(req.user!.id, product_id);
    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la vérification' });
  }
});

export default router;
