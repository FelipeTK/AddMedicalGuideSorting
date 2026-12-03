import { useCallback, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  GmBtn,
  GmField,
  GmHelp,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  GmHistoricoModal,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";
import { Eraser, History, Save } from "lucide-react";

const HIST_KEY = "historico-tipo-prestador-tipo-busca";

type TipoRede = "" | "Direta" | "Indireta";

type LinhaRedeDireta = {
  id: string;
  tipoPrestador: string;
  especialidade: boolean;
  grupoServico: boolean;
  tipoEstabelecimento: boolean;
  divGuiaMedico: boolean;
  urgEmergencia: boolean;
};

type LinhaRedeIndireta = {
  id: string;
  tipoPrestador: string;
  especialidade: boolean;
  grupoServico: boolean;
  perfilAssistencial: boolean;
  areaAtuacao: boolean;
  divGuiaMedico: boolean;
  urgEmergencia: boolean;
};

type Campo<T> = {
  key: keyof T & string;
  label: string;
};

const CAMPOS_DIRETA: Campo<LinhaRedeDireta>[] = [
  { key: "especialidade", label: "Especialidade" },
  { key: "grupoServico", label: "Grupo de Serviço" },
  { key: "tipoEstabelecimento", label: "Tipo de Estabelecimento" },
  { key: "divGuiaMedico", label: "Div. Guia Médico" },
  { key: "urgEmergencia", label: "Urg/Emergência" },
];

const CAMPOS_INDIRETA: Campo<LinhaRedeIndireta>[] = [
  { key: "especialidade", label: "Especialidade" },
  { key: "grupoServico", label: "Grupo de Serviço" },
  { key: "perfilAssistencial", label: "Perfil Assistencial" },
  { key: "areaAtuacao", label: "Área de Atuação" },
  { key: "divGuiaMedico", label: "Div. Guia Médico" },
  { key: "urgEmergencia", label: "Urg/Emergência" },
];

function linhaDireta(codigo: number, nome: string): LinhaRedeDireta {
  return {
    id: String(codigo),
    tipoPrestador: `${codigo} - ${nome}`,
    especialidade: false,
    grupoServico: false,
    tipoEstabelecimento: false,
    divGuiaMedico: false,
    urgEmergencia: false,
  };
}

function linhaIndireta(codigo: number, nome: string): LinhaRedeIndireta {
  return {
    id: String(codigo),
    tipoPrestador: `${codigo} - ${nome}`,
    especialidade: false,
    grupoServico: false,
    perfilAssistencial: false,
    areaAtuacao: false,
    divGuiaMedico: false,
    urgEmergencia: false,
  };
}

const DADOS_DIRETA_INICIAIS: LinhaRedeDireta[] = [
  linhaDireta(1, "CONSULTORIO MEDICO"),
  linhaDireta(2, "HOSPITAL"),
  linhaDireta(3, "LABORATORIO"),
  linhaDireta(4, "CLINICA"),
  linhaDireta(5, "PARCEIRO COMERCIAL"),
  linhaDireta(6, "CENTRO DE DIAGNOSE E TERAPIA"),
  linhaDireta(7, "PRONTO SOCORRO"),
  linhaDireta(8, "HOSPITAL DE CATEGORIA DIFERENCIADA"),
  linhaDireta(9, "INTERCAMBIO"),
  linhaDireta(10, "HOME CARE"),
  linhaDireta(11, "PSICOLOGO"),
  linhaDireta(12, "FONOAUDIOLOGO"),
  linhaDireta(13, "FARMACIA"),
  linhaDireta(14, "RECURSO TERCEIRO - DENTRO DO HOSPITAL"),
  linhaDireta(15, "BANCO DE SANGUE"),
  linhaDireta(16, "LABORATÓRIO TERCEIRO - DENTRO HOSPITAL"),
  linhaDireta(17, "CLINICA TERCEIRO -  DENTRO DO HOSPITAL"),
  linhaDireta(18, "CENTRO DIAGNOSE TERCEIRO - DENTRO  DO HOSPITAL"),
  linhaDireta(19, "SERV. ANESTESIA TERCEIRO - DENTRO DO HOSPITAL"),
  linhaDireta(20, "REMOÇÃO"),
  linhaDireta(21, "PRONTO SOCORRO ADULTO"),
  linhaDireta(22, "PRONTO SOCORRO CARDIOLOGIA"),
  linhaDireta(23, "PRONTO SOCORRO ORTOPEDIA"),
  linhaDireta(24, "PRONTO SOCORRO OTORRINOLARINGOLOGIA"),
  linhaDireta(25, "PRONTO SOCORRO PEDIATRIA"),
  linhaDireta(26, "PRONTO SOCORRO PSQUIATRIA"),
  linhaDireta(27, "MATERNIDADE"),
  linhaDireta(28, "FONOAUDIOLOGIA E PSICOLOGIA"),
  linhaDireta(29, "HOSPITAL DE RETAGUARDA"),
  linhaDireta(30, "ASSOCIAÇÕES"),
  linhaDireta(31, "CLINICA ESPECIALIZADA EM ONCOLOGIA"),
  linhaDireta(32, "COOPERATIVAS"),
  linhaDireta(33, "PRONTO SOCORRO GINECOLOGIA"),
  linhaDireta(34, "PRONTO SOCORRO OFTALMOLOGIA"),
  linhaDireta(35, "PRONTO SOCORRO OBSTETRICIA"),
  linhaDireta(36, "HOSPITAL DIA"),
  linhaDireta(37, "CIRURGIA BARIÁTRICA"),
  linhaDireta(38, "FORNECEDOR ASSISTENCIAL - INSUMOS"),
  linhaDireta(39, "FORNECEDOR ASSISTENCIAL - OPME"),
  linhaDireta(40, "FORNECEDOR ASSISTENCIAL - MEDICAMENTO"),
  linhaDireta(41, "FORNECEDOR ASSISTENCIAL HOMOLOGADO - INSUMOS"),
  linhaDireta(42, "FORNECEDOR ASSISTENCIAL HOMOLOGADO - OPME"),
  linhaDireta(43, "FORNECEDOR ASSISTENCIAL HOMOLOGADO - MEDICAMENTOS"),
  linhaDireta(44, "EMPRESA RECEBEDORA"),
  linhaDireta(45, "HOSPITAL ESPECIALIZADO EM CARDIOLOGIA"),
  linhaDireta(46, "HOSPITAL ESPECIALIZADO EM CIRURGIA PLASTICA"),
  linhaDireta(47, "HOSPITAL ESPECIALIZADO EM NEUROLOGIA"),
  linhaDireta(48, "HOSPITAL ESPECIALIZADO EM OFTALMOLOGIA"),
  linhaDireta(49, "HOSPITAL ESPECIALIZADO EM ONCOLOGIA"),
  linhaDireta(50, "HOSPITAL ESPECIALIZADO EM ORTOPEDIA / TRAUMATOLOGIA"),
  linhaDireta(51, "HOSPITAL ESPECIALIZADO EM OTORRINOLARINGOLOGIA"),
  linhaDireta(52, "HOSPITAL ESPECIALIZADO EM PEDIATRIA"),
  linhaDireta(53, "HOSPITAL ESPECIALIZADO EM PSIQUIATRIA"),
  linhaDireta(54, "HOSPITAL ESPECIALIZADO EM QUEIMADOS"),
  linhaDireta(55, "HOSPITAL ESPECIALIZADO EM UROLOGIA / NEFROLOGIA"),
  linhaDireta(56, "HOSPITAL GERAL"),
  linhaDireta(58, "HOSPITAL DE TRANSIÇÃO / CUIDADOS PALIATIVOS"),
  linhaDireta(59, "CLINICAS ATENDIMENTO TEA"),
];

const DADOS_INDIRETA_INICIAIS: LinhaRedeIndireta[] = [
  linhaIndireta(1, "Médico"),
  linhaIndireta(2, "Hospital"),
  linhaIndireta(3, "Laboratório"),
  linhaIndireta(4, "Clínica"),
  linhaIndireta(5, "Pessoa Física - Não Médico"),
  linhaIndireta(6, "Centro de diagnósticos"),
  linhaIndireta(7, "Parceiro comercial"),
  linhaIndireta(8, "Home Care - Atendimentos Domiciliares"),
  linhaIndireta(9, "Cooperativa"),
  linhaIndireta(10, "Hospital Dia"),
  linhaIndireta(11, "Pronto Atendimento"),
  linhaIndireta(12, "Pronto Socorro"),
  linhaIndireta(13, "Clínica de Especialidade"),
  linhaIndireta(14, "Centro de Oncologia"),
  linhaIndireta(15, "Centro Multiprofissional"),
  linhaIndireta(16, "Centro de Hemodiálise"),
  linhaIndireta(17, "Centro de Hemodinâmica"),
  linhaIndireta(18, "Remoção"),
  linhaIndireta(20, "Unidade de Internação Terceirizada"),
];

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

function linhaTodaMarcada<T extends { id: string; tipoPrestador: string }>(
  linha: T,
  campos: Campo<T>[],
): boolean {
  return campos.every((c) => Boolean(linha[c.key]));
}

function todosMarcados<T extends { id: string; tipoPrestador: string }>(
  linhas: T[],
  campo: Campo<T>["key"],
): boolean {
  return linhas.length > 0 && linhas.every((l) => Boolean(l[campo]));
}

function todasLinhasMarcadas<T extends { id: string; tipoPrestador: string }>(
  linhas: T[],
  campos: Campo<T>[],
): boolean {
  return linhas.length > 0 && linhas.every((l) => linhaTodaMarcada(l, campos));
}

function GridFlags<T extends { id: string; tipoPrestador: string }>({
  linhas,
  campos,
  onChange,
}: {
  linhas: T[];
  campos: Campo<T>[];
  onChange: (next: T[]) => void;
}) {
  const thStyle: CSSProperties = {
    padding: "7px 10px",
    textAlign: "center",
    fontWeight: 600,
    fontSize: 12,
    color: "#007f87",
    background: "#f5f9f9",
    borderBottom: "2px solid #007f87",
    whiteSpace: "nowrap",
  };
  const thLeft: CSSProperties = { ...thStyle, textAlign: "left" };
  const thClick: CSSProperties = { ...thStyle, cursor: "pointer", userSelect: "none" };
  const tdStyle: CSSProperties = {
    padding: "7px 10px",
    borderTop: "1px solid #eee",
    fontSize: 12,
    verticalAlign: "middle",
  };
  const tdCenter: CSSProperties = { ...tdStyle, textAlign: "center" };

  const toggleCampo = (id: string, key: Campo<T>["key"], valor: boolean) => {
    onChange(linhas.map((l) => (l.id === id ? { ...l, [key]: valor } : l)));
  };

  const toggleColuna = (key: Campo<T>["key"]) => {
    const marcar = !todosMarcados(linhas, key);
    onChange(linhas.map((l) => ({ ...l, [key]: marcar })));
  };

  const toggleLinha = (id: string, valor: boolean) => {
    onChange(
      linhas.map((l) => {
        if (l.id !== id) return l;
        const next = { ...l };
        campos.forEach((c) => {
          next[c.key] = valor as T[typeof c.key];
        });
        return next;
      }),
    );
  };

  const toggleTodas = (valor: boolean) => {
    onChange(
      linhas.map((l) => {
        const next = { ...l };
        campos.forEach((c) => {
          next[c.key] = valor as T[typeof c.key];
        });
        return next;
      }),
    );
  };

  return (
    <>
      <div className="gm-table-wrap">
        <table className="gm-table">
          <thead>
            <tr>
              <th style={thLeft}>Tipo Prestador</th>
              {campos.map((campo) => (
                <th
                  key={campo.key}
                  style={thClick}
                  title="Marcar/desmarcar todos"
                  onClick={() => toggleColuna(campo.key)}
                >
                  {campo.label}
                </th>
              ))}
              <th style={thStyle} title="Marcar/desmarcar linha inteira">
                <input
                  type="checkbox"
                  title="Marcar/desmarcar todos os campos de todas as linhas"
                  checked={todasLinhasMarcadas(linhas, campos)}
                  onChange={(e) => toggleTodas(e.target.checked)}
                  style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha, idx) => (
              <tr key={linha.id} style={{ background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                <td style={tdStyle}>{linha.tipoPrestador}</td>
                {campos.map((campo) => (
                  <td key={campo.key} style={tdCenter}>
                    <Cb
                      checked={Boolean(linha[campo.key])}
                      onChange={(v) => toggleCampo(linha.id, campo.key, v)}
                    />
                  </td>
                ))}
                <td style={tdCenter}>
                  <input
                    type="checkbox"
                    title="Marcar/desmarcar todos os campos desta linha"
                    checked={linhaTodaMarcada(linha, campos)}
                    onChange={(e) => toggleLinha(linha.id, e.target.checked)}
                    style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#007f87" }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GmHelp>
        Clique no título da coluna para marcar/desmarcar todos. Checkbox à direita marca/desmarca toda a linha.
      </GmHelp>
    </>
  );
}

export function TipoPrestadorTipoBusca() {
  const [tipoRede, setTipoRede] = useState<TipoRede>("");
  const [direta, setDireta] = useState<LinhaRedeDireta[]>(DADOS_DIRETA_INICIAIS);
  const [indireta, setIndireta] = useState<LinhaRedeIndireta[]>(DADOS_INDIRETA_INICIAIS);
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const limpar = useCallback(() => {
    setTipoRede("");
  }, []);

  const salvar = () => {
    if (!tipoRede) {
      toast.error("Selecione o tipo de rede.");
      return;
    }
    const ts = formatarDataHora();
    const itens: HistoricoItem[] = [
      {
        id: `${Date.now()}-save`,
        dataHora: ts,
        usuario: "Administrador do Sistema",
        campo: "Tipo Prestador x Tipo de Busca",
        valorAnterior: "",
        valorAtual: `Configuração da rede ${tipoRede.toLowerCase()} salva`,
      },
    ];
    gravarHistorico(HIST_KEY, itens);
    toast.success("Configurações salvas com sucesso!");
  };

  const abrirHistorico = () => {
    setHistorico(lerHistorico(HIST_KEY));
    setHistOpen(true);
  };

  const tituloGrid = tipoRede === "Indireta" ? "Rede Indireta" : "Rede Direta";

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <strong style={{ color: "#333" }}>Tipo Prestador x Tipo de Busca</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar} title="Limpar">
              <Eraser size={13} />
              Limpar
            </GmBtn>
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

      <GmSection title="Tipo de Rede">
        <div className="gm-toolbar-row" style={{ alignItems: "center" }}>
          <GmField label="Tipo de Rede" wide>
            <select
              value={tipoRede}
              onChange={(e) => setTipoRede(e.target.value as TipoRede)}
              style={{ minWidth: 280, width: 280 }}
            >
              <option value=""></option>
              <option value="Direta">Direta</option>
              <option value="Indireta">Indireta</option>
            </select>
          </GmField>
        </div>
        <GmHelp>Selecione o tipo de rede para exibir a grade de tipos de prestador.</GmHelp>
      </GmSection>

      {tipoRede === "Direta" ? (
        <GmSection title={tituloGrid}>
          <GridFlags linhas={direta} campos={CAMPOS_DIRETA} onChange={setDireta} />
        </GmSection>
      ) : null}

      {tipoRede === "Indireta" ? (
        <GmSection title={tituloGrid}>
          <GridFlags linhas={indireta} campos={CAMPOS_INDIRETA} onChange={setIndireta} />
        </GmSection>
      ) : null}

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
      />
    </GmPage>
  );
}
