# SFS (ERP Client)

An Angular-based ERP client application built using Angular CLI version **18.2.1**.

---

##  Setup

1. Clone the repository
2. Run `npm install`
3. Run `npm run start`
4. Open `http://localhost:4200/` in your browser

---

## Available NPM Scripts

| Command                           | Description                                |
|----------------------------------|--------------------------------------------|
| `npm run start`                  | Start development server                   |
| `npm run build`                  | Build the project                          |
| `npm run prettier`               | Format the code using Prettier             |
| `npm run lint`                   | Check code formatting issues               |
| `npm run app-version`           | Update version in `version.js`             |
| `npm run release`                | Create a release and update changelog      |
| `npm run test:unit`             | Run unit tests                             |
| `npm run test:unit:coverage`    | Unit tests with coverage report            |
| `npm run test:unit:watch`       | Run unit tests in watch mode               |
| `npm run test:integration`      | Run integration tests                      |
| `npm run test:integration:coverage` | Integration tests with coverage report |
| `npm run test:integration:watch`| Run integration tests in watch mode        |
| `npm run test:e2e`              | Run end-to-end tests (if configured)       |

---

##  Pre-Pull Request Checklist

Before creating a PR, make sure to:

- [ ] Format your code with: `npm run prettier`
- [ ] Run unit tests: `npm run test:unit`
- [ ] Run integration tests: `npm run test:integration`
- [ ] Optional: Run e2e tests: `npm run test:e2e`
- [ ] Ensure new changes are fully tested with proper coverage

---

##  Code Generation

Use Angular CLI to generate code:

```bash
ng generate component component-name
