import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import { ExcelImportButton } from "../components/ExcelImportButton";

interface Especialidade {
  id: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
  vinculosAtivos: number;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  especialidadeId: string;
  especialidadeNome: string;
  campo: string;
  valorAnterior: string;
  valorNovo: string;
}

// Dados mock iniciais
const ESPECIALIDADES_MOCK: Especialidade[] = [
  { id: "1", codigo: "001", descricao: "Cardiologia", ativo: true, vinculosAtivos: 5 },
  { id: "2", codigo: "002", descricao: "Ortopedia", ativo: true, vinculosAtivos: 3 },
  { id: "3", codigo: "003", descricao: "Pediatria", ativo: true, vinculosAtivos: 0 },
  { id: "4", codigo: "004", descricao: "Dermatologia", ativo: true, vinculosAtivos: 0 },
  { id: "5", codigo: "005", descricao: "Neurologia", ativo: false, vinculosAtivos: 0 },
];

export function EspecialidadeGuiaMedico() {
  const [especialidades, setEspecialidades] = useState<Especialidade[]>(ESPECIALIDADES_MOCK);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [especialidadeEditando, setEspecialidadeEditando] = useState<Especialidade | null>(null);
  
  // Campos do formulário
  const [formCodigo, setFormCodigo] = useState("");
  const [formDescricao, setFormDescricao] = useState("");
  const [formAtivo, setFormAtivo] = useState(true);

  const registrarHistorico = (
    especialidadeId: string,
    especialidadeNome: string,
    campo: string,
    valorAnterior: string,
    valorNovo: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      especialidadeId,
      especialidadeNome,
      campo,
      valorAnterior,
      valorNovo,
    };
    setHistorico((prev) => [novoRegistro, ...prev]);
  };

  const abrirModalNovo = () => {
    setModoEdicao(false);
    setEspecialidadeEditando(null);
    setFormCodigo("");
    setFormDescricao("");
    setFormAtivo(true);
    setIsModalOpen(true);
  };

  const abrirModalEdicao = (especialidade: Especialidade) => {
    setModoEdicao(true);
    setEspecialidadeEditando(especialidade);
    setFormCodigo(especialidade.codigo);
    setFormDescricao(especialidade.descricao);
    setFormAtivo(especialidade.ativo);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setEspecialidadeEditando(null);
    setFormCodigo("");
    setFormDescricao("");
    setFormAtivo(true);
  };

  const handleSalvar = () => {
    if (!formCodigo.trim() || !formDescricao.trim()) {
      toast.error("Código e Descrição são obrigatórios!");
      return;
    }

    if (modoEdicao && especialidadeEditando) {
      // Editar especialidade existente
      setEspecialidades((prev) =>
        prev.map((esp) => {
          if (esp.id === especialidadeEditando.id) {
            // Registrar alterações
            if (esp.codigo !== formCodigo) {
              registrarHistorico(esp.id, formDescricao, "Código", esp.codigo, formCodigo);
            }
            if (esp.descricao !== formDescricao) {
              registrarHistorico(esp.id, formDescricao, "Descrição", esp.descricao, formDescricao);
            }
            if (esp.ativo !== formAtivo) {
              registrarHistorico(
                esp.id,
                formDescricao,
                "Status",
                esp.ativo ? "Ativo" : "Inativo",
                formAtivo ? "Ativo" : "Inativo"
              );
            }
            return {
              ...esp,
              codigo: formCodigo,
              descricao: formDescricao,
              ativo: formAtivo,
            };
          }
          return esp;
        })
      );
      toast.success("Especialidade atualizada com sucesso!");
    } else {
      // Incluir nova especialidade
      const novaEspecialidade: Especialidade = {
        id: `${Date.now()}`,
        codigo: formCodigo,
        descricao: formDescricao,
        ativo: formAtivo,
        vinculosAtivos: 0,
      };
      setEspecialidades((prev) => [...prev, novaEspecialidade]);
      registrarHistorico(
        novaEspecialidade.id,
        formDescricao,
        "Cadastro",
        "-",
        "Especialidade criada"
      );
      toast.success("Especialidade cadastrada com sucesso!");
    }

    fecharModal();
  };

  const handleInativar = (especialidade: Especialidade) => {
    if (especialidade.vinculosAtivos > 0) {
      toast.error(
        "Operação não permitida. Existem vínculos ativos para esta especialidade. Remova-os antes de continuar."
      );
      return;
    }

    setEspecialidades((prev) =>
      prev.map((esp) => {
        if (esp.id === especialidade.id) {
          const novoStatus = !esp.ativo;
          registrarHistorico(
            esp.id,
            esp.descricao,
            "Status",
            esp.ativo ? "Ativo" : "Inativo",
            novoStatus ? "Ativo" : "Inativo"
          );
          return { ...esp, ativo: novoStatus };
        }
        return esp;
      })
    );
    toast.success(`Especialidade ${!especialidade.ativo ? "ativada" : "inativada"} com sucesso!`);
  };

  const handleExcluir = (especialidade: Especialidade) => {
    if (especialidade.vinculosAtivos > 0) {
      toast.error(
        "Operação não permitida. Existem vínculos ativos para esta especialidade. Remova-os antes de continuar."
      );
      return;
    }

    if (confirm(`Deseja realmente excluir a especialidade "${especialidade.descricao}"?`)) {
      registrarHistorico(especialidade.id, especialidade.descricao, "Exclusão", "Ativo", "Excluído");
      setEspecialidades((prev) => prev.filter((esp) => esp.id !== especialidade.id));
      toast.success("Especialidade excluída com sucesso!");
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

  const especialidadesFiltradas = especialidades.filter(
    (esp) =>
      esp.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      esp.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Especialidade do Guia Médico</span>
      </div>

      {/* Título */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Especialidade do Guia Médico (GME)
        </h1>
        <ExcelImportButton contexto="Especialidade do Guia Médico" />
      </div>

      {/* Área de Pesquisa */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium w-24 text-right">Pesquisar:</label>
          <div className="relative flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Código ou Descrição..."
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
            Nova Especialidade
          </Button>
        </div>
      </div>

      {/* Tabela de Especialidades */}
      <div className="bg-white border border-gray-300 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#008B8B] text-white">
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Código</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Descrição</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Status</th>
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-400">Vínculos</th>
              <th className="px-4 py-2 text-center font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {especialidadesFiltradas.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma especialidade encontrada
                </td>
              </tr>
            ) : (
              especialidadesFiltradas.map((especialidade, index) => (
                <tr
                  key={especialidade.id}
                  className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100 border-b border-gray-200`}
                >
                  <td className="px-4 py-2 border-r border-gray-200">{especialidade.codigo}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{especialidade.descricao}</td>
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        especialidade.ativo
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {especialidade.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    {especialidade.vinculosAtivos > 0 ? (
                      <span className="text-orange-600 font-semibold">
                        {especialidade.vinculosAtivos}
                      </span>
                    ) : (
                      <span className="text-gray-400">0</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => abrirModalEdicao(especialidade)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleInativar(especialidade)}
                        className={`px-3 py-1 rounded text-xs font-semibold ${
                          especialidade.ativo
                            ? "bg-orange-500 hover:bg-orange-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                        title={especialidade.ativo ? "Inativar" : "Ativar"}
                      >
                        {especialidade.ativo ? "Inativar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => handleExcluir(especialidade)}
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
                    <th className="px-4 py-2 text-left font-semibold">Especialidade</th>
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
                      <td className="px-4 py-2">{registro.especialidadeNome}</td>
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
                {modoEdicao ? "Editar Especialidade" : "Nova Especialidade"}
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
                      Código: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <Input
                        type="text"
                        value={formCodigo}
                        onChange={(e) => setFormCodigo(e.target.value)}
                        className="h-8 text-sm max-w-xs"
                        placeholder="Ex: 001"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Descrição: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <Input
                        type="text"
                        value={formDescricao}
                        onChange={(e) => setFormDescricao(e.target.value)}
                        className="h-8 text-sm"
                        placeholder="Ex: Cardiologia"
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
                        <span className="text-sm">Ativo</span>
                      </label>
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