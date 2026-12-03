import { useId, useState } from "react";
import { toast } from "sonner";
import { Grid3X3, Search, X } from "lucide-react";
import { GmBtn } from "./gm/GmPrimitives";

type Prestador = {
  codigo: string;
  nome: string;
  operadora: string;
  situacao: string;
  vinculacao: string;
};

const PRESTADORES_MOCK: Prestador[] = [
  {
    codigo: "002566443",
    nome: "Clinica de Fraturas e Ortopedia Artur Alvim",
    operadora: "1 - CNU V12",
    situacao: "Ativo",
    vinculacao: "Credenciado",
  },
  {
    codigo: "001234567",
    nome: "Hospital São Lucas",
    operadora: "1 - CNU V12",
    situacao: "Ativo",
    vinculacao: "Cooperado",
  },
  {
    codigo: "003456789",
    nome: "Clínica Médica Central",
    operadora: "1 - CNU V12",
    situacao: "Inativo",
    vinculacao: "Credenciado",
  },
];

const PRESTADOR_TESTE = PRESTADORES_MOCK[0];

const OPERADORA_PADRAO = "1 - CNU V12";

const headerInputStyle = (editavel: boolean, width: number): React.CSSProperties => ({
  width,
  height: 24,
  padding: "2px 6px",
  border: "1px solid #ccc",
  borderRadius: 2,
  fontSize: 12,
  background: editavel ? "#fff" : "#eee",
});

type InfoComplementares = {
  redePremium: "S" | "N";
  preferencial: "S" | "N";
  divulgacao: "S" | "N";
  recursosProprios: "S" | "N";
  divulgaAns: "S" | "N";
  observacao: string;
  pertenceOperadora: "S" | "N";
  criticaEquipeMedica: string;
  cobExclusiva: "S" | "N";
  nomeGuiaMedico: string;
  pontuacaoPdqs: string;
  classe: string;
};

const INFO_VAZIO: InfoComplementares = {
  redePremium: "N",
  preferencial: "S",
  divulgacao: "S",
  recursosProprios: "N",
  divulgaAns: "S",
  observacao: "",
  pertenceOperadora: "N",
  criticaEquipeMedica: "",
  cobExclusiva: "N",
  nomeGuiaMedico: "",
  pontuacaoPdqs: "01",
  classe: "",
};

const MENU_ITEMS = [
  "Dados Cadastrais",
  "Informações Complementares",
  "Documentação",
  "Tipo Estabelecimento",
  "Rede Atendimento",
  "Endereços Atendimento",
  "Endereços",
  "Entrega / Forma Cálculo",
  "Capitation",
];

function RadioGroup({
  value,
  onChange,
  disabled,
}: {
  value: "S" | "N";
  onChange: (v: "S" | "N") => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="gm-control-box" style={{ display: "flex", gap: 12, alignItems: "center", minWidth: "auto" }}>
      <label className="gm-radio-inline">
        <input
          type="radio"
          name={id}
          checked={value === "S"}
          onChange={() => onChange("S")}
          disabled={disabled}
        />
        &nbsp;Sim
      </label>
      <label className="gm-radio-inline">
        <input
          type="radio"
          name={id}
          checked={value === "N"}
          onChange={() => onChange("N")}
          disabled={disabled}
        />
        &nbsp;Não
      </label>
    </div>
  );
}

function FieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="gm-field" style={{ width: "100%", display: "table" }}>
      <span className="gm-field-addon" style={{ width: 190, minWidth: 190 }}>
        {label}:
      </span>
      <div className="gm-field-control">{children}</div>
    </div>
  );
}

function DadosCadastraisTab({ prestador }: { prestador: Prestador }) {
  return (
    <div style={{ padding: "12px 0" }}>
      <FieldRow label="Código">
        <input type="text" readOnly value={prestador.codigo} style={{ background: "#eee", color: "#555" }} />
      </FieldRow>
      <FieldRow label="Nome">
        <input
          type="text"
          readOnly
          value={prestador.nome}
          style={{ background: "#eee", color: "#555", minWidth: 400, width: 400 }}
        />
      </FieldRow>
      <FieldRow label="Situação">
        <input type="text" readOnly value={prestador.situacao} style={{ background: "#eee", color: "#555" }} />
      </FieldRow>
      <FieldRow label="Vinculação">
        <input type="text" readOnly value={prestador.vinculacao} style={{ background: "#eee", color: "#555" }} />
      </FieldRow>
      <p style={{ color: "#777", fontSize: 12, marginTop: 16 }}>
        Demais dados cadastrais disponíveis no sistema principal.
      </p>
    </div>
  );
}

function InformacoesComplementaresTab({
  prestador,
}: {
  prestador: Prestador;
}) {
  const storageKey = `info-complementares-${prestador.codigo}`;
  const load = (): InfoComplementares => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return { ...INFO_VAZIO, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return { ...INFO_VAZIO, nomeGuiaMedico: prestador.nome.toUpperCase() };
  };

  const [dados, setDados] = useState<InfoComplementares>(load);
  const [saved, setSaved] = useState(load);
  const alterado = JSON.stringify(dados) !== JSON.stringify(saved);

  const set = <K extends keyof InfoComplementares>(k: K, v: InfoComplementares[K]) =>
    setDados((prev) => ({ ...prev, [k]: v }));

  const copiar = () => {
    const texto = Object.entries(dados)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    navigator.clipboard.writeText(texto).catch(() => {});
    toast.success("Dados copiados para a área de transferência.");
  };

  const salvar = () => {
    localStorage.setItem(storageKey, JSON.stringify(dados));
    setSaved({ ...dados });
    toast.success("Informações complementares salvas com sucesso.");
  };

  const cancelar = () => {
    setDados({ ...saved });
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
          borderBottom: "1px solid #e5e5e5",
          paddingBottom: 8,
        }}
      >
        <span style={{ fontWeight: 600, color: "#333", fontSize: 13 }}>Informações Complementares</span>
        <div style={{ display: "flex", gap: 6 }}>
          <GmBtn onClick={salvar} disabled={!alterado}>
            Salvar
          </GmBtn>
          <GmBtn onClick={cancelar} disabled={!alterado}>
            Cancelar
          </GmBtn>
          <GmBtn onClick={copiar}>Copiar</GmBtn>
        </div>
      </div>

      <FieldRow label="Rede Premium">
        <RadioGroup
          value={dados.redePremium}
          onChange={(v) => set("redePremium", v)}
        />
      </FieldRow>

      <FieldRow label="Preferencial">
        <RadioGroup
          value={dados.preferencial}
          onChange={(v) => set("preferencial", v)}
        />
      </FieldRow>

      <FieldRow label="Divulgação">
        <RadioGroup
          value={dados.divulgacao}
          onChange={(v) => set("divulgacao", v)}
        />
      </FieldRow>

      <FieldRow label="Recurso Próprio">
        <RadioGroup
          value={dados.recursosProprios}
          onChange={(v) => set("recursosProprios", v)}
        />
      </FieldRow>

      <FieldRow label="Divulga prestador à ANS">
        <RadioGroup
          value={dados.divulgaAns}
          onChange={(v) => set("divulgaAns", v)}
        />
      </FieldRow>

      <FieldRow label="Observação">
        <textarea
          value={dados.observacao}
          onChange={(e) => set("observacao", e.target.value)}
          rows={3}
          className="gm-textarea"
          style={{
            minWidth: 400,
            width: 400,
            background: "#fff",
            color: "#333",
          }}
        />
      </FieldRow>

      <FieldRow label="Pertence a Operadora">
        <RadioGroup
          value={dados.pertenceOperadora}
          onChange={(v) => set("pertenceOperadora", v)}
        />
      </FieldRow>

      <FieldRow label="Critica equipe médica">
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <input
            type="text"
            value={dados.criticaEquipeMedica}
            onChange={(e) => set("criticaEquipeMedica", e.target.value)}
            style={{
              height: 28,
              width: 120,
              padding: "3px 8px",
              fontSize: 12,
              border: "1px solid #ccc",
              borderRadius: "0 0 0 0",
              background: "#fff",
              color: "#333",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            style={{
              height: 28,
              width: 28,
              border: "1px solid #ccc",
              borderRadius: "0 3px 3px 0",
              background: "#f5f5f5",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            title="Selecionar"
          >
            <Grid3X3 style={{ width: 12, height: 12 }} />
          </button>
        </div>
      </FieldRow>

      <FieldRow label="Cobrança Exclusiva?">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <RadioGroup
            value={dados.cobExclusiva}
            onChange={(v) => set("cobExclusiva", v)}
          />
          <span style={{ fontSize: 11, color: "#555" }}>
            (Apresentação de cobrança da equipe exclusivamente pelo cirurgião, exceto anestesista.)
          </span>
        </div>
      </FieldRow>

      <FieldRow label="Nome Guia Médico">
        <input
          type="text"
          value={dados.nomeGuiaMedico}
          onChange={(e) => set("nomeGuiaMedico", e.target.value)}
          style={{
            height: 28,
            minWidth: 400,
            width: 400,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: "#fff",
            color: "#333",
            boxSizing: "border-box",
          }}
        />
      </FieldRow>

      <FieldRow label="Pontuação PDQS">
        <select
          value={dados.pontuacaoPdqs}
          onChange={(e) => set("pontuacaoPdqs", e.target.value)}
          style={{
            height: 28,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: "#fff",
            boxSizing: "border-box",
          }}
        >
          {["01", "02", "03", "04", "05"].map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </FieldRow>

      <FieldRow label="Classe">
        <select
          value={dados.classe}
          onChange={(e) => set("classe", e.target.value)}
          style={{
            height: 28,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: "#fff",
            boxSizing: "border-box",
          }}
        >
          <option value="">Selecione...</option>
          <option value="A">A</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>
      </FieldRow>
    </div>
  );
}

function PlaceholderTab({ nome }: { nome: string }) {
  return (
    <div style={{ padding: "24px 0", color: "#777", fontSize: 12 }}>
      Seção <strong>{nome}</strong> — dados disponíveis no sistema principal.
    </div>
  );
}

function ResultadoBusca({
  buscou,
  resultados,
  onSelecionar,
}: {
  buscou: boolean;
  resultados: Prestador[];
  onSelecionar: (p: Prestador) => void;
}) {
  if (!buscou) {
    return (
      <div style={{ padding: "24px 0", color: "#777", fontSize: 12 }}>
        Informe o código ou o nome do prestador no cabeçalho e pressione <strong>Enter</strong> para
        pesquisar.
      </div>
    );
  }

  if (resultados.length === 0) {
    return <p className="gm-empty">Nenhum prestador encontrado com os filtros informados.</p>;
  }

  return (
    <div className="gm-table-wrap">
      <table className="gm-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Nome</th>
            <th>Operadora</th>
            <th>Situação</th>
            <th>Vinculação</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          {resultados.map((p) => (
            <tr key={p.codigo}>
              <td>{p.codigo}</td>
              <td>{p.nome}</td>
              <td>{p.operadora}</td>
              <td>
                <span className={p.situacao === "Ativo" ? "gm-status-ativo" : "gm-status-inativo"}>
                  {p.situacao}
                </span>
              </td>
              <td>{p.vinculacao}</td>
              <td className="gm-actions">
                <button className="gm-link" onClick={() => onSelecionar(p)}>
                  Selecionar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AlteracaoPrestadorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [abaAtiva, setAbaAtiva] = useState("Informações Complementares");
  const [prestador, setPrestador] = useState<Prestador | null>(PRESTADOR_TESTE);
  const [codBusca, setCodBusca] = useState(PRESTADOR_TESTE.codigo);
  const [nomeBusca, setNomeBusca] = useState(PRESTADOR_TESTE.nome);
  const [resultados, setResultados] = useState<Prestador[]>([]);
  const [buscou, setBuscou] = useState(false);

  if (!open) return null;

  const selecionar = (p: Prestador) => {
    setPrestador(p);
    setCodBusca(p.codigo);
    setNomeBusca(p.nome);
  };

  const buscar = () => {
    const filtrados = PRESTADORES_MOCK.filter((p) => {
      const matchCod = !codBusca || p.codigo.includes(codBusca.trim());
      const matchNome =
        !nomeBusca || p.nome.toLowerCase().includes(nomeBusca.trim().toLowerCase());
      return matchCod && matchNome;
    });
    setResultados(filtrados);
    setBuscou(true);
    if (filtrados.length === 1) selecionar(filtrados[0]);
  };

  const limpar = () => {
    setPrestador(null);
    setCodBusca("");
    setNomeBusca("");
    setResultados([]);
    setBuscou(false);
  };

  const fechar = () => {
    limpar();
    selecionar(PRESTADOR_TESTE);
    setAbaAtiva("Informações Complementares");
    onClose();
  };

  const onKeyDownBusca = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") buscar();
  };

  const renderConteudo = () => {
    if (!prestador) {
      return <ResultadoBusca buscou={buscou} resultados={resultados} onSelecionar={selecionar} />;
    }
    switch (abaAtiva) {
      case "Dados Cadastrais":
        return <DadosCadastraisTab prestador={prestador} />;
      case "Informações Complementares":
        return <InformacoesComplementaresTab key={prestador.codigo} prestador={prestador} />;
      default:
        return <PlaceholderTab nome={abaAtiva} />;
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        zIndex: 200040,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "32px 16px 24px",
        overflowY: "auto",
      }}
      onClick={fechar}
    >
      <div
        style={{
          background: "#fff",
          width: "100%",
          maxWidth: 1100,
          borderRadius: 2,
          boxShadow: "0 5px 15px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Barra superior verde com dados do prestador */}
        <div
          style={{
            background: "#c8e6c9",
            padding: "10px 14px",
            borderBottom: "1px solid #a5d6a7",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              fontSize: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 600, color: "#333" }}>Prestador:</span>
              <input
                type="text"
                autoFocus
                readOnly={!!prestador}
                value={codBusca}
                onChange={(e) => setCodBusca(e.target.value)}
                onKeyDown={onKeyDownBusca}
                placeholder="Código"
                style={headerInputStyle(!prestador, 90)}
              />
              <input
                type="text"
                readOnly={!!prestador}
                value={nomeBusca}
                onChange={(e) => setNomeBusca(e.target.value)}
                onKeyDown={onKeyDownBusca}
                placeholder="Nome do prestador"
                style={headerInputStyle(!prestador, 420)}
              />
              {prestador ? (
                <GmBtn onClick={limpar} title="Trocar prestador">
                  <X className="w-3.5 h-3.5" />
                </GmBtn>
              ) : (
                <GmBtn onClick={buscar} title="Pesquisar">
                  <Search className="w-3.5 h-3.5" />
                </GmBtn>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 600, color: "#333" }}>Operadora:</span>
              <select
                value={prestador?.operadora ?? OPERADORA_PADRAO}
                onChange={() => {}}
                style={{
                  height: 24,
                  padding: "2px 6px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 12,
                }}
              >
                <option>{prestador?.operadora ?? OPERADORA_PADRAO}</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
              <span style={{ fontWeight: 600, color: "#333" }}>Situação na operadora:</span>
              <input
                type="text"
                readOnly
                value={prestador?.situacao ?? ""}
                style={headerInputStyle(false, 80)}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 12 }}>
            <span style={{ fontWeight: 600, color: "#333" }}>Vinculação:</span>
            <input
              type="text"
              readOnly
              value={prestador?.vinculacao ?? ""}
              style={headerInputStyle(false, 140)}
            />
          </div>
        </div>

        {/* Corpo: sidebar + conteúdo */}
        <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
          {/* Sidebar */}
          <div
            style={{
              width: 210,
              flexShrink: 0,
              borderRight: "1px solid #e5e5e5",
              background: "#f5f5f5",
              overflowY: "auto",
            }}
          >
            {MENU_ITEMS.map((item) => {
              const ativo = !!prestador && abaAtiva === item;
              return (
                <button
                  key={item}
                  type="button"
                  disabled={!prestador}
                  onClick={() => setAbaAtiva(item)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "9px 14px",
                    fontSize: 12,
                    border: "none",
                    borderBottom: "1px solid #e5e5e5",
                    background: ativo ? "#007f87" : "transparent",
                    color: ativo ? "#fff" : prestador ? "#333" : "#aaa",
                    cursor: prestador ? "pointer" : "not-allowed",
                    fontWeight: ativo ? 600 : "normal",
                  }}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Conteúdo */}
          <div
            style={{
              flex: 1,
              padding: "16px 20px",
              overflowY: "auto",
              maxHeight: "calc(100vh - 260px)",
              minWidth: 0,
            }}
          >
            {renderConteudo()}
          </div>
        </div>

        {/* Rodapé */}
        <div
          style={{
            padding: "10px 14px",
            borderTop: "1px solid #e5e5e5",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <GmBtn onClick={fechar}>Fechar</GmBtn>
        </div>
      </div>
    </div>
  );
}
