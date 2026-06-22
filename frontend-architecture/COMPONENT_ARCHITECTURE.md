# Component Architecture

**Based on**: Wireframe analysis + Backend API contract  
**Framework**: React 18+ with TypeScript  
**State Management**: React Context + Custom Hooks  
**Routing**: React Router v6

---

## Component Hierarchy

```
App
├── Layout Components
│   ├── AppLayout
│   ├── AuthLayout
│   └── AdminLayout
│
├── Page Components
│   ├── Auth Pages
│   │   ├── LoginPage
│   │   ├── RegisterPage
│   │   ├── ForgotPasswordPage
│   │   ├── ResetPasswordPage
│   │   └── VerifyEmailPage
│   │
│   ├── Dashboard Pages
│   │   ├── DashboardPage (Project List)
│   │   ├── ProjectDetailPage
│   │   ├── CreateProjectPage
│   │   └── PaperDetailPage
│   │
│   ├── Profile Pages
│   │   ├── ProfilePage
│   │   ├── CreditsPage
│   │   └── UsageHistoryPage
│   │
│   └── Admin Pages
│       ├── AdminDashboardPage
│       ├── ModelPricingPage
│       ├── SystemConfigPage
│       └── UserManagementPage
│
├── Feature Components
│   ├── Project Components
│   │   ├── ProjectCard
│   │   ├── ProjectList
│   │   ├── ProjectForm
│   │   ├── ProjectStats
│   │   └── ProjectActions
│   │
│   ├── Paper Components
│   │   ├── PaperCard
│   │   ├── PaperList
│   │   ├── PaperForm
│   │   ├── PaperScoreDisplay
│   │   ├── PaperAnalysis
│   │   └── BulkUploadModal
│   │
│   ├── Job Components
│   │   ├── JobStatusBadge
│   │   ├── JobList
│   │   ├── JobMonitor
│   │   └── JobActions
│   │
│   └── Credits Components
│       ├── CreditsBalance
│       ├── CreditsHistory
│       └── UsageChart
│
└── Atomic Components
    ├── UI Components
    │   ├── Button
    │   ├── Input
    │   ├── TextArea
    │   ├── Select
    │   ├── Checkbox
    │   ├── Radio
    │   ├── Switch
    │   ├── Badge
    │   ├── Card
    │   ├── Modal
    │   ├── Dropdown
    │   ├── Tooltip
    │   ├── Alert
    │   ├── Toast
    │   ├── Spinner
    │   ├── Progress
    │   ├── Tabs
    │   ├── Table
    │   └── Pagination
    │
    ├── Form Components
    │   ├── FormField
    │   ├── FormError
    │   ├── FormLabel
    │   └── FormGroup
    │
    └── Layout Components
        ├── Container
        ├── Grid
        ├── Stack
        ├── Divider
        └── Spacer
```

---

## 1. Atomic Components

### Button Component

**Variants**: primary, secondary, outline, ghost, danger  
**Sizes**: sm, md, lg  
**States**: default, hover, active, disabled, loading

```typescript
// components/ui/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  children: React.ReactNode;
}
```

### Input Component

**Types**: text, email, password, number, search  
**States**: default, focus, error, disabled  
**Features**: prefix icon, suffix icon, helper text, error message

```typescript
// components/ui/Input.tsx
interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'search';
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}
```

### Card Component

**Variants**: default, bordered, elevated  
**Features**: header, body, footer, hover effect

```typescript
// components/ui/Card.tsx
interface CardProps {
  variant?: 'default' | 'bordered' | 'elevated';
  isHoverable?: boolean;
  onClick?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}
```

---

## 2. Feature Components

### ProjectCard Component

**Purpose**: Display project summary in dashboard  
**Data**: Project name, status, paper count, credits used  
**Actions**: View details, edit, delete

```typescript
// components/features/ProjectCard.tsx
interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    description: string;
    userIdea: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    paperCount: number;
    creditsUsed: number;
    createdAt: string;
  };
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}
```

### PaperScoreDisplay Component

**Purpose**: Show paper scoring results  
**Data**: C1 score, C2 score, research gaps, novelty  
**Visual**: Progress bars, color-coded scores

```typescript
// components/features/PaperScoreDisplay.tsx
interface PaperScoreDisplayProps {
  score: {
    c1_score: number;  // 0-100
    c2_score: number;  // 0-100
    research_gaps: string[];
    candidate_advantage: string;
    user_novelty: string;
  };
}
```

### JobStatusBadge Component

**Purpose**: Display job status with color coding  
**States**: PENDING, PROCESSING, COMPLETED, FAILED, FAILED_NO_CREDITS

```typescript
// components/features/JobStatusBadge.tsx
interface JobStatusBadgeProps {
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'FAILED_NO_CREDITS';
  size?: 'sm' | 'md' | 'lg';
}
```

---

## 3. Page Components

### DashboardPage

**Purpose**: Main landing page after login  
**Sections**:
- Header with user info and credits balance
- Quick stats (total projects, papers, credits used)
- Project list with search and filters
- Create new project button

**API Calls**:
- GET /v1/user-projects/my-projects
- GET /v1/credits/my-balance
- GET /v1/llm-usage/my-usage-credits

### ProjectDetailPage

**Purpose**: View single project with all papers  
**Sections**:
- Project header (name, description, status)
- LLM analysis results (intent, queries)
- Papers list with scores
- Add paper form
- Bulk upload option
- Export to Excel button

**API Calls**:
- GET /v1/user-projects/:projectId
- GET /v1/user-projects/:projectId/papers
- POST /v1/user-projects/:projectId/papers
- GET /v1/user-projects/:projectId/export

### PaperDetailPage

**Purpose**: View detailed paper analysis  
**Sections**:
- Paper metadata (title, authors, year, abstract)
- Scoring breakdown (C1, C2, gaps, novelty)
- Edit paper form
- Delete paper button

**API Calls**:
- GET /v1/papers/:paperId
- PATCH /v1/papers/:paperId
- DELETE /v1/papers/:paperId

---

## 4. Layout Components

### AppLayout

**Purpose**: Main authenticated layout  
**Structure**:
```
┌─────────────────────────────────────┐
│           Header/Navbar             │
│  Logo | Nav Links | User | Credits  │
├─────────────────────────────────────┤
│                                     │
│           Main Content              │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Features**:
- Responsive navigation
- User dropdown menu
- Credits balance display
- Logout functionality

### AuthLayout

**Purpose**: Layout for login/register pages  
**Structure**:
```
┌─────────────────────────────────────┐
│                                     │
│        ┌─────────────────┐          │
│        │                 │          │
│        │   Auth Form     │          │
│        │                 │          │
│        └─────────────────┘          │
│                                     │
└─────────────────────────────────────┘
```

**Features**:
- Centered card layout
- Logo/branding
- Form container
- Background pattern/gradient

---

## 5. State Management

### Context Providers

```typescript
// contexts/AuthContext.tsx
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
}

// contexts/CreditsContext.tsx
interface CreditsContextType {
  balance: number;
  isLoading: boolean;
  refreshBalance: () => Promise<void>;
}

// contexts/ToastContext.tsx
interface ToastContextType {
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}
```

---

## 6. Custom Hooks

```typescript
// hooks/useProjects.ts
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => { /* ... */ };
  const createProject = async (data: CreateProjectData) => { /* ... */ };
  const deleteProject = async (id: string) => { /* ... */ };

  return { projects, isLoading, error, fetchProjects, createProject, deleteProject };
}

// hooks/usePapers.ts
export function usePapers(projectId: string) {
  // Similar structure for papers
}

// hooks/useJobs.ts
export function useJobs() {
  // Poll job status, handle retries
}

// hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  // Debounce for search inputs
}
```

---

## 7. Component States

### Loading States
- **Skeleton loaders** for cards and lists
- **Spinner** for buttons and forms
- **Progress bar** for file uploads

### Empty States
- **No projects**: "Create your first research project"
- **No papers**: "Add papers to analyze"
- **No results**: "No matching results found"

### Error States
- **Network error**: "Connection failed. Please try again."
- **Validation error**: Inline form errors
- **API error**: Toast notification with error message

### Success States
- **Project created**: Toast + redirect to project detail
- **Paper added**: Toast + update list
- **Settings saved**: Toast confirmation

---

## 8. Responsive Behavior

### Mobile (< 768px)
- Single column layout
- Hamburger menu for navigation
- Stacked cards
- Bottom sheet modals
- Touch-friendly buttons (min 44px height)

### Tablet (768px - 1024px)
- Two column layout for cards
- Sidebar navigation
- Modal dialogs
- Larger touch targets

### Desktop (> 1024px)
- Multi-column layouts
- Persistent sidebar
- Hover states
- Keyboard shortcuts
- Tooltips

---

## 9. Accessibility Features

### Keyboard Navigation
- Tab order follows visual flow
- Focus visible on all interactive elements
- Escape closes modals
- Enter submits forms

### Screen Reader Support
- Semantic HTML (nav, main, article, etc.)
- ARIA labels for icons
- ARIA live regions for dynamic content
- Alt text for images

### Color Contrast
- All text meets WCAG AA (4.5:1 minimum)
- Focus indicators clearly visible
- Error states use both color and icons

---

## 10. Performance Optimizations

### Code Splitting
```typescript
// Lazy load pages
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
```

### Memoization
```typescript
// Memoize expensive computations
const sortedProjects = useMemo(() => {
  return projects.sort((a, b) => b.createdAt - a.createdAt);
}, [projects]);

// Memoize callbacks
const handleDelete = useCallback((id: string) => {
  deleteProject(id);
}, [deleteProject]);
```

### Virtual Scrolling
- Use `react-window` for long lists (100+ items)
- Infinite scroll for paper lists

---

## Component File Structure

```
src/
├── components/
│   ├── ui/                    # Atomic components
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.module.css
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Card/
│   │   └── ...
│   │
│   ├── features/              # Feature components
│   │   ├── ProjectCard/
│   │   ├── PaperList/
│   │   └── ...
│   │
│   └── layout/                # Layout components
│       ├── AppLayout/
│       ├── AuthLayout/
│       └── ...
│
├── pages/                     # Page components
│   ├── DashboardPage/
│   ├── ProjectDetailPage/
│   └── ...
│
├── hooks/                     # Custom hooks
│   ├── useProjects.ts
│   ├── usePapers.ts
│   └── ...
│
├── contexts/                  # Context providers
│   ├── AuthContext.tsx
│   ├── CreditsContext.tsx
│   └── ...
│
├── services/                  # API services
│   ├── api.ts
│   ├── auth.service.ts
│   ├── projects.service.ts
│   └── ...
│
├── types/                     # TypeScript types
│   ├── api.types.ts
│   ├── project.types.ts
│   └── ...
│
├── utils/                     # Utility functions
│   ├── formatters.ts
│   ├── validators.ts
│   └── ...
│
└── styles/                    # Global styles
    ├── globals.css
    ├── variables.css
    └── reset.css
```

---

## Next Steps

1. ✅ Design system defined
2. ✅ Component architecture planned
3. ⏭️ Implement atomic components (Button, Input, Card)
4. ⏭️ Build feature components (ProjectCard, PaperList)
5. ⏭️ Create page layouts
6. ⏭️ Integrate with backend APIs
7. ⏭️ Add state management
8. ⏭️ Implement routing
9. ⏭️ Add error handling
10. ⏭️ Performance optimization
