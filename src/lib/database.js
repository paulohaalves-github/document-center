import Database from 'better-sqlite3';

let db = null;

export function getDb() {
  if (!db) {
    try {
      db = new Database('./src/database.db', { verbose: console.log });
      
      // Criar tabela se não existir
      db.exec(`
        CREATE TABLE IF NOT EXISTS articles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          content_html TEXT,
          author TEXT,
          category TEXT,
          tags TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Adicionar colunas de imagem se não existirem
      try {
        db.exec(`ALTER TABLE articles ADD COLUMN image_url TEXT`);
      } catch (e) {
        // Coluna já existe, ignorar erro
      }
      
      try {
        db.exec(`ALTER TABLE articles ADD COLUMN image_filename TEXT`);
      } catch (e) {
        // Coluna já existe, ignorar erro
      }
      
      try {
        db.exec(`ALTER TABLE articles ADD COLUMN content_html TEXT`);
      } catch (e) {
        // Coluna já existe, ignorar erro
      }
      
      console.log('Banco de dados conectado com sucesso');
    } catch (error) {
      console.error('Erro ao conectar com o banco:', error);
      throw error;
    }
  }
  return db;
}

// Função para SELECT múltiplas linhas
export function dbAll(query, params = []) {
  try {
    const stmt = getDb().prepare(query);
    return stmt.all(...params);
  } catch (error) {
    console.error('Erro na query dbAll:', error);
    throw error;
  }
}

// Função para SELECT uma linha
export function dbGet(query, params = []) {
  try {
    const stmt = getDb().prepare(query);
    return stmt.get(...params);
  } catch (error) {
    console.error('Erro na query dbGet:', error);
    throw error;
  }
}

// Função para INSERT/UPDATE/DELETE
export function dbRun(query, params = []) {
  try {
    const stmt = getDb().prepare(query);
    const result = stmt.run(...params);
    return { id: result.lastInsertRowid, changes: result.changes };
  } catch (error) {
    console.error('Erro na query dbRun:', error);
    throw error;
  }
}

// Inicialização do banco
export function initDb() {
  try {
    const db = getDb();
    
    // Inserir dados de exemplo apenas se a tabela estiver vazia
    const count = db.prepare('SELECT COUNT(*) as count FROM articles').get();
    
    if (count.count === 0) {
      const insert = db.prepare(`
        INSERT INTO articles (title, content, author, category, tags) 
        VALUES (?, ?, ?, ?, ?)
      `);
      
      insert.run(
        'Introdução ao Next.js', 
        'Next.js é um framework React que permite criar aplicações web modernas com renderização do lado do servidor.', 
        'João Silva', 
        'Programação', 
        'nextjs,react,javascript'
      );
      
      insert.run(
        'Como usar SQLite', 
        'SQLite é um banco de dados embutido que não requer configuração de servidor separado.', 
        'Maria Santos', 
        'Banco de Dados', 
        'sqlite,database'
      );
      
      console.log('Dados de exemplo inseridos');
    }
  } catch (error) {
    console.error('Erro na inicialização do banco:', error);
  }
}