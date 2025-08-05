# replit.md

## Overview

G.O.A.T Nation is a sports-focused platform that combines fan engagement with social impact. The application allows users to participate in GOAT (Greatest of All Time) athlete battles through voting, while simultaneously contributing to youth sports programs. The platform features tiered membership subscriptions, real-time voting on athlete matchups, and transparent impact tracking showing how user engagement translates to charitable donations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern React application with full TypeScript support for type safety
- **Vite Build System**: Fast development and optimized production builds with hot module replacement
- **Wouter Router**: Lightweight client-side routing for navigation between landing, home, and subscription pages
- **Shadcn/ui Components**: Comprehensive UI component library built on Radix UI primitives with Tailwind CSS styling
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates for seamless user experience
- **Custom Theme System**: Dark theme with custom CSS variables for brand colors (purple, pink, gold, green gradients)

### Backend Architecture
- **Express.js Server**: RESTful API with middleware for logging, error handling, and request processing
- **TypeScript throughout**: Shared type definitions between frontend and backend via `/shared` directory
- **Replit Authentication**: OpenID Connect integration with Passport.js for user authentication and session management
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple for persistent user sessions
- **Storage Layer**: Abstract storage interface with concrete PostgreSQL implementation using Drizzle ORM

### Database Design
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Schema Organization**: Centralized schema definitions in `/shared/schema.ts` for consistency
- **Core Entities**:
  - Users: Authentication data, subscription tiers, Stripe integration
  - GOATs: Athlete profiles with stats, sports categorization, and performance metrics
  - Battles: Time-limited voting competitions between athletes
  - Votes: User voting records with battle association
  - Impact Programs: Youth sports programs funded by platform revenue
- **Relationships**: Proper foreign key relationships between users, votes, battles, and impact programs

### Authentication & Authorization
- **Replit Auth Integration**: Uses Replit's OpenID Connect for seamless user onboarding
- **Session-based Authentication**: Secure session management with PostgreSQL storage
- **Protected Routes**: Middleware-based route protection for authenticated-only endpoints
- **User Context**: Consistent user state management across frontend and backend

### Payment Processing
- **Stripe Integration**: Full payment processing with webhook support for subscription management
- **Tiered Subscriptions**: Fan ($15), Super ($45), and Legacy ($150) tiers with different voting power
- **React Stripe Elements**: Secure payment form handling with PCI compliance

### Real-time Features
- **Optimistic Updates**: Immediate UI feedback for voting actions with server reconciliation
- **Polling Strategy**: Regular data fetching for battle updates and real-time vote counts
- **Vote Power System**: Subscription tier-based voting multipliers (1x, 2x, 5x)

### UI/UX Architecture
- **Mobile-first Design**: Responsive layouts with breakpoint-specific optimizations
- **Component Composition**: Reusable UI components with consistent styling patterns
- **Toast Notifications**: User feedback system for actions and errors
- **Loading States**: Comprehensive loading indicators and skeleton screens
- **Error Boundaries**: Graceful error handling with user-friendly messages

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Replit Hosting**: Development and production environment with built-in deployment
- **Replit Authentication**: OAuth provider for user management

### Payment & Subscriptions
- **Stripe**: Payment processing, subscription management, and webhook handling
- **Stripe Elements**: Secure payment form components and tokenization

### Frontend Libraries
- **React Query**: Server state management and caching
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide Icons**: Consistent icon library for UI elements

### Development Tools
- **TypeScript**: Type safety across the entire application
- **Vite**: Fast build tooling with optimized development experience
- **ESBuild**: Production bundling for server-side code
- **Drizzle Kit**: Database migration and schema management

### Monitoring & Development
- **Replit Runtime Error Modal**: Development error reporting
- **Express Logging**: Request/response logging with performance metrics
- **TanStack Query DevTools**: Development debugging for data fetching