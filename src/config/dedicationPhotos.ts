export interface StaticCouplePhoto {
  id: string
  /** Caminho da foto dentro de public/nossas-fotos/ (ex.: '/nossas-fotos/foto-1.jpg') */
  src?: string
  caption: string
  dateLabel: string
}

/**
 * Fotos fixas no site (não vão para o banco de dados).
 * Basta salvar as imagens em public/nossas-fotos/ e colocar o caminho em `src` abaixo,
 * ou mandar as fotos aqui no chat que eu já encaixo para você.
 */
export const DEDICATION_PHOTOS: StaticCouplePhoto[] = [
  {
    id: 'couple-1',
    src: undefined,
    caption: 'Nosso primeiro espaço reservado',
    dateLabel: 'Lari & Ray',
  },
  {
    id: 'couple-2',
    src: undefined,
    caption: 'Um dia tranquilo só nosso',
    dateLabel: '3 anos e 4 meses',
  },
  {
    id: 'couple-3',
    src: undefined,
    caption: 'O abraço que dá paz',
    dateLabel: 'Com todo amor',
  },
  {
    id: 'couple-4',
    src: undefined,
    caption: 'Mais um capítulo juntas',
    dateLabel: 'Para sempre',
  },
]
