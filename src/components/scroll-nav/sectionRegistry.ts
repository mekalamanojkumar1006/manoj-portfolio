export interface PortfolioSectionItem {
  id: string;
  number: string;
  label: string;
  href: string;
  /** Optional future client-side route when dedicated detail pages exist */
  route?: string;
}

export const PORTFOLIO_SECTIONS: readonly PortfolioSectionItem[] = [
  { id: 'home', number: '01', label: 'Home', href: '#home' },
  { id: 'about', number: '02', label: 'About', href: '#about' },
  { id: 'skills', number: '03', label: 'Skills', href: '#skills' },
  { id: 'experience', number: '04', label: 'Experience', href: '#experience' },
  { id: 'projects', number: '05', label: 'Projects', href: '#projects' },
  { id: 'certifications', number: '06', label: 'Certifications', href: '#certifications' },
  { id: 'services', number: '07', label: 'Services', href: '#services' },
  { id: 'contact', number: '08', label: 'Contact', href: '#contact' },
] as const;

export function getNextSectionDestination(
  sections: readonly PortfolioSectionItem[],
  currentIndex: number
): { target: PortfolioSectionItem; isFinalSection: boolean } {
  const safeIndex = Math.max(0, Math.min(currentIndex, sections.length - 1));
  const isFinalSection = safeIndex >= sections.length - 1;
  return {
    target: isFinalSection ? sections[0] : sections[safeIndex + 1],
    isFinalSection,
  };
}
