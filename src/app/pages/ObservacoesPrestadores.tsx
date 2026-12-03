import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { History, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import {
  OBSERVACAO_TEXTO_POR_PRESTADOR_ID,
  PRESTADORES_MOCK,
} from "./observacoesPrestadorRedeShared";

interface Observacao {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: Date | null;
  dataFim: Date | null;
  ativo: boolean;
  dataExclusao: Date | null;
}

interface ObservacaoTopSaude {
  id: string;
  prestadorId: string;
  prestadorCodigo: string;
  prestadorNome: string;
  titulo: string;
  dataInicio: Date | null;
  dataFim: Date | null;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  observacaoId: string;
  observacaoDescricao: string;
  campo: string;
  valorAnterior: string;
  valorNovo: string;
}

// Dados mock iniciais
const OBSERVACOES_MOCK: Observacao[] = [
  {
    id: "1",
    titulo: "Agendamento Prévio",
    descricao: "Atendimento preferencialmente com agendamento prévio",
    dataInicio: new Date("2026-01-01"),
    dataFim: new Date("2026-12-31"),
    ativo: true,
    dataExclusao: null
  },
  {
    id: "2",
    titulo: "Estacionamento Disponível",
    descricao: "Possui estacionamento no local",
    dataInicio: new Date("2026-01-01"),
    dataFim: null,
    ativo: true,
    dataExclusao: null
  },
  {
    id: "3",
    titulo: "Atendimento de Urgência",
    descricao: "Atende apenas casos de urgência e emergência",
    dataInicio: new Date("2026-01-01"),
    dataFim: new Date("2026-06-30"),
    ativo: true,
    dataExclusao: null
  },
  {
    id: "4",
    titulo: "Atendimento Suspenso",
    descricao: "Atendimento suspenso temporariamente",
    dataInicio: new Date("2026-02-01"),
    dataFim: new Date("2026-02-28"),
    ativo: false,
    dataExclusao: new Date("2026-02-15T10:30:00")
  },
  {
    id: "5",
    titulo: "Pagamento com Cartão",
    descricao: "Aceita cartão de crédito e débito",
    dataInicio: new Date("2026-01-01"),
    dataFim: null,
    ativo: true,
    dataExclusao: null
  },
];

export function ObservacoesPrestadores() {
  const navigate = useNavigate();
  const [observacoes, setObservacoes] = useState<Observacao[]>(OBSERVACOES_MOCK);
  const [observacoesTopSaude, setObservacoesTopSaude] = useState<ObservacaoTopSaude[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalTopSaudeOpen, setIsModalTopSaudeOpen] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [modoEdicaoTopSaude, setModoEdicaoTopSaude] = useState(false);
  const [observacaoEditando, setObservacaoEditando] = useState<Observacao | null>(null);
  const [observacaoTopSaudeEditando, setObservacaoTopSaudeEditando] = useState<ObservacaoTopSaude | null>(null);

  // Campos do formulário Observações
  const [formTitulo, setFormTitulo] = useState("");
  const [formDescricao, setFormDescricao] = useState("");
  const [formDataInicio, setFormDataInicio] = useState("");
  const [formDataFim, setFormDataFim] = useState("");
  const [formAtivo, setFormAtivo] = useState(true);

  // Campos do formulário TopSaude
  const [formPrestadorId, setFormPrestadorId] = useState("");
  const [formTituloTopSaude, setFormTituloTopSaude] = useState("");
  const [formDataInicioTopSaude, setFormDataInicioTopSaude] = useState("");
  const [formDataFimTopSaude, setFormDataFimTopSaude] = useState("");

  const registrarHistorico = (
    observacaoId: string,
    observacaoDescricao: string,
    campo: string,
    valorAnterior: string,
    valorNovo: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      observacaoId,
      observacaoDescricao,
      campo,
      valorAnterior,
      valorNovo,
    };
    // Salvar no localStorage
    const historicoAtual = JSON.parse(
      localStorage.getItem("historico-observacoes-prestadores") || "[]"
    );
    localStorage.setItem(
      "historico-observacoes-prestadores",
      JSON.stringify([novoRegistro, ...historicoAtual])
    );
  };

  const abrirModalNovo = () => {
    setModoEdicao(false);
    setObservacaoEditando(null);
    setFormTitulo("");
    setFormDescricao("");
    setFormDataInicio("");
    setFormDataFim("");
    setFormAtivo(true);
    setIsModalOpen(true);
  };

  const abrirModalEdicao = (observacao: Observacao) => {
    setModoEdicao(true);
    setObservacaoEditando(observacao);
    setFormTitulo(observacao.titulo);
    setFormDescricao(observacao.descricao);
    setFormDataInicio(observacao.dataInicio ? observacao.dataInicio.toISOString().split('T')[0] : "");
    setFormDataFim(observacao.dataFim ? observacao.dataFim.toISOString().split('T')[0] : "");
    setFormAtivo(observacao.ativo);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setObservacaoEditando(null);
    setFormTitulo("");
    setFormDescricao("");
    setFormDataInicio("");
    setFormDataFim("");
    setFormAtivo(true);
  };

  const abrirModalNovoTopSaude = () => {
    setModoEdicaoTopSaude(false);
    setObservacaoTopSaudeEditando(null);
    setFormPrestadorId("");
    setFormTituloTopSaude("");
    setFormDataInicioTopSaude("");
    setFormDataFimTopSaude("");
    setIsModalTopSaudeOpen(true);
  };

  const abrirModalEdicaoTopSaude = (obs: ObservacaoTopSaude) => {
    setModoEdicaoTopSaude(true);
    setObservacaoTopSaudeEditando(obs);
    setFormPrestadorId(obs.prestadorId);
    setFormTituloTopSaude(obs.titulo);
    setFormDataInicioTopSaude(obs.dataInicio ? obs.dataInicio.toISOString().split('T')[0] : "");
    setFormDataFimTopSaude(obs.dataFim ? obs.dataFim.toISOString().split('T')[0] : "");
    setIsModalTopSaudeOpen(true);
  };

  const fecharModalTopSaude = () => {
    setIsModalTopSaudeOpen(false);
    setObservacaoTopSaudeEditando(null);
    setFormPrestadorId("");
    setFormTituloTopSaude("");
    setFormDataInicioTopSaude("");
    setFormDataFimTopSaude("");
  };

  const handleSalvar = () => {
    if (!formTitulo.trim()) {
      toast.error("Título da Observação é obrigatório!");
      return;
    }
    if (!formDescricao.trim()) {
      toast.error("Descrição da Observação é obrigatória!");
      return;
    }

    if (modoEdicao && observacaoEditando) {
      // Editar observação existente
      setObservacoes((prev) =>
        prev.map((obs) => {
          if (obs.id === observacaoEditando.id) {
            // Registrar alterações
            if (obs.titulo !== formTitulo) {
              registrarHistorico(obs.id, formTitulo, "Título", obs.titulo, formTitulo);
            }
            if (obs.descricao !== formDescricao) {
              registrarHistorico(obs.id, formDescricao, "Descrição", obs.descricao, formDescricao);
            }
            if (obs.ativo !== formAtivo) {
              registrarHistorico(
                obs.id,
                formDescricao,
                "Status",
                obs.ativo ? "Ativo" : "Inativo",
                formAtivo ? "Ativo" : "Inativo"
              );
              // Se está sendo inativado, registra data de exclusão
              if (formAtivo === false && obs.ativo === true) {
                registrarHistorico(
                  obs.id,
                  formDescricao,
                  "Data de Exclusão",
                  "-",
                  formatarDataHora(new Date())
                );
              }
              // Se está sendo reativado, limpa data de exclusão
              if (formAtivo === true && obs.ativo === false) {
                registrarHistorico(
                  obs.id,
                  formDescricao,
                  "Data de Exclusão",
                  obs.dataExclusao ? formatarDataHora(obs.dataExclusao) : "-",
                  "-"
                );
              }
            }
            return {
              ...obs,
              titulo: formTitulo,
              descricao: formDescricao,
              dataInicio: formDataInicio ? new Date(formDataInicio) : null,
              dataFim: formDataFim ? new Date(formDataFim) : null,
              ativo: formAtivo,
              dataExclusao: formAtivo ? null : (obs.ativo ? new Date() : obs.dataExclusao),
            };
          }
          return obs;
        })
      );
      toast.success("Observação atualizada com sucesso!");
    } else {
      // Incluir nova observação
      const novaObservacao: Observacao = {
        id: `${Date.now()}`,
        titulo: formTitulo,
        descricao: formDescricao,
        dataInicio: formDataInicio ? new Date(formDataInicio) : null,
        dataFim: formDataFim ? new Date(formDataFim) : null,
        ativo: formAtivo,
        dataExclusao: formAtivo ? null : new Date(),
      };
      setObservacoes((prev) => [...prev, novaObservacao]);
      registrarHistorico(
        novaObservacao.id,
        formDescricao,
        "Cadastro",
        "-",
        "Observação criada"
      );
      toast.success("Observação cadastrada com sucesso!");
    }

    fecharModal();
  };

  const handleSalvarTopSaude = () => {
    if (!formPrestadorId) {
      toast.error("Selecione um prestador!");
      return;
    }
    if (!formTituloTopSaude.trim()) {
      toast.error("Título é obrigatório!");
      return;
    }

    const prestador = PRESTADORES_MOCK.find(p => p.id === formPrestadorId);
    if (!prestador) {
      toast.error("Prestador não encontrado!");
      return;
    }

    if (modoEdicaoTopSaude && observacaoTopSaudeEditando) {
      setObservacoesTopSaude((prev) =>
        prev.map((obs) => {
          if (obs.id === observacaoTopSaudeEditando.id) {
            return {
              ...obs,
              prestadorId: formPrestadorId,
              prestadorCodigo: prestador.codigo,
              prestadorNome: prestador.nome,
              titulo: formTituloTopSaude,
              dataInicio: formDataInicioTopSaude ? new Date(formDataInicioTopSaude) : null,
              dataFim: formDataFimTopSaude ? new Date(formDataFimTopSaude) : null,
            };
          }
          return obs;
        })
      );
      toast.success("Observação TopSaude atualizada com sucesso!");
    } else {
      const novaObservacao: ObservacaoTopSaude = {
        id: `${Date.now()}`,
        prestadorId: formPrestadorId,
        prestadorCodigo: prestador.codigo,
        prestadorNome: prestador.nome,
        titulo: formTituloTopSaude,
        dataInicio: formDataInicioTopSaude ? new Date(formDataInicioTopSaude) : null,
        dataFim: formDataFimTopSaude ? new Date(formDataFimTopSaude) : null,
      };
      setObservacoesTopSaude((prev) => [...prev, novaObservacao]);
      toast.success("Observação TopSaude cadastrada com sucesso!");
    }

    fecharModalTopSaude();
  };

  const handleInativar = (observacao: Observacao) => {
    setObservacoes((prev) =>
      prev.map((obs) => {
        if (obs.id === observacao.id) {
          const novoStatus = !obs.ativo;
          registrarHistorico(
            obs.id,
            obs.descricao,
            "Status",
            obs.ativo ? "Ativo" : "Inativo",
            novoStatus ? "Ativo" : "Inativo"
          );

          // Registra alteração na data de exclusão
          if (novoStatus === false) {
            registrarHistorico(
              obs.id,
              obs.descricao,
              "Data de Exclusão",
              "-",
              formatarDataHora(new Date())
            );
          } else {
            registrarHistorico(
              obs.id,
              obs.descricao,
              "Data de Exclusão",
              obs.dataExclusao ? formatarDataHora(obs.dataExclusao) : "-",
              "-"
            );
          }

          return {
            ...obs,
            ativo: novoStatus,
            dataExclusao: novoStatus ? null : new Date()
          };
        }
        return obs;
      })
    );
    toast.success(`Observação ${!observacao.ativo ? "ativada" : "inativada"} com sucesso!`);
  };

  const handleExcluir = (observacao: Observacao) => {
    if (confirm(`Deseja realmente excluir a observação "${observacao.descricao}"?`)) {
      registrarHistorico(
        observacao.id,
        observacao.descricao,
        "Exclusão",
        "Ativo",
        "Excluído"
      );
      registrarHistorico(
        observacao.id,
        observacao.descricao,
        "Data de Exclusão",
        observacao.dataExclusao ? formatarDataHora(observacao.dataExclusao) : "-",
        formatarDataHora(new Date())
      );
      setObservacoes((prev) => prev.filter((obs) => obs.id !== observacao.id));
      toast.success("Observação excluída com sucesso!");
    }
  };

  const handleExcluirTopSaude = (obs: ObservacaoTopSaude) => {
    if (confirm(`Deseja realmente excluir a observação "${obs.titulo}"?`)) {
      setObservacoesTopSaude((prev) => prev.filter((item) => item.id !== obs.id));
      toast.success("Observação TopSaude excluída com sucesso!");
    }
  };

  const formatarDataHora = (data: Date): string => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(data);
  };

  const formatarData = (data: Date | null): string => {
    if (!data) return "-";
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(data);
  };

  const observacoesFiltradas = observacoes.filter(
    (obs) =>
      obs.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      obs.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const prestadoresComObservacao = PRESTADORES_MOCK.filter(
    (prestador) => prestador.id in OBSERVACAO_TEXTO_POR_PRESTADOR_ID
  );

  const observacaoVinculadaPrestadorSelecionado = formPrestadorId
    ? OBSERVACAO_TEXTO_POR_PRESTADOR_ID[formPrestadorId]
    : undefined;

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Observações de Prestadores</span>
      </div>

      {/* Título e Botão de Histórico */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Observações de Prestadores para o Guia Médico
        </h1>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/observacoes-prestadores/historico")}
            className="h-9 text-sm border-gray-400"
          >
            <History className="w-4 h-4 mr-2" />
            Histórico
          </Button>
        </div>
      </div>

      {/* Área de Pesquisa */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium w-24 text-right">Pesquisar:</label>
          <div className="relative flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Título ou descrição da observação..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8 text-sm pr-8"
            />
            <Search className="absolute right-2 top-2 w-4 h-4 text-gray-400" />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            onClick={abrirModalNovo}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Nova Observação
          </Button>
        </div>
      </div>

      {/* Tabela de Observações */}
      <div className="bg-white border border-gray-300 overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#008B8B] text-white">
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">ID</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Título</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Descrição</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Data Início</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Data Fim</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Status</th>
              <th className="px-4 py-2 text-center font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {observacoesFiltradas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma observação encontrada
                </td>
              </tr>
            ) : (
              observacoesFiltradas.map((observacao, index) => (
                <tr
                  key={observacao.id}
                  className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100 border-b border-gray-200`}
                >
                  <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs">
                    #{observacao.id}
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200 font-semibold">{observacao.titulo}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{observacao.descricao}</td>
                  <td className="px-4 py-2 text-center border-r border-gray-200 text-xs">
                    {formatarData(observacao.dataInicio)}
                  </td>
                  <td className="px-4 py-2 text-center border-r border-gray-200 text-xs">
                    {formatarData(observacao.dataFim)}
                  </td>
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        observacao.ativo
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {observacao.ativo ? "Ativa" : "Inativa"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => abrirModalEdicao(observacao)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleInativar(observacao)}
                        className={`px-3 py-1 rounded text-xs font-semibold ${
                          observacao.ativo
                            ? "bg-orange-500 hover:bg-orange-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                        title={observacao.ativo ? "Inativar" : "Ativar"}
                      >
                        {observacao.ativo ? "Inativar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => handleExcluir(observacao)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Seção Observações de Prestadores TopSaude */}
      <div className="border-t-4 border-[#008B8B] pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-[#008B8B]">
            Observações de Prestadores TopSaude
          </h2>
          <Button
            onClick={abrirModalNovoTopSaude}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Titulo e Vigência
          </Button>
        </div>

        <div className="bg-white border border-gray-300 overflow-hidden mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">Código</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Nome do prestador</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Título</th>
                <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Data Início</th>
                <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Data Fim</th>
                <th className="px-4 py-2 text-center font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {observacoesTopSaude.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma observação TopSaude cadastrada
                  </td>
                </tr>
              ) : (
                observacoesTopSaude.map((obs, index) => (
                  <tr
                    key={obs.id}
                    className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100 border-b border-gray-200`}
                  >
                    <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs whitespace-nowrap">
                      {obs.prestadorCodigo}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200">{obs.prestadorNome}</td>
                    <td className="px-4 py-2 border-r border-gray-200 font-semibold">{obs.titulo}</td>
                    <td className="px-4 py-2 text-center border-r border-gray-200 text-xs">
                      {formatarData(obs.dataInicio)}
                    </td>
                    <td className="px-4 py-2 text-center border-r border-gray-200 text-xs">
                      {formatarData(obs.dataFim)}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => abrirModalEdicaoTopSaude(obs)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleExcluirTopSaude(obs)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro/Edição Observações */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                {modoEdicao ? "Editar Observação" : "Nova Observação"}
              </h2>
              <button
                onClick={fecharModal}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Modal */}
            <div className="p-6">
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3">
                      Título: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <Input
                        value={formTitulo}
                        onChange={(e) => setFormTitulo(e.target.value)}
                        className="text-sm h-8"
                        placeholder="Título da observação..."
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3 align-top">
                      Descrição: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <Textarea
                        value={formDescricao}
                        onChange={(e) => setFormDescricao(e.target.value)}
                        className="text-sm min-h-24"
                        placeholder="Digite a descrição da observação que será exibida no Guia Médico..."
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Data Início:
                    </td>
                    <td className="py-2">
                      <Input
                        type="date"
                        value={formDataInicio}
                        onChange={(e) => setFormDataInicio(e.target.value)}
                        className="text-sm h-8 max-w-xs"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Data Fim:
                    </td>
                    <td className="py-2">
                      <Input
                        type="date"
                        value={formDataFim}
                        onChange={(e) => setFormDataFim(e.target.value)}
                        className="text-sm h-8 max-w-xs"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">Status:</td>
                    <td className="py-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formAtivo}
                          onChange={(e) => setFormAtivo(e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Ativa</span>
                      </label>
                      <p className="text-xs text-gray-500 mt-1">
                        Observações inativas não poderão ser vinculadas a novos prestadores
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                onClick={fecharModal}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvar}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cadastro/Edição TopSaude */}
      {isModalTopSaudeOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                {modoEdicaoTopSaude
                  ? "Editar Título e Vigência da Observação"
                  : "Adicionar Título e Vigência da Observação"}
              </h2>
              <button
                onClick={fecharModalTopSaude}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Modal */}
            <div className="p-6">
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3">
                      Prestador: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={formPrestadorId}
                        onChange={(e) => setFormPrestadorId(e.target.value)}
                        className="w-full h-9 text-sm border border-gray-300 rounded px-3"
                      >
                        <option value="">Selecione um prestador...</option>
                        {prestadoresComObservacao.map((prestador) => (
                          <option key={prestador.id} value={prestador.id}>
                            {prestador.codigo} - {prestador.nome}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        Apenas prestadores com observação vinculada ao Guia Médico
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium align-top">
                      Observação do prestador:
                    </td>
                    <td className="py-2">
                      {!formPrestadorId ? (
                        <p className="text-sm text-gray-500">
                          Selecione um prestador para exibir a observação vinculada.
                        </p>
                      ) : observacaoVinculadaPrestadorSelecionado ? (
                        <div className="rounded border border-gray-200 bg-gray-50 p-3 text-sm space-y-2 select-none">
                          <p className="font-semibold text-gray-900">
                            {observacaoVinculadaPrestadorSelecionado.titulo}
                          </p>
                          <p className="text-gray-700 whitespace-pre-wrap">
                            {observacaoVinculadaPrestadorSelecionado.descricao}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-amber-800">
                          Nenhuma observação vinculada a este prestador.
                        </p>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Título da vigência: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <Input
                        value={formTituloTopSaude}
                        onChange={(e) => setFormTituloTopSaude(e.target.value)}
                        className="text-sm h-8"
                        placeholder="Título exibido na grade TopSaude..."
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Data Início:
                    </td>
                    <td className="py-2">
                      <Input
                        type="date"
                        value={formDataInicioTopSaude}
                        onChange={(e) => setFormDataInicioTopSaude(e.target.value)}
                        className="text-sm h-8 max-w-xs"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Data Fim:
                    </td>
                    <td className="py-2">
                      <Input
                        type="date"
                        value={formDataFimTopSaude}
                        onChange={(e) => setFormDataFimTopSaude(e.target.value)}
                        className="text-sm h-8 max-w-xs"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                onClick={fecharModalTopSaude}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvarTopSaude}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
