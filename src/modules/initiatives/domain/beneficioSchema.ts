import { z } from "zod";

// Schema padrão para inferir e converter os dados de um benefício a partir do registro de origem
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

// Aceita números decimais com ponto, como nos exemplos.
// Não converte string vazia em zero.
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

const inteiroNaoNegativoOpcionalSchema = numeroOpcionalSchema.pipe(
  z.union([z.number().int().min(0), z.null()]),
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

// Converte DD/MM/AAAA para AAAA-MM-DD.
const dataBrasileiraPreenchidaSchema = z
  .string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/, {
    message: "A data deve estar no formato DD/MM/AAAA.",
  })
  .refine(
    (valor) => {
      const [dia, mes, ano] = valor.split("/").map(Number);

      return dataCalendarioValida(dia, mes, ano);
    },
    {
      message: "A data informada não é válida.",
    },
  )
  .transform((valor) => {
    const [dia, mes, ano] = valor.split("/");

    return `${ano}-${mes}-${dia}`;
  });

const dataOpcionalSchema = textoOpcionalSchema.pipe(
  z.union([dataBrasileiraPreenchidaSchema, z.null()]),
);

// -----------------------------------------------------------------------------
// Categorias observadas nos dados
// -----------------------------------------------------------------------------

export const estadoBeneficioSchema = z.enum([
  "Aguardando Entrega",
  "Em planejamento",
  "Monitoramento",
  "Valor Realizado",
]);

export const contribuicaoSchema = z.enum([
  "Direta",
  "Habilitadora",
]);

export const dimensaoSchema = z.enum([
  "Produtividade",
  "Financeiro",
  "Estrategico",
]);

export const direcaoSchema = z.enum([
  "Aumentar",
  "Reduzir",
]);

export const frequenciaMedicaoSchema = z.enum([
  "Mensal",
  "Pontual",
  "Unica",
]);

export const tipoValorSchema = z.enum([
  "Redução de esforço",
  "Aumento de throughput",
  "Receita protegida",
  "Capacidade organizacional",
  "Previsibilidade",
  "Resiliência",
  "Qualidade da decisão",
  "Redução de custos",
]);

// -----------------------------------------------------------------------------
// Schema de benefício
// -----------------------------------------------------------------------------

export const beneficioSchema = z.object({
  ID: idSchema,

  Título: textoObrigatorioSchema,

  Estado: estadoBeneficioSchema,

  "Alavanca Financeira": textoOpcionalSchema,

  "Baseline Operacional": numeroOpcionalSchema,

  Comentario: textoOpcionalSchema,

  "Confiabilidade da Fonte": textoOpcionalSchema,

  Contribuição: textoOpcionalSchema.pipe(contribuicaoSchema.nullable()),

  "Custo Recorrente Mensal": numeroNaoNegativoOpcionalSchema,

  "Data da Referência": dataOpcionalSchema,

  "Data Limite": dataOpcionalSchema,

  Dimensão: textoOpcionalSchema.pipe(dimensaoSchema.nullable()),

  Direção: textoOpcionalSchema.pipe(direcaoSchema.nullable()),

  "Evidência da Monetização": textoOpcionalSchema,

  "Fonte da Referência": textoOpcionalSchema,

  "Fonte de Dados": textoOpcionalSchema,

  "Frequencia de Medição": textoOpcionalSchema.pipe(
    frequenciaMedicaoSchema.nullable(),
  ),

  "Horas Mensais de Referência": numeroNaoNegativoOpcionalSchema,

  "Horizonte de Monetização": textoOpcionalSchema,

  "Investimento Inicial": numeroNaoNegativoOpcionalSchema,

  KPI_Indicador: textoOpcionalSchema,

  "Localidade da Referência": textoOpcionalSchema,

  "Mecanismo de Captura": textoOpcionalSchema,

  "Meta de Valor": numeroOpcionalSchema,

  "Meta Operacional": numeroOpcionalSchema,

  "Método de Monetização": textoOpcionalSchema,

  "Nível de Confiança": textoOpcionalSchema,

  "Owner do Beneficio": textoOpcionalSchema,

  "Perfil de Referência": textoOpcionalSchema,

  "Premissas da Monetização": textoOpcionalSchema,

  "Quantidade de Observações": inteiroNaoNegativoOpcionalSchema,

  "Senioridade de Referência": textoOpcionalSchema,

  Tempo_Médio_Unitário_min: numeroNaoNegativoOpcionalSchema,

  "Tipo de Valor": textoOpcionalSchema.pipe(tipoValorSchema.nullable()),

  "Tipo de Valor Econômico": textoOpcionalSchema,

  "Unidade Operacional": textoOpcionalSchema,

  "Valor Base": numeroOpcionalSchema,

  "Valor Máximo da Faixa": numeroOpcionalSchema,

  "Valor Mensal de Referência": numeroNaoNegativoOpcionalSchema,

  "Valor Mínimo da Faixa": numeroOpcionalSchema,

  "Valor Operacional Realizado": numeroOpcionalSchema,

  "Valor Realizado": numeroOpcionalSchema,

  "Volume Impactado no Período": numeroNaoNegativoOpcionalSchema,
});

// -----------------------------------------------------------------------------
// Schema da lista e tipos
// -----------------------------------------------------------------------------

export const listaBeneficiosSchema = z.array(beneficioSchema);

export type BeneficioEntrada = z.input<typeof beneficioSchema>;
export type Beneficio = z.output<typeof beneficioSchema>;

export type ListaBeneficiosEntrada = z.input<typeof listaBeneficiosSchema>;
export type ListaBeneficios = z.output<typeof listaBeneficiosSchema>;
