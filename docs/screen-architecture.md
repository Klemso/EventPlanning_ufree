# Screen Architecture Documentation

## Overview

This document explains the modular architecture implemented for `messageScreen` and `yourPlans` screens. The refactoring transforms large, monolithic screen components into maintainable, testable modules.

## Architecture Principles

- **Services**: Pure functions for API calls and data transformation
- **Hooks**: Stateful logic and side effects management
- **Components**: UI rendering and user interaction
- **Screens**: Simple wrappers that orchestrate components

## Refactored Structure

### **Before Refactoring**
```
app/
├── messaging/
│   └── messageScreen.tsx (826 lines) ❌
└── (tabs)/
    └── yourPlans.tsx (200+ lines) ❌
```

### **After Refactoring**
```
app/
├── messaging/
│   └── messageScreen.tsx (15 lines) ✅
└── (tabs)/
    └── yourPlans.tsx (15 lines) ✅

services/
├── messaging/
│   ├── messageService.ts
│   ├── chatService.ts
│   ├── eventService.ts
│   └── index.ts
└── events/
    ├── eventsService.ts
    ├── transformationService.ts
    └── index.ts

hooks/
├── messaging/
│   ├── useMessageChat.ts
│   ├── useEventData.ts
│   ├── useAuth.ts
│   └── index.ts
└── events/
    ├── useEvents.ts
    └── index.ts

components/
├── messaging/
│   ├── MessageScreenContainer.tsx
│   └── index.ts
└── YourPlans/
    ├── YourPlansContainer.tsx
    └── index.ts
```

## Layer Breakdown

### 1. **Services Layer** (`/services/`)
Handle external API calls and data transformation.
- Pure functions (no side effects)
- Async operations and error handling
- No React dependencies

### 2. **Hooks Layer** (`/hooks/`)
Manage stateful logic and side effects.
- React hooks (useState, useEffect, useCallback)
- State management and business logic coordination
- Reusable across components

### 3. **Components Layer** (`/components/`)
Render UI and handle user interactions.
- UI rendering and user interaction handling
- Hook coordination
- Reusable UI logic

### 4. **Screen Layer** (`/app/`)
Simple wrappers that delegate to container components.
- Minimal code (10-15 lines)
- No business logic
- Route-level components

## Data Flow

### Message Screen Flow
```
messageScreen.tsx → MessageScreenContainer.tsx → useAuth() + useMessageChat() + useEventData() → messageService + chatService + eventService → Backend APIs
```

### YourPlans Screen Flow
```
yourPlans.tsx → YourPlansContainer.tsx → useAuth() + useEvents() → eventsService + transformationService → Backend APIs
```

## Benefits

- **Maintainability**: Small, focused files (20-100 lines each)
- **Testability**: Services and hooks can be tested independently
- **Reusability**: Components are modular and composable
- **Scalability**: Easy to add new features
- **Type Safety**: Clear interfaces between layers
