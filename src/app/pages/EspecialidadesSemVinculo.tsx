import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Search, CheckCircle, X, RotateCcw, ArrowLeft } from "lucide-react";

interface EspecialidadeTOP {
  id: string;
  codigo: string;
  descricao: string;
  tipoEstabelecimento?: string;
  analisada: boolean;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  especialidade: string;
  acao: string;
  observacao: string;
}

// Dados mock - Especialidades TOP sem vínculo com Guia Médico
const ESPECIALIDADES_SEM_VINCULO_MOCK: EspecialidadeTOP[] = [
  { id: "1", codigo: "E007", descricao: "Acupuntura", tipoEstabelecimento: "Clínica", analisada: false },
  { id: "2", codigo: "E008", descricao: "Análises Clínicas", tipoEstabelecimento: "Laboratório", analisada: false },
  { id: "3", codigo: "E009", descricao: "Anestesiologia", tipoEstabelecimento: "Hospital", analisada: false },
  { id: "4", codigo: "E010", descricao: "Audiologia", tipoEstabelecimento: "Clínica", analisada: false },
  { id: "5", codigo: "E011", descricao: "Biomedicina", tipoEstabelecimento: "Laboratório", analisada: false },
  { id: "6", codigo: "E012", descricao: "Cirurgia Bariátrica", tipoEstabelecimento: "Hospital", analisada: false },
  { id: "7", codigo: "E013", descricao: "Fisioterapia Respiratória", tipoEstabelecimento: "Clínica", analisada: false },
  { id: "8", codigo: "E014", descricao: "Fonoaudiologia", tipoEstabelecimento: "Clínica", analisada: false },
  { id: "9", codigo: "E015", descricao: "Genética Médica", tipoEstabelecimento: "Laboratório", analisada: false },
  { id: "10", codigo: "E016", descricao: "Geriatria", tipoEstabelecimento: "Hospital", analisada: false },
  { id: "11", codigo: "E017", descricao: "Homeopatia", tipoEstabelecimento: "Clínica", analisada: true },
  { id: "12", codigo: "E018", descricao: "Medicina do Trabalho", tipoEstabelecimento: "Clínica", analisada: true },
  { id: "13", codigo: "E019", descricao: "Medicina Esportiva", tipoEstabelecimento: "Clínica", analisada: true },
  { id: "14", codigo: "E020", descricao: "Musicoterapia", tipoEstabelecimento: "Clínica", analisada: true },
];

export function EspecialidadesSemVinculo() {
  const navigate = useNavigate();
  const [especialidades, setEspecialidades] = useState<EspecialidadeTOP[]>(ESPECIALIDADES_SEM_VINCULO_MOCK);
  const [busca, setBusca] = useState("");
  const [buscaAnalisadas, setBuscaAnalisadas] = useState("");
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);
  const [selecionadasSemVinculo, setSelecionadasSemVinculo] = useState<string[]>([]);
  const [selecionadasAnalisadas, setSelecionadasAnalisadas] = useState<string[]>([]);

  const registrarHistorico = (
    especialidade: string,
    acao: string,
    observacao: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      especialidade,
      acao,
      observacao,
    };
    setHistorico((prev) => [novoRegistro, ...prev]);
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

  const especialidadesSemVinculo = especialidades.filter((e) => !e.analisada);
  const especialidadesAnalisadas = especialidades.filter((e) => e.analisada);

  const especialidadesSemVinculoFiltradas = especialidadesSemVinculo.filter(
    (e) =>
      e.codigo.toLowerCase().includes(busca.toLowerCase()) ||
      e.descricao.toLowerCase().includes(busca.toLowerCase()) ||
      e.tipoEstabelecimento?.toLowerCase().includes(busca.toLowerCase())
  );

  const especialidadesAnalisadasFiltradas = especialidadesAnalisadas.filter(
    (e) =>
      e.codigo.toLowerCase().includes(buscaAnalisadas.toLowerCase()) ||
      e.descricao.toLowerCase().includes(buscaAnalisadas.toLowerCase()) ||
      e.tipoEstabelecimento?.toLowerCase().includes(buscaAnalisadas.toLowerCase())
  );

  const toggleSelecaoSemVinculo = (id: string) => {
    setSelecionadasSemVinculo((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelecaoAnalisadas = (id: string) => {
    setSelecionadasAnalisadas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selecionarTodasSemVinculo = () => {
    setSelecionadasSemVinculo(especialidadesSemVinculoFiltradas.map((e) => e.id));
  };

  const limparSelecaoSemVinculo = () => {
    setSelecionadasSemVinculo([]);
  };

  const selecionarTodasAnalisadas = () => {
    setSelecionadasAnalisadas(especialidadesAnalisadasFiltradas.map((e) => e.id));
  };

  const limparSelecaoAnalisadas = () => {
    setSelecionadasAnalisadas([]);
  };

  const marcarComoAnalisada = () => {
    if (selecionadasSemVinculo.length === 0) {
      toast.error("Selecione pelo menos uma especialidade para marcar como analisada!");
      return;
    }

    setEspecialidades((prev) =>
      prev.map((esp) => {
        if (selecionadasSemVinculo.includes(esp.id)) {
          registrarHistorico(
            `${esp.codigo} - ${esp.descricao}`,
            "Marcada como Analisada",
            "Especialidade confirmada como não necessitando de vínculo com Guia Médico"
          );
          return { ...esp, analisada: true };
        }
        return esp;
      })
    );

    toast.success(
      `${selecionadasSemVinculo.length} especialidade(s) marcada(s) como analisada(s) e confirmada(s)!`
    );
    setSelecionadasSemVinculo([]);
  };

  const removerDaListaAnalisadas = () => {
    if (selecionadasAnalisadas.length === 0) {
      toast.error("Selecione pelo menos uma especialidade para remover da lista de analisadas!");
      return;
    }

    if (
      !confirm(
        `Deseja realmente remover ${selecionadasAnalisadas.length} especialidade(s) da lista de analisadas? Elas retornarão para a lista de especialidades sem vínculo.`
      )
    ) {
      return;
    }

    setEspecialidades((prev) =>
      prev.map((esp) => {
        if (selecionadasAnalisadas.includes(esp.id)) {
          registrarHistorico(
            `${esp.codigo} - ${esp.descricao}`,
            "Removida da Lista de Analisadas",
            "Especialidade retornou para lista de especialidades sem vínculo"
          );
          return { ...esp, analisada: false };
        }
        return esp;
      })
    );

    toast.success(
      `${selecionadasAnalisadas.length} especialidade(s) removida(s) da lista de analisadas!`
    );
    setSelecionadasAnalisadas([]);
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt; Vinculação de Especialidade do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Especialidades sem Vínculo</span>
      </div>

      {/* Título e Botão Voltar */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Especialidades TOP sem Vínculo com Guia Médico
        </h1>
        <Button
          onClick={() => navigate("/vinculacao-especialidade")}
          className="bg-gray-600 hover:bg-gray-700 text-white h-9 px-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Vinculação
        </Button>
      </div>

      {/* Informação */}
      <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-6">
        <p className="text-sm text-blue-800">
          <strong>Objetivo:</strong> Esta tela exibe as especialidades cadastradas no sistema TOP que{" "}
          <strong>não possuem vínculo (de/para)</strong> com especialidades do Guia Médico.
        </p>
        <p className="text-xs text-blue-700 mt-2">
          • <strong>Grid Superior:</strong> Especialidades sem vínculo que aguardam análise
          <br />
          • <strong>Grid Inferior:</strong> Especialidades analisadas e confirmadas como corretas (não
          necessitam de de/para)
        </p>
      </div>

      {/* Grid Superior: Especialidades sem Vínculo */}
      <div className="bg-white border border-gray-300 mb-6">
        <div className="bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between">
          <h3 className="font-semibold text-sm">Especialidades sem Vínculo (Aguardando Análise)</h3>
          <span className="text-xs font-normal opacity-90">
            Total: {especialidadesSemVinculo.length} especialidades
          </span>
        </div>

        {/* Filtros */}
        <div className="p-4 bg-gray-50 border-b border-gray-300">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium w-24 text-right">Pesquisar:</label>
            <div className="relative flex-1 max-w-md">
              <Input
                type="text"
                placeholder="Código, descrição ou tipo..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="h-8 text-sm pr-8"
              />
              <Search className="absolute right-2 top-2 w-4 h-4 text-gray-400" />
            </div>
            {busca && (
              <button
                onClick={() => setBusca("")}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Limpar filtro
              </button>
            )}
          </div>

          {/* Ações em lote */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3">
              <button
                onClick={selecionarTodasSemVinculo}
                className="text-xs text-[#008B8B] underline hover:no-underline"
              >
                Selecionar todas
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={limparSelecaoSemVinculo}
                className="text-xs text-gray-600 underline hover:no-underline"
              >
                Limpar seleção
              </button>
              <span className="text-xs text-gray-500">
                ({selecionadasSemVinculo.length} selecionada(s))
              </span>
            </div>
            <Button
              onClick={marcarComoAnalisada}
              disabled={selecionadasSemVinculo.length === 0}
              className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Marcar como Analisada
            </Button>
          </div>
        </div>

        {/* Tabela */}
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-300 w-12">
                <input
                  type="checkbox"
                  onChange={(e) =>
                    e.target.checked ? selecionarTodasSemVinculo() : limparSelecaoSemVinculo()
                  }
                  checked={
                    especialidadesSemVinculoFiltradas.length > 0 &&
                    selecionadasSemVinculo.length === especialidadesSemVinculoFiltradas.length
                  }
                  className="w-4 h-4"
                />
              </th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Código</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                Descrição
              </th>
              <th className="px-4 py-2 text-left font-semibold">Tipo Estabelecimento</th>
            </tr>
          </thead>
          <tbody>
            {especialidadesSemVinculoFiltradas.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  {busca
                    ? "Nenhuma especialidade encontrada com os filtros aplicados"
                    : "Nenhuma especialidade sem vínculo aguardando análise"}
                </td>
              </tr>
            ) : (
              especialidadesSemVinculoFiltradas.map((esp, index) => (
                <tr
                  key={esp.id}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 border-b border-gray-200`}
                >
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    <input
                      type="checkbox"
                      checked={selecionadasSemVinculo.includes(esp.id)}
                      onChange={() => toggleSelecaoSemVinculo(esp.id)}
                      className="w-4 h-4"
                    />
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs">
                    {esp.codigo}
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200">{esp.descricao}</td>
                  <td className="px-4 py-2">{esp.tipoEstabelecimento || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Grid Inferior: Especialidades Analisadas e Confirmadas */}
      <div className="bg-white border border-gray-300 mb-6">
        <div className="bg-green-700 text-white px-4 py-2 flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            Especialidades Analisadas e Confirmadas (Não Necessitam de Vínculo)
          </h3>
          <span className="text-xs font-normal opacity-90">
            Total: {especialidadesAnalisadas.length} especialidades
          </span>
        </div>

        {/* Filtros */}
        <div className="p-4 bg-green-50 border-b border-gray-300">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium w-24 text-right">Pesquisar:</label>
            <div className="relative flex-1 max-w-md">
              <Input
                type="text"
                placeholder="Código, descrição ou tipo..."
                value={buscaAnalisadas}
                onChange={(e) => setBuscaAnalisadas(e.target.value)}
                className="h-8 text-sm pr-8"
              />
              <Search className="absolute right-2 top-2 w-4 h-4 text-gray-400" />
            </div>
            {buscaAnalisadas && (
              <button
                onClick={() => setBuscaAnalisadas("")}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Limpar filtro
              </button>
            )}
          </div>

          {/* Ações em lote */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3">
              <button
                onClick={selecionarTodasAnalisadas}
                className="text-xs text-green-700 underline hover:no-underline"
              >
                Selecionar todas
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={limparSelecaoAnalisadas}
                className="text-xs text-gray-600 underline hover:no-underline"
              >
                Limpar seleção
              </button>
              <span className="text-xs text-gray-500">
                ({selecionadasAnalisadas.length} selecionada(s))
              </span>
            </div>
            <Button
              onClick={removerDaListaAnalisadas}
              disabled={selecionadasAnalisadas.length === 0}
              className="bg-orange-600 hover:bg-orange-700 text-white h-8 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Remover da Lista
            </Button>
          </div>
        </div>

        {/* Tabela */}
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="px-4 py-2 text-center font-semibold border-r border-gray-300 w-12">
                <input
                  type="checkbox"
                  onChange={(e) =>
                    e.target.checked ? selecionarTodasAnalisadas() : limparSelecaoAnalisadas()
                  }
                  checked={
                    especialidadesAnalisadasFiltradas.length > 0 &&
                    selecionadasAnalisadas.length === especialidadesAnalisadasFiltradas.length
                  }
                  className="w-4 h-4"
                />
              </th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Código</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">
                Descrição
              </th>
              <th className="px-4 py-2 text-left font-semibold">Tipo Estabelecimento</th>
            </tr>
          </thead>
          <tbody>
            {especialidadesAnalisadasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  {buscaAnalisadas
                    ? "Nenhuma especialidade encontrada com os filtros aplicados"
                    : "Nenhuma especialidade analisada e confirmada"}
                </td>
              </tr>
            ) : (
              especialidadesAnalisadasFiltradas.map((esp, index) => (
                <tr
                  key={esp.id}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 border-b border-gray-200`}
                >
                  <td className="px-4 py-2 text-center border-r border-gray-200">
                    <input
                      type="checkbox"
                      checked={selecionadasAnalisadas.includes(esp.id)}
                      onChange={() => toggleSelecaoAnalisadas(esp.id)}
                      className="w-4 h-4"
                    />
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs">
                    {esp.codigo}
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200">{esp.descricao}</td>
                  <td className="px-4 py-2">{esp.tipoEstabelecimento || "-"}</td>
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
                    <th className="px-4 py-2 text-left font-semibold">Ação</th>
                    <th className="px-4 py-2 text-left font-semibold">Observação</th>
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
                      <td className="px-4 py-2">{registro.especialidade}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            registro.acao.includes("Analisada")
                              ? "bg-green-100 text-green-800"
                              : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {registro.acao}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-xs text-gray-600">{registro.observacao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
