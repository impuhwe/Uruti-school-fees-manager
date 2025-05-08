const express = require('express');
const bodyParser = require('body-parser');
const pool = require('./db');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// --- LOGIN ---
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query('SELECT  * FROM users WHERE username = $1 AND password = $2', [username, password]);
    if (result.rows.length > 0) {
      res.json({ success: true, message: 'Login successful' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// --- STUDENTS ---
app.get('/students', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/students/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/students', async (req, res) => {
  const { full_name, student_id, grade, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO students (full_name, student_id, grade, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [full_name, student_id, grade, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/students/:id', async (req, res) => {
  const { full_name, student_id, grade, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE students SET full_name = $1, student_id = $2, grade = $3, status = $4 WHERE id = $5 RETURNING *',
      [full_name, student_id, grade, status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/students/:id', async (req, res) => {
  try {
    // First delete payments for this student (cascade)
    await pool.query('DELETE FROM payments WHERE student_id = $1', [req.params.id]);
    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student and related payments deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PAYMENTS ---
app.get('/payments', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT payments.*, students.full_name FROM payments JOIN students ON payments.student_id = students.id ORDER BY payments.id`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/payments/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT payments.*, students.full_name FROM payments JOIN students ON payments.student_id = students.id WHERE payments.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/payments', async (req, res) => {
  const { student_id, term, amount } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO payments (student_id, term, amount) VALUES ($1, $2, $3) RETURNING *',
      [student_id, term, amount]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/payments/:id', async (req, res) => {
  const { student_id, term, amount } = req.body;
  try {
    const result = await pool.query(
      'UPDATE payments SET student_id = $1, term = $2, amount = $3 WHERE id = $4 RETURNING *',
      [student_id, term, amount, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/payments/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM payments WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json({ message: 'Payment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
