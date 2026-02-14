const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'tpts-jwt-secret-change-me';

// In-memory store for reset tokens (use Redis/DB in production)
const resetTokens = new Map();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const user = await db.User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'role'],
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link would be sent.' });
    }
    const token = uuidv4();
    resetTokens.set(token, { userId: user.id, expires: Date.now() + 3600000 });
    res.json({
      message: 'If that email exists, a reset link would be sent.',
      resetToken: process.env.NODE_ENV === 'development' ? token : undefined,
    });
  } catch (err) {
    res.status(500).json({ error: 'Request failed' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password required' });
    }
    const data = resetTokens.get(token);
    if (!data || data.expires < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
    const hash = await bcrypt.hash(newPassword, 10);
    await db.User.update(
      { password_hash: hash },
      { where: { id: data.userId } }
    );
    resetTokens.delete(token);
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Reset failed' });
  }
});

// ---------- Admin: User CRUD ----------
// GET /api/auth/users
router.get('/users', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const users = await db.User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'createdAt'],
      order: [['id', 'ASC']],
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list users' });
  }
});

// POST /api/auth/users
router.post('/users', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { username, password, email, role } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const existing = await db.User.findOne({ where: { username } });
    if (existing) return res.status(400).json({ error: 'Username already exists' });
    const password_hash = await bcrypt.hash(password, 10);
    const user = await db.User.create({
      username,
      password_hash,
      email: email || null,
      role: role || 'User',
    });
    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// PUT /api/auth/users/:id
router.put('/users/:id', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, role, password } = req.body;
    const user = await db.User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (username != null) user.username = username;
    if (email != null) user.email = email;
    if (role != null) user.role = role;
    if (password && password.length > 0) {
      user.password_hash = await bcrypt.hash(password, 10);
    }
    await user.save();
    res.json({ id: user.id, username: user.username, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /api/auth/users/:id
router.delete('/users/:id', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.id === req.user.id) return res.status(400).json({ error: 'Cannot delete yourself' });
    await user.destroy();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
