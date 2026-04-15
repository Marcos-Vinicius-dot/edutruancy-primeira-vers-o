import { PrismaClient, UserType, MessageCategory } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Hash da senha padrão
  const hashedPassword = await bcrypt.hash('gestor321', 10);
  const hashedPasswordStudent = await bcrypt.hash('aluno123', 10);

  // Criar usuário gestor padrão (único gestor do sistema)
  await prisma.user.upsert({
    where: { email: 'gestoredutruancy@gmail.com' },
    update: {},
    create: {
      email: 'gestoredutruancy@gmail.com',
      password: hashedPassword,
      name: 'Gestor EduTruancy',
      userType: UserType.MANAGER,
    },
  });
  console.log('✅ Usuário gestor criado: gestoredutruancy@gmail.com / gestor321');

  // Criar usuário aluno para testes
  await prisma.user.upsert({
    where: { email: 'aluno@teste.com' },
    update: {},
    create: {
      email: 'aluno@teste.com',
      password: hashedPasswordStudent,
      name: 'Aluno Teste',
      userType: UserType.STUDENT,
    },
  });
  console.log('✅ Usuário aluno criado: aluno@teste.com / aluno123');

  // Criar mensagens anônimas de exemplo
  const sampleMessages = [
    {
      category: MessageCategory.MOTIVATION,
      message: 'Estou perdendo a motivação para estudar. As aulas parecem não fazer sentido e não vejo aplicação prática do que aprendo.',
    },
    {
      category: MessageCategory.ACADEMIC_DIFFICULTIES,
      message: 'Tenho muita dificuldade em matemática. Não consigo acompanhar o ritmo da turma e fico com vergonha de pedir ajuda.',
    },
    {
      category: MessageCategory.PERSONAL_PROBLEMS,
      message: 'Minha família está passando por dificuldades financeiras. Às vezes preciso faltar para ajudar em casa.',
    },
    {
      category: MessageCategory.CONFIDENCE,
      message: 'Sinto que não sou bom o suficiente. Todos parecem entender melhor que eu e me sinto incapaz.',
    },
    {
      category: MessageCategory.MOTIVATION,
      message: 'Não sei qual carreira seguir. Isso me desmotiva a continuar estudando sem um objetivo claro.',
    },
    {
      category: MessageCategory.ACADEMIC_DIFFICULTIES,
      message: 'Tenho dificuldade em me concentrar durante as aulas online. O ambiente em casa não ajuda.',
    },
  ];

  for (const msg of sampleMessages) {
    await prisma.anonymousMessage.create({
      data: msg,
    });
  }
  console.log(`✅ ${sampleMessages.length} mensagens anônimas de exemplo criadas`);

  console.log('🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
