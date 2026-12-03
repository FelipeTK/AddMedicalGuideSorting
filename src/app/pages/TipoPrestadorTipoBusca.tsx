import { useState, useCallback } from "react";
import { toast } from "sonner";
import {
  GmBtn,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  GmHistoricoModal,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";
import { History, Save } from "lucide-react";

const HIST_KEY = "historico-tipo-prestador-tipo-busca";

/* ─── Tipos ──────────────────────────────────────────────── */

type LinhaRedeDireta = {
  id: string;
  tipoPrestador: string;
  especialidade: boolean;
  grupoServico: boolean;
  tipoEstabelecimento: boolean;
};

type LinhaRedeIndireta = {
  id: string;
  tipoPrestador: string;
  especialidade: boolean;
  grupoServico: boolean;
  perfilAssistencial: boolean;
};

/* ─── Mock ───────────────────────────────────────────────── */

const DADOS_DIRETA_INICIAIS: LinhaRedeDireta[] = [
  { id: "1", tipoPrestador: "1 - Consultório Médico",    especialidade: true,  grupoServico: true,  tipoEstabelecimento: false },
  { id: "2", tipoPrestador: "2 - Hospital",              especialidade: true,  grupoServico: true,  tipoEstabelecimento: true  },
  { id: "3", tipoPrestador: "3 - Laboratório",           especialidade: false, grupoServico: true,  tipoEstabelecimento: false },
  { id: "4", tipoPrestador: "4 - Pronto-Socorro",        especialidade: true,  grupoServico: true,  tipoEstabelecimento: false },
  { id: "5", tipoPrestador: "5 - Maternidade",           especialidade: true,  grupoServico: false, tipoEstabelecimento: true  },
  { id: "6", tipoPrestador: "6 - Terapia",               especialidade: true,  grupoServico: true,  tipoEstabelecimento: false },
];

const DADOS_INDIRETA_INICIAIS: LinhaRedeIndireta[] = [
  { id: "1", tipoPrestador: "1 - Consultório Médico",    especialidade: true,  grupoServico: false, perfilAssistencial: false },
  { id: "2", tipoPrestador: "2 - Hospital",              especialidade: true,  grupoServico: true,  perfilAssistencial: true  },
  { id: "3", tipoPrestador: "3 - Laboratório",           especialidade: false, grupoServico: true,  perfilAssistencial: false },
  { id: "4", tipoPrestador: "4 - Pronto-Socorro",        especialidade: true,  grupoServico: false, perfilAssistencial: true  },
  { id: "5", tipoPrestador: "5 - Maternidade",           especialidade: true,  grupoServico: false, perfilAssistencial: false },
  { id: "6", tipoPrestador: "6 - Terapia",               especialidade: true,  grupoServico: true,  perfilAssistencial: false },
];

/* ─── Checkbox célula ────────────────────────────────────── */

function Cb({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
    />
  );
}

/* ─── Helper: todos marcados? ────────────────────────────── */

function todosMarcados<T>(linhas: T[], campo: keyof T): boolean {
  return linhas.length > 0 && linhas.every((l) => Boolean(l[campo]));
}

/* ─── Componente principal ───────────────────────────────── */

export function TipoPrestadorTipoBusca() {
  const [direta, setDireta] = useState<LinhaRedeDireta[]>(DADOS_DIRETA_INICIAIS);
  const [indireta, setIndireta] = useState<LinhaRedeIndireta[]>(DADOS_INDIRETA_INICIAIS);
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  /* ── Direta: toggle individual ── */
  const toggleDireta = useCallback(
    (id: string, campo: keyof Omit<LinhaRedeDireta, "id" | "tipoPrestador">, valor: boolean) => {
      setDireta((prev) =>
        prev.map((l) => (l.id === id ? { ...l, [campo]: valor } : l))
      );
    },
    []
  );

  /* ── Direta: marcar/desmarcar todos de uma coluna ── */
  const toggleTodosDireta = useCallback(
    (campo: keyof Omit<LinhaRedeDireta, "id" | "tipoPrestador">) => {
      const todos = todosMarcados(direta, campo);
      setDireta((prev) => prev.map((l) => ({ ...l, [campo]: !todos })));
    },
    [direta]
  );

  /* ── Indireta: toggle individual ── */
  const toggleIndireta = useCallback(
    (id: string, campo: keyof Omit<LinhaRedeIndireta, "id" | "tipoPrestador">, valor: boolean) => {
      setIndireta((prev) =>
        prev.map((l) => (l.id === id ? { ...l, [campo]: valor } : l))
      );
    },
    []
  );

  /* ── Indireta: marcar/desmarcar todos de uma coluna ── */
  const toggleTodosIndireta = useCallback(
    (campo: keyof Omit<LinhaRedeIndireta, "id" | "tipoPrestador">) => {
      const todos = todosMarcados(indireta, campo);
      setIndireta((prev) => prev.map((l) => ({ ...l, [campo]: !todos })));
    },
    [indireta]
  );

  /* ── Salvar ── */
  const salvar = () => {
    const ts = formatarDataHora();
    const itens: HistoricoItem[] = [
      {
        id: `${Date.now()}-save`,
        dataHora: ts,
        usuario: "Administrador do Sistema",
        campo: "Tipo Prestador x Tipo de Busca",
        valorAnterior: "",
        valorAtual: "Configuração salva",
      },
    ];
    gravarHistorico(HIST_KEY, itens);
    toast.success("Configurações salvas com sucesso!");
  };

  /* ── Histórico ── */
  const abrirHistorico = () => {
    setHistorico(lerHistorico(HIST_KEY));
    setHistOpen(true);
  };

  /* ─ Estilos reutilizáveis ─ */
  const thStyle: React.CSSProperties = {
    padding: "7px 10px",
    textAlign: "center",
    fontWeight: 600,
    fontSize: 12,
    color: "#007f87",
    background: "#f5f9f9",
    borderBottom: "2px solid #007f87",
    whiteSpace: "nowrap",
    cursor: "default",
  };

  const thLeft: React.CSSProperties = { ...thStyle, textAlign: "left" };

  const thClick: React.CSSProperties = {
    ...thStyle,
    cursor: "pointer",
    userSelect: "none",
  };

  const tdStyle: React.CSSProperties = {
    padding: "7px 10px",
    borderTop: "1px solid #eee",
    fontSize: 12,
    verticalAlign: "middle",
  };

  const tdCenter: React.CSSProperties = { ...tdStyle, textAlign: "center" };

  return (
    <GmPage>
      {/* breadcrumb */}
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <strong style={{ color: "#333" }}>Tipo Prestador x Tipo de Busca</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={salvar} title="Salvar">
              <Save size={13} />
              Salvar
            </GmBtn>
          </>
        }
        right={
          <GmBtn onClick={abrirHistorico} title="Histórico">
            <History size={13} />
            Histórico
          </GmBtn>
        }
      />

      <div style={{ fontWeight: 600, fontSize: 15, color: "#007f87", margin: "8px 0 4px" }}>
        Tipo Prestador x Tipo de Busca
      </div>

      {/* ── Rede Direta ── */}
      <GmSection title="Rede Direta">
        <div className="gm-table-wrap">
          <table className="gm-table" style={{ tableLayout: "fixed" }}>
            <colgroup>
              <col style={{ width: "34%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "22%" }} />
              <col style={{ width: "8%" }} />
            </colgroup>
            <thead>
              <tr>
                <th style={thLeft}>Tipo Prestador</th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosDireta("especialidade")}
                >
                  Especialidade
                </th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosDireta("grupoServico")}
                >
                  Grupo de Serviço
                </th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosDireta("tipoEstabelecimento")}
                >
                  Tipo de Estabelecimento
                </th>
                {/* coluna de "marcar linha toda" */}
                <th style={thStyle} title="Marcar/desmarcar linha inteira">
                  <input
                    type="checkbox"
                    title="Marcar/desmarcar todos os campos de todas as linhas"
                    checked={
                      todosMarcados(direta, "especialidade") &&
                      todosMarcados(direta, "grupoServico") &&
                      todosMarcados(direta, "tipoEstabelecimento")
                    }
                    onChange={(e) => {
                      const v = e.target.checked;
                      setDireta((prev) =>
                        prev.map((l) => ({
                          ...l,
                          especialidade: v,
                          grupoServico: v,
                          tipoEstabelecimento: v,
                        }))
                      );
                    }}
                    style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {direta.map((linha, idx) => (
                <tr key={linha.id} style={{ background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={tdStyle}>{linha.tipoPrestador}</td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.especialidade}
                      onChange={(v) => toggleDireta(linha.id, "especialidade", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.grupoServico}
                      onChange={(v) => toggleDireta(linha.id, "grupoServico", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.tipoEstabelecimento}
                      onChange={(v) => toggleDireta(linha.id, "tipoEstabelecimento", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <input
                      type="checkbox"
                      title="Marcar/desmarcar todos os campos desta linha"
                      checked={linha.especialidade && linha.grupoServico && linha.tipoEstabelecimento}
                      onChange={(e) => {
                        const v = e.target.checked;
                        setDireta((prev) =>
                          prev.map((l) =>
                            l.id === linha.id
                              ? { ...l, especialidade: v, grupoServico: v, tipoEstabelecimento: v }
                              : l
                          )
                        );
                      }}
                      style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small className="gm-help">
          Clique no título da coluna para marcar/desmarcar todos. Checkbox à direita marca/desmarca toda a linha.
        </small>
      </GmSection>

      {/* ── Rede Indireta ── */}
      <GmSection title="Rede Indireta">
        <div className="gm-table-wrap">
          <table className="gm-table" style={{ tableLayout: "fixed" }}>
            <colgroup>
              <col style={{ width: "34%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "22%" }} />
              <col style={{ width: "8%" }} />
            </colgroup>
            <thead>
              <tr>
                <th style={thLeft}>Tipo Prestador</th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosIndireta("especialidade")}
                >
                  Especialidade
                </th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosIndireta("grupoServico")}
                >
                  Grupo de Serviço
                </th>
                <th
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleTodosIndireta("perfilAssistencial")}
                >
                  Perfil Assistencial
                </th>
                <th style={thStyle} title="Marcar/desmarcar linha inteira">
                  <input
                    type="checkbox"
                    title="Marcar/desmarcar todos os campos de todas as linhas"
                    checked={
                      todosMarcados(indireta, "especialidade") &&
                      todosMarcados(indireta, "grupoServico") &&
                      todosMarcados(indireta, "perfilAssistencial")
                    }
                    onChange={(e) => {
                      const v = e.target.checked;
                      setIndireta((prev) =>
                        prev.map((l) => ({
                          ...l,
                          especialidade: v,
                          grupoServico: v,
                          perfilAssistencial: v,
                        }))
                      );
                    }}
                    style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {indireta.map((linha, idx) => (
                <tr key={linha.id} style={{ background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={tdStyle}>{linha.tipoPrestador}</td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.especialidade}
                      onChange={(v) => toggleIndireta(linha.id, "especialidade", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.grupoServico}
                      onChange={(v) => toggleIndireta(linha.id, "grupoServico", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <Cb
                      checked={linha.perfilAssistencial}
                      onChange={(v) => toggleIndireta(linha.id, "perfilAssistencial", v)}
                    />
                  </td>
                  <td style={tdCenter}>
                    <input
                      type="checkbox"
                      title="Marcar/desmarcar todos os campos desta linha"
                      checked={linha.especialidade && linha.grupoServico && linha.perfilAssistencial}
                      onChange={(e) => {
                        const v = e.target.checked;
                        setIndireta((prev) =>
                          prev.map((l) =>
                            l.id === linha.id
                              ? { ...l, especialidade: v, grupoServico: v, perfilAssistencial: v }
                              : l
                          )
                        );
                      }}
                      style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small className="gm-help">
          Clique no título da coluna para marcar/desmarcar todos. Checkbox à direita marca/desmarca toda a linha.
        </small>
      </GmSection>

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
      />
    </GmPage>
  );
}
