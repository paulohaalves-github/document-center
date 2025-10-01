'use client';
import { useRouter } from 'next/navigation';
import ArticleForm from '@/components/ArticleForm';

export default function NewArticle() {
  const router = useRouter();

  const handleArticleAdded = () => {
    router.push('/');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Adicionar Novo Artigo</h1>
      <ArticleForm onArticleAdded={handleArticleAdded} />
    </div>
  );
}