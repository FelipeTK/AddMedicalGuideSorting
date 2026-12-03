import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Plus, Edit2, Trash2, X } from "lucide-react";

interface ExcecaoUF {
  id: string;
  uf: string;
  raio: number;
  raioOrdenacao: number;
}

interface ExcecaoMunicipio {
  id: string;
  uf: string;
  municipio: string;
  raio: number;
  raioOrdenacao: number;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  campoModificado: string;
  valorAnterior: string;
  valorNovo: string;
}

// Dados mock para UFs
const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

// Dados mock para municípios (exemplo com alguns municípios)
const MUNICIPIOS_POR_UF: Record<string, string[]> = {
  "SP": ["São Paulo", "Campinas", "Santos", "Ribeirão Preto", "Sorocaba"],
  "RJ": ["Rio de Janeiro", "Niterói", "Petrópolis", "Nova Iguaçu", "Volta Redonda"],
  "MG": ["Belo Horizonte", "Uberlândia", "Contagem", "Juiz de Fora", "Betim"],
  "ES": ["Vitória", "Vila Velha", "Serra", "Cariacica", "Linhares"],
  "BA": ["Salvador", "Feira de Santana", "Vitória da Conquista", "Camaçari", "Ilhéus"],
  "PR": ["Curitiba", "Londrina", "Maringá", "Ponta Grossa", "Cascavel"],
  "SC": ["Florianópolis", "Joinville", "Blumenau", "Chapecó", "Criciúma"],
  "RS": ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas", "Santa Maria"],
};

export function DefinicaoRaioGuiaMedico() {
  const [raioPadrao, setRaioPadrao] = useState<string>("50");
  const [raioOrdenacaoPadrao, setRaioOrdenacaoPadrao] = useState<string>("40");
  const [excecoesUF, setExcecoesUF] = useState<ExcecaoUF[]>([
    { id: "1", uf: "SP", raio: 30, raioOrdenacao: 25 },
    { id: "2", uf: "RJ", raio: 25, raioOrdenacao: 20 },
  ]);
  const [excecoesMunicipio, setExcecoesMunicipio] = useState<ExcecaoMunicipio[]>([
    { id: "1", uf: "SP", municipio: "São Paulo", raio: 20, raioOrdenacao: 15 },
  ]);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);

  // Estados para modais
  const [modalUFOpen, setModalUFOpen] = useState(false);
  const [modalMunicipioOpen, setModalMunicipioOpen] = useState(false);
  const [editandoUF, setEditandoUF] = useState<ExcecaoUF | null>(null);
  const [editandoMunicipio, setEditandoMunicipio] = useState<ExcecaoMunicipio | null>(null);

  // Estados para formulários
  const [formUF, setFormUF] = useState("");
  const [formRaioUF, setFormRaioUF] = useState("");
  const [formRaioOrdenacaoUF, setFormRaioOrdenacaoUF] = useState("");
  const [formUFMunicipio, setFormUFMunicipio] = useState("");
  const [formMunicipio, setFormMunicipio] = useState("");
  const [formRaioMunicipio, setFormRaioMunicipio] = useState("");
  const [formRaioOrdenacaoMunicipio, setFormRaioOrdenacaoMunicipio] = useState("");

  const registrarHistorico = (
    campoModificado: string,
    valorAnterior: string,
    valorNovo: string
  ) => {
    const novoRegistro: HistoricoAlteracao = {
      id: `${Date.now()}-${Math.random()}`,
      dataHora: new Date(),
      usuario: "Administrador do Sistema",
      campoModificado,
      valorAnterior,
      valorNovo,
    };
    setHistorico((prev) => [novoRegistro, ...prev]);
  };

  const validarNumeroInteiro = (valor: string): boolean => {
    const numero = Number(valor);
    return !isNaN(numero) && Number.isInteger(numero) && numero > 0;
  };

  const handleSalvarRaioPadrao = () => {
    if (!raioPadrao.trim()) {
      toast.error("O campo Raio do Filtro (KM) é obrigatório!");
      return;
    }

    if (!raioOrdenacaoPadrao.trim()) {
      toast.error("O campo Raio de Ordenação (KM) é obrigatório!");
      return;
    }

    if (!validarNumeroInteiro(raioPadrao)) {
      toast.error("Informe um valor inteiro válido para o campo Raio do Filtro (KM).");
      return;
    }

    if (!validarNumeroInteiro(raioOrdenacaoPadrao)) {
      toast.error("Informe um valor inteiro válido para o campo Raio de Ordenação (KM).");
      return;
    }

    registrarHistorico(
      "Raio do Filtro (KM)",
      "50",
      raioPadrao
    );
    registrarHistorico(
      "Raio de Ordenação (KM)",
      "40",
      raioOrdenacaoPadrao
    );
    toast.success("Raios de abrangência atualizados com sucesso!");
  };

  // Funções para Exceção por UF
  const abrirModalNovaExcecaoUF = () => {
    setEditandoUF(null);
    setFormUF("");
    setFormRaioUF("");
    setFormRaioOrdenacaoUF("");
    setModalUFOpen(true);
  };

  const abrirModalEditarUF = (excecao: ExcecaoUF) => {
    setEditandoUF(excecao);
    setFormUF(excecao.uf);
    setFormRaioUF(excecao.raio.toString());
    setFormRaioOrdenacaoUF(excecao.raioOrdenacao.toString());
    setModalUFOpen(true);
  };

  const fecharModalUF = () => {
    setModalUFOpen(false);
    setEditandoUF(null);
    setFormUF("");
    setFormRaioUF("");
    setFormRaioOrdenacaoUF("");
  };

  const handleSalvarExcecaoUF = () => {
    if (!formUF) {
      toast.error("Selecione uma UF!");
      return;
    }

    if (!formRaioUF.trim()) {
      toast.error("O campo Raio do Filtro (KM) é obrigatório!");
      return;
    }

    if (!formRaioOrdenacaoUF.trim()) {
      toast.error("O campo Raio de Ordenação (KM) é obrigatório!");
      return;
    }

    if (!validarNumeroInteiro(formRaioUF)) {
      toast.error("Informe um valor inteiro válido para o campo Raio do Filtro (KM).");
      return;
    }

    if (!validarNumeroInteiro(formRaioOrdenacaoUF)) {
      toast.error("Informe um valor inteiro válido para o campo Raio de Ordenação (KM).");
      return;
    }

    // Verificar duplicidade
    const ufExistente = excecoesUF.find(
      (e) => e.uf === formUF && (!editandoUF || e.id !== editandoUF.id)
    );

    if (ufExistente) {
      toast.error(`Já existe uma exceção cadastrada para a UF ${formUF}.`);
      return;
    }

    if (editandoUF) {
      // Editar
      setExcecoesUF((prev) =>
        prev.map((e) =>
          e.id === editandoUF.id
            ? {
                ...e,
                uf: formUF,
                raio: Number(formRaioUF),
                raioOrdenacao: Number(formRaioOrdenacaoUF),
              }
            : e
        )
      );
      registrarHistorico(
        `Exceção por UF - ${formUF} (Filtro)`,
        `${editandoUF.raio} KM`,
        `${formRaioUF} KM`
      );
      registrarHistorico(
        `Exceção por UF - ${formUF} (Ordenação)`,
        `${editandoUF.raioOrdenacao} KM`,
        `${formRaioOrdenacaoUF} KM`
      );
      toast.success("Exceção por UF atualizada com sucesso!");
    } else {
      // Incluir
      const novaExcecao: ExcecaoUF = {
        id: `${Date.now()}`,
        uf: formUF,
        raio: Number(formRaioUF),
        raioOrdenacao: Number(formRaioOrdenacaoUF),
      };
      setExcecoesUF((prev) => [...prev, novaExcecao]);
      registrarHistorico(
        `Exceção por UF - ${formUF} (Filtro)`,
        "-",
        `${formRaioUF} KM`
      );
      registrarHistorico(
        `Exceção por UF - ${formUF} (Ordenação)`,
        "-",
        `${formRaioOrdenacaoUF} KM`
      );
      toast.success("Exceção por UF incluída com sucesso!");
    }

    fecharModalUF();
  };

  const excluirExcecaoUF = (excecao: ExcecaoUF) => {
    if (confirm(`Deseja realmente excluir a exceção da UF ${excecao.uf}?`)) {
      setExcecoesUF((prev) => prev.filter((e) => e.id !== excecao.id));
      registrarHistorico(
        `Exceção por UF - ${excecao.uf}`,
        `${excecao.raio} KM`,
        "Excluído"
      );
      toast.success("Exceção por UF excluída com sucesso!");
    }
  };

  // Funções para Exceção por Município
  const abrirModalNovaExcecaoMunicipio = () => {
    setEditandoMunicipio(null);
    setFormUFMunicipio("");
    setFormMunicipio("");
    setFormRaioMunicipio("");
    setFormRaioOrdenacaoMunicipio("");
    setModalMunicipioOpen(true);
  };

  const abrirModalEditarMunicipio = (excecao: ExcecaoMunicipio) => {
    setEditandoMunicipio(excecao);
    setFormUFMunicipio(excecao.uf);
    setFormMunicipio(excecao.municipio);
    setFormRaioMunicipio(excecao.raio.toString());
    setFormRaioOrdenacaoMunicipio(excecao.raioOrdenacao.toString());
    setModalMunicipioOpen(true);
  };

  const fecharModalMunicipio = () => {
    setModalMunicipioOpen(false);
    setEditandoMunicipio(null);
    setFormUFMunicipio("");
    setFormMunicipio("");
    setFormRaioMunicipio("");
    setFormRaioOrdenacaoMunicipio("");
  };

  const handleSalvarExcecaoMunicipio = () => {
    if (!formUFMunicipio) {
      toast.error("Selecione uma UF!");
      return;
    }

    if (!formMunicipio) {
      toast.error("Selecione um município!");
      return;
    }

    if (!formRaioMunicipio.trim()) {
      toast.error("O campo Raio do Filtro (KM) é obrigatório!");
      return;
    }

    if (!formRaioOrdenacaoMunicipio.trim()) {
      toast.error("O campo Raio de Ordenação (KM) é obrigatório!");
      return;
    }

    if (!validarNumeroInteiro(formRaioMunicipio)) {
      toast.error("Informe um valor inteiro válido para o campo Raio do Filtro (KM).");
      return;
    }

    if (!validarNumeroInteiro(formRaioOrdenacaoMunicipio)) {
      toast.error("Informe um valor inteiro válido para o campo Raio de Ordenação (KM).");
      return;
    }

    // Verificar duplicidade
    const municipioExistente = excecoesMunicipio.find(
      (e) =>
        e.uf === formUFMunicipio &&
        e.municipio === formMunicipio &&
        (!editandoMunicipio || e.id !== editandoMunicipio.id)
    );

    if (municipioExistente) {
      toast.error(
        `Já existe uma exceção cadastrada para o município ${formMunicipio}/${formUFMunicipio}.`
      );
      return;
    }

    if (editandoMunicipio) {
      // Editar
      setExcecoesMunicipio((prev) =>
        prev.map((e) =>
          e.id === editandoMunicipio.id
            ? {
                ...e,
                uf: formUFMunicipio,
                municipio: formMunicipio,
                raio: Number(formRaioMunicipio),
                raioOrdenacao: Number(formRaioOrdenacaoMunicipio),
              }
            : e
        )
      );
      registrarHistorico(
        `Exceção por Município - ${formMunicipio}/${formUFMunicipio} (Filtro)`,
        `${editandoMunicipio.raio} KM`,
        `${formRaioMunicipio} KM`
      );
      registrarHistorico(
        `Exceção por Município - ${formMunicipio}/${formUFMunicipio} (Ordenação)`,
        `${editandoMunicipio.raioOrdenacao} KM`,
        `${formRaioOrdenacaoMunicipio} KM`
      );
      toast.success("Exceção por Município atualizada com sucesso!");
    } else {
      // Incluir
      const novaExcecao: ExcecaoMunicipio = {
        id: `${Date.now()}`,
        uf: formUFMunicipio,
        municipio: formMunicipio,
        raio: Number(formRaioMunicipio),
        raioOrdenacao: Number(formRaioOrdenacaoMunicipio),
      };
      setExcecoesMunicipio((prev) => [...prev, novaExcecao]);
      registrarHistorico(
        `Exceção por Município - ${formMunicipio}/${formUFMunicipio} (Filtro)`,
        "-",
        `${formRaioMunicipio} KM`
      );
      registrarHistorico(
        `Exceção por Município - ${formMunicipio}/${formUFMunicipio} (Ordenação)`,
        "-",
        `${formRaioOrdenacaoMunicipio} KM`
      );
      toast.success("Exceção por Município incluída com sucesso!");
    }

    fecharModalMunicipio();
  };

  const excluirExcecaoMunicipio = (excecao: ExcecaoMunicipio) => {
    if (
      confirm(
        `Deseja realmente excluir a exceção do município ${excecao.municipio}/${excecao.uf}?`
      )
    ) {
      setExcecoesMunicipio((prev) => prev.filter((e) => e.id !== excecao.id));
      registrarHistorico(
        `Exceção por Município - ${excecao.municipio}/${excecao.uf}`,
        `${excecao.raio} KM`,
        "Excluído"
      );
      toast.success("Exceção por Município excluída com sucesso!");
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

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Definição do Raio de Abrangência</span>
      </div>

      {/* Título */}
      <h1 className="text-2xl font-bold mb-6 text-[#008B8B]">
        Definição do Raio de Abrangência
      </h1>

      {/* Raios de abrangência */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <h2 className="text-lg font-semibold text-[#008B8B] mb-4">
          Raios de abrangência (obrigatório)
        </h2>
        <div className="bg-white border border-gray-300 p-4">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-2 pr-4 text-right text-sm font-medium w-1/4 align-middle">
                  Raio do Filtro (KM): <span className="text-red-600">*</span>
                </td>
                <td className="py-2 align-middle">
                  <Input
                    type="text"
                    value={raioPadrao}
                    onChange={(e) => setRaioPadrao(e.target.value)}
                    className="w-32 h-8 text-sm"
                    placeholder="Ex: 50"
                  />
                </td>
                <td className="py-2 pl-8 pr-4 text-right text-sm font-medium whitespace-nowrap align-middle">
                  Raio de Ordenação (KM): <span className="text-red-600">*</span>
                </td>
                <td className="py-2 align-middle">
                  <div className="flex items-center gap-4">
                    <Input
                      type="text"
                      value={raioOrdenacaoPadrao}
                      onChange={(e) => setRaioOrdenacaoPadrao(e.target.value)}
                      className="w-32 h-8 text-sm"
                      placeholder="Ex: 40"
                    />
                    <Button
                      onClick={handleSalvarRaioPadrao}
                      className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
                    >
                      Salvar
                    </Button>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="pt-1 pb-2">
                  <p className="text-xs text-gray-500">
                    Estes valores serão utilizados quando não houver configuração específica por UF ou Município
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Exceções por UF */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#008B8B]">
            Exceções por UF
          </h2>
          <Button
            onClick={abrirModalNovaExcecaoUF}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Nova Exceção
          </Button>
        </div>

        <div className="bg-white border border-gray-300 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">UF</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Raio de Filtro (KM)</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Raio de Ordenação (KM)</th>
                <th className="px-4 py-2 text-center font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {excecoesUF.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma exceção por UF cadastrada
                  </td>
                </tr>
              ) : (
                excecoesUF
                  .sort((a, b) => a.uf.localeCompare(b.uf))
                  .map((excecao, index) => (
                    <tr
                      key={excecao.id}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100 border-b border-gray-200`}
                    >
                      <td className="px-4 py-2 border-r border-gray-200 font-semibold">
                        {excecao.uf}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {excecao.raio} KM
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {excecao.raioOrdenacao} KM
                      </td>
                      <td className="px-4 py-2 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => abrirModalEditarUF(excecao)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => excluirExcecaoUF(excecao)}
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

      {/* Exceções por Município */}
      <div className="bg-gray-50 border border-gray-300 p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#008B8B]">
            Exceções por Município (Maior Prioridade)
          </h2>
          <Button
            onClick={abrirModalNovaExcecaoMunicipio}
            className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Nova Exceção
          </Button>
        </div>

        <div className="bg-white border border-gray-300 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">UF</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Município</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Raio de Filtro (KM)</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Raio de Ordenação (KM)</th>
                <th className="px-4 py-2 text-center font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {excecoesMunicipio.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma exceção por Município cadastrada
                  </td>
                </tr>
              ) : (
                excecoesMunicipio
                  .sort((a, b) => {
                    if (a.uf !== b.uf) return a.uf.localeCompare(b.uf);
                    return a.municipio.localeCompare(b.municipio);
                  })
                  .map((excecao, index) => (
                    <tr
                      key={excecao.id}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100 border-b border-gray-200`}
                    >
                      <td className="px-4 py-2 border-r border-gray-200 font-semibold">
                        {excecao.uf}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {excecao.municipio}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {excecao.raio} KM
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {excecao.raioOrdenacao} KM
                      </td>
                      <td className="px-4 py-2 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => abrirModalEditarMunicipio(excecao)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => excluirExcecaoMunicipio(excecao)}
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
                    <th className="px-4 py-2 text-left font-semibold">Campo Modificado</th>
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
                      <td className="px-4 py-2">{registro.campoModificado}</td>
                      <td className="px-4 py-2">{registro.valorAnterior}</td>
                      <td className="px-4 py-2">
                        <span className="font-semibold text-[#008B8B]">
                          {registro.valorNovo}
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

      {/* Modal de Exceção por UF */}
      {modalUFOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                {editandoUF ? "Editar Exceção por UF" : "Nova Exceção por UF"}
              </h2>
              <button
                onClick={fecharModalUF}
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
                      UF: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={formUF}
                        onChange={(e) => setFormUF(e.target.value)}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2"
                        disabled={!!editandoUF}
                      >
                        <option value="">Selecione uma UF...</option>
                        {UFS.map((uf) => (
                          <option key={uf} value={uf}>
                            {uf}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium align-middle">
                      Raio do Filtro (KM): <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2 align-middle">
                      <Input
                        type="text"
                        value={formRaioUF}
                        onChange={(e) => setFormRaioUF(e.target.value)}
                        className="w-32 h-8 text-sm"
                        placeholder="Ex: 30"
                      />
                    </td>
                    <td className="py-2 pl-6 pr-4 text-right text-sm font-medium whitespace-nowrap align-middle">
                      Raio de Ordenação (KM): <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2 align-middle">
                      <Input
                        type="text"
                        value={formRaioOrdenacaoUF}
                        onChange={(e) => setFormRaioOrdenacaoUF(e.target.value)}
                        className="w-32 h-8 text-sm"
                        placeholder="Ex: 25"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} className="pt-1 pb-2">
                      <p className="text-xs text-gray-500">
                        Informe apenas números inteiros
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                onClick={fecharModalUF}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvarExcecaoUF}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Exceção por Município */}
      {modalMunicipioOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            {/* Header do Modal */}
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">
                {editandoMunicipio
                  ? "Editar Exceção por Município"
                  : "Nova Exceção por Município"}
              </h2>
              <button
                onClick={fecharModalMunicipio}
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
                      UF: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={formUFMunicipio}
                        onChange={(e) => {
                          setFormUFMunicipio(e.target.value);
                          setFormMunicipio("");
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2"
                        disabled={!!editandoMunicipio}
                      >
                        <option value="">Selecione uma UF...</option>
                        {Object.keys(MUNICIPIOS_POR_UF).map((uf) => (
                          <option key={uf} value={uf}>
                            {uf}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium">
                      Município: <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2">
                      <select
                        value={formMunicipio}
                        onChange={(e) => setFormMunicipio(e.target.value)}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2"
                        disabled={!formUFMunicipio || !!editandoMunicipio}
                      >
                        <option value="">Selecione um município...</option>
                        {formUFMunicipio &&
                          MUNICIPIOS_POR_UF[formUFMunicipio]?.map((municipio) => (
                            <option key={municipio} value={municipio}>
                              {municipio}
                            </option>
                          ))}
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-right text-sm font-medium align-middle">
                      Raio do Filtro (KM): <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2 align-middle">
                      <Input
                        type="text"
                        value={formRaioMunicipio}
                        onChange={(e) => setFormRaioMunicipio(e.target.value)}
                        className="w-32 h-8 text-sm"
                        placeholder="Ex: 20"
                      />
                    </td>
                    <td className="py-2 pl-6 pr-4 text-right text-sm font-medium whitespace-nowrap align-middle">
                      Raio de Ordenação (KM): <span className="text-red-600">*</span>
                    </td>
                    <td className="py-2 align-middle">
                      <Input
                        type="text"
                        value={formRaioOrdenacaoMunicipio}
                        onChange={(e) => setFormRaioOrdenacaoMunicipio(e.target.value)}
                        className="w-32 h-8 text-sm"
                        placeholder="Ex: 15"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} className="pt-1 pb-2">
                      <p className="text-xs text-gray-500">
                        Informe apenas números inteiros
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer do Modal */}
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                onClick={fecharModalMunicipio}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvarExcecaoMunicipio}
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
