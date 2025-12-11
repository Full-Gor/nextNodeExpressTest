import { Router, Response } from 'express';
import db from '../db/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Obtenir le panier de l'utilisateur
router.get('/', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const items = db.prepare(`
      SELECT ci.*, p.name, p.price, p.image, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(req.user!.id);

    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    res.json({ items, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération du panier' });
  }
});

// Ajouter au panier
router.post('/add', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id, quantity = 1 } = req.body;

  if (!product_id) {
    return res.status(400).json({ error: 'ID produit requis' });
  }

  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id) as any;
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    const existingItem = db.prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?').get(req.user!.id, product_id) as any;

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stock) {
        return res.status(400).json({ error: 'Stock insuffisant' });
      }
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQuantity, existingItem.id);
    } else {
      if (quantity > product.stock) {
        return res.status(400).json({ error: 'Stock insuffisant' });
      }
      db.prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)').run(req.user!.id, product_id, quantity);
    }

    const items = db.prepare(`
      SELECT ci.*, p.name, p.price, p.image, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(req.user!.id);

    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    res.json({ items, total, message: 'Produit ajouté au panier' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout au panier' });
  }
});

// Modifier la quantité
router.put('/update', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id, quantity } = req.body;

  if (!product_id || quantity === undefined) {
    return res.status(400).json({ error: 'ID produit et quantité requis' });
  }

  try {
    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(req.user!.id, product_id);
    } else {
      const product = db.prepare('SELECT stock FROM products WHERE id = ?').get(product_id) as any;
      if (quantity > product.stock) {
        return res.status(400).json({ error: 'Stock insuffisant' });
      }
      db.prepare('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?').run(quantity, req.user!.id, product_id);
    }

    const items = db.prepare(`
      SELECT ci.*, p.name, p.price, p.image, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(req.user!.id);

    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    res.json({ items, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification du panier' });
  }
});

// Supprimer un article du panier
router.delete('/remove/:product_id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { product_id } = req.params;

  try {
    db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(req.user!.id, product_id);

    const items = db.prepare(`
      SELECT ci.*, p.name, p.price, p.image, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(req.user!.id);

    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    res.json({ items, total, message: 'Produit retiré du panier' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
  }
});

// Vider le panier
router.delete('/clear', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.id);
    res.json({ items: [], total: 0, message: 'Panier vidé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors du vidage du panier' });
  }
});

// Passer une commande
router.post('/checkout', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const items = db.prepare(`
      SELECT ci.*, p.name, p.price, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(req.user!.id) as any[];

    if (items.length === 0) {
      return res.status(400).json({ error: 'Le panier est vide' });
    }

    // Vérifier le stock
    for (const item of items) {
      if (item.quantity > item.stock) {
        return res.status(400).json({ error: `Stock insuffisant pour ${item.name}` });
      }
    }

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Créer la commande
    const orderResult = db.prepare('INSERT INTO orders (user_id, total) VALUES (?, ?)').run(req.user!.id, total);
    const orderId = orderResult.lastInsertRowid;

    // Ajouter les items de commande et mettre à jour le stock
    const insertOrderItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const item of items) {
      insertOrderItem.run(orderId, item.product_id, item.quantity, item.price);
      updateStock.run(item.quantity, item.product_id);
    }

    // Vider le panier
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.id);

    res.json({ message: 'Commande passée avec succès', orderId, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la commande' });
  }
});

export default router;
