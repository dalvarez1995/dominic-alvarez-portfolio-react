// Project related types
export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  /** One-line value statement shown above the description (flagship). */
  tagline?: string;
  /** Capability grid for the flagship card: each fact once. */
  capabilities?: ProjectCapability[];
  image?: string;
  logo?: string;
  screenshots?: string[];
  screenshotLabels?: string[];
  flagship?: boolean;
  responsibilities?: string[];
  /** Recently shipped capabilities, newest first (flagship card "What's new" panel). */
  highlights?: ProjectHighlight[];
  technologies: Technology[];
  features: ProjectFeature[];
  company?: CompanyInfo;
  type: 'enterprise' | 'personal' | 'freelance';
  links?: ProjectLink[];
}

export interface ProjectCapability {
  icon: string;
  title: string;
  description: string;
}

export interface ProjectHighlight {
  icon: string;
  title: string;
  description?: string;
  /** Short date label, e.g. "Dec 2026". */
  when?: string;
}

export interface Technology {
  name: string;
  color: string;
}

export interface ProjectFeature {
  icon: string;
  title: string;
  description: string;
  color: string;
}

export interface CompanyInfo {
  name: string;
  logo: string;
  description: string;
}

export interface ProjectLink {
  type: 'github' | 'demo' | 'case-study';
  url: string;
}
