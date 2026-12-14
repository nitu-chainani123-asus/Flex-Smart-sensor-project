
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// One-time first Admin setup
router.post('/setup', async (req, res) => {
  const { full_name, email, password, setup_secret } = req.body;

  if (!full_name || !email || !password || !setup_secret) {
    return res.status(400).json({
      message: 'All fields are required.'
    });
  }

  if (setup_secret !== process.env.ADMIN_SETUP_SECRET) {
    return res.status(403).json({
      message: 'Invalid setup authorization.'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'Password must be at least 8 characters.'
    });
  }

  try {
    // Serialize setup requests to prevent two first Admins
    // being created simultaneously.
    db.query(
      "SELECT GET_LOCK('smartflex_admin_setup', 10) AS acquired",
      async (lockError, lockResults) => {
        if (lockError || lockResults[0].acquired !== 1) {
          return res.status(503).json({
            message: 'Admin setup is temporarily unavailable.'
          });
        }

        try {
          db.query(
            'SELECT COUNT(*) AS total FROM admins',
            async (countError, countResults) => {
              if (countError) {
                console.error(countError.message);
                db.query("SELECT RELEASE_LOCK('smartflex_admin_setup')");
                return res.status(500).json({
                  message: 'Could not verify Admin setup status.'
                });
              }

              if (countResults[0].total > 0) {
                db.query("SELECT RELEASE_LOCK('smartflex_admin_setup')");
                return res.status(403).json({
                  message: 'Initial Admin setup has already been completed.'
                });
              }

              try {
                const hashedPassword = await bcrypt.hash(password, 12);

                db.query(
                  'INSERT INTO admins (full_name, email, password) VALUES (?, ?, ?)',
                  [
                    full_name.trim(),
                    email.trim().toLowerCase(),
                    hashedPassword
                  ],
                  (insertError, result) => {
                    db.query("SELECT RELEASE_LOCK('smartflex_admin_setup')");

                    if (insertError) {
                      if (insertError.code === 'ER_DUP_ENTRY') {
                        return res.status(409).json({
                          message: 'This email is already registered.'
                        });
                      }

                      console.error(insertError.message);
                      return res.status(500).json({
                        message: 'Admin setup failed.'
                      });
                    }

                    return res.status(201).json({
                      message: 'First Admin created successfully.',
                      admin_id: result.insertId
                    });
                  }
                );
              } catch (hashError) {
                db.query("SELECT RELEASE_LOCK('smartflex_admin_setup')");
                console.error(hashError.message);
                return res.status(500).json({
                  message: 'Admin setup failed.'
                });
              }
            }
          );
        } catch (error) {
          db.query("SELECT RELEASE_LOCK('smartflex_admin_setup')");
          return res.status(500).json({
            message: 'Admin setup failed.'
          });
        }
      }
    );
  } catch (error) {
    return res.status(500).json({
      message: 'Admin setup failed.'
    });
  }
});

// Admin login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required.'
    });
  }

  db.query(
    'SELECT id, full_name, email, password FROM admins WHERE email = ?',
    [email.trim().toLowerCase()],
    async (err, results) => {
      if (err) {
        console.error('Admin login error:', err.message);
        return res.status(500).json({
          message: 'Admin login failed.'
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: 'Invalid email or password.'
        });
      }

      const admin = results[0];

      try {
        const passwordMatches = await bcrypt.compare(
          password,
          admin.password
        );

        if (!passwordMatches) {
          return res.status(401).json({
            message: 'Invalid email or password.'
          });
        }

        return res.json({
          message: 'Admin login successful!',
          admin: {
            admin_id: admin.id,
            full_name: admin.full_name,
            email: admin.email
          }
        });
      } catch (error) {
        console.error('Admin login error:', error.message);
        return res.status(500).json({
          message: 'Admin login failed.'
        });
      }
    }
  );
});

module.exports = router;
