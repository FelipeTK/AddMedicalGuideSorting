import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import { ExcelImportButton } from "../components/ExcelImportButton";

interface Observacao {
  id: string;
  descricao: string;
  ativo: boolean;
  dataExclusao: Date | null;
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
    descricao: "Atendimento preferencialmente com agendamento prévio", 
    ativo: true, 
    dataExclusao: null 
  },
  { 
    id: "2", 
    descricao: "Possui estacionamento no local", 
    ativo: true, 
    dataExclusao: null 
  },
  { 
    id: "3", 
    descricao: "Atende apenas casos de urgência e emergência", 
    ativo: true, 
    dataExclusao: null 
  },
  { 
    id: "4", 
    descricao: "Atendimento suspenso temporariamente", 
    ativo: false, 
    dataExclusao: new Date("2026-02-15T10:30:00") 
  },
  { 
    id: "5", 
    descricao: "Aceita cartão de crédito e débito", 
    ativo: true, 
    dataExclusao: null 
  },
];

export function ObservacoesPrestadores() {
  const [observacoes, setObservacoes] = useState<Observacao[]>(OBSERVACOES_MOCK);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [observacaoEditando, setObservacaoEditando] = useState<Observacao | null>(null);
  
  // Campos do formulário
  const [formDescricao, setFormDescricao] = useState("");
  const [formAtivo, setFormAtivo] = useState(true);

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
    setHistorico((prev) => [novoRegistro, ...prev]);
  };

  const abrirModalNovo = () => {
    setModoEdicao(false);
    setObservacaoEditando(null);
    setFormDescricao("");
    setFormAtivo(true);
    setIsModalOpen(true);
  };

  const abrirModalEdicao = (observacao: Observacao) => {
    setModoEdicao(true);
    setObservacaoEditando(observacao);
    setFormDescricao(observacao.descricao);
    setFormAtivo(observacao.ativo);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setObservacaoEditando(null);
    setFormDescricao("");
    setFormAtivo(true);
  };

  const handleSalvar = () => {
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
              descricao: formDescricao,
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
        descricao: formDescricao,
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

  const observacoesFiltradas = observacoes.filter(
    (obs) =>
      obs.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Observações de Prestadores</span>
      </div>

      {/* Título */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Observações de Prestadores para o Guia Médico
        </h1>
        <ExcelImportButton contexto="Observações de Prestadores" />
      </div>

      {/* Área de Pesquisa */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium w-24 text-right">Pesquisar:</label>
          <div className="relative flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Descrição da observação..."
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
      <div className="bg-white border border-gray-300 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#008B8B] text-white">
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">ID</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Descrição da Observação</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Status</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Data de Exclusão</th>
              <th className="px-4 py-2 text-center font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {observacoesFiltradas.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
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
                  <td className="px-4 py-2 border-r border-gray-200">{observacao.descricao}</td>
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
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    {observacao.dataExclusao ? (
                      <span className="text-xs text-red-600">
                        {formatarDataHora(observacao.dataExclusao)}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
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
                    <th className="px-4 py-2 text-left font-semibold">Observação</th>
                    <th className="px-4 py-2 text-left font-semibold">Campo</th>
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
                      <td className="px-4 py-2">{registro.observacaoDescricao}</td>
                      <td className="px-4 py-2">{registro.campo}</td>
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

      {/* Modal de Cadastro/Edição */}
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
                    <td className="py-2 pr-4 text-right text-sm font-medium w-1/3 align-top">
                      Descrição da Observação: <span className="text-red-600">*</span>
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
    </div>
  );
}