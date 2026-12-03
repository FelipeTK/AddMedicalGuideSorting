import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import { ExcelImportButton } from "../components/ExcelImportButton";

interface EspecialidadeGME {
  id: string;
  codigo: string;
  descricao: string;
}

interface EspecialidadeTOP {
  id: string;
  codigo: string;
  descricao: string;
}

interface TipoEstabelecimento {
  id: string;
  codigo: string;
  descricao: string;
}

interface GrupoServico {
  id: string;
  codigo: string;
  descricao: string;
}

interface Vinculo {
  id: string;
  especialidadeGMEId: string;
  tipoVinculo: "especialidade" | "estabelecimento" | "grupoServico";
  vinculoId: string;
  vinculoCodigo: string;
  vinculoDescricao: string;
  ativo: boolean;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  especialidadeGME: string;
  tipoVinculo: string;
  vinculo: string;
  acao: string;
  valorAnterior: string;
  valorNovo: string;
}

// Dados mock
const ESPECIALIDADES_GME_MOCK: EspecialidadeGME[] = [
  { id: "1", codigo: "001", descricao: "Cardiologia" },
  { id: "2", codigo: "002", descricao: "Ortopedia" },
  { id: "3", codigo: "003", descricao: "Pediatria" },
  { id: "4", codigo: "004", descricao: "Dermatologia" },
];

const ESPECIALIDADES_TOP_MOCK: EspecialidadeTOP[] = [
  { id: "1", codigo: "E001", descricao: "Cardiologia Clínica" },
  { id: "2", codigo: "E002", descricao: "Cardiologia Cirúrgica" },
  { id: "3", codigo: "E003", descricao: "Ortopedia Geral" },
  { id: "4", codigo: "E004", descricao: "Traumatologia Ortopédica" },
  { id: "5", codigo: "E005", descricao: "Pediatria Clínica" },
  { id: "6", codigo: "E006", descricao: "Dermatologia Clínica" },
];

const TIPOS_ESTABELECIMENTO_MOCK: TipoEstabelecimento[] = [
  { id: "1", codigo: "T001", descricao: "Hospital Geral" },
  { id: "2", codigo: "T002", descricao: "Clínica Especializada" },
  { id: "3", codigo: "T003", descricao: "Pronto Socorro" },
  { id: "4", codigo: "T004", descricao: "Centro Médico" },
];

const GRUPOS_SERVICO_MOCK: GrupoServico[] = [
  { id: "1", codigo: "G001", descricao: "Consultas" },
  { id: "2", codigo: "G002", descricao: "Exames" },
  { id: "3", codigo: "G003", descricao: "Procedimentos Cirúrgicos" },
  { id: "4", codigo: "G004", descricao: "Internações" },
];

export function VinculacaoEspecialidade() {
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState<string>("");
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tipoVinculoModal, setTipoVinculoModal] = useState<"especialidade" | "estabelecimento" | "grupoServico">("especialidade");
  const [itemSelecionado, setItemSelecionado] = useState<string>("");

  const registrarHistorico = (
    especialidadeGME: string,
    tipoVinculo: string,
    vinculo: string,
    acao: string,
    valorAnterior: string,
    valorNovo: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      especialidadeGME,
      tipoVinculo,
      vinculo,
      acao,
      valorAnterior,
      valorNovo,
    };
    setHistorico((prev) => [novoRegistro, ...prev]);
  };

  const getEspecialidadeGMENome = (id: string): string => {
    const esp = ESPECIALIDADES_GME_MOCK.find((e) => e.id === id);
    return esp ? `${esp.codigo} - ${esp.descricao}` : "";
  };

  const getTipoVinculoLabel = (tipo: string): string => {
    switch (tipo) {
      case "especialidade":
        return "Especialidade TOP";
      case "estabelecimento":
        return "Tipo de Estabelecimento";
      case "grupoServico":
        return "Grupo de Serviço";
      default:
        return "";
    }
  };

  const abrirModal = (tipo: "especialidade" | "estabelecimento" | "grupoServico") => {
    if (!especialidadeSelecionada) {
      toast.error("Selecione uma Especialidade GME antes de adicionar vínculos!");
      return;
    }
    setTipoVinculoModal(tipo);
    setItemSelecionado("");
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setItemSelecionado("");
  };

  const adicionarVinculo = () => {
    if (!itemSelecionado) {
      toast.error("Selecione um item para vincular!");
      return;
    }

    // Verificar se já existe o vínculo
    const vinculoExistente = vinculos.find(
      (v) =>
        v.especialidadeGMEId === especialidadeSelecionada &&
        v.tipoVinculo === tipoVinculoModal &&
        v.vinculoId === itemSelecionado
    );

    if (vinculoExistente) {
      toast.error("Este vínculo já existe!");
      return;
    }

    let vinculoCodigo = "";
    let vinculoDescricao = "";

    if (tipoVinculoModal === "especialidade") {
      const esp = ESPECIALIDADES_TOP_MOCK.find((e) => e.id === itemSelecionado);
      if (esp) {
        vinculoCodigo = esp.codigo;
        vinculoDescricao = esp.descricao;
      }
    } else if (tipoVinculoModal === "estabelecimento") {
      const est = TIPOS_ESTABELECIMENTO_MOCK.find((e) => e.id === itemSelecionado);
      if (est) {
        vinculoCodigo = est.codigo;
        vinculoDescricao = est.descricao;
      }
    } else if (tipoVinculoModal === "grupoServico") {
      const grp = GRUPOS_SERVICO_MOCK.find((g) => g.id === itemSelecionado);
      if (grp) {
        vinculoCodigo = grp.codigo;
        vinculoDescricao = grp.descricao;
      }
    }

    const novoVinculo: Vinculo = {
      id: `${Date.now()}`,
      especialidadeGMEId: especialidadeSelecionada,
      tipoVinculo: tipoVinculoModal,
      vinculoId: itemSelecionado,
      vinculoCodigo,
      vinculoDescricao,
      ativo: true,
    };

    setVinculos((prev) => [...prev, novoVinculo]);

    registrarHistorico(
      getEspecialidadeGMENome(especialidadeSelecionada),
      getTipoVinculoLabel(tipoVinculoModal),
      `${vinculoCodigo} - ${vinculoDescricao}`,
      "Inclusão",
      "-",
      "Vínculo criado (Ativo)"
    );

    toast.success("Vínculo adicionado com sucesso!");
    fecharModal();
  };

  const toggleStatusVinculo = (vinculoId: string) => {
    setVinculos((prev) =>
      prev.map((v) => {
        if (v.id === vinculoId) {
          const novoStatus = !v.ativo;
          registrarHistorico(
            getEspecialidadeGMENome(v.especialidadeGMEId),
            getTipoVinculoLabel(v.tipoVinculo),
            `${v.vinculoCodigo} - ${v.vinculoDescricao}`,
            "Alteração de Status",
            v.ativo ? "Ativo" : "Inativo",
            novoStatus ? "Ativo" : "Inativo"
          );
          return { ...v, ativo: novoStatus };
        }
        return v;
      })
    );
    toast.success("Status do vínculo alterado com sucesso!");
  };

  const excluirVinculo = (vinculo: Vinculo) => {
    if (confirm(`Deseja realmente excluir este vínculo?`)) {
      registrarHistorico(
        getEspecialidadeGMENome(vinculo.especialidadeGMEId),
        getTipoVinculoLabel(vinculo.tipoVinculo),
        `${vinculo.vinculoCodigo} - ${vinculo.vinculoDescricao}`,
        "Exclusão",
        vinculo.ativo ? "Ativo" : "Inativo",
        "Excluído"
      );
      setVinculos((prev) => prev.filter((v) => v.id !== vinculo.id));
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

  const vinculosFiltrados = vinculos.filter(
    (v) => !especialidadeSelecionada || v.especialidadeGMEId === especialidadeSelecionada
  );

  const getItensDisponiveis = () => {
    switch (tipoVinculoModal) {
      case "especialidade":
        return ESPECIALIDADES_TOP_MOCK;
      case "estabelecimento":
        return TIPOS_ESTABELECIMENTO_MOCK;
      case "grupoServico":
        return GRUPOS_SERVICO_MOCK;
      default:
        return [];
    }
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Vinculação de Especialidade do Guia Médico</span>
      </div>

      {/* Título */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Vinculação de Especialidade do Guia Médico (GME-TOP)
        </h1>
        <ExcelImportButton contexto="Vinculação de Especialidade do Guia Médico" />
      </div>

      {/* Seleção de Especialidade GME */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium w-48 text-right">
            Especialidade GME: <span className="text-red-600">*</span>
          </label>
          <select
            value={especialidadeSelecionada}
            onChange={(e) => setEspecialidadeSelecionada(e.target.value)}
            className="h-9 text-sm border border-gray-300 rounded px-3 max-w-md flex-1"
          >
            <option value="">Selecione...</option>
            {ESPECIALIDADES_GME_MOCK.map((esp) => (
              <option key={esp.id} value={esp.id}>
                {esp.codigo} - {esp.descricao}
              </option>
            ))}
          </select>
        </div>

        {especialidadeSelecionada && (
          <div className="flex gap-3 justify-end border-t border-gray-300 pt-4">
            <Button
              onClick={() => abrirModal("especialidade")}
              className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Especialidade TOP
            </Button>
            <Button
              onClick={() => abrirModal("estabelecimento")}
              className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Tipo Estabelecimento
            </Button>
            <Button
              onClick={() => abrirModal("grupoServico")}
              className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Grupo Serviço
            </Button>
          </div>
        )}
      </div>

      {/* Tabela de Vínculos */}
      {especialidadeSelecionada && (
        <div className="bg-white border border-gray-300 overflow-hidden mb-6">
          <div className="bg-[#008B8B] text-white px-4 py-2">
            <h3 className="font-semibold text-sm">Vínculos Cadastrados</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                  Tipo de Vínculo
                </th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Código</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                  Descrição
                </th>
                <th className="px-4 py-2 text-center font-semibold border-r border-gray-300">
                  Status
                </th>
                <th className="px-4 py-2 text-center font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {vinculosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Nenhum vínculo cadastrado para esta especialidade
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
                      {getTipoVinculoLabel(vinculo.tipoVinculo)}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200">{vinculo.vinculoCodigo}</td>
                    <td className="px-4 py-2 border-r border-gray-200">{vinculo.vinculoDescricao}</td>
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
                          onClick={() => toggleStatusVinculo(vinculo.id)}
                          className={`px-3 py-1 rounded text-xs font-semibold ${
                            vinculo.ativo
                              ? "bg-orange-500 hover:bg-orange-600 text-white"
                              : "bg-green-500 hover:bg-green-600 text-white"
                          }`}
                          title={vinculo.ativo ? "Inativar" : "Ativar"}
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
      )}

      {/* Seção de Histórico */}
      <div className="border border-gray-300 mb-6">
        <button
          onClick={() => setHistoricoExpanded(!historicoExpanded)}
          className="w-full bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between hover:bg-[#007070] transition-colors"
        >
          <span className="font-semibold">Histórico de Alterações</span>
          {historicoExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </button>
        {historicoExpanded && (
          <div className="bg-white">
            {historico.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                Nenhuma alteração registrada
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="px-4 py-2 text-left font-semibold">Data/Hora</th>
                    <th className="px-4 py-2 text-left font-semibold">Usuário</th>
                    <th className="px-4 py-2 text-left font-semibold">Especialidade GME</th>
                    <th className="px-4 py-2 text-left font-semibold">Tipo Vínculo</th>
                    <th className="px-4 py-2 text-left font-semibold">Vínculo</th>
                    <th className="px-4 py-2 text-left font-semibold">Ação</th>
                    <th className="px-4 py-2 text-left font-semibold">Valor Anterior</th>
                    <th className="px-4 py-2 text-left font-semibold">Valor Novo</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((registro, index) => (
                    <tr
                      key={registro.id}
                      className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="px-4 py-2">{formatarDataHora(registro.dataHora)}</td>
                      <td className="px-4 py-2">{registro.usuario}</td>
                      <td className="px-4 py-2">{registro.especialidadeGME}</td>
                      <td className="px-4 py-2">{registro.tipoVinculo}</td>
                      <td className="px-4 py-2">{registro.vinculo}</td>
                      <td className="px-4 py-2">{registro.acao}</td>
                      <td className="px-4 py-2 text-red-600">{registro.valorAnterior}</td>
                      <td className="px-4 py-2 text-green-600">{registro.valorNovo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Modal de Adicionar Vínculo */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                Adicionar Vínculo - {getTipoVinculoLabel(tipoVinculoModal)}
              </h2>
              <button onClick={fecharModal} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Modal */}
            <div className="p-6">
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3">
                      {getTipoVinculoLabel(tipoVinculoModal)}: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={itemSelecionado}
                        onChange={(e) => setItemSelecionado(e.target.value)}
                        className="w-full h-9 text-sm border border-gray-300 rounded px-3"
                      >
                        <option value="">Selecione...</option>
                        {getItensDisponiveis().map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.codigo} - {item.descricao}
                          </option>
                        ))}
                      </select>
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
                onClick={adicionarVinculo}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Adicionar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
