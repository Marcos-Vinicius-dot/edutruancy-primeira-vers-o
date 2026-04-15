import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userType = (session.user as any).userType;

    // Apenas gestores podem ver as mensagens
    if (userType !== 'MANAGER') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    // Buscar todas as mensagens anônimas com respostas, ordenadas por data
    const messages = await prisma.anonymousMessage.findMany({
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
    console.error('Erro ao buscar mensagens:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar mensagens' },
      { status: 500 }
    );
  }
}
