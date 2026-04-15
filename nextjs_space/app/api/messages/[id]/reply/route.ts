import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// POST - Responder a uma mensagem anônima (somente gestores)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userType = (session.user as any).userType;
    if (userType !== 'MANAGER') {
      return NextResponse.json(
        { error: 'Apenas gestores podem responder mensagens' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'O conteúdo da resposta é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se a mensagem existe
    const message = await prisma.anonymousMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Mensagem não encontrada' },
        { status: 404 }
      );
    }

    // Buscar o usuário pelo email da sessão
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    // Criar a resposta
    const reply = await prisma.messageReply.create({
      data: {
        content: content.trim(),
        authorId: user.id,
        messageId: id,
      },
      include: {
        author: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: 'Resposta enviada com sucesso', reply },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao responder mensagem:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar resposta' },
      { status: 500 }
    );
  }
}
