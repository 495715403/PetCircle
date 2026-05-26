# PetCircle — React Native (Expo) App

Built with Expo + TypeScript. iOS + Android from one codebase.

## Tech Stack
- **Framework**: Expo SDK 52, React Native
- **Navigation**: @react-navigation (bottom-tabs + native-stack)
- **Storage**: expo-secure-store (JWT token)
- **HTTP**: fetch (built-in)
- **Images**: expo-image-picker (upload), Image (display)
- **Camera**: expo-camera (QR scan)

## Architecture

```
App.tsx → AuthContext → TabNavigator / AuthStack
  ├── Home (pet list, detail, edit)
  ├── Messages (notifications)
  ├── Scan (QR scanner)  
  ├── Discover (timeline, community, breeds)
  └── Profile (me, settings, seller)
         └── Health (dashboard, trend, timeline)
```

## Conventions
- TypeScript strict mode
- Functional components + hooks
- Async/await for all API calls
- Screens under src/screens/, reusable components under src/components/
- Auth state via React Context
- All strings in English
- Backend API: shared with chongxin Express server
