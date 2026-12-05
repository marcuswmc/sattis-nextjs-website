/**
 * Ordem em que os serviços aparecem no passo "Serviço" do agendamento.
 *
 * - Para mudar a ordem, basta mover as linhas dentro da categoria.
 * - Os IDs são os `_id` dos serviços na API.
 * - Serviços que não estiverem nesta lista (ex.: um serviço novo) aparecem
 *   no fim da categoria, na ordem em que a API os devolve.
 */
export const SERVICE_ORDER: string[] = [
  // Barbearia
  "67e2c94d16b039a9f59d6681", // Corte Cabelo
  "67e5703b2015b765aa92acb9", // Cabelo & Barba Premium
  "67e42072f0008eec3cf63473", // Barba Premium
  "67e5700d2015b765aa92acae", // Corte Transformação
  "67f67a437ea335da5d1f14c5", // Cabelo & Barba
  "67f67b357ea335da5d1f14de", // Barba
  "6b0f4cea72bcaf9ba5ff3910", // Corte Cabelo Longo

  // Cabeleireiro
  "695c0ce8bc05aec8ff877651", // Corte Cabelo Longo + Lavagem + Brushing
  "695c0d37bc05aec8ff8777cd", // Lavagem + Brushing

  // Estética
  "67e2c9c016b039a9f59d6686", // Design de Sobrancelhas
  "67e42d0cf0008eec3cf63928", // Brow Lamination
  "67f679cb7ea335da5d1f14b2", // Dermaplaning
  "67f67b7b7ea335da5d1f14e9", // Limpeza de pele profunda
];

const positionById = new Map(SERVICE_ORDER.map((id, index) => [id, index]));

/** Posição do serviço na lista; serviços fora da lista vão para o fim. */
export function getServiceOrder(serviceId: string): number {
  return positionById.get(serviceId) ?? Number.MAX_SAFE_INTEGER;
}
