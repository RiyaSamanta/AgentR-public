# Design System - Literature Review System

**Version**: 1.0.0  
**Target Users**: Researchers, Students, Academicians, Industry Professionals  
**Design Philosophy**: Professional, Minimal, Academic, Accessible

---

## 1. Color System

### Primary Colors
```css
:root {
  /* Primary - Academic Blue */
  --color-primary-50: #EFF6FF;
  --color-primary-100: #DBEAFE;
  --color-primary-200: #BFDBFE;
  --color-primary-300: #93C5FD;
  --color-primary-400: #60A5FA;
  --color-primary-500: #3B82F6;  /* Main primary */
  --color-primary-600: #2563EB;
  --color-primary-700: #1D4ED8;
  --color-primary-800: #1E40AF;
  --color-primary-900: #1E3A8A;

  /* Secondary - Professional Indigo */
  --color-secondary-50: #EEF2FF;
  --color-secondary-100: #E0E7FF;
  --color-secondary-200: #C7D2FE;
  --color-secondary-300: #A5B4FC;
  --color-secondary-400: #818CF8;
  --color-secondary-500: #6366F1;  /* Main secondary */
  --color-secondary-600: #4F46E5;
  --color-secondary-700: #4338CA;
  --color-secondary-800: #3730A3;
  --color-secondary-900: #312E81;
}
```

### Neutral Colors
```css
:root {
  /* Grayscale */
  --color-gray-50: #F9FAFB;
  --color-gray-100: #F3F4F6;
  --color-gray-200: #E5E7EB;
  --color-gray-300: #D1D5DB;
  --color-gray-400: #9CA3AF;
  --color-gray-500: #6B7280;
  --color-gray-600: #4B5563;
  --color-gray-700: #374151;
  --color-gray-800: #1F2937;
  --color-gray-900: #111827;

  /* Semantic Colors */
  --color-white: #FFFFFF;
  --color-black: #000000;
}
```

### Semantic Colors
```css
:root {
  /* Success - Green */
  --color-success-50: #F0FDF4;
  --color-success-500: #22C55E;
  --color-success-600: #16A34A;
  --color-success-700: #15803D;

  /* Warning - Amber */
  --color-warning-50: #FFFBEB;
  --color-warning-500: #F59E0B;
  --color-warning-600: #D97706;
  --color-warning-700: #B45309;

  /* Error - Red */
  --color-error-50: #FEF2F2;
  --color-error-500: #EF4444;
  --color-error-600: #DC2626;
  --color-error-700: #B91C1C;

  /* Info - Blue */
  --color-info-50: #EFF6FF;
  --color-info-500: #3B82F6;
  --color-info-600: #2563EB;
  --color-info-700: #1D4ED8;
}
```

### Background Colors
```css
:root {
  --bg-primary: var(--color-white);
  --bg-secondary: var(--color-gray-50);
  --bg-tertiary: var(--color-gray-100);
  --bg-dark: var(--color-gray-900);
  --bg-overlay: rgba(0, 0, 0, 0.5);
}
```

### Text Colors
```css
:root {
  --text-primary: var(--color-gray-900);
  --text-secondary: var(--color-gray-600);
  --text-tertiary: var(--color-gray-500);
  --text-disabled: var(--color-gray-400);
  --text-inverse: var(--color-white);
  --text-link: var(--color-primary-600);
  --text-link-hover: var(--color-primary-700);
}
```

---

## 2. Typography

### Font Family
```css
:root {
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 
               'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 
               'Droid Sans', 'Helvetica Neue', sans-serif;
  --font-mono: 'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace;
}
```

### Font Sizes
```css
:root {
  /* Font Sizes */
  --text-xs: 0.75rem;      /* 12px */
  --text-sm: 0.875rem;     /* 14px */
  --text-base: 1rem;       /* 16px */
  --text-lg: 1.125rem;     /* 18px */
  --text-xl: 1.25rem;      /* 20px */
  --text-2xl: 1.5rem;      /* 24px */
  --text-3xl: 1.875rem;    /* 30px */
  --text-4xl: 2.25rem;     /* 36px */
  --text-5xl: 3rem;        /* 48px */
}
```

### Font Weights
```css
:root {
  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}
```

### Line Heights
```css
:root {
  --leading-none: 1;
  --leading-tight: 1.25;
  --leading-snug: 1.375;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;
  --leading-loose: 2;
}
```

### Heading Scale
```css
h1 {
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  color: var(--text-primary);
}

h2 {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  color: var(--text-primary);
}

h3 {
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-snug);
  color: var(--text-primary);
}

h4 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-snug);
  color: var(--text-primary);
}

h5 {
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  line-height: var(--leading-normal);
  color: var(--text-primary);
}

h6 {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  line-height: var(--leading-normal);
  color: var(--text-secondary);
}
```

---

## 3. Spacing System

### Base Unit: 4px (0.25rem)

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
  --space-24: 6rem;     /* 96px */
}
```

---

## 4. Border Radius

```css
:root {
  --radius-none: 0;
  --radius-sm: 0.125rem;   /* 2px */
  --radius-base: 0.25rem;  /* 4px */
  --radius-md: 0.375rem;   /* 6px */
  --radius-lg: 0.5rem;     /* 8px */
  --radius-xl: 0.75rem;    /* 12px */
  --radius-2xl: 1rem;      /* 16px */
  --radius-full: 9999px;
}
```

---

## 5. Shadows

```css
:root {
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-base: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 
                 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 
               0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 
               0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 
               0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  --shadow-inner: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
}
```

---

## 6. Transitions

```css
:root {
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slower: 500ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 7. Z-Index Scale

```css
:root {
  --z-base: 0;
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
  --z-notification: 1080;
}
```

---

## 8. Breakpoints

```css
:root {
  --breakpoint-sm: 640px;   /* Mobile landscape */
  --breakpoint-md: 768px;   /* Tablet */
  --breakpoint-lg: 1024px;  /* Desktop */
  --breakpoint-xl: 1280px;  /* Large desktop */
  --breakpoint-2xl: 1536px; /* Extra large */
}
```

### Media Queries
```css
/* Mobile first approach */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

---

## 9. Component Tokens

### Buttons
```css
:root {
  /* Button Heights */
  --btn-height-sm: 2rem;      /* 32px */
  --btn-height-md: 2.5rem;    /* 40px */
  --btn-height-lg: 3rem;      /* 48px */

  /* Button Padding */
  --btn-padding-x-sm: var(--space-3);
  --btn-padding-x-md: var(--space-4);
  --btn-padding-x-lg: var(--space-6);

  /* Button Border Radius */
  --btn-radius: var(--radius-md);
}
```

### Inputs
```css
:root {
  /* Input Heights */
  --input-height-sm: 2rem;     /* 32px */
  --input-height-md: 2.5rem;   /* 40px */
  --input-height-lg: 3rem;     /* 48px */

  /* Input Padding */
  --input-padding-x: var(--space-3);
  --input-padding-y: var(--space-2);

  /* Input Border */
  --input-border-width: 1px;
  --input-border-color: var(--color-gray-300);
  --input-border-color-focus: var(--color-primary-500);
  --input-border-color-error: var(--color-error-500);

  /* Input Border Radius */
  --input-radius: var(--radius-md);
}
```

### Cards
```css
:root {
  --card-padding: var(--space-6);
  --card-radius: var(--radius-lg);
  --card-shadow: var(--shadow-base);
  --card-shadow-hover: var(--shadow-md);
  --card-border-color: var(--color-gray-200);
}
```

---

## 10. Accessibility

### Focus States
```css
:root {
  --focus-ring-width: 2px;
  --focus-ring-offset: 2px;
  --focus-ring-color: var(--color-primary-500);
}

*:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring-color);
  outline-offset: var(--focus-ring-offset);
}
```

### WCAG Contrast Ratios
- **Normal text**: Minimum 4.5:1
- **Large text (18px+)**: Minimum 3:1
- **UI components**: Minimum 3:1

All color combinations in this system meet WCAG AA standards.

---

## 11. Grid System

```css
:root {
  --container-max-width: 1280px;
  --container-padding: var(--space-4);
  
  --grid-columns: 12;
  --grid-gap: var(--space-4);
}

.container {
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0 var(--container-padding);
}

@media (min-width: 768px) {
  :root {
    --container-padding: var(--space-6);
    --grid-gap: var(--space-6);
  }
}
```

---

## 12. Icon System

**Icon Library**: Lucide React (https://lucide.dev/)

**Sizes**:
```css
:root {
  --icon-xs: 1rem;    /* 16px */
  --icon-sm: 1.25rem; /* 20px */
  --icon-md: 1.5rem;  /* 24px */
  --icon-lg: 2rem;    /* 32px */
  --icon-xl: 2.5rem;  /* 40px */
}
```

---

## Design Principles

1. **Consistency**: Use design tokens, never hardcoded values
2. **Accessibility**: WCAG AA compliant, keyboard navigable
3. **Responsiveness**: Mobile-first, fluid typography
4. **Performance**: Minimal CSS, reusable components
5. **Clarity**: Clear visual hierarchy, readable typography
6. **Professional**: Academic aesthetic, minimal distractions

---

## Usage Example

```css
/* ✅ Good - Using tokens */
.button {
  background-color: var(--color-primary-500);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--btn-radius);
  transition: var(--transition-base);
}

/* ❌ Bad - Hardcoded values */
.button {
  background-color: #3B82F6;
  padding: 8px 16px;
  border-radius: 6px;
  transition: 200ms;
}
```
