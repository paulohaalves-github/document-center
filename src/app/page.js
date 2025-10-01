'use client';
import { useState } from 'react';
import FilterBar from '@/components/FilterBar';
import ArticleList from '@/components/ArticleList';

export default function Home() {
  const [filters, setFilters] = useState({});
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Central de Documentos</h1>
      
      <FilterBar onFilterChange={setFilters} />
      <ArticleList filters={filters} refresh={refresh} />
    </div>
  );
}