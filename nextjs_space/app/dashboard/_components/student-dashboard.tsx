'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  GraduationCap,
  Send,
  Loader2,
  LogOut,
  Heart,
  Shield,
  MessageCircle,
  History,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface StudentDashboardProps {
  user: any;
}

interface ReplyData {
  id: string;
  content: string;
  createdAt: string;
  author: { name: string };
}

interface HistoryMessage {
  id: string;
  category: string;
  message: string;
  createdAt: string;
  replies: ReplyData[];
}

const categoryLabels: Record<string, string> = {
  MOTIVATION: '🎯 Motivação',
  ACADEMIC_DIFFICULTIES: '📚 Dificuldades Acadêmicas',
  PERSONAL_PROBLEMS: '👥 Problemas Pessoais',
  CONFIDENCE: '💪 Confiança',
};

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');
  const [historyMessages, setHistoryMessages] = useState<HistoryMessage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [expandedMsg, setExpandedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/messages/history');
      const data = await res.json();
      setHistoryMessages(data.messages || []);
    } catch (err) {
      console.error('Erro ao buscar histórico:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!category || !message.trim()) {
      setError('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/messages/anonymous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, message }),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar mensagem');
      }

      setSuccess(true);
      setCategory('');
      setMessage('');
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">EduTruancy</h1>
              <p className="text-xs text-gray-600">Bem-vindo, {user?.name}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-gray-900">
            Sua voz é importante
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Este é um espaço seguro e <strong>totalmente anônimo</strong> para você
            compartilhar seus sentimentos, dificuldades ou preocupações sobre seus
            estudos.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-white rounded-xl p-1.5 shadow-sm border border-gray-200">
          <button
            onClick={() => setActiveTab('form')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'form'
                ? 'bg-primary text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Send className="w-4 h-4" />
            Nova Mensagem
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'history'
                ? 'bg-primary text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <History className="w-4 h-4" />
            Minhas Conversas
          </button>
        </div>

        {activeTab === 'form' ? (
          <>
            {/* Info Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-blue-200 bg-blue-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        100% Anônimo
                      </h3>
                      <p className="text-sm text-gray-600">
                        Sua identidade nunca será revelada
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Heart className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Espaço Seguro
                      </h3>
                      <p className="text-sm text-gray-600">
                        Sem julgamentos, apenas acolhimento
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Sua Voz Importa
                      </h3>
                      <p className="text-sm text-gray-600">
                        Ajude-nos a melhorar sua experiência
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Message Form */}
            <Card className="shadow-lg border-gray-200">
              <CardHeader>
                <CardTitle>Compartilhe suas preocupações</CardTitle>
                <CardDescription>
                  Escolha uma categoria e descreva o que você está sentindo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      ✅ Mensagem enviada com sucesso! Você pode acompanhar a resposta na aba &quot;Minhas Conversas&quot;.
                    </div>
                  )}

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MOTIVATION">🎯 Motivação</SelectItem>
                        <SelectItem value="ACADEMIC_DIFFICULTIES">📚 Dificuldades Acadêmicas</SelectItem>
                        <SelectItem value="PERSONAL_PROBLEMS">👥 Problemas Pessoais</SelectItem>
                        <SelectItem value="CONFIDENCE">💪 Confiança</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Sua Mensagem</Label>
                    <Textarea
                      id="message"
                      placeholder="Escreva aqui o que você gostaria de compartilhar... Lembre-se: esta mensagem é totalmente anônima."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={6}
                      className="resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-base"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2" />
                        Enviar Mensagem Anônima
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </>
        ) : (
          /* History Tab */
          <Card className="shadow-lg border-gray-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                <CardTitle>Minhas Conversas</CardTitle>
              </div>
              <CardDescription>
                Acompanhe as respostas dos gestores às suas mensagens anônimas
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
                  <p className="text-gray-500">Carregando histórico...</p>
                </div>
              ) : historyMessages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium mb-1">Nenhuma conversa ainda</p>
                  <p className="text-sm">
                    Envie uma mensagem na aba &quot;Nova Mensagem&quot; para começar uma conversa.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {historyMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="border border-gray-200 rounded-xl overflow-hidden"
                    >
                      {/* Message Header */}
                      <button
                        onClick={() =>
                          setExpandedMsg(expandedMsg === msg.id ? null : msg.id)
                        }
                        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                            {categoryLabels[msg.category]}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(
                              new Date(msg.createdAt),
                              "d/MM/yyyy 'às' HH:mm",
                              { locale: ptBR }
                            )}
                          </span>
                          {msg.replies.length > 0 && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              {msg.replies.length} resposta(s)
                            </span>
                          )}
                        </div>
                        {expandedMsg === msg.id ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </button>

                      {/* Expanded Content */}
                      {expandedMsg === msg.id && (
                        <div className="px-4 pb-4 border-t border-gray-100">
                          {/* Original Message */}
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs font-semibold text-gray-500 mb-1">
                              Sua mensagem:
                            </p>
                            <p className="text-gray-700 text-sm whitespace-pre-wrap">
                              {msg.message}
                            </p>
                          </div>

                          {/* Replies */}
                          {msg.replies.length > 0 ? (
                            <div className="mt-3 space-y-2">
                              <p className="text-xs font-semibold text-gray-500">
                                Respostas dos gestores:
                              </p>
                              {msg.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className="ml-4 p-3 bg-blue-50 border border-blue-100 rounded-lg"
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold text-blue-700">
                                      {reply.author.name}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                      {format(
                                        new Date(reply.createdAt),
                                        "d/MM/yyyy 'às' HH:mm",
                                        { locale: ptBR }
                                      )}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                    {reply.content}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-center">
                              <p className="text-sm text-yellow-700">
                                ⏳ Aguardando resposta dos gestores...
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer Note */}
        <div className="text-center text-sm text-gray-500">
          <p>
            🔒 Suas mensagens são completamente anônimas e ajudam os gestores a
            entenderem melhor as necessidades da comunidade estudantil.
          </p>
        </div>
      </main>
    </div>
  );
}
