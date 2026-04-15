import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, message } = body;

    // Validação
    if (!category || !message?.trim()) {
      return NextResponse.json(
        { error: 'Categoria e mensagem são obrigatórios' },
        { status: 400 }
      );
    }

    // Gerar token de rastreio anônimo
    const trackingToken = randomBytes(16).toString('hex');

    // Buscar nome do remetente (se logado)
    let senderName: string | null = null;
    let senderUserId: string | null = null;
    try {
      const session = await getServerSession(authOptions);
      if (session?.user?.email) {
        const user = await prisma.user.findUnique({
          where: { email: session.user.email },
        });
        if (user) {
          senderName = user.name;
          senderUserId = user.id;
        }
      }
    } catch (sessionError) {
      console.error('Erro ao buscar sessão:', sessionError);
    }

    // Cria mensagem com nome do remetente
    const anonymousMessage = await prisma.anonymousMessage.create({
      data: {
        category,
        message: message.trim(),
        senderName,
        trackingToken,
      },
    });

    // Salvar token vinculado ao usuário logado (para persistir histórico)
    if (senderUserId) {
      try {
        await prisma.userTrackingToken.create({
          data: {
            userId: senderUserId,
            trackingToken,
          },
        });
      } catch (tokenError) {
        console.error('Erro ao salvar token do usuário:', tokenError);
      }
    }

    // Enviar notificação por email para gestores
    try {
      const categoryLabels: Record<string, string> = {
        MOTIVATION: 'Motivação',
        ACADEMIC_DIFFICULTIES: 'Dificuldades Acadêmicas',
        PERSONAL_PROBLEMS: 'Problemas Pessoais',
        CONFIDENCE: 'Confiança',
      };

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Nova Mensagem Anônima</h1>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Categoria:</p>
              <span style="display: inline-block; background: #dbeafe; color: #1e40af; padding: 6px 12px; border-radius: 20px; font-weight: 600; font-size: 14px;">
                ${categoryLabels[category] || category}
              </span>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Mensagem:</p>
              <p style="color: #1f2937; line-height: 1.6; margin: 0; white-space: pre-wrap;">${message}</p>
            </div>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                Recebido em ${new Date().toLocaleString('pt-BR', {
                  dateStyle: 'long',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </div>
        </div>
      `;

      const appUrl = process.env.NEXTAUTH_URL || '';
      const appName = appUrl
        ? new URL(appUrl).hostname.split('.')[0]
        : 'EduTruancy';

      await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: process.env.ABACUSAI_API_KEY,
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_NOVA_MENSAGEM_ANNIMA,
          subject: `Nova Mensagem Anônima - ${categoryLabels[category]}`,
          body: htmlBody,
          is_html: true,
          recipient_email: 'mvz1nsousa@gmail.com',
          sender_email: `noreply@${appUrl ? new URL(appUrl).hostname : 'edutruancy.com'}`,
          sender_alias: appName,
        }),
      });
    } catch (emailError) {
      console.error('Erro ao enviar email:', emailError);
      // Não bloqueia a criação da mensagem se o email falhar
    }

    return NextResponse.json(
      {
        message: 'Mensagem enviada com sucesso',
        id: anonymousMessage.id,
        trackingToken,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao criar mensagem anônima:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar mensagem' },
      { status: 500 }
    );
  }
}
