import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('zhaowu.db');
    await initDatabase(db);
  }
  return db;
}

async function initDatabase(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS scenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      photo TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scene_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      photo TEXT,
      location_note TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (scene_id) REFERENCES scenes(id) ON DELETE CASCADE
    );
  `);
}

export interface Scene {
  id: number;
  name: string;
  description: string | null;
  photo: string | null;
  created_at: string;
  updated_at: string;
  item_count?: number;
}

export interface Item {
  id: number;
  scene_id: number;
  name: string;
  description: string | null;
  photo: string | null;
  location_note: string | null;
  created_at: string;
  updated_at: string;
  scene_name?: string;
}

export async function addScene(name: string, description: string, photo: string | null): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO scenes (name, description, photo) VALUES (?, ?, ?)',
    name, description, photo
  );
  return result.lastInsertRowId;
}

export async function updateScene(id: number, name: string, description: string, photo: string | null): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE scenes SET name = ?, description = ?, photo = ?, updated_at = datetime('now','localtime') WHERE id = ?",
    name, description, photo, id
  );
}

export async function deleteScene(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM scenes WHERE id = ?', id);
}

export async function getScenes(): Promise<Scene[]> {
  const database = await getDatabase();
  return await database.getAllAsync<Scene>(
    `SELECT s.*, (SELECT COUNT(*) FROM items WHERE scene_id = s.id) as item_count
     FROM scenes s ORDER BY s.updated_at DESC`
  );
}

export async function getSceneById(id: number): Promise<Scene | null> {
  const database = await getDatabase();
  return await database.getFirstAsync<Scene>(
    `SELECT s.*, (SELECT COUNT(*) FROM items WHERE scene_id = s.id) as item_count
     FROM scenes s WHERE s.id = ?`, id
  );
}

export async function addItem(scene_id: number, name: string, description: string, photo: string | null, location_note: string): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO items (scene_id, name, description, photo, location_note) VALUES (?, ?, ?, ?, ?)',
    scene_id, name, description, photo, location_note
  );
  await database.runAsync(
    "UPDATE scenes SET updated_at = datetime('now','localtime') WHERE id = ?",
    scene_id
  );
  return result.lastInsertRowId;
}

export async function updateItem(id: number, scene_id: number, name: string, description: string, photo: string | null, location_note: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE items SET scene_id = ?, name = ?, description = ?, photo = ?, location_note = ?, updated_at = datetime('now','localtime') WHERE id = ?",
    scene_id, name, description, photo, location_note, id
  );
}

export async function deleteItem(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM items WHERE id = ?', id);
}

export async function getItemsByScene(scene_id: number): Promise<Item[]> {
  const database = await getDatabase();
  return await database.getAllAsync<Item>(
    'SELECT * FROM items WHERE scene_id = ? ORDER BY updated_at DESC', scene_id
  );
}

export async function getItemById(id: number): Promise<Item | null> {
  const database = await getDatabase();
  return await database.getFirstAsync<Item>(
    `SELECT i.*, s.name as scene_name FROM items i
     LEFT JOIN scenes s ON i.scene_id = s.id WHERE i.id = ?`, id
  );
}

export async function searchItems(query: string): Promise<Item[]> {
  const database = await getDatabase();
  const pattern = `%${query}%`;
  return await database.getAllAsync<Item>(
    `SELECT i.*, s.name as scene_name FROM items i
     LEFT JOIN scenes s ON i.scene_id = s.id
     WHERE i.name LIKE ? OR i.description LIKE ? OR i.location_note LIKE ?
     ORDER BY i.updated_at DESC`,
    pattern, pattern, pattern
  );
}

export async function searchScenes(query: string): Promise<Scene[]> {
  const database = await getDatabase();
  const pattern = `%${query}%`;
  return await database.getAllAsync<Scene>(
    `SELECT s.*, (SELECT COUNT(*) FROM items WHERE scene_id = s.id) as item_count
     FROM scenes s WHERE s.name LIKE ? OR s.description LIKE ?
     ORDER BY s.updated_at DESC`,
    pattern, pattern
  );
}

export async function clearAllData(): Promise<void> {
  const database = await getDatabase();
  await database.execAsync('DELETE FROM items; DELETE FROM scenes;');
}
