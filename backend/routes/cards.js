const express = require('express');
const { db, getCardsByColumn, normalizePositions } = require('../db');

const router = express.Router();

function getCardWithMeta(cardId) {
  return db
    .prepare(
      `SELECT
        cards.id,
        cards.column_id,
        cards.title,
        cards.description,
        cards.priority,
        cards.assignee_id,
        cards.created_by,
        cards.due_date,
        cards.position,
        cards.created_at,
        assignee.name AS assignee_name,
        assignee.avatar AS assignee_avatar,
        creator.name AS creator_name
       FROM cards
       LEFT JOIN users AS assignee ON assignee.id = cards.assignee_id
       LEFT JOIN users AS creator ON creator.id = cards.created_by
       WHERE cards.id = ?`,
    )
    .get(cardId);
}

router.get('/columns/:id/cards', (req, res) => {
  return res.json(getCardsByColumn(Number(req.params.id)));
});

router.post('/cards', (req, res) => {
  const { column_id, title, description, priority = 'medium', assignee_id = null, due_date = null } = req.body;

  if (!column_id || !title) {
    return res.status(400).json({ message: 'Column and title are required.' });
  }

  const position = db
    .prepare('SELECT COUNT(*) AS count FROM cards WHERE column_id = ?')
    .get(column_id).count;

  const result = db
    .prepare(
      `INSERT INTO cards (column_id, title, description, priority, assignee_id, created_by, due_date, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(column_id, title, description || '', priority, assignee_id || null, req.user.id, due_date || null, position);

  return res.status(201).json(getCardWithMeta(result.lastInsertRowid));
});

router.put('/cards/:id', (req, res) => {
  const cardId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM cards WHERE id = ?').get(cardId);

  if (!existing) {
    return res.status(404).json({ message: 'Card not found.' });
  }

  const { title, description, priority, assignee_id, due_date } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  db.prepare(
    `UPDATE cards
     SET title = ?, description = ?, priority = ?, assignee_id = ?, due_date = ?
     WHERE id = ?`,
  ).run(
    title,
    description || '',
    priority || existing.priority,
    assignee_id || null,
    due_date || null,
    cardId,
  );

  return res.json(getCardWithMeta(cardId));
});

router.patch('/cards/:id/move', (req, res) => {
  const cardId = Number(req.params.id);
  const { column_id, position } = req.body;

  if (typeof column_id !== 'number' || typeof position !== 'number') {
    return res.status(400).json({ message: 'column_id and position must be numbers.' });
  }

  const existing = db.prepare('SELECT * FROM cards WHERE id = ?').get(cardId);
  if (!existing) {
    return res.status(404).json({ message: 'Card not found.' });
  }

  const transaction = db.transaction(() => {
    db.prepare('UPDATE cards SET position = position - 1 WHERE column_id = ? AND position > ?').run(existing.column_id, existing.position);

    db.prepare('UPDATE cards SET position = position + 1 WHERE column_id = ? AND position >= ?').run(column_id, position);

    db.prepare('UPDATE cards SET column_id = ?, position = ? WHERE id = ?').run(column_id, position, cardId);

    normalizePositions(existing.column_id);
    normalizePositions(column_id);
  });

  transaction();

  return res.json(getCardWithMeta(cardId));
});

router.delete('/cards/:id', (req, res) => {
  const cardId = Number(req.params.id);
  const existing = db.prepare('SELECT id, column_id FROM cards WHERE id = ?').get(cardId);

  if (!existing) {
    return res.status(404).json({ message: 'Card not found.' });
  }

  db.prepare('DELETE FROM cards WHERE id = ?').run(cardId);
  normalizePositions(existing.column_id);

  return res.status(204).send();
});

module.exports = router;
