import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Download, Eraser, History, Plus, Search } from "lucide-react";
import {
  GmBtn,
  GmHistoricoModal,
  GmModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";

const HIST_KEY = "historico-vinculo-tipo-estab-grupo-servico";

function escaparCsv(valor: string | number): string {
  const texto = String(valor ?? "");
  if (/[;"\n\r]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

function formatarDataHoraArquivo(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

/* ─── Tipos de Estabelecimento ───────────────────────────── */

const TIPOS_ESTAB = [
  {  id:  1, descricao: "CONSULTÓRIO MÉDICO" },
  {  id:  2, descricao: "HOSPITAL" },
  {  id:  3, descricao: "LABORATORIO" },
  {  id:  4, descricao: "CLINICA" },
  {  id:  5, descricao: "PARCEIRO COMERCIAL" },
  {  id:  6, descricao: "CENTRO DE DIAGNOSE E TERAPIA" },
  {  id:  7, descricao: "PRONTO SOCORRO" },
  {  id:  8, descricao: "HOSPITAL DE CATEGORIA DIFERENCIADA" },
  {  id:  9, descricao: "INTERCAMBIO" },
  {  id: 10, descricao: "HOME CARE" },
  {  id: 11, descricao: "PSICOLOGO" },
  {  id: 12, descricao: "FONOAUDIOLOGO" },
  {  id: 13, descricao: "FARMACIA" },
  {  id: 14, descricao: "RECURSO TERCEIRO - DENTRO DO HOSPITAL" },
  {  id: 15, descricao: "BANCO DE SANGUE" },
  {  id: 16, descricao: "LABORATÓRIO TERCEIRO - DENTRO HOSPITAL" },
  {  id: 17, descricao: "CLINICA TERCEIRO - DENTRO DO HOSPITAL" },
  {  id: 18, descricao: "CENTRO DIAGNOSE TERCEIRO - DENTRO DO HOSPITAL" },
  {  id: 19, descricao: "SERV. ANESTESIA TERCEIRO - DENTRO DO HOSPITAL" },
  {  id: 20, descricao: "REMOÇÃO" },
  {  id: 21, descricao: "PRONTO SOCORRO ADULTO" },
  {  id: 22, descricao: "PRONTO SOCORRO CARDIOLOGIA" },
  {  id: 23, descricao: "PRONTO SOCORRO ORTOPEDIA" },
  {  id: 24, descricao: "PRONTO SOCORRO OTORRINOLARINGOLOGIA" },
  {  id: 25, descricao: "PRONTO SOCORRO PEDIATRIA" },
  {  id: 26, descricao: "PRONTO SOCORRO PSQUIATRIA" },
  {  id: 27, descricao: "MATERNIDADE" },
  {  id: 28, descricao: "FONOAUDIOLOGIA E PSICOLOGIA" },
  {  id: 29, descricao: "HOSPITAL DE RETAGUARDA" },
  {  id: 30, descricao: "ASSOCIAÇÕES" },
  {  id: 31, descricao: "CLINICA ESPECIALIZADA EM ONCOLOGIA" },
  {  id: 32, descricao: "COOPERATIVAS" },
  {  id: 33, descricao: "PRONTO SOCORRO GINECOLOGIA" },
  {  id: 34, descricao: "PRONTO SOCORRO OFTALMOLOGIA" },
  {  id: 35, descricao: "PRONTO SOCORRO OBSTETRICIA" },
  {  id: 36, descricao: "HOSPITAL DIA" },
  {  id: 37, descricao: "CIRURGIA BARIÁTRICA" },
  {  id: 38, descricao: "FORNECEDOR ASSISTENCIAL - INSUMOS" },
  {  id: 39, descricao: "FORNECEDOR ASSISTENCIAL - OPME" },
  {  id: 40, descricao: "FORNECEDOR ASSISTENCIAL - MEDICAMENTO" },
  {  id: 41, descricao: "FORNECEDOR ASSISTENCIAL HOMOLOGADO - INSUMOS" },
  {  id: 42, descricao: "FORNECEDOR ASSISTENCIAL HOMOLOGADO - OPME" },
  {  id: 43, descricao: "FORNECEDOR ASSISTENCIAL HOMOLOGADO - MEDICAMENTOS" },
  {  id: 44, descricao: "EMPRESA RECEBEDORA" },
  {  id: 45, descricao: "HOSPITAL ESPECIALIZADO EM CARDIOLOGIA" },
  {  id: 46, descricao: "HOSPITAL ESPECIALIZADO EM CIRURGIA PLASTICA" },
  {  id: 47, descricao: "HOSPITAL ESPECIALIZADO EM NEUROLOGIA" },
  {  id: 48, descricao: "HOSPITAL ESPECIALIZADO EM OFTALMOLOGIA" },
  {  id: 49, descricao: "HOSPITAL ESPECIALIZADO EM ONCOLOGIA" },
  {  id: 50, descricao: "HOSPITAL ESPECIALIZADO EM ORTOPEDIA / TRAUMATOLOGIA" },
  {  id: 51, descricao: "HOSPITAL ESPECIALIZADO EM OTORRINOLARINGOLOGIA" },
  {  id: 52, descricao: "HOSPITAL ESPECIALIZADO EM PEDIATRIA" },
  {  id: 53, descricao: "HOSPITAL ESPECIALIZADO EM PSIQUIATRIA" },
  {  id: 54, descricao: "HOSPITAL ESPECIALIZADO EM QUEIMADOS" },
  {  id: 55, descricao: "HOSPITAL ESPECIALIZADO EM UROLOGIA / NEFROLOGIA" },
  {  id: 56, descricao: "HOSPITAL GERAL" },
  {  id: 58, descricao: "HOSPITAL DE TRANSIÇÃO / CUIDADOS PALIATIVOS" },
];

/* ─── Grupos de Serviço ──────────────────────────────────── */

const GRUPOS_SERVICO = [
  { id: 731, descricao: "Fisioterapia motora" },
  { id: 732, descricao: "Fisioterapia Cardíaca" },
  { id: 733, descricao: "Consulta em Hepatologia" },
  { id: 734, descricao: "Consulta em cirurgia de cabeça e pescoço" },
  { id: 736, descricao: "Exame de Motilidade Ocular / Teste Ortóptica" },
  { id: 739, descricao: "Retinografia" },
  { id: 740, descricao: "Campimetria computadorizada" },
  { id: 744, descricao: "Pronto Atendimento Traumatológico" },
  { id: 745, descricao: "Pronto-Socorro Oftalmológico" },
  { id: 747, descricao: "Pronto-Socorro Geral/Clínico" },
  { id: 749, descricao: "Pronto-Socorro Obstétrico" },
  { id: 751, descricao: "Consulta de em Endocrinologia Pediátrica" },
  { id: 752, descricao: "Testes Cutâneo-Alérgicos" },
  { id: 753, descricao: "Administração de Medicação (com prescrição)" },
  { id: 754, descricao: "Consulta com Enfermeiro Obstétrico ou Obstetriz" },
  { id: 757, descricao: "Curativos" },
  { id: 765, descricao: "Elastografia Hepática" },
  { id: 766, descricao: "Manometria" },
  { id: 767, descricao: "PH Metria" },
  { id: 768, descricao: "Teste da Orelhinha" },
  { id: 501, descricao: "Análises clínicas diversas" },
  { id: 503, descricao: "Artroscopia" },
  { id: 504, descricao: "Audiometria" },
  { id: 505, descricao: "Broncoscopia" },
  { id: 506, descricao: "Cirurgia Crânio-Maxilo-Facial" },
  { id: 507, descricao: "Cirurgia Oftalmológica" },
  { id: 508, descricao: "Anatomia Patológica / Citopatologia" },
  { id: 509, descricao: "Colonoscopia" },
  { id: 510, descricao: "Colpo citologia" },
  { id: 511, descricao: "Colposcopia" },
  { id: 512, descricao: "Consulta em Hematologia e Hemoterapia" },
  { id: 513, descricao: "Consulta em Homeopatia" },
  { id: 514, descricao: "Consulta em Acupuntura" },
  { id: 515, descricao: "Consulta em Alergia e Imunologia" },
  { id: 516, descricao: "Consulta em Angiologia" },
  { id: 518, descricao: "Consulta em Cardiologia" },
  { id: 519, descricao: "Consulta em Cirurgia Cardiovascular" },
  { id: 520, descricao: "Consulta em Cirurgia Geral" },
  { id: 521, descricao: "Consulta em Cirurgia Plástica" },
  { id: 523, descricao: "Consulta em Dermatologia" },
  { id: 524, descricao: "Consulta em Endocrinologia e Metabologia" },
  { id: 526, descricao: "Consulta em Foniatria" },
  { id: 527, descricao: "Consulta em Gastroenterologia" },
  { id: 528, descricao: "Consulta em Genética Médica" },
  { id: 529, descricao: "Consulta em Geriatria" },
  { id: 530, descricao: "Consulta em Ginecologia" },
  { id: 531, descricao: "Consulta em Infectologia" },
  { id: 532, descricao: "Consulta em Mastologia" },
  { id: 534, descricao: "Consulta em Nefrologia" },
  { id: 535, descricao: "Consulta em Neurologia" },
  { id: 536, descricao: "Consulta em Obstetrícia" },
  { id: 537, descricao: "Consulta em Oftalmologia" },
  { id: 538, descricao: "Consulta em Ortopedia e Traumatologia" },
  { id: 539, descricao: "Consulta em Otorrinolaringologia" },
  { id: 540, descricao: "Consulta em Pediatria" },
  { id: 541, descricao: "Consulta em Pneumologia" },
  { id: 543, descricao: "Consulta em Psiquiatria" },
  { id: 544, descricao: "Consulta em Reumatologia" },
  { id: 545, descricao: "Consulta em Urologia" },
  { id: 546, descricao: "Densitometria Óssea" },
  { id: 547, descricao: "Diálise" },
  { id: 549, descricao: "Eletrocardiograma" },
  { id: 550, descricao: "Eletroencefalograma" },
  { id: 551, descricao: "Eletroneuromiografia/Eletromiografia" },
  { id: 555, descricao: "Fisioterapia" },
  { id: 556, descricao: "Fonoaudiologia" },
  { id: 557, descricao: "Hemodiálise Adulto" },
  { id: 558, descricao: "Hemodinâmica" },
  { id: 559, descricao: "Hemoterapia" },
  { id: 560, descricao: "Holter 24 horas" },
  { id: 562, descricao: "Impedânciometria" },
  { id: 563, descricao: "Laringoscopia" },
  { id: 564, descricao: "Punção Liquórica" },
  { id: 565, descricao: "Litotripsia" },
  { id: 566, descricao: "Mamografia" },
  { id: 567, descricao: "Mapeamento Cerebral" },
  { id: 568, descricao: "Medicina Nuclear" },
  { id: 570, descricao: "Ortóptica / Fisioterapia Ocular" },
  { id: 572, descricao: "Peniscopia" },
  { id: 574, descricao: "Psicologia" },
  { id: 575, descricao: "Psicoterapia" },
  { id: 576, descricao: "Quimioterapia Adulto" },
  { id: 579, descricao: "Radioterapia" },
  { id: 582, descricao: "Ressonância Magnética" },
  { id: 583, descricao: "Teste Ergométrico" },
  { id: 585, descricao: "Tomografia Computadorizada" },
  { id: 586, descricao: "Ultrassonografia" },
  { id: 588, descricao: "Vulvoscopia" },
  { id: 589, descricao: "Hospital-Dia" },
  { id: 590, descricao: "Serviço de Maternidade" },
  { id: 592, descricao: "Internação Cirúrgica" },
  { id: 594, descricao: "Consulta com Nutricionista" },
  { id: 602, descricao: "Transplante de Rim" },
  { id: 603, descricao: "Transplante de córnea" },
  { id: 605, descricao: "Transplante de Fígado" },
  { id: 606, descricao: "Transplante de Medula Ossea Alogênico" },
  { id: 614, descricao: "Espirometria / Prova de Função Pulmonar" },
  { id: 615, descricao: "Polissonografia" },
  { id: 616, descricao: "Biologia molecular" },
  { id: 619, descricao: "Consulta em Neurofisiologia Clinica" },
  { id: 620, descricao: "Teste do pezinho" },
  { id: 623, descricao: "Ecocardiografia" },
  { id: 625, descricao: "Endoscopia Digestivas" },
  { id: 627, descricao: "Patologia Clínica / Medicina Laboratorial" },
  { id: 629, descricao: "Consulta em Radiologia intervencionista" },
  { id: 631, descricao: "Videolaparoscopia" },
  { id: 632, descricao: "Consulta em Anestesiologia" },
  { id: 634, descricao: "Cirurgia Cardíaca" },
  { id: 638, descricao: "Discografia" },
  { id: 639, descricao: "Eletrofisiologia Cardíaca/Ablação" },
  { id: 640, descricao: "Estimulação Elétrica Transcutânea" },
  { id: 642, descricao: "Fototerapia (PUVA)" },
  { id: 646, descricao: "Implante de Cateter Intracraniano e Reservatório" },
  { id: 647, descricao: "Implante de Dispositivo Intrauterino (DIU)" },
  { id: 648, descricao: "Implante de Marcapasso" },
  { id: 651, descricao: "Injeção de Toxina Botulínica - (Monocular)" },
  { id: 656, descricao: "Medicina Hiperbárica" },
  { id: 658, descricao: "Microcirurgia Reparadora" },
  { id: 661, descricao: "Consulta em Cirurgia Oncológica" },
  { id: 662, descricao: "Consulta em Oncologia Clinica" },
  { id: 663, descricao: "Consulta em Oncologia Pediátrica" },
  { id: 665, descricao: "Cirurgia de Implante Coclear" },
  { id: 667, descricao: "Remoção de Pigmentos da Lente Intra-Ocular com Yag-Laser" },
  { id: 672, descricao: "Terapia Ocupacional" },
  { id: 674, descricao: "Transplante de Medula Ossea Autólogo" },
  { id: 675, descricao: "Tratamento Cirúrgico da Epilepsia" },
  { id: 676, descricao: "Tratamento da Dor Crônica" },
  { id: 681, descricao: "Pronto Atendimento Pediátrico" },
  { id: 682, descricao: "Pronto Atendimento Adulto" },
  { id: 685, descricao: "Consulta em Cirurgia do Aparelho Digestivo" },
  { id: 686, descricao: "Consulta em Cirurgia Pediátrica" },
  { id: 687, descricao: "Consulta em Cirurgia Torácica" },
  { id: 688, descricao: "Consulta em Coloproctologia" },
  { id: 689, descricao: "Consulta em Neurocirurgia" },
  { id: 690, descricao: "Consulta em Nutrologia" },
  { id: 691, descricao: "Ultrassonografia com Doppler" },
  { id: 696, descricao: "Consulta em Clínica Médica" },
  { id: 701, descricao: "Pronto-Socorro Adulto" },
  { id: 702, descricao: "Pronto-Socorro Pediátrico" },
  { id: 703, descricao: "Broncofibroscopia Respiratória" },
  { id: 705, descricao: "Cistoscopia" },
  { id: 706, descricao: "Ecodoppler de Carótidas" },
  { id: 707, descricao: "Eletroencefalograma com mapeamento cerebral computadorizado" },
  { id: 710, descricao: "Monitorização Ambulatorial de Pressão Arterial (MAPA)" },
  { id: 711, descricao: "Pronto atendimento cardiológico" },
  { id: 712, descricao: "Pronto atendimento geral" },
  { id: 713, descricao: "Pronto atendimento obstétrico" },
  { id: 714, descricao: "Pronto Atendimento oftalmológico" },
  { id: 715, descricao: "Pronto atendimento ortopédico" },
  { id: 716, descricao: "Internação em UTI Coronariana" },
  { id: 717, descricao: "Urodinâmica" },
  { id: 718, descricao: "Internação em UTI Adulto" },
  { id: 720, descricao: "Consulta em Cirurgia Vascular" },
  { id: 721, descricao: "Consulta em Cirurgia da Mão" },
  { id: 722, descricao: "Consulta em Medicina do Esportiva" },
  { id: 723, descricao: "Consulta em Medicina Física e Reabilitação" },
  { id: 724, descricao: "Pronto Atendimento Otorrinolaringológico" },
  { id: 725, descricao: "Pronto Atendimento Psiquiátrico" },
  { id: 726, descricao: "Fisioterapia ortopédica" },
  { id: 727, descricao: "Fisioterapia neurológica" },
  { id: 728, descricao: "Fisioterapia Uroginecológia" },
  { id: 729, descricao: "Fisioterapia respiratória" },
  { id: 730, descricao: "Fisioterapia Reumatológica" },
  { id: 769, descricao: "Método ABA (Análise de Comportamento Aplicada)" },
  { id: 770, descricao: "Método Bobath" },
  { id: 771, descricao: "Método Cuevas Medek Exercises (CME)" },
  { id: 772, descricao: "Método Teacch" },
  { id: 773, descricao: "Método PECS - (Sistema de Comunicação por Troca de Figuras)" },
  { id: 774, descricao: "Retossigmoidoscopia" },
  { id: 775, descricao: "Consulta em Medicina de Família e Comunidade" },
  { id: 779, descricao: "Ortopedia Pediátrica" },
  { id: 780, descricao: "Urologia" },
  { id: 781, descricao: "Internação em UTI Neonatal" },
  { id: 782, descricao: "Internação em UTI Pediátrica" },
  { id: 783, descricao: "Internação Psiquiátrica" },
  { id: 784, descricao: "Internação Obstétrica" },
  { id: 785, descricao: "Internação Pediátrica" },
  { id: 786, descricao: "Internação Clínica" },
  { id: 787, descricao: "Polissonografia Pediátrica" },
  { id: 788, descricao: "Serviço de Parto Humanizado" },
  { id: 789, descricao: "Serviço de Parto Natural" },
  { id: 790, descricao: "Serviço de Parto Cesárea" },
  { id: 791, descricao: "Sessão de Acupuntura" },
  { id: 792, descricao: "Serviço de Anestesiologia" },
  { id: 793, descricao: "Angiologia" },
  { id: 794, descricao: "Cardiologia" },
  { id: 795, descricao: "Cirurgia da Mão" },
  { id: 796, descricao: "Cirurgia de Cabeça e Pescoço" },
  { id: 797, descricao: "Cirurgia do Aparelho Digestivo" },
  { id: 798, descricao: "Cirurgia Geral" },
  { id: 799, descricao: "Cirurgia Oncológica" },
  { id: 800, descricao: "Cirurgia Pediátrica" },
  { id: 801, descricao: "Cirurgia Plástica" },
  { id: 802, descricao: "Cirurgia Vascular" },
  { id: 803, descricao: "Medicina Física e Reabilitação" },
  { id: 804, descricao: "Neurocirurgia" },
  { id: 805, descricao: "Oftalmologia" },
  { id: 806, descricao: "Oncologia Clínica" },
  { id: 807, descricao: "Ortopedia e Traumatologia" },
  { id: 808, descricao: "Otorrinolaringologia" },
  { id: 809, descricao: "Pediatria" },
  { id: 810, descricao: "Pneumologia" },
  { id: 811, descricao: "Psiquiatria Adulto" },
  { id: 812, descricao: "Psiquiatria Infância e Adolescência" },
  { id: 813, descricao: "Radioterapia Pediátrica" },
  { id: 814, descricao: "Consulta em Radioterapia" },
  { id: 815, descricao: "Consulta em Alergia e Imunologia Pediátrica" },
  { id: 816, descricao: "Angiorradiologia" },
  { id: 817, descricao: "Cardiologia Pediátrica" },
  { id: 818, descricao: "Consulta em Cardiologia Pediátrica" },
  { id: 819, descricao: "Cirurgia Bariátrica" },
  { id: 820, descricao: "Consulta em Cirurgia Crânio-Maxilo-Facial" },
  { id: 821, descricao: "Cirurgia Videolaparoscópica" },
  { id: 822, descricao: "Consulta em Ecocardiografia" },
  { id: 823, descricao: "Consulta em Gastroenterologia Pediátrica" },
  { id: 824, descricao: "Consulta em Hansenologia" },
  { id: 825, descricao: "Consulta em Hematologia e Hemoterapia Pediátrica" },
  { id: 826, descricao: "Consulta em Hemodinâmica e Cardiologia Intervencionista" },
  { id: 827, descricao: "Consulta em Infectologia Pediátrica" },
  { id: 828, descricao: "Consulta em Medicina do Adolescente" },
  { id: 829, descricao: "Consulta em Medicina do Sono" },
  { id: 830, descricao: "Consulta em Medicina Fetal" },
  { id: 831, descricao: "Consulta em Medicina Paliativa" },
  { id: 832, descricao: "Consulta em Nefrologia Pediátrica" },
  { id: 833, descricao: "Consulta em Neonatologia" },
  { id: 834, descricao: "Neonatologia" },
  { id: 835, descricao: "Serviço de Neurologia Pediátrica Clínica" },
  { id: 836, descricao: "Serviço de Neurologia Pediátrica Cirurgica" },
  { id: 837, descricao: "Consulta em Neurologia Pediátrica" },
  { id: 838, descricao: "Consulta em Neurorradiologia" },
  { id: 839, descricao: "Neurorradiologia" },
  { id: 840, descricao: "Consulta em Nutrologia Pediátrica" },
  { id: 841, descricao: "Oncologia Pediátrica" },
  { id: 842, descricao: "Consulta em Pneumologia Pediátrica" },
  { id: 843, descricao: "Consulta em Psicogeriatria" },
  { id: 844, descricao: "Consulta em Psiquiatria da Infância e Adolescência" },
  { id: 845, descricao: "Consulta em Angiorradiologia e Cirurgia Endovascular" },
  { id: 846, descricao: "Cirurgia Endovascular" },
  { id: 847, descricao: "Radiologia Intervencionista" },
  { id: 848, descricao: "Consulta em Reumatologia Pediátrica" },
  { id: 849, descricao: "Cintilografia do Miocárdio" },
  { id: 850, descricao: "Cintilografia Óssea (Corpo Total)" },
  { id: 851, descricao: "Cintilografia Renal Dinâmica" },
  { id: 852, descricao: "Cintilografia Renal Estática (Qualitativa ou Quantitativa)" },
  { id: 853, descricao: "Cintilografia da Tireóide" },
  { id: 854, descricao: "Cintilografia das Paratireóides" },
  { id: 855, descricao: "Cintilografia para pesquisa de Refluxo Gastro-Esofágico" },
  { id: 856, descricao: "Cintilografia Pulmonar" },
  { id: 857, descricao: "Cintilografia com Mibg (Metaiodobenzilguanidina)" },
  { id: 858, descricao: "Cintilografia do Fígado e Vias Biliares" },
  { id: 859, descricao: "Cintilografia com Gálio-67" },
  { id: 860, descricao: "Cintilografia de Mama (Bilateral)" },
  { id: 861, descricao: "Cintilografia de Perfusão Cerebral" },
  { id: 862, descricao: "Cintilografia Cerebral" },
  { id: 863, descricao: "Raio-X" },
  { id: 864, descricao: "Laserterapia para o Tratamento da Mucosite Oral/Orofaringe" },
  { id: 865, descricao: "Tilt-Test" },
  { id: 866, descricao: "Pletismografia" },
  { id: 867, descricao: "Deglutograma" },
  { id: 868, descricao: "Bioimpedanciometria" },
  { id: 869, descricao: "Angiotomografia" },
  { id: 870, descricao: "Cintilografia" },
  { id: 871, descricao: "Cirurgia Cardiovascular Adulto" },
  { id: 872, descricao: "Cirurgia Cardiovascular Pediátrica" },
  { id: 873, descricao: "Clínica Médica" },
  { id: 874, descricao: "Ecoendoscopia" },
  { id: 875, descricao: "Fisioterapia Pélvica" },
  { id: 876, descricao: "Fisioterapia Oncológica" },
  { id: 877, descricao: "Geriatria" },
  { id: 878, descricao: "Hemodiálise Pediátrica" },
  { id: 879, descricao: "Hemodinâmica e Cardiologia Intervencionista Adulto" },
  { id: 880, descricao: "Hemodinâmica e Cardiologia Intervencionista Pediátrico" },
  { id: 881, descricao: "Investigação e Cirurgia de Epilepsia" },
  { id: 882, descricao: "Neurocirurgia Vascular" },
  { id: 883, descricao: "Tomografia de Coerência Óptica - OCT" },
  { id: 884, descricao: "PET Scan / PET-CT" },
  { id: 885, descricao: "Cirurgia Endovascular Extracardiaca" },
  { id: 886, descricao: "Quimioterapia Pediátrica" },
  { id: 887, descricao: "Angiorressonância Magnética" },
  { id: 888, descricao: "Internação em UTI de Queimados" },
  { id: 889, descricao: "Ecodopplercardiograma Fetal" },
  { id: 890, descricao: "Ultrassonografia de Abdome" },
  { id: 891, descricao: "Ultrassonografia Aparelho Urinário (Rins, Ureteres e Bexiga)" },
  { id: 892, descricao: "Ultrassonografia Articular (Por Articulação)" },
  { id: 893, descricao: "Ultrassonografia Crânio" },
  { id: 894, descricao: "Ultrassonografia Crânio para Criança" },
  { id: 895, descricao: "Ecodoppler Venoso" },
  { id: 896, descricao: "Ecodopplercardiograma" },
  { id: 897, descricao: "Ultrassonografia Globo Ocular" },
  { id: 898, descricao: "Ultrassonografia Mamas" },
  { id: 899, descricao: "Ultrassonografia Obstétrica" },
  { id: 900, descricao: "Ultrassonografia Obstétrica com Translucência Nucal" },
  { id: 901, descricao: "Ultrassonografia Obstétrica Morfológica" },
  { id: 902, descricao: "Ultrassonografia Obstétrica Perfil Biofísico Fetal" },
  { id: 903, descricao: "Ultrassonografia Próstata" },
  { id: 904, descricao: "Ultrassonografia Transvaginal" },
  { id: 905, descricao: "Ecocardiograma" },
  { id: 906, descricao: "Análises Clínicas Biologia Molecular" },
  { id: 907, descricao: "Análises Clínicas Bioquímica" },
  { id: 908, descricao: "Análises Clínicas Coprologia" },
  { id: 909, descricao: "Análises Clínicas Endocrinologia Laboratorial" },
  { id: 910, descricao: "Análises Clínicas Genética Bioquímica" },
  { id: 911, descricao: "Análises Clínicas Hematologia" },
  { id: 912, descricao: "Análises Clínicas Imunologia" },
  { id: 913, descricao: "Análises Clínicas Líquidos" },
  { id: 914, descricao: "Análises Clínicas Microbiologia" },
  { id: 915, descricao: "Análises Clínicas Toxicologia / Monitorização Terapêutica" },
  { id: 916, descricao: "Análises Clínicas Urinálise" },
  { id: 917, descricao: "Angiografia Radioisotópica" },
  { id: 918, descricao: "Cintilografia do Fígado e do Baço" },
  { id: 919, descricao: "Cintilografia do Sistema Retículo-Endotelial (Medula Óssea)" },
  { id: 920, descricao: "Cintilografia Testicular (Escrotal)" },
  { id: 921, descricao: "Cisternocintilografia" },
  { id: 922, descricao: "Imunocintilografia (Anticorpos Monoclonais)" },
  { id: 923, descricao: "Linfocintilografia" },
  { id: 924, descricao: "Mielocintilografia" },
  { id: 925, descricao: "Ventrículo-Cintilografia" },
  { id: 926, descricao: "Cintilografia Sincronizada das Câmaras Cardíacas" },
  { id: 927, descricao: "Cistocintilografia" },
  { id: 928, descricao: "Serviço de Neurologia Adulto Clínico" },
  { id: 929, descricao: "Serviço de Neurologia Adulto Cirurgico" },
  { id: 930, descricao: "Injeção Intravítrea de Antiangiogênico" },
  { id: 931, descricao: "Impedanciometria - Timpanometria" },
  { id: 932, descricao: "Processamento Auditivo Central Infantil" },
  { id: 933, descricao: "Processamento Auditivo Central Adulto" },
  { id: 934, descricao: "Nasofibrolaringoscopia para Diagnóstico e/ou Biópsia" },
  { id: 935, descricao: "Vídeo-laringo-estroboscopia" },
  { id: 936, descricao: "Vídeo-faringo-laringoscopia" },
  { id: 937, descricao: "Potencial Evocado Auditivo (PEA-TC/BERA)" },
  { id: 938, descricao: "Testes Vestibulares" },
  { id: 939, descricao: "Pronto-Socorro Cardiovascular" },
  { id: 940, descricao: "Pronto-Socorro Neurologia/Neurocirurgia" },
  { id: 941, descricao: "Pronto-Socorro Traumato Ortopédico" },
  { id: 943, descricao: "Reabilitação Labiríntica" },
  { id: 944, descricao: "Fisioterapia nas Disfunções Decorrentes de Queimaduras" },
  { id: 945, descricao: "Fisioterapia nas Disfunções do Sistema Linfático e/ou Vascular" },
  { id: 946, descricao: "Fisioterapia nas Disfunções Endocrino-metabólicas" },
  { id: 947, descricao: "Avaliação Neuropsicológica" },
  { id: 948, descricao: "Avaliação Neuropsicológica" },
  { id: 949, descricao: "Psicomotricidade" },
  { id: 950, descricao: "Metodo Denver" },
  { id: 951, descricao: "Integração Sensorial" },
  { id: 952, descricao: "Psicopedagogia" },
  { id: 953, descricao: "Psicologia" },
  { id: 954, descricao: "Fonoaudilogia" },
  { id: 955, descricao: "Terapia Ocupacional" },
  { id: 956, descricao: "Fisioterapia" },
  { id: 957, descricao: "Musicoterapia" },
  { id: 958, descricao: "Aromaterapia" },
  { id: 959, descricao: "Arteterapia" },
  { id: 960, descricao: "Massoterapia" },
  { id: 961, descricao: "Terapia de Florais" },
  { id: 962, descricao: "Cromoterapia" },
  { id: 963, descricao: "Reflexoterapia" },
  { id: 964, descricao: "Eletro-Oculografia" },
  { id: 965, descricao: "Eletro-Retinografia" },
  { id: 966, descricao: "Oftalmodinamometria" },
  { id: 967, descricao: "Biometria Ultrassônica" },
  { id: 968, descricao: "Potencial Evocado Visual (PEV)" },
  { id: 969, descricao: "Potencial Evocado Somato-Sensitivo (PESS)" },
  { id: 970, descricao: "Oncologia Cirurgica" },
  { id: 971, descricao: "Internação Psiquiátrica" },
  { id: 972, descricao: "Internação Obstétrica" },
  { id: 973, descricao: "Internação Pediátrica" },
  { id: 974, descricao: "Internação Eletiva" },
  { id: 975, descricao: "Internação de Urgência e Emergência" },
  { id: 976, descricao: "Atendimento de Urgência ao Queimado - Adulto" },
  { id: 977, descricao: "Atendimento de Urgência ao Queimado - Pediátrico" },
  { id: 978, descricao: "Biofeedback com EMG" },
  { id: 979, descricao: "Reabilitação Perineal com Biofeedback" },
];

/* ─── Tipos de dados ─────────────────────────────────────── */

type Vinculo = {
  id: string;
  tipoEstabId: number;
  grupoServicoId: number;
  status: "A" | "I";
};

/* ─── Componente principal ───────────────────────────────── */

export function VinculoTipoEstabGrupoServico() {
  const [tipoEstabId, setTipoEstabId] = useState<number | "">("");
  const [pesquisou, setPesquisou] = useState(false);
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [busca, setBusca] = useState("");
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const tipoSelecionado = TIPOS_ESTAB.find((t) => t.id === tipoEstabId) ?? null;

  const vinculosFiltrados = useMemo(
    () => vinculos.filter((v) => v.tipoEstabId === tipoEstabId),
    [vinculos, tipoEstabId]
  );

  const gruposJaVinculados = new Set(
    vinculosFiltrados.filter((v) => v.status === "A").map((v) => v.grupoServicoId)
  );

  const gruposDisponiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return GRUPOS_SERVICO.filter(
      (g) =>
        !gruposJaVinculados.has(g.id) &&
        (g.id.toString().includes(termo) || g.descricao.toLowerCase().includes(termo))
    );
  }, [busca, gruposJaVinculados]);

  const registrar = (campo: string, ant: string, novo: string) => {
    gravarHistorico(HIST_KEY, [
      {
        id: `${Date.now()}-${campo}`,
        dataHora: formatarDataHora(),
        usuario: "Administrador do Sistema",
        campo,
        valorAnterior: ant,
        valorAtual: novo,
      },
    ]);
  };

  const limpar = () => {
    setTipoEstabId("");
    setPesquisou(false);
  };

  const continuar = () => {
    if (tipoEstabId === "") {
      toast.error("Selecione um Tipo de Estabelecimento para pesquisar.");
      return;
    }
    setPesquisou(true);
  };

  const extrairCsv = () => {
    if (tipoEstabId === "") {
      toast.error("Selecione um Tipo de Estabelecimento para extrair.");
      return;
    }

    const agora = new Date();
    const tipo = tipoSelecionado;
    const statusMock: Array<"A" | "I"> = ["A", "A", "A", "I", "A", "A"];

    // Mock: garante pelo menos 6 linhas na planilha (usa vínculos reais e completa com grupos de serviço)
    const linhasDados: Array<{ grupoId: number; status: "A" | "I" }> = vinculosFiltrados.map((v) => ({
      grupoId: v.grupoServicoId,
      status: v.status,
    }));

    const idsUsados = new Set(linhasDados.map((l) => l.grupoId));
    for (const g of GRUPOS_SERVICO) {
      if (linhasDados.length >= 6) break;
      if (idsUsados.has(g.id)) continue;
      linhasDados.push({
        grupoId: g.id,
        status: statusMock[linhasDados.length % statusMock.length],
      });
      idsUsados.add(g.id);
    }

    const linhas = [
      [
        "Cod. Tipo Estabelecimento",
        "Tipo de Estabelecimento",
        "Cod. Grupo de Serviço",
        "Grupo de Serviço",
        "Status",
      ].join(";"),
      ...linhasDados.map((l) =>
        [
          escaparCsv(tipo?.id ?? tipoEstabId),
          escaparCsv(tipo?.descricao ?? ""),
          escaparCsv(l.grupoId),
          escaparCsv(nomeGrupo(l.grupoId)),
          escaparCsv(l.status === "A" ? "Ativo" : "Inativo"),
        ].join(";")
      ),
    ];

    const blob = new Blob(["\uFEFF" + linhas.join("\r\n")], {
      type: "text/csv;charset=windows-1252",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vinculo_tipo_estab_grupo_servico_${formatarDataHoraArquivo(agora)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success(`Arquivo CSV gerado com ${linhasDados.length} registro(s).`);
  };

  const adicionarVinculo = (grupoId: number) => {
    if (tipoEstabId === "") return;
    const vinculoInativo = vinculos.find(
      (v) => v.tipoEstabId === tipoEstabId && v.grupoServicoId === grupoId && v.status === "I"
    );
    if (vinculoInativo) {
      setVinculos((prev) =>
        prev.map((v) => (v.id === vinculoInativo.id ? { ...v, status: "A" } : v))
      );
    } else {
      const novo: Vinculo = {
        id: `${Date.now()}-${grupoId}`,
        tipoEstabId: tipoEstabId as number,
        grupoServicoId: grupoId,
        status: "A",
      };
      setVinculos((prev) => [...prev, novo]);
    }
    const grupo = GRUPOS_SERVICO.find((g) => g.id === grupoId);
    const tipo = tipoSelecionado?.descricao ?? "";
    registrar(`${tipo} / ${grupo?.descricao}`, "", "Ativo");
    toast.success("Vínculo adicionado com sucesso!");
    setModalOpen(false);
    setBusca("");
  };

  const alterarStatus = (v: Vinculo) => {
    const novoStatus: "A" | "I" = v.status === "A" ? "I" : "A";
    setVinculos((prev) => prev.map((x) => (x.id === v.id ? { ...x, status: novoStatus } : x)));
    const grupo = GRUPOS_SERVICO.find((g) => g.id === v.grupoServicoId);
    const tipo = tipoSelecionado?.descricao ?? "";
    registrar(
      `${tipo} / ${grupo?.descricao}`,
      v.status === "A" ? "Ativo" : "Inativo",
      novoStatus === "A" ? "Ativo" : "Inativo"
    );
    toast.success(`Vínculo ${novoStatus === "A" ? "ativado" : "inativado"}.`);
  };

  const excluir = (v: Vinculo) => {
    if (!confirm("Deseja realmente excluir este vínculo?")) return;
    const grupo = GRUPOS_SERVICO.find((g) => g.id === v.grupoServicoId);
    const tipo = tipoSelecionado?.descricao ?? "";
    registrar(`${tipo} / ${grupo?.descricao}`, v.status === "A" ? "Ativo" : "Inativo", "Excluído");
    setVinculos((prev) => prev.filter((x) => x.id !== v.id));
    toast.success("Vínculo excluído.");
  };

  const nomeGrupo = (id: number) =>
    GRUPOS_SERVICO.find((g) => g.id === id)?.descricao ?? String(id);

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt;{" "}
        <strong style={{ color: "#333" }}>Tipo de Estabelecimento x Grupo de Serviço</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar}>
              <Eraser size={13} />
              Limpar
            </GmBtn>
            <GmBtn onClick={continuar}>Continuar</GmBtn>
          </>
        }
        right={
          <>
            {tipoEstabId !== "" && (
              <GmBtn onClick={extrairCsv} title="Baixar CSV com os vínculos do tipo selecionado">
                <Download size={13} />
                Extrair CSV
              </GmBtn>
            )}
            <GmBtn
              onClick={() => {
                setHistorico(lerHistorico(HIST_KEY));
                setHistOpen(true);
              }}
            >
              <History size={13} />
              Histórico
            </GmBtn>
          </>
        }
      />

      {/* ── Busca ── */}
      <GmSection title="Busca">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div className="gm-busca-group">
            <span className="gm-field-addon">Tipo de Estabelecimento:</span>
            <select
              value={tipoEstabId}
              onChange={(e) => {
                const valor = e.target.value === "" ? "" : Number(e.target.value);
                setTipoEstabId(valor);
                setPesquisou(valor !== "");
              }}
              style={{
                flex: 1,
                height: 28,
                border: "1px solid #ccc",
                borderLeft: 0,
                padding: "3px 8px",
                fontSize: 12,
                borderRadius: "0 3px 3px 0",
                minWidth: 280,
              }}
            >
              <option value=""></option>
              {TIPOS_ESTAB.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} - {t.descricao}
                </option>
              ))}
            </select>
          </div>

          <GmBtn
            onClick={() => {
              if (tipoEstabId === "") {
                toast.error("Selecione um Tipo de Estabelecimento primeiro.");
                return;
              }
              setBusca("");
              setModalOpen(true);
            }}
          >
            <Plus size={13} />
            Adicionar Vínculo
          </GmBtn>
        </div>
      </GmSection>

      {/* ── Vínculos cadastrados ── */}
      {tipoEstabId !== "" && (
        <GmSection
          title={`Vínculos Cadastrados — ${tipoSelecionado?.id} - ${tipoSelecionado?.descricao} (${vinculosFiltrados.length})`}
        >
          {vinculosFiltrados.length === 0 ? (
            <p className="gm-empty">Nenhum vínculo cadastrado para este tipo de estabelecimento.</p>
          ) : (
            <div className="gm-table-wrap">
              <table className="gm-table">
                <thead>
                  <tr>
                    <th>Cód.</th>
                    <th>Grupo de Serviço</th>
                    <th style={{ width: 80, textAlign: "center" }}>Status</th>
                    <th style={{ width: 120, textAlign: "center" }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {vinculosFiltrados.map((v) => (
                    <tr key={v.id}>
                      <td style={{ width: 60 }}>{v.grupoServicoId}</td>
                      <td>{nomeGrupo(v.grupoServicoId)}</td>
                      <td style={{ textAlign: "center" }}>
                        <span className={v.status === "A" ? "gm-status-ativo" : "gm-status-inativo"}>
                          {v.status === "A" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td className="gm-actions" style={{ textAlign: "center" }}>
                        <button
                          type="button"
                          className="gm-link"
                          onClick={() => alterarStatus(v)}
                        >
                          {v.status === "A" ? "Inativar" : "Ativar"}
                        </button>
                        <button
                          type="button"
                          className="gm-link gm-link-danger"
                          onClick={() => excluir(v)}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GmSection>
      )}

      {/* ── Modal: selecionar grupo de serviço ── */}
      <GmModal
        open={modalOpen}
        title="Selecionar Grupo de Serviço"
        large
        onClose={() => { setModalOpen(false); setBusca(""); }}
        footer={
          <GmBtn onClick={() => { setModalOpen(false); setBusca(""); }}>Fechar</GmBtn>
        }
      >
        <div style={{ marginBottom: 10, display: "flex", gap: 6 }}>
          <input
            type="text"
            placeholder="Filtrar por código ou descrição..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{
              flex: 1,
              height: 28,
              padding: "3px 8px",
              fontSize: 12,
              border: "1px solid #ccc",
              borderRadius: 3,
              boxSizing: "border-box",
            }}
            autoFocus
          />
          <GmBtn onClick={() => setBusca("")}>
            <Search size={13} />
            Limpar
          </GmBtn>
        </div>
        <div className="gm-table-wrap" style={{ maxHeight: 420 }}>
          <table className="gm-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Cód.</th>
                <th>Descrição</th>
                <th style={{ width: 90, textAlign: "center" }}>Selecionar</th>
              </tr>
            </thead>
            <tbody>
              {gruposDisponiveis.length === 0 ? (
                <tr>
                  <td colSpan={3} className="gm-empty">
                    Nenhum grupo de serviço disponível para vincular.
                  </td>
                </tr>
              ) : (
                gruposDisponiveis.map((g) => (
                  <tr key={g.id}>
                    <td>{g.id}</td>
                    <td>{g.descricao}</td>
                    <td style={{ textAlign: "center" }}>
                      <GmBtn onClick={() => adicionarVinculo(g.id)}>Vincular</GmBtn>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <small className="gm-help">
          {gruposDisponiveis.length} grupo(s) disponível(is). Grupos já vinculados e ativos não aparecem na lista.
        </small>
      </GmModal>

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
        legenda="Até 30 registros mais recentes na auditoria."
      />
    </GmPage>
  );
}
