import { NextResponse } from 'next/server';
import { getDb, dbAll, dbRun, initDb } from '../../../lib/database.js';

// GET /api/articles
export async function GET(request) {
  try {
    console.log('✅ GET /api/articles - Rota acionada');
    
    // Obter parâmetros de query
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tags = searchParams.get('tags');
    const search = searchParams.get('search');
    
    console.log('Filtros recebidos:', { category, tags, search });
    
    // Inicializar banco de dados
    initDb();
    
    // Construir query com filtros
    let query = 'SELECT * FROM articles WHERE 1=1';
    const params = [];
    
    if (category) {
      query += ' AND category LIKE ?';
      params.push(`%${category}%`);
    }
    
    if (tags) {
      query += ' AND tags LIKE ?';
      params.push(`%${tags}%`);
    }
    
    if (search) {
      query += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    query += ' ORDER BY created_at DESC';
    
    console.log('Query SQL:', query);
    console.log('Parâmetros:', params);
    
    // Buscar artigos filtrados
    const articles = dbAll(query, params);
    
    console.log(`Artigos encontrados: ${articles.length}`);
    
    return NextResponse.json(articles);
    
  } catch (error) {
    console.error('❌ Erro no GET /api/articles:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    );
  }
}

// POST /api/articles
export async function POST(request) {
  try {
    const body = await request.json();
    console.log('📝 POST /api/articles - Dados:', body);
    
    // Inicializar banco de dados
    initDb();
    
    // Inserir novo artigo no banco
    const result = dbRun(
      'INSERT INTO articles (title, content, content_html, author, category, tags, image_url, image_filename) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [body.title, body.content, body.content_html || null, body.author, body.category, body.tags, body.image_url || null, body.image_filename || null]
    );
    
    // Buscar o artigo recém-criado
    const newArticle = dbAll('SELECT * FROM articles WHERE id = ?', [result.id])[0];
    
    return NextResponse.json(
      { 
        success: true,
        data: newArticle,
        message: 'Artigo criado com sucesso' 
      },
      { status: 201 }
    );
    
  } catch (error) {
    console.error('❌ Erro no POST /api/articles:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro ao criar artigo' 
      },
      { status: 500 }
    );
  }
}
