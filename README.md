
# UCverse

UCverse is a university merchandise e-commerce
platform designed for students, customers and
university administrators.

## Project Structure

- web/ - React web application
- backend/ - Backend API and business logic
- mobile/ - Planned mobile application

## Web Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Shadcn UI
- Firebase Authentication
- React Router
- React Hook Form
- Zod
- Lucide React

## Prerequisites

- Git
- Node.js
- npm
- Visual Studio Code
- Firebase project configuration

Use the same Node.js version as the development
environment.

## Getting Started

1. Clone the GitHub repository.
2. Navigate to the web directory.
3. Run npm ci.
4. Copy .env.example to .env.
5. Configure the Firebase environment variables.
6. Run npm run dev.
7. Open http://localhost:5173.

## Available Commands

npm ci          - Install locked dependencies
npm run dev     - Start development server
npm run build   - Create production build
npm run lint    - Check source code
npm run preview - Preview production build

## Development Workflow

Before making changes:

git pull --ff-only origin main

After making changes:

git add .
git commit -m "Describe your changes"
git push origin main

## Development Status

- Web UI: Implemented, pending final testing
- Firebase Authentication: Integration available
- Backend integration: In progress
- Database integration: Pending completion
- Mobile application: Planned
- Payment integration: Pending

## Security

Never commit environment files, database
credentials, service account credentials or
private keys to the repository.

Use .env.example as the environment configuration
template.

## Current Limitations

The web prototype uses demonstration data and
browser-local storage for several features.

Actual orders, payments, inventory management
and student verification require backend
integration.
