import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Search, Plus, Trash2, X, FileSpreadsheet, Upload } from "lucide-react";

interface Prestador {
  id: string;
  codigo: string;
  nome: string;
}

interface Observacao {
  id: string;
  descricao: string;
  ativo: boolean;
}

interface Rede {
  id: string;
  codigo: string;
  nome: string;
}

interface VinculoObservacao {
  id: string;
  prestadorId: string;
  observacaoId: string;
  observacaoDescricao: string;
  redeId: string | null; // null = todas as redes
  redeNome: string;
  ativo: boolean;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  prestador: string;
  observacao: string;
  rede: string;
  acao: string;
}

// Dados mock
const PRESTADORES_MOCK: Prestador[] = [
  { id: "1", codigo: "P001", nome: "Hospital São Lucas" },
  { id: "2", codigo: "P002", nome: "Clínica Médica Central" },
  { id: "3", codigo: "P003", nome: "Centro Médico Saúde Total" },
  { id: "4", codigo: "P004", nome: "Hospital Universitário" },
  { id: "5", codigo: "P005", nome: "Clínica Especializada Dr. Silva" },
];

const OBSERVACOES_MOCK: Observacao[] = [
  { id: "1", descricao: "Atendimento preferencialmente com agendamento prévio", ativo: true },
  { id: "2", descricao: "Possui estacionamento no local", ativo: true },
  { id: "3", descricao: "Atende apenas casos de urgência e emergência", ativo: true },
  { id: "4", descricao: "Aceita cartão de crédito e débito", ativo: true },
  { id: "5", descricao: "Disponível atendimento aos sábados", ativo: true },
];

const REDES_MOCK: Rede[] = [
  { id: "1", codigo: "R001", nome: "Rede Nacional" },
  { id: "2", codigo: "R002", nome: "Rede Regional Sul" },
  { id: "3", codigo: "R003", nome: "Rede Regional Sudeste" },
  { id: "4", codigo: "R004", nome: "Rede Preferencial" },
  { id: "5", codigo: "R005", nome: "Rede Credenciada" },
];

export function ObservacoesPrestadorRede() {
  const [prestadorSelecionado, setPrestadorSelecionado] = useState<Prestador | null>(null);
  const [buscaPrestador, setBuscaPrestador] = useState("");
  const [mostrarListaPrestadores, setMostrarListaPrestadores] = useState(false);
  const [vinculos, setVinculos] = useState<VinculoObservacao[]>([]);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Campos do modal
  const [observacaoSelecionada, setObservacaoSelecionada] = useState("");
  const [tipoVinculo, setTipoVinculo] = useState<"todas" | "especificas">("todas");
  const [redesSelecionadas, setRedesSelecionadas] = useState<string[]>([]);

  const registrarHistorico = (
    prestador: string,
    observacao: string,
    rede: string,
    acao: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      prestador,
      observacao,
      rede,
      acao,
    };
    setHistorico((prev) => [novoRegistro, ...prev]);
  };

  const prestadoresFiltrados = PRESTADORES_MOCK.filter(
    (p) =>
      p.codigo.toLowerCase().includes(buscaPrestador.toLowerCase()) ||
      p.nome.toLowerCase().includes(buscaPrestador.toLowerCase())
  );

  const selecionarPrestador = (prestador: Prestador) => {
    setPrestadorSelecionado(prestador);
    setBuscaPrestador(`${prestador.codigo} - ${prestador.nome}`);
    setMostrarListaPrestadores(false);
    
    // Carregar vínculos mock para o prestador selecionado
    if (prestador.id === "1") {
      setVinculos([
        {
          id: "1",
          prestadorId: "1",
          observacaoId: "1",
          observacaoDescricao: "Atendimento preferencialmente com agendamento prévio",
          redeId: null,
          redeNome: "Todas as Redes",
          ativo: true,
        },
        {
          id: "2",
          prestadorId: "1",
          observacaoId: "2",
          observacaoDescricao: "Possui estacionamento no local",
          redeId: "1",
          redeNome: "Rede Nacional",
          ativo: true,
        },
      ]);
    } else {
      setVinculos([]);
    }
  };

  const abrirModalNovoVinculo = () => {
    if (!prestadorSelecionado) {
      toast.error("Selecione um prestador primeiro!");
      return;
    }
    setObservacaoSelecionada("");
    setTipoVinculo("todas");
    setRedesSelecionadas([]);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setObservacaoSelecionada("");
    setTipoVinculo("todas");
    setRedesSelecionadas([]);
  };

  const toggleRedeSelecionada = (redeId: string) => {
    setRedesSelecionadas((prev) =>
      prev.includes(redeId)
        ? prev.filter((id) => id !== redeId)
        : [...prev, redeId]
    );
  };

  const handleSalvarVinculo = () => {
    if (!prestadorSelecionado) {
      toast.error("Nenhum prestador selecionado!");
      return;
    }

    if (!observacaoSelecionada) {
      toast.error("Selecione uma observação!");
      return;
    }

    const observacao = OBSERVACOES_MOCK.find((o) => o.id === observacaoSelecionada);
    if (!observacao) {
      toast.error("Observação não encontrada!");
      return;
    }

    // Verificar se já existe vínculo para todas as redes
    const vinculoTodasRedes = vinculos.find(
      (v) => v.observacaoId === observacaoSelecionada && v.redeId === null
    );

    if (vinculoTodasRedes) {
      if (tipoVinculo === "especificas") {
        toast.error(
          "Para vincular a redes específicas, exclua primeiro o vínculo existente para todas as redes."
        );
        return;
      } else {
        toast.error("Esta observação já está vinculada a todas as redes do prestador.");
        return;
      }
    }

    if (tipoVinculo === "todas") {
      // Verificar se já existem vínculos específicos
      const vinculosEspecificos = vinculos.filter(
        (v) => v.observacaoId === observacaoSelecionada && v.redeId !== null
      );

      if (vinculosEspecificos.length > 0) {
        toast.error(
          "Já existem vínculos específicos para esta observação. Exclua-os antes de vincular a todas as redes."
        );
        return;
      }

      // Criar vínculo para todas as redes
      const novoVinculo: VinculoObservacao = {
        id: `${Date.now()}`,
        prestadorId: prestadorSelecionado.id,
        observacaoId: observacao.id,
        observacaoDescricao: observacao.descricao,
        redeId: null,
        redeNome: "Todas as Redes",
        ativo: true,
      };

      setVinculos((prev) => [...prev, novoVinculo]);
      registrarHistorico(
        prestadorSelecionado.nome,
        observacao.descricao,
        "Todas as Redes",
        "Inclusão de Vínculo"
      );
      toast.success("Observação vinculada a todas as redes com sucesso!");
    } else {
      // Vincular a redes específicas
      if (redesSelecionadas.length === 0) {
        toast.error("Selecione pelo menos uma rede!");
        return;
      }

      // Verificar duplicidade para cada rede
      for (const redeId of redesSelecionadas) {
        const vinculoExistente = vinculos.find(
          (v) => v.observacaoId === observacaoSelecionada && v.redeId === redeId
        );

        if (vinculoExistente) {
          const rede = REDES_MOCK.find((r) => r.id === redeId);
          toast.error(
            `A observação já está vinculada à rede ${rede?.nome || redeId}.`
          );
          return;
        }

        // Verificar se a rede já possui outra observação
        const redeComObservacao = vinculos.find(
          (v) => v.redeId === redeId || v.redeId === null
        );

        if (redeComObservacao && redeComObservacao.redeId === null) {
          toast.error(
            "Não é possível criar vínculos específicos porque já existe uma observação vinculada a todas as redes."
          );
          return;
        }
      }

      // Criar vínculos para redes selecionadas
      const novosVinculos: VinculoObservacao[] = redesSelecionadas.map((redeId) => {
        const rede = REDES_MOCK.find((r) => r.id === redeId);
        return {
          id: `${Date.now()}-${redeId}`,
          prestadorId: prestadorSelecionado.id,
          observacaoId: observacao.id,
          observacaoDescricao: observacao.descricao,
          redeId: redeId,
          redeNome: rede?.nome || "",
          ativo: true,
        };
      });

      setVinculos((prev) => [...prev, ...novosVinculos]);

      novosVinculos.forEach((vinculo) => {
        registrarHistorico(
          prestadorSelecionado.nome,
          observacao.descricao,
          vinculo.redeNome,
          "Inclusão de Vínculo"
        );
      });

      toast.success(
        `Observação vinculada a ${redesSelecionadas.length} rede(s) com sucesso!`
      );
    }

    fecharModal();
  };

  const excluirVinculo = (vinculo: VinculoObservacao) => {
    if (
      confirm(
        `Deseja realmente excluir o vínculo da observação "${vinculo.observacaoDescricao}" com a rede "${vinculo.redeNome}"?`
      )
    ) {
      setVinculos((prev) => prev.filter((v) => v.id !== vinculo.id));
      registrarHistorico(
        prestadorSelecionado?.nome || "",
        vinculo.observacaoDescricao,
        vinculo.redeNome,
        "Exclusão de Vínculo"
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

  // Filtrar apenas observações ativas
  const observacoesAtivas = OBSERVACOES_MOCK.filter((o) => o.ativo);

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Observações de Prestador x Rede</span>
      </div>

      {/* Título */}
      <h1 className="text-2xl font-bold mb-6 text-[#008B8B]">
        Vinculação de Observações de Prestador x Rede
      </h1>

      {/* Área de Busca de Prestador */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium w-32 text-right">Prestador:</label>
          <div className="relative flex-1 max-w-2xl">
            <Input
              type="text"
              placeholder="Digite o código ou nome do prestador..."
              value={buscaPrestador}
              onChange={(e) => {
                setBuscaPrestador(e.target.value);
                setMostrarListaPrestadores(true);
              }}
              onFocus={() => setMostrarListaPrestadores(true)}
              className="h-8 text-sm pr-10"
            />
            <Search className="absolute right-2 top-2 w-4 h-4 text-gray-400" />
            
            {/* Lista de Prestadores */}
            {mostrarListaPrestadores && buscaPrestador && prestadoresFiltrados.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg max-h-60 overflow-y-auto">
                {prestadoresFiltrados.map((prestador) => (
                  <button
                    key={prestador.id}
                    onClick={() => selecionarPrestador(prestador)}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 border-b border-gray-200"
                  >
                    <span className="font-semibold">{prestador.codigo}</span> - {prestador.nome}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {prestadorSelecionado && (
          <div className="mt-3 flex items-center gap-4">
            <label className="text-sm font-medium w-32 text-right">Selecionado:</label>
            <div className="text-sm bg-white px-4 py-2 border border-gray-300 rounded">
              <span className="font-semibold text-[#008B8B]">{prestadorSelecionado.codigo}</span> - {prestadorSelecionado.nome}
            </div>
          </div>
        )}
      </div>

      {/* Botão de Novo Vínculo */}
      {prestadorSelecionado && (
        <div className="flex justify-end mb-4">
          <Button
            onClick={abrirModalNovoVinculo}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Novo Vínculo
          </Button>
        </div>
      )}

      {/* Tabela de Vínculos */}
      {prestadorSelecionado && (
        <div className="bg-white border border-gray-300 overflow-hidden mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">ID</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Descrição da Observação</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Rede</th>
                <th className="px-4 py-2 text-center font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {vinculos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma observação vinculada a este prestador
                  </td>
                </tr>
              ) : (
                vinculos.map((vinculo, index) => (
                  <tr
                    key={vinculo.id}
                    className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100 border-b border-gray-200`}
                  >
                    <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs">
                      #{vinculo.observacaoId}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200">
                      {vinculo.observacaoDescricao}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200">
                      <span
                        className={`${
                          vinculo.redeId === null
                            ? "font-semibold text-[#008B8B]"
                            : ""
                        }`}
                      >
                        {vinculo.redeNome}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => excluirVinculo(vinculo)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Excluir Vínculo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
                    <th className="px-4 py-2 text-left font-semibold">Prestador</th>
                    <th className="px-4 py-2 text-left font-semibold">Observação</th>
                    <th className="px-4 py-2 text-left font-semibold">Rede</th>
                    <th className="px-4 py-2 text-left font-semibold">Ação</th>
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
                      <td className="px-4 py-2">{registro.prestador}</td>
                      <td className="px-4 py-2">{registro.observacao}</td>
                      <td className="px-4 py-2">{registro.rede}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            registro.acao.includes("Inclusão")
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {registro.acao}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Modal de Novo Vínculo */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between sticky top-0">
              <h2 className="font-semibold">Novo Vínculo de Observação</h2>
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
                      Observação: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={observacaoSelecionada}
                        onChange={(e) => setObservacaoSelecionada(e.target.value)}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2"
                      >
                        <option value="">Selecione uma observação...</option>
                        {observacoesAtivas.map((obs) => (
                          <option key={obs.id} value={obs.id}>
                            #{obs.id} - {obs.descricao}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium align-top">
                      Tipo de Vínculo: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="tipoVinculo"
                            checked={tipoVinculo === "todas"}
                            onChange={() => {
                              setTipoVinculo("todas");
                              setRedesSelecionadas([]);
                            }}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">Todas as Redes</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="tipoVinculo"
                            checked={tipoVinculo === "especificas"}
                            onChange={() => setTipoVinculo("especificas")}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">Redes Específicas</span>
                        </label>
                      </div>
                    </td>
                  </tr>
                  {tipoVinculo === "especificas" && (
                    <tr>
                      <td className="py-2 pr-4 text-right text-sm font-medium align-top">
                        Selecionar Redes: <span className="text-red-600">*</span>
                      </td>
                      <td className="py-2">
                        <div className="mb-3 p-3 border border-green-200 bg-green-50 rounded">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="h-8 text-sm border-green-400 text-green-800 bg-white hover:bg-green-100"
                            >
                              <FileSpreadsheet className="w-4 h-4 mr-1" />
                              Importar Excel de Redes
                              <Upload className="w-4 h-4 ml-1" />
                            </Button>
                            <span className="text-xs text-green-700">
                              Opção visual para anexar planilha com redes
                            </span>
                          </div>
                        </div>
                        <div className="border border-gray-300 rounded p-3 bg-white max-h-48 overflow-y-auto">
                          {REDES_MOCK.map((rede) => (
                            <label
                              key={rede.id}
                              className="flex items-center gap-2 py-1 hover:bg-gray-50"
                            >
                              <input
                                type="checkbox"
                                checked={redesSelecionadas.includes(rede.id)}
                                onChange={() => toggleRedeSelecionada(rede.id)}
                                className="w-4 h-4"
                              />
                              <span className="text-sm">
                                <span className="font-semibold">{rede.codigo}</span> - {rede.nome}
                              </span>
                            </label>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Selecione uma ou mais redes para vincular a observação
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Avisos informativos */}
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-xs text-blue-800">
                  <strong>Importante:</strong>
                </p>
                <ul className="text-xs text-blue-700 mt-1 ml-4 space-y-1">
                  <li>• Cada rede pode ter apenas uma observação por prestador</li>
                  <li>• Não é possível criar vínculos específicos se já existe vínculo para todas as redes</li>
                  <li>• Não é possível criar vínculo para todas as redes se já existem vínculos específicos</li>
                </ul>
              </div>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 sticky bottom-0">
              <Button
                onClick={fecharModal}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvarVinculo}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar Vínculo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
