# DocBook — Doctor Appointment Booking System

DocBook is a JavaScript MERN capstone application for patient-doctor appointment booking. It includes an Express/Mongoose MVC API, React/Vite frontend, JWT access and rotating refresh token authentication, three server-enforced roles, doctor availability, appointment lifecycle management, partial unique booking index, admin controls and MongoDB aggregation reporting.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server locally, or a MongoDB Atlas URI
- MongoDB Compass (optional visual database browser)

## Start locally

1. Start MongoDB. For a local installation, use `mongodb://127.0.0.1:27017/docbook`.
2. In a terminal: `cd backend && cp .env.example .env`; edit secrets and settings.
3. In the backend terminal: `npm install`, then `npm run seed:admin`, then `npm run dev`.
4. In another terminal: `cd frontend && cp .env.example .env && npm install && npm run dev`.
5. Open `http://localhost:5173`. API health: `http://localhost:5188/api/health`.

See [SETUP_GUIDE_HINGLISH.md](SETUP_GUIDE_HINGLISH.md) for the detailed walkthrough. Import [postman/DocBook.postman_collection.json](postman/DocBook.postman_collection.json) for API checks.

## Main routes

Public: landing, about, doctor directory/detail, login and registration. Patient: dashboard, directory, appointment booking and appointments. Doctor: dashboard, profile editing and appointments. Admin: aggregation dashboard, account status, doctor approval, appointments and account management.

## Security notes

Admin registration is disabled; use the seed script. Access tokens are held in React memory. Refresh tokens are signed, stored as SHA-256 hashes, and sent only in an HTTP-only cookie. Set strong unique secrets and `NODE_ENV=production` behind HTTPS for deployment. Configure `CLIENT_URL` to the exact frontend origin.

## Important implementation detail

A unique partial MongoDB index on `{doctor, appointmentDate, startTime}` applies only to `status: booked`, so cancelled appointments release their slot. Server-side validation independently checks weekly availability and past times. MongoDB must support partial indexes. The app creates indexes from Mongoose schemas when the models initialize.

## Documentation

- [Project architecture](PROJECT_ARCHITECTURE.md)
- [Complete viva and Postman walkthrough in Hinglish](VIVA_GUIDE_HINGLISH.md)
- [API documentation](API_DOCUMENTATION.md)
- [MongoDB Compass guide](MONGODB_COMPASS_GUIDE.md)
- [JWT guide (Hinglish)](JWT_AUTHENTICATION_GUIDE.md)
- [Postman testing guide](POSTMAN_TESTING_GUIDE.md)
