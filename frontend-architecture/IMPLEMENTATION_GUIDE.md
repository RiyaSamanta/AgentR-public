# Frontend Implementation Guide

**Project**: Literature Review System Frontend  
**Framework**: React 18 + TypeScript + Vite  
**Target**: Production-ready, responsive, accessible

---

## 📋 Table of Contents

1. [Project Setup](#project-setup)
2. [Folder Structure](#folder-structure)
3. [Implementation Roadmap](#implementation-roadmap)
4. [API Integration](#api-integration)
5. [State Management](#state-management)
6. [Routing](#routing)
7. [Error Handling](#error-handling)
8. [Performance](#performance)
9. [Testing](#testing)
10. [Deployment](#deployment)

---

## 1. Project Setup

### Initialize Project

```bash
# Create Vite project with React + TypeScript
npm create vite@latest literature-review-frontend -- --template react-ts

cd literature-review-frontend

# Install dependencies
npm install

# Install additional packages
npm install react-router-dom axios lucide-react
npm install -D @types/node
```

### Environment Variables

Create `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/v1
VITE_APP_NAME=Literature Review System
```

---

## 2. Folder Structure

```
literature-review-frontend/
├── public/
│   └── favicon.ico
│
├── src/
│   ├── components/
│   │   ├── ui/                    # Atomic components
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.module.css
│   │   │   │   └── index.ts
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   ├── Modal/
│   │   │   ├── Spinner/
│   │   │   └── ...
│   │   │
│   │   ├── features/              # Feature components
│   │   │   ├── ProjectCard/
│   │   │   ├── PaperList/
│   │   │   ├── CreditsBalance/
│   │   │   └── ...
│   │   │
│   │   └── layout/                # Layout components
│   │       ├── AppLayout/
│   │       ├── AuthLayout/
│   │       ├── Navbar/
│   │       └── Sidebar/
│   │
│   ├── pages/                     # Page components
│   │   ├── DashboardPage/
│   │   ├── ProjectDetailPage/
│   │   ├── LoginPage/
│   │   └── ...
│   │
│   ├── hooks/                     # Custom hooks
│   │   ├── useProjects.ts
│   │   ├── usePapers.ts
│   │   ├── useJobs.ts
│   │   ├── useCredits.ts
│   │   ├── useDebounce.ts
│   │   └── ...
│   │
│   ├── contexts/                  # React contexts
│   │   ├── AuthContext.tsx
│   │   ├── CreditsContext.tsx
│   │   ├── ToastContext.tsx
│   │   └── ...
│   │
│   ├── services/                  # API services
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── projects.service.ts
│   │   ├── papers.service.ts
│   │   ├── jobs.service.ts
│   │   └── ...
│   │
│   ├── types/                     # TypeScript types
│   │   ├── api.types.ts
│   │   ├── project.types.ts
│   │   ├── paper.types.ts
│   │   ├── user.types.ts
│   │   └── ...
│   │
│   ├── utils/                     # Utility functions
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── constants.ts
│   │   └── ...
│   │
│   ├── styles/                    # Global styles
│   │   ├── globals.css
│   │   ├── variables.css
│   │   ├── reset.css
│   │   └── ...
│   │
│   ├── App.tsx                    # Main app component
│   ├── main.tsx                   # Entry point
│   └── vite-env.d.ts
│
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 3. Implementation Roadmap

### Phase 1: Foundation (Week 1)

**Goal**: Set up project structure and design system

- [x] Initialize Vite project
- [x] Set up folder structure
- [x] Create design system (CSS variables)
- [x] Implement atomic components (Button, Input, Card)
- [x] Set up routing (React Router)
- [x] Create layout components

**Deliverables**:
- ✅ Design system documented
- ✅ 10+ atomic components
- ✅ Layout system working
- ✅ Routing configured

### Phase 2: Authentication (Week 2)

**Goal**: Implement complete auth flow

- [ ] Create auth service
- [ ] Implement login page
- [ ] Implement register page
- [ ] Implement forgot/reset password
- [ ] Create auth context
- [ ] Add protected routes
- [ ] Handle token refresh

**API Endpoints Used**:
- POST /v1/auth/register
- POST /v1/auth/login
- POST /v1/auth/forgot-password
- POST /v1/auth/reset-password
- POST /v1/auth/refresh
- GET /v1/auth/profile

### Phase 3: Dashboard & Projects (Week 3)

**Goal**: Core project management features

- [ ] Create dashboard page
- [ ] Implement project list
- [ ] Create project form
- [ ] Project detail page
- [ ] Edit/delete projects
- [ ] Export to Excel

**API Endpoints Used**:
- GET /v1/user-projects/my-projects
- POST /v1/user-projects/create-project
- GET /v1/user-projects/:projectId
- PATCH /v1/user-projects/:id
- DELETE /v1/user-projects/:id
- GET /v1/user-projects/:projectId/export

### Phase 4: Papers Management (Week 4)

**Goal**: Paper analysis features

- [ ] Paper list component
- [ ] Add paper form
- [ ] Bulk upload CSV
- [ ] Paper detail page
- [ ] Score visualization
- [ ] Edit/delete papers

**API Endpoints Used**:
- POST /v1/user-projects/:projectId/papers
- GET /v1/user-projects/:projectId/papers
- POST /v1/user-projects/:projectId/papers/bulk-upload
- GET /v1/papers/:paperId
- PATCH /v1/papers/:paperId
- DELETE /v1/papers/:paperId

### Phase 5: Background Jobs (Week 5)

**Goal**: Job monitoring and retry

- [ ] Job status display
- [ ] Job list component
- [ ] Auto-refresh jobs
- [ ] Retry failed jobs
- [ ] Job notifications

**API Endpoints Used**:
- GET /v1/jobs
- POST /v1/jobs/:jobId/resume
- POST /v1/jobs/resume-all

### Phase 6: Credits & Usage (Week 6)

**Goal**: Credits management

- [ ] Credits balance display
- [ ] Usage history
- [ ] Usage charts
- [ ] Transaction history

**API Endpoints Used**:
- GET /v1/credits/my-balance
- GET /v1/llm-usage/my-usage-credits
- GET /v1/llm-usage/project-credits/:projectId
- GET /v1/llm-usage/wallet-transaction-history

### Phase 7: Admin Panel (Week 7)

**Goal**: Admin features (if admin user)

- [ ] Admin dashboard
- [ ] Model pricing management
- [ ] System configuration
- [ ] User credits management

**API Endpoints Used**:
- GET /v1/admin/model-pricing
- POST /v1/admin/model-pricing
- GET /v1/admin/system-config
- POST /v1/admin/credits/recharge

### Phase 8: Polish & Testing (Week 8)

**Goal**: Production readiness

- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Responsive design
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Unit tests
- [ ] E2E tests

---

## 4. API Integration

### API Service Pattern

```typescript
// services/[feature].service.ts
export class FeatureService {
  static async getItems(): Promise<Item[]> {
    try {
      const response = await api.get<ApiResponse<{ items: Item[] }>>('/endpoint');
      return response.data.data.items;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
}
```

### Custom Hook Pattern

```typescript
// hooks/useFeature.ts
export function useFeature() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await FeatureService.getItems();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { items, isLoading, error, fetchItems };
}
```

---

## 5. State Management

### Global State (Context)

```typescript
// contexts/AuthContext.tsx
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('accessToken');
    if (token) {
      fetchUserProfile();
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    // Login logic
  };

  const logout = async () => {
    // Logout logic
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Local State (Hooks)

Use `useState` for component-specific state  
Use `useReducer` for complex state logic  
Use `useMemo` for expensive computations  
Use `useCallback` for stable function references

---

## 6. Routing

```typescript
// App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/projects/new" element={<CreateProjectPage />} />
          <Route path="/papers/:id" element={<PaperDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/credits" element={<CreditsPage />} />
        </Route>

        {/* Admin routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/pricing" element={<ModelPricingPage />} />
          <Route path="/admin/config" element={<SystemConfigPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 7. Error Handling

### Global Error Boundary

```typescript
// components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component<Props, State> {
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log to error tracking service (e.g., Sentry)
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

### API Error Handling

```typescript
// All API errors are caught and displayed via Toast
try {
  await createProject(data);
  showToast('Project created successfully', 'success');
} catch (error) {
  showToast(error.message, 'error');
}
```

---

## 8. Performance

### Code Splitting

```typescript
// Lazy load pages
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));

// Wrap in Suspense
<Suspense fallback={<Spinner />}>
  <DashboardPage />
</Suspense>
```

### Memoization

```typescript
// Memoize expensive computations
const filteredProjects = useMemo(() => {
  return projects.filter(p => p.name.includes(searchQuery));
}, [projects, searchQuery]);

// Memoize callbacks
const handleDelete = useCallback((id: string) => {
  deleteProject(id);
}, [deleteProject]);
```

### Virtual Scrolling

```typescript
// For long lists (100+ items)
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={papers.length}
  itemSize={100}
>
  {({ index, style }) => (
    <div style={style}>
      <PaperCard paper={papers[index]} />
    </div>
  )}
</FixedSizeList>
```

---

## 9. Testing

### Unit Tests (Vitest)

```typescript
// Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading spinner when isLoading', () => {
    render(<Button isLoading>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### E2E Tests (Playwright)

```typescript
// e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test('user can login', async ({ page }) => {
  await page.goto('/login');
  
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'Test123!');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL('/');
  await expect(page.locator('h1')).toContainText('My Research Projects');
});
```

---

## 10. Deployment

### Build for Production

```bash
# Build
npm run build

# Preview build
npm run preview
```

### Environment Variables

```env
# Production
VITE_API_BASE_URL=https://api.yourdomain.com/v1
```

### Hosting Options

1. **Vercel** (Recommended)
   - Zero config deployment
   - Automatic HTTPS
   - Edge network

2. **Netlify**
   - Easy setup
   - Form handling
   - Serverless functions

3. **AWS S3 + CloudFront**
   - Full control
   - Scalable
   - Cost-effective

---

## Quick Start Commands

```bash
# Development
npm run dev

# Build
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run E2E tests
npm run test:e2e

# Lint
npm run lint

# Format
npm run format
```

---

## Next Steps

1. ✅ Review design system
2. ✅ Review component architecture
3. ✅ Review sample code
4. ⏭️ Initialize project with Vite
5. ⏭️ Implement atomic components
6. ⏭️ Build authentication flow
7. ⏭️ Implement dashboard
8. ⏭️ Add project management
9. ⏭️ Integrate paper analysis
10. ⏭️ Deploy to production

---

**All code follows the backend API contract strictly. No assumptions made about backend changes.**
