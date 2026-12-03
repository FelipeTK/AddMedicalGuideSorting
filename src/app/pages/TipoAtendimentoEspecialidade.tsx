import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import {
  History,
  Plus,
  Trash2,
  X,
  Maximize2,
} from "lucide-react";

interface EspecialidadeGME {
  id: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
}

interface TipoAtendimento {
  id: string;
  descricao: string;
}

interface VinculoTipoAtendimento {
  id: string;
  especialidadeGMEId: string;
  tipoAtendimentoId: string;
  ativo: boolean;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  especialidadeGME: string;
  tipoAtendimento: string;
  acao: string;
  valorAnterior: string;
  valorNovo: string;
}

// Dados mock
const ESPECIALIDADES_GME_MOCK: EspecialidadeGME[] = [
  {
    id: "1",
    codigo: "001",
    descricao: "Cardiologia",
    ativo: true,
  },
  {
    id: "2",
    codigo: "002",
    descricao: "Ortopedia",
    ativo: true,
  },
  {
    id: "3",
    codigo: "003",
    descricao: "Pediatria",
    ativo: true,
  },
  {
    id: "4",
    codigo: "004",
    descricao: "Dermatologia",
    ativo: false,
  },
  {
    id: "5",
    codigo: "005",
    descricao: "Neurologia",
    ativo: true,
  },
];

const TIPOS_ATENDIMENTO_MOCK: TipoAtendimento[] = [
  { id: "1", descricao: "Terapia" },
  { id: "2", descricao: "Médico/Clínica" },
  { id: "3", descricao: "Hospital" },
  { id: "4", descricao: "Laboratório" },
  { id: "5", descricao: "Pronto-Socorro" },
];

export function TipoAtendimentoEspecialidade() {
  const navigate = useNavigate();
  const [vinculos, setVinculos] = useState<
    VinculoTipoAtendimento[]
  >([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExibirTudoModalOpen, setIsExibirTudoModalOpen] =
    useState(false);
  const [
    especialidadeSelecionada,
    setEspecialidadeSelecionada,
  ] = useState<string>("");
  const [
    tipoAtendimentoSelecionado,
    setTipoAtendimentoSelecionado,
  ] = useState<string>("");
  const [filtroEspecialidade, setFiltroEspecialidade] =
    useState<string>("");
  const [filtroTipoAtendimento, setFiltroTipoAtendimento] =
    useState<string>("");
  const [filtroStatus, setFiltroStatus] =
    useState<string>("todos");

  const registrarHistorico = (
    especialidadeGME: string,
    tipoAtendimento: string,
    acao: string,
    valorAnterior: string,
    valorNovo: string,
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      especialidadeGME,
      tipoAtendimento,
      acao,
      valorAnterior,
      valorNovo,
    };
    // Salvar no localStorage
    const historicoAtual = JSON.parse(
      localStorage.getItem(
        "historico-tipo-atendimento-especialidade",
      ) || "[]",
    );
    localStorage.setItem(
      "historico-tipo-atendimento-especialidade",
      JSON.stringify([novoRegistro, ...historicoAtual]),
    );
  };

  const getEspecialidadeGMENome = (id: string): string => {
    const esp = ESPECIALIDADES_GME_MOCK.find(
      (e) => e.id === id,
    );
    return esp ? `${esp.codigo} - ${esp.descricao}` : "";
  };

  const getTipoAtendimentoNome = (id: string): string => {
    const tipo = TIPOS_ATENDIMENTO_MOCK.find(
      (t) => t.id === id,
    );
    return tipo ? `${tipo.descricao}` : "";
  };

  const getEspecialidadeGME = (
    id: string,
  ): EspecialidadeGME | undefined => {
    return ESPECIALIDADES_GME_MOCK.find((e) => e.id === id);
  };

  const abrirModal = () => {
    setEspecialidadeSelecionada("");
    setTipoAtendimentoSelecionado("");
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setEspecialidadeSelecionada("");
    setTipoAtendimentoSelecionado("");
  };

  const adicionarVinculo = () => {
    if (!especialidadeSelecionada) {
      toast.error("Selecione uma Especialidade Guia Médico!");
      return;
    }

    if (!tipoAtendimentoSelecionado) {
      toast.error("Selecione um Tipo de Estabelecimento!");
      return;
    }

    // Verificar se a especialidade está inativa
    const especialidade = getEspecialidadeGME(
      especialidadeSelecionada,
    );
    if (especialidade && !especialidade.ativo) {
      toast.error(
        "Não é permitido criar vínculo para Especialidade Guia Médico com status inativo!",
      );
      return;
    }

    // Verificar se já existe vínculo ativo
    const vinculoAtivo = vinculos.find(
      (v) =>
        v.especialidadeGMEId === especialidadeSelecionada &&
        v.tipoAtendimentoId === tipoAtendimentoSelecionado &&
        v.ativo,
    );

    if (vinculoAtivo) {
      toast.error(
        "Já existe um vínculo ativo para esta combinação de Especialidade Guia Médico e Tipo de Estabelecimento!",
      );
      return;
    }

    // Verificar se existe vínculo inativo que pode ser reativado
    const vinculoInativo = vinculos.find(
      (v) =>
        v.especialidadeGMEId === especialidadeSelecionada &&
        v.tipoAtendimentoId === tipoAtendimentoSelecionado &&
        !v.ativo,
    );

    if (vinculoInativo) {
      toast.error(
        "Já existe um vínculo inativo para esta combinação. Use a opção 'Ativar' na listagem.",
      );
      return;
    }

    const novoVinculo: VinculoTipoAtendimento = {
      id: `${Date.now()}`,
      especialidadeGMEId: especialidadeSelecionada,
      tipoAtendimentoId: tipoAtendimentoSelecionado,
      ativo: true,
    };

    setVinculos((prev) => [...prev, novoVinculo]);

    registrarHistorico(
      getEspecialidadeGMENome(especialidadeSelecionada),
      getTipoAtendimentoNome(tipoAtendimentoSelecionado),
      "Inclusão",
      "-",
      "Vínculo criado (Ativo)",
    );

    toast.success("Vínculo adicionado com sucesso!");
    fecharModal();
  };

  const toggleStatusVinculo = (vinculoId: string) => {
    const vinculo = vinculos.find((v) => v.id === vinculoId);
    if (!vinculo) return;

    const novoStatus = !vinculo.ativo;

    setVinculos((prev) =>
      prev.map((v) => {
        if (v.id === vinculoId) {
          registrarHistorico(
            getEspecialidadeGMENome(v.especialidadeGMEId),
            getTipoAtendimentoNome(v.tipoAtendimentoId),
            "Alteração de Status",
            v.ativo ? "Ativo" : "Inativo",
            novoStatus ? "Ativo" : "Inativo",
          );
          return { ...v, ativo: novoStatus };
        }
        return v;
      }),
    );

    toast.success(
      `Vínculo ${novoStatus ? "ativado" : "inativado"} com sucesso!`,
    );
  };

  const excluirVinculo = (vinculo: VinculoTipoAtendimento) => {
    if (confirm("Deseja realmente excluir este vínculo?")) {
      registrarHistorico(
        getEspecialidadeGMENome(vinculo.especialidadeGMEId),
        getTipoAtendimentoNome(vinculo.tipoAtendimentoId),
        "Exclusão",
        vinculo.ativo ? "Ativo" : "Inativo",
        "Excluído",
      );
      setVinculos((prev) =>
        prev.filter((v) => v.id !== vinculo.id),
      );
      toast.success("Vínculo excluído com sucesso!");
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

  const limparFiltros = () => {
    setFiltroEspecialidade("");
    setFiltroTipoAtendimento("");
    setFiltroStatus("todos");
  };

  // Aplicar filtros
  const vinculosFiltrados = vinculos.filter((vinculo) => {
    if (
      filtroEspecialidade &&
      vinculo.especialidadeGMEId !== filtroEspecialidade
    ) {
      return false;
    }
    if (
      filtroTipoAtendimento &&
      vinculo.tipoAtendimentoId !== filtroTipoAtendimento
    ) {
      return false;
    }
    if (filtroStatus === "ativo" && !vinculo.ativo) {
      return false;
    }
    if (filtroStatus === "inativo" && vinculo.ativo) {
      return false;
    }
    return true;
  });

  // Apenas especialidades ativas para seleção
  const especialidadesAtivas = ESPECIALIDADES_GME_MOCK.filter(
    (e) => e.ativo,
  );

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia
        Médico &gt;{" "}
        <span className="font-semibold text-black">
          Tipo de Estabelecimento x Especialidade
        </span>
      </div>

      {/* Título e Botão de Histórico */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Tipo de Estabelecimento x Especialidade
        </h1>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              toast.message("Histórico: use o padrão modal das demais telas reescritas.")
            }
            className="h-9 text-sm border-gray-400"
          >
            <History className="w-4 h-4 mr-2" />
            Histórico
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <h3 className="font-semibold text-sm mb-3">
          Filtros de Pesquisa
        </h3>
        <table className="w-full">
          <tbody>
            <tr>
              <td className="py-2 pr-4 text-right text-sm w-1/5">
                Tipo de Estabelecimento:
              </td>
              <td className="py-2">
                <select
                  value={filtroTipoAtendimento}
                  onChange={(e) =>
                    setFiltroTipoAtendimento(e.target.value)
                  }
                  className="h-9 text-sm border border-gray-300 rounded px-3 w-full max-w-md"
                >
                  <option value="">Todos</option>
                  {TIPOS_ATENDIMENTO_MOCK.map((tipo) => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.descricao}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td className="py-2 pr-4 text-right text-sm w-1/5">
                Especialidade Guia Médico:
              </td>
              <td className="py-2">
                <select
                  value={filtroEspecialidade}
                  onChange={(e) =>
                    setFiltroEspecialidade(e.target.value)
                  }
                  className="h-9 text-sm border border-gray-300 rounded px-3 w-full max-w-md"
                >
                  <option value="">Todas</option>
                  {ESPECIALIDADES_GME_MOCK.map((esp) => (
                    <option key={esp.id} value={esp.id}>
                      {esp.codigo} - {esp.descricao}{" "}
                      {!esp.ativo && "(Inativa)"}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td className="py-2 pr-4 text-right text-sm w-1/5">
                Status:
              </td>
              <td className="py-2">
                <select
                  value={filtroStatus}
                  onChange={(e) =>
                    setFiltroStatus(e.target.value)
                  }
                  className="h-9 text-sm border border-gray-300 rounded px-3 w-full max-w-xs"
                >
                  <option value="todos">Todos</option>
                  <option value="ativo">Ativos</option>
                  <option value="inativo">Inativos</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
        <div className="flex gap-3 justify-end mt-4 border-t border-gray-300 pt-4">
          <Button
            onClick={limparFiltros}
            className="bg-gray-200 hover:bg-gray-300 text-black border border-gray-400 h-8 px-4 text-sm"
          >
            Limpar Filtros
          </Button>
          <Button
            onClick={abrirModal}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Novo Vínculo
          </Button>
        </div>
      </div>

      {/* Tabela de Vínculos */}
      <div className="bg-white border border-gray-300 overflow-hidden mb-6">
        <div className="bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            Vínculos Cadastrados ({vinculosFiltrados.length})
          </h3>
          <Button
            onClick={() => setIsExibirTudoModalOpen(true)}
            className="bg-white hover:bg-gray-100 text-[#008B8B] h-7 px-3 text-xs font-semibold"
            disabled={vinculosFiltrados.length === 0}
          >
            <Maximize2 className="w-3 h-3 mr-1" />
            Exibir Tudo
          </Button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                Tipo de Estabelecimento
              </th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                Especialidade Guia Médico
              </th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-300">
                Status
              </th>
              <th className="px-4 py-2 text-center font-semibold">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {vinculosFiltrados.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  Nenhum vínculo encontrado
                </td>
              </tr>
            ) : (
              vinculosFiltrados.map((vinculo, index) => (
                <tr
                  key={vinculo.id}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 border-b border-gray-200`}
                >
                  <td className="px-4 py-2 border-r border-gray-200">
                    {getTipoAtendimentoNome(
                      vinculo.tipoAtendimentoId,
                    )}
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200">
                    {getEspecialidadeGMENome(
                      vinculo.especialidadeGMEId,
                    )}
                  </td>
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        vinculo.ativo
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {vinculo.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() =>
                          toggleStatusVinculo(vinculo.id)
                        }
                        className={`px-3 py-1 rounded text-xs font-semibold ${
                          vinculo.ativo
                            ? "bg-orange-500 hover:bg-orange-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                        title={
                          vinculo.ativo ? "Inativar" : "Ativar"
                        }
                      >
                        {vinculo.ativo ? "Inativar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => excluirVinculo(vinculo)}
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

      {/* Modal de Adicionar Vínculo */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                Novo Vínculo - Tipo de Estabelecimento x
                Especialidade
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
                      Tipo de Estabelecimento:{" "}
                      <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={tipoAtendimentoSelecionado}
                        onChange={(e) =>
                          setTipoAtendimentoSelecionado(
                            e.target.value,
                          )
                        }
                        className="w-full h-9 text-sm border border-gray-300 rounded px-3"
                      >
                        <option value="">Selecione...</option>
                        {TIPOS_ATENDIMENTO_MOCK.map((tipo) => (
                          <option key={tipo.id} value={tipo.id}>
                            {tipo.descricao}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3">
                      Especialidade Guia Médico:{" "}
                      <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={especialidadeSelecionada}
                        onChange={(e) =>
                          setEspecialidadeSelecionada(
                            e.target.value,
                          )
                        }
                        className="w-full h-9 text-sm border border-gray-300 rounded px-3"
                      >
                        <option value="">Selecione...</option>
                        {especialidadesAtivas.map((esp) => (
                          <option key={esp.id} value={esp.id}>
                            {esp.codigo} - {esp.descricao}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-300 rounded">
                <p className="text-xs text-yellow-800">
                  <strong>Atenção:</strong> Não será permitida a
                  duplicidade de vínculo ativo para a mesma
                  combinação de Tipo de Estabelecimento e
                  Especialidade Guia Médico.
                </p>
              </div>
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
                onClick={adicionarVinculo}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Adicionar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Exibir Tudo */}
      {isExibirTudoModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-7xl max-h-[90vh] flex flex-col">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                Visualização Completa - Vínculos Cadastrados
              </h2>
              <button
                onClick={() => setIsExibirTudoModalOpen(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Modal com Scroll */}
            <div className="flex-1 overflow-auto p-6">
              <div className="mb-4 p-4 bg-blue-50 border border-blue-300 rounded">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm text-blue-900 mb-2">
                      <strong>Filtros Aplicados:</strong>
                    </p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-semibold text-blue-900">
                          Especialidade Guia Médico:
                        </span>{" "}
                        <span className="text-blue-700">
                          {filtroEspecialidade
                            ? getEspecialidadeGMENome(
                                filtroEspecialidade,
                              )
                            : "Todas"}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-blue-900">
                          Tipo de Estabelecimento:
                        </span>{" "}
                        <span className="text-blue-700">
                          {filtroTipoAtendimento
                            ? getTipoAtendimentoNome(
                                filtroTipoAtendimento,
                              )
                            : "Todos"}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-blue-900">
                          Status:
                        </span>{" "}
                        <span className="text-blue-700">
                          {filtroStatus === "todos"
                            ? "Todos"
                            : filtroStatus === "ativo"
                              ? "Ativos"
                              : "Inativos"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-300">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300">
                      <th className="px-6 py-3 text-left font-semibold border-r border-gray-300 w-1/12">
                        #
                      </th>
                      <th className="px-6 py-3 text-left font-semibold border-r border-gray-300 w-4/12">
                        Tipo de Estabelecimento
                      </th>
                      <th className="px-6 py-3 text-left font-semibold border-r border-gray-300 w-4/12">
                        Especialidade Guia Médico
                      </th>
                      <th className="px-6 py-3 text-center font-semibold border-r border-gray-300 w-2/12">
                        Status
                      </th>
                      <th className="px-6 py-3 text-center font-semibold w-1/12">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vinculosFiltrados.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-12 text-center text-gray-500"
                        >
                          Nenhum vínculo encontrado
                        </td>
                      </tr>
                    ) : (
                      vinculosFiltrados.map(
                        (vinculo, index) => (
                          <tr
                            key={vinculo.id}
                            className={`${
                              index % 2 === 0
                                ? "bg-white"
                                : "bg-gray-50"
                            } hover:bg-gray-100 border-b border-gray-200`}
                          >
                            <td className="px-6 py-4 border-r border-gray-200 text-gray-600">
                              {index + 1}
                            </td>
                            <td className="px-6 py-4 border-r border-gray-200">
                              <div className="flex flex-col">
                                <span className="text-gray-900">
                                  {getTipoAtendimentoNome(
                                    vinculo.tipoAtendimentoId,
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 border-r border-gray-200">
                              <div className="flex flex-col">
                                <span className="font-semibold text-gray-900">
                                  {getEspecialidadeGMENome(
                                    vinculo.especialidadeGMEId,
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center border-r border-gray-200">
                              <span
                                className={`px-3 py-1 rounded text-xs font-semibold ${
                                  vinculo.ativo
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {vinculo.ativo
                                  ? "Ativo"
                                  : "Inativo"}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <button
                                  onClick={() => {
                                    toggleStatusVinculo(
                                      vinculo.id,
                                    );
                                  }}
                                  className={`px-3 py-1 rounded text-xs font-semibold w-20 ${
                                    vinculo.ativo
                                      ? "bg-orange-500 hover:bg-orange-600 text-white"
                                      : "bg-green-500 hover:bg-green-600 text-white"
                                  }`}
                                  title={
                                    vinculo.ativo
                                      ? "Inativar"
                                      : "Ativar"
                                  }
                                >
                                  {vinculo.ativo
                                    ? "Inativar"
                                    : "Ativar"}
                                </button>
                                <button
                                  onClick={() =>
                                    excluirVinculo(vinculo)
                                  }
                                  className="text-red-600 hover:text-red-800 p-1 flex items-center gap-1"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span className="text-xs">
                                    Excluir
                                  </span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ),
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 p-3 bg-gray-50 border border-gray-300 rounded">
                <p className="text-sm text-gray-700">
                  <strong>Total de vínculos exibidos:</strong>{" "}
                  {vinculosFiltrados.length}
                </p>
              </div>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end border-t border-gray-300">
              <Button
                onClick={() => setIsExibirTudoModalOpen(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}