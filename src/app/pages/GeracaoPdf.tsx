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

const BENEFICIARIOS_MOCK: Record<string, string> = {
  "0000001234567": "Maria Aparecida Silva",
  "0000009876543": "José Carlos Oliveira",
  "0000005551212": "Ana Paula Fernandes",
  "0000003334455": "Carlos Eduardo Souza",
};

/* ─── Helpers ────────────────────────────────────────────── */

function gerarGuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/* ─── Types ──────────────────────────────────────────────── */

type Plano = (typeof PLANOS_MOCK)[0];
type Cidade = (typeof CIDADES_MOCK)[0];

type ArquivoGerado = {
  id: string;
  guid: string;
  plano: string;
  cidade: string;
  beneficiario: string;
  email: string;
  dtGeracao: string;
  usuario: string;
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
  minWidth: 200,
  width: 200,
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
  const [planoSel, setPlanoSel] = useState<Plano | null>(null);
  const [cidadeSel, setCidadeSel] = useState<Cidade | null>(null);
  const [email, setEmail] = useState("");

  const [popupPlano, setPopupPlano] = useState(false);
  const [popupCidade, setPopupCidade] = useState(false);

  const [arquivos, setArquivos] = useState<ArquivoGerado[]>([]);

  const buscarBeneficiario = () => {
    const cod = carteirinha.trim();
    if (!cod) { toast.error("Informe o número da carteirinha."); return; }
    const nome = BENEFICIARIOS_MOCK[cod];
    if (nome) {
      setNomeBenef(nome);
      toast.success(`Beneficiário encontrado: ${nome}`);
    } else {
      setNomeBenef("");
      toast.error("Beneficiário não encontrado para a carteirinha informada.");
    }
  };

  const gerarArquivo = () => {
    if (!planoSel) { toast.error("O campo Plano é obrigatório."); return; }
    const novo: ArquivoGerado = {
      id: `${Date.now()}`,
      guid: gerarGuid(),
      plano: planoSel.descricao,
      cidade: cidadeSel?.nome ?? "—",
      beneficiario: nomeBenef ? `${carteirinha} – ${nomeBenef}` : carteirinha || "—",
      email: email.trim() || "—",
      dtGeracao: formatarDataHora(),
      usuario: "Administrador do Sistema",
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
    setPlanoSel(null);
    setCidadeSel(null);
    setEmail("");
  };

  const handlePlanoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === SELECT_POPUP) { setPopupPlano(true); return; }
    if (val === "") { setPlanoSel(null); return; }
    // already selected item re-selected — no-op
  };

  const handleCidadeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === SELECT_POPUP) { setPopupCidade(true); return; }
    if (val === "") { setCidadeSel(null); return; }
  };

  return (
    <GmPage>
      {/* breadcrumb */}
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <strong style={{ color: "#333" }}>Geração de PDF</strong>
      </div>

      {/* Toolbar — Limpar fica aqui, acima do título */}
      <GmToolbar
        left={
          <GmBtn onClick={limpar}>
            Limpar
          </GmBtn>
        }
      />

      {/* Título sem ícone */}
      <div style={{ fontWeight: 600, fontSize: 15, color: "#007f87", margin: "8px 0 4px" }}>
        Geração de PDF
      </div>

      {/* ── Grid 1: Busca ── */}
      <GmSection title="Busca Beneficiário / Plano">
        {/* Beneficiário */}
        <div className="gm-field">
          <span className="gm-field-addon">Beneficiário:</span>
          <div className="gm-field-control" style={{ display: "flex" }}>
            <input
              type="text"
              value={carteirinha}
              onChange={(e) => setCarteirinha(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && buscarBeneficiario()}
              placeholder="Nº carteirinha"
              style={{
                width: 140,
                height: 28,
                padding: "3px 8px",
                fontSize: 12,
                border: "1px solid #ccc",
                borderRadius: "3px 0 0 3px",
                boxSizing: "border-box",
              }}
            />
            <button
              type="button"
              onClick={buscarBeneficiario}
              title="Buscar beneficiário"
              style={{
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
              }}
            >
              <Search size={13} />
            </button>
            <input
              type="text"
              value={nomeBenef}
              readOnly
              placeholder="Nome do beneficiário"
              style={{
                width: 240,
                height: 28,
                padding: "3px 8px",
                fontSize: 12,
                border: "1px solid #ccc",
                borderLeft: 0,
                borderRadius: "0 3px 3px 0",
                background: "#eee",
                color: "#555",
                boxSizing: "border-box",
              }}
            />
          </div>
        </div>

        {/* Plano — select com vazio + Selecionar... */}
        <div className="gm-field">
          <span className="gm-field-addon">
            Plano<span className="gm-required"> *</span>:
          </span>
          <div className="gm-field-control">
            <select
              value={planoSel ? planoSel.id : ""}
              onChange={handlePlanoChange}
              style={selectStyle}
            >
              <option value=""></option>
              <option value={SELECT_POPUP}>Selecionar...</option>
              {planoSel && (
                <option value={planoSel.id}>{planoSel.descricao}</option>
              )}
            </select>
          </div>
        </div>

        {/* Cidade — select com vazio + Selecionar... */}
        <div className="gm-field">
          <span className="gm-field-addon">Cidade:</span>
          <div className="gm-field-control">
            <select
              value={cidadeSel ? cidadeSel.id : ""}
              onChange={handleCidadeChange}
              style={selectStyle}
            >
              <option value=""></option>
              <option value={SELECT_POPUP}>Selecionar...</option>
              {cidadeSel && (
                <option value={cidadeSel.id}>{cidadeSel.nome}</option>
              )}
            </select>
          </div>
        </div>

        {/* Email */}
        <div className="gm-field gm-field-wide">
          <span className="gm-field-addon">E-mail:</span>
          <div className="gm-field-control">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemplo.com.br"
            />
          </div>
        </div>

        {/* Botões — canto inferior direito */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
          <GmBtn onClick={buscarBeneficiario}>
            <Search size={12} />
            Buscar
          </GmBtn>
          <GmBtn
            onClick={gerarArquivo}
            style={{ background: "#007f87", color: "#fff", borderColor: "#006068" }}
          >
            <FileText size={12} />
            Gerar Arquivo
          </GmBtn>
        </div>
      </GmSection>

      {/* ── Grid 2: Arquivos gerados ── */}
      <GmSection title={`Arquivos Gerados (${arquivos.length})`}>
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Plano</th>
                <th>Cidade</th>
                <th>Beneficiário</th>
                <th>E-mail</th>
                <th>Dt. Geração</th>
                <th>Usuário</th>
                <th style={{ textAlign: "center", width: 70 }}>Baixar</th>
              </tr>
            </thead>
            <tbody>
              {arquivos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="gm-empty">
                    Nenhum arquivo gerado nesta sessão.
                  </td>
                </tr>
              ) : (
                arquivos.map((arq) => (
                  <tr key={arq.id}>
                    <td>{arq.plano}</td>
                    <td>{arq.cidade}</td>
                    <td>{arq.beneficiario}</td>
                    <td>{arq.email}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{arq.dtGeracao}</td>
                    <td>{arq.usuario}</td>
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

      {/* ── Popup Plano ── */}
      <PopupSelecao
        open={popupPlano}
        title="Selecionar Plano"
        items={PLANOS_MOCK}
        getLabel={(p) => `${p.codigo} – ${p.descricao}`}
        onSelect={setPlanoSel}
        onClose={() => setPopupPlano(false)}
      />

      {/* ── Popup Cidade ── */}
      <PopupSelecao
        open={popupCidade}
        title="Selecionar Cidade"
        items={CIDADES_MOCK}
        getLabel={(c) => c.nome}
        onSelect={setCidadeSel}
        onClose={() => setPopupCidade(false)}
      />
    </GmPage>
  );
}
