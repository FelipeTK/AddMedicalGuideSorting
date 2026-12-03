import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CessaoDeRede } from "./pages/CessaoDeRede";
import { OrdenacaoGuiaMedico } from "./pages/OrdenacaoGuiaMedico";
import { OrdenacaoGuiaMedicoHistorico } from "./pages/OrdenacaoGuiaMedicoHistorico";
import { DefinicaoRaioGuiaMedico } from "./pages/DefinicaoRaioGuiaMedico";
import { EspecialidadeGuiaMedico } from "./pages/EspecialidadeGuiaMedico";
import { EspecialidadeGuiaMedicoHistorico } from "./pages/EspecialidadeGuiaMedicoHistorico";
import { VinculacaoEspecialidade } from "./pages/VinculacaoEspecialidade";
import { VinculacaoEspecialidadeHistorico } from "./pages/VinculacaoEspecialidadeHistorico";
import { TipoAtendimentoEspecialidade } from "./pages/TipoAtendimentoEspecialidade";
import { TipoAtendimentoEspecialidadeHistorico } from "./pages/TipoAtendimentoEspecialidadeHistorico";
import { ObservacoesPrestadores } from "./pages/ObservacoesPrestadores";
import { ObservacoesPrestadoresHistorico } from "./pages/ObservacoesPrestadoresHistorico";
import { ObservacoesPrestadorRedeLayout } from "./pages/ObservacoesPrestadorRedeLayout";
import { ObservacoesPrestadorRede } from "./pages/ObservacoesPrestadorRede";
import { ObservacoesPrestadorRedeHistorico } from "./pages/ObservacoesPrestadorRedeHistorico";
import { ObservacoesPrestadorRedeResultado } from "./pages/ObservacoesPrestadorRedeResultado";
import { EspecialidadesSemVinculo } from "./pages/EspecialidadesSemVinculo";
import { TipoEstabelecimento } from "./pages/TipoEstabelecimento";
import { TipoEstabelecimentoHistorico } from "./pages/TipoEstabelecimentoHistorico";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "cessao-de-rede",
        Component: CessaoDeRede,
      },
      {
        path: "ordenacao-guia-medico",
        Component: OrdenacaoGuiaMedico,
      },
      {
        path: "ordenacao-guia-medico/historico",
        Component: OrdenacaoGuiaMedicoHistorico,
      },
      {
        path: "definicao-raio-guia-medico",
        Component: DefinicaoRaioGuiaMedico,
      },
      {
        path: "especialidade-guia-medico",
        Component: EspecialidadeGuiaMedico,
      },
      {
        path: "especialidade-guia-medico/historico",
        Component: EspecialidadeGuiaMedicoHistorico,
      },
      {
        path: "vinculacao-especialidade",
        Component: VinculacaoEspecialidade,
      },
      {
        path: "vinculacao-especialidade/historico",
        Component: VinculacaoEspecialidadeHistorico,
      },
      {
        path: "tipo-atendimento-especialidade",
        Component: TipoAtendimentoEspecialidade,
      },
      {
        path: "tipo-atendimento-especialidade/historico",
        Component: TipoAtendimentoEspecialidadeHistorico,
      },
      {
        path: "observacoes-prestadores",
        Component: ObservacoesPrestadores,
      },
      {
        path: "observacoes-prestadores/historico",
        Component: ObservacoesPrestadoresHistorico,
      },
      {
        path: "observacoes-prestador-rede",
        Component: ObservacoesPrestadorRedeLayout,
        children: [
          { index: true, Component: ObservacoesPrestadorRede },
          { path: "historico", Component: ObservacoesPrestadorRedeHistorico },
          { path: "resultado", Component: ObservacoesPrestadorRedeResultado },
        ],
      },
      {
        path: "especialidades-sem-vinculo",
        Component: EspecialidadesSemVinculo,
      },
      {
        path: "tipo-estabelecimento",
        Component: TipoEstabelecimento,
      },
      {
        path: "tipo-estabelecimento/historico",
        Component: TipoEstabelecimentoHistorico,
      },
    ],
  },
]);