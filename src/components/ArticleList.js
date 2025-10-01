'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ArticleList({ filters, refresh }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, [filters, refresh]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const queryParams = new URLSearchParams();
      
      if (filters?.category) queryParams.append('category', filters.category);
      if (filters?.tags) queryParams.append('tags', filters.tags);
      if (filters?.search) queryParams.append('search', filters.search);

      const url = `/api/articles?${queryParams}`;
      console.log('Fetching articles from:', url);
      
      const response = await fetch(url);
      
      // Verificar se a resposta é JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Resposta não é JSON:', text.substring(0, 200));
        throw new Error('Resposta do servidor não é JSON');
      }
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Artigos recebidos:', data);
      setArticles(data);
    } catch (error) {
      console.error('Erro ao buscar artigos:', error);
      setError(error.message);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4 text-center">Carregando artigos...</div>;
  
  if (error) return (
    <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
      <p>Erro ao carregar artigos: {error}</p>
      <button 
        onClick={fetchArticles}
        className="mt-2 bg-red-600 text-white px-3 py-1 rounded"
      >
        Tentar novamente
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Contador de resultados */}
      {!loading && (
        <div className="text-sm text-gray-600 mb-4">
          {articles.length === 0 
            ? 'Nenhum artigo encontrado' 
            : `${articles.length} artigo${articles.length !== 1 ? 's' : ''} encontrado${articles.length !== 1 ? 's' : ''}`
          }
        </div>
      )}
      
      {articles.length === 0 && !loading ? (
        <div className="text-center p-8 text-gray-500">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-medium mb-2">Nenhum artigo encontrado</h3>
          <p className="mb-4">
            {(filters?.search || filters?.category || filters?.tags) 
              ? 'Tente ajustar os filtros ou limpar a busca.'
              : 'Ainda não há artigos cadastrados.'
            }
          </p>
          {(filters?.search || filters?.category || filters?.tags) && (
            <button 
              onClick={() => window.location.reload()}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        articles.map((article) => (
          <div key={article.id} className="border p-4 rounded-lg shadow-sm">
            <div className="flex gap-4">
              {article.image_url && (
                <div className="flex-shrink-0">
                  <img
                    src={article.image_url}
                    alt={article.title}
                    className="w-32 h-24 object-cover rounded-lg"
                  />
                </div>
              )}
              <div className="flex-1">
                <Link href={`/articles/${article.id}`}>
                  <h3 className="text-xl font-bold text-gray-800 hover:text-blue-600 cursor-pointer transition-colors">
                    {article.title}
                  </h3>
                </Link>
                <p className="text-gray-600 text-sm mt-1">
                  Por: {article.author || 'Anônimo'} | 
                  Categoria: {article.category || 'Sem categoria'} | 
                  Data: {new Date(article.created_at).toLocaleDateString('pt-BR')}
                </p>
                <p className="mt-3 text-gray-700">{article.content.substring(0, 200)}...</p>
                {article.tags && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {article.tags.split(',').map((tag, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-4 flex justify-between items-center">
                  <Link 
                    href={`/articles/${article.id}`}
                    className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Ler artigo completo →
                  </Link>
                  
                  <Link 
                    href={`/articles/edit/${article.id}`}
                    className="inline-flex items-center text-gray-600 hover:text-gray-800 font-medium text-sm"
                  >
                    ✏️ Editar
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}