import { z } from "zod";

// Schema padrão para inferir e converter os dados de uma iniciativa a partir do registro de origem
// (valores em texto, como vêm de planilha/exportação). Os nomes das chaves seguem o cabeçalho original.

// -----------------------------------------------------------------------------
// Textos
// -----------------------------------------------------------------------------

const textoObrigatorioSchema = z.string().trim().min(1, {
  message: "O campo é obrigatório.",
});

const textoOpcionalSchema = z
  .string()
  .trim()
  .transform((valor) => (valor === "" ? null : valor));

const idSchema = z.string().trim().regex(/^\d+$/, {
  message: "O ID deve conter apenas dígitos.",
});

// -----------------------------------------------------------------------------
// Números
// -----------------------------------------------------------------------------

const numeroDecimalTextoSchema = z
  .string()
  .regex(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/, {
    message: "Informe um número válido usando ponto como separador decimal.",
  })
  .transform(Number)
  .pipe(z.number());

const numeroOpcionalSchema = textoOpcionalSchema.pipe(
  z.union([numeroDecimalTextoSchema, z.null()]),
);

const numeroNaoNegativoOpcionalSchema = numeroOpcionalSchema.pipe(
  z.union([z.number().min(0), z.null()]),
);

const inteiroNaoNegativoSchema = z
  .string()
  .trim()
  .pipe(numeroDecimalTextoSchema)
  .pipe(z.number().int().min(0));

// Hipótese: os cinco critérios de avaliação utilizam escala inteira de 1 a 5.
const criterioAvaliacaoSchema = numeroOpcionalSchema.pipe(
  z.union([z.number().int().min(1).max(5), z.null()]),
);

// -----------------------------------------------------------------------------
// Datas
// -----------------------------------------------------------------------------

function dataCalendarioValida(
  dia: number,
  mes: number,
  ano: number,
): boolean {
  if (ano < 1 || mes < 1 || mes > 12 || dia < 1) {
    return false;
  }

  const bissexto =
    ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);

  const diasPorMes = [
    31,
    bissexto ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return dia <= diasPorMes[mes - 1];
}

// Converte DD/MM/AAAA para AAAA-MM-DD sem introduzir fuso horário.
const dataBrasileiraPreenchidaSchema = z
  .string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/, {
    message: "A data deve estar no formato DD/MM/AAAA.",
  })
  .refine((valor) => {
    const [dia, mes, ano] = valor.split("/").map(Number);

    return dataCalendarioValida(dia, mes, ano);
  }, {
    message: "A data informada não é válida.",
  })
  .transform((valor) => {
    const [dia, mes, ano] = valor.split("/");

    return `${ano}-${mes}-${dia}`;
  });

const dataOpcionalSchema = textoOpcionalSchema.pipe(
  z.union([dataBrasileiraPreenchidaSchema, z.null()]),
);

// -----------------------------------------------------------------------------
// Lista de capacidades
// -----------------------------------------------------------------------------

const capacidadesTecnologicasSchema = z.string().transform((valor) =>
  valor
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0),
);

// -----------------------------------------------------------------------------
// Categorias observadas nos dados
// -----------------------------------------------------------------------------

export const estadoSchema = z.enum([
  "Nova",
  "Em qualificação",
  "Em execução",
  "Medir Valor",
]);

export const prioridadeSchema = z.enum([
  "Média",
  "Alta",
  "Muito Alta",
]);

export const rotaExecucaoSchema = z.enum([
  "Célula de Execução",
  "Quick Delivery",
]);

export const statusAvaliacaoSchema = z.enum([
  "Completa",
  "Incompleta",
]);

export const tipoIniciativaSchema = z.enum([
  "Jornada",
  "Stand Alone",
]);

// -----------------------------------------------------------------------------
// Schema da iniciativa
// -----------------------------------------------------------------------------

export const iniciativaSchema = z.object({
  ID: idSchema,

  Título: textoObrigatorioSchema,

  Estado: estadoSchema,

  Beneficios: inteiroNaoNegativoSchema,

  "Area de Negocio": textoOpcionalSchema,

  "Capacidade Tecnologica": capacidadesTecnologicasSchema,

  "Causa Raiz": textoOpcionalSchema,

  "Célula Responsável": textoOpcionalSchema,

  "Classificação de Prioridade": textoOpcionalSchema.pipe(
    prioridadeSchema.nullable(),
  ),

  Complexidade_Esforço: criterioAvaliacaoSchema,

  "Data da Solicitacao": dataOpcionalSchema,

  "Data de Inicio": dataOpcionalSchema,

  "Impacto Atual": textoOpcionalSchema,

  "Mensagem da Avaliação": textoOpcionalSchema,

  // Pressupõe valor decimal não negativo com ponto como separador.
  "Orcamento Estimado": numeroNaoNegativoOpcionalSchema,

  "Potencial de Automação": criterioAvaliacaoSchema,

  "Prazo de Entrega": dataOpcionalSchema,

  "Prazo Desejado": dataOpcionalSchema,

  "Prazo Realizado": dataOpcionalSchema,

  "Processo de Origem": textoOpcionalSchema,

  "Rota de Execução": textoOpcionalSchema.pipe(
    rotaExecucaoSchema.nullable(),
  ),

  Score: numeroNaoNegativoOpcionalSchema,

  Sponsor: textoOpcionalSchema,

  "Status da Avaliação": statusAvaliacaoSchema,

  "Tipo de Iniciativa": textoOpcionalSchema.pipe(
    tipoIniciativaSchema.nullable(),
  ),

  Urgência: criterioAvaliacaoSchema,

  "Valor Estratégico": criterioAvaliacaoSchema,

  "Valor para o Negócio": criterioAvaliacaoSchema,
});

// -----------------------------------------------------------------------------
// Schema da lista e tipos
// -----------------------------------------------------------------------------

export const listaIniciativasSchema = z.array(iniciativaSchema);

export type IniciativaEntrada = z.input<typeof iniciativaSchema>;
export type Iniciativa = z.output<typeof iniciativaSchema>;

export type ListaIniciativasEntrada = z.input<typeof listaIniciativasSchema>;
export type ListaIniciativas = z.output<typeof listaIniciativasSchema>;
