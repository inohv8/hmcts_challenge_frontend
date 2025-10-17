# HMCTS Dev Test Frontend

A modern, production-ready frontend application for the HMCTS case management system, built with **Express.js**, **TypeScript**, and **GOV.UK Design System**.

## Project Overview

This application provides a comprehensive web interface for managing caseworker tasks in the HMCTS ecosystem. It integrates with a REST API backend to enable full CRUD operations on tasks, caseworker assignments, and task history tracking.

### Key Features

- **Task Management** - Create, view, edit, and delete tasks
- **Task Assignment** - Assign tasks to caseworkers
- **Status Tracking** - Track task status (Pending, In Progress, Completed)
- **Task History** - View complete audit trail of task changes
- **Form Validation** - Server-side validation with user-friendly error messages
- **GOV.UK Compliance** - Built with GOV.UK Design System components
- **Accessibility** - WCAG 2.1 AA compliant interface
- **Type Safety** - Full TypeScript implementation

## Technology Stack

### Core Technologies

| Technology     | Version | Purpose                   |
| -------------- | ------- | ------------------------- |
| **Node.js**    | ≥18.0.0 | Runtime environment       |
| **TypeScript** | 5.1+    | Type-safe JavaScript      |
| **Express.js** | 4.18+   | Web application framework |
| **Nunjucks**   | 3.2+    | Server-side templating    |

### UI & Styling

| Technology          | Version | Purpose                  |
| ------------------- | ------- | ------------------------ |
| **GOV.UK Frontend** | 4.8.0   | Design system components |
| **SASS/SCSS**       | Latest  | Stylesheet preprocessing |
| **Webpack**         | 5.x     | Asset bundling           |

### Testing

| Technology     | Version | Purpose                |
| -------------- | ------- | ---------------------- |
| **Jest**       | 29+     | Unit testing framework |
| **Supertest**  | Latest  | HTTP assertion testing |
| **CodeceptJS** | 3.5+    | End-to-end testing     |
| **Playwright** | Latest  | Browser automation     |

### Development Tools

| Technology    | Version | Purpose            |
| ------------- | ------- | ------------------ |
| **ESLint**    | Latest  | Code linting       |
| **Prettier**  | Latest  | Code formatting    |
| **Stylelint** | Latest  | SCSS linting       |
| **Nodemon**   | Latest  | Development server |

### API Integration

| Technology            | Purpose                                         |
| --------------------- | ----------------------------------------------- |
| **Axios**             | HTTP client for API requests                    |
| **OpenAPI Generator** | Auto-generated TypeScript SDK from OpenAPI spec |

## Project Structure

```
hmcts-dev-test-frontend/
├── src/
│   ├── main/                      # Application source code
│   │   ├── routes/                # Express route handlers
│   │   │   ├── home.ts            # Home page route
│   │   │   └── tasks.ts           # Task management routes
│   │   ├── services/              # Service layer for API calls
│   │   │   ├── caseworkerService.ts
│   │   │   └── taskService.ts
│   │   ├── views/                 # Nunjucks templates
│   │   │   ├── template.njk       # Base layout
│   │   │   ├── tasks.njk          # Task list page
│   │   │   ├── task-detail.njk    # Task details page
│   │   │   ├── task-form.njk      # Create/edit form
│   │   │   └── task-delete-confirm.njk
│   │   ├── modules/               # Application modules
│   │   │   └── nunjucks/          # Template engine configuration
│   │   ├── assets/                # Frontend assets
│   │   │   ├── js/                # Client-side JavaScript
│   │   │   └── scss/              # Stylesheets
│   │   ├── app.ts                 # Express app configuration
│   │   ├── server.ts              # Server startup
│   │   └── HttpError.ts           # Custom error class
│   └── test/                      # Test suite
│       ├── unit/                  # Unit tests
│       │   ├── caseworkerService.test.ts
│       │   ├── taskService.test.ts
│       │   ├── home.test.ts
│       │   ├── HttpError.test.ts
│       │   └── nunjucks.test.ts
│       ├── routes/                # Route integration tests
│       └── functional/            # End-to-end tests
├── config/                        # Environment configuration
│   ├── default.json
│   ├── dev.json
│   ├── production.json
│   └── test.json
├── sdk/                          # Auto-generated API SDK
│   └── api-sdk/                  # TypeScript API client
├── openapi.json                  # API specification
├── webpack.config.js             # Webpack configuration
├── jest.config.js                # Jest test configuration
├── codecept.conf.ts              # CodeceptJS configuration
└── package.json                  # Dependencies and scripts
```

## Getting Started

### Prerequisites

- **Node.js** ≥18.0.0
- **npm**
- **Backend API** running on `http://localhost:4000`

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Generate Api SDK**

   ```bash
   npm run generate-api-sdk
   ```

3. **Start the development server**

   ```bash
   npm run start:dev
   ```

4. **Access the application**
   - Development: `https://localhost:3100` (with self-signed SSL)

## Testing

### Test Coverage

Current test coverage: **100% on application code** (src/main)

| Category   | Coverage |
| ---------- | -------- |
| Statements | 100%     |
| Branches   | 100%     |
| Functions  | 100%     |
| Lines      | 100%     |

### Running Tests

```bash
# Run all unit tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run route integration tests
npm run test:routes
```

### Test Structure

- **Unit Tests** (`src/test/unit/`) - Service layer and utility function tests
- **Route Tests** (`src/test/routes/`) - HTTP endpoint integration tests
- **Functional Tests** (`src/test/functional/`) - End-to-end user journey tests

## Development

### API SDK Generation

The project uses an auto-generated TypeScript SDK for type-safe API communication.

**To regenerate the SDK after backend API changes:**

```bash
npm run generate-api-sdk
```

This generates TypeScript interfaces and API client classes in `./sdk/api-sdk`.

### Development Workflow

1. **Make changes** to source files in `src/main/`
2. **Write tests** in `src/test/unit/` or `src/test/routes/`
3. **Run tests** to ensure changes work correctly
4. **Lint code** with `npm run lint:fix`
5. **Test in browser** with `npm run start:dev`

### Code Quality

- **TypeScript strict mode** enabled
- **ESLint** enforces code standards
- **Prettier** ensures consistent formatting
- **Stylelint** validates SCSS code
- **100% test coverage** on application logic

## API Integration

### Backend API

The application expects a REST API backend running on `http://localhost:4000`.

### Service Layer

The application uses a service layer pattern to abstract API communication:

- **`taskService.ts`** - Task-related API operations
- **`caseworkerService.ts`** - Caseworker-related API operations

## UI Components

### GOV.UK Design System

All UI components follow the [GOV.UK Design System](https://design-system.service.gov.uk/) standards:

- Form components (text inputs, textareas, radios, date inputs)
- Buttons and links
- Error summaries and validation messages
- Summary lists for data display
- Notification banners
- Back links and breadcrumbs

### Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigation support
- Screen reader compatible
- Semantic HTML structure
- ARIA attributes where appropriate

## Security

- **CSRF Protection** - Token-based CSRF validation
- **Input Validation** - Server-side form validation
- **Error Handling** - Graceful error handling without exposing sensitive information
- **HTTPS** - SSL/TLS support in development

## Troubleshooting

### Common Issues

**Port already in use:**

```bash
# Change port in config/dev.json or kill the process
lsof -ti:3100 | xargs kill -9
```

**Webpack build fails:**

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**SSL certificate errors:**

```bash
# Regenerate SSL certificates for development
./bin/generate-ssl-options.sh
```

## Deployment

### Production Build

```bash
# Build for production
npm run build:prod

# Start production server
NODE_ENV=production npm start
```

### Environment Variables

- `NODE_ENV` - Set to `production` for production builds
- `PORT` - Override default port (default: 3100)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

For issues and questions:

- Open an issue on GitHub
- Contact the development team

---

**Built for HMCTS**
