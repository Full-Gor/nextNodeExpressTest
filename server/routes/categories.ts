import { Router, Request, Response } from 'express';
import db from '../db/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Obtenir toutes les catégories
router.get('/', (req: Request, res: Response) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
    `).all();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des catégories' });
  }
});

// Obtenir une catégorie par ID
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }
    res.json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la catégorie' });
  }
});

// Créer une catégorie (admin)
router.post('/', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { name, description, image } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Nom requis' });
  }

  try {
    const result = db.prepare('INSERT INTO categories (name, description, image) VALUES (?, ?, ?)').run(name, description || '', image || '');
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(category);
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Cette catégorie existe déjà' });
    }
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création de la catégorie' });
  }
});

// Modifier une catégorie (admin)
router.put('/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, image } = req.body;

  try {
    const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    db.prepare('UPDATE categories SET name = ?, description = ?, image = ? WHERE id = ?').run(name, description, image, id);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json(category);
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Une catégorie avec ce nom existe déjà' });
    }
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification de la catégorie' });
  }
});

// Supprimer une catégorie (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    // Mettre à null la catégorie des produits associés
    db.prepare('UPDATE products SET category_id = NULL WHERE category_id = ?').run(id);
    const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    res.json({ message: 'Catégorie supprimée' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la catégorie' });
  }
});

export default router;
