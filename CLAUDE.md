# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start                # ng serve — dev server at http://localhost:4200/
npm run build             # ng build (production)
npm test                  # ng test --watch=false (Karma + Jasmine, single run)
npm run test:watch        # ng test (watch mode)
npm run test:ci           # ng test --watch=false --browsers=ChromeHeadless
npm run test:coverage     # ng test with coverage report -> coverage/hospital-management-system
```

To run a single spec file, use Karma's `--include` or temporarily focus tests with `fdescribe`/`fit` — there is no built-in Angular CLI flag to target one spec file by path.

Coverage thresholds are enforced at 80% (statements/branches/functions/lines) in `karma.conf.js`.

There is no lint script configured in `package.json`.

## Architecture

This is an Angular 19 standalone-components app (no NgModules) for hospital management, using the router with `HashLocationStrategy`. Styling is TailwindCSS + DaisyUI (themes: `dracula` dark / `corporate` light, set in `environment.ts`).

### Feature-module layout

Code under `src/app/` is organized by domain feature, each following the same internal shape:

```
<feature>/
  components/   # dumb/presentational + modal components, one subfolder per component
  interfaces/    # TypeScript DTOs/interfaces for that feature's API contracts
  pages/         # routed page components
  service/       # Angular services (HttpClient calls to the backend, providedIn: 'root')
  <feature>.routes.ts   # lazy-loaded Routes, default-exported
```

Features: `admin`, `appointments`, `auth`, `dashboard`, `doctors`, `interment`, `patients`, plus `shared/` (cross-feature components, interceptors, interfaces, utils) and `guards/`.

### Routing

- Top-level routes are in `src/app/app.routes.ts`. Feature routes are lazy-loaded via `loadChildren` (route files default-export a `Routes` array) or `loadComponent` for single pages (see `src/app/admin/admin.routes.ts`).
- `/auth` is public and guarded by `authGuard` (`src/app/auth/guards/not-autheticated-auth.guard.ts`), which blocks *authenticated* users from re-entering.
- Everything under the root path is guarded by `IsAdmissionGuard` (`src/app/auth/guards/not-autheticated.guard.ts`), which requires authentication.
- `/appointments/patient` is a standalone public route for patients requesting an appointment (no admin/doctor auth).
- The root `''` path redirects to `/patients`; `/admin` nests `doctors`, `patients`, `interments`, `appointments` as child routes.

### Auth

- JWT stored in `localStorage` under the key from `environment.localStorage` (`tokenAccess`). `ServiceAuth` (`src/app/auth/service/auth.service.ts`) decodes the JWT payload client-side (base64) to read `role`/`id` — there is no server round-trip to validate the session.
- Roles are `ADMIN`, `DOCTOR`, `PATIENT`. `IsAuthenticated()` only treats `ADMIN`/`DOCTOR` as authenticated (patients don't get an authenticated session in the admin app).
- `authInterceptor` (`src/app/shared/interceptors/auth-request.interceptor.ts`) attaches `Authorization: Bearer <token>` to every outgoing HTTP request; it's registered globally in `app.config.ts` via `provideHttpClient(withInterceptors([authInterceptor]))`.

### API & real-time

- REST base URL and other config live in `src/environments/environment.ts` (prod) and `environment.development.ts` (dev) — both currently point `url_project` at the same deployed backend (`.../api/v1`). Services import `environment.development.ts` directly rather than the environment-swapped alias.
- Real-time appointment updates use `socket.io-client`. `ServiceAppointments` (`src/app/appointments/service/appointments-service.service.ts`) opens a socket connection and exposes state via Angular `signal`s (`appointmentsWebSocket`, `newAppointmentPatient`, `socketError`), listening for events like `getAppointments`, `createdAppointments`, `updatedAppointmentStatusInProgress`.

### Services / data patterns

- Services are `@Injectable({ providedIn: 'root' })` classes using `inject()` (not constructor injection).
- Some services (e.g. `PatientsService`) memoize GET responses in an in-memory `Map` keyed by query params (page/sort/order) to avoid refetching.
- Pagination uses `environment.limit` as the default page size.

### Testing conventions (see `docs/testing/README.md`)

- Spec files sit next to the file under test (`*.spec.ts`), using `describe`/`it`.
- Mock dependencies with `jasmine.createSpyObj`/`spyOn`; don't hit real HTTP or WebSocket connections — use `HttpTestingController` (`provideHttpClientTesting`) for HTTP and stub components/services for sockets.
- Component tests that render a heavy child (e.g. a modal) commonly override it with a lightweight standalone stub component via `TestBed.overrideComponent(..., { remove: { imports: [...] }, add: { imports: [StubComponent] } })` rather than rendering the real thing.
- Shared test helpers belong in `src/testing/`.
