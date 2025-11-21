const pool = require("../config/db");

async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
}

async function createUser({ firstName, lastName, email, passwordHash, token }) {
  const [result] = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password_hash, verification_token)
     VALUES (?, ?, ?, ?, ?)`,
    [firstName, lastName, email, passwordHash, token]
  );
  return result.insertId;
}

async function verifyUserByToken(token) {
  const [rows] = await pool.query(
    "SELECT * FROM users WHERE verification_token = ?",
    [token]
  );
  const user = rows[0];
  if (!user) return null;

  await pool.query(
    "UPDATE users SET is_verified = 1, verification_token = NULL WHERE id = ?",
    [user.id]
  );
  return { ...user, is_verified: 1, verification_token: null };
}

async function findUserById(id) {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0];
}

async function updateUserToken(id, token) {
  await pool.query("UPDATE users SET token = ? WHERE id = ?", [token, id]);
}

module.exports = { findUserByEmail, createUser, verifyUserByToken, findUserById, updateUserToken };