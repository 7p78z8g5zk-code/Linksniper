# Telegram Movie Bot

## Overview

A multi-service application combining a Telegram bot for movie management with a React web dashboard. The Python bot handles Telegram interactions (searching/adding movies), while a Node.js/Express server provides a status web interface and API. The system uses a PHP API for movie storage operations with JSON file persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens (CSS variables for theming)
- **Animations**: Framer Motion for smooth UI transitions
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Express Server**: Node.js with TypeScript serving both API and static files
- **Telegram Bot**: Python script using python-telegram-bot library with long polling
- **PHP API**: Standalone PHP server for movie CRUD operations
- **Pattern**: Three separate services coordinating through HTTP APIs

### Data Storage
- **Current**: JSON file storage (movies.json) via PHP API
- **Schema Prepared**: Drizzle ORM with PostgreSQL schema defined but not actively used
- **In-Memory Fallback**: MemStorage class for Node.js server

### Authentication
- **Telegram Bot**: Admin-only commands protected by ADMIN_USER_ID environment variable
- **Web Interface**: No authentication (status page only)

### Build System
- **Client**: Vite builds to dist/public
- **Server**: esbuild bundles server code with selective dependency bundling for cold start optimization

## External Dependencies

### Environment Variables Required
- `BOT_TOKEN`: Telegram Bot API token
- `ADMIN_USER_ID`: Authorized Telegram user ID for admin commands
- `PHP_API_URL`: PHP movie API endpoint (default: http://localhost:8000/movies.php)
- `DATABASE_URL`: PostgreSQL connection string (optional, for future use)

### Third-Party Services
- **Telegram Bot API**: Primary user interaction channel
- **Google Fonts**: Inter and Outfit font families

### Key NPM Dependencies
- Express for HTTP server
- Drizzle ORM (PostgreSQL dialect) for database schema
- TanStack React Query for data fetching
- Radix UI for accessible component primitives
- Framer Motion for animations

### Runtime Requirements
- Node.js with TypeScript (tsx runtime)
- Python 3 with python-telegram-bot, requests
- PHP for built-in server