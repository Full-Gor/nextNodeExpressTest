import { Router, Request, Response } from 'express';
import db from '../db/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Envoyer un message de contact
router.post('/', (req: Request, res: Response) => {
  const { name, email, subject, message } = req.body;

  if (!name || !subject || !message) {
    return res.status(400).json({ error: 'Nom, sujet et message requis' });
  }

  try {
    db.prepare('INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)').run(name, email || '', subject, message);
    res.json({ message: 'Message envoyé avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de l\'envoi du message' });
  }
});

// Obtenir tous les messages (admin)
router.get('/all', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const messages = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des messages' });
  }
});

// Marquer un message comme lu (admin)
router.put('/:id/read', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    db.prepare('UPDATE contacts SET is_read = 1 WHERE id = ?').run(id);
    res.json({ message: 'Message marqué comme lu' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification' });
  }
});

// Supprimer un message (admin)
router.delete('/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const result = db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Message non trouvé' });
    }
    res.json({ message: 'Message supprimé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

export default router;
