# 🎵 Mume - Premium Music Player

Mume is a high-performance, aesthetically pleasing music streaming application built with **React Native (Expo)** and **TypeScript**. It utilizes the JioSaavn API to provide a seamless streaming experience with features like background playback, queue management, and persistent search history.

---

## 🚀 Setup Guide

To get the project running locally, follow these steps:

### Prerequisites
- **Node.js**: v16 or higher
- **Expo Go App**: Installed on your physical device (iOS/Android) OR an Emulator (iOS Simulator/Android Studio)

### Installation
1. **Clone and Navigate**:
   ```bash
   cd music-player
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start Development Server**:
   ```bash
   npm start
   ```
4. **Launch the App**:
   - Scan the **QR Code** with Expo Go (Android) or the Camera (iOS).
   - Press `i` for iOS Simulator or `a` for Android Emulator.

---

## 🏗️ Architecture

The application follows a **Modular Clean Architecture** to ensure maintainability and separation of concerns:

### 1. State Management (Context API + useReducer)
We use a centralized **PlayerContext** to manage the global audio state. 
- **Predictable State**: `useReducer` handles complex playback logic (skip, shuffle, repeat) through clear actions.
- **Global Accessibility**: The persistent MiniPlayer and the Full Player screen are always in sync because they consume the same provider.

### 2. Service-Oriented Layer
- **musicApi**: A dedicated service using `Axios` to handle all external communication. It abstracts the Saavn API complexity away from the UI.
- **storageService**: A persistence layer using `AsyncStorage` to save user settings, favorites, and recent searches locally.

### 3. Navigation (React Navigation v7)
- **Root Stack**: Handles the transition between the main tab interface and the full-screen player modal.
- **Bottom Tabs**: Provides quick access to Home, Search, Favorites, and Settings.

---

## ⚖️ Trade-offs & Decisions

During development, several technical choices were made based on performance and development speed:

| Feature | Choice | Choice Rationale / Trade-off |
| :--- | :--- | :--- |
| **Audio Engine** | `expo-av` | **Choice**: Used for its seamless integration with the Expo ecosystem. <br> **Trade-off**: While missing some advanced native lock-screen features of `react-native-track-player`, it significantly reduced setup complexity for this version. |
| **State** | `Context API` | **Choice**: Avoided Redux/Zustand to keep the bundle size small and logic readable. <br> **Trade-off**: Perfectly suited for this app's size, though Redux would be a better fit if the state became significantly more complex. |
| **Persistence** | `AsyncStorage` | **Choice**: Standard, reliable community-vetted storage for React Native. <br> **Trade-off**: Slower than `MMKV` for large data sets, but more than sufficient for storing song objects and simple user settings. |
| **Styling** | `Vanilla CSS` | **Choice**: Used `StyleSheet.create` for maximum performance and native-feeling interactions. <br> **Trade-off**: More verbose than Tailwind, but offers better control over complex player animations and shadow effects. |

---

## ✨ Features Implemented

- **Modern UI**: Light-mode, premium aesthetics with glassmorphism-inspired components.
- **Dynamic Player**: Real-time progress tracking, 10s skip controls, and high-quality album art extraction.
- **Smart Search**: Real-time results across Songs, Artists, Albums, and Playlists with local search history.
- **Contextual Menus**: Custom-built Artist Options bottom sheet for expanded interactions.
- **Seamless Sync**: A persistent Mini Player that coordinates perfectly with the main player environment.

---

## 📁 Folder Structure

- `src/components`: UI components (MiniPlayer, BottomSheet, etc.)
- `src/screens`: Main screen views (Home, Player, Search)
- `src/context`: Global state logic
- `src/services`: API handlers and Storage logic
- `src/navigation`: App routing setup
- `src/constants`: Theme tokens (Colors, Spacing, Typography)

---

Developed with ❤️ using React Native, TypeScript, and the Saavn API.
