# Agent Guidelines for Laravel + React Video Editor

## Build/Test Commands

- `npm run dev` - Start development server (Laravel + Vite + Queue + Logs)
- `npm run build` - Build for production
- `npm run lint` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier
- `npm run types` - TypeScript type checking
- `composer test` - Run PHP tests (Pest)
- `php artisan test --filter=TestName` - Run single PHP test
- `php artisan pint` - Format PHP code

## Code Style

- **TypeScript**: Strict mode enabled, use explicit types, prefer interfaces over types
- **React**: Functional components with hooks, no prop-types (TypeScript handles this)
- **Imports**: Auto-organized by prettier-plugin-organize-imports, use `@/` for resources/js
- **Formatting**: Prettier with 4-space tabs, 150 char width, single quotes, semicolons
- **CSS**: Tailwind classes, use `cn()` utility from `@/lib/utils` for conditional classes
- **Naming**: PascalCase for components, camelCase for functions/variables, kebab-case for files
- **Error Handling**: Use Laravel's validation and error handling patterns

## Architecture

- Laravel backend with Inertia.js for SPA-like experience
- React frontend in `resources/js/`, components in `components/` subdirectory
- Radix UI + Tailwind for UI components, shadcn/ui patterns
- Path aliases: `@/*` maps to `resources/js/*`
