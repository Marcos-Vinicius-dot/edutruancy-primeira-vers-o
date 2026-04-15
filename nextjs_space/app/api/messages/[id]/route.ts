import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// DELETE - Apagar mensagem anônima (somente gestores)
export async function DELETE(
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
        { error: 'Apenas gestores podem apagar mensagens' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Verificar se a mensagem existe (incluindo trackingToken para limpeza)
    const message = await prisma.anonymousMessage.findUnique({
      where: { id },
      select: { id: true, trackingToken: true },
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Mensagem não encontrada' },
        { status: 404 }
      );
    }

    // Apagar o token de rastreio vinculado (se existir)
    if (message.trackingToken) {
      await prisma.userTrackingToken.deleteMany({
        where: { trackingToken: message.trackingToken },
      });
    }

    // Apagar mensagem (replies são deletadas em cascata)
    await prisma.anonymousMessage.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Mensagem apagada com sucesso' });
  } catch (error) {
    console.error('Erro ao apagar mensagem:', error);
    return NextResponse.json(
      { error: 'Erro ao apagar mensagem' },
      { status: 500 }
    );
  }
}
