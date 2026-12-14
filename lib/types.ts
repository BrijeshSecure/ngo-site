export interface Section {
  id: number;
  page_id: number;
  type: string;
  variant: string;
  settings: Record<string, any>;
  is_visible: boolean;
  sort: number;
}

export interface Page {
  id: number;
  tenant_id: number;
  title: string;
  slug: string;
  status: "draft" | "published";
  sort: number;
  seo: { title?: string; description?: string; image?: string } | null;
  sections_count?: number;
  sections?: Section[];
  revisions?: Revision[];
}

export interface Revision {
  id: number;
  data: { title?: string; seo?: any; sections?: any[] };
  created_at: string;
  author?: { id: number; name: string };
}

export interface MenuItem {
  id: number;
  title: string;
  url: string;
  parent_id: number | null;
  sort: number;
  children?: MenuItem[];
}

export interface Menu {
  id: number;
  name: string;
  location: "header" | "footer";
  items: MenuItem[];
}

export interface MediaItem {
  id: number;
  name: string;
  folder: string;
  path: string;
  mime: string;
  size: number;
  url?: string;
}

export interface Tenant {
  id: number;
  name: string;
  slug: string;
  category: string;
  status: "pending" | "active" | "suspended";
  template: string;
  plan: string;
  published: boolean;
  maintenance_mode: boolean;
  primary_domain?: { domain: string } | null;
  domains?: { id: number; domain: string; type: string; is_primary: boolean; active: boolean; verified: boolean }[];
  users?: { id: number; name: string; email: string; role: string }[];
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface SitePayload {
  tenant: {
    id: number;
    name: string;
    slug: string;
    category: string;
    template: string;
    domain?: string;
    settings: Record<string, Record<string, any>>;
    modules: string[];
  };
  menus: Menu[];
  pages: {
    id: number;
    title: string;
    slug: string;
    seo: any;
    sections: Section[];
  }[];
  campaigns?: any[];
  events?: any[];
  team?: any[];
  blogs?: any[];
}
