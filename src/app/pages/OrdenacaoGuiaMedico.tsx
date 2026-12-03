import { useState } from "react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ExcelImportButton } from "../components/ExcelImportButton";

interface CriterioOrdenacao {
  id: string;
  nome: string;
  posicao: string;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  campo: string;
  valorAnterior: string;
  valorNovo: string;
}

const CRITERIOS_INICIAIS: CriterioOrdenacao[] = [
  { id: "ranking-pdq", nome: "Ranking PDQ", posicao: "" },
  { id: "preferencial", nome: "Preferencial", posicao: "" },
  { id: "raio-km", nome: "Raio/KM", posicao: "" },
];

export function OrdenacaoGuiaMedico() {
  const [criterios, setCriterios] = useState<CriterioOrdenacao[]>(CRITERIOS_INICIAIS);
  const [criteriosSalvos, setCriteriosSalvos] = useState<CriterioOrdenacao[]>(CRITERIOS_INICIAIS);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);

  const validarDuplicidade = (criteriosAtuais: CriterioOrdenacao[]): boolean => {
    const posicoesPreenchidas = criteriosAtuais
      .map((c) => c.posicao)
      .filter((p) => p !== "");

    const posicoesUnicas = new Set(posicoesPreenchidas);
    return posicoesPreenchidas.length === posicoesUnicas.size;
  };

  const handlePosicaoChange = (id: string, valor: string) => {
    // Aceita apenas números 1, 2, 3 ou vazio
    if (valor !== "" && !["1", "2", "3"].includes(valor)) {
      return;
    }

    setCriterios((prev) =>
      prev.map((c) => (c.id === id ? { ...c, posicao: valor } : c))
    );
  };

  const handleSalvar = () => {
    if (!validarDuplicidade(criterios)) {
      toast.error(
        "Não é permitido repetir a mesma posição para mais de um critério. Ajuste a numeração informada."
      );
      return;
    }

    // Registrar alterações no histórico
    const novasAlteracoes: HistoricoAlteracao[] = [];
    const usuario = "Administrador do Sistema";
    const agora = new Date();

    criterios.forEach((criterioAtual, index) => {
      const criterioSalvo = criteriosSalvos[index];
      if (criterioAtual.posicao !== criterioSalvo.posicao) {
        novasAlteracoes.push({
          id: `${Date.now()}-${index}`,
          dataHora: agora,
          usuario,
          campo: criterioAtual.nome,
          valorAnterior: criterioSalvo.posicao || "(vazio)",
          valorNovo: criterioAtual.posicao || "(vazio)",
        });
      }
    });

    if (novasAlteracoes.length > 0) {
      setHistorico((prev) => [...novasAlteracoes, ...prev]);
      toast.success("Parametrização salva com sucesso!");
    }

    setCriteriosSalvos([...criterios]);
    setIsEditMode(false);
  };

  const handleEditar = () => {
    setIsEditMode(true);
  };

  const handleCancelar = () => {
    setCriterios([...criteriosSalvos]);
    setIsEditMode(false);
  };

  const formatarDataHora = (data: Date): string => {
    return data.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const hasChanges = JSON.stringify(criterios) !== JSON.stringify(criteriosSalvos);

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Ordenação do Guia Médico</span>
      </div>

      {/* Título */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Ordenação do Guia Médico
        </h1>
        <ExcelImportButton contexto="Ordenação do Guia Médico" />
      </div>

      {/* Seção Principal */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="bg-white border border-gray-300 p-4">
          {/* Tabela de Critérios */}
          <table className="w-full border-collapse">
            <tbody>
              {criterios.map((criterio, index) => (
                <tr key={criterio.id}>
                  <td className="text-right pr-4 py-2 text-sm font-medium w-1/4">{criterio.nome}:</td>
                  <td className="py-2">
                    <select
                      value={criterio.posicao}
                      onChange={(e) => handlePosicaoChange(criterio.id, e.target.value)}
                      disabled={!isEditMode}
                      className="w-20 h-7 text-sm border border-gray-300 rounded px-2 disabled:bg-gray-50 disabled:text-gray-500"
                    >
                      <option value="">N/A</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                    </select>
                  </td>
                </tr>
              ))}

              {/* Linha de Botões */}
              <tr>
                <td></td>
                <td className="pt-4">
                  <div className="flex gap-2">
                    {!isEditMode ? (
                      <Button
                        onClick={handleEditar}
                        className="bg-gray-200 hover:bg-gray-300 text-black border border-gray-400 h-7 px-4 text-sm"
                      >
                        Editar
                      </Button>
                    ) : (
                      <>
                        <Button
                          onClick={handleSalvar}
                          disabled={!hasChanges}
                          className="bg-gray-200 hover:bg-gray-300 text-black border border-gray-400 h-7 px-4 text-sm disabled:opacity-50"
                        >
                          Salvar
                        </Button>
                        <Button
                          onClick={handleCancelar}
                          className="bg-gray-200 hover:bg-gray-300 text-black border border-gray-400 h-7 px-4 text-sm"
                        >
                          Cancelar
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Seção de Histórico (expansível) */}
      {historico.length > 0 && (
        <div className="bg-white border border-gray-300 rounded">
          <button
            onClick={() => setHistoricoExpanded(!historicoExpanded)}
            className="w-full flex items-center gap-2 bg-[#008B8B] text-white px-4 py-2 hover:bg-[#007373]"
          >
            {historicoExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span className="text-sm">Histórico de Alterações</span>
          </button>

          {historicoExpanded && (
            <div className="p-4">
              <div className="border border-gray-300">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300">
                      <th className="text-left px-3 py-2 font-medium">Data/Hora</th>
                      <th className="text-left px-3 py-2 font-medium">Usuário</th>
                      <th className="text-left px-3 py-2 font-medium">Campo</th>
                      <th className="text-left px-3 py-2 font-medium">Valor Anterior</th>
                      <th className="text-left px-3 py-2 font-medium">Valor Novo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historico.map((item) => (
                      <tr key={item.id} className="border-b border-gray-200 last:border-b-0">
                        <td className="px-3 py-2">{formatarDataHora(item.dataHora)}</td>
                        <td className="px-3 py-2">{item.usuario}</td>
                        <td className="px-3 py-2">{item.campo}</td>
                        <td className="px-3 py-2 text-red-600 font-medium">{item.valorAnterior}</td>
                        <td className="px-3 py-2 text-green-600 font-medium">{item.valorNovo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
