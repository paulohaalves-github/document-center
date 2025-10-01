'use client';
import { useState, useRef } from 'react';

export default function RichTextEditor({ value, onChange, placeholder = "Digite o conteúdo do artigo..." }) {
  const editorRef = useRef(null);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [uploading, setUploading] = useState(false);

  const insertText = (text) => {
    const editor = editorRef.current;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const newText = value.substring(0, start) + text + value.substring(end);
    onChange(newText);
    
    // Restaurar posição do cursor
    setTimeout(() => {
      editor.focus();
      editor.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const insertImage = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Verificar se é uma imagem
    if (!file.type.startsWith('image/')) {
      alert('Apenas arquivos de imagem são permitidos');
      return;
    }

    // Verificar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        const imageTag = `\n\n[IMG:${result.data.url}]\n\n`;
        insertText(imageTag);
      } else {
        alert(result.error || 'Erro no upload');
      }
    } catch (err) {
      alert('Erro ao fazer upload da imagem');
    } finally {
      setUploading(false);
      setShowImageDialog(false);
    }
  };

  const formatText = (format) => {
    const editor = editorRef.current;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const selectedText = value.substring(start, end);

    if (!selectedText) {
      alert('Selecione o texto que deseja formatar');
      return;
    }

    let formattedText;
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'underline':
        formattedText = `<u>${selectedText}</u>`;
        break;
      default:
        return;
    }

    const newText = value.substring(0, start) + formattedText + value.substring(end);
    onChange(newText);
    
    // Restaurar seleção
    setTimeout(() => {
      editor.focus();
      editor.setSelectionRange(start + 2, start + 2 + selectedText.length);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="border border-gray-300 rounded-t-lg p-2 bg-gray-50 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => formatText('bold')}
          className="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-100 font-bold"
          title="Negrito"
        >
          B
        </button>
        
        <button
          type="button"
          onClick={() => formatText('italic')}
          className="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-100 italic"
          title="Itálico"
        >
          I
        </button>
        
        <button
          type="button"
          onClick={() => formatText('underline')}
          className="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-100 underline"
          title="Sublinhado"
        >
          U
        </button>
        
        <div className="border-l border-gray-300 mx-2"></div>
        
        <label className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 cursor-pointer">
          📷 Inserir Imagem
          <input
            type="file"
            accept="image/*"
            onChange={insertImage}
            className="hidden"
            disabled={uploading}
          />
        </label>
        
        {uploading && (
          <span className="px-3 py-1 text-blue-600 text-sm">
            Enviando...
          </span>
        )}
      </div>

      {/* Editor */}
      <textarea
        ref={editorRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={12}
        className="w-full p-3 border border-gray-300 rounded-b-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
      />

      {/* Preview */}
      <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Preview:</h4>
        <div className="text-sm text-gray-600 whitespace-pre-wrap">
          {value.split('\n').map((line, index) => {
            if (line.startsWith('[IMG:') && line.endsWith(']')) {
              const imageUrl = line.slice(5, -1);
              return (
                <div key={index} className="my-4">
                  <img 
                    src={imageUrl} 
                    alt="Imagem do artigo" 
                    className="max-w-full h-auto rounded-lg shadow-sm"
                  />
                </div>
              );
            }
            return <div key={index}>{line}</div>;
          })}
        </div>
      </div>

      {/* Instruções */}
      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Formatação:</strong> Selecione o texto e use os botões da toolbar</p>
        <p><strong>Imagens:</strong> Clique em "Inserir Imagem" para adicionar imagens no texto</p>
        <p><strong>Markdown:</strong> Use **texto** para negrito, *texto* para itálico</p>
      </div>
    </div>
  );
}
