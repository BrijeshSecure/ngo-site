# Advyat CMS — Multi-Tenant Website Platform

NGO Website + full multi-tenant CMS (Advyat CMS). Two apps in one repo:

- `backend/` — Laravel 12 REST API (PHP 8.2, MySQL, Sanctum auth)
- Root — Next.js 15 + TypeScript public sites & admin dashboards (Tailwind)

## Quick start

### 1. Database (XAMPP MySQL)

Start MySQL from XAMPP Control Panel, then:

```sql
CREATE DATABASE advyat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env   # already configured for MySQL 'advyat'
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --port=8010
```

### 3. Frontend

```bash
npm install
npm run dev   # http://localhost:3000
```

## Logins (seeded)

| Role | Email | Password |
|---|---|---|
| Super admin | admin@advyat.test | password |
| Demo NGO admin | admin@umeed.test | password |

## Viewing tenant sites

- Dev: `http://localhost:3000/?tenant=umeed`
- Subdomain: point `umeed.advyat.local` (or any `slug.<PLATFORM_BASE_DOMAIN>`) at the Next.js server; the `X-Tenant-Host` header is forwarded to Laravel for tenant resolution.
- Preview drafts: `/?tenant=umeed&preview=<token>` — token shown on the admin "Template & Publish" page.

## What's implemented (MVP)

- Sanctum token auth, roles (super_admin / admin / editor), tenant isolation middleware
- Super admin: tenant CRUD, approve/suspend, publish/unpublish, platform stats
- Org registration (pending → approve flow) at `/admin/register`
- Pages + sections builder (add/edit/duplicate/delete/reorder/show-hide, JSON settings, revisions)
- Menus (header/footer, nested items), media library with folders
- Theme & branding settings (colors, fonts, logo, contact, social, SEO, NGO/UPI)
- Module data: blogs, campaigns, volunteers, donation enquiries, events, team
- 4 templates (NGO complete; business/education/general basic blueprints)
- Public renderer: SSR, dynamic SEO meta, sitemap.xml, robots.txt, custom 404
- Volunteer signup, donation enquiry, contact forms → tenant-scoped records
- Tenant cache invalidation on publish/content changes

## API

Base: `http://127.0.0.1:8010/api/v1`

- `POST /auth/login|logout`, `GET /auth/me`, `PUT /auth/profile`
- `GET|POST /tenants/register`, super admin `GET|POST|PUT|DELETE /super/tenants`, `PUT /super/tenants/{id}/status`
- Admin (Bearer + tenant middleware): `/admin/dashboard`, `/admin/tenant`, `/admin/settings/{group}`,
  `/admin/modules`, `/admin/pages` + `/sections`, `/admin/menus`, `/admin/media`, `/admin/users`,
  `/admin/data/{blogs|campaigns|volunteers|donations|events|team}`
- Public: `GET /public/site`, `/public/page/{slug}`, `/public/menus`, `/public/sitemap.xml`,
  `POST /public/volunteer-signup`, `POST /public/donation-request`

## Env vars

- `backend/.env`: `DB_*`, `APP_URL`, `PLATFORM_BASE_DOMAIN` (default `advyat.local`)
- Frontend: `NEXT_PUBLIC_API_URL` (default `http://127.0.0.1:8010/api/v1`)
