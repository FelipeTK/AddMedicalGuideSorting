import { useState } from "react";
import { toast } from "sonner";
import { Search, Download, FileText } from "lucide-react";
import {
  GmBtn,
  GmModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
} from "../components/gm/GmPrimitives";

/* ─── Mock data ──────────────────────────────────────────── */

const PLANOS_MOCK = [
  { id: "1", codigo: "001", descricao: "Unimed Clássico" },
  { id: "2", codigo: "002", descricao: "Unimed Flex" },
  { id: "3", codigo: "003", descricao: "Unimed Premium" },
  { id: "4", codigo: "004", descricao: "Unimed Empresarial" },
  { id: "5", codigo: "005", descricao: "Unimed Nacional Plus" },
  { id: "6", codigo: "006", descricao: "Unimed Regional" },
];

const CIDADES_MOCK = [
  { id: "1", nome: "Vitória" },
  { id: "2", nome: "Vila Velha" },
  { id: "3", nome: "Serra" },
  { id: "4", nome: "Cariacica" },
  { id: "5", nome: "Guarapari" },
  { id: "6", nome: "Cachoeiro de Itapemirim" },
  { id: "7", nome: "Linhares" },
  { id: "8", nome: "Colatina" },
];

const BENEFICIARIOS_MOCK: Record<string, { nome: string; contrato: string }> = {
  "0000001234567": { nome: "Maria Aparecida Silva", contrato: "1001" },
  "0000009876543": { nome: "José Carlos Oliveira", contrato: "1002" },
  "0000005551212": { nome: "Ana Paula Fernandes", contrato: "1003" },
  "0000003334455": { nome: "Carlos Eduardo Souza", contrato: "1004" },
};

const CONTRATOS_MOCK: Record<string, { nome: string; cnpj: string }> = {
  "1001": { nome: "Empresa Alpha Ltda", cnpj: "12.345.678/0001-90" },
  "1002": { nome: "Beta Indústria S.A.", cnpj: "98.765.432/0001-10" },
  "1003": { nome: "Gamma Serviços ME", cnpj: "11.222.333/0001-44" },
  "1004": { nome: "Delta Comércio Ltda", cnpj: "55.444.333/0001-22" },
};

/* ─── Helpers ────────────────────────────────────────────── */

function gerarGuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const lookupInput: React.CSSProperties = {
  width: 200,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "3px 0 0 3px",
  boxSizing: "border-box",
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
  width: 340,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderLeft: 0,
  borderRadius: "0 3px 3px 0",
  background: "#eee",
  color: "#555",
  boxSizing: "border-box",
};

/* ─── Types ──────────────────────────────────────────────── */

type Plano = (typeof PLANOS_MOCK)[0];
type Cidade = (typeof CIDADES_MOCK)[0];

type ArquivoGerado = {
  id: string;
  guid: string;
  plano: string;
  cidade: string;
  beneficiario: string;
  contrato: string;
  email: string;
  usuario: string;
  dtSolicitacao: string;
  dtGeracao: string;
  dtEnvioEmail: string;
  status: string;
};

/* ─── Popup genérico de seleção ──────────────────────────── */

function PopupSelecao<T extends { id: string }>({
  open,
  title,
  items,
  getLabel,
  onSelect,
  onClose,
}: {
  open: boolean;
  title: string;
  items: T[];
  getLabel: (item: T) => string;
  onSelect: (item: T) => void;
  onClose: () => void;
}) {
  const [filtro, setFiltro] = useState("");
  const filtrados = items.filter((i) =>
    getLabel(i).toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <GmModal
      open={open}
      title={title}
      onClose={onClose}
      footer={<GmBtn onClick={onClose}>Fechar</GmBtn>}
    >
      <div style={{ marginBottom: 10 }}>
        <input
          type="text"
          placeholder="Filtrar..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          style={{
            width: "100%",
            height: 28,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: 3,
            boxSizing: "border-box",
          }}
          autoFocus
        />
      </div>
      <div className="gm-table-wrap" style={{ maxHeight: 320 }}>
        <table className="gm-table">
          <thead>
            <tr>
              <th>Descrição</th>
              <th style={{ width: 90, textAlign: "center" }}>Selecionar</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={2} className="gm-empty">
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              filtrados.map((item) => (
                <tr key={item.id}>
                  <td>{getLabel(item)}</td>
                  <td style={{ textAlign: "center" }}>
                    <GmBtn
                      onClick={() => {
                        onSelect(item);
                        setFiltro("");
                        onClose();
                      }}
                    >
                      Selecionar
                    </GmBtn>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </GmModal>
  );
}

/* ─── Componente principal ───────────────────────────────── */

const SELECT_POPUP = "__popup__";

const selectStyle: React.CSSProperties = {
  height: 28,
  minWidth: 260,
  width: 260,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: 3,
  background: "#fff",
  boxSizing: "border-box",
};

export function GeracaoPdf() {
  const [carteirinha, setCarteirinha] = useState("");
  const [nomeBenef, setNomeBenef] = useState("");
  const [contratoBenef, setContratoBenef] = useState("");
  const [planoBenef, setPlanoBenef] = useState<Plano | null>(null);
  const [cidadeBenef, setCidadeBenef] = useState<Cidade | null>(null);

  const [codContrato, setCodContrato] = useState("");
  const [nomeContrato, setNomeContrato] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [planoContrato, setPlanoContrato] = useState<Plano | null>(null);
  const [cidadeContrato, setCidadeContrato] = useState<Cidade | null>(null);

  const [email, setEmail] = useState("");

  const [popupPlanoBenef, setPopupPlanoBenef] = useState(false);
  const [popupCidadeBenef, setPopupCidadeBenef] = useState(false);
  const [popupPlanoContrato, setPopupPlanoContrato] = useState(false);
  const [popupCidadeContrato, setPopupCidadeContrato] = useState(false);

  const [arquivos, setArquivos] = useState<ArquivoGerado[]>([]);

  const beneficiarioOk = Boolean(nomeBenef);
  const contratoOk = Boolean(nomeContrato);

  const buscarBeneficiario = () => {
    const cod = carteirinha.trim();
    if (!cod) {
      toast.error("Informe o número da carteirinha.");
      return;
    }
    const dados = BENEFICIARIOS_MOCK[cod];
    if (dados) {
      setNomeBenef(dados.nome);
      setContratoBenef(dados.contrato);
      toast.success(`Beneficiário encontrado: ${dados.nome}`);
    } else {
      setNomeBenef("");
      setContratoBenef("");
      setPlanoBenef(null);
      toast.error("Beneficiário não encontrado para a carteirinha informada.");
    }
  };

  const buscarContrato = () => {
    const cod = codContrato.trim();
    if (!cod) {
      toast.error("Informe o código do contrato.");
      return;
    }
    const contrato = CONTRATOS_MOCK[cod];
    if (contrato) {
      setNomeContrato(contrato.nome);
      setCnpj(contrato.cnpj);
      toast.success(`Contrato encontrado: ${contrato.nome}`);
    } else {
      setNomeContrato("");
      setCnpj("");
      toast.error("Contrato não encontrado para o código informado.");
    }
  };

  const gerarArquivo = () => {
    const origemBenef = beneficiarioOk;
    const origemContrato = contratoOk;
    if (!origemBenef && !origemContrato) {
      toast.error("Selecione um beneficiário ou um contrato.");
      return;
    }
    const planoSel = origemBenef ? planoBenef : planoContrato;
    const cidadeSel = origemBenef ? cidadeBenef : cidadeContrato;
    if (!planoSel) {
      toast.error("O campo Plano é obrigatório.");
      return;
    }
    const agora = formatarDataHora();
    const novo: ArquivoGerado = {
      id: `${Date.now()}`,
      guid: gerarGuid(),
      plano: planoSel.descricao,
      cidade: cidadeSel?.nome ?? "—",
      beneficiario: origemBenef ? `${carteirinha} – ${nomeBenef}` : "—",
      contrato: contratoOk ? codContrato : contratoBenef || "—",
      email: email.trim() || "—",
      usuario: "Administrador do Sistema",
      dtSolicitacao: agora,
      dtGeracao: agora,
      dtEnvioEmail: email.trim() ? agora : "—",
      status: "Gerado",
    };
    setArquivos((prev) => [novo, ...prev]);
    toast.success("Arquivo gerado e inserido na fila com sucesso!");
  };

  const baixarArquivo = (arq: ArquivoGerado) => {
    const url = `https://api.unimedcnu.coop.br/guiamedico/arquivos/${arq.guid}`;
    toast.info(url, { duration: 6000 });
  };

  const limpar = () => {
    setCarteirinha("");
    setNomeBenef("");
    setContratoBenef("");
    setPlanoBenef(null);
    setCidadeBenef(null);
    setCodContrato("");
    setNomeContrato("");
    setCnpj("");
    setPlanoContrato(null);
    setCidadeContrato(null);
    setEmail("");
  };

  const handleSelectChange = (
    val: string,
    abrirPopup: () => void,
    limparSel: () => void
  ) => {
    if (val === SELECT_POPUP) {
      abrirPopup();
      return;
    }
    if (val === "") {
      limparSel();
    }
  };

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <strong style={{ color: "#333" }}>Geração de PDF</strong>
      </div>

      <GmToolbar
        left={
          <GmBtn onClick={limpar}>
            Limpar
          </GmBtn>
        }
      />

      <div style={{ fontWeight: 600, fontSize: 15, color: "#007f87", margin: "8px 0 4px" }}>
        Geração de PDF
      </div>

      <GmSection title="Busca Beneficiário">
        <div className="gm-field">
          <span className="gm-field-addon">Beneficiário:</span>
          <div className="gm-field-control" style={{ display: "flex" }}>
            <input
              type="text"
              value={carteirinha}
              onChange={(e) => {
                setCarteirinha(e.target.value);
                setNomeBenef("");
                setContratoBenef("");
                setPlanoBenef(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && buscarBeneficiario()}
              placeholder="Campo de texto, principal"
              style={lookupInput}
            />
            <button type="button" onClick={buscarBeneficiario} title="Buscar beneficiário" style={lookupBtn}>
              <Search size={13} />
            </button>
            <input
              type="text"
              value={nomeBenef}
              readOnly
              placeholder="Preenche automaticamente ao selecionar o beneficiário"
              style={lookupNome}
            />
          </div>
        </div>

        <div className="gm-field">
          <span className="gm-field-addon">
            Plano<span className="gm-required"> *</span>:
          </span>
          <div className="gm-field-control" style={{ display: "flex" }}>
            <input
              type="text"
              readOnly
              value={planoBenef ? `${planoBenef.codigo} – ${planoBenef.descricao}` : ""}
              disabled={!beneficiarioOk}
              placeholder="Campo de texto, obrigatório"
              onClick={() => beneficiarioOk && setPopupPlanoBenef(true)}
              title={beneficiarioOk ? "" : "Selecione o beneficiário antes de informar o plano"}
              style={{
                ...lookupInput,
                width: 260,
                background: beneficiarioOk ? "#fff" : "#eee",
                cursor: beneficiarioOk ? "pointer" : "not-allowed",
                borderRadius: "3px 0 0 3px",
              }}
            />
            <button
              type="button"
              disabled={!beneficiarioOk}
              onClick={() => setPopupPlanoBenef(true)}
              title={beneficiarioOk ? "Selecionar plano" : "Selecione o beneficiário antes de informar o plano"}
              style={{
                ...lookupBtn,
                borderRadius: "0 3px 3px 0",
                cursor: beneficiarioOk ? "pointer" : "not-allowed",
                background: beneficiarioOk ? "#f5f5f5" : "#eee",
              }}
            >
              <Search size={13} />
            </button>
          </div>
        </div>

        <div className="gm-field">
          <span className="gm-field-addon">Cidade:</span>
          <div className="gm-field-control">
            <select
              value={cidadeBenef ? cidadeBenef.id : ""}
              onChange={(e) =>
                handleSelectChange(e.target.value, () => setPopupCidadeBenef(true), () => setCidadeBenef(null))
              }
              style={selectStyle}
            >
              <option value="">Combo box, opcional</option>
              <option value={SELECT_POPUP}>Selecionar...</option>
              {cidadeBenef && <option value={cidadeBenef.id}>{cidadeBenef.nome}</option>}
            </select>
          </div>
        </div>
      </GmSection>

      <GmSection title="Busca Contrato">
        <div className="gm-field">
          <span className="gm-field-addon">Contrato:</span>
          <div className="gm-field-control" style={{ display: "flex" }}>
            <input
              type="text"
              value={codContrato}
              onChange={(e) => {
                setCodContrato(e.target.value);
                setNomeContrato("");
                setCnpj("");
              }}
              onKeyDown={(e) => e.key === "Enter" && buscarContrato()}
              placeholder="Campo de texto, principal"
              style={lookupInput}
            />
            <button type="button" onClick={buscarContrato} title="Buscar contrato" style={lookupBtn}>
              <Search size={13} />
            </button>
            <input
              type="text"
              value={nomeContrato}
              readOnly
              placeholder="Preenche automaticamente ao selecionar o contrato"
              style={lookupNome}
            />
          </div>
        </div>

        <div className="gm-field">
          <span className="gm-field-addon">CNPJ:</span>
          <div className="gm-field-control">
            <input
              type="text"
              value={cnpj}
              readOnly
              placeholder="Preenche automaticamente ao selecionar o contrato"
              style={{ background: "#eee", color: "#555", width: 340 }}
            />
          </div>
        </div>

        <div className="gm-field">
          <span className="gm-field-addon">
            Plano<span className="gm-required"> *</span>:
          </span>
          <div className="gm-field-control">
            <select
              value={planoContrato ? planoContrato.id : ""}
              onChange={(e) =>
                handleSelectChange(
                  e.target.value,
                  () => setPopupPlanoContrato(true),
                  () => setPlanoContrato(null)
                )
              }
              style={selectStyle}
            >
              <option value="">Combo box, obrigatório</option>
              <option value={SELECT_POPUP}>Selecionar...</option>
              {planoContrato && <option value={planoContrato.id}>{planoContrato.descricao}</option>}
            </select>
          </div>
        </div>

        <div className="gm-field">
          <span className="gm-field-addon">Cidade:</span>
          <div className="gm-field-control">
            <select
              value={cidadeContrato ? cidadeContrato.id : ""}
              onChange={(e) =>
                handleSelectChange(
                  e.target.value,
                  () => setPopupCidadeContrato(true),
                  () => setCidadeContrato(null)
                )
              }
              style={selectStyle}
            >
              <option value="">Combo box, opcional</option>
              <option value={SELECT_POPUP}>Selecionar...</option>
              {cidadeContrato && <option value={cidadeContrato.id}>{cidadeContrato.nome}</option>}
            </select>
          </div>
        </div>
      </GmSection>

      <GmSection title="Envio">
        <div className="gm-field gm-field-wide">
          <span className="gm-field-addon">E-mail:</span>
          <div className="gm-field-control">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Campo de texto, opcional"
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
          <GmBtn
            onClick={gerarArquivo}
            style={{ background: "#007f87", color: "#fff", borderColor: "#006068" }}
          >
            <FileText size={12} />
            Gerar Arquivo
          </GmBtn>
        </div>
      </GmSection>

      <GmSection title={`Arquivos Gerados (${arquivos.length})`}>
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Plano</th>
                <th>Cidade</th>
                <th>Beneficiário</th>
                <th>Contrato</th>
                <th>E-mail</th>
                <th>Usuário</th>
                <th>Data Solicitação</th>
                <th>Data Geração</th>
                <th>Data Envio E-mail</th>
                <th>Status</th>
                <th style={{ textAlign: "center", width: 70 }}>Baixar</th>
              </tr>
            </thead>
            <tbody>
              {arquivos.length === 0 ? (
                <tr>
                  <td colSpan={11} className="gm-empty">
                    Nenhum arquivo gerado nesta sessão.
                  </td>
                </tr>
              ) : (
                arquivos.map((arq) => (
                  <tr key={arq.id}>
                    <td>{arq.plano}</td>
                    <td>{arq.cidade}</td>
                    <td>{arq.beneficiario}</td>
                    <td>{arq.contrato}</td>
                    <td>{arq.email}</td>
                    <td>{arq.usuario}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{arq.dtSolicitacao}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{arq.dtGeracao}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{arq.dtEnvioEmail}</td>
                    <td>{arq.status}</td>
                    <td style={{ textAlign: "center" }} className="gm-actions">
                      <GmBtn
                        onClick={() => baixarArquivo(arq)}
                        title={`https://api.unimedcnu.coop.br/guiamedico/arquivos/${arq.guid}`}
                        style={{ padding: "0 8px" }}
                      >
                        <Download size={13} />
                      </GmBtn>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GmSection>

      <PopupSelecao
        open={popupPlanoBenef}
        title="Selecionar Plano"
        items={PLANOS_MOCK}
        getLabel={(p) => `${p.codigo} – ${p.descricao}`}
        onSelect={setPlanoBenef}
        onClose={() => setPopupPlanoBenef(false)}
      />
      <PopupSelecao
        open={popupCidadeBenef}
        title="Selecionar Cidade"
        items={CIDADES_MOCK}
        getLabel={(c) => c.nome}
        onSelect={setCidadeBenef}
        onClose={() => setPopupCidadeBenef(false)}
      />
      <PopupSelecao
        open={popupPlanoContrato}
        title="Selecionar Plano"
        items={PLANOS_MOCK}
        getLabel={(p) => `${p.codigo} – ${p.descricao}`}
        onSelect={setPlanoContrato}
        onClose={() => setPopupPlanoContrato(false)}
      />
      <PopupSelecao
        open={popupCidadeContrato}
        title="Selecionar Cidade"
        items={CIDADES_MOCK}
        getLabel={(c) => c.nome}
        onSelect={setCidadeContrato}
        onClose={() => setPopupCidadeContrato(false)}
      />
    </GmPage>
  );
}
