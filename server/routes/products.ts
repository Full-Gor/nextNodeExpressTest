import { Router, Request, Response } from 'express';
import db from '../db/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Obtenir tous les produits (avec filtres optionnels)
router.get('/', (req: Request, res: Response) => {
  const { category, search, limit, offset } = req.query;

  let query = `
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (category) {
    query += ' AND p.category_id = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.created_at DESC';

  if (limit) {
    query += ' LIMIT ?';
    params.push(parseInt(limit as string));
  }

  if (offset) {
    query += ' OFFSET ?';
    params.push(parseInt(offset as string));
  }

  try {
    const products = db.prepare(query).all(...params);
    const total = db.prepare('SELECT COUNT(*) as count FROM products').get() as any;
    res.json({ products, total: total.count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
  }
});

// Obtenir un produit par ID
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const product = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(id);

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération du produit' });
  }
});

// Créer un produit (admin)
router.post('/', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { name, description, price, image, stock, category_id } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Nom et prix requis' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO products (name, description, price, image, stock, category_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, description || '', price, image || '', stock || 0, category_id || null);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création du produit' });
  }
});

// Modifier un produit (admin)
router.put('/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, price, image, stock, category_id } = req.body;

  try {
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    db.prepare(`
      UPDATE products
      SET name = ?, description = ?, price = ?, image = ?, stock = ?, category_id = ?
      WHERE id = ?
    `).run(name, description, price, image, stock, category_id, id);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification du produit' });
  }
});

// Supprimer un produit (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    res.json({ message: 'Produit supprimé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
  }
});

export default router;
