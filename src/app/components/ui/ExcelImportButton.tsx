import { useRef, useState, type ChangeEvent } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface ExcelImportButtonProps {
  contexto: string;
}

const EXTENSOES_PERMITIDAS = [".xlsx", ".xls"];
const TAMANHO_MAXIMO_MB = 20;

export function ExcelImportButton({ contexto }: ExcelImportButtonProps) {
  const [modalAberto, setModalAberto] = useState(false);
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null);
  const [processando, setProcessando] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const fecharModal = () => {
    setModalAberto(false);
    setArquivoSelecionado(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const abrirSeletorArquivo = () => {
    inputRef.current?.click();
  };

  const validarArquivo = (arquivo: File): boolean => {
    const nomeMinusculo = arquivo.name.toLowerCase();
    const extensaoValida = EXTENSOES_PERMITIDAS.some((extensao) =>
      nomeMinusculo.endsWith(extensao)
    );

    if (!extensaoValida) {
      toast.error("Selecione um arquivo Excel válido (.xlsx ou .xls).");
      return false;
    }

    const tamanhoEmMB = arquivo.size / (1024 * 1024);
    if (tamanhoEmMB > TAMANHO_MAXIMO_MB) {
      toast.error(`O arquivo excede o limite de ${TAMANHO_MAXIMO_MB}MB.`);
      return false;
    }

    return true;
  };

  const handleSelecionarArquivo = (event: ChangeEvent<HTMLInputElement>) => {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;
    if (!validarArquivo(arquivo)) return;
    setArquivoSelecionado(arquivo);
  };

  const handleImportar = async () => {
    if (!arquivoSelecionado) {
      toast.error("Selecione um arquivo para importar.");
      return;
    }

    setProcessando(true);
    try {
      await arquivoSelecionado.arrayBuffer();
      toast.success(
        `Arquivo "${arquivoSelecionado.name}" importado com sucesso para ${contexto}.`
      );
      fecharModal();
    } catch {
      toast.error("Não foi possível ler o arquivo selecionado.");
    } finally {
      setProcessando(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setModalAberto(true)}
        className="bg-[#1f6f8b] hover:bg-[#185a70] text-white h-8 px-4 text-sm"
      >
        <Upload className="w-4 h-4 mr-1" />
        Importar Excel
      </Button>

      {modalAberto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-2xl">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">Importar arquivo Excel</h2>
              <button onClick={fecharModal} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="border border-gray-300 rounded p-4 bg-gray-50">
                <p className="text-sm text-gray-700 mb-3">
                  Contexto da importação: <span className="font-semibold">{contexto}</span>
                </p>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSelecionarArquivo}
                  className="hidden"
                />

                <Button
                  onClick={abrirSeletorArquivo}
                  className="bg-white hover:bg-gray-100 text-black border border-gray-400 h-8 px-4 text-sm"
                >
                  <FileSpreadsheet className="w-4 h-4 mr-1" />
                  Selecionar arquivo
                </Button>

                <p className="text-xs text-gray-500 mt-3">
                  Formatos aceitos: .xlsx e .xls. Tamanho máximo: {TAMANHO_MAXIMO_MB}MB.
                </p>

                <div className="mt-3 text-sm">
                  {arquivoSelecionado ? (
                    <span className="text-green-700 font-medium">
                      Arquivo selecionado: {arquivoSelecionado.name}
                    </span>
                  ) : (
                    <span className="text-gray-500">Nenhum arquivo selecionado.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                onClick={fecharModal}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleImportar}
                disabled={processando || !arquivoSelecionado}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm disabled:opacity-60"
              >
                {processando ? "Importando..." : "Importar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
