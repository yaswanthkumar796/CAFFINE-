# CAFFINE

A full-stack coffee shop mobile and web application built with **pure JavaScript**, **React Native (Expo)** for the frontend, and **Node.js + Express + MongoDB** for the backend.

## Features

- **Full Menu View** – Displays coffee items with images, categories, prices, and stock status from MongoDB.
- **Surprise Me** – Fetches a random in-stock coffee item from the backend API.
- **Backend REST API** – Built with Express.js and Mongoose, supporting menu retrieval, random item selection, and bulk menu seeding.
- **Environment Configuration** – Database URI and server port configured via `Backend/.env`.

## Tech Stack

### Frontend
- **Language:** Pure JavaScript (ES6+ / JSX)
- **Framework:** React Native `0.76.9` with Expo `~52.0.0`
- **Navigation & UI:** `@react-navigation/native`, `@react-navigation/native-stack`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `expo-image`, `expo-asset`, `expo-status-bar`
- **Networking:** `fetch` / `axios`

### Backend
- **Runtime:** Node.js
- **Framework:** Express `^5.1.0`
- **Database & ODM:** MongoDB with Mongoose `^8.19.3`
- **Middleware & Config:** `cors`, `dotenv`

## Project Structure

```text
caffine/
├── App.js                      # Root application component (Full Menu & Surprise Me)
├── app.json                    # Expo configuration for CAFFINE
├── eas.json                    # EAS Build configuration
├── eslint.config.js            # Expo ESLint flat config
├── jsconfig.json               # Path alias configuration (@/* -> ./*)
├── package.json                # Frontend dependencies and scripts
├── assets/images/              # App icons, splash screen, and logos
├── components/                 # Reusable UI components (.jsx)
│   └── ui/                     # Platform-specific icon and collapsible UI components
├── constants/theme.js          # Light/dark color palettes and font definitions
├── hooks/                      # Theme and color-scheme hooks (.js)
├── src/screens/HomeScreen.js   # Alternative 2-column grid menu screen using axios
└── Backend/
    ├── .env                    # Environment variables (MONGO_URI, PORT)
    ├── package.json            # Backend dependencies
    ├── seed.js                 # Database seeder script
    └── server.js               # Express API server
```

## Setup & Run Instructions

### 1. Backend Setup

```bash
cd Backend
npm install
```

Configure `Backend/.env` with your MongoDB connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/caffine_db?retryWrites=true&w=majority
PORT=3000
```

(Optional) Seed initial menu items:

```bash
node seed.js
```

Start the backend server:

```bash
node server.js
```

### 2. Frontend Setup

From the project root:

```bash
npm install
npm start
```

Additional platform commands:
- `npm run android` – Run on Android
- `npm run ios` – Run on iOS
- `npm run web` – Run in web browser

> **Note:** If testing on a physical device, update `API_BASE` in `App.js` (and URLs in `src/screens/HomeScreen.js`) from `http://localhost:3000` to your computer's local network IP address.

## API Endpoints

| Method | Endpoint       | Description                         |
| ------ | -------------- | ----------------------------------- |
| `GET`  | `/menu`        | Fetch all menu items                |
| `GET`  | `/menu/random` | Fetch a random in-stock menu item   |
| `POST` | `/menu`        | Insert an array of new menu items   |

## Author

**K Yashwanth Kumar** (`yaswanthkumar796`)  
Email: yaswanthkumarkillamseety2005@gmail.com
