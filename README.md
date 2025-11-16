# COPPSERIES - Premium Computer Hardware E-commerce Platform

<div align="center">
  <img src="./src/assets/COPPSARY-nonepng - Copy.png" alt="COPPSERIES Logo" width="300"/>
  
  **A modern, responsive e-commerce platform for computer hardware and gaming equipment**
  
  ![React](https://img.shields.io/badge/React-18.3.1-blue.svg)
  ![Vite](https://img.shields.io/badge/Vite-6.2.2-green.svg)
  ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.0.8-blue.svg)
  ![JavaScript](https://img.shields.io/badge/JavaScript-ES2024-yellow.svg)
</div>

## 🌟 Overview

COPPSERIES is a modern, feature-rich e-commerce platform specializing in computer hardware, gaming equipment, and tech accessories. Built with React and powered by Vite, it offers a seamless shopping experience with advanced features like user authentication, shopping cart management, dark/light theme support, and responsive design.

## ✨ Features

### 🛍️ Core E-commerce Features
- **Product Catalog**: Browse through extensive categories of computers, peripherals, and components
- **Product Search**: Advanced search functionality with autocomplete and category filtering
- **Shopping Cart**: Add, remove, and manage items with persistent cart state
- **Checkout System**: Complete order processing with promo code support
- **Order Management**: Track and view order history

### 🎨 User Experience
- **Dark/Light Mode**: Toggle between themes with system preference detection
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: Powered by Framer Motion and GSAP for fluid interactions
- **Modern UI**: Clean, professional design with Tailwind CSS

### 🔐 User Management
- **Authentication System**: Sign up, login, and password recovery
- **User Profiles**: Account management and profile customization
- **Session Persistence**: Automatic login state management

### 🎯 Additional Features
- **Category Navigation**: Organized product categories and subcategories
- **Product Recommendations**: Featured products and sections
- **Contact & About Pages**: Business information and communication channels
- **SEO Optimized**: Meta tags and structured data for better search visibility

## 🛠️ Technology Stack

### Core Technologies
- **Frontend Framework**: React 18.3.1
- **Build Tool**: Vite 6.2.2
- **Styling**: Tailwind CSS 4.0.8
- **Routing**: React Router DOM 7.4.0

### UI/UX Libraries
- **Animations**: Framer Motion 12.5.0, GSAP 3.12.7
- **Icons**: Lucide React 0.483.0, React Icons 5.5.0, Heroicons 2.2.0
- **UI Components**: Headless UI 2.2.0, TW Elements 2.0.0

### Development Tools
- **Code Quality**: ESLint 9.19.0 with React plugins
- **Testing**: Jest 27.0.0, React Testing Library 16.2.0
- **Build Process**: PostCSS 8.5.3, Autoprefixer 10.4.20

### Deployment
- **Hosting**: Netlify (configured)
- **GitHub Pages**: Alternative deployment option
- **CI/CD**: Automated deployment pipeline

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Chea-Ilong/coppseries.git
   cd coppseries
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm start           # Alternative start command

# Production
npm run build       # Build for production
npm run preview     # Preview production build

# Code Quality
npm run lint        # Run ESLint
npm test           # Run Jest tests

# Deployment
npm run predeploy   # Build before deployment
npm run deploy      # Deploy to GitHub Pages
```

## 📁 Project Structure

```
coppseries/
├── public/                 # Static assets
│   ├── CS-logo-removebg-preview.png
│   └── vite.svg
├── src/
│   ├── components/         # React components
│   │   ├── auth/          # Authentication components
│   │   ├── context/       # Context providers
│   │   ├── aboutUs.jsx
│   │   ├── cart-page.jsx
│   │   ├── navbar.jsx
│   │   └── ...
│   ├── context/           # Global state management
│   │   ├── ThemeContext.jsx
│   │   └── ThemeToggle.jsx
│   ├── assets/            # Images and media
│   │   ├── laptop/
│   │   └── monitor/
│   ├── styles/            # CSS files
│   │   ├── carousel.css
│   │   └── theme.css
│   ├── hooks/             # Custom React hooks
│   ├── utils/             # Utility functions
│   ├── App.jsx           # Main application component
│   └── index.jsx         # Application entry point
├── package.json           # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── netlify.toml          # Netlify deployment config
```

## 🎨 Customization

### Theme Configuration
The application supports light and dark themes. Customize colors in:
- `src/styles/theme.css` - CSS custom properties
- `tailwind.config.js` - Tailwind theme extensions

### Adding Products
Product data is managed through:
- `src/components/searchCategories.js` - Category structure
- Component files for product displays and management

### Environment Variables
Create a `.env` file for environment-specific configurations:
```env
VITE_API_URL=your_api_url
VITE_APP_NAME=COPPSERIES
```

## 🚀 Deployment

### Netlify (Recommended)
1. Connect your GitHub repository to Netlify
2. Build settings are configured in `netlify.toml`
3. Automatic deployments on push to main branch

### GitHub Pages
```bash
npm run deploy
```

### Custom Server
```bash
npm run build
# Serve the dist/ folder with your preferred web server
```

## 🧪 Testing

Run the test suite:
```bash
npm test
```

The project includes:
- Unit tests with Jest
- Component testing with React Testing Library
- ESLint for code quality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🔗 Links

- **Live Demo**: [https://coppseries.netlify.app/](https://coppseries.netlify.app/)

