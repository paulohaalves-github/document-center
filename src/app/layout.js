import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Central de Documentos',
  description: 'Sistema de gerenciamento de artigos e documentos',
};

// Componente de inicialização do banco (apenas servidor)
async function DatabaseInitializer() {
  if (typeof window === 'undefined') {
    try {
      const { initDb } = await import('@/lib/database');
      initDb();
      console.log('Banco de dados inicializado no layout');
    } catch (error) {
      console.error('Erro na inicialização do banco no layout:', error);
    }
  }
  return null;
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {/* Inicializador do banco (invisível) */}
        <DatabaseInitializer />
        
        <nav className="bg-blue-600 text-white p-4">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">Central de Documentos</h1>
            <div className="space-x-4">
              <a href="/" className="hover:underline">Início</a>
              <a href="/new-article" className="hover:underline">Novo Artigo</a>
            </div>
          </div>
        </nav>
        
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}