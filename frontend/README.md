# Project Management System - Frontend

A modern, responsive frontend for the Project Management System built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Modern UI**: Built with React 18 and TypeScript
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Component Library**: shadcn/ui components for consistent design
- **Real-time Updates**: WebSocket integration for live updates
- **Performance Monitoring**: Built-in performance tracking
- **Multi-tenant**: Organization-based data isolation
- **Task Management**: Kanban boards, task creation, and assignment
- **Analytics**: Project and task analytics dashboard
- **Advanced Filtering**: Search and filter capabilities

## 🛠️ Tech Stack

- **React 18.3.1** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library
- **Apollo Client** - GraphQL client with caching
- **React Router** - Client-side routing
- **React Hook Form** - Form handling with validation
- **Zod** - Schema validation
- **date-fns** - Date manipulation
- **Lucide React** - Icon library

## 📦 Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## 🏗️ Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── layout/         # Layout components
│   ├── forms/          # Form components
│   ├── monitoring/     # Performance monitoring
│   └── ...
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── pages/              # Page components
├── types/              # TypeScript type definitions
└── main.tsx           # Application entry point
```

### Environment Variables

Create a `.env.local` file:

```env
VITE_GRAPHQL_HTTP_URL=http://localhost:8000/graphql/
VITE_GRAPHQL_WS_URL=ws://localhost:8000/ws/graphql/
VITE_WEBSOCKET_URL=ws://localhost:8000/ws/tasks/
```

## 🎨 UI Components

The project uses shadcn/ui components for consistent design:

- **Forms**: Input, Select, Textarea, DatePicker
- **Navigation**: Sidebar, Breadcrumbs, Tabs
- **Data Display**: Tables, Cards, Badges, Avatars
- **Feedback**: Alerts, Toasts, Dialogs
- **Layout**: Grid, Flex, Spacing utilities

## 🔗 API Integration

### GraphQL

The frontend integrates with the backend GraphQL API:

- **Queries**: Organizations, Projects, Tasks, Comments
- **Mutations**: Create, Update, Delete operations
- **Subscriptions**: Real-time updates via WebSocket

### WebSocket

Real-time features include:

- **Task Updates**: Live task status changes
- **Comments**: Real-time comment updates
- **Notifications**: System notifications
- **Performance**: Connection quality monitoring

## 📱 Responsive Design

The application is fully responsive:

- **Mobile**: Optimized for mobile devices
- **Tablet**: Tablet-friendly layouts
- **Desktop**: Full desktop experience
- **Accessibility**: WCAG 2.1 compliance

## 🚀 Deployment

### Docker

```bash
# Build Docker image
docker build -t project-management-frontend .

# Run container
docker run -p 3000:80 project-management-frontend
```

### Docker Compose

```bash
# Start with docker-compose
docker-compose up -d
```

### Production Build

```bash
# Build for production
npm run build

# Serve with nginx
nginx -s reload
```

## 🔧 Configuration

### Vite Configuration

The project uses Vite for development and building:

- **Hot Module Replacement**: Instant updates during development
- **TypeScript**: Full TypeScript support
- **Path Aliases**: `@/` alias for src directory
- **Build Optimization**: Optimized production builds

### Tailwind Configuration

Custom Tailwind configuration includes:

- **Custom Colors**: Brand colors and semantic colors
- **Custom Spacing**: Consistent spacing scale
- **Custom Typography**: Font families and sizes
- **Custom Animations**: Smooth transitions and animations

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage
```

## 📊 Performance

### Monitoring

Built-in performance monitoring includes:

- **Web Vitals**: Core web vitals tracking
- **API Performance**: Request/response timing
- **WebSocket Performance**: Connection quality
- **Memory Usage**: Memory leak detection

### Optimization

- **Code Splitting**: Automatic code splitting
- **Lazy Loading**: Component lazy loading
- **Image Optimization**: Optimized image loading
- **Bundle Analysis**: Bundle size monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- **Documentation**: Check the project documentation
- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

---

**Built with ❤️ using React, TypeScript, and Tailwind CSS**