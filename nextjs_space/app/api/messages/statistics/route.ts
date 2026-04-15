import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Palavras comuns em português para filtrar
const STOP_WORDS = new Set([
  'a', 'o', 'e', 'de', 'da', 'do', 'em', 'um', 'uma', 'os', 'as', 'dos', 'das',
  'para', 'com', 'por', 'que', 'não', 'mas', 'mais', 'muito', 'já', 'se', 'são',
  'foi', 'ser', 'ter', 'está', 'estou', 'estar', 'como', 'no', 'na', 'nos', 'nas',
  'ao', 'à', 'aos', 'às', 'pela', 'pelo', 'pelas', 'pelos', 'este', 'esta',
  'isto', 'esse', 'essa', 'isso', 'aquele', 'aquela', 'aquilo', 'meu', 'minha',
  'seu', 'sua', 'nosso', 'nossa', 'ou', 'nem', 'até', 'quando', 'onde', 'porque',
  'quê', 'qual', 'quais', 'quanto', 'quanta', 'quantos', 'quantas', 'também',
  'assim', 'depois', 'antes', 'sobre', 'entre', 'sem', 'sob', 'vez', 'vezes',
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zà-ÿ\s]/g, '') // Remove pontuação
    .split(/\s+/)
    .filter((word) => word.length > 3 && !STOP_WORDS.has(word));
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userType = (session.user as any).userType;

    // Apenas gestores podem ver estatísticas
    if (userType !== 'MANAGER') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    // Buscar todas as mensagens
    const messages = await prisma.anonymousMessage.findMany();

    // Calcular estatísticas
    const total = messages.length;

    const byCategory: Record<string, number> = {};
    const keywordCounts: Record<string, number> = {};

    messages.forEach((msg) => {
      // Contar por categoria
      byCategory[msg.category] = (byCategory[msg.category] || 0) + 1;

      // Extrair palavras-chave
      const keywords = extractKeywords(msg.message);
      keywords.forEach((word) => {
        keywordCounts[word] = (keywordCounts[word] || 0) + 1;
      });
    });

    // Top 10 palavras-chave mais frequentes
    const topKeywords = Object.entries(keywordCounts)
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return NextResponse.json({
      total,
      byCategory,
      topKeywords,
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar estatísticas' },
      { status: 500 }
    );
  }
}
