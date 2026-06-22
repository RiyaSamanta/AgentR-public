# 🎨 UI/UX Wireframe & Design Master Guide

**Project**: Literature Review System  
**Framework**: React + Vite + CSS Modules  
**Design Style**: Clean, Academic, Professional, Focus-Oriented  

---

## 🏗️ 1. Global Layout Structure

The application uses a **Persistent Layout** strategy (`AppLayout.tsx`).

```
+---------------------------------------------------------------+
|  HEADER (Sticky)                                              |
|  [Logo] Literature Review System      [Nav] [User Profile]    |
+---------------------------------------------------------------+
|                                                               |
|  MAIN CONTENT AREA (Centered Container, max-width: 1400px)    |
|                                                               |
|  +---------------------------------------------------------+  |
|  |                                                         |  |
|  |  [Page Content Goes Here]                               |  |
|  |                                                         |  |
|  +---------------------------------------------------------+  |
|                                                               |
+---------------------------------------------------------------+
```

### **Navigation Items**
1.  **Dashboard** (Home) - List of all projects
2.  **Projects** (Same as home)
3.  **Credits** - Wallet management
4.  **Profile** - User settings & logout

---

## 📱 2. Page Wireframes

### **2.1 Dashboard (Home) `/`**
**Goal**: View all research projects and start new ones.

```
[Header]
---------------------------------------------------------
[H1] My Research Projects               [+ New Project Button]
[Subtitle] Manage your analysis

[Search Bar 🔍 Search projects...]

+-------------------------------------+  +------------------+
| PROJECT CARD                        |  | PROJECT CARD     |
| [Icon] Machine Learning Survey      |  | [Icon] AI Ethics |
| [Badge: Completed]                  |  | [Badge: Pending] |
|                                     |  |                  |
| Description text truncates here...  |  | Description...   |
|                                     |  |                  |
| [Stats Row: 📄 12 Papers | $ 50]    |  | [Stats Row]      |
|                                     |  |                  |
| [View Details Button]               |  | [View Details]   |
+-------------------------------------+  +------------------+

[Empty State (if no projects)]
 "Create your first project to get started"
---------------------------------------------------------
```

### **2.2 Create Project `/projects/new`**
**Goal**: Simple, focused form to capture research intent.

```
[< Back Button]

+---------------------------------------------------------+
|  [H1] Create New Project                                |
|                                                         |
|  Project Name *                                         |
|  [__________________________________________________]   |
|                                                         |
|  Description *                                          |
|  [__________________________________________________]   |
|                                                         |
|  Research Idea / Problem Statement *                    |
|  [                                                  ]   |
|  [  Describe your research goal here...             ]   |
|  [  (TextArea - 6 rows)                             ]   |
|  [                                                  ]   |
|  (Helper: This will be analyzed by AI)                  |
|                                                         |
|                          [Cancel]  [Create Project >]   |
+---------------------------------------------------------+
```

### **2.3 Project Details `/projects/:id`**
**Goal**: The central hub for a specific research project. Uses a **2-Column Grid**.

```
[header]
[H1] Project Name          [Status Badge]
Description text...        [Edit] [Export]

+---------------------------------------+  +----------------------+
| LEFT COLUMN (Main Content)            |  | RIGHT SIDEBAR        |
|                                       |  |                      |
| [CARD 1: AI Analysis]                 |  | [CARD: Stats]        |
|  Problem: ...                         |  | 📅 Created: Date     |
|  Solution: ...                        |  | ⚡ Status: Active    |
|  Novelty: ...                         |  | 📄 Papers: 15        |
|  Impact: ...                          |  | 💰 Credits: 1200     |
|                                       |  +----------------------+
| [CARD 2: Generated Queries]           |                         |
|  • "Large Language Models bias..."    |  | [CARD: Quick Actions]|
|  • "Transformer architecture..."      |  | [+ Add Paper]        |
|                                       |  | [🔍 Search Online]   |
| [CARD 3: Papers List (Phase 4)]       |  +----------------------+
|  [Search Papers...]                   |                         |
|  +---------------------------------+  |                         |
|  | Paper 1 title           [View]  |  |                         |
|  | Status: Analyzed                |  |                         |
|  +---------------------------------+  |                         |
+---------------------------------------+  +----------------------+
```

### **2.4 Paper Analysis View (Phase 4) `/projects/:pid/papers/:id`**
**Goal**: Deep dive into a single paper's analysis.

```
[< Back to Project]

[H1] Paper Title
Authors, Year • [Link to PDF]

[Tabs Navigation]
[SUMMARY]  [ANALYSIS]  [CHAT]  [RAW METADATA]

+---------------------------------------------------------+
| (Tab Content)                                           |
|                                                         |
|  ## Key Findings                                        |
|  ...                                                    |
|                                                         |
|  ## Methodology                                         |
|  ...                                                    |
|                                                         |
|  ## Research Gap                                        |
|  ...                                                    |
+---------------------------------------------------------+
```

### **2.5 Credits Page (Phase 6) `/credits`**
**Goal**: Manage wallet and view transaction history.

```
[H1] Credits & Billing

+-------------------------+   +---------------------------+
| BALANCE CARD            |   | ADD CREDITS               |
|                         |   |                           |
|  5,000 Credits          |   | [ $10 ] [ $25 ] [ $50 ]   |
|  (~$50.00 USD)          |   |                           |
|                         |   | [Purchase Button]         |
+-------------------------+   +---------------------------+

[H2] Transaction History

| Date       | Type      | Amount    | Details             |
|------------|-----------|-----------|---------------------|
| Oct 12     | Usage     | -50       | Analysis: Paper A   |
| Oct 10     | Purchase  | +5000     | Stripe Payment      |
```

---

## 🚦 3. Critical User Flows

### **Flow A: The "New Researcher" Journey**
1.  **Register** → Create Account
2.  **Dashboard** → Click "New Project"
3.  **Create Project** → Enter "I want to study LLM bias"
4.  **Project Details** → View AI Analysis (Problem/Solution extraction)
5.  **Add Papers** → Upload PDFs
6.  **Wait** → Background job processes papers
7.  **View Results** → See summarized insights

### **Flow B: The "Literature Review" Journey**
1.  **Project Details** → See list of processed papers
2.  **Export** → Click "Export Excel"
3.  **Download** → Get `.xlsx` file with all findings consolidated
4.  **Use** → Write paper using the structured data

---

## 🧩 4. Component Strategy

We use **Atomic Design** principles (`src/components/ui/`):

### **Base Atoms (Already Built)**
-   `Button`: Primary, Secondary, Outline, Danger
-   `Input / Textarea`: Text entry
-   `Card`: Container for all content sections
-   `Badge`: Status indicators (Pending, Completed)
-   `Spinner`: Loading states

### **Feature Molecules (To Build)**
-   `ProjectCard`: Displays project summary
-   `PaperRow`: Displays single paper status
-   `CreditBalance`: Visual credits display
-   `Pagination`: For long lists

### **Layout Organisms**
-   `AppLayout`: Header + Main Container
-   `AuthLayout`: Center-aligned card for login/register

---

## 🎨 5. Visual Language

-   **Primary Color**: Academic Blue (`#3B82F6`) - Trust, Clarity
-   **Status Colors**:
    -   🟢 Completed: Green
    -   🟡 Pending: Yellow
    -   🔵 Processing: Blue
    -   🔴 Failed: Red
-   **Typography**: Inter (Clean sans-serif) - Optimum readability
-   **Spacing**: Generous usage of whitespace (`gap-6`, `p-8`) to prevent information overload.

---

This guide serves as the **SINGLE SOURCE OF TRUTH** for all frontend implementation.
