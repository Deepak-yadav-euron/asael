# Asael Talent Locator Platform

A comprehensive mobile application platform connecting talented individuals with job opportunities. Built with React Native for cross-platform mobile support and Node.js/Express for the backend API.

## 🚀 Project Overview

Asael Talent Locator Platform is a full-stack mobile application that enables:
- **Talent Discovery**: Browse and search for talented individuals showcasing their skills
- **Job Posting**: Employers can post job opportunities and manage applications
- **Talent Showcase**: Users can create posts showcasing their talents with media
- **Job Applications**: Seamless application process for job seekers
- **Enquiries System**: Direct communication between employers and talent
- **Real-time Notifications**: Stay updated with job applications and enquiries

## 📁 Project Structure

```
asael-tlp/
├── frontend/          # React Native mobile application
├── backend/           # Node.js/Express API server
└── README.md          # This file
```

## 🛠️ Tech Stack

### Frontend
- **React Native** 0.82.1 - Cross-platform mobile framework
- **TypeScript** - Type-safe development
- **React Navigation** - Navigation and routing
- **NativeWind** (Tailwind CSS) - Styling
- **Lucide React Native** - Icon library
- **React Native Image Picker** - Media selection
- **AsyncStorage** - Local data persistence

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type-safe development
- **MongoDB** with Mongoose - Database
- **JWT** - Authentication
- **Multer** - File upload handling
- **Helmet** - Security middleware
- **Bcrypt** - Password hashing

## 📋 Prerequisites

- **Node.js** >= 20
- **npm** or **yarn**
- **MongoDB** (local or cloud instance)
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)
- **React Native CLI** and development environment setup

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd asael-tlp
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env  # Or create manually
# Edit .env with your configuration

npm run dev
```

The backend API will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# For Android
npm run android

# For iOS (macOS only)
npm run ios

# Start Metro bundler
npm start
```

## 📱 Building for Production

### Android APK

```bash
cd frontend/android
./gradlew assembleRelease
```

The APK will be generated at:
```
frontend/android/app/build/outputs/apk/release/app-release.apk
```

See `frontend/APK_INSTALLATION_GUIDE.md` for detailed installation instructions.

### iOS Build

```bash
cd frontend/ios
pod install
# Then build via Xcode
```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/asael-tlp
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:8081
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@asael-tlp.com
FRONTEND_URL=http://localhost:8081
```

### Frontend Configuration

The frontend connects to the backend API. Update the API base URL in your API utility files if needed.

## 📚 Documentation

- [Frontend README](frontend/README.md) - Frontend setup and development guide
- [Backend README](backend/README.md) - Backend API documentation
- [APK Installation Guide](frontend/APK_INSTALLATION_GUIDE.md) - Android APK installation instructions

## 🏗️ Development

### Running in Development Mode

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
# In another terminal
npm run android  # or npm run ios
```

### Code Quality

**Linting:**
```bash
# Frontend
cd frontend
npm run lint

# Backend
cd backend
npm run lint
```

**Testing:**
```bash
# Frontend
cd frontend
npm test

# Backend
cd backend
npm test
```

## 📦 Key Features

### User Features
- User authentication (Sign up, Login, OTP verification)
- Profile creation and management
- Talent showcase posts with media
- Job browsing and searching
- Job applications
- Enquiries on talent posts
- Notifications
- Settings and preferences

### Employer Features
- Job posting
- Application management
- Talent discovery and search
- Direct enquiries to talent

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Helmet.js for security headers
- CORS configuration
- Input validation with express-validator
- File upload size limits

## 📝 License

[Add your license here]

## 👥 Contributing

[Add contributing guidelines here]

## 📞 Support

[Add support/contact information here]

## 🗺️ Roadmap

- [ ] Push notifications
- [ ] Real-time chat
- [ ] Advanced search filters
- [ ] Analytics dashboard
- [ ] Payment integration
- [ ] Multi-language support

---

**Built with ❤️ for connecting talent with opportunities**
