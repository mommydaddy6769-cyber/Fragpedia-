// Auth routes (PART 10.1, 11.1)
const express = require('express');
const authService = require('../services/authService');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', validateBody(schemas.register), async (req, res) => {
  try {
    const { user, token } = await authService.register(req.body.email, req.body.password, req.body.displayName);
    res.status(201).json({ success: true, data: { user, token }, error: null });
  } catch (err) {
    res.status(err.message.includes('already registered') ? 409 : 400).json({
      success: false,
      data: null,
      error: { code: err.message.includes('already registered') ? 'CONFLICT' : 'VALIDATION_ERROR', message: err.message },
    });
  }
});

router.post('/login', validateBody(schemas.login), async (req, res) => {
  try {
    const { user, token } = await authService.login(req.body.email, req.body.password);
    res.json({ success: true, data: { user, token }, error: null });
  } catch (err) {
    res.status(401).json({
      success: false,
      data: null,
      error: { code: 'UNAUTHORIZED', message: err.message },
    });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await authService.getUserFromToken(req.headers.authorization.slice(7));
    if (!user) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'User not found' } });
    }
    res.json({ success: true, data: { user }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

router.put('/password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: 'Current and new password required' } });
    }
    await authService.changePassword(req.userId, currentPassword, newPassword);
    res.json({ success: true, data: { message: 'Password changed' }, error: null });
  } catch (err) {
    res.status(err.message.includes('incorrect') ? 400 : 500).json({
      success: false,
      data: null,
      error: { code: err.message.includes('incorrect') ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR', message: err.message },
    });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const user = await authService.updateProfile(req.userId, { displayName: req.body.displayName });
    res.json({ success: true, data: { user }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
