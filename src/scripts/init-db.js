const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Criar diretório se não existir
const dbDir = path.join(__dirname, '..');
const dbPath = path.join(dbDir, 'database.db');

console.log('Inicializando banco de dados em:', dbPath);

const db = new Database(dbPath);

// Criar tabela
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author TEXT,
    category TEXT,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Limpar dados existentes e inserir novos
db.exec('DELETE FROM articles');

const insert = db.prepare(`
  INSERT INTO articles (title, content, author, category, tags) 
  VALUES (?, ?, ?, ?, ?)
`);

// Inserir dados de exemplo
insert.run(
  'Introdução ao Next.js', 
  'Next.js é um framework React que permite criar aplicações web modernas com renderização do lado do servidor. Ele oferece ótima performance e SEO.', 
  'João Silva', 
  'Programação', 
  'nextjs,react,javascript'
);

insert.run(
  'Como usar SQLite com Node.js', 
  'SQLite é um banco de dados embutido que não requer configuração de servidor separado. É perfeito para projetos pequenos e médios.', 
  'Maria Santos', 
  'Banco de Dados', 
  'sqlite,nodejs,database'
);

insert.run(
  'Dicas de CSS Moderno', 
  'CSS moderno inclui Flexbox, Grid e variáveis CSS que facilitam a criação de layouts responsivos e maintaináveis.', 
  'Carlos Oliveira', 
  'Frontend', 
  'css,flexbox,grid,frontend'
);

console.log('Banco de dados inicializado com sucesso!');
console.log('Dados de exemplo inseridos: 3 artigos');

db.close();