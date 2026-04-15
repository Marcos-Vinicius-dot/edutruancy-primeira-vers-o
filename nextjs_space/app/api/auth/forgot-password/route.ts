import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 });
    }

    // Verificar se o usuário existe e é STUDENT
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.userType !== 'STUDENT') {
      // Retornar sucesso mesmo se não encontrar para não revelar se o email existe
      return NextResponse.json({ success: true, message: 'Se o email estiver cadastrado, você receberá um link de recuperação.' });
    }

    // Gerar token único
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    // Invalidar tokens anteriores do mesmo email
    await prisma.passwordReset.updateMany({
      where: { email, used: false },
      data: { used: true },
    });

    // Criar novo token
    await prisma.passwordReset.create({
      data: { email, token, expiresAt },
    });

    // Montar link de redefinição
    const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const resetLink = `${appUrl}/redefinir-senha?token=${token}`;

    // Enviar email
    const appName = 'EduTruancy';
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #3B82F6; margin: 0;">🎓 EduTruancy</h1>
          <p style="color: #666; margin-top: 5px;">Recuperação de Senha</p>
        </div>
        <div style="background: #f9fafb; padding: 25px; border-radius: 12px; border: 1px solid #e5e7eb;">
          <h2 style="color: #333; margin-top: 0;">Olá, ${user.name}!</h2>
          <p style="color: #555; line-height: 1.6;">Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha:</p>
          <div style="text-align: center; margin: 25px 0;">
            <a href="${resetLink}" style="display: inline-block; background: #3B82F6; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">Redefinir Minha Senha</a>
          </div>
          <p style="color: #888; font-size: 13px;">Este link expira em <strong>1 hora</strong>.</p>
          <p style="color: #888; font-size: 13px;">Se você não solicitou a recuperação de senha, ignore este email.</p>
        </div>
        <p style="color: #aaa; font-size: 11px; text-align: center; margin-top: 20px;">Plataforma de prevenção à evasão escolar</p>
      </div>
    `;

    try {
      let senderEmail = 'noreply@mail.abacusai.app';
      try {
        senderEmail = `noreply@${new URL(appUrl).hostname}`;
      } catch {}

      const emailResponse = await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: process.env.ABACUSAI_API_KEY,
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_RECUPERAO_DE_SENHA,
          subject: 'Recuperação de Senha - EduTruancy',
          body: htmlBody,
          is_html: true,
          recipient_email: email,
          sender_email: senderEmail,
          sender_alias: appName,
        }),
      });

      const emailResult = await emailResponse.json();
      if (!emailResult.success && !emailResult.notification_disabled) {
        console.error('Erro ao enviar email de recuperação:', emailResult);
      }
    } catch (emailError) {
      console.error('Erro ao enviar email:', emailError);
    }

    return NextResponse.json({ success: true, message: 'Se o email estiver cadastrado, você receberá um link de recuperação.' });
  } catch (error) {
    console.error('Erro na recuperação de senha:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}
