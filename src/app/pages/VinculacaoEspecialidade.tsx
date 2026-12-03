import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Plus, Trash2, X, AlertCircle } from "lucide-react";

interface EspecialidadeGME {
  id: string;
  codigo: string;
  descricao: string;
}

interface ItemCatalogo {
  id: string;
  codigo: string;
  descricao: string;
}

/** Rede Direta: TOP | Rede Indireta: PTU */
type RedeCategoria = "direta" | "indireta";

type TipoVinculo =
  | "especialidade_top"
  | "tipo_estabelecimento_top"
  | "grupo_servico_top"
  | "especialidade_ptu_tabela_a"
  | "grupo_servicos_ptu_tabela_h"
  | "area_atuacao_ptu_tabela_l"
  | "perfil_assistencial_ptu_tabela_r";

interface Vinculo {
  id: string;
  especialidadeGMEId: string;
  redeCategoria: RedeCategoria;
  tipoVinculo: TipoVinculo;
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

const ESPECIALIDADES_TOP_MOCK: ItemCatalogo[] = [
  { id: "1", codigo: "E001", descricao: "Cardiologia Clínica" },
  { id: "2", codigo: "E002", descricao: "Cardiologia Cirúrgica" },
  { id: "3", codigo: "E003", descricao: "Ortopedia Geral" },
  { id: "4", codigo: "E004", descricao: "Traumatologia Ortopédica" },
  { id: "5", codigo: "E005", descricao: "Pediatria Clínica" },
  { id: "6", codigo: "E006", descricao: "Dermatologia Clínica" },
];

const TIPOS_ESTABELECIMENTO_MOCK: ItemCatalogo[] = [
  { id: "1", codigo: "T001", descricao: "Hospital Geral" },
  { id: "2", codigo: "T002", descricao: "Clínica Especializada" },
  { id: "3", codigo: "T003", descricao: "Pronto Socorro" },
  { id: "4", codigo: "T004", descricao: "Centro Médico" },
];

const GRUPOS_SERVICO_TOP_MOCK: ItemCatalogo[] = [
  { id: "1", codigo: "G001", descricao: "Consultas" },
  { id: "2", codigo: "G002", descricao: "Exames" },
  { id: "3", codigo: "G003", descricao: "Procedimentos Cirúrgicos" },
  { id: "4", codigo: "G004", descricao: "Internações" },
];

/** Mock: Especialidade PTU */
const ESPECIALIDADES_PTU_TABELA_A_MOCK: ItemCatalogo[] = [
  { id: "a1", codigo: "A001", descricao: "Cirurgia Geral" },
  { id: "a2", codigo: "A002", descricao: "Neurocirurgia" },
  { id: "a3", codigo: "A003", descricao: "Cirurgia Plástica" },
];

/** Mock: Grupo de Serviços PTU */
const GRUPOS_SERVICOS_PTU_TABELA_H_MOCK: ItemCatalogo[] = [
  { id: "h1", codigo: "H001", descricao: "Diagnóstico por imagem" },
  { id: "h2", codigo: "H002", descricao: "Laboratorial" },
  { id: "h3", codigo: "H003", descricao: "Terapias" },
];

/** Mock: Área de Atuação CFM/PTU */
const AREAS_ATUACAO_PTU_TABELA_L_MOCK: ItemCatalogo[] = [
  { id: "l1", codigo: "L001", descricao: "Medicina Interna" },
  { id: "l2", codigo: "L002", descricao: "Cirurgia" },
  { id: "l3", codigo: "L003", descricao: "Pediatria" },
];

/** Mock: Perfil Assistencial PTU */
const PERFIL_ASSISTENCIAL_PTU_TABELA_R_MOCK: ItemCatalogo[] = [
  { id: "r1", codigo: "R001", descricao: "Perfil Ambulatorial" },
  { id: "r2", codigo: "R002", descricao: "Perfil Hospitalar" },
  { id: "r3", codigo: "R003", descricao: "Perfil de Urgência" },
];

const TIPO_VINCULO_CONFIG: Record<TipoVinculo, { rede: RedeCategoria; label: string }> = {
  especialidade_top: {
    rede: "direta",
    label: "Especialidade TOP",
  },
  tipo_estabelecimento_top: {
    rede: "direta",
    label: "Tipo Estabelecimento TOP",
  },
  grupo_servico_top: {
    rede: "direta",
    label: "Grupo Serviço TOP",
  },
  especialidade_ptu_tabela_a: {
    rede: "indireta",
    label: "Especialidade PTU",
  },
  grupo_servicos_ptu_tabela_h: {
    rede: "indireta",
    label: "Grupo de Serviços PTU",
  },
  area_atuacao_ptu_tabela_l: {
    rede: "indireta",
    label: "Área de Atuação CFM/PTU",
  },
  perfil_assistencial_ptu_tabela_r: {
    rede: "indireta",
    label: "Perfil Assistencial PTU",
  },
};

export function VinculacaoEspecialidade() {
  const navigate = useNavigate();
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState<string>("");
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tipoVinculoModal, setTipoVinculoModal] = useState<TipoVinculo>("especialidade_top");
  /** IDs dos registros selecionados no modal (um ou mais por operação) */
  const [itensSelecionadosIds, setItensSelecionadosIds] = useState<string[]>([]);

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

  const getTipoVinculoLabel = (tipo: TipoVinculo): string => TIPO_VINCULO_CONFIG[tipo].label;

  const getRedeLabel = (rede: RedeCategoria): string =>
    rede === "direta" ? "Rede Direta" : "Rede Indireta";

  const abrirModal = (tipo: TipoVinculo) => {
    if (!especialidadeSelecionada) {
      toast.error("Selecione uma Especialidade GME antes de adicionar vínculos!");
      return;
    }
    setTipoVinculoModal(tipo);
    setItensSelecionadosIds([]);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setItensSelecionadosIds([]);
  };

  const toggleItemSelecionado = (itemId: string) => {
    setItensSelecionadosIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const getItensDisponiveis = (tipo: TipoVinculo): ItemCatalogo[] => {
    switch (tipo) {
      case "especialidade_top":
        return ESPECIALIDADES_TOP_MOCK;
      case "tipo_estabelecimento_top":
        return TIPOS_ESTABELECIMENTO_MOCK;
      case "grupo_servico_top":
        return GRUPOS_SERVICO_TOP_MOCK;
      case "especialidade_ptu_tabela_a":
        return ESPECIALIDADES_PTU_TABELA_A_MOCK;
      case "grupo_servicos_ptu_tabela_h":
        return GRUPOS_SERVICOS_PTU_TABELA_H_MOCK;
      case "area_atuacao_ptu_tabela_l":
        return AREAS_ATUACAO_PTU_TABELA_L_MOCK;
      case "perfil_assistencial_ptu_tabela_r":
        return PERFIL_ASSISTENCIAL_PTU_TABELA_R_MOCK;
      default:
        return [];
    }
  };

  const selecionarTodosItensModal = () => {
    const ids = getItensDisponiveis(tipoVinculoModal).map((i) => i.id);
    setItensSelecionadosIds(ids);
  };

  const limparSelecaoModal = () => setItensSelecionadosIds([]);

  const resolverItem = (
    tipo: TipoVinculo,
    itemId: string
  ): { codigo: string; descricao: string } | null => {
    const item = getItensDisponiveis(tipo).find((i) => i.id === itemId);
    return item ? { codigo: item.codigo, descricao: item.descricao } : null;
  };

  const adicionarVinculo = () => {
    if (itensSelecionadosIds.length === 0) {
      toast.error("Selecione um ou mais registros da tabela.");
      return;
    }

    const cfg = TIPO_VINCULO_CONFIG[tipoVinculoModal];
    const novosVinculos: Vinculo[] = [];
    let duplicados = 0;

    itensSelecionadosIds.forEach((itemId, idx) => {
      const jaExiste = vinculos.some(
        (v) =>
          v.especialidadeGMEId === especialidadeSelecionada &&
          v.tipoVinculo === tipoVinculoModal &&
          v.vinculoId === itemId
      );
      if (jaExiste) {
        duplicados++;
        return;
      }

      const dados = resolverItem(tipoVinculoModal, itemId);
      if (!dados) return;

      novosVinculos.push({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 9)}`,
        especialidadeGMEId: especialidadeSelecionada,
        redeCategoria: cfg.rede,
        tipoVinculo: tipoVinculoModal,
        vinculoId: itemId,
        vinculoCodigo: dados.codigo,
        vinculoDescricao: dados.descricao,
        ativo: true,
      });
    });

    if (novosVinculos.length === 0) {
      toast.error(
        duplicados > 0
          ? "Todos os registros selecionados já estão vinculados."
          : "Nenhum registro válido para vincular."
      );
      return;
    }

    novosVinculos.forEach((nv) => {
      registrarHistorico(
        getEspecialidadeGMENome(especialidadeSelecionada),
        getTipoVinculoLabel(tipoVinculoModal),
        `${nv.vinculoCodigo} - ${nv.vinculoDescricao}`,
        "Inclusão",
        "-",
        "Vínculo criado (Ativo)"
      );
    });

    setVinculos((prev) => [...prev, ...novosVinculos]);
    toast.success(
      novosVinculos.length === 1
        ? "Vínculo adicionado com sucesso!"
        : `${novosVinculos.length} vínculos adicionados com sucesso!`
    );
    if (duplicados > 0) {
      toast.warning(`${duplicados} registro(s) ignorado(s) por já estarem vinculados.`);
    }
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

  const vinculosAtivosCount = vinculosFiltrados.filter((v) => v.ativo).length;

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
        <Button
          onClick={() => navigate("/especialidades-sem-vinculo")}
          className="bg-green-600 hover:bg-green-700 text-white h-9 px-4 text-sm"
        >
          <AlertCircle className="w-4 h-4 mr-2" />
          Especialidades TOP sem Vínculo
        </Button>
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
          <>
            <p className="text-xs text-gray-600 mb-3 border-t border-gray-300 pt-4">
              Cada vínculo é tratado de forma individual (ativar/inativar). Nas regras de negócio,
              apenas vínculos <strong>ativos</strong> devem ser considerados.
            </p>

            <div className="border-t border-gray-300 pt-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-[#008B8B] mb-2">Rede Direta</p>
                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    type="button"
                    onClick={() => abrirModal("especialidade_top")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Especialidade TOP
                  </Button>
                  <Button
                    type="button"
                    onClick={() => abrirModal("tipo_estabelecimento_top")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Tipo Estabelecimento TOP
                  </Button>
                  <Button
                    type="button"
                    onClick={() => abrirModal("grupo_servico_top")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Grupo Serviço TOP
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#008B8B] mb-2">Rede Indireta</p>
                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    type="button"
                    onClick={() => abrirModal("especialidade_ptu_tabela_a")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Especialidade PTU
                  </Button>
                  <Button
                    type="button"
                    onClick={() => abrirModal("grupo_servicos_ptu_tabela_h")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Grupo de Serviços PTU
                  </Button>
                  <Button
                    type="button"
                    onClick={() => abrirModal("area_atuacao_ptu_tabela_l")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Área de Atuação CFM/PTU
                  </Button>
                  <Button
                    type="button"
                    onClick={() => abrirModal("perfil_assistencial_ptu_tabela_r")}
                    className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Perfil Assistencial PTU
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Tabela de Vínculos */}
      {especialidadeSelecionada && (
        <div className="bg-white border border-gray-300 overflow-hidden mb-6">
          <div className="bg-[#008B8B] text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-sm">Vínculos Cadastrados</h3>
            <span className="text-xs font-normal opacity-90">
              Ativos nesta especialidade: {vinculosAtivosCount} de {vinculosFiltrados.length}
            </span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                  Rede
                </th>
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
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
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
                      {getRedeLabel(vinculo.redeCategoria)}
                    </td>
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
                          type="button"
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
                          type="button"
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
          type="button"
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
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                Adicionar Vínculo — {getRedeLabel(TIPO_VINCULO_CONFIG[tipoVinculoModal].rede)} —{" "}
                {getTipoVinculoLabel(tipoVinculoModal)}
              </h2>
              <button type="button" onClick={fecharModal} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm text-gray-700 mb-4">
                <span className="font-medium">{getTipoVinculoLabel(tipoVinculoModal)}</span>
                <span className="text-red-600"> *</span>
                <span className="text-gray-600">
                  {" "}
                  — Selecione um ou mais registros da tabela correspondente para associar à
                  Especialidade GME.
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={selecionarTodosItensModal}
                  className="text-xs text-[#008B8B] underline hover:no-underline font-medium"
                >
                  Selecionar todos
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={limparSelecaoModal}
                  className="text-xs text-gray-600 underline hover:no-underline"
                >
                  Limpar seleção
                </button>
                <span className="text-xs text-gray-500 ml-auto">
                  {itensSelecionadosIds.length} selecionado(s)
                </span>
              </div>
              <div className="border border-gray-300 rounded bg-white max-h-48 overflow-y-auto p-2">
                {getItensDisponiveis(tipoVinculoModal).map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2 py-1.5 px-2 hover:bg-gray-50 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={itensSelecionadosIds.includes(item.id)}
                      onChange={() => toggleItemSelecionado(item.id)}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="text-sm">
                      <span className="font-semibold">{item.codigo}</span>
                      {" — "}
                      {item.descricao}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                type="button"
                onClick={fecharModal}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={adicionarVinculo}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Adicionar vínculo(s)
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
