'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticle();
  }, [params.id]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/articles/${params.id}`);
      
      if (!response.ok) {
        throw new Error('Artigo não encontrado');
      }
      
      const data = await response.json();
      setArticle(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando artigo...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <h2 className="text-xl font-bold mb-2">Erro ao carregar artigo</h2>
            <p>{error}</p>
            <button
              onClick={() => router.back()}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-4">Artigo não encontrado</h2>
          <button
            onClick={() => router.back()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Botões de navegação */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => router.back()}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 flex items-center gap-2"
        >
          ← Voltar
        </button>
        
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`/articles/edit/${params.id}`)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
          >
            ✏️ Editar Artigo
          </button>
        </div>
      </div>

      {/* Cabeçalho do Artigo */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{article.title}</h1>
        
        <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6">
          <span>Por: <strong>{article.author || 'Anônimo'}</strong></span>
          <span>•</span>
          <span>Categoria: <strong>{article.category || 'Sem categoria'}</strong></span>
          <span>•</span>
          <span>Data: <strong>{new Date(article.created_at).toLocaleDateString('pt-BR')}</strong></span>
        </div>

        {article.tags && (
          <div className="flex flex-wrap gap-2 mb-6">
            {article.tags.split(',').map((tag, index) => (
              <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                {tag.trim()}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Imagem do Artigo */}
      {article.image_url && (
        <div className="mb-8">
          <img
            src={article.image_url}
            alt={article.title}
            className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
          />
        </div>
      )}

      {/* Conteúdo do Artigo */}
      <div className="prose prose-lg max-w-none">
        {article.content_html ? (
          <div 
            className="text-gray-800 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: article.content_html }}
          />
        ) : (
          <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {article.content}
          </div>
        )}
      </div>

      {/* Rodapé do Artigo */}
      <footer className="mt-12 pt-8 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>Criado em: {new Date(article.created_at).toLocaleString('pt-BR')}</span>
          {article.updated_at !== article.created_at && (
            <span>Atualizado em: {new Date(article.updated_at).toLocaleString('pt-BR')}</span>
          )}
        </div>
      </footer>
    </div>
  );
}
