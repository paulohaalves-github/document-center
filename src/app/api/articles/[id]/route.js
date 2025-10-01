import { NextResponse } from 'next/server';
import { getDb, dbAll, dbGet, dbRun, initDb } from '../../../../lib/database.js';

// GET /api/articles/[id] - Buscar um artigo específico
export async function GET(request, { params }) {
  try {
    const { id } = params;
    console.log(`✅ GET /api/articles/${id} - Rota acionada`);
    
    // Inicializar banco de dados
    initDb();
    
    const article = dbGet('SELECT * FROM articles WHERE id = ?', [id]);
    
    if (!article) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Artigo não encontrado' 
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json(article);
    
  } catch (error) {
    console.error('❌ Erro no GET /api/articles/[id]:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    );
  }
}

// PUT /api/articles/[id] - Atualizar um artigo específico
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    console.log(`📝 PUT /api/articles/${id} - Dados:`, body);
    
    // Inicializar banco de dados
    initDb();
    
    // Verificar se o artigo existe
    const existingArticle = dbGet('SELECT * FROM articles WHERE id = ?', [id]);
    if (!existingArticle) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Artigo não encontrado' 
        },
        { status: 404 }
      );
    }
    
    // Atualizar o artigo no banco
    dbRun(
      'UPDATE articles SET title = ?, content = ?, content_html = ?, author = ?, category = ?, tags = ?, image_url = ?, image_filename = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [body.title, body.content, body.content_html || null, body.author, body.category, body.tags, body.image_url || null, body.image_filename || null, id]
    );
    
    // Buscar o artigo atualizado
    const updatedArticle = dbGet('SELECT * FROM articles WHERE id = ?', [id]);
    
    return NextResponse.json(
      { 
        success: true,
        data: updatedArticle,
        message: 'Artigo atualizado com sucesso' 
      }
    );
    
  } catch (error) {
    console.error('❌ Erro no PUT /api/articles/[id]:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro ao atualizar artigo' 
      },
      { status: 500 }
    );
  }
}

// DELETE /api/articles/[id] - Deletar um artigo específico
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    console.log(`🗑️ DELETE /api/articles/${id} - Rota acionada`);
    
    // Inicializar banco de dados
    initDb();
    
    // Verificar se o artigo existe
    const existingArticle = dbGet('SELECT * FROM articles WHERE id = ?', [id]);
    if (!existingArticle) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Artigo não encontrado' 
        },
        { status: 404 }
      );
    }
    
    // Deletar o artigo do banco
    dbRun('DELETE FROM articles WHERE id = ?', [id]);
    
    return NextResponse.json(
      { 
        success: true,
        data: existingArticle,
        message: 'Artigo deletado com sucesso' 
      }
    );
    
  } catch (error) {
    console.error('❌ Erro no DELETE /api/articles/[id]:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro ao deletar artigo' 
      },
      { status: 500 }
    );
  }
}