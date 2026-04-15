import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET - Buscar histórico de mensagens do aluno logado
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ messages: [] });
    }

    // Buscar todos os tokens do usuário
    const userTokens = await prisma.userTrackingToken.findMany({
      where: { userId: user.id },
      select: { trackingToken: true },
    });

    const tokens = userTokens.map((t) => t.trackingToken);

    if (tokens.length === 0) {
      return NextResponse.json({ messages: [] });
    }

    // Buscar mensagens com esses tokens
    const messages = await prisma.anonymousMessage.findMany({
      where: {
        trackingToken: {
          in: tokens,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: { name: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar histórico' },
      { status: 500 }
    );
  }
}
