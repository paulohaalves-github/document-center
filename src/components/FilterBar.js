'use client';
import { useState, useEffect } from 'react';

export default function FilterBar({ onFilterChange }) {
  const [filters, setFilters] = useState({
    category: '',
    tags: '',
    search: ''
  });
  const [categories, setCategories] = useState([]);

  // Buscar categorias disponíveis
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/articles');
      const articles = await response.json();
      
      // Extrair categorias únicas
      const uniqueCategories = [...new Set(articles.map(article => article.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
    }
  };

  const handleChange = (e) => {
    const newFilters = {
      ...filters,
      [e.target.name]: e.target.value
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {
      category: '',
      tags: '',
      search: ''
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  return (
    <div className="bg-gray-100 p-4 rounded-lg mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Filtros</h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-sm text-blue-600 hover:text-blue-800 underline"
        >
          Limpar filtros
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">🔍 Buscar</label>
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Buscar por título ou conteúdo..."
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">📂 Categoria</label>
          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">🏷️ Tags</label>
          <input
            type="text"
            name="tags"
            value={filters.tags}
            onChange={handleChange}
            placeholder="Filtrar por tags..."
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
      
      {/* Mostrar filtros ativos */}
      {(filters.search || filters.category || filters.tags) && (
        <div className="mt-4 pt-4 border-t border-gray-300">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600">Filtros ativos:</span>
            {filters.search && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Busca: "{filters.search}"
              </span>
            )}
            {filters.category && (
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                Categoria: {filters.category}
              </span>
            )}
            {filters.tags && (
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                Tags: {filters.tags}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}