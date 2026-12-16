import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router";
import {
  ChevronRight,
  ChevronDown,
  Menu,
  User,
  Home as HomeIcon,
  RefreshCw,
  Search,
  X,
  Play,
} from "lucide-react";
import { Input } from "./ui/input";
import { AlteracaoPrestadorModal } from "./AlteracaoPrestadorModal";

type MenuAction = "alteracao-prestador";

interface MenuItem {
  id: string;
  label: string;
  path?: string;
  action?: MenuAction;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    id: "gestao-prestador",
    label: "Gestão Prestador",
    children: [
      {
        id: "cadastro-prestador",
        label: "Cadastro Prestador",
        children: [
          {
            id: "cadastro-prestador-alteracao",
            label: "Alteração",
            action: "alteracao-prestador",
          },
        ],
      },
      {
        id: "servicos-honorarios-tabelas",
        label: "Serviços, Honorários e Tabelas",
        children: [
          {
            id: "parametrizacao",
            label: "Parametrização",
            children: [
              {
                id: "especialidade-prestador",
                label: "Especialidades",
                path: "/especialidade-prestador",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "guia-medico",
    label: "Guia Médico",
    children: [
      {
        id: "sub-ordenacao-raio",
        label: "Ordenação e Raio",
        children: [
          {
            id: "ordenacao-guia-medico",
            label: "Ordenação do Guia Médico",
            path: "/ordenacao-guia-medico",
          },
          {
            id: "definicao-raio-guia-medico",
            label: "Definição do Raio de Abrangência",
            path: "/definicao-raio-guia-medico",
          },
        ],
      },
      {
        id: "sub-especialidade",
        label: "Especialidade",
        children: [
          {
            id: "tipo-estabelecimento",
            label: "Tipo de Estabelecimento",
            path: "/tipo-estabelecimento",
          },
          {
            id: "especialidade-guia-medico",
            label: "Especialidade do Guia Médico",
            path: "/especialidade-guia-medico",
          },
          {
            id: "tipo-estabelecimento-especialidade",
            label: "Tipo de Estabelecimento x Especialidade",
            path: "/tipo-atendimento-especialidade",
          },
          {
            id: "tipo-prestador-tipo-busca",
            label: "Tipo Prestador x Tipo de Busca",
            path: "/tipo-prestador-tipo-busca",
          },
          {
            id: "vinculo-tipo-estab-grupo-servico",
            label: "Tipo de Estabelecimento x Grupo de Serviço",
            path: "/vinculo-tipo-estab-grupo-servico",
          },
          {
            id: "vinculacao-especialidade",
            label: "Vinculação da Especialidade do Guia Médico",
            path: "/vinculacao-especialidade",
          },
        ],
      },
      {
        id: "sub-observacao",
        label: "Observação",
        children: [
          {
            id: "observacoes-prestadores",
            label: "Cadastro de Observação Guia Médico",
            path: "/observacoes-prestadores",
          },
          {
            id: "titulo-observacao",
            label: "Cadastro Título Obs. Guia Médico",
            path: "/titulo-observacao-guia-medico",
          },
          {
            id: "observacoes-prestador-rede",
            label: "Vinculação Obs.Prestador x Rede x Endereço",
            path: "/observacoes-prestador-rede",
          },
        ],
      },
      {
        id: "geracao-pdf",
        label: "Geração de PDF",
        path: "/geracao-pdf",
      },
    ],
  },
  {
    id: "sub-rede-indireta",
    label: "Rede Indireta",
    children: [
      {
        id: "excecao-prestadores",
        label: "Manutenção de Exceções",
        path: "/excecao-prestadores",
      },
      {
        id: "lista-prestadores",
        label: "Prestadores",
        path: "/lista-prestadores",
      },
      {
        id: "vinculo-tipo-prest-estab-cobertura",
        label: "Vínculo Tipo Prestador Estab x Tipo Cobertura",
        path: "/vinculo-tipo-prestador-estab-tipo-cobertura",
      },
    ],
  },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedItems, setExpandedItems] = useState<string[]>([
    "gestao-prestador",
    "cadastro-prestador",
    "servicos-honorarios-tabelas",
    "parametrizacao",
    "guia-medico",
    "sub-ordenacao-raio",
    "sub-especialidade",
    "sub-observacao",
    "sub-rede-indireta",
  ]);
  const [searchTerm, setSearchTerm] = useState("");
  const [alteracaoPrestadorOpen, setAlteracaoPrestadorOpen] = useState(false);
  const location = useLocation();

  const executarAcao = (action: MenuAction) => {
    if (action === "alteracao-prestador") setAlteracaoPrestadorOpen(true);
  };

  const toggleItem = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const isActive = item.path === location.pathname;

    if (hasChildren) {
      return (
        <div key={item.id}>
          <button
            onClick={() => toggleItem(item.id)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-200 text-left"
            style={{ paddingLeft: `${12 + level * 20}px` }}
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 flex-shrink-0 text-black" />
            ) : (
              <ChevronRight className="w-3 h-3 flex-shrink-0 text-green-600" />
            )}
            <span className="flex-1 text-black">{item.label}</span>
          </button>
          {isExpanded && <div>{item.children!.map((child) => renderMenuItem(child, level + 1))}</div>}
        </div>
      );
    }

    if (item.action) {
      const action = item.action;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => executarAcao(action)}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-200 text-left"
          style={{ paddingLeft: `${12 + level * 20}px` }}
        >
          <Play className="w-2.5 h-2.5 flex-shrink-0 text-green-600 fill-green-600" />
          <span className="text-black">{item.label}</span>
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.path || "#"}
        className={`flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-200 ${
          isActive ? "bg-gray-300" : ""
        }`}
        style={{ paddingLeft: `${12 + level * 20}px` }}
      >
        <Play className="w-2.5 h-2.5 flex-shrink-0 text-green-600 fill-green-600" />
        <span className="text-black">{item.label}</span>
      </Link>
    );
  };

  const agora = new Date().toLocaleString("pt-BR");

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-[#007f87] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-white text-[#007f87] px-3 py-1 rounded font-bold text-sm">CNU</div>
        </div>
        <div className="flex items-center gap-4">
          <RefreshCw className="w-5 h-5 cursor-pointer" />
          <div className="text-sm">
            Olá Administrador do Sistema · {agora} · TS_000008
          </div>
          <HomeIcon className="w-5 h-5 cursor-pointer" />
          <User className="w-5 h-5 cursor-pointer" />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside
          className={`${
            sidebarOpen ? "w-72" : "w-0"
          } bg-[#E8E8E8] border-r border-gray-300 transition-all duration-300 overflow-hidden flex flex-col`}
        >
          <div className="p-2 border-b border-gray-300 bg-[#E8E8E8]">
            <div className="relative flex items-center gap-1">
              <Input
                type="text"
                placeholder="Pesquisar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 h-8 text-sm border-gray-400 bg-white pr-20"
              />
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-12 p-1 hover:bg-gray-200 rounded"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
              <button className="absolute right-6 p-1 hover:bg-gray-200 rounded">
                <Search className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute right-0 p-1 hover:bg-gray-200 rounded"
              >
                <Menu className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">{menuItems.map((item) => renderMenuItem(item))}</div>
        </aside>

        <main className="flex-1 overflow-auto bg-white">
          {!sidebarOpen && (
            <button onClick={() => setSidebarOpen(true)} className="m-2 p-2 hover:bg-gray-100 rounded">
              <Menu className="w-5 h-5" />
            </button>
          )}
          <Outlet />
        </main>
      </div>

      <footer className="bg-[#007f87] text-white text-center py-2 text-xs">
        © Topsaúde — Guia Médico (protótipo alinhado às telas atuais)
      </footer>

      <AlteracaoPrestadorModal
        open={alteracaoPrestadorOpen}
        onClose={() => setAlteracaoPrestadorOpen(false)}
      />
    </div>
  );
}
