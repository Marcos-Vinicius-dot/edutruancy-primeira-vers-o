'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  GraduationCap,
  LogOut,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Filter,
  Loader2,
  Reply,
  Trash2,
  Send,
  X,
  MessageCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ManagerDashboardProps {
  user: any;
}

interface ReplyData {
  id: string;
  content: string;
  createdAt: string;
  author: { name: string };
}

interface Message {
  id: string;
  category: string;
  message: string;
  senderName: string | null;
  createdAt: string;
  replies: ReplyData[];
}

interface Statistics {
  total: number;
  byCategory: Record<string, number>;
  topKeywords: Array<{ word: string; count: number }>;
}

const categoryLabels: Record<string, string> = {
  MOTIVATION: '🎯 Motivação',
  ACADEMIC_DIFFICULTIES: '📚 Dificuldades Acadêmicas',
  PERSONAL_PROBLEMS: '👥 Problemas Pessoais',
  CONFIDENCE: '💪 Confiança',
};

export default function ManagerDashboard({ user }: ManagerDashboardProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<Message[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (filterCategory === 'ALL') {
      setFilteredMessages(messages);
    } else {
      setFilteredMessages(
        messages.filter((msg) => msg.category === filterCategory)
      );
    }
  }, [filterCategory, messages]);

  const fetchData = async () => {
    try {
      const [messagesRes, statsRes] = await Promise.all([
        fetch('/api/messages/list'),
        fetch('/api/messages/statistics'),
      ]);

      const messagesData = await messagesRes.json();
      const statsData = await statsRes.json();

      setMessages(messagesData?.messages || []);
      setFilteredMessages(messagesData?.messages || []);
      setStatistics(statsData);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (messageId: string) => {
    if (!replyContent.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/messages/${messageId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      });
      if (res.ok) {
        setReplyContent('');
        setReplyingTo(null);
        await fetchData();
      } else {
        const data = await res.json();
        alert(data.error || 'Erro ao enviar resposta');
      }
    } catch (error) {
      console.error('Erro ao enviar resposta:', error);
      alert('Erro ao enviar resposta');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!confirm('Tem certeza que deseja apagar esta mensagem? Esta ação não pode ser desfeita.')) return;
    setDeletingId(messageId);
    try {
      const res = await fetch(`/api/messages/${messageId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await fetchData();
      } else {
        const data = await res.json();
        alert(data.error || 'Erro ao apagar mensagem');
      }
    } catch (error) {
      console.error('Erro ao apagar mensagem:', error);
      alert('Erro ao apagar mensagem');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">EduTruancy</h1>
              <p className="text-xs text-gray-600">Painel de Gestão</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-700">Olá, {user?.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/login' })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Statistics Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Mensagens</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {statistics?.total || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {Object.entries(categoryLabels).map(([key, label]) => {
            const count = statistics?.byCategory?.[key] || 0;
            const colors = {
              MOTIVATION: 'bg-purple-100 text-purple-600',
              ACADEMIC_DIFFICULTIES: 'bg-orange-100 text-orange-600',
              PERSONAL_PROBLEMS: 'bg-pink-100 text-pink-600',
              CONFIDENCE: 'bg-green-100 text-green-600',
            };

            return (
              <Card key={key} className="shadow-md">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{label}</p>
                      <p className="text-3xl font-bold text-gray-900">{count}</p>
                    </div>
                    <div
                      className={`w-12 h-12 ${colors[key as keyof typeof colors]} rounded-xl flex items-center justify-center`}
                    >
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Keywords Analysis */}
        {statistics?.topKeywords && statistics.topKeywords.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                <CardTitle>Palavras-chave Mais Frequentes</CardTitle>
              </div>
              <CardDescription>
                Análise das palavras mais mencionadas nas mensagens
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {statistics.topKeywords.map((keyword, index) => (
                  <div
                    key={index}
                    className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-full flex items-center gap-2"
                  >
                    <span className="font-semibold text-blue-900">
                      {keyword.word}
                    </span>
                    <span className="text-sm text-blue-600">({keyword.count})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Messages List */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <CardTitle>Mensagens dos Alunos</CardTitle>
                </div>
                <CardDescription>
                  {filteredMessages.length} mensagem(ns) encontrada(s)
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[220px]">
                    <SelectValue placeholder="Filtrar por categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas as categorias</SelectItem>
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredMessages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>Nenhuma mensagem encontrada</p>
                </div>
              ) : (
                filteredMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                          {categoryLabels[msg.category]}
                        </span>
                        {msg.senderName && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded-full">
                            👤 {msg.senderName}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                        {format(
                          new Date(msg.createdAt),
                          "d 'de' MMMM 'de' yyyy 'às' HH:mm",
                          { locale: ptBR }
                        )}
                      </span>
                    </div>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-3">
                      {msg.message}
                    </p>

                    {/* Respostas existentes */}
                    {msg.replies && msg.replies.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">
                        <p className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          Respostas ({msg.replies.length})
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
                    )}

                    {/* Formulário de resposta */}
                    {replyingTo === msg.id && (
                      <div className="mt-3 border-t border-gray-100 pt-3">
                        <Textarea
                          placeholder="Escreva sua resposta..."
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          className="mb-2 min-h-[80px]"
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyContent('');
                            }}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleReply(msg.id)}
                            disabled={sendingReply || !replyContent.trim()}
                          >
                            {sendingReply ? (
                              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4 mr-1" />
                            )}
                            Enviar
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Botões de ação */}
                    <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setReplyingTo(replyingTo === msg.id ? null : msg.id);
                          setReplyContent('');
                        }}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Reply className="w-4 h-4 mr-1" />
                        Responder
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(msg.id)}
                        disabled={deletingId === msg.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {deletingId === msg.id ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4 mr-1" />
                        )}
                        Apagar
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
