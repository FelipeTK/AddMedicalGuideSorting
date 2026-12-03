import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, Eye, History, Search } from "lucide-react";
import {
  GmBtn,
  GmField,
  GmHistoricoModal,
  GmModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";

const HIST_KEY = "historico-lista-prestadores";

const UNIMEDS_MOCK: Record<string, { nome: string; uf: string }> = {
  "971": { nome: "Unimed Vitória", uf: "ES" },
  "972": { nome: "Unimed Vila Velha", uf: "ES" },
  "973": { nome: "Unimed Serra", uf: "ES" },
  "974": { nome: "Unimed Rio", uf: "RJ" },
  "975": { nome: "Unimed Belo Horizonte", uf: "MG" },
};

const PRESTADORES_LOOKUP: Record<string, { nome: string }> = {
  "1001": { nome: "Hospital Santa Maria Ltda" },
  "1002": { nome: "Clínica Ortopédica Central" },
  "1003": { nome: "Dr. João Silva" },
  "1004": { nome: "Dra. Maria Oliveira" },
};

const OPCOES_UF = [
  { value: "", label: "" },
  { value: "ES", label: "ES" },
  { value: "RJ", label: "RJ" },
  { value: "MG", label: "MG" },
  { value: "SP", label: "SP" },
];

const OPCOES_SITUACAO = [
  { value: "", label: "" },
  { value: "A", label: "Ativo" },
  { value: "I", label: "Inativo" },
  { value: "S", label: "Suspenso" },
];

type PrestadorLista = {
  id: string;
  codPrestador: string;
  nome: string;
  cnpjCpf: string;
  codUnimed: string;
  nomeUnimed: string;
  uf: string;
  tipoPrestador: string;
  situacao: string;
  estabelecimento: string;
  rede: string;
  dtAtualizacaoPtu: string;
  excecoes: string;
};

type BlocoEspecialidade = {
  descricao: string;
  idRqe: string;
  rqe: string;
  rqe2: string;
  guiaMedico: string;
};

type Acreditacao = {
  instituicao: string;
  nivel: string;
};

type GrupoServico = {
  codigo: string;
  descricao: string;
};

type EnderecoAtendimento = {
  id: string;
  enderecoCompleto: string;
  cep: string;
  codigoIbge: string;
  cnes: string;
  dddTelefone: string;
  telefone: string;
  dddWhatsapp: string;
  whatsapp: string;
  email: string;
  matrizFilial: string;
  gruposServico: GrupoServico[];
};

type LeitosHospital = {
  leitosTotais: string;
  leitosContratados: string;
  hospitalDia: string;
  clinicos: string;
  cirurgicos: string;
  obstetricos: string;
  pediatricos: string;
  psiquiatricos: string;
  intermediarios: string;
  utiAdulto: string;
  utiPediatrica: string;
  utiNeonatal: string;
};

const CAMPOS_LEITOS: { key: keyof LeitosHospital; label: string }[] = [
  { key: "leitosTotais", label: "Leitos Totais" },
  { key: "leitosContratados", label: "Leitos Contratados" },
  { key: "hospitalDia", label: "Hospital Dia" },
  { key: "clinicos", label: "Clínicos" },
  { key: "cirurgicos", label: "Cirúrgicos" },
  { key: "obstetricos", label: "Obstétricos" },
  { key: "pediatricos", label: "Pediátricos" },
  { key: "psiquiatricos", label: "Psiquiátricos" },
  { key: "intermediarios", label: "Intermediários" },
  { key: "utiAdulto", label: "UTI Adulto" },
  { key: "utiPediatrica", label: "UTI Pediátrica" },
  { key: "utiNeonatal", label: "UTI Neonatal" },
];

function isTipoHospital(tipo: string) {
  const t = tipo.toLowerCase();
  return t.includes("hospital");
}

type InformacoesPrestador = {
  tipoPrestador: string;
  codUnimed: string;
  nomeUnimed: string;
  codPrestador: string;
  nomePrestador: string;
  nomeFantasia: string;
  cnpjCpf: string;
  inscricaoEstadual: string;
  tipoUnimed: string;
  numRegistroAnsUnimed: string;
  dataA400: string;
  codUnimedPrestadora: string;
  observacaoPtu: string;
  observacaoGuiaMedico: string;
  guiaMedico: string;
  catDiferenciada: string;
  urgEmergencia: string;
  tabelaPropria: string;
  vinculacao: string;
  perfilAssistencial: string;
  tipoProduto: string;
  acidenteTrabalho: string;
  tipoRede: string;
  intercambio: string;
  acreditado: string;
  acreditacoes: Acreditacao[];
  identificadorTituloEspecialista: string;
  indicadorResidenciaMec: string;
  responsavelTecnico: string;
  siglaConselho: string;
  numeroConselho: string;
  ufConselho: string;
  estabelecimento: string;
  dispServicos: string;
  tipoContratualizacao: string;
  dtInclusao: string;
  dtIniServicos: string;
  dtContrato: string;
  dtExclusao: string;
  nivelExclusao: string;
  dtFimPrestacaoServico: string;
  substituidoPorNovo: string;
  cnpjCpfSubstituto: string;
  dtInicioPrestacaoServico: string;
  motivoSubstituicao: string;
  especialidade1: BlocoEspecialidade;
  especialidade2: BlocoEspecialidade;
  areaAtuacao1: BlocoEspecialidade;
  areaAtuacao2: BlocoEspecialidade;
  residencia: string;
  inativo: string;
  cadu: string;
  especialidade60: string;
  enderecos: EnderecoAtendimento[];
  leitos: LeitosHospital | null;
};

const roInput: React.CSSProperties = { background: "#eee", color: "#555" };
const roCod: React.CSSProperties = {
  width: 80,
  minWidth: 80,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "3px 0 0 3px",
  boxSizing: "border-box",
  background: "#eee",
  color: "#555",
  flexShrink: 0,
};
const roNome: React.CSSProperties = {
  flex: 1,
  minWidth: 200,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "0 3px 3px 0",
  boxSizing: "border-box",
  background: "#eee",
  color: "#555",
};

const DADOS_MOCK: PrestadorLista[] = [
  {
    id: "1",
    codPrestador: "1001",
    nome: "Hospital Santa Maria Ltda",
    cnpjCpf: "12.345.678/0001-90",
    codUnimed: "971",
    nomeUnimed: "Unimed Vitória",
    uf: "ES",
    tipoPrestador: "Hospital",
    situacao: "A",
    estabelecimento: "Hospital Geral",
    rede: "Basica",
    dtAtualizacaoPtu: "15/08/2026 14:32",
    excecoes: "Sim",
  },
  {
    id: "2",
    codPrestador: "1002",
    nome: "Clínica Ortopédica Central",
    cnpjCpf: "98.765.432/0001-10",
    codUnimed: "974",
    nomeUnimed: "Unimed Rio",
    uf: "RJ",
    tipoPrestador: "Clínica",
    situacao: "A",
    estabelecimento: "Ambulatorial",
    rede: "Especial",
    dtAtualizacaoPtu: "10/08/2026 09:15",
    excecoes: "Não",
  },
  {
    id: "3",
    codPrestador: "1003",
    nome: "Dr. João Silva",
    cnpjCpf: "111.222.333-44",
    codUnimed: "971",
    nomeUnimed: "Unimed Vitória",
    uf: "ES",
    tipoPrestador: "Médico",
    situacao: "S",
    estabelecimento: "Consultório",
    rede: "Master",
    dtAtualizacaoPtu: "01/08/2026 11:00",
    excecoes: "Sim",
  },
  {
    id: "4",
    codPrestador: "1004",
    nome: "Dra. Maria Oliveira",
    cnpjCpf: "555.666.777-88",
    codUnimed: "975",
    nomeUnimed: "Unimed Belo Horizonte",
    uf: "MG",
    tipoPrestador: "Médico",
    situacao: "I",
    estabelecimento: "Consultório",
    rede: "Basica",
    dtAtualizacaoPtu: "28/07/2026 16:45",
    excecoes: "Não",
  },
  {
    id: "5",
    codPrestador: "1005",
    nome: "Hospital Dia Vida Nova Ltda",
    cnpjCpf: "11.222.333/0001-44",
    codUnimed: "972",
    nomeUnimed: "Unimed Vila Velha",
    uf: "ES",
    tipoPrestador: "Hospital Dia",
    situacao: "A",
    estabelecimento: "Hospital Dia",
    rede: "Especial",
    dtAtualizacaoPtu: "20/08/2026 10:00",
    excecoes: "Não",
  },
];

const lookupInput: React.CSSProperties = {
  width: 80,
  minWidth: 80,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "3px 0 0 3px",
  boxSizing: "border-box",
  flexShrink: 0,
};

const lookupBtn: React.CSSProperties = {
  width: 28,
  height: 28,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid #ccc",
  borderLeft: 0,
  background: "#f5f5f5",
  cursor: "pointer",
  flexShrink: 0,
};

const lookupNome: React.CSSProperties = {
  flex: 1,
  minWidth: 180,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "0 3px 3px 0",
  boxSizing: "border-box",
  background: "#eee",
};

function labelSituacao(v: string) {
  return OPCOES_SITUACAO.find((o) => o.value === v)?.label ?? v;
}

function CodNomeLookup({
  label,
  codigo,
  nome,
  onCodigoChange,
  onBuscar,
}: {
  label: string;
  codigo: string;
  nome: string;
  onCodigoChange: (v: string) => void;
  onBuscar: () => void;
}) {
  return (
    <GmField label={label} wide>
      <div className="gm-field-control" style={{ display: "flex", width: "100%", minWidth: 360 }}>
        <input
          type="text"
          value={codigo}
          maxLength={20}
          placeholder="Código"
          style={lookupInput}
          onChange={(e) => onCodigoChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onBuscar()}
        />
        <button type="button" onClick={onBuscar} title={`Buscar ${label.toLowerCase()}`} style={lookupBtn}>
          <Search size={13} />
        </button>
        <input
          type="text"
          value={nome}
          readOnly
          placeholder="Preenchido automaticamente"
          style={lookupNome}
        />
      </div>
    </GmField>
  );
}

function RoField({
  label,
  value,
  wide,
  inputStyle,
}: {
  label: string;
  value: string;
  wide?: boolean;
  inputStyle?: React.CSSProperties;
}) {
  return (
    <GmField label={label} wide={wide}>
      <input type="text" readOnly value={value} style={{ ...roInput, ...inputStyle }} />
    </GmField>
  );
}

function RoCodNome({ label, codigo, nome }: { label: string; codigo: string; nome: string }) {
  return (
    <GmField label={label} wide>
      <div className="gm-field-control" style={{ display: "flex", width: "100%", minWidth: 360 }}>
        <input type="text" readOnly value={codigo} style={roCod} />
        <input type="text" readOnly value={nome} style={roNome} />
      </div>
    </GmField>
  );
}

function RoTextarea({ label, value }: { label: string; value: string }) {
  return (
    <GmField label={label} wide>
      <textarea
        readOnly
        value={value}
        rows={3}
        className="gm-textarea"
        style={{ background: "#eee", color: "#555", resize: "none" }}
      />
    </GmField>
  );
}

function BlocoEsp({
  titulo,
  sufixo,
  bloco,
}: {
  titulo: string;
  sufixo: string;
  bloco: BlocoEspecialidade;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <RoField label={titulo} value={bloco.descricao} wide inputStyle={{ minWidth: 480, width: "100%" }} />
      <div className="gm-row">
        <div className="gm-col-6">
          <RoField label={`ID RQE (${sufixo})`} value={bloco.idRqe} />
        </div>
        <div className="gm-col-6">
          <RoField label={`RQE (${sufixo})`} value={bloco.rqe} />
        </div>
      </div>
      <div className="gm-row">
        <div className="gm-col-6">
          <RoField label={`RQE_2 (${sufixo})`} value={bloco.rqe2} />
        </div>
        <div className="gm-col-6">
          <RoField label={`Guia Médico (${sufixo})`} value={bloco.guiaMedico} />
        </div>
      </div>
    </div>
  );
}

const cardEnderecoStyle: React.CSSProperties = {
  border: "1px solid #ddd",
  borderRadius: 4,
  padding: "12px 14px",
  marginBottom: 12,
  background: "#fafafa",
};

const subTituloStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: "#444",
  marginBottom: 8,
  paddingBottom: 4,
  borderBottom: "1px solid #e0e0e0",
};

function BlocoAcreditacoes({ acreditacoes }: { acreditacoes: Acreditacao[] }) {
  if (acreditacoes.length === 0) {
    return <p className="gm-empty" style={{ margin: "4px 0 8px" }}>Nenhuma acreditação informada.</p>;
  }
  return (
    <>
      {acreditacoes.map((a, i) => (
        <div key={`${a.instituicao}-${a.nivel}-${i}`} style={{ marginBottom: acreditacoes.length > 1 ? 10 : 0 }}>
          {acreditacoes.length > 1 ? (
            <div style={{ ...subTituloStyle, marginTop: i > 0 ? 8 : 0 }}>Acreditação {i + 1}</div>
          ) : null}
          <div className="gm-row">
            <div className="gm-col-6">
              <RoField label="Instituição Acreditadora" value={a.instituicao} />
            </div>
            <div className="gm-col-6">
              <RoField label="Nível de Acreditação" value={a.nivel} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

function BlocoEndereco({ endereco, indice }: { endereco: EnderecoAtendimento; indice: number }) {
  return (
    <div style={cardEnderecoStyle}>
      <div style={subTituloStyle}>Endereço de Atendimento {indice + 1}</div>
      <RoField label="Endereço Completo" value={endereco.enderecoCompleto} wide inputStyle={{ minWidth: 480, width: "100%" }} />
      <div className="gm-row">
        <div className="gm-col-4"><RoField label="CEP" value={endereco.cep} /></div>
        <div className="gm-col-4"><RoField label="Código IBGE" value={endereco.codigoIbge} /></div>
        <div className="gm-col-4"><RoField label="CNES" value={endereco.cnes} /></div>
      </div>
      <div className="gm-row">
        <div className="gm-col-3"><RoField label="DDD" value={endereco.dddTelefone} inputStyle={{ width: 60, minWidth: 60 }} /></div>
        <div className="gm-col-5"><RoField label="Telefone de Atendimento" value={endereco.telefone} /></div>
        <div className="gm-col-4"><RoField label="Matriz / Filial" value={endereco.matrizFilial} /></div>
      </div>
      <div className="gm-row">
        <div className="gm-col-3"><RoField label="DDD WhatsApp" value={endereco.dddWhatsapp} inputStyle={{ width: 60, minWidth: 60 }} /></div>
        <div className="gm-col-5"><RoField label="WhatsApp" value={endereco.whatsapp} /></div>
        <div className="gm-col-4"><RoField label="E-mail" value={endereco.email} /></div>
      </div>
      <div style={{ ...subTituloStyle, marginTop: 10 }}>Grupos de Serviço</div>
      {endereco.gruposServico.length === 0 ? (
        <p className="gm-empty" style={{ margin: "4px 0" }}>Nenhum grupo de serviço vinculado.</p>
      ) : (
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th style={{ width: 100 }}>Código</th>
                <th>Descrição</th>
              </tr>
            </thead>
            <tbody>
              {endereco.gruposServico.map((g) => (
                <tr key={`${endereco.id}-${g.codigo}`}>
                  <td>{g.codigo}</td>
                  <td>{g.descricao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BlocoLeitos({ leitos }: { leitos: LeitosHospital }) {
  return (
    <div className="gm-row">
      {CAMPOS_LEITOS.map(({ key, label }) => (
        <div className="gm-col-4" key={key} style={{ marginBottom: 8 }}>
          <RoField label={label} value={leitos[key]} />
        </div>
      ))}
    </div>
  );
}

function montarInformacoesPrestador(item: PrestadorLista): InformacoesPrestador {
  const base: InformacoesPrestador = {
    tipoPrestador: item.tipoPrestador,
    codUnimed: item.codUnimed,
    nomeUnimed: item.nomeUnimed,
    codPrestador: item.codPrestador,
    nomePrestador: item.nome,
    nomeFantasia: item.nome,
    cnpjCpf: item.cnpjCpf,
    inscricaoEstadual: "123.456.789.012",
    tipoUnimed: "Cooperativa",
    numRegistroAnsUnimed: "123456",
    dataA400: "15/01/2024",
    codUnimedPrestadora: item.codUnimed,
    observacaoPtu: "Prestador credenciado na rede básica.",
    observacaoGuiaMedico: "Divulgação ativa no guia médico.",
    guiaMedico: "Sim",
    catDiferenciada: "Não",
    urgEmergencia: "Sim",
    tabelaPropria: "Não",
    vinculacao: "Cooperado",
    perfilAssistencial: "Ambulatorial",
    tipoProduto: "Médico",
    acidenteTrabalho: "Sim",
    tipoRede: item.rede,
    intercambio: "Sim",
    acreditado: "Sim",
    acreditacoes: [
      { instituicao: "ONA - Organização Nacional de Acreditação", nivel: "Acreditado Pleno" },
      { instituicao: "Joint Commission International", nivel: "Gold Seal of Approval" },
    ],
    identificadorTituloEspecialista: "TE-001234",
    indicadorResidenciaMec: "Não",
    responsavelTecnico: "Dr. Carlos Mendes",
    siglaConselho: "CRM",
    numeroConselho: "12345",
    ufConselho: "ES",
    estabelecimento: item.estabelecimento,
    dispServicos: "Sim",
    tipoContratualizacao: "Credenciamento",
    dtInclusao: "10/03/2020",
    dtIniServicos: "01/04/2020",
    dtContrato: "10/03/2020",
    dtExclusao: "",
    nivelExclusao: "",
    dtFimPrestacaoServico: "",
    substituidoPorNovo: "Não",
    cnpjCpfSubstituto: "",
    dtInicioPrestacaoServico: "01/04/2020",
    motivoSubstituicao: "",
    especialidade1: { descricao: "Cardiologia", idRqe: "1001", rqe: "12345", rqe2: "", guiaMedico: "Sim" },
    especialidade2: { descricao: "Clínica Médica", idRqe: "1002", rqe: "67890", rqe2: "", guiaMedico: "Sim" },
    areaAtuacao1: { descricao: "Ecocardiografia", idRqe: "2001", rqe: "54321", rqe2: "", guiaMedico: "Sim" },
    areaAtuacao2: { descricao: "", idRqe: "", rqe: "", rqe2: "", guiaMedico: "" },
    residencia: "Não",
    inativo: "Não",
    cadu: "CADU-001",
    especialidade60: "Não",
    enderecos: [
      {
        id: "1",
        enderecoCompleto: "Av. Principal, 500 - Centro - Vitória/ES",
        cep: "29010-001",
        codigoIbge: "3205309",
        cnes: "2345678",
        dddTelefone: "27",
        telefone: "3333-4444",
        dddWhatsapp: "27",
        whatsapp: "99999-8888",
        email: "contato@hospitalsantamaria.com.br",
        matrizFilial: "Matriz",
        gruposServico: [
          { codigo: "01", descricao: "Consultas ambulatoriais" },
          { codigo: "02", descricao: "Exames de imagem" },
          { codigo: "03", descricao: "Internação clínica" },
        ],
      },
      {
        id: "2",
        enderecoCompleto: "Rua das Palmeiras, 120 - Jardim da Penha - Vitória/ES",
        cep: "29060-200",
        codigoIbge: "3205309",
        cnes: "2345679",
        dddTelefone: "27",
        telefone: "3333-5555",
        dddWhatsapp: "27",
        whatsapp: "98888-7777",
        email: "filial@hospitalsantamaria.com.br",
        matrizFilial: "Filial",
        gruposServico: [
          { codigo: "04", descricao: "Pronto atendimento" },
          { codigo: "05", descricao: "Exames laboratoriais" },
        ],
      },
    ],
    leitos: isTipoHospital(item.tipoPrestador)
      ? {
          leitosTotais: "180",
          leitosContratados: "150",
          hospitalDia: "20",
          clinicos: "80",
          cirurgicos: "40",
          obstetricos: "15",
          pediatricos: "20",
          psiquiatricos: "10",
          intermediarios: "5",
          utiAdulto: "12",
          utiPediatrica: "6",
          utiNeonatal: "4",
        }
      : null,
  };

  if (item.tipoPrestador === "Médico") {
    base.nomeFantasia = item.nome;
    base.estabelecimento = "Consultório";
    base.acreditacoes = [];
    base.especialidade1.descricao = "Ortopedia";
    base.especialidade2.descricao = "";
    base.areaAtuacao1.descricao = "Traumatologia";
    base.enderecos = [
      {
        id: "1",
        enderecoCompleto: "Rua das Flores, 120 - Sala 302 - Vitória/ES",
        cep: "29055-100",
        codigoIbge: "3205309",
        cnes: "7654321",
        dddTelefone: "27",
        telefone: "3222-1100",
        dddWhatsapp: "27",
        whatsapp: "99777-6655",
        email: "dr.joao.silva@email.com",
        matrizFilial: "Matriz",
        gruposServico: [{ codigo: "01", descricao: "Consultas médicas" }],
      },
    ];
    base.leitos = null;
  }
  if (item.id === "2") {
    base.observacaoPtu = "Clínica especializada em ortopedia.";
    base.tipoRede = "Especial";
    base.acreditacoes = [{ instituicao: "ONA", nivel: "Acreditado com Excelência" }];
    base.enderecos = [
      {
        id: "1",
        enderecoCompleto: "Av. Rio Branco, 800 - Centro - Rio de Janeiro/RJ",
        cep: "20040-002",
        codigoIbge: "3304557",
        cnes: "1122334",
        dddTelefone: "21",
        telefone: "2544-3300",
        dddWhatsapp: "21",
        whatsapp: "98123-4567",
        email: "contato@ortocentral.com.br",
        matrizFilial: "Matriz",
        gruposServico: [
          { codigo: "01", descricao: "Consultas ortopédicas" },
          { codigo: "06", descricao: "Fisioterapia" },
        ],
      },
    ];
    base.leitos = null;
  }
  if (item.id === "5") {
    base.tipoPrestador = "Hospital Dia";
    base.estabelecimento = "Hospital Dia";
    base.enderecos = [
      {
        id: "1",
        enderecoCompleto: "Av. Champagnat, 500 - Praia da Costa - Vila Velha/ES",
        cep: "29101-300",
        codigoIbge: "3205200",
        cnes: "9988776",
        dddTelefone: "27",
        telefone: "3344-9900",
        dddWhatsapp: "27",
        whatsapp: "99666-5544",
        email: "contato@hospitaldiavida.com.br",
        matrizFilial: "Matriz",
        gruposServico: [
          { codigo: "07", descricao: "Procedimentos de hospital dia" },
          { codigo: "08", descricao: "Quimioterapia ambulatorial" },
        ],
      },
    ];
    base.leitos = {
      leitosTotais: "30",
      leitosContratados: "25",
      hospitalDia: "25",
      clinicos: "10",
      cirurgicos: "8",
      obstetricos: "0",
      pediatricos: "5",
      psiquiatricos: "0",
      intermediarios: "2",
      utiAdulto: "0",
      utiPediatrica: "0",
      utiNeonatal: "0",
    };
  }
  return base;
}

function InformacoesPrestadorModal({
  open,
  onClose,
  dados,
}: {
  open: boolean;
  onClose: () => void;
  dados: InformacoesPrestador | null;
}) {
  return (
    <GmModal
      open={open}
      onClose={onClose}
      title="Informações do Prestador"
      xl
      footer={<GmBtn onClick={onClose}>Fechar</GmBtn>}
    >
      {dados ? (
        <>
          <GmSection title="Dados Cadastrais">
            <RoField label="Tipo Prestador" value={dados.tipoPrestador} wide inputStyle={{ minWidth: 480, width: "100%" }} />
            <RoCodNome label="Unimed" codigo={dados.codUnimed} nome={dados.nomeUnimed} />
            <RoCodNome label="Prestador" codigo={dados.codPrestador} nome={dados.nomePrestador} />
            <RoField label="Nome Fantasia" value={dados.nomeFantasia} wide inputStyle={{ minWidth: 480, width: "100%" }} />
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="CNPJ/CPF" value={dados.cnpjCpf} /></div>
              <div className="gm-col-6"><RoField label="Inscrição Estadual" value={dados.inscricaoEstadual} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Tipo de Unimed" value={dados.tipoUnimed} /></div>
              <div className="gm-col-6"><RoField label="Num. Registro ANS Unimed Operadora" value={dados.numRegistroAnsUnimed} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Data A400" value={dados.dataA400} /></div>
              <div className="gm-col-6"><RoField label="Código da Unimed Prestadora" value={dados.codUnimedPrestadora} /></div>
            </div>
            <RoTextarea label="Observação PTU" value={dados.observacaoPtu} />
            <RoTextarea label="Observação Guia Médico" value={dados.observacaoGuiaMedico} />
          </GmSection>
          <GmSection title="Dados Complementares">
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Guia Médico" value={dados.guiaMedico} /></div>
              <div className="gm-col-6"><RoField label="Cat. Diferenciada" value={dados.catDiferenciada} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Urg/Emergencia" value={dados.urgEmergencia} /></div>
              <div className="gm-col-6"><RoField label="Tabela Própria" value={dados.tabelaPropria} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Vinculação" value={dados.vinculacao} /></div>
              <div className="gm-col-6"><RoField label="Perfil Assistencial" value={dados.perfilAssistencial} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Tipo de Produto" value={dados.tipoProduto} /></div>
              <div className="gm-col-6"><RoField label="Acidente Trabalho" value={dados.acidenteTrabalho} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Tipo de Rede" value={dados.tipoRede} /></div>
              <div className="gm-col-6"><RoField label="Intercâmbio" value={dados.intercambio} /></div>
            </div>
            <RoField label="Acreditado" value={dados.acreditado} inputStyle={{ width: 80, minWidth: 80 }} />
            <BlocoAcreditacoes acreditacoes={dados.acreditacoes} />
            <RoField label="Identificador de Titulo de Especialista" value={dados.identificadorTituloEspecialista} wide inputStyle={{ minWidth: 480, width: "100%" }} />
            <RoField label="Indicador de residencia em saude reconhecida pelo MEC" value={dados.indicadorResidenciaMec} wide inputStyle={{ minWidth: 480, width: "100%" }} />
          </GmSection>
          <GmSection title="Inscrição Conselho">
            <RoField label="Responsável Técnico" value={dados.responsavelTecnico} wide inputStyle={{ minWidth: 480, width: "100%" }} />
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Sigla Conselho" value={dados.siglaConselho} /></div>
              <div className="gm-col-6"><RoField label="Número Conselho" value={dados.numeroConselho} /></div>
            </div>
            <RoField label="UF Conselho" value={dados.ufConselho} inputStyle={{ width: 80, minWidth: 80 }} />
          </GmSection>
          <GmSection title="ANS">
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Estabelecimento" value={dados.estabelecimento} /></div>
              <div className="gm-col-6"><RoField label="Disp. Serviços" value={dados.dispServicos} /></div>
            </div>
            <RoField label="Tipo Contratualização" value={dados.tipoContratualizacao} />
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Dt. Inclusão" value={dados.dtInclusao} /></div>
              <div className="gm-col-6"><RoField label="Dt Ini. Serviços" value={dados.dtIniServicos} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Dt Contrato" value={dados.dtContrato} /></div>
              <div className="gm-col-6"><RoField label="Dt Exclusão" value={dados.dtExclusao} /></div>
            </div>
          </GmSection>
          <GmSection title="Informações 406">
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Nível de Exclusão" value={dados.nivelExclusao} /></div>
              <div className="gm-col-6"><RoField label="Dt Fim Prestação Serviço" value={dados.dtFimPrestacaoServico} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Substituído por um novo" value={dados.substituidoPorNovo} /></div>
              <div className="gm-col-6"><RoField label="CNPJ/CPF do substituto" value={dados.cnpjCpfSubstituto} /></div>
            </div>
            <RoField label="Dt Inicio Prestação Serviço" value={dados.dtInicioPrestacaoServico} />
            <RoField label="Motivo Substituição" value={dados.motivoSubstituicao} wide inputStyle={{ minWidth: 480, width: "100%" }} />
          </GmSection>
          <GmSection title="Especialidades">
            <BlocoEsp titulo="Especialidade 1" sufixo="Espec. 1" bloco={dados.especialidade1} />
            <BlocoEsp titulo="Especialidade 2" sufixo="Espec. 2" bloco={dados.especialidade2} />
            <BlocoEsp titulo="Area de Atuação 1" sufixo="Área. 1" bloco={dados.areaAtuacao1} />
            <BlocoEsp titulo="Area de Atuação 2" sufixo="Área. 2" bloco={dados.areaAtuacao2} />
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Residência" value={dados.residencia} /></div>
              <div className="gm-col-6"><RoField label="Inativo" value={dados.inativo} /></div>
            </div>
            <div className="gm-row">
              <div className="gm-col-6"><RoField label="Cadu" value={dados.cadu} /></div>
              <div className="gm-col-6"><RoField label="Especialidade 60" value={dados.especialidade60} /></div>
            </div>
          </GmSection>
          <GmSection title="Endereços de Atendimento">
            {dados.enderecos.length === 0 ? (
              <p className="gm-empty">Nenhum endereço de atendimento informado.</p>
            ) : (
              dados.enderecos.map((end, i) => (
                <BlocoEndereco key={end.id} endereco={end} indice={i} />
              ))
            )}
            <p style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
              * Código IBGE: sujeito à disponibilidade na API PTU (a confirmar).
            </p>
          </GmSection>
          {isTipoHospital(dados.tipoPrestador) && dados.leitos ? (
            <GmSection title="Leitos (Hospital / Hospital Dia)">
              <BlocoLeitos leitos={dados.leitos} />
            </GmSection>
          ) : null}
        </>
      ) : null}
    </GmModal>
  );
}

export function ListaPrestadores() {
  const [tipoPrestador, setTipoPrestador] = useState("");
  const [codUnimed, setCodUnimed] = useState("");
  const [nomeUnimed, setNomeUnimed] = useState("");
  const [codPrestador, setCodPrestador] = useState("");
  const [nomePrestador, setNomePrestador] = useState("");
  const [cnpjCpf, setCnpjCpf] = useState("");
  const [uf, setUf] = useState("");
  const [situacao, setSituacao] = useState("");
  const [pesquisou, setPesquisou] = useState(false);

  const [popupUnimedOpen, setPopupUnimedOpen] = useState(false);
  const [popupPrestadorOpen, setPopupPrestadorOpen] = useState(false);
  const [detalheOpen, setDetalheOpen] = useState(false);
  const [informacoes, setInformacoes] = useState<InformacoesPrestador | null>(null);

  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const registrar = (campo: string, ant: string, novo: string) => {
    gravarHistorico(HIST_KEY, [
      {
        id: `${Date.now()}-${campo}`,
        dataHora: formatarDataHora(),
        usuario: "Administrador do Sistema",
        campo,
        valorAnterior: ant,
        valorAtual: novo,
      },
    ]);
  };

  const limpar = () => {
    setTipoPrestador("");
    setCodUnimed("");
    setNomeUnimed("");
    setCodPrestador("");
    setNomePrestador("");
    setCnpjCpf("");
    setUf("");
    setSituacao("");
    setPesquisou(false);
  };

  const pesquisar = () => {
    setPesquisou(true);
    registrar("Pesquisa lista prestadores", "", "Executada");
  };

  const normalizarDoc = (v: string) => v.replace(/\D/g, "");

  const resultados = useMemo(() => {
    if (!pesquisou) return [];
    return DADOS_MOCK.filter((item) => {
      if (tipoPrestador.trim() && !item.tipoPrestador.toLowerCase().includes(tipoPrestador.trim().toLowerCase())) {
        return false;
      }
      if (codUnimed.trim() && item.codUnimed !== codUnimed.trim()) return false;
      if (codPrestador.trim() && item.codPrestador !== codPrestador.trim()) return false;
      if (cnpjCpf.trim()) {
        const doc = normalizarDoc(cnpjCpf);
        if (normalizarDoc(item.cnpjCpf) !== doc && !item.cnpjCpf.includes(cnpjCpf.trim())) return false;
      }
      if (uf && item.uf !== uf) return false;
      if (situacao && item.situacao !== situacao) return false;
      return true;
    });
  }, [pesquisou, tipoPrestador, codUnimed, codPrestador, cnpjCpf, uf, situacao]);

  const selecionarUnimed = (cod: string) => {
    const found = UNIMEDS_MOCK[cod];
    if (!found) {
      toast.error("Unimed não encontrada.");
      return;
    }
    setCodUnimed(cod);
    setNomeUnimed(found.nome);
    setPopupUnimedOpen(false);
  };

  const selecionarPrestador = (cod: string) => {
    const found = PRESTADORES_LOOKUP[cod];
    if (!found) {
      toast.error("Prestador não encontrado.");
      return;
    }
    setCodPrestador(cod);
    setNomePrestador(found.nome);
    setPopupPrestadorOpen(false);
  };

  const visualizar = (item: PrestadorLista) => {
    setInformacoes(montarInformacoesPrestador(item));
    setDetalheOpen(true);
  };

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Rede Indireta &gt;{" "}
        <strong style={{ color: "#333" }}>Lista de Prestadores</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar}>
              <Eraser className="w-3.5 h-3.5" />
              Limpar
            </GmBtn>
            <GmBtn onClick={pesquisar}>Continuar</GmBtn>
          </>
        }
        right={
          <GmBtn
            onClick={() => {
              setHistorico(lerHistorico(HIST_KEY).slice(0, 30));
              setHistOpen(true);
            }}
          >
            <History className="w-3.5 h-3.5" />
            Histórico
          </GmBtn>
        }
      />

      <GmSection title="Buscar Prestador">
        <div className="gm-row">
          <div className="gm-col-6">
            <GmField label="Tipo Prestador">
              <input
                type="text"
                value={tipoPrestador}
                maxLength={50}
                onChange={(e) => setTipoPrestador(e.target.value)}
              />
            </GmField>
          </div>
          <div className="gm-col-6">
            <CodNomeLookup
              label="Unimed"
              codigo={codUnimed}
              nome={nomeUnimed}
              onCodigoChange={(v) => {
                setCodUnimed(v);
                setNomeUnimed("");
              }}
              onBuscar={() => setPopupUnimedOpen(true)}
            />
          </div>
        </div>

        <div className="gm-row">
          <div className="gm-col-6">
            <CodNomeLookup
              label="Prestador"
              codigo={codPrestador}
              nome={nomePrestador}
              onCodigoChange={(v) => {
                setCodPrestador(v);
                setNomePrestador("");
              }}
              onBuscar={() => setPopupPrestadorOpen(true)}
            />
          </div>
          <div className="gm-col-6">
            <GmField label="CNPJ/CPF">
              <input
                type="text"
                value={cnpjCpf}
                maxLength={20}
                onChange={(e) => setCnpjCpf(e.target.value)}
              />
            </GmField>
          </div>
        </div>

        <div className="gm-row">
          <div className="gm-col-6">
            <GmField label="UF">
              <select value={uf} onChange={(e) => setUf(e.target.value)} style={{ width: 80, minWidth: 80 }}>
                {OPCOES_UF.map((o) => (
                  <option key={o.value || "uf-vazio"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </GmField>
          </div>
          <div className="gm-col-6">
            <GmField label="Situação Prestador">
              <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
                {OPCOES_SITUACAO.map((o) => (
                  <option key={o.value || "sit-vazio"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </GmField>
          </div>
        </div>
      </GmSection>

      <GmSection title="Resultado da Pesquisa">
        {!pesquisou ? (
          <p className="gm-empty">Informe os filtros e clique em Continuar.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CNPJ/CPF</th>
                  <th>Unimed</th>
                  <th>Situação</th>
                  <th>Estabelecimento</th>
                  <th>Rede</th>
                  <th>Dt. Atualização do PTU</th>
                  <th>Exceções</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {resultados.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  resultados.map((item) => (
                    <tr key={item.id}>
                      <td>{item.nome}</td>
                      <td>{item.cnpjCpf}</td>
                      <td>
                        {item.codUnimed} - {item.nomeUnimed}
                      </td>
                      <td>{labelSituacao(item.situacao)}</td>
                      <td>{item.estabelecimento}</td>
                      <td>{item.rede}</td>
                      <td>{item.dtAtualizacaoPtu}</td>
                      <td>{item.excecoes}</td>
                      <td className="gm-actions">
                        <button
                          type="button"
                          title="Visualizar"
                          onClick={() => visualizar(item)}
                          style={{ border: "none", background: "transparent", cursor: "pointer", color: "#007f87" }}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </GmSection>

      <GmModal
        open={popupUnimedOpen}
        onClose={() => setPopupUnimedOpen(false)}
        title="Selecionar Unimed"
        footer={<GmBtn onClick={() => setPopupUnimedOpen(false)}>Fechar</GmBtn>}
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>UF</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(UNIMEDS_MOCK).map(([cod, info]) => (
                <tr key={cod}>
                  <td>{cod}</td>
                  <td>{info.nome}</td>
                  <td>{info.uf}</td>
                  <td>
                    <button type="button" className="gm-link" onClick={() => selecionarUnimed(cod)}>
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GmModal>

      <GmModal
        open={popupPrestadorOpen}
        onClose={() => setPopupPrestadorOpen(false)}
        title="Selecionar prestador"
        footer={<GmBtn onClick={() => setPopupPrestadorOpen(false)}>Fechar</GmBtn>}
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(PRESTADORES_LOOKUP).map(([cod, info]) => (
                <tr key={cod}>
                  <td>{cod}</td>
                  <td>{info.nome}</td>
                  <td>
                    <button type="button" className="gm-link" onClick={() => selecionarPrestador(cod)}>
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GmModal>

      <InformacoesPrestadorModal open={detalheOpen} onClose={() => setDetalheOpen(false)} dados={informacoes} />

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
        legenda="Até 30 registros mais recentes na auditoria."
      />
    </GmPage>
  );
}
