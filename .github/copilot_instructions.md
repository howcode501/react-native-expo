# Huddle Mobile App - Copilot Instructions

This document provides instructions and context for GitHub Copilot to effectively assist in the development of the Huddle mobile application.

## Project Overview

Huddle is a social media mobile application built with React Native and Expo. It allows users to connect, share content, and interact with each other's posts.

### Core Technologies

- **Framework:** React Native with Expo
- **Navigation:** Expo Router
- **State Management:** Redux Toolkit
- **API Communication:** Axios
- **UI Components:** React Native Paper, custom components
- **Language:** TypeScript

### Key Dependencies

- `@expo/router`: File-based routing for React Native apps.
- `@reduxjs/toolkit`: The official, opinionated, batteries-included toolset for efficient Redux development.
- `axios`: Promise-based HTTP client for the browser and Node.js.
- `@gorhom/bottom-sheet`: A performant and customizable bottom sheet component.
- `react-native-reanimated`: React Native's Animated library reimplemented.
- `i18next` & `react-i18next`: Internationalization framework.

## Project Structure

The project is organized into several directories, each with a specific purpose.

- **`app/`**: Contains all the screens and navigation logic, following the Expo Router convention.
  - `(main)/`: Screens for the main authenticated part of the app (e.g., feed, profile).
  - `(registration)/`: Screens for the user registration and login flow.
  - `_layout.tsx`: The root layout of the application.
  - Other files in `app/` are for specific screens like adding posts, questions, etc.

- **`axios/`**: Manages all API-related code.
  - `axios.ts`: The main Axios instance configuration.
  - `endpoints.ts`: Defines all API endpoints.
  - `services/`: Contains functions that make API calls to specific endpoints.
  - `models/`: TypeScript interfaces for API request and response objects.

- **`components/`**: Reusable UI components used throughout the application.
  - Components are generally small and focused on a single responsibility.
  - Examples: `Button.tsx`, `Input.tsx`, `post.tsx`, `question.tsx`.

- **`constants/`**: Global constants like colors, dimensions, and other configuration values.

- **`contexts/`**: React Context providers for managing global state that doesn't fit into Redux.

- **`helpers/`**: Utility functions that can be reused across the application.

- **`hooks/`**: Custom React hooks.

- **`languages/`**: Translation files for internationalization (i18n).

- **`redux/`**: Redux Toolkit setup.
  - `store.ts`: The main Redux store configuration.
  - `slices/`: Redux slices for different parts of the application state (e.g., `authSlice`, `postsSlice`).

- **`services/`**: Contains business logic and services that are not directly related to API calls (e.g., push notification handling).

- **`utils/`**: General utility functions.

## Development Workflow

1.  **Create a new feature branch:** `git checkout -b feature/my-new-feature`
2.  **Implement the feature:**
    - Create new screens in the `app/` directory.
    - Add new components to the `components/` directory.
    - If new API endpoints are needed, add them to `axios/endpoints.ts` and create a new service in `axios/services/`.
    - For new state management, create a new slice in `redux/slices/`.
3.  **Write tests** (if applicable).
4.  **Update documentation** (if applicable).
5.  **Open a pull request.**

## Copilot Guidelines

- **Follow existing patterns:** When adding new features, please follow the existing code style and architectural patterns.
- **Use TypeScript:** The project uses TypeScript. Please provide type-safe code.
- **Component-based approach:** Break down UI into small, reusable components.
- **State management:** Use Redux Toolkit for global state and React Context for more localized state.
- **API calls:** Use the provided Axios instance and services for all API communication.
- **Internationalization:** Use the `i18next` library for all user-facing strings.
- **File Naming:** Use snake_case for file names.
- **Component Naming:** Use PascalCase for component names.

## Detailed Architecture

The application follows a standard React Native architecture with a few key characteristics:

- **UI:** The UI is built using React Native components, with a mix of standard components and custom ones from the `components/` directory. Screens are defined in the `app/` directory.
- **Navigation:** Expo Router is used for navigation. The `app/` directory structure defines the routes. The main part of the app uses a tab-based navigation, as defined in `app/(main)/_layout.tsx`.
- **State Management:** Global application state is managed by Redux Toolkit. The Redux store is configured in `redux/Store.ts`, and the state is broken down into slices in the `redux/slices/` directory.
- **Data Fetching:** API communication is handled by Axios. A pre-configured Axios instance is available in `axios/axios.ts`. Services in `axios/services/` encapsulate the logic for making API calls to specific endpoints.
- **Data Flow:**
    1. A UI component (e.g., a screen in `app/`) dispatches a Redux async thunk action (e.g., `getMe` from `ProfileSlice`).
    2. The async thunk calls a service function from `axios/services/` (e.g., `authService.getMe()`).
    3. The service function makes the API call using Axios.
    4. The async thunk updates the Redux store with the fetched data.
    5. The UI component, subscribed to the Redux store, re-renders with the new data.

## Navigation

The app's navigation is managed by `expo-router`.

- **`app/_layout.tsx`**: The root layout of the app. It sets up global providers.
- **`app/(registration)/`**: Contains screens related to user authentication (login, sign up, etc.).
- **`app/(main)/`**: The main part of the app, accessible after login. It has a bottom tab navigator (`CustomBottomTabBar`) with the following tabs:
    - **Home:** The main feed.
    - **Search:** User and content search.
    - **Network:** Shows user connections.
    - **Notifications:** User notifications.
    - **Profile:** The user's own profile.
- **`app/add_post.tsx`, `app/add_question.tsx`, etc.**: These are modal screens for creating new content.

## State Management (Redux Slices)

The `redux/slices/` directory contains the following slices:

- **`ProfileSlice`**: Manages the current user's profile data (`myInfo`) and the profile data of other users (`profileInfo`).
- **`feedSlice`**: Manages the main content feed.
- **`postsSlice`**: Manages state related to individual posts (e.g., creating, editing, deleting).
- **`SearchSlice`**: Manages search results and search state.
- **`NotificationsSlice`**: Manages user notifications.
- **`SettingsSlice`**: Manages user settings.
- **`NetworkSlice`**: Manages user connections (friends, followers).
- **`FacultySlice`**: Manages data related to faculties/departments.
- **`bottomSheetsSlice`**: Manages the state of various bottom sheets in the app.
- **`imageSlice`**: Manages image upload and manipulation state.

## API Services

The `axios/services/` directory contains services for interacting with the backend API:

- **`authService.ts`**: Handles authentication-related API calls (login, logout, get me).
- **`feedService.ts`**: Fetches data for the main feed.
- **`postsService.ts`**: Handles CRUD operations for posts and questions.
- **`profileService.ts`**: Manages user profile data.
- **`networkService.ts`**: Manages user connections.
- **`notificationsService.ts`**: Fetches and manages notifications.
- **`searchService.ts`**: Handles search-related API calls.
- **`settingsService.ts`**: Manages user settings.
- **`uploadService.ts`**: Handles file uploads.
- **`facultyService.ts`**: Fetches faculty data.
- **`imagesService.ts`**: Manages image-related operations.
- **`tokenSevice.ts`**: Manages API tokens.
- **`pushNotificationService.ts`**: Manages push notification tokens and settings.

## Key Components

The `components/` directory contains many reusable components. Some of the most important ones are:

- **`post.tsx` & `question.tsx`**: Renders a single post or question in the feed.
- **`CustomBottomTabBar.tsx`**: The custom bottom tab bar for the main navigation.
- **`Button.tsx` & `Input.tsx`**: Standard button and text input components.
- **`..._bottom_sheet.tsx`**: Various bottom sheets used for actions like commenting, viewing answers, etc. (e.g., `comments_bottom_sheet.tsx`, `answers_bottom_sheet.tsx`).
- **`app_loader.tsx`**: A global loading indicator.
- **`user-avatar.tsx` & `user-name.tsx`**: Components for consistently displaying user avatars and names.
