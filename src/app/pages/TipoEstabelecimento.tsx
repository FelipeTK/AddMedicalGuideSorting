import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { History, Save, Trash2 } from "lucide-react";

interface TipoEstabelecimento {
  id: string;
  descricao: string;
  ativo: boolean;
  redeDireta: {
    especialidade: boolean;
    grupoServico: boolean;
    tipoEstabelecimento: boolean;
  };
  redeIndireta: {
    especialidade: boolean;
    grupoServico: boolean;
    perfilAssistencial: boolean;
  };
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  tipoEstabelecimento: string;
  acao: string;
  valorAnterior: string;
  valorNovo: string;
}

const TIPOS_MOCK: TipoEstabelecimento[] = [
  {
    id: "1",
    descricao: "Clínica",
    ativo: true,
    redeDireta: { especialidade: true, grupoServico: false, tipoEstabelecimento: true },
    redeIndireta: { especialidade: true, grupoServico: false, perfilAssistencial: false },
  },
  {
    id: "2",
    descricao: "Hospital",
    ativo: true,
    redeDireta: { especialidade: true, grupoServico: true, tipoEstabelecimento: false },
    redeIndireta: { especialidade: true, grupoServico: true, perfilAssistencial: true },
  },
  {
    id: "3",
    descricao: "Laboratório",
    ativo: false,
    redeDireta: { especialidade: false, grupoServico: true, tipoEstabelecimento: false },
    redeIndireta: { especialidade: false, grupoServico: true, perfilAssistencial: false },
  },
];

function registrarHistorico(entry: Omit<HistoricoAlteracao, "id" | "dataHora" | "usuario">) {
  const novoRegistro: HistoricoAlteracao = {
    ...entry,
    id: `${Date.now()}-${Math.random()}`,
    dataHora: new Date(),
    usuario: "Administrador do Sistema",
  };
  const atual = JSON.parse(localStorage.getItem("historico-tipo-estabelecimento") || "[]");
  localStorage.setItem("historico-tipo-estabelecimento", JSON.stringify([novoRegistro, ...atual]));
}

export function TipoEstabelecimento() {
  const navigate = useNavigate();
  const [tipos, setTipos] = useState<TipoEstabelecimento[]>(TIPOS_MOCK);
  const [novaDescricao, setNovaDescricao] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [editando, setEditando] = useState<TipoEstabelecimento | null>(null);

  const selecionado = tipos.find((t) => t.id === selecionadoId) ?? null;

  const handleSelecionar = (tipo: TipoEstabelecimento) => {
    setSelecionadoId(tipo.id);
    setEditando({ ...tipo });
  };

  const handleAdicionar = () => {
    const desc = novaDescricao.trim();
    if (!desc) {
      toast.error("Informe a descrição do Tipo de Estabelecimento.");
      return;
    }
    if (tipos.some((t) => t.descricao.toLowerCase() === desc.toLowerCase())) {
      toast.error("Já existe um Tipo de Estabelecimento com esta descrição.");
      return;
    }
    const novo: TipoEstabelecimento = {
      id: `${Date.now()}`,
      descricao: desc,
      ativo: true,
      redeDireta: { especialidade: false, grupoServico: false, tipoEstabelecimento: false },
      redeIndireta: { especialidade: false, grupoServico: false, perfilAssistencial: false },
    };
    setTipos((prev) => [...prev, novo]);
    registrarHistorico({ tipoEstabelecimento: desc, acao: "Inclusão", valorAnterior: "-", valorNovo: "Criado (Ativo)" });
    toast.success("Tipo de Estabelecimento adicionado com sucesso!");
    setNovaDescricao("");
    setSelecionadoId(novo.id);
    setEditando({ ...novo });
  };

  const handleSalvar = () => {
    if (!editando) return;
    setTipos((prev) => prev.map((t) => (t.id === editando.id ? { ...editando } : t)));
    registrarHistorico({
      tipoEstabelecimento: editando.descricao,
      acao: "Alteração",
      valorAnterior: JSON.stringify(selecionado),
      valorNovo: JSON.stringify(editando),
    });
    toast.success("Alterações salvas com sucesso!");
  };

  const handleExcluir = () => {
    if (!selecionado) {
      toast.error("Selecione um Tipo de Estabelecimento para excluir.");
      return;
    }
    if (!confirm(`Deseja realmente excluir "${selecionado.descricao}"?`)) return;
    registrarHistorico({
      tipoEstabelecimento: selecionado.descricao,
      acao: "Exclusão",
      valorAnterior: selecionado.ativo ? "Ativo" : "Inativo",
      valorNovo: "Excluído",
    });
    setTipos((prev) => prev.filter((t) => t.id !== selecionadoId));
    setSelecionadoId(null);
    setEditando(null);
    toast.success("Tipo de Estabelecimento excluído com sucesso!");
  };

  const setRedeDireta = (campo: keyof TipoEstabelecimento["redeDireta"], valor: boolean) => {
    if (!editando) return;
    setEditando((prev) => prev ? { ...prev, redeDireta: { ...prev.redeDireta, [campo]: valor } } : prev);
  };

  const setRedeIndireta = (campo: keyof TipoEstabelecimento["redeIndireta"], valor: boolean) => {
    if (!editando) return;
    setEditando((prev) => prev ? { ...prev, redeIndireta: { ...prev.redeIndireta, [campo]: valor } } : prev);
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Tipo de Estabelecimento</span>
      </div>

      {/* Título */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#008B8B]">Tipo de Estabelecimento</h1>
      </div>

      {/* Área principal com borda */}
      <div className="border border-gray-400 bg-white">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-400 bg-gray-50">
          <div className="flex items-center gap-1">
            <button
              onClick={handleSalvar}
              disabled={!editando}
              title="Salvar"
              className="w-8 h-8 flex items-center justify-center border border-gray-400 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4 text-gray-700" />
            </button>
            <button
              onClick={handleExcluir}
              disabled={!selecionado}
              title="Excluir"
              className="w-8 h-8 flex items-center justify-center border border-gray-400 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4 text-gray-700" />
            </button>
          </div>
          <button
            onClick={() => navigate("/tipo-estabelecimento/historico")}
            title="Histórico"
            className="w-8 h-8 flex items-center justify-center border border-gray-400 bg-white hover:bg-gray-100"
          >
            <History className="w-4 h-4 text-gray-700" />
          </button>
        </div>

        {/* Formulário de adição */}
        <div className="px-4 py-3 border-b border-gray-300">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="pr-3 text-right text-sm font-medium w-48 whitespace-nowrap">
                  Tipo de Estabelecimento:
                </td>
                <td className="py-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={novaDescricao}
                      onChange={(e) => setNovaDescricao(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAdicionar()}
                      className="flex-1 h-7 text-sm border border-gray-300 px-2 max-w-lg"
                      placeholder="Digite a descrição..."
                    />
                    <button
                      onClick={handleAdicionar}
                      className="h-7 px-3 text-sm border border-gray-400 bg-gray-100 hover:bg-gray-200 text-gray-800 whitespace-nowrap"
                    >
                      Adicionar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tabela de tipos */}
        {tipos.length > 0 && (
          <div className="px-4 py-3 border-b border-gray-300">
            <table className="w-full text-sm border border-gray-300">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="px-3 py-1.5 text-left font-semibold border-r border-gray-300">Descrição</th>
                  <th className="px-3 py-1.5 text-center font-semibold w-24">Status</th>
                </tr>
              </thead>
              <tbody>
                {tipos.map((tipo, idx) => (
                  <tr
                    key={tipo.id}
                    onClick={() => handleSelecionar(tipo)}
                    className={`cursor-pointer border-b border-gray-200 ${
                      selecionadoId === tipo.id
                        ? "bg-[#cce5e5]"
                        : idx % 2 === 0
                        ? "bg-white hover:bg-gray-50"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <td className="px-3 py-1.5 border-r border-gray-200">{tipo.descricao}</td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded ${
                          tipo.ativo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {tipo.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Configuração de vínculo — visível quando há seleção */}
        {editando && (
          <div className="px-4 py-3 space-y-4">
            {/* Rede Direta */}
            <fieldset className="border border-gray-400 px-4 py-3">
              <legend className="text-sm font-semibold px-1 text-gray-800">
                Tipo Vínculo - Rede Direta
              </legend>
              <div className="space-y-1.5 mt-1">
                {(
                  [
                    { campo: "especialidade" as const, label: "Especialidade" },
                    { campo: "grupoServico" as const, label: "Grupo de Serviço" },
                    { campo: "tipoEstabelecimento" as const, label: "Tipo Estabelecimento" },
                  ] as const
                ).map(({ campo, label }) => (
                  <label key={campo} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={editando.redeDireta[campo]}
                      onChange={(e) => setRedeDireta(campo, e.target.checked)}
                      className="w-4 h-4 accent-[#008B8B]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Rede Indireta */}
            <fieldset className="border border-gray-400 px-4 py-3">
              <legend className="text-sm font-semibold px-1 text-gray-800">
                Tipo Vínculo - Rede Indireta
              </legend>
              <div className="space-y-1.5 mt-1">
                {(
                  [
                    { campo: "especialidade" as const, label: "Especialidade" },
                    { campo: "grupoServico" as const, label: "Grupo de Serviço" },
                    { campo: "perfilAssistencial" as const, label: "Perfil Assistencial" },
                  ] as const
                ).map(({ campo, label }) => (
                  <label key={campo} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={editando.redeIndireta[campo]}
                      onChange={(e) => setRedeIndireta(campo, e.target.checked)}
                      className="w-4 h-4 accent-[#008B8B]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {!editando && tipos.length > 0 && (
          <div className="px-4 py-4 text-sm text-gray-500 italic">
            Clique em um Tipo de Estabelecimento na tabela para visualizar e editar suas configurações de vínculo.
          </div>
        )}
      </div>
    </div>
  );
}
