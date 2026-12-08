import { describe, expect, it } from 'vitest';
import { ORG_ID, PERSON_ID, breadcrumbNode, orgNode, personNode } from './schema';

describe('schema-noder', () => {
  it('organisationen har CVR, adresse og stabilt @id', () => {
    expect(orgNode['@id']).toBe(ORG_ID);
    expect(orgNode.identifier.value).toBe('42767107');
    expect(orgNode.address.streetAddress).toContain('Lyngby Hovedgade 84D');
    expect(orgNode.legalName).toBe('CopenAI v/Philip Birkenborg Andersen');
  });
  it('Philip peger på organisationen, og organisationen på Philip', () => {
    expect(personNode['@id']).toBe(PERSON_ID);
    expect(personNode.worksFor['@id']).toBe(ORG_ID);
    expect(orgNode.founder['@id']).toBe(PERSON_ID);
  });
  it('brødkrummer nummereres fra 1', () => {
    const b = breadcrumbNode([{ name: 'A', item: 'https://x/' }, { name: 'B', item: 'https://x/b/' }]);
    expect(b.itemListElement.map(i => i.position)).toEqual([1, 2]);
  });
});
