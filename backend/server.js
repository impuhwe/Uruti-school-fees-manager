const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Login endpoint
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1 AND password = $2',
      [username, password]
    );
    
    if (result.rows.length > 0) {
      res.json({ success: true, user: result.rows[0] });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Student endpoints
app.get('/students', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT student_id, first_name, last_name, age, gender FROM students ORDER BY student_id'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT student_id, first_name, last_name, age, gender FROM students WHERE student_id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /students - Add a new student
app.post('/students', async (req, res) => {
  const { student_id, first_name, last_name, age, gender } = req.body;
  if (!student_id || !first_name || !last_name || age == null || !gender) {
    return res.status(400).json({ message: 'student_id, first_name, last_name, age, and gender are required.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO students (student_id, first_name, last_name, age, gender) VALUES ($1, $2, $3, $4, $5) RETURNING student_id, first_name, last_name, age, gender',
      [student_id, first_name, last_name, age, gender]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(409).json({ message: 'Student ID already exists.' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Failed to add student.' });
  }
});

// PUT /students/:id - Update an existing student
app.put('/students/:id', async (req, res) => {
  const { id } = req.params;
  const { student_id, first_name, last_name, age, gender } = req.body;
  if (!student_id || !first_name || !last_name || age == null || !gender) {
    return res.status(400).json({ message: 'student_id, first_name, last_name, age, and gender are required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE students SET student_id = $1, first_name = $2, last_name = $3, age = $4, gender = $5 WHERE student_id = $6 RETURNING student_id, first_name, last_name, age, gender',
      [student_id, first_name, last_name, age, gender, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(409).json({ message: 'Student ID already exists.' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Failed to update student.' });
  }
});

app.delete('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM students WHERE student_id = $1 RETURNING student_id, first_name, last_name, age, gender', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    if (err.code === '23503') { // foreign_key_violation
      return res.status(409).json({ message: 'Cannot delete student: existing enrollments/payments reference this student.' });
    }
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Payment endpoints
app.get('/payments', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.payment_id,
              p.enrollment_id,
              p.amount,
              p.payment_date,
              p.payment_status,
              s.first_name,
              s.last_name
       FROM payments p
       JOIN enrollments e ON p.enrollment_id = e.enrollment_id
       JOIN students s ON e.student_id = s.student_id
       ORDER BY p.payment_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/payments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.payment_id,
              p.enrollment_id,
              p.amount,
              p.payment_date,
              p.payment_status,
              s.first_name,
              s.last_name
       FROM payments p
       JOIN enrollments e ON p.enrollment_id = e.enrollment_id
       JOIN students s ON e.student_id = s.student_id
       WHERE p.payment_id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/payments', async (req, res) => {
  try {
    const { enrollment_id, amount, payment_date, payment_status } = req.body;
    if (!enrollment_id || amount == null) {
      return res.status(400).json({ message: 'enrollment_id and amount are required.' });
    }
    const result = payment_status == null
      ? await pool.query(
          'INSERT INTO payments (enrollment_id, amount, payment_date, payment_status) VALUES ($1, $2, COALESCE($3, NOW()), DEFAULT) RETURNING payment_id, enrollment_id, amount, payment_date, payment_status',
          [enrollment_id, amount, payment_date || null]
        )
      : await pool.query(
          'INSERT INTO payments (enrollment_id, amount, payment_date, payment_status) VALUES ($1, $2, COALESCE($3, NOW()), $4) RETURNING payment_id, enrollment_id, amount, payment_date, payment_status',
          [enrollment_id, amount, payment_date || null, payment_status]
        );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23503') { // foreign_key_violation
      return res.status(409).json({ message: 'Invalid enrollment_id. It must reference an existing enrollments.enrollment_id.' });
    }
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/payments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { enrollment_id, amount, payment_date } = req.body;
    const result = await pool.query(
      'UPDATE payments SET enrollment_id = COALESCE($1, enrollment_id), amount = COALESCE($2, amount), payment_date = COALESCE($3, payment_date) WHERE payment_id = $4 RETURNING payment_id, enrollment_id, amount, payment_date, payment_status',
      [enrollment_id || null, amount, payment_date || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23503') { // foreign_key_violation
      return res.status(409).json({ message: 'Invalid enrollment_id. It must reference an existing enrollments.enrollment_id.' });
    }
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/payments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM payments WHERE payment_id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    res.json({ message: 'Payment deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enrollments endpoints
app.get('/enrollments', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT enrollment_id, student_id, trade_id, level_id, term_id, school_year_id FROM enrollments ORDER BY enrollment_id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/enrollments', async (req, res) => {
  try {
    const { student_id, trade_id, level_id, term_id, school_year_id } = req.body;
    if (!student_id || !trade_id || !level_id || !term_id || !school_year_id) {
      return res.status(400).json({ message: 'student_id, trade_id, level_id, term_id, and school_year_id are required.' });
    }
    const result = await pool.query(
      'INSERT INTO enrollments (student_id, trade_id, level_id, term_id, school_year_id) VALUES ($1, $2, $3, $4, $5) RETURNING enrollment_id, student_id, trade_id, level_id, term_id, school_year_id',
      [student_id, trade_id, level_id, term_id, school_year_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23503') { // foreign_key_violation
      return res.status(409).json({ message: 'Invalid foreign key value (e.g., student_id). Ensure referenced records exist.' });
    }
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/enrollments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { student_id, trade_id, level_id, term_id, school_year_id } = req.body;
    const result = await pool.query(
      'UPDATE enrollments SET student_id = COALESCE($1, student_id), trade_id = COALESCE($2, trade_id), level_id = COALESCE($3, level_id), term_id = COALESCE($4, term_id), school_year_id = COALESCE($5, school_year_id) WHERE enrollment_id = $6 RETURNING enrollment_id, student_id, trade_id, level_id, term_id, school_year_id',
      [student_id || null, trade_id || null, level_id || null, term_id || null, school_year_id || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23503') { // foreign_key_violation
      return res.status(409).json({ message: 'Invalid foreign key value (e.g., student_id). Ensure referenced records exist.' });
    }
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single enrollment with student name
app.get('/enrollments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT e.enrollment_id,
              e.student_id,
              e.trade_id,
              e.level_id,
              e.term_id,
              e.school_year_id,
              s.first_name,
              s.last_name
       FROM enrollments e
       JOIN students s ON e.student_id = s.student_id
       WHERE e.enrollment_id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});
// Student financial summary
app.get('/students/:id/financials', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT COALESCE(SUM(p.amount), 0) AS total_paid, COUNT(p.payment_id) AS payments_count
       FROM payments p
       JOIN enrollments e ON p.enrollment_id = e.enrollment_id
       WHERE e.student_id = $1`,
      [id]
    );
    return res.json({
      total_paid: Number(result.rows[0]?.total_paid ?? 0),
      payments_count: Number(result.rows[0]?.payments_count ?? 0),
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
