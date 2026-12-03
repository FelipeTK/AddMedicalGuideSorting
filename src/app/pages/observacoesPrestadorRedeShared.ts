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

export type CriticidadeObservacao = "baixa" | "media" | "alta";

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
  /** Título informado no fluxo de cadastro Guia Médico (contexto prestador). */
  tituloGuiaMedico?: string;
  /** Vínculo sem observação do catálogo Guia Médico (somente contexto prestador / vigência). */
  semObservacaoGuiaMedico?: boolean;
  /** Texto da observação do prestador editado no vínculo (substitui o texto padrão do cadastro). */
  observacaoPrestadorDescricao?: string;
  /** Vigência da observação do Guia Médico (quando houver). */
  dataInicioObservacaoGuiaMedico?: Date | null;
  dataFimObservacaoGuiaMedico?: Date | null;
  /** Vigência da observação do prestador. */
  dataInicioObservacaoPrestador?: Date | null;
  dataFimObservacaoPrestador?: Date | null;
  /** Criticidade do vínculo (baixa, média ou alta). */
  criticidade?: CriticidadeObservacao;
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
    id: "5",
    codigo: "97508121",
    nome: "Hospital Paulistano",
    enderecos: [
      "Rua Martiniano de carvalho, 741 – Bela Vista - São Paulo/SP - CEP 01.321-001",
    ],
  },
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
  "5": {
    titulo: "Reestruturação rede Totalcare — Hospital Paulistano",
    descricao:
      "Devido ao processo de reestruturação e reformulação da rede totalcare, informamos que a partir de 06/06/2025 a unidade: AMICO SAUDE LTDA – HOSPITAL PAULISTANO – CNPJ: 51.722.957/0157-08,  localizado na Rua Martiniano de carvalho, 741 – Bela Vista- São Paulo/SP - CEP 01.321-001, encerrará a especialidade/serviços de: Hemodinâmica e Cardiologia Intervencionista.",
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
    titulo: "Mudança de endereço",
    descricao: "Informação sobre mudança de endereço do prestador",
    dataInicio: new Date("2026-01-01"),
    dataFim: null,
    ativo: true
  },
];

export const VINCULOS_INICIAIS: VinculoObservacao[] = [];

export function codigoRedeDoVinculo(v: VinculoObservacao): string {
  if (v.redeId) {
    const r = REDES_MOCK.find((x) => x.id === v.redeId);
    if (r) return r.codigo;
  }
  const porNome = REDES_MOCK.find((x) => x.nome === v.redeNome);
  return porNome?.codigo ?? "-";
}

export function codigoObservacaoDoVinculo(v: VinculoObservacao): string {
  if (v.semObservacaoGuiaMedico || !v.observacaoId?.trim()) return "-";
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

export function vinculoSemObservacaoGm(v: VinculoObservacao): boolean {
  return v.semObservacaoGuiaMedico === true || !v.observacaoId?.trim();
}

export function tituloContextoPrestadorNaGrade(v: VinculoObservacao): string {
  const t = v.tituloGuiaMedico?.trim();
  return t || "—";
}

export function observacaoGuiaMedicoNaGrade(v: VinculoObservacao): string {
  if (vinculoSemObservacaoGm(v)) return "—";
  const d = v.observacaoDescricao?.trim();
  if (d) return d.length > 160 ? `${d.slice(0, 157)}…` : d;
  return v.observacaoTitulo?.trim() || "—";
}

export function textoObservacaoPrestadorDoVinculo(v: VinculoObservacao): string {
  const custom = v.observacaoPrestadorDescricao?.trim();
  if (custom) return custom;
  if (!v.prestadorId) return "—";
  const o = OBSERVACAO_TEXTO_POR_PRESTADOR_ID[v.prestadorId];
  if (!o) return "—";
  return o.descricao.trim();
}

/** Texto da observação do prestador para busca (título + descrição). */
export function textoBuscaObservacaoPrestador(v: VinculoObservacao): string {
  const custom = v.observacaoPrestadorDescricao?.trim();
  if (custom) return custom;
  if (!v.prestadorId) return "";
  const o = OBSERVACAO_TEXTO_POR_PRESTADOR_ID[v.prestadorId];
  return o ? `${o.titulo} ${o.descricao}` : "";
}

export function formatarDataPtBr(d: Date | null | undefined): string {
  return d ? new Intl.DateTimeFormat("pt-BR").format(d) : "-";
}

export function dataInicioGuiaMedicoExibicao(v: VinculoObservacao): Date | null {
  if (vinculoSemObservacaoGm(v)) return null;
  return v.dataInicioObservacaoGuiaMedico ?? v.dataInicio;
}

export function dataFimGuiaMedicoExibicao(v: VinculoObservacao): Date | null {
  if (vinculoSemObservacaoGm(v)) return null;
  return v.dataFimObservacaoGuiaMedico ?? v.dataFim;
}

export function dataInicioPrestadorExibicao(v: VinculoObservacao): Date | null {
  if (v.dataInicioObservacaoPrestador != null) return v.dataInicioObservacaoPrestador;
  if (vinculoSemObservacaoGm(v)) return v.dataInicio;
  return null;
}

export function dataFimPrestadorExibicao(v: VinculoObservacao): Date | null {
  if (v.dataFimObservacaoPrestador != null) return v.dataFimObservacaoPrestador;
  if (vinculoSemObservacaoGm(v)) return v.dataFim;
  return null;
}

/** Código do prestador + nome na grade, ou rótulo “Todos”. */
export function textoPrestadorNaGrade(v: VinculoObservacao): string {
  if (v.prestadorCodigoExibicao === "Todos") return v.prestadorNomeExibicao || "Todos";
  return `${v.prestadorCodigoExibicao} — ${v.prestadorNomeExibicao}`;
}

/** Ordem de cadastro na lista: 1, 2, 3… */
export function codigoSequencialDoVinculo(v: VinculoObservacao, lista: VinculoObservacao[]): string {
  const i = lista.findIndex((x) => x.id === v.id);
  return i >= 0 ? String(i + 1) : "—";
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
