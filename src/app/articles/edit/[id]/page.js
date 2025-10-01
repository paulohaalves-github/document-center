'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ImageUpload from '@/components/ImageUpload';
import RichTextEditor from '@/components/RichTextEditor';

export default function EditArticlePage() {
  const params = useParams();
  const router = useRouter();
  const [article, setArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    content_html: '',
    author: '',
    category: '',
    tags: '',
    image_url: '',
    image_filename: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
      setFormData({
        title: data.title || '',
        content: data.content || '',
        content_html: data.content_html || '',
        author: data.author || '',
        category: data.category || '',
        tags: data.tags || '',
        image_url: data.image_url || '',
        image_filename: data.image_filename || ''
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const convertToHTML = (content) => {
    return content
      // Converter imagens [IMG:url] para <img>
      .replace(/\[IMG:([^\]]+)\]/g, '<img src="$1" alt="Imagem do artigo" class="max-w-full h-auto rounded-lg shadow-sm my-4" />')
      // Converter negrito **texto** para <strong>
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // Converter itálico *texto* para <em>
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Converter sublinhado <u>texto</u> para <u>
      .replace(/<u>([^<]+)<\/u>/g, '<u>$1</u>')
      // Converter quebras de linha para <br>
      .replace(/\n/g, '<br>');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Converter conteúdo para HTML
    const htmlContent = convertToHTML(formData.content);
    
    try {
      setSaving(true);
      const response = await fetch(`/api/articles/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          content_html: htmlContent
        }),
      });

      if (response.ok) {
        alert('Artigo atualizado com sucesso!');
        router.push(`/articles/${params.id}`);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao atualizar artigo');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (imageData) => {
    if (imageData) {
      setFormData({
        ...formData,
        image_url: imageData.url,
        image_filename: imageData.filename
      });
    } else {
      setFormData({
        ...formData,
        image_url: '',
        image_filename: ''
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja deletar este artigo? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      const response = await fetch(`/api/articles/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Artigo deletado com sucesso!');
        router.push('/');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao deletar artigo');
      }
    } catch (err) {
      setError(err.message);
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

  if (error && !article) {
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

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Editar Artigo</h1>
        <button
          onClick={() => router.back()}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          ← Cancelar
        </button>
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Formulário de edição */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Título */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Título *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Conteúdo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Conteúdo *
          </label>
          <RichTextEditor
            value={formData.content}
            onChange={(value) => setFormData({ ...formData, content: value })}
            placeholder="Digite o conteúdo do artigo..."
          />
        </div>

        {/* Autor e Categoria */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Autor
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoria
            </label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags (separadas por vírgula)
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Imagem de destaque */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Imagem de Destaque
          </label>
          <ImageUpload 
            onImageUpload={handleImageUpload}
            currentImageUrl={formData.image_url}
          />
        </div>

        {/* Botões de ação */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={handleDelete}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            🗑️ Deletar Artigo
          </button>
          
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Salvando...' : '💾 Salvar Alterações'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
