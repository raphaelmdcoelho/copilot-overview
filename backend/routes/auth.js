const express = require('express');
const bcrypt = require('bcryptjs');
const { db, getUserByEmail, initialsFor } = require('../db');
const { createToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const existingUser = getUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ message: 'An account already exists for this email.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)',
    )
    .run(name, email, hashedPassword, 'member', initialsFor(name));

  const user = db
    .prepare('SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  return res.status(201).json({
    token: createToken(user),
    user,
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = getUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.json({
    token: createToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      created_at: user.created_at,
    },
  });
});

module.exports = router;
