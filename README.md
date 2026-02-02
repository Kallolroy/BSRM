# Roll Management System

A React-based application for managing rolling operations with authentication and dashboard features.

## Features

- **Secure Login System**: User authentication with remember me functionality
- **Dashboard Interface**: Modern, responsive dashboard with collapsible sidebar
- **Three Main Modules**:
  1. Pass Card & Roll List
  2. Rolling Roll Cost
  3. Cartridge Stand Rolling Life

## Installation

1. Navigate to the project directory:
```bash
cd roll-management-system
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

Start the development server:
```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

## Building for Production

Create an optimized production build:
```bash
npm run build
```

## Project Structure

```
roll-management-system/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── auth/
│   │       └── Login.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Technologies Used

- React 18.2.0
- Ant Design 5.12.0
- Ant Design Icons 5.2.6

## Login

Enter any username and password to access the dashboard. User credentials are stored in localStorage (if "Remember me" is checked) or sessionStorage.
