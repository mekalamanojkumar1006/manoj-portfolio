export type ProjectCategory =
  | 'AI & ML'
  | 'Full-Stack & Web'
  | 'Data & Optimization'
  | 'Mobile & Apps';

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  videoUrl?: string;
  imageUrl?: string;
  featured?: boolean;
  /** Optional GitHub sync metadata preserved separately from curated copy */
  githubRepoId?: number;
  repoName?: string;
  primaryLanguage?: string | null;
  topics?: string[];
  stars?: number;
  forks?: number;
  createdAt?: string;
  updatedAt?: string;
  licenseName?: string | null;
  isSyncedFromGitHub?: boolean;
  isCurated?: boolean;
  isFork?: boolean;
  isArchived?: boolean;
  sourceMissing?: boolean;
}

export interface SkillCategory {
  name: string;
  description: string;
  skills: string[];
  icon: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  type: 'internship' | 'hackathon' | 'education';
  description: string[];
  tags: string[];
  certificateUrl?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  verifyUrl?: string;
  imageUrl?: string;
  documentUrl?: string;
  skillsLearned: string[];
}

export interface Service {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  icon: string;
}

export interface SocialLinks {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  location: string;
}
