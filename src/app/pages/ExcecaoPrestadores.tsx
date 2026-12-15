import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Download, Eraser, History, Plus, Search, Trash2 } from "lucide-react";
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

const HIST_KEY = "historico-excecao-prestadores";

const OPCOES_SN = [
  { value: "", label: "" },
  { value: "S", label: "Sim" },
  { value: "N", label: "Não" },
];

const OPCOES_REDE = [
  { value: "", label: "" },
  { value: "BASICA", label: "Basica" },
  { value: "ESPECIAL", label: "Especial" },
  { value: "MASTER", label: "Master" },
];

const UNIMEDS_MOCK: Record<string, { nome: string; uf: string }> = {
  "971": { nome: "Unimed Vitória", uf: "ES" },
  "972": { nome: "Unimed Vila Velha", uf: "ES" },
  "973": { nome: "Unimed Serra", uf: "ES" },
  "974": { nome: "Unimed Rio", uf: "RJ" },
  "975": { nome: "Unimed Belo Horizonte", uf: "MG" },
};

const PRESTADORES_MOCK: Record<
  string,
  { nome: string; redePtu: string; urgEmergPtu: string; divGuiaMedicoPtu: string }
> = {
  "12345678000190": {
    nome: "Hospital Santa Maria Ltda",
    redePtu: "S",
    urgEmergPtu: "S",
    divGuiaMedicoPtu: "S",
  },
  "98765432000111": {
    nome: "Clínica Ortopédica Central",
    redePtu: "N",
    urgEmergPtu: "N",
    divGuiaMedicoPtu: "N",
  },
  "11122233344": {
    nome: "Dr. João Silva",
    redePtu: "S",
    urgEmergPtu: "N",
    divGuiaMedicoPtu: "S",
  },
  "55566677788": {
    nome: "Dra. Maria Oliveira",
    redePtu: "S",
    urgEmergPtu: "S",
    divGuiaMedicoPtu: "N",
  },
};

type ExcecaoPrestador = {
  id: string;
  codUnimed: string;
  nomeUnimed: string;
  uf: string;
  cnpjCpf: string;
  nome: string;
  redePtu: string;
  redeExcecao: string;
  urgEmergPtu: string;
  urgEmergExcecao: string;
  divGuiaMedicoPtu: string;
  divGuiaMedicoExcecao: string;
  observacao: string;
};

const DADOS_INICIAIS: ExcecaoPrestador[] = [
  {
    id: "1",
    codUnimed: "971",
    nomeUnimed: "Unimed Vitória",
    uf: "ES",
    cnpjCpf: "12.345.678/0001-90",
    nome: "Hospital Santa Maria Ltda",
    redePtu: "S",
    redeExcecao: "BASICA",
    urgEmergPtu: "S",
    urgEmergExcecao: "N",
    divGuiaMedicoPtu: "S",
    divGuiaMedicoExcecao: "N",
    observacao: "Exceção cadastrada para rede indireta.",
  },
  {
    id: "2",
    codUnimed: "974",
    nomeUnimed: "Unimed Rio",
    uf: "RJ",
    cnpjCpf: "98.765.432/0001-11",
    nome: "Clínica Ortopédica Central",
    redePtu: "N",
    redeExcecao: "MASTER",
    urgEmergPtu: "N",
    urgEmergExcecao: "S",
    divGuiaMedicoPtu: "N",
    divGuiaMedicoExcecao: "S",
    observacao: "",
  },
];

const lookupInput: React.CSSProperties = {
  width: 140,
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
  flex: 1,
  minWidth: 220,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "0 3px 3px 0",
  boxSizing: "border-box",
  background: "#eee",
};

function labelSn(v: string) {
  if (v === "S") return "Sim";
  if (v === "N") return "Não";
  return "";
}

function labelRede(v: string) {
  return OPCOES_REDE.find((o) => o.value === v)?.label ?? v;
}

function CodNomeLookup({
  label,
  required,
  codigo,
  nome,
  readOnly,
  protectedField,
  compact,
  onCodigoChange,
  onBuscar,
}: {
  label: string;
  required?: boolean;
  codigo: string;
  nome: string;
  readOnly?: boolean;
  protectedField?: boolean;
  compact?: boolean;
  onCodigoChange: (v: string) => void;
  onBuscar: () => void;
}) {
  const bg = protectedField || readOnly ? "#e8e8e8" : undefined;
  const codStyle: React.CSSProperties = compact
    ? { ...lookupInput, width: 80, minWidth: 80, flexShrink: 0, background: bg }
    : { ...lookupInput, background: bg };
  const nomeStyle: React.CSSProperties = compact
    ? { ...lookupNome, flex: 1, minWidth: 320, width: "auto", background: bg ?? "#eee" }
    : { ...lookupNome, background: bg ?? "#eee" };

  return (
    <GmField label={label} required={required} wide>
      <div
        className="gm-field-control"
        style={{ display: "flex", width: compact ? "100%" : undefined, minWidth: compact ? 440 : undefined }}
      >
        <input
          type="text"
          value={codigo}
          readOnly={readOnly}
          maxLength={20}
          placeholder="Código"
          style={codStyle}
          onChange={(e) => onCodigoChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onBuscar()}
        />
        {!readOnly && (
          <button type="button" onClick={onBuscar} title={`Buscar ${label.toLowerCase()}`} style={lookupBtn}>
            <Search size={13} />
          </button>
        )}
        <input
          type="text"
          value={nome}
          readOnly
          placeholder="Preenchido automaticamente"
          style={nomeStyle}
        />
      </div>
    </GmField>
  );
}

export function ExcecaoPrestadores() {
  const [lista, setLista] = useState<ExcecaoPrestador[]>(DADOS_INICIAIS);
  const [seq, setSeq] = useState(3);
  const [pesquisou, setPesquisou] = useState(false);
  const [selecionados, setSelecionados] = useState<string[]>([]);

  const [filtroCnpj, setFiltroCnpj] = useState("");
  const [filtroCnpjNome, setFiltroCnpjNome] = useState("");
  const [filtroUnimed, setFiltroUnimed] = useState("");
  const [filtroUnimedNome, setFiltroUnimedNome] = useState("");

  const [incluirOpen, setIncluirOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editando, setEditando] = useState<ExcecaoPrestador | null>(null);
  const [popupPrestadorOpen, setPopupPrestadorOpen] = useState(false);
  const [popupUnimedOpen, setPopupUnimedOpen] = useState(false);
  const [popupTarget, setPopupTarget] = useState<"filtro" | "form">("filtro");

  const [formCnpj, setFormCnpj] = useState("");
  const [formCnpjNome, setFormCnpjNome] = useState("");
  const [formUnimed, setFormUnimed] = useState("");
  const [formUnimedNome, setFormUnimedNome] = useState("");
  const [formUf, setFormUf] = useState("");
  const [formRede, setFormRede] = useState("");
  const [formUrgEmerg, setFormUrgEmerg] = useState("");
  const [formDivGuia, setFormDivGuia] = useState("");
  const [formObs, setFormObs] = useState("");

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

  const normalizarDoc = (v: string) => v.replace(/\D/g, "");

  const buscarPrestador = (codigo: string, target: "filtro" | "form") => {
    const chave = normalizarDoc(codigo);
    const found = PRESTADORES_MOCK[chave];
    if (!found) {
      toast.error("Prestador não encontrado.");
      return;
    }
    if (target === "filtro") {
      setFiltroCnpj(codigo);
      setFiltroCnpjNome(found.nome);
    } else {
      setFormCnpj(codigo);
      setFormCnpjNome(found.nome);
    }
  };

  const buscarUnimed = (codigo: string, target: "filtro" | "form") => {
    const found = UNIMEDS_MOCK[codigo.trim()];
    if (!found) {
      toast.error("Unimed não encontrada.");
      return;
    }
    if (target === "filtro") {
      setFiltroUnimed(codigo);
      setFiltroUnimedNome(found.nome);
    } else {
      setFormUnimed(codigo);
      setFormUnimedNome(found.nome);
      setFormUf(found.uf);
    }
  };

  const limpar = () => {
    setFiltroCnpj("");
    setFiltroCnpjNome("");
    setFiltroUnimed("");
    setFiltroUnimedNome("");
    setPesquisou(false);
    setSelecionados([]);
  };

  const pesquisar = () => {
    if (!filtroCnpj.trim() && !filtroUnimed.trim()) {
      toast.error("Informe CNPJ/CPF ou Unimed para pesquisar.");
      return;
    }
    setPesquisou(true);
    setSelecionados([]);
  };

  const filtradas = useMemo(() => {
    if (!pesquisou) return [];
    return lista.filter((item) => {
      if (filtroCnpj.trim()) {
        const doc = normalizarDoc(filtroCnpj);
        if (normalizarDoc(item.cnpjCpf) !== doc && !item.cnpjCpf.includes(filtroCnpj.trim())) {
          return false;
        }
      }
      if (filtroUnimed.trim() && item.codUnimed !== filtroUnimed.trim()) return false;
      return true;
    });
  }, [lista, pesquisou, filtroCnpj, filtroUnimed]);

  const resetForm = () => {
    setFormCnpj("");
    setFormCnpjNome("");
    setFormUnimed("");
    setFormUnimedNome("");
    setFormUf("");
    setFormRede("");
    setFormUrgEmerg("");
    setFormDivGuia("");
    setFormObs("");
  };

  const abrirIncluir = () => {
    resetForm();
    setIncluirOpen(true);
  };

  const abrirEditar = (item: ExcecaoPrestador) => {
    setEditando(item);
    setFormCnpj(item.cnpjCpf);
    setFormCnpjNome(item.nome);
    setFormUnimed(item.codUnimed);
    setFormUnimedNome(item.nomeUnimed);
    setFormUf(item.uf);
    setFormRede(item.redeExcecao);
    setFormUrgEmerg(item.urgEmergExcecao);
    setFormDivGuia(item.divGuiaMedicoExcecao);
    setFormObs(item.observacao);
    setEditOpen(true);
  };

  const validarInclusao = (): boolean => {
    if (!formUnimed.trim() || !formUnimedNome.trim()) {
      toast.error("Unimed é obrigatória.");
      return false;
    }
    return true;
  };

  const salvarInclusao = () => {
    if (!validarInclusao()) return;
    const id = String(seq);
    const dadosPtu = PRESTADORES_MOCK[normalizarDoc(formCnpj)];
    setSeq((n) => n + 1);
    const novo: ExcecaoPrestador = {
      id,
      codUnimed: formUnimed.trim(),
      nomeUnimed: formUnimedNome,
      uf: formUf || UNIMEDS_MOCK[formUnimed.trim()]?.uf || "",
      cnpjCpf: formCnpj.trim(),
      nome: formCnpjNome,
      redePtu: dadosPtu?.redePtu ?? "",
      redeExcecao: formRede,
      urgEmergPtu: dadosPtu?.urgEmergPtu ?? "",
      urgEmergExcecao: formUrgEmerg,
      divGuiaMedicoPtu: dadosPtu?.divGuiaMedicoPtu ?? "",
      divGuiaMedicoExcecao: formDivGuia,
      observacao: formObs.trim(),
    };
    setLista((prev) => [...prev, novo]);
    registrar(`Exceção prestador ${id}`, "", `${novo.cnpjCpf} / ${novo.codUnimed}`);
    setIncluirOpen(false);
    setPesquisou(true);
    toast.success("Exceção incluída com sucesso.");
  };

  const salvarAlteracao = () => {
    if (!editando) return;
    const atualizado: ExcecaoPrestador = {
      ...editando,
      redeExcecao: formRede,
      urgEmergExcecao: formUrgEmerg,
      divGuiaMedicoExcecao: formDivGuia,
      observacao: formObs.trim(),
    };
    setLista((prev) => prev.map((x) => (x.id === editando.id ? atualizado : x)));
    registrar(`Exceção prestador ${editando.id}`, editando.observacao, formObs.trim());
    setEditOpen(false);
    toast.success("Exceção alterada com sucesso.");
  };

  const excluirPorIds = (ids: string[]) => {
    if (ids.length === 0) {
      toast.error("Selecione ao menos um registro.");
      return;
    }
    ids.forEach((id) => {
      const item = lista.find((x) => x.id === id);
      if (item) registrar(`Exceção prestador ${id}`, `${item.cnpjCpf} / ${item.codUnimed}`, "");
    });
    setLista((prev) => prev.filter((x) => !ids.includes(x.id)));
    setSelecionados([]);
    toast.success(ids.length > 1 ? "Registros excluídos." : "Registro excluído.");
  };

  const toggleSelecionado = (id: string) => {
    setSelecionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleTodos = () => {
    if (selecionados.length === filtradas.length) {
      setSelecionados([]);
    } else {
      setSelecionados(filtradas.map((x) => x.id));
    }
  };

  const exportarPorUnimed = () => {
    if (!pesquisou || filtradas.length === 0) {
      toast.error("Pesquise registros antes de exportar.");
      return;
    }

    const csvCell = (valor: string) => `"${valor.replace(/"/g, '""')}"`;
    const cabecalho = [
      "Código Unimed",
      "Unimed",
      "UF",
      "CNPJ/CPF",
      "Prestador",
      "Rede PTU",
      "Rede Exceção",
      "Urg/Emerg. PTU",
      "Urg/Emerg. Exceção",
      "Div. Guia Médico PTU",
      "Div. Guia Médico Exceção",
    ];
    const registros = [...filtradas]
      .sort((a, b) => a.codUnimed.localeCompare(b.codUnimed) || a.nome.localeCompare(b.nome))
      .map((item) =>
        [
          item.codUnimed,
          item.nomeUnimed,
          item.uf,
          item.cnpjCpf,
          item.nome,
          labelSn(item.redePtu),
          labelRede(item.redeExcecao),
          labelSn(item.urgEmergPtu),
          labelSn(item.urgEmergExcecao),
          labelSn(item.divGuiaMedicoPtu),
          labelSn(item.divGuiaMedicoExcecao),
        ]
          .map(csvCell)
          .join(";"),
      );
    const arquivo = new Blob([`\uFEFF${cabecalho.map(csvCell).join(";")}\n${registros.join("\n")}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = url;
    link.download = `excecoes-por-unimed-${filtroUnimed.trim() || "todas"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Resultados exportados por Unimed.");
  };

  const abrirPopupPrestador = (target: "filtro" | "form") => {
    setPopupTarget(target);
    setPopupPrestadorOpen(true);
  };

  const abrirPopupUnimed = (target: "filtro" | "form") => {
    setPopupTarget(target);
    setPopupUnimedOpen(true);
  };

  const formModalFields = (mode: "incluir" | "editar") => {
    const readOnlyKeys = mode === "editar";
    const unimedField = (
      <CodNomeLookup
        key="unimed"
        label="Unimed"
        required={mode === "incluir"}
        codigo={formUnimed}
        nome={formUnimedNome}
        readOnly={readOnlyKeys}
        protectedField={readOnlyKeys}
        onCodigoChange={(v) => {
          setFormUnimed(v);
          setFormUnimedNome("");
          setFormUf("");
        }}
        onBuscar={() => abrirPopupUnimed("form")}
      />
    );
    const cnpjField = (
      <CodNomeLookup
        key="cnpj"
        label="CNPJ/CPF"
        codigo={formCnpj}
        nome={formCnpjNome}
        readOnly={readOnlyKeys}
        protectedField={readOnlyKeys}
        onCodigoChange={(v) => {
          setFormCnpj(v);
          setFormCnpjNome("");
        }}
        onBuscar={() => abrirPopupPrestador("form")}
      />
    );

    return (
    <>
      {readOnlyKeys && (
        <div style={{ marginBottom: 8, padding: "6px 10px", background: "#f0f0f0", fontSize: 12 }}>
          Campos protegidos
        </div>
      )}
      {mode === "incluir" ? (
        <>
          {unimedField}
          {cnpjField}
        </>
      ) : (
        <>
          {cnpjField}
          {unimedField}
        </>
      )}
      <div className="gm-row">
        <div className="gm-col-6">
          <GmField label="Urg/Emergência">
            <select value={formUrgEmerg} onChange={(e) => setFormUrgEmerg(e.target.value)}>
              {OPCOES_SN.map((o) => (
                <option key={o.value || "vazio-u"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </GmField>
        </div>
        <div className="gm-col-6">
          <GmField label="Rede">
            <select value={formRede} onChange={(e) => setFormRede(e.target.value)}>
              {OPCOES_REDE.map((o) => (
                <option key={o.value || "vazio"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </GmField>
        </div>
      </div>
      <GmField label="Divulga Guia Médico">
        <select value={formDivGuia} onChange={(e) => setFormDivGuia(e.target.value)}>
          {OPCOES_SN.map((o) => (
            <option key={o.value || "vazio-d"} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </GmField>
      <GmField label="Observação" wide>
        <input
          type="text"
          value={formObs}
          maxLength={500}
          onChange={(e) => setFormObs(e.target.value)}
          style={{ minWidth: 480, width: 480 }}
        />
      </GmField>
    </>
    );
  };

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Rede Indireta &gt;{" "}
        <strong style={{ color: "#333" }}>Exceção de Prestadores</strong>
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
          <>
            <GmBtn onClick={exportarPorUnimed}>
              <Download className="w-3.5 h-3.5" />
              Exportar
            </GmBtn>
            <GmBtn
              onClick={() => {
                setHistorico(lerHistorico(HIST_KEY).slice(0, 30));
                setHistOpen(true);
              }}
            >
              <History className="w-3.5 h-3.5" />
              Histórico
            </GmBtn>
          </>
        }
      />

      <GmSection
        title="Busca e Cadastro de Exceção"
        headerRight={
          <GmBtn onClick={abrirIncluir}>
            <Plus className="w-3.5 h-3.5" />
            Adicionar
          </GmBtn>
        }
      >
        <CodNomeLookup
          label="CNPJ/CPF"
          compact
          codigo={filtroCnpj}
          nome={filtroCnpjNome}
          onCodigoChange={(v) => {
            setFiltroCnpj(v);
            setFiltroCnpjNome("");
          }}
          onBuscar={() => abrirPopupPrestador("filtro")}
        />
        <CodNomeLookup
          label="Unimed"
          compact
          codigo={filtroUnimed}
          nome={filtroUnimedNome}
          onCodigoChange={(v) => {
            setFiltroUnimed(v);
            setFiltroUnimedNome("");
          }}
          onBuscar={() => abrirPopupUnimed("filtro")}
        />
        <div style={{ marginTop: 8 }}>
          <GmBtn onClick={pesquisar}>
            <Search className="w-3.5 h-3.5" />
            Pesquisar
          </GmBtn>
        </div>
      </GmSection>

      <GmSection
        title="Manutenção de Exceção"
        headerRight={
          <GmBtn variant="danger" onClick={() => excluirPorIds(selecionados)}>
            Excluir registro(s)
          </GmBtn>
        }
      >
        {!pesquisou ? (
          <p className="gm-empty">Informe os filtros e clique em Pesquisar ou Continuar.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input
                      type="checkbox"
                      checked={filtradas.length > 0 && selecionados.length === filtradas.length}
                      onChange={toggleTodos}
                    />
                  </th>
                  <th>Unimed</th>
                  <th>UF</th>
                  <th>CNPJ/CPF</th>
                  <th>Nome</th>
                  <th>Rede PTU</th>
                  <th>Rede Exceção</th>
                  <th>Urg/Emerg. PTU</th>
                  <th>Urg/Emerg. Exceção</th>
                  <th>Div. Guia Médico PTU</th>
                  <th>Div. Guia Médico Exceção</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  filtradas.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selecionados.includes(item.id)}
                          onChange={() => toggleSelecionado(item.id)}
                        />
                      </td>
                      <td>{item.codUnimed} - {item.nomeUnimed}</td>
                      <td>{item.uf}</td>
                      <td>{item.cnpjCpf}</td>
                      <td>{item.nome}</td>
                      <td>{labelSn(item.redePtu)}</td>
                      <td>{labelRede(item.redeExcecao)}</td>
                      <td>{labelSn(item.urgEmergPtu)}</td>
                      <td>{labelSn(item.urgEmergExcecao)}</td>
                      <td>{labelSn(item.divGuiaMedicoPtu)}</td>
                      <td>{labelSn(item.divGuiaMedicoExcecao)}</td>
                      <td className="gm-actions">
                        <button type="button" className="gm-link" onClick={() => abrirEditar(item)}>
                          Alterar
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
        open={incluirOpen}
        onClose={() => setIncluirOpen(false)}
        title="Incluir Exceção de Prestador"
        large
        footer={
          <>
            <GmBtn onClick={salvarInclusao}>Salvar</GmBtn>
            <GmBtn onClick={() => setIncluirOpen(false)}>Voltar</GmBtn>
          </>
        }
      >
        {formModalFields("incluir")}
      </GmModal>

      <GmModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Alterar/Excluir Exceção"
        large
        footer={
          <>
            <GmBtn onClick={salvarAlteracao}>Alterar</GmBtn>
            <GmBtn onClick={() => setEditOpen(false)}>Voltar</GmBtn>
          </>
        }
      >
        <div style={{ marginBottom: 12 }}>
          <button
            type="button"
            title="Excluir registro"
            onClick={() => {
              if (!editando) return;
              excluirPorIds([editando.id]);
              setEditOpen(false);
            }}
            style={{ border: "none", background: "transparent", cursor: "pointer", color: "#c0392b" }}
          >
            <Trash2 size={18} />
          </button>
        </div>
        {formModalFields("editar")}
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
                <th>CNPJ/CPF</th>
                <th>Nome</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(PRESTADORES_MOCK).map(([doc, info]) => (
                <tr key={doc}>
                  <td>{doc}</td>
                  <td>{info.nome}</td>
                  <td>
                    <button
                      type="button"
                      className="gm-link"
                      onClick={() => {
                        buscarPrestador(doc, popupTarget);
                        setPopupPrestadorOpen(false);
                      }}
                    >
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
                    <button
                      type="button"
                      className="gm-link"
                      onClick={() => {
                        buscarUnimed(cod, popupTarget);
                        setPopupUnimedOpen(false);
                      }}
                    >
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GmModal>

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
        legenda="Até 30 registros mais recentes na auditoria."
      />
    </GmPage>
  );
}
