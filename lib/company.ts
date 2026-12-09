/** Operating-company identity for public legal and footer copy.
 * Fill legalName, registeredAddress and contactEmail when the entity is registered. */
export const company = {
  productName: 'InΦnity',
  legalName: '',
  registeredAddress: '',
  contactEmail: '',
  jurisdiction: 'India',
} as const;

export function legalEntityLines(): string[] {
  const lines: string[] = [];
  if (company.legalName) lines.push(company.legalName);
  if (company.registeredAddress) lines.push(company.registeredAddress);
  if (company.contactEmail) lines.push(company.contactEmail);
  return lines;
}
