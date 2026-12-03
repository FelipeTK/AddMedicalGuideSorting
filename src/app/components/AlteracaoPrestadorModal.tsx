import { useId, useState } from "react";
import { toast } from "sonner";
import { Grid3X3 } from "lucide-react";
import { GmBtn } from "./gm/GmPrimitives";

type Prestador = {
  codigo: string;
  nome: string;
  operadora: string;
  situacao: string;
  vinculacao: string;
};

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
  const [editando, setEditando] = useState(false);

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
    setEditando(false);
    toast.success("Informações complementares salvas com sucesso.");
  };

  const cancelar = () => {
    setDados({ ...saved });
    setEditando(false);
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
          {editando ? (
            <>
              <GmBtn onClick={salvar}>Salvar</GmBtn>
              <GmBtn onClick={cancelar}>Cancelar</GmBtn>
            </>
          ) : (
            <>
              <GmBtn onClick={() => setEditando(true)}>Alterar</GmBtn>
              <GmBtn onClick={copiar}>Copiar</GmBtn>
            </>
          )}
        </div>
      </div>

      <FieldRow label="Rede Premium">
        <RadioGroup
          value={dados.redePremium}
          onChange={(v) => set("redePremium", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Preferencial">
        <RadioGroup
          value={dados.preferencial}
          onChange={(v) => set("preferencial", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Divulgação">
        <RadioGroup
          value={dados.divulgacao}
          onChange={(v) => set("divulgacao", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Recurso Próprio">
        <RadioGroup
          value={dados.recursosProprios}
          onChange={(v) => set("recursosProprios", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Divulga prestador à ANS">
        <RadioGroup
          value={dados.divulgaAns}
          onChange={(v) => set("divulgaAns", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Observação">
        <textarea
          value={dados.observacao}
          onChange={(e) => set("observacao", e.target.value)}
          disabled={!editando}
          rows={3}
          className="gm-textarea"
          style={{
            minWidth: 400,
            width: 400,
            background: editando ? "#fff" : "#eee",
            color: editando ? "#333" : "#555",
          }}
        />
      </FieldRow>

      <FieldRow label="Pertence a Operadora">
        <RadioGroup
          value={dados.pertenceOperadora}
          onChange={(v) => set("pertenceOperadora", v)}
          disabled={!editando}
        />
      </FieldRow>

      <FieldRow label="Critica equipe médica">
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <input
            type="text"
            value={dados.criticaEquipeMedica}
            onChange={(e) => set("criticaEquipeMedica", e.target.value)}
            disabled={!editando}
            style={{
              height: 28,
              width: 120,
              padding: "3px 8px",
              fontSize: 12,
              border: "1px solid #ccc",
              borderRadius: "0 0 0 0",
              background: editando ? "#fff" : "#eee",
              color: editando ? "#333" : "#555",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            disabled={!editando}
            style={{
              height: 28,
              width: 28,
              border: "1px solid #ccc",
              borderRadius: "0 3px 3px 0",
              background: "#f5f5f5",
              cursor: editando ? "pointer" : "not-allowed",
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
            disabled={!editando}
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
          disabled={!editando}
          style={{
            height: 28,
            minWidth: 400,
            width: 400,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: editando ? "#fff" : "#eee",
            color: editando ? "#333" : "#555",
            boxSizing: "border-box",
          }}
        />
      </FieldRow>

      <FieldRow label="Pontuação PDQS">
        <select
          value={dados.pontuacaoPdqs}
          onChange={(e) => set("pontuacaoPdqs", e.target.value)}
          disabled={!editando}
          style={{
            height: 28,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: editando ? "#fff" : "#eee",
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
          disabled={!editando}
          style={{
            height: 28,
            padding: "3px 8px",
            fontSize: 12,
            border: "1px solid #ccc",
            borderRadius: "0 3px 3px 0",
            background: editando ? "#fff" : "#eee",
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

export function AlteracaoPrestadorModal({
  open,
  onClose,
  prestador,
}: {
  open: boolean;
  onClose: () => void;
  prestador: Prestador;
}) {
  const [abaAtiva, setAbaAtiva] = useState("Informações Complementares");

  if (!open) return null;

  const renderConteudo = () => {
    switch (abaAtiva) {
      case "Dados Cadastrais":
        return <DadosCadastraisTab prestador={prestador} />;
      case "Informações Complementares":
        return <InformacoesComplementaresTab prestador={prestador} />;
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
      onClick={onClose}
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
                readOnly
                value={prestador.codigo}
                style={{
                  width: 90,
                  height: 24,
                  padding: "2px 6px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 12,
                  background: "#eee",
                }}
              />
              <input
                type="text"
                readOnly
                value={prestador.nome}
                style={{
                  width: 420,
                  height: 24,
                  padding: "2px 6px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 12,
                  background: "#eee",
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 600, color: "#333" }}>Operadora:</span>
              <select
                defaultValue={prestador.operadora}
                style={{
                  height: 24,
                  padding: "2px 6px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 12,
                }}
              >
                <option>{prestador.operadora}</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
              <span style={{ fontWeight: 600, color: "#333" }}>Situação na operadora:</span>
              <input
                type="text"
                readOnly
                value={prestador.situacao}
                style={{
                  width: 80,
                  height: 24,
                  padding: "2px 6px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 12,
                  background: "#eee",
                }}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 12 }}>
            <span style={{ fontWeight: 600, color: "#333" }}>Vinculação:</span>
            <input
              type="text"
              readOnly
              value={prestador.vinculacao}
              style={{
                width: 140,
                height: 24,
                padding: "2px 6px",
                border: "1px solid #ccc",
                borderRadius: 2,
                fontSize: 12,
                background: "#eee",
              }}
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
            {MENU_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setAbaAtiva(item)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "9px 14px",
                  fontSize: 12,
                  border: "none",
                  borderBottom: "1px solid #e5e5e5",
                  background: abaAtiva === item ? "#007f87" : "transparent",
                  color: abaAtiva === item ? "#fff" : "#333",
                  cursor: "pointer",
                  fontWeight: abaAtiva === item ? 600 : "normal",
                }}
              >
                {item}
              </button>
            ))}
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
          <GmBtn onClick={onClose}>Fechar</GmBtn>
        </div>
      </div>
    </div>
  );
}
