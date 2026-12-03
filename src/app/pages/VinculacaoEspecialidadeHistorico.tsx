import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { ArrowLeft } from "lucide-react";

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

export function VinculacaoEspecialidadeHistorico() {
  const navigate = useNavigate();

  // Histórico vem do localStorage ou state management (simplificado aqui)
  const historico: HistoricoAlteracao[] = JSON.parse(
    localStorage.getItem("historico-vinculacao-especialidade") || "[]"
  ).map((item: any) => ({
    ...item,
    dataHora: new Date(item.dataHora)
  }));

  return (
    <div className="p-6">
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="text-gray-700">Vinculação de Especialidade do Guia Médico</span> &gt;{" "}
        <span className="font-semibold text-black">Histórico e auditoria</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">Histórico de alterações e auditoria</h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/vinculacao-especialidade")}
          className="h-9 text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Registro de todas as alterações realizadas nas vinculações de especialidades.
      </p>

      <div className="border border-gray-300 bg-white overflow-hidden">
        {historico.length === 0 ? (
          <div className="px-4 py-12 text-center text-gray-500">Nenhuma alteração registrada até o momento.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Data/Hora</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Usuário</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Especialidade GME</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Tipo Vínculo</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Vínculo</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Ação</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Valor Anterior</th>
                <th className="px-4 py-2 text-left font-semibold">Valor Novo</th>
              </tr>
            </thead>
            <tbody>
              {historico.map((registro, index) => (
                <tr key={registro.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-2 border-r border-gray-200">{formatarDataHora(registro.dataHora)}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.usuario}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.especialidadeGME}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.tipoVinculo}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.vinculo}</td>
                  <td className="px-4 py-2 border-r border-gray-200">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        registro.acao.includes("Inclusão") || registro.acao.includes("Ativação")
                          ? "bg-green-100 text-green-800"
                          : registro.acao.includes("Exclusão") || registro.acao.includes("Inativação")
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {registro.acao}
                    </span>
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.valorAnterior}</td>
                  <td className="px-4 py-2">{registro.valorNovo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
