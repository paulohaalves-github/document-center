'use client';
import { useState } from 'react';
import ImageUpload from './ImageUpload';
import RichTextEditor from './RichTextEditor';

export default function ArticleForm({ onArticleAdded }) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Converter conteúdo para HTML
    const htmlContent = convertToHTML(formData.content);
    
    try {
      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          content_html: htmlContent
        }),
      });

      if (response.ok) {
        setFormData({ 
          title: '', 
          content: '', 
          content_html: '',
          author: '', 
          category: '', 
          tags: '',
          image_url: '',
          image_filename: ''
        });
        onArticleAdded();
        alert('Artigo adicionado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao adicionar artigo:', error);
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Título</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Conteúdo</label>
        <RichTextEditor
          value={formData.content}
          onChange={(value) => setFormData({ ...formData, content: value })}
          placeholder="Digite o conteúdo do artigo..."
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Autor</label>
          <input
            type="text"
            name="author"
            value={formData.author}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Categoria</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Tags (separadas por vírgula)</label>
        <input
          type="text"
          name="tags"
          value={formData.tags}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
      </div>

      <ImageUpload 
        onImageUpload={handleImageUpload}
        currentImageUrl={formData.image_url}
      />
      
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
        Adicionar Artigo
      </button>
    </form>
  );
}