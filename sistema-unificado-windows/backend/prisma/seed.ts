import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ⚠️ Versão SQLite: enums viram strings. Mantemos constantes para evitar typos.
const Environment = { MTC: "MTC", ITC: "ITC" } as const;
const UserRole = {
  ADMIN_MASTER: "ADMIN_MASTER",
  COORDENACAO: "COORDENACAO",
  PROFESSOR: "PROFESSOR",
  FINANCEIRO: "FINANCEIRO",
  MARKETING: "MARKETING",
  SOCIAL: "SOCIAL",
  ADMINISTRATIVO: "ADMINISTRATIVO",
  CAPACITADOR: "CAPACITADOR",
} as const;
const MatriculaStatus = {
  PRE_MATRICULA: "PRE_MATRICULA",
  PENDENTE_DOCUMENTOS: "PENDENTE_DOCUMENTOS",
  ATIVA: "ATIVA",
} as const;

async function main() {
  console.log("🌱 Iniciando seed...");
  const hash = (pwd: string) => bcrypt.hash(pwd, 10);

  const adminItc = await prisma.user.upsert({
    where: { email: "admin@itc.local" },
    update: {},
    create: {
      nome: "Admin ITC",
      email: "admin@itc.local",
      senhaHash: await hash("admin123"),
      role: UserRole.ADMIN_MASTER,
      environment: Environment.ITC,
    },
  });
  const adminMtc = await prisma.user.upsert({
    where: { email: "admin@mtc.local" },
    update: {},
    create: {
      nome: "Admin MTC",
      email: "admin@mtc.local",
      senhaHash: await hash("admin123"),
      role: UserRole.ADMIN_MASTER,
      environment: Environment.MTC,
    },
  });
  const coord = await prisma.user.upsert({
    where: { email: "coord@itc.local" },
    update: {},
    create: {
      nome: "Coordenação ITC",
      email: "coord@itc.local",
      senhaHash: await hash("coord123"),
      role: UserRole.COORDENACAO,
      environment: Environment.ITC,
    },
  });
  const prof = await prisma.user.upsert({
    where: { email: "prof@itc.local" },
    update: {},
    create: {
      nome: "Professor ITC",
      email: "prof@itc.local",
      senhaHash: await hash("prof123"),
      role: UserRole.PROFESSOR,
      environment: Environment.ITC,
    },
  });

  const moduleList = [
    "matricula",
    "frequencia",
    "dashboard",
    "pendencias",
    "logs",
    "permissions",
    "materiais",
    "projetos",
    "polos",
    "turmas",
  ];

  for (const admin of [adminItc, adminMtc]) {
    for (const modulo of moduleList) {
      await prisma.permission.upsert({
        where: {
          userId_modulo_environment: {
            userId: admin.id,
            modulo,
            environment: admin.environment,
          },
        },
        update: {},
        create: {
          userId: admin.id,
          modulo,
          environment: admin.environment,
          canView: true,
          canCreate: true,
          canUpdate: true,
          canDelete: true,
        },
      });
    }
  }

  for (const modulo of ["frequencia", "matricula", "materiais", "dashboard"]) {
    await prisma.permission.upsert({
      where: {
        userId_modulo_environment: {
          userId: prof.id,
          modulo,
          environment: "ITC",
        },
      },
      update: {},
      create: {
        userId: prof.id,
        modulo,
        environment: "ITC",
        canView: true,
        canCreate: modulo !== "dashboard",
        canUpdate: modulo === "frequencia" || modulo === "matricula",
        canDelete: false,
      },
    });
  }

  for (const modulo of moduleList) {
    await prisma.permission.upsert({
      where: {
        userId_modulo_environment: {
          userId: coord.id,
          modulo,
          environment: "ITC",
        },
      },
      update: {},
      create: {
        userId: coord.id,
        modulo,
        environment: "ITC",
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
      },
    });
  }

  const poloSp = await prisma.polo.create({
    data: {
      nome: "Polo São Paulo - Centro",
      cidade: "São Paulo",
      estado: "SP",
      environment: "ITC",
    },
  });
  await prisma.polo.create({
    data: {
      nome: "Polo Rio de Janeiro",
      cidade: "Rio de Janeiro",
      estado: "RJ",
      environment: "ITC",
    },
  });

  const projetoBoxe = await prisma.projeto.create({
    data: {
      nome: "Projeto Boxe Social",
      descricao: "Formação esportiva e cidadã via boxe olímpico",
      poloId: poloSp.id,
      environment: "ITC",
    },
  });

  const turmaA = await prisma.turma.create({
    data: {
      nome: "Turma A - Iniciantes",
      codigo: "ITC-SP-2025-A",
      poloId: poloSp.id,
      projetoId: projetoBoxe.id,
      environment: "ITC",
      anoLetivo: 2025,
    },
  });
  const turmaB = await prisma.turma.create({
    data: {
      nome: "Turma B - Intermediário",
      codigo: "ITC-SP-2025-B",
      poloId: poloSp.id,
      projetoId: projetoBoxe.id,
      environment: "ITC",
      anoLetivo: 2025,
    },
  });

  const alunos = await Promise.all([
    prisma.aluno.create({
      data: {
        nome: "João Silva",
        dataNascimento: new Date("2010-03-15"),
        sexo: "M",
        poloId: poloSp.id,
        environment: "ITC",
        tokenCadastro: "token-joao-2025",
      },
    }),
    prisma.aluno.create({
      data: {
        nome: "Maria Santos",
        dataNascimento: new Date("2011-07-22"),
        sexo: "F",
        poloId: poloSp.id,
        environment: "ITC",
        tokenCadastro: "token-maria-2025",
      },
    }),
    prisma.aluno.create({
      data: {
        nome: "Pedro Oliveira",
        dataNascimento: new Date("2009-11-04"),
        sexo: "M",
        poloId: poloSp.id,
        environment: "ITC",
        tokenCadastro: "token-pedro-2025",
      },
    }),
  ]);

  await prisma.matricula.create({
    data: {
      alunoId: alunos[0].id,
      turmaId: turmaA.id,
      status: MatriculaStatus.ATIVA,
      dataAtivacao: new Date(),
      operadorId: coord.id,
      environment: "ITC",
    },
  });
  await prisma.matricula.create({
    data: {
      alunoId: alunos[1].id,
      turmaId: turmaA.id,
      status: MatriculaStatus.PENDENTE_DOCUMENTOS,
      operadorId: coord.id,
      environment: "ITC",
    },
  });
  await prisma.matricula.create({
    data: {
      alunoId: alunos[2].id,
      turmaId: turmaB.id,
      status: MatriculaStatus.PRE_MATRICULA,
      operadorId: prof.id,
      environment: "ITC",
    },
  });

  await prisma.pendencia.create({
    data: {
      titulo: "Documentos pendentes - Maria Santos",
      descricao: "Falta entrega de RG e comprovante de residência",
      modulo: "matricula",
      responsavelId: coord.id,
      environment: "ITC",
      prioridade: "ALTA",
      prazo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  await prisma.pendencia.create({
    data: {
      titulo: "Alerta de pré-evasão - Pedro Oliveira",
      descricao: "3 faltas consecutivas detectadas",
      modulo: "frequencia",
      responsavelId: coord.id,
      environment: "ITC",
      prioridade: "CRITICA",
    },
  });
  await prisma.pendencia.create({
    data: {
      titulo: "Renovação de matrícula 2025.2",
      descricao: "Início do processo de renovação",
      modulo: "matricula",
      responsavelId: adminItc.id,
      environment: "ITC",
      prioridade: "MEDIA",
    },
  });

  await prisma.material.createMany({
    data: [
      {
        titulo: "Manual do Professor ITC 2025",
        descricao: "Diretrizes pedagógicas",
        url: "/materiais/manual.pdf",
        categoria: "institucional",
        environment: "ITC",
        publicoAlvo: "professor",
      },
      {
        titulo: "Código de Conduta - Alunos",
        url: "/materiais/conduta.pdf",
        categoria: "institucional",
        environment: "ITC",
        publicoAlvo: "aluno",
      },
    ],
  });

  console.log("✅ Seed concluído!");
  console.log(`
  ┌─────────────────────────────────────────────────┐
  │ Login de teste:                                 │
  │                                                 │
  │ admin@itc.local  / admin123  → Admin ITC        │
  │ admin@mtc.local  / admin123  → Admin MTC        │
  │ coord@itc.local  / coord123  → Coordenação      │
  │ prof@itc.local   / prof123   → Professor        │
  └─────────────────────────────────────────────────┘
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
