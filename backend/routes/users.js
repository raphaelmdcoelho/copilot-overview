const express = require('express');
const bcrypt = require('bcryptjs');
const { db, getUserByEmail, getUsers, initialsFor } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  return res.json(getUsers());
});

router.post('/', (req, res) => {
  const { name, email, password, role = 'member' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  if (getUserByEmail(email)) {
    return res.status(409).json({ message: 'Email already in use.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)',
    )
    .run(name, email, hashedPassword, role, initialsFor(name));

  const createdUser = db
    .prepare('SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  return res.status(201).json(createdUser);
});

router.put('/:id', (req, res) => {
  const targetId = Number(req.params.id);
  const targetUser = db.prepare('SELECT id FROM users WHERE id = ?').get(targetId);

  if (!targetUser) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const { role, name, email } = req.body;

  if (email) {
    const duplicate = getUserByEmail(email);
    if (duplicate && duplicate.id !== targetId) {
      return res.status(409).json({ message: 'Email already in use.' });
    }
  }

  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  db.prepare(
    'UPDATE users SET name = ?, email = ?, role = ?, avatar = ? WHERE id = ?',
  ).run(
    name || current.name,
    email || current.email,
    role || current.role,
    initialsFor(name || current.name),
    targetId,
  );

  const updatedUser = db
    .prepare('SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?')
    .get(targetId);

  return res.json(updatedUser);
});

router.delete('/:id', (req, res) => {
  const targetId = Number(req.params.id);

  if (targetId === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account.' });
  }

  const targetUser = db.prepare('SELECT id FROM users WHERE id = ?').get(targetId);
  if (!targetUser) {
    return res.status(404).json({ message: 'User not found.' });
  }

  db.prepare('UPDATE cards SET assignee_id = NULL WHERE assignee_id = ?').run(targetId);
  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);

  return res.status(204).send();
});

module.exports = router;
