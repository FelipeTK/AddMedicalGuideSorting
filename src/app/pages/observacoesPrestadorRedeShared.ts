export interface Prestador {
  id: string;
  codigo: string;
  nome: string;
  enderecos: string[];
}

export interface Rede {
  id: string;
  codigo: string;
  nome: string;
}

export interface Observacao {
  id: string;
  /** Código de negócio da observação (ex.: importação CSV, grade de vínculos). */
  codigo: string;
  titulo: string;
  descricao: string;
  dataInicio: Date | null;
  dataFim: Date | null;
  ativo: boolean;
}

export interface VinculoObservacao {
  id: string;
  redeId: string | null;
  redeNome: string;
  prestadorId: string | null;
  prestadorCodigoExibicao: string;
  prestadorNomeExibicao: string;
  observacaoId: string;
  observacaoTitulo: string;
  observacaoDescricao: string;
  dataInicio: Date | null;
  dataFim: Date | null;
  endereco: string;
  ativo: boolean;
}

export interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  prestador: string;
  observacao: string;
  rede: string;
  acao: string;
}

export type ModoSelecao = "todos" | "especifico";

export const PRESTADORES_MOCK: Prestador[] = [
  {
    id: "1",
    codigo: "9750233",
    nome: "Academia de Natacao Ginastica e Danca Aquavida Ltda",
    enderecos: ["Rua das Flores, 150 - Centro", "Av. Paulista, 2500 - Bela Vista"],
  },
  {
    id: "2",
    codigo: "9750239",
    nome: "Afonso Guilherme Neiva Malta",
    enderecos: ["Rua Monte Negro, 88 - Jardim América"],
  },
  {
    id: "3",
    codigo: "9750242",
    nome: "Aldalice de Almeida Simao Morbeck",
    enderecos: ["Rua Bahia, 300 - Setor Oeste", "Rua C-14, 67 - Bueno"],
  },
  {
    id: "4",
    codigo: "9750260",
    nome: "Caroline Santos Franca",
    enderecos: ["Av. Goiás, 1200 - Centro"],
  },
];

/** Texto da observação vinculada ao prestador (exibição somente leitura na vigência TopSaude). */
export const OBSERVACAO_TEXTO_POR_PRESTADOR_ID: Record<
  string,
  { titulo: string; descricao: string }
> = {
  "1": {
    titulo: "Agendamento Prévio",
    descricao:
      "Atendimento preferencialmente com agendamento prévio. Consulte a unidade para disponibilidade de horários.",
  },
  "2": {
    titulo: "Atendimento de Urgência",
    descricao: "Atende apenas casos de urgência e emergência neste endereço.",
  },
  "3": {
    titulo: "Estacionamento Disponível",
    descricao: "Unidade com estacionamento para beneficiários. Sujeito à lotação do local.",
  },
  "4": {
    titulo: "Pagamento com Cartão",
    descricao: "Aceita cartão de crédito e débito nas unidades participantes.",
  },
};

export const REDES_MOCK: Rede[] = [
  { id: "1", codigo: "123", nome: "Rede Regional" },
  { id: "2", codigo: "124", nome: "Rede Nacional" },
  { id: "3", codigo: "125", nome: "Rede Preferencial" },
  { id: "4", codigo: "126", nome: "Rede Interior" },
];

export const OBSERVACOES_MOCK: Observacao[] = [
  {
    id: "1",
    codigo: "OBS-001",
    titulo: "Atendimento de Urgência",
    descricao: "Atendimento Urgencia e Emergencia",
    dataInicio: new Date("2026-01-01"),
    dataFim: new Date("2026-12-31"),
    ativo: true
  },
  {
    id: "2",
    codigo: "OBS-002",
    titulo: "Agendamento Prévio",
    descricao: "Atendimento com agendamento previo",
    dataInicio: new Date("2026-01-01"),
    dataFim: null,
    ativo: true
  },
  {
    id: "3",
    codigo: "OBS-003",
    titulo: "Estacionamento Disponível",
    descricao: "Unidade com estacionamento",
    dataInicio: new Date("2026-01-01"),
    dataFim: null,
    ativo: true
  },
];

export const VINCULOS_INICIAIS: VinculoObservacao[] = [
  {
    id: "123",
    redeId: null,
    redeNome: "Rede Regional",
    prestadorId: null,
    prestadorCodigoExibicao: "Todos",
    prestadorNomeExibicao: "Todos",
    observacaoId: "1",
    observacaoTitulo: "Atendimento de Urgência",
    observacaoDescricao: "Descricao aqui",
    dataInicio: new Date("2026-01-01"),
    dataFim: new Date("2026-12-31"),
    endereco: "Todos",
    ativo: true,
  },
];

export function codigoRedeDoVinculo(v: VinculoObservacao): string {
  if (v.redeId) {
    const r = REDES_MOCK.find((x) => x.id === v.redeId);
    if (r) return r.codigo;
  }
  const porNome = REDES_MOCK.find((x) => x.nome === v.redeNome);
  return porNome?.codigo ?? "-";
}

export function codigoObservacaoDoVinculo(v: VinculoObservacao): string {
  return OBSERVACOES_MOCK.find((o) => o.id === v.observacaoId)?.codigo ?? v.observacaoId;
}

/** Índice 1-based do endereço no cadastro do prestador, ou texto quando não casar. */
export function codEnderecoPrestadorDoVinculo(v: VinculoObservacao): string {
  if (v.endereco === "Todos") return "Todos";
  if (!v.prestadorId) return "-";
  const p = PRESTADORES_MOCK.find((pr) => pr.id === v.prestadorId);
  if (!p) return v.endereco;
  const idx = p.enderecos.indexOf(v.endereco);
  return idx >= 0 ? String(idx + 1) : v.endereco;
}

/** Critérios da busca principal (tela inicial), serializável para `location.state` */
export type BuscaPrestadorRedeCriterio = {
  filtrarPor: "nenhum" | "rede" | "prestador";
  modoFiltroRede: ModoSelecao;
  redeFiltroId: string | null;
  modoFiltroPrestador: ModoSelecao;
  prestadorFiltroId: string | null;
  filtroEnderecoPrestador: "todos" | string;
};

export function aplicarCriterioBusca(items: VinculoObservacao[], c: BuscaPrestadorRedeCriterio): VinculoObservacao[] {
  return items.filter((item) => {
    if (c.filtrarPor === "nenhum") return true;

    if (c.filtrarPor === "rede") {
      return c.modoFiltroRede === "todos"
        ? true
        : !!c.redeFiltroId && item.redeId === c.redeFiltroId;
    }

    if (c.modoFiltroPrestador === "todos") return true;
    if (!c.prestadorFiltroId) return false;
    if (item.prestadorId !== c.prestadorFiltroId) return false;
    if (c.filtroEnderecoPrestador === "todos") return true;
    return item.endereco === c.filtroEnderecoPrestador;
  });
}

export function formatarDataHora(data: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(data);
}
