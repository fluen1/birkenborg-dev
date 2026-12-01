// Optagelser til det filmiske galleri. WebM/JPG ligger i public/media. HQ har ingen film (privat).
export type FilmItem = { id: string; kind: 'video' | 'text'; v?: string; poster?: string; url?: string; tag: string; title: string; text: string; bullets: string[]; link?: [string, string]; big?: string; note?: string };

export const FILM: Record<string, FilmItem> = {
  helbred: {
    id: 'helbred', kind: 'video', v: '/media/retsklar-helbredstjek.webm', poster: '/media/retsklar-helbredstjek.jpg',
    url: 'retsklar.dk/helbredstjek', tag: 'Retsklar · bygget', title: 'Retsklar: fra spørgsmål til rapport',
    text: "Selvbetjent juridisk helbredstjek for danske SMV'er. Optagelsen viser de første trin af flowet, ikke en færdig rapport.",
    bullets: ['Virksomhedsoplysninger i trin 1 af 5', 'Fremdrift og spørgsmål, der kan besvares uden jurist', 'Rapport med lovhenvisninger og handlingsplan til sidst'],
    link: ['Åbn tjekket →', 'https://retsklar.dk/helbredstjek'],
  },
  forside: {
    id: 'forside', kind: 'video', v: '/media/retsklar-forside.webm', poster: '/media/retsklar-forside.jpg',
    url: 'retsklar.dk', tag: 'Retsklar · bygget', title: 'Retsklar: forsiden',
    text: 'Forsiden på retsklar.dk, som den ser ud for en besøgende.',
    bullets: ['Optaget på det rigtige site', 'Ingen udfyldte formularer'],
    link: ['Læs casen →', '/projekter/retsklar/'],
  },
  chat: {
    id: 'chat', kind: 'video', v: '/media/chat.webm', poster: '/media/chat.jpg',
    url: 'birkenborg.dev/chat', tag: 'Chat · på dette site', title: 'Spørg AI om fagarkivet',
    text: 'En AI, der kender skrifterne, citerer kilder og ikke giver juridisk rådgivning.',
    bullets: ['Svar med henvisning til skrifter', 'Giver ikke individuel juridisk rådgivning', 'AI-svar, ikke gennemgået af Philip'],
    link: ['Prøv chatten →', '/chat/'],
  },
  skrifter: {
    id: 'skrifter', kind: 'video', v: '/media/skrifter.webm', poster: '/media/skrifter.jpg',
    url: 'birkenborg.dev/skrifter', tag: 'Skrifter · på dette site', title: 'Skrifter: fagarkivet',
    text: 'Arkivet over artikler med søgning, fagfiltre og AI-mærkning.',
    bullets: ['Søg og filtrér efter emne', 'HQ-artikler er mærket i listen'],
    link: ['Åbn skrifterne →', '/skrifter/'],
  },
};
