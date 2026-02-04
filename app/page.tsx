'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const EQUIPOS = [
  { id: 'todos', nombre: 'Todos los equipos', color: 'bg-slate-500' },
  { id: 'T100', nombre: 'T100 · Analizador SO₂', color: 'bg-blue-500' },
  { id: 'T200', nombre: 'T200 · Analizador NOx', color: 'bg-orange-500' },
  { id: 'T201', nombre: 'T201 · Analizador NH₃', color: 'bg-purple-500' },
  { id: 'T300', nombre: 'T300 · Analizador CO', color: 'bg-amber-600' },
  { id: 'T400', nombre: 'T400 · Analizador O₃', color: 'bg-green-500' },
  { id: 'N500', nombre: 'N500 · CAPS NOx', color: 'bg-red-500' },
  { id: 'T700', nombre: 'T700 · Calibrador', color: 'bg-yellow-500' },
  { id: 'T701', nombre: 'T701 · Generador Aire Cero', color: 'bg-gray-500' },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [equipoSeleccionado, setEquipoSeleccionado] = useState('todos');
  const [mostrarSelector, setMostrarSelector] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const equipoActual = EQUIPOS.find(e => e.id === equipoSeleccionado) || EQUIPOS[0];

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const mensajeConContexto = equipoSeleccionado !== 'todos' 
      ? `[Consulta sobre equipo ${equipoSeleccionado}] ${userMessage}`
      : userMessage;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: mensajeConContexto, threadId }),
      });

      const data = await res.json();
      
      if (data.error) throw new Error(data.error);

      setThreadId(data.threadId);
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Error al conectar con el asistente. Verifica tu conexión e inténtalo de nuevo.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const nuevaConversacion = () => {
    setMessages([]);
    setThreadId(null);
  };

  const preguntasEjemplo = [
    "¿Cómo realizo una verificación de fugas?",
    "¿Cuál es el procedimiento de calibración?",
    "¿Qué mantenimiento preventivo necesita?",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 px-4 py-4 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/25">
              T
            </div>
            <div>
              <h1 className="text-white font-semibold text-lg leading-tight">Técnico Calidad del Aire</h1>
              <p className="text-slate-400 text-xs">Manuales Teledyne API</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={nuevaConversacion}
              className="text-slate-300 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-slate-700 transition-colors"
            >
              + Nueva consulta
            </button>
          )}
        </div>
      </header>

      {/* Selector de equipo */}
      <div className="px-4 py-3 border-b border-slate-700/50">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <button
              onClick={() => setMostrarSelector(!mostrarSelector)}
              className="w-full flex items-center justify-between gap-3 bg-slate-800 hover:bg-slate-750 border border-slate-600 rounded-xl px-4 py-3 text-left transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${equipoActual.color}`}></div>
                <span className="text-white font-medium">{equipoActual.nombre}</span>
              </div>
              <span className={`text-slate-400 transition-transform ${mostrarSelector ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>
            
            {mostrarSelector && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-600 rounded-xl shadow-xl overflow-hidden z-50">
                {EQUIPOS.map((equipo) => (
                  <button
                    key={equipo.id}
                    onClick={() => {
                      setEquipoSeleccionado(equipo.id);
                      setMostrarSelector(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      equipoSeleccionado === equipo.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${equipo.color}`}></div>
                    <span>{equipo.nombre}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Área de contenido principal */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {messages.length === 0 ? (
            /* Pantalla de bienvenida */
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-4xl mb-6 shadow-lg shadow-blue-500/25">
                📋
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                ¿En qué puedo ayudarte?
              </h2>
              <p className="text-slate-400 mb-8 max-w-md">
                Selecciona un equipo arriba y pregúntame sobre mantenimiento, 
                calibración, troubleshooting o cualquier duda técnica.
              </p>
              
              <div className="w-full max-w-md space-y-3">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Preguntas de ejemplo</p>
                {preguntasEjemplo.map((pregunta, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(pregunta)}
                    className="w-full text-left bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 hover:border-blue-500/50 text-slate-300 rounded-xl px-4 py-3 transition-all"
                  >
                    {pregunta}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Mensajes de chat */
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 border border-slate-700 text-slate-100'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown
                          components={{
                            strong: ({children}) => <strong className="font-semibold text-cyan-300">{children}</strong>,
                            ul: ({children}) => <ul className="list-disc pl-4 my-2 space-y-1">{children}</ul>,
                            ol: ({children}) => <ol className="list-decimal pl-4 my-2 space-y-1">{children}</ol>,
                            li: ({children}) => <li className="text-slate-200">{children}</li>,
                            p: ({children}) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                            h1: ({children}) => <h1 className="text-lg font-bold mt-4 mb-2 text-white">{children}</h1>,
                            h2: ({children}) => <h2 className="text-base font-bold mt-3 mb-2 text-white">{children}</h2>,
                            h3: ({children}) => <h3 className="text-sm font-bold mt-2 mb-1 text-white">{children}</h3>,
                            code: ({children}) => <code className="bg-slate-900 px-1.5 py-0.5 rounded text-cyan-300 text-sm">{children}</code>,
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="leading-relaxed">{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Indicador de carga */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce-dot"></span>
                        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce-dot"></span>
                        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce-dot"></span>
                      </div>
                      <span className="text-slate-400 text-sm">Consultando manual...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input fijo en la parte inferior */}
      <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur-sm border-t border-slate-700 px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={`Pregunta sobre ${equipoActual.id === 'todos' ? 'cualquier equipo' : equipoActual.id}...`}
              className="flex-1 bg-slate-800 text-white rounded-xl px-4 py-3 border border-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition-colors"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-5 py-3 rounded-xl font-medium transition-colors flex items-center justify-center min-w-[52px]"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                <span>→</span>
              )}
            </button>
          </div>
          <p className="text-slate-600 text-xs text-center mt-2">
            Pulsa Enter para enviar · Basado en manuales oficiales Teledyne API
          </p>
        </div>
      </div>
    </div>
  );
}

