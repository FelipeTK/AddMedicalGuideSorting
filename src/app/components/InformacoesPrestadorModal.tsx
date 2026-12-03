import {
  GmBtn,
  GmField,
  GmModal,
  GmSection,
} from "../components/gm/GmPrimitives";

const roInput: React.CSSProperties = {
  background: "#eee",
  color: "#555",
};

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

export type PrestadorResumo = {
  id: string;
  codPrestador: string;
  nome: string;
  cnpjCpf: string;
  codUnimed: string;
  nomeUnimed: string;
  tipoPrestador: string;
  estabelecimento: string;
  rede: string;
};

type BlocoEspecialidade = {
  descricao: string;
  idRqe: string;
  rqe: string;
  rqe2: string;
  guiaMedico: string;
};

export type InformacoesPrestador = {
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
  acreditado: string;
  instAcreditadora: string;
  nivelAcreditacao: string;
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
  intercambio: string;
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
  enderecoAtendimento: string;
  grupoServicoEndereco: string;
};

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

export function montarInformacoesPrestador(item: PrestadorResumo): InformacoesPrestador {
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
    acreditado: "Sim",
    instAcreditadora: "ONA",
    nivelAcreditacao: "Nível 2",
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
    intercambio: "Sim",
    nivelExclusao: "",
    dtFimPrestacaoServico: "",
    substituidoPorNovo: "Não",
    cnpjCpfSubstituto: "",
    dtInicioPrestacaoServico: "01/04/2020",
    motivoSubstituicao: "",
    especialidade1: {
      descricao: "Cardiologia",
      idRqe: "1001",
      rqe: "12345",
      rqe2: "",
      guiaMedico: "Sim",
    },
    especialidade2: {
      descricao: "Clínica Médica",
      idRqe: "1002",
      rqe: "67890",
      rqe2: "",
      guiaMedico: "Sim",
    },
    areaAtuacao1: {
      descricao: "Ecocardiografia",
      idRqe: "2001",
      rqe: "54321",
      rqe2: "",
      guiaMedico: "Sim",
    },
    areaAtuacao2: {
      descricao: "",
      idRqe: "",
      rqe: "",
      rqe2: "",
      guiaMedico: "",
    },
    residencia: "Não",
    inativo: "Não",
    cadu: "CADU-001",
    especialidade60: "Não",
    enderecoAtendimento: "Av. Principal, 500 - Centro - Vitória/ES",
    grupoServicoEndereco: "Consultas e exames ambulatoriais",
  };

  if (item.tipoPrestador === "Médico") {
    base.nomeFantasia = item.nome;
    base.estabelecimento = "Consultório";
    base.especialidade1.descricao = "Ortopedia";
    base.especialidade2.descricao = "";
    base.areaAtuacao1.descricao = "Traumatologia";
    base.enderecoAtendimento = "Rua das Flores, 120 - Sala 302 - Vitória/ES";
  }

  if (item.id === "2") {
    base.observacaoPtu = "Clínica especializada em ortopedia.";
    base.tipoRede = "Especial";
  }

  return base;
}

export function InformacoesPrestadorModal({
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
          <div className="gm-col-6">
            <RoField label="CNPJ/CPF" value={dados.cnpjCpf} />
          </div>
          <div className="gm-col-6">
            <RoField label="Inscrição Estadual" value={dados.inscricaoEstadual} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Tipo de Unimed" value={dados.tipoUnimed} />
          </div>
          <div className="gm-col-6">
            <RoField label="Num. Registro ANS Unimed Operadora" value={dados.numRegistroAnsUnimed} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Data A400" value={dados.dataA400} />
          </div>
          <div className="gm-col-6">
            <RoField label="Código da Unimed Prestadora" value={dados.codUnimedPrestadora} />
          </div>
        </div>
        <RoTextarea label="Observação PTU" value={dados.observacaoPtu} />
        <RoTextarea label="Observação Guia Médico" value={dados.observacaoGuiaMedico} />
      </GmSection>

      <GmSection title="Dados Complementares">
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Guia Médico" value={dados.guiaMedico} />
          </div>
          <div className="gm-col-6">
            <RoField label="Cat. Diferenciada" value={dados.catDiferenciada} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Urg/Emergencia" value={dados.urgEmergencia} />
          </div>
          <div className="gm-col-6">
            <RoField label="Tabela Própria" value={dados.tabelaPropria} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Vinculação" value={dados.vinculacao} />
          </div>
          <div className="gm-col-6">
            <RoField label="Perfil Assistencial" value={dados.perfilAssistencial} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Tipo de Produto" value={dados.tipoProduto} />
          </div>
          <div className="gm-col-6">
            <RoField label="Acidente Trabalho" value={dados.acidenteTrabalho} />
          </div>
        </div>
        <RoField label="Tipo de Rede" value={dados.tipoRede} />
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Acreditado" value={dados.acreditado} />
          </div>
          <div className="gm-col-6">
            <RoField label="Inst. Acreditadora" value={dados.instAcreditadora} />
          </div>
        </div>
        <RoField label="Nível Acreditação" value={dados.nivelAcreditacao} />
        <RoField
          label="Identificador de Titulo de Especialista"
          value={dados.identificadorTituloEspecialista}
          wide
          inputStyle={{ minWidth: 480, width: "100%" }}
        />
        <RoField
          label="Indicador de residencia em saude reconhecida pelo MEC"
          value={dados.indicadorResidenciaMec}
          wide
          inputStyle={{ minWidth: 480, width: "100%" }}
        />
      </GmSection>

      <GmSection title="Inscrição Conselho">
        <RoField label="Responsável Técnico" value={dados.responsavelTecnico} wide inputStyle={{ minWidth: 480, width: "100%" }} />
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Sigla Conselho" value={dados.siglaConselho} />
          </div>
          <div className="gm-col-6">
            <RoField label="Número Conselho" value={dados.numeroConselho} />
          </div>
        </div>
        <RoField label="UF Conselho" value={dados.ufConselho} inputStyle={{ width: 80, minWidth: 80 }} />
      </GmSection>

      <GmSection title="ANS">
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Estabelecimento" value={dados.estabelecimento} />
          </div>
          <div className="gm-col-6">
            <RoField label="Disp. Serviços" value={dados.dispServicos} />
          </div>
        </div>
        <RoField label="Tipo Contratualização" value={dados.tipoContratualizacao} />
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Dt. Inclusão" value={dados.dtInclusao} />
          </div>
          <div className="gm-col-6">
            <RoField label="Dt Ini. Serviços" value={dados.dtIniServicos} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Dt Contrato" value={dados.dtContrato} />
          </div>
          <div className="gm-col-6">
            <RoField label="Dt Exclusão" value={dados.dtExclusao} />
          </div>
        </div>
        <RoField label="Intercâmbio" value={dados.intercambio} />
      </GmSection>

      <GmSection title="Informações 406">
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Nível de Exclusão" value={dados.nivelExclusao} />
          </div>
          <div className="gm-col-6">
            <RoField label="Dt Fim Prestação Serviço" value={dados.dtFimPrestacaoServico} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Substituído por um novo" value={dados.substituidoPorNovo} />
          </div>
          <div className="gm-col-6">
            <RoField label="CNPJ/CPF do substituto" value={dados.cnpjCpfSubstituto} />
          </div>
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
          <div className="gm-col-6">
            <RoField label="Residência" value={dados.residencia} />
          </div>
          <div className="gm-col-6">
            <RoField label="Inativo" value={dados.inativo} />
          </div>
        </div>
        <div className="gm-row">
          <div className="gm-col-6">
            <RoField label="Cadu" value={dados.cadu} />
          </div>
          <div className="gm-col-6">
            <RoField label="Especialidade 60" value={dados.especialidade60} />
          </div>
        </div>
      </GmSection>

      <GmSection title="Endereço">
        <RoField label="Endereço de atendimento" value={dados.enderecoAtendimento} wide inputStyle={{ minWidth: 480, width: "100%" }} />
        <RoField label="Grupo de serviço por endereço" value={dados.grupoServicoEndereco} wide inputStyle={{ minWidth: 480, width: "100%" }} />
      </GmSection>
        </>
      ) : null}
    </GmModal>
  );
}
