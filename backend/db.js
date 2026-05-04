const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'kanban.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

const DEFAULT_COLUMNS = ['To Do', 'In Progress', 'Review', 'Done'];

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS boards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      owner_id INTEGER REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS columns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      board_id INTEGER REFERENCES boards(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      position INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      column_id INTEGER REFERENCES columns(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      priority TEXT DEFAULT 'medium',
      assignee_id INTEGER REFERENCES users(id),
      created_by INTEGER REFERENCES users(id),
      due_date TEXT,
      position INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedDatabase();
}

function initialsFor(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function seedDatabase() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount > 0) {
    return;
  }

  const now = new Date().toISOString();
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password, role, avatar, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  );

  const adminPassword = bcrypt.hashSync('admin123', 10);
  const memberPassword = bcrypt.hashSync('member123', 10);

  const adminId = insertUser.run('Avery Stone', 'admin@demo.com', adminPassword, 'admin', initialsFor('Avery Stone'), now).lastInsertRowid;
  const memberId = insertUser.run('Mila Chen', 'member@demo.com', memberPassword, 'member', initialsFor('Mila Chen'), now).lastInsertRowid;

  const boardId = db
    .prepare('INSERT INTO boards (name, owner_id) VALUES (?, ?)')
    .run('Studio Launch Board', adminId).lastInsertRowid;

  const insertColumn = db.prepare('INSERT INTO columns (board_id, title, position) VALUES (?, ?, ?)');
  const columnIds = DEFAULT_COLUMNS.map((title, index) =>
    insertColumn.run(boardId, title, index).lastInsertRowid,
  );

  const sampleCards = [
    {
      columnIndex: 0,
      title: 'Audit onboarding flow',
      description: 'Review first-run copy and tighten empty states for the handoff demo.',
      priority: 'high',
      assigneeId: adminId,
      createdBy: adminId,
      dueDate: '2026-04-08',
    },
    {
      columnIndex: 0,
      title: 'Define icon treatment',
      description: 'Explore a cleaner icon rhythm for navigation and board actions.',
      priority: 'medium',
      assigneeId: memberId,
      createdBy: adminId,
      dueDate: '2026-04-06',
    },
    {
      columnIndex: 1,
      title: 'Implement hover glow system',
      description: 'Tune the neon border response across cards and table rows.',
      priority: 'medium',
      assigneeId: memberId,
      createdBy: memberId,
      dueDate: '2026-04-10',
    },
    {
      columnIndex: 1,
      title: 'Draft release talking points',
      description: 'Summarize architecture choices and demo credentials for stakeholders.',
      priority: 'low',
      assigneeId: adminId,
      createdBy: adminId,
      dueDate: '2026-04-11',
    },
    {
      columnIndex: 2,
      title: 'QA drag and drop states',
      description: 'Verify placeholder, overlay, and optimistic reorder behavior.',
      priority: 'high',
      assigneeId: adminId,
      createdBy: memberId,
      dueDate: '2026-04-05',
    },
    {
      columnIndex: 2,
      title: 'Polish users table actions',
      description: 'Review disabled state for self-delete and role changes.',
      priority: 'medium',
      assigneeId: memberId,
      createdBy: adminId,
      dueDate: '2026-04-12',
    },
    {
      columnIndex: 3,
      title: 'Lock demo seed data',
      description: 'Freeze the initial board content for the training walkthrough.',
      priority: 'low',
      assigneeId: adminId,
      createdBy: adminId,
      dueDate: '2026-04-03',
    },
  ];

  const insertCard = db.prepare(
    `INSERT INTO cards
      (column_id, title, description, priority, assignee_id, created_by, due_date, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const perColumnPosition = new Map();

  sampleCards.forEach((card) => {
    const columnId = columnIds[card.columnIndex];
    const position = perColumnPosition.get(columnId) || 0;
    insertCard.run(
      columnId,
      card.title,
      card.description,
      card.priority,
      card.assigneeId,
      card.createdBy,
      card.dueDate,
      position,
    );
    perColumnPosition.set(columnId, position + 1);
  });
}

function getUsers() {
  return db
    .prepare(
      `SELECT id, name, email, role, avatar, created_at
       FROM users
       ORDER BY datetime(created_at) ASC`,
    )
    .all();
}

function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function getUserById(id) {
  return db
    .prepare('SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?')
    .get(id);
}

function getBoardColumns(boardId) {
  return db
    .prepare(
      `SELECT id, board_id, title, position
       FROM columns
       WHERE board_id = ?
       ORDER BY position ASC`,
    )
    .all(boardId);
}

function getCardsByColumn(columnId) {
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
       WHERE cards.column_id = ?
       ORDER BY cards.position ASC, datetime(cards.created_at) ASC`,
    )
    .all(columnId);
}

function normalizePositions(columnId) {
  const cards = db
    .prepare('SELECT id FROM cards WHERE column_id = ? ORDER BY position ASC, id ASC')
    .all(columnId);
  const update = db.prepare('UPDATE cards SET position = ? WHERE id = ?');
  const transaction = db.transaction((items) => {
    items.forEach((card, index) => update.run(index, card.id));
  });
  transaction(cards);
}

module.exports = {
  db,
  DEFAULT_COLUMNS,
  initializeDatabase,
  initialsFor,
  getUsers,
  getUserByEmail,
  getUserById,
  getBoardColumns,
  getCardsByColumn,
  normalizePositions,
};
