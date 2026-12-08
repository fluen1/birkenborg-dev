// Fælles schema.org-noder. Organisationen og Philip har stabile @id, så alle sider peger på de samme entiteter.
export const SITE_URL = 'https://birkenborg.dev';
export const ORG_ID = `${SITE_URL}/#organisation`;
export const PERSON_ID = `${SITE_URL}/#philip`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const orgRef = { '@id': ORG_ID };
export const personRef = { '@id': PERSON_ID };

export const orgNode = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: 'birkenborg.dev',
  alternateName: 'Birkenborg Rådgivning',
  legalName: 'CopenAI v/Philip Birkenborg Andersen',
  description: 'Juridisk rådgivning til virksomheder til fast pris. Drevet af CopenAI v/Philip Birkenborg Andersen. Philip er jurist, cand.merc.jur., ikke advokat.',
  url: `${SITE_URL}/`,
  identifier: { '@type': 'PropertyValue', propertyID: 'CVR', value: '42767107' },
  email: 'philip@birkenborg.dev',
  telephone: '+4560481579',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Lyngby Hovedgade 84D, st. tv.',
    postalCode: '2800',
    addressLocality: 'Kongens Lyngby',
    addressCountry: 'DK',
  },
  areaServed: 'DK',
  founder: personRef,
  sameAs: ['https://www.linkedin.com/in/philip-birkenborg-509794172/'],
};

export const personNode = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Philip Birkenborg',
  url: `${SITE_URL}/om/`,
  jobTitle: 'Jurist, cand.merc.jur.',
  description: 'Jurist, cand.merc.jur., der rådgiver virksomheder om jura til fast pris og bygger AI-systemer til juridisk arbejde.',
  knowsAbout: ['Kontraktret', 'Ansættelsesret', 'Selskabsret', 'GDPR og compliance', 'AI-aftaler', 'AI og legal tech'],
  worksFor: orgRef,
  sameAs: ['https://www.linkedin.com/in/philip-birkenborg-509794172/', 'https://github.com/fluen1'],
};

export const ld = (node: unknown) => JSON.stringify(node);

type Crumb = { name: string; item: string };
export const breadcrumbNode = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
});
