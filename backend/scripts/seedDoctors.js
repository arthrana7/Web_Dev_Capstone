import 'dotenv/config';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';

const defaultAvailability = {
  Monday: [{ start: '09:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
  Tuesday: [{ start: '09:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
  Wednesday: [{ start: '10:00', end: '14:00' }, { start: '17:00', end: '20:00' }],
  Thursday: [{ start: '09:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
  Friday: [{ start: '09:00', end: '13:00' }, { start: '15:30', end: '18:30' }],
  Saturday: [{ start: '10:00', end: '14:00' }],
  Sunday: [],
};

const demoDoctors = [
  {
    name: 'Ananya Sharma',
    email: 'ananya.sharma@docbook.local',
    phone: '9811045210',
    specialization: 'Cardiology',
    qualification: 'MBBS, MD, DM (Cardiology)',
    experience: 11,
    consultationFee: 800,
    appointmentDuration: 30,
    clinicAddress: 'HeartCare Clinic, Sector 18, Gurugram',
    about: 'Preventive cardiology, hypertension management, and non-invasive cardiac diagnostics with a calm, patient-first approach.',
  },
  {
    name: 'Rohan Verma',
    email: 'rohan.verma@docbook.local',
    phone: '9820377412',
    specialization: 'Dermatology',
    qualification: 'MBBS, MD (Dermatology & Venereology)',
    experience: 8,
    consultationFee: 600,
    appointmentDuration: 30,
    clinicAddress: 'ClearSkin Studio, South Extension II, New Delhi',
    about: 'Clinical dermatology, acne and eczema treatment, hair restoration, and evidence-based skin care plans.',
  },
  {
    name: 'Meera Nair',
    email: 'meera.nair@docbook.local',
    phone: '9845123890',
    specialization: 'Pediatrics',
    qualification: 'MBBS, MD (Pediatrics)',
    experience: 9,
    consultationFee: 550,
    appointmentDuration: 30,
    clinicAddress: 'LittleCare Child Clinic, Indiranagar, Bengaluru',
    about: 'Newborn wellness, childhood immunization schedules, nutrition guidance, and pediatric respiratory care.',
  },
  {
    name: 'Vikram Mehta',
    email: 'vikram.mehta@docbook.local',
    phone: '9821904431',
    specialization: 'Orthopedics',
    qualification: 'MBBS, MS (Orthopedics)',
    experience: 14,
    consultationFee: 750,
    appointmentDuration: 30,
    clinicAddress: 'OrthoPlus Joint & Spine Center, Bandra West, Mumbai',
    about: 'Sports injury rehabilitation, joint pain management, arthritis care, and minimally invasive orthopedic guidance.',
  },
];

await connectDB();

for (const doc of demoDoctors) {
  let user = await User.findOne({ email: doc.email });
  if (!user) {
    user = await User.create({
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      password: 'DoctorPassword123!',
      role: 'doctor',
      isActive: true,
    });
  }

  await DoctorProfile.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        specialization: doc.specialization,
        qualification: doc.qualification,
        experience: doc.experience,
        consultationFee: doc.consultationFee,
        appointmentDuration: doc.appointmentDuration,
        clinicAddress: doc.clinicAddress,
        about: doc.about,
        weeklyAvailability: defaultAvailability,
        isApproved: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Seeded approved doctor: Dr. ${doc.name} (${doc.specialization})`);
}

process.exit(0);

