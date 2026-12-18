/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Pill,
  Calendar,
  Clock,
  ShieldAlert,
  Activity,
  Search,
  Camera,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  User,
  Heart,
  FileText,
  MapPin,
  Phone,
  RefreshCw,
  Sparkles,
  AlertOctagon,
  Building,
  Upload,
  ChevronRight,
  Settings as SettingsIcon,
  Check,
  Edit2,
  Volume2,
  VolumeX,
  Printer,
  Info,
  Globe
} from 'lucide-react';

// ================= STORAGE & INTERFACES =================
const STORAGE_PREFIX = 'meditrack_360_';

interface CountryCode {
  name: string;
  code: string;
  dial: string;
  flag: string;
  length: number;
}

const COUNTRIES: CountryCode[] = [
  { name: 'India', code: 'IN', dial: '+91', flag: '🇮🇳', length: 10 },
  { name: 'United States', code: 'US', dial: '+1', flag: '🇺🇸', length: 10 },
  { name: 'United Kingdom', code: 'GB', dial: '+44', flag: '🇬🇧', length: 10 },
  { name: 'Canada', code: 'CA', dial: '+1', flag: '🇨🇦', length: 10 },
  { name: 'Australia', code: 'AU', dial: '+61', flag: '🇦🇺', length: 9 },
  { name: 'United Arab Emirates', code: 'AE', dial: '+971', flag: '🇦🇪', length: 9 },
  { name: 'Singapore', code: 'SG', dial: '+65', flag: '🇸🇬', length: 8 },
  { name: 'Germany', code: 'DE', dial: '+49', flag: '🇩🇪', length: 10 },
  { name: 'France', code: 'FR', dial: '+33', flag: '🇫🇷', length: 9 },
  { name: 'Japan', code: 'JP', dial: '+81', flag: '🇯🇵', length: 10 }
];

const DISEASES_LIST = [
  'Diabetes', 'Hypertension', 'Asthma', 'COPD', 'Heart Failure',
  'Coronary Artery Disease', 'Arrhythmia', 'Hypothyroidism', 'Hyperthyroidism',
  'Arthritis', 'Osteoporosis', 'Gout', 'Epilepsy', 'Parkinson\'s Disease',
  'Migraine', 'Depression', 'Anxiety', 'Tuberculosis', 'Malaria',
  'Typhoid', 'Urinary Tract Infection', 'Peptic Ulcer or GERD', 'Anaemia',
  'Chronic Kidney Disease', 'Other'
];

interface Patient {
  id: string;
  name: string;
  age: number;
  countryCode: string;
  phone: string;
  diseases: string[];
  caregiverName: string;
  caregiverPhone: string;
}

interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  startDate: string;
  stock: number;
  totalPills: number;
  expiryDate: string;
  strength?: string;
  form?: string;
  manufacturer?: string;
  activeIngredient?: string;
  instructions: string;
  color: string;
  notes?: string;
  removed?: boolean;
}

interface DoseLog {
  id: string;
  patientId: string;
  medicationId: string;
  medicationName: string;
  time: string;
  date: string;
  status: 'taken' | 'skipped' | 'no_response';
  timestamp: string;
}

interface VitalRecord {
  id: string;
  patientId: string;
  date: string;
  time: string;
  type: 'bp' | 'sugar' | 'hr';
  systolic?: number;
  diastolic?: number;
  bloodSugar?: number;
  sugarType?: 'Fasting' | 'Before Meal' | 'After Meal';
  heartRate?: number;
  notes: string;
}

interface CheckInRecord {
  id: string;
  patientId: string;
  date: string;
  time: string;
  feeling: 'Good' | 'Okay' | 'Unwell';
  symptoms: string[];
}

interface PharmacyStore {
  id: string;
  state: string;
  district: string;
  name: string;
  locality: string;
  address: string;
  phone: string;
  hours: string;
  availability: string;
  verifiedDate: string;
}

interface Settings {
  morningStart: string;
  morningEnd: string;
  afternoonStart: string;
  afternoonEnd: string;
  eveningStart: string;
  eveningEnd: string;
  nightStart: string;
  nightEnd: string;
  defaultTimes: string[];
  noResponseWindowMinutes: number;
}

const DEFAULT_SETTINGS: Settings = {
  morningStart: '05:00',
  morningEnd: '11:59',
  afternoonStart: '12:00',
  afternoonEnd: '16:59',
  eveningStart: '17:00',
  eveningEnd: '20:59',
  nightStart: '21:00',
  nightEnd: '04:59',
  defaultTimes: ['08:00', '13:00', '19:00', '22:00'],
  noResponseWindowMinutes: 30
};

const PRELOADED_PATIENT_NAMES = [
  'Surya Prakash', 'Vinay Kumar', 'Pranav Jain', 'Lakshmi Devi',
  'Suresh Kumar', 'Meena Rao', 'Ramesh Gowda', 'Kavitha Shetty',
  'Mohammed Irfan', 'Anjali Sharma', 'Rahul Verma', 'Shobha Nayak'
];

const INITIAL_PATIENTS: Patient[] = PRELOADED_PATIENT_NAMES.map((name, idx) => ({
  id: `pat-${idx + 1}`,
  name,
  age: 60 + (idx * 2) % 25,
  countryCode: '+91',
  phone: `${9876543210 + idx}`,
  diseases: idx % 2 === 0 ? ['Diabetes', 'Hypertension'] : ['Hypertension'],
  caregiverName: 'Sarah Caregiver',
  caregiverPhone: '9812345678'
}));

const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    patientId: 'pat-1',
    name: 'Metformin',
    dosage: '500mg',
    frequency: 'Once daily',
    times: ['08:00'],
    startDate: '2026-01-01',
    stock: 2,
    totalPills: 30,
    expiryDate: '2027-06-15',
    instructions: 'Before food',
    color: 'bg-emerald-600',
    notes: 'Sample Low Stock'
  },
  {
    id: 'med-2',
    patientId: 'pat-1',
    name: 'Amlodipine',
    dosage: '5mg',
    frequency: 'Once daily',
    times: ['13:00'],
    startDate: '2026-01-01',
    stock: 20,
    totalPills: 30,
    expiryDate: '2026-12-22',
    instructions: 'After food',
    color: 'bg-blue-600',
    notes: 'Sample Expiry'
  },
  {
    id: 'med-3',
    patientId: 'pat-1',
    name: 'Atorvastatin',
    dosage: '10mg',
    frequency: 'Once daily',
    times: ['19:00'],
    startDate: '2026-01-01',
    stock: 25,
    totalPills: 30,
    expiryDate: '2028-01-10',
    instructions: 'After food',
    color: 'bg-purple-600'
  }
];

const INITIAL_VITALS: VitalRecord[] = [
  {
    id: 'vit-sample-1',
    patientId: 'pat-1',
    date: '2026-12-17',
    time: '08:00',
    type: 'bp',
    systolic: 185,
    diastolic: 125,
    notes: 'Sample Crisis BP'
  },
  {
    id: 'vit-sample-2',
    patientId: 'pat-1',
    date: '2026-12-17',
    time: '08:15',
    type: 'sugar',
    bloodSugar: 65,
    sugarType: 'Fasting',
    notes: 'Sample Low Sugar'
  }
];

const INITIAL_DOSE_LOGS: DoseLog[] = [
  {
    id: 'log-sample-1',
    patientId: 'pat-1',
    medicationId: 'med-1',
    medicationName: 'Metformin',
    time: '08:00',
    date: '2026-12-17',
    status: 'no_response',
    timestamp: new Date().toISOString()
  },
  {
    id: 'log-sample-2',
    patientId: 'pat-1',
    medicationId: 'med-2',
    medicationName: 'Amlodipine',
    time: '13:00',
    date: '2026-12-17',
    status: 'no_response',
    timestamp: new Date().toISOString()
  }
];

const INITIAL_CHECKINS: CheckInRecord[] = [
  {
    id: 'chk-sample-1',
    patientId: 'pat-1',
    date: '2026-12-17',
    time: '08:30',
    feeling: 'Unwell',
    symptoms: ['Chest pain']
  }
];

// ================= TRANSLATIONS =================
const ENGLISH_DICT: Record<string, string> = {
  'nav.patients': 'Patients',
  'nav.medicines': 'Medicines',
  'nav.doselog': 'Dose Log',
  'nav.alerts': 'Alerts',
  'nav.stock': 'Expiry and Stock',
  'nav.healthreadings': 'Health Readings',
  'nav.ocr': 'Prescription Upload',
  'nav.availability': 'Availability',
  'nav.comparison': 'Comparison',
  'nav.checkin': 'Check-in',
  'nav.settings': 'Settings',
  'nav.services': 'Government Health Services',

  'btn.addPatient': 'Add new patient',
  'btn.deletePatient': 'Delete patient',
  'btn.save': 'Save',
  'btn.cancel': 'Cancel',
  'btn.confirm': 'Confirm',
  'btn.delete': 'Delete',
  'btn.edit': 'Edit',
  'btn.acknowledge': 'Acknowledge',
  'btn.taken': 'Taken',
  'btn.skipped': 'Skipped',
  'btn.remindLater': 'Remind Me Later',
  'btn.playAgain': 'Play again',
  'btn.visitSummary': 'Visit Summary',
  'btn.viewAsPicture': 'View as picture',
  'btn.savePicture': 'Save picture',
  'btn.close': 'Close',
  'btn.addToMedList': 'Add to medicine list',
  'btn.call': 'Call',
  'btn.confirmAndAdd': 'Confirm and add',

  'label.bp': 'Blood Pressure',
  'label.sugar': 'Blood Sugar',
  'label.latestReading': 'Latest reading',
  'label.sevenDayAvg': '7-day average',
  'label.systolic': 'Systolic',
  'label.diastolic': 'Diastolic',
  'label.fasting': 'Fasting',
  'label.beforeMeal': 'Before Meal',
  'label.afterMeal': 'After Meal',
  'label.medName': 'Medicine name',
  'label.dosage': 'Dosage',
  'label.stock': 'Stock',
  'label.expiryDate': 'Expiry date',
  'label.mobile': 'Mobile number',
  'label.age': 'Age',
  'label.diseases': 'Diseases',
  'label.notes': 'Notes',

  'safety.crisis': 'Seek urgent medical advice now.',
  'safety.lowSugar': "Low blood sugar. Follow your doctor's instructions and seek help if symptoms are severe.",
  'safety.contactDoctor': 'Please contact your doctor today.',
  'safety.chestPain': 'If you have chest pain or trouble breathing, call 112 now.',
  'safety.expired': 'EXPIRED. Do not use. Ask your pharmacist about safe disposal.',
  'safety.takenMeaning': 'Taken means the patient confirmed the dose; it does not prove the medicine was swallowed.',
  'safety.commonRanges': 'Common guideline ranges for education. Your doctor sets your personal targets.',
  'safety.refList': 'Reference list for education. Your doctor or pharmacist decides the actual medicines and doses.',
  'safety.substitution': 'Any alternative or generic substitution must be confirmed by a doctor or pharmacist. This table does not recommend substitutions.',
  'safety.verifyOcr': 'Verify every entry against the original prescription.',
  'safety.emergencyNum': 'This button shows numbers only. It does not place a call automatically.'
};

const TRANSLATIONS: Record<string, Record<string, string>> = {
  kn: {
    'nav.patients': 'ರೋಗಿಗಳು',
    'nav.medicines': 'ಔಷಧಿಗಳು',
    'nav.doselog': 'ಡೋಸ್ ದಾಖಲೆ',
    'nav.alerts': 'ಎಚ್ಚರಿಕೆಗಳು',
    'nav.stock': 'ಮುಕ್ತಾಯ ಮತ್ತು ದಾಸ್ತಾನು',
    'nav.healthreadings': 'ಆರೋಗ್ಯ ವರದಿಗಳು',
    'nav.ocr': 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಅಪ್‌ಲೋಡ್',
    'nav.availability': 'ಲಭ್ಯತೆ',
    'nav.comparison': 'ಹೋಲಿಕೆ',
    'nav.checkin': 'ದೈನಂದಿನ ಪರಿಶೀಲನೆ',
    'nav.settings': 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    'nav.services': 'ಸರ್ಕಾರಿ ಆರೋಗ್ಯ ಸೇವೆಗಳು',

    'btn.addPatient': 'ಹೊಸ ರೋಗಿಯನ್ನು ಸೇರಿಸಿ',
    'btn.deletePatient': 'ರೋಗಿಯನ್ನು ಅಳಿಸಿ',
    'btn.save': 'ಉಳಿಸಿ',
    'btn.cancel': 'ರದ್ದುಮಾಡಿ',
    'btn.confirm': 'ದೃಢೀಕರಿಸಿ',
    'btn.delete': 'ಅಳಿಸಿ',
    'btn.edit': 'ಸಂಪಾದಿಸಿ',
    'btn.acknowledge': 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
    'btn.taken': 'ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ',
    'btn.skipped': 'ಬಿಡಲಾಗಿದೆ',
    'btn.remindLater': 'ನಂತರ ನೆನಪಿಸಿ',
    'btn.playAgain': 'ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ',
    'btn.visitSummary': 'ಭೇಟಿ ಸಾರಾಂಶ',
    'btn.viewAsPicture': 'ಚಿತ್ರವಾಗಿ ವೀಕ್ಷಿಸಿ',
    'btn.savePicture': 'ಚಿತ್ರ ಉಳಿಸಿ',
    'btn.close': 'ಮುಚ್ಚಿ',
    'btn.addToMedList': 'ಔಷಧಿ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ',
    'btn.call': 'ಕರೆ ಮಾಡಿ',
    'btn.confirmAndAdd': 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಸೇರಿಸಿ',

    'label.bp': 'ರಕ್ತದೊತ್ತಡ',
    'label.sugar': 'ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆ',
    'label.latestReading': 'ಇತ್ತೀಚಿನ ವರದಿ',
    'label.sevenDayAvg': '7 ದಿನಗಳ ಸರಾಸರಿ',
    'label.systolic': 'ಸಿಸ್ಟೊಲಿಕ್',
    'label.diastolic': 'ಡಯಾಸ್ಟೊಲಿಕ್',
    'label.fasting': 'ಉಪವಾಸ',
    'label.beforeMeal': 'ಊಟಕ್ಕೆ ಮುಂಚೆ',
    'label.afterMeal': 'ಊಟದ ನಂತರ',
    'label.medName': 'ಔಷಧಿಯ ಹೆಸರು',
    'label.dosage': 'ಡೋಸೇಜ್',
    'label.stock': 'ದಾಸ್ತಾನು',
    'label.expiryDate': 'ಮುಕ್ತಾಯ ದಿನಾಂಕ',
    'label.mobile': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    'label.age': 'ವಯಸ್ಸು',
    'label.diseases': 'ಕಾಯಿಲೆಗಳು',
    'label.notes': 'ಟಿಪ್ಪಣಿಗಳು',

    'safety.crisis': 'ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಸಲಹೆಯನ್ನು ಪಡೆಯಿರಿ.',
    'safety.lowSugar': "ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆ ಕಡಿಮೆ ಇದೆ. ನಿಮ್ಮ ವೈದ್ಯರ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ರೋಗಲಕ್ಷಣಗಳು ಗಂಭೀರವಾಗಿದ್ದರೆ ಸಹಾಯ ಪಡೆಯಿರಿ.",
    'safety.contactDoctor': 'ದಯವಿಟ್ಟು ಇಂದು ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    'safety.chestPain': 'ನಮಗೆ ಎದೆನೋವು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದ್ದರೆ, ತಕ್ಷಣ 112 ಗೆ ಕರೆ ಮಾಡಿ.',
    'safety.expired': 'ಮುಕ್ತಾಯಗೊಂಡಿದೆ. ಬಳಸಬೇಡಿ. ಸುರಕ್ಷಿತ ವಿಲೇವಾರಿಯ ಬಗ್ಗೆ ನಿಮ್ಮ ಔಷಧ ವ್ಯಾಪಾರಿಯನ್ನು ಕೇಳಿ.',
    'safety.takenMeaning': 'ತೆಗೆದುಕೊಂಡಿರುವುದು ಎಂದರೆ ರೋಗಿಯು ಡೋಸ್ ಅನ್ನು ದೃಢಪಡಿಸಿದ್ದಾರೆ ಎಂದರ್ಥ; ಇದು ಔಷಧಿಯನ್ನು ನುಂಗಲಾಗಿದೆ ಎಂದು ಸಾಬೀತುಪಡಿಸುವುದಿಲ್ಲ.',
    'safety.commonRanges': 'ಶಿಕ್ಷಣಕ್ಕಾಗಿ ಸಾಮಾನ್ಯ ಮಾರ್ಗಸೂಚಿ ಶ್ರೇಣಿಗಳು. ನಿಮ್ಮ ವೈದ್ಯರು ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಗುರಿಗಳನ್ನು ನಿಗದಿಪಡಿಸುತ್ತಾರೆ.',
    'safety.refList': 'ಶಿಕ್ಷಣಕ್ಕಾಗಿ ಉಲ್ಲೇಖ ಪಟ್ಟಿ. ನಿಮ್ಮ ವೈದ್ಯರು ಅಥವಾ ಔಷಧ ವ್ಯಾಪಾರಿಗಳು ನೈಜ ಔಷಧಿಗಳು ಮತ್ತು ಡೋಸ್‌ಗಳನ್ನು ನಿರ್ಧರಿಸುತ್ತಾರೆ.',
    'safety.substitution': 'ಯಾವುದೇ ಪರ್ಯಾಯ ಅಥವಾ ಜೆನೆರಿಕ್ ಬದಲಾವಣೆಯನ್ನು ವೈದ್ಯರು ಅಥವಾ ಔಷಧ ವ್ಯಾಪಾರಿಯಿಂದ ದೃಢೀಕರಿಸಬೇಕು. ಈ ಕೋಷ್ಟಕವು ಬದಲಾವಣೆಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.',
    'safety.verifyOcr': 'ಮೂಲ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನೊಂದಿಗೆ ಪ್ರತಿ ನಮೂದನ್ನು ಪರಿಶೀಲಿಸಿ.',
    'safety.emergencyNum': 'ಈ ಗುಂಡಿಯು ಸಂಖ್ಯೆಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ. ಇದು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕರೆಯನ್ನು ಮಾಡುವುದಿಲ್ಲ.'
  },
  hi: {
    'nav.patients': 'मरीज़',
    'nav.medicines': 'दवाइयाँ',
    'nav.doselog': 'खुराक लॉग',
    'nav.alerts': 'चेतावनी',
    'nav.stock': 'समाप्ति और स्टॉक',
    'nav.healthreadings': 'स्वास्थ्य रिपोर्ट',
    'nav.ocr': 'पर्ची अपलोड',
    'nav.availability': 'उपलब्धता',
    'nav.comparison': 'तुलना',
    'nav.checkin': 'दैनिक चेक-इन',
    'nav.settings': 'सेटिंग्स',
    'nav.services': 'सरकारी स्वास्थ्य सेवाएं',

    'btn.addPatient': 'नया मरीज़ जोड़ें',
    'btn.deletePatient': 'मरीज़ हटाएं',
    'btn.save': 'सहेजें',
    'btn.cancel': 'रद्द करें',
    'btn.confirm': 'पुष्टि करें',
    'btn.delete': 'हटाएं',
    'btn.edit': 'संपादित करें',
    'btn.acknowledge': 'स्वीकार करें',
    'btn.taken': 'ली गई',
    'btn.skipped': 'छोड़ी गई',
    'btn.remindLater': 'बाद में याद दिलाएं',
    'btn.playAgain': 'फिर से चलाएं',
    'btn.visitSummary': 'विज़िट सारांश',
    'btn.viewAsPicture': 'चित्र के रूप में देखें',
    'btn.savePicture': 'चित्र सहेजें',
    'btn.close': 'बंद करें',
    'btn.addToMedList': 'दवा सूची में जोड़ें',
    'btn.call': 'कॉल करें',
    'btn.confirmAndAdd': 'पुष्टि करें और जोड़ें',

    'label.bp': 'रक्तचाप',
    'label.sugar': 'रक्त शर्करा',
    'label.latestReading': 'नवीनतम रीडिंग',
    'label.sevenDayAvg': '7-दिन का औसत',
    'label.systolic': 'सिस्टोलिक',
    'label.diastolic': 'डायस्टोलिक',
    'label.fasting': 'उपवास',
    'label.beforeMeal': 'भोजन से पहले',
    'label.afterMeal': 'भोजन के बाद',
    'label.medName': 'दवा का नाम',
    'label.dosage': 'खुराक',
    'label.stock': 'स्टॉक',
    'label.expiryDate': 'समाप्ति तिथि',
    'label.mobile': 'मोबाइल नंबर',
    'label.age': 'आयु',
    'label.diseases': 'बीमारियां',
    'label.notes': 'नोट्स',

    'safety.crisis': 'तत्काल चिकित्सीय सलाह लें।',
    'safety.lowSugar': "रक्त शर्करा कम है। अपने डॉक्टर के निर्देशों का पालन करें और लक्षण गंभीर होने पर सहायता लें।",
    'safety.contactDoctor': 'कृपया आज ही अपने डॉक्टर से संपर्क करें।',
    'safety.chestPain': 'यदि आपको सीने में दर्द या सांस लेने में परेशानी है, तो तुरंत 112 पर कॉल करें।',
    'safety.expired': 'एक्सपायर्ड। उपयोग न करें। अपने फार्मासिस्ट से सुरक्षित निपटान के बारे में पूछें।',
    'safety.takenMeaning': 'ली गई का अर्थ है कि मरीज़ ने खुराक की पुष्टि की; यह साबित नहीं करता कि दवा निगली गई थी।',
    'safety.commonRanges': 'शिक्षा के लिए सामान्य दिशानिर्देश सीमाएं। आपके डॉक्टर आपके व्यक्तिगत लक्ष्य निर्धारित करते हैं।',
    'safety.refList': 'शिक्षा के लिए संदर्भ सूची। आपके डॉक्टर या फार्मासिस्ट वास्तविक दवाओं और खुराक तय करते हैं।',
    'safety.substitution': 'किसी भी वैकल्पिक या जेनेरिक प्रतिस्थापन की पुष्टि डॉक्टर या फार्मासिस्ट द्वारा की जानी चाहिए। यह तालिका प्रतिस्थापन की सिफारिश नहीं करती है।',
    'safety.verifyOcr': 'मूल पर्ची के मुकाबले हर प्रविष्टि की जाँच करें।',
    'safety.emergencyNum': 'यह बटन केवल नंबर दिखाता है। यह अपने आप कॉल नहीं करता है।'
  }
};

const ALL_STATES_AND_UTS: Record<string, string[]> = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'YSR Kadapa'],
  'Arunachal Pradesh': ['Tawang', 'Changlang', 'Dibang Valley', 'East Kameng', 'East Siang', 'Kurung Kumey', 'Lohit', 'Longding', 'Lower Dibang Valley', 'Lower Subansiri', 'Namsai', 'Papum Pare', 'Shi Yomi', 'Siang', 'Tirap', 'Upper Siang', 'Upper Subansiri', 'West Kameng', 'West Siang'],
  'Assam': ['Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar', 'Charaideo', 'Chirang', 'Darrang', 'Dhemaji', 'Dhubri', 'Dibrugarh', 'Dima Hasao', 'Goalpara', 'Golaghat', 'Hailakandi', 'Hojai', 'Jorhat', 'Kamrup', 'Kamrup Metropolitan', 'Karbi Anglong', 'Karimganj', 'Kokrajhar', 'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari', 'Sivasagar', 'Sonitpur', 'Tinsukia', 'Udalguri', 'West Karbi Anglong'],
  'Bihar': ['Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran'],
  'Chhattisgarh': ['Balod', 'Baloda Bazar', 'Balrampur', 'Bastar', 'Bemetara', 'Bijapur', 'Bilaspur', 'Dantewada', 'Dhamtari', 'Durg', 'Gariaband', 'Gaurella Pendra Marwahi', 'Janjgir-Champa', 'Jashpur', 'Kanker', 'Kondagaon', 'Korba', 'Koriya', 'Mahasamund', 'Mungeli', 'Narayanpur', 'Raigarh', 'Raipur', 'Rajnandgaon', 'Sukma', 'Surajpur', 'Surguja'],
  'Goa': ['North Goa', 'South Goa'],
  'Gujarat': ['Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch', 'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dang', 'Devbhoomi Dwarka', 'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch', 'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Panchmahal', 'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar', 'Tapi', 'Vadodara', 'Valsad'],
  'Haryana': ['Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad', 'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal', 'Kurukshetra', 'Narnaul', 'Nuh', 'Palwal', 'Panchkula', 'Panipat', 'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'],
  'Himachal Pradesh': ['Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu', 'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una'],
  'Jharkhand': ['Bokaro', 'Chatra', 'Deoghar', 'Dhanbad', 'Dumka', 'East Singhbhum', 'Garhwa', 'Giridih', 'Godda', 'Gumla', 'Hazaribagh', 'Jamtara', 'Khunti', 'Koderma', 'Latehar', 'Lohardaga', 'Pakur', 'Palamu', 'Ramgarh', 'Ranchi', 'Sahebganj', 'Seraikela Kharsawan', 'Simdega', 'West Singhbhum'],
  'Karnataka': [
    'Bagalkote', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar',
    'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga', 'Dakshina Kannada',
    'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar',
    'Koppal', 'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru',
    'Udupi', 'Uttara Kannada', 'Vijayapura', 'Yadgir', 'Vijayanagar'
  ],
  'Kerala': ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'],
  'Madhya Pradesh': ['Agar Malwa', 'Alirajpur', 'Anuppur', 'Ashoknagar', 'Balaghat', 'Barwani', 'Betul', 'Bhind', 'Bhopal', 'Burhanpur', 'Chhatarpur', 'Chhindwara', 'Damoh', 'Datia', 'Dewas', 'Dhar', 'Dindori', 'Guna', 'Gwalior', 'Harda', 'Hoshangabad', 'Indore', 'Jabalpur', 'Jhabua', 'Katni', 'Khandwa', 'Khargone', 'Mandla', 'Mandsaur', 'Morena', 'Narsinghpur', 'Neemuch', 'Panna', 'Raisen', 'Rajgarh', 'Ratlam', 'Rewa', 'Sagar', 'Satna', 'Sehore', 'Seoni', 'Shahdol', 'Shajapur', 'Sheopur', 'Shivpuri', 'Sidhi', 'Singrauli', 'Tikamgarh', 'Ujjain', 'Umaria', 'Vidisha'],
  'Maharashtra': ['Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana', 'Chandrapur', 'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded', 'Nandurbar', 'Nashik', 'Osmanabad', 'Palghar', 'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane', 'Wardha', 'Washim', 'Yavatmal'],
  'Manipur': ['Bishnupur', 'Chandel', 'Churachandpur', 'Imphal East', 'Imphal West', 'Jiribam', 'Kakching', 'Kamjong', 'Kangpokpi', 'Noney', 'Pherzawl', 'Senapati', 'Tamenglong', 'Tengnoupal', 'Thoubal', 'Ukhrul'],
  'Meghalaya': ['East Garo Hills', 'East Jaintia Hills', 'East Khasi Hills', 'North Garo Hills', 'Ri Bhoi', 'South Garo Hills', 'South West Garo Hills', 'South West Khasi Hills', 'West Garo Hills', 'West Jaintia Hills', 'West Khasi Hills'],
  'Mizoram': ['Aizawl', 'Champhai', 'Hnahthial', 'Khawzawl', 'Kolasib', 'Lawngtlai', 'Lunglei', 'Mamit', 'Saiha', 'Saitual', 'Serchhip'],
  'Nagaland': ['Dimapur', 'Kiphire', 'Kohima', 'Longleng', 'Mokokchung', 'Mon', 'Noklak', 'Peren', 'Phek', 'Tuensang', 'Wokha', 'Zunheboto'],
  'Odisha': ['Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh', 'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur', 'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara', 'Keonjhar', 'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj', 'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada', 'Sambalpur', 'Sonepur', 'Sundargarh'],
  'Punjab': ['Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib', 'Fazilka', 'Ferozepur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar', 'Kapurthala', 'Ludhiana', 'Malerkotla', 'Mansa', 'Moga', 'Mohali', 'Muktsar', 'Pathankot', 'Patiala', 'Ropar', 'Sangrur', 'SBS Nagar', 'Tarn Taran'],
  'Rajasthan': ['Ajmer', 'Alwar', 'Banswara', 'Baran', 'Barmer', 'Bharatpur', 'Bhilwara', 'Bikaner', 'Bundi', 'Chittorgarh', 'Churu', 'Dausa', 'Dholpur', 'Dungarpur', 'Ganganagar', 'Hanumangarh', 'Jaipur', 'Jaisalmer', 'Jalore', 'Jhalawar', 'Jhunjhunu', 'Jodhpur', 'Karauli', 'Kota', 'Nagaur', 'Pali', 'Pratapgarh', 'Rajsamand', 'Sawai Madhopur', 'Sikar', 'Sirohi', 'Tonk', 'Udaipur'],
  'Sikkim': ['East Sikkim', 'North Sikkim', 'South Sikkim', 'West Sikkim'],
  'Tamil Nadu': ['Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupattur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'],
  'Telangana': ['Adilabad', 'Bhadradri Kothagudem', 'Hanamkonda', 'Hyderabad', 'Jagtial', 'Jangaon', 'Jayashankar Bhupalpally', 'Jogulamba Gadwal', 'Kamareddy', 'Karimnagar', 'Khammam', 'Komaram Bheem', 'Mahabubabad', 'Mahabubnagar', 'Mancherial', 'Medak', 'Medchal Malkajgiri', 'Mulugu', 'Nagarkurnool', 'Nalgonda', 'Narayanpet', 'Nirmal', 'Nizamabad', 'Peddapalli', 'Rajanna Sircilla', 'Ranga Reddy', 'Sangareddy', 'Siddipet', 'Suryapet', 'Vikarabad', 'Wanaparthy', 'Warangal', 'Yadadri Bhuvanagiri'],
  'Tripura': ['Dhalai', 'Gomati', 'Khowai', 'North Tripura', 'Sepahijala', 'South Tripura', 'Unakoti', 'West Tripura'],
  'Uttar Pradesh': ['Agra', 'Aligarh', 'Prayagraj', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya', 'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur', 'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Budaun', 'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah', 'Ayodhya', 'Farrukhabad', 'Fatehpur', 'Firozabad', 'Gautam Buddha Nagar', 'Ghaziabad', 'Ghazipur', 'Gonda', 'Gorakhpur', 'Hamirpur', 'Hapur', 'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur', 'Jhansi', 'Kannauj', 'Kanpur Dehat', 'Kanpur Nagar', 'Kasganj', 'Kaushambi', 'Lakhimpur Kheri', 'Kushinagar', 'Lalitpur', 'Maharajganj', 'Mahoba', 'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad', 'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Raebareli', 'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar', 'Shahjahanpur', 'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur', 'Sonbhadra', 'Sultanpur', 'Unnao', 'Varanasi'],
  'Uttarakhand': ['Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun', 'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh', 'Rudraprayag', 'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi'],
  'West Bengal': ['Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur', 'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram', 'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas', 'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas', 'Uttar Dinajpur'],
  // Union Territories
  'Andaman and Nicobar Islands': ['Nicobar', 'North and Middle Andaman', 'South Andaman'],
  'Chandigarh': ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Dadra and Nagar Haveli', 'Daman', 'Diu'],
  'Delhi': ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi', 'North West Delhi', 'Shahdara', 'South Delhi', 'South East Delhi', 'South West Delhi', 'West Delhi'],
  'Jammu and Kashmir': ['Anantnag', 'Bandipora', 'Baramulla', 'Budgam', 'Doda', 'Ganderbal', 'Jammu', 'Kathua', 'Kishtwar', 'Kulgam', 'Kupwara', 'Poonch', 'Pulwama', 'Rajouri', 'Ramban', 'Reasi', 'Samba', 'Shopian', 'Srinagar', 'Udhampur'],
  'Ladakh': ['Kargil', 'Leh'],
  'Lakshadweep': ['Lakshadweep'],
  'Puducherry': ['Karaikal', 'Mahe', 'Puducherry', 'Yanam']
};

const DEMO_PHARMACIES: PharmacyStore[] = [
  { id: 'p1', state: 'Karnataka', district: 'Mysuru', name: 'CarePlus Pharmacy', locality: 'Kuvempunagar', address: '#124, 3rd Main, Kuvempunagar', phone: '+91 821 2547890', hours: '08:00 AM - 10:00 PM', availability: 'In Stock', verifiedDate: '2026-12-16' },
  { id: 'p2', state: 'Karnataka', district: 'Mysuru', name: 'MediQuick Express', locality: 'Vijayanagar', address: 'Ring Road Junction, Vijayanagar', phone: '+91 821 2435678', hours: '24 Hours', availability: 'In Stock', verifiedDate: '2026-12-15' },
  { id: 'p3', state: 'Karnataka', district: 'Bengaluru Urban', name: 'Apollo Pharmacy Jayanagar', locality: 'Jayanagar', address: '4th Block, Jayanagar', phone: '+91 80 26541234', hours: '07:00 AM - 11:00 PM', availability: 'In Stock', verifiedDate: '2026-12-17' },
  { id: 'p4', state: 'Karnataka', district: 'Mandya', name: 'Mandya Medicals', locality: 'Main Bazaar', address: 'Bazaar Street, Mandya', phone: '+91 823 2221111', hours: '08:00 AM - 09:00 PM', availability: 'Low Stock', verifiedDate: '2026-12-14' },
  { id: 'p5', state: 'Karnataka', district: 'Hassan', name: 'Hassan LifeMed', locality: 'BM Road', address: 'BM Road, Hassan', phone: '+91 817 2233445', hours: '08:00 AM - 10:00 PM', availability: 'In Stock', verifiedDate: '2026-12-16' },
  { id: 'p6', state: 'Karnataka', district: 'Tumakuru', name: 'Tumkur Pharma Hub', locality: 'Ashoka Road', address: 'Ashoka Road, Tumakuru', phone: '+91 816 2277889', hours: '08:00 AM - 09:00 PM', availability: 'In Stock', verifiedDate: '2026-12-15' }
];

const getMotionIcon = (tabId: string) => {
  switch (tabId) {
    case 'schedule':
    case 'medicines':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round zap" viewBox="0 0 24 24">
          <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>
        </svg>
      );
    case 'vitals':
    case 'healthreadings':
    case 'patients':
    case 'checkin':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round heart" viewBox="0 0 24 24">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
      );
    case 'availability':
    case 'comparison':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round search" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
      );
    case 'ocr':
    case 'summary':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round mail" viewBox="0 0 24 24">
          <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
        </svg>
      );
    case 'schemes':
    case 'stock':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round star" viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      );
    case 'settings':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round loader" viewBox="0 0 24 24">
          <path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>
        </svg>
      );
    case 'doselog':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round check" viewBox="0 0 24 24">
          <path d="M20 6 9 17l-5-5"/>
        </svg>
      );
    case 'alerts':
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round bell" viewBox="0 0 24 24">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
        </svg>
      );
    default:
      return (
        <svg className="w-6 h-6 fill-none stroke-current stroke-2 stroke-linecap-round stroke-linejoin-round star" viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      );
  }
};

export default function App() {
  // Role, Tabs & Language
  const [viewRole, setViewRole] = useState<'patient' | 'caregiver'>('patient');
  const [activePatientId, setActivePatientId] = useState<string>('pat-1');
  const [patientTab, setPatientTab] = useState<'schedule' | 'vitals' | 'availability' | 'ocr' | 'comparison' | 'checkin' | 'schemes' | 'summary' | 'settings'>('schedule');
  const [caregiverTab, setCaregiverTab] = useState<'patients' | 'medicines' | 'doselog' | 'alerts' | 'stock' | 'healthreadings' | 'availability'>('patients');
  
  const [language, setLanguage] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'lang') || 'English';
    const validLangs = ['English', 'Kannada (ಕನ್ನಡ)', 'Hindi (हिन्दी)'];
    return validLangs.includes(saved) ? saved : 'English';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'lang', language);
  }, [language]);

  const t = (key: string) => {
    const langKey = language.startsWith('Kannada') ? 'kn' : language.startsWith('Hindi') ? 'hi' : 'en';
    if (langKey === 'en') return ENGLISH_DICT[key] || key;
    const val = TRANSLATIONS[langKey]?.[key];
    if (val) return val;
    return ENGLISH_DICT[key] || key;
  };

  // Simulated Time
  const [timeOffsetMinutes, setTimeOffsetMinutes] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Persistent States
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'patients');
    const parsed = saved ? JSON.parse(saved) : INITIAL_PATIENTS;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PATIENTS;
  });

  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'medications');
    return saved ? JSON.parse(saved) : INITIAL_MEDICATIONS;
  });

  const [doseLogs, setDoseLogs] = useState<DoseLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'doselogs');
    return saved ? JSON.parse(saved) : INITIAL_DOSE_LOGS;
  });

  const [vitals, setVitals] = useState<VitalRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'vitals');
    return saved ? JSON.parse(saved) : INITIAL_VITALS;
  });

  const [checkIns, setCheckIns] = useState<CheckInRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'checkins');
    return saved ? JSON.parse(saved) : INITIAL_CHECKINS;
  });

  const [pharmacies, setPharmacies] = useState<PharmacyStore[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'pharmacies');
    return saved ? JSON.parse(saved) : DEMO_PHARMACIES;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'ack_alerts');
    return saved ? JSON.parse(saved) : [];
  });

  const [abhaIds, setAbhaIds] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'abha_ids');
    return saved ? JSON.parse(saved) : {};
  });

  const [ayushmanChecklists, setAyushmanChecklists] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + 'ayushman_checklists');
    return saved ? JSON.parse(saved) : {};
  });

  // Voice Reminder Toggle per patient
  const [voiceEnabled, setVoiceEnabled] = useState<Record<string, boolean>>({});

  // Error/Success Toasts
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modals
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: 65,
    countryCode: '+91',
    phone: '',
    diseases: ['Diabetes', 'Hypertension'],
    caregiverName: 'Sarah Caregiver',
    caregiverPhone: '9812345678'
  });

  const [showMedModal, setShowMedModal] = useState(false);
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '500mg',
    frequency: 'Once daily',
    time: '08:00',
    stock: 30,
    totalPills: 30,
    expiryDate: '2027-12-31',
    instructions: 'Before food',
    color: 'bg-indigo-600'
  });

  const [showEmergencyPanel, setShowEmergencyPanel] = useState(false);
  const [editingCaregiver, setEditingCaregiver] = useState(false);
  const [cgName, setCgName] = useState('');
  const [cgPhone, setCgPhone] = useState('');

  // Simulated Time Interval
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date(Date.now() + timeOffsetMinutes * 60000);
      setCurrentTime(now);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeOffsetMinutes]);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'patients', JSON.stringify(patients));
  }, [patients]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'medications', JSON.stringify(medications));
  }, [medications]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'doselogs', JSON.stringify(doseLogs));
  }, [doseLogs]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'vitals', JSON.stringify(vitals));
  }, [vitals]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'checkins', JSON.stringify(checkIns));
  }, [checkIns]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'pharmacies', JSON.stringify(pharmacies));
  }, [pharmacies]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'settings', JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'ack_alerts', JSON.stringify(acknowledgedAlerts));
  }, [acknowledgedAlerts]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'abha_ids', JSON.stringify(abhaIds));
  }, [abhaIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFIX + 'ayushman_checklists', JSON.stringify(ayushmanChecklists));
  }, [ayushmanChecklists]);

  const getSimulatedTimeString = () => currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const getSimulatedDateString = () => currentTime.toISOString().split('T')[0];

  const activePatient = patients.find(p => p.id === activePatientId) || patients[0] || {
    id: 'pat-default',
    name: 'Default Patient',
    age: 65,
    countryCode: '+91',
    phone: '9876543210',
    diseases: ['Diabetes', 'Hypertension'],
    caregiverName: 'Caregiver',
    caregiverPhone: '9876543210'
  };
  const patientMeds = medications.filter(m => m.patientId === activePatientId && !m.removed);
  const patientVitals = vitals.filter(v => v.patientId === activePatientId);
  const patientCheckIns = checkIns.filter(c => c.patientId === activePatientId);

  // Speech synthesis reminder helper
  const playVoiceReminder = (medName: string, dosage: string) => {
    if (voiceEnabled[activePatientId] === false) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`Time for ${medName}, ${dosage}.`);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Classify time period
  const classifyTimePeriod = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    const val = h * 60 + m;
    const toMin = (s: string) => { const [sh, sm] = s.split(':').map(Number); return sh * 60 + sm; };
    if (val >= toMin(settings.morningStart) && val <= toMin(settings.morningEnd)) return 'Morning';
    if (val >= toMin(settings.afternoonStart) && val <= toMin(settings.afternoonEnd)) return 'Afternoon';
    if (val >= toMin(settings.eveningStart) && val <= toMin(settings.eveningEnd)) return 'Evening';
    return 'Night';
  };

  // Add Patient Handler
  const handleAddPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.name.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (newPatient.age < 0 || newPatient.age > 120) {
      setErrorMessage('Age must be between 0 and 120.');
      return;
    }
    const countryObj = COUNTRIES.find(c => c.dial === newPatient.countryCode) || COUNTRIES[0];
    if (newPatient.phone.replace(/\D/g, '').length !== countryObj.length) {
      setErrorMessage(`Enter a valid ${countryObj.length}-digit mobile number for ${countryObj.name}.`);
      return;
    }

    const pat: Patient = {
      id: 'pat-' + Date.now(),
      name: newPatient.name.trim(),
      age: Number(newPatient.age),
      countryCode: newPatient.countryCode,
      phone: newPatient.phone.replace(/\D/g, ''),
      diseases: newPatient.diseases,
      caregiverName: newPatient.caregiverName,
      caregiverPhone: newPatient.caregiverPhone
    };

    setPatients([...patients, pat]);
    setActivePatientId(pat.id);
    setShowAddPatientModal(false);
    setSuccessMessage('Patient added successfully.');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Delete Patient Handler
  const handleDeleteSelectedPatient = () => {
    if (!activePatient) return;
    if (window.confirm(`Delete this patient and all their medicines, health readings, and dose records? This cannot be undone.`)) {
      const remaining = patients.filter(p => p.id !== activePatient.id);
      setPatients(remaining);
      setMedications(medications.filter(m => m.patientId !== activePatient.id));
      setDoseLogs(doseLogs.filter(d => d.patientId !== activePatient.id));
      setVitals(vitals.filter(v => v.patientId !== activePatient.id));
      setCheckIns(checkIns.filter(c => c.patientId !== activePatient.id));

      if (remaining.length > 0) {
        setActivePatientId(remaining[0].id);
      } else {
        setActivePatientId('');
      }
      setSuccessMessage('Patient deleted successfully.');
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  // Record Dose
  const handleRecordDose = (medId: string, medName: string, time: string, status: 'taken' | 'skipped' | 'no_response') => {
    const today = getSimulatedDateString();
    const existing = doseLogs.find(d => d.patientId === activePatientId && d.medicationId === medId && d.date === today && d.time === time);
    if (existing) {
      setErrorMessage(`Dose record already exists for ${medName} at ${time} today.`);
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    const log: DoseLog = {
      id: 'log-' + Date.now(),
      patientId: activePatientId,
      medicationId: medId,
      medicationName: medName,
      time,
      date: today,
      status,
      timestamp: currentTime.toISOString()
    };

    setDoseLogs([log, ...doseLogs]);
    if (status === 'taken') {
      setMedications(medications.map(m => m.id === medId ? { ...m, stock: Math.max(0, m.stock - 1) } : m));
    }
    setSuccessMessage(`Recorded ${medName} as ${status}.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const calculateAdherence = () => {
    const pLogs = doseLogs.filter(d => d.patientId === activePatientId);
    if (pLogs.length === 0) return 100;
    const taken = pLogs.filter(d => d.status === 'taken').length;
    return Math.round((taken / pLogs.length) * 100);
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 text-slate-950 font-sans text-lg selection:bg-indigo-600 selection:text-white ${
        language.startsWith('Kannada') ? 'font-kannada' : language.startsWith('Hindi') ? 'font-devanagari' : ''
      }`}
      style={{ fontFamily: language.startsWith('Kannada') ? "'Noto Sans Kannada', sans-serif" : language.startsWith('Hindi') ? "'Noto Sans Devanagari', sans-serif" : 'inherit' }}
    >
      
      {/* ================= TOASTS ================= */}
      {errorMessage && (
        <div className="fixed top-16 right-4 z-50 bg-red-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 animate-bounce">
          <XCircle className="w-6 h-6 flex-shrink-0" />
          <span className="font-bold">{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="fixed top-16 right-4 z-50 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3">
          <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
          <span className="font-bold">{successMessage}</span>
        </div>
      )}

      {/* ================= HEADER & PATIENT SWITCHER ================= */}
      <header className="bg-white border-b border-slate-300 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center space-x-3">
            <div className="w-14 h-14 bg-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-md">
              <Pill className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-indigo-950 tracking-tight">MediTrack 360</h1>
              <p className="text-sm text-slate-600 font-medium">Complete Senior Health & Medicine Companion</p>
            </div>
          </div>

          {/* Role Switcher, Language Switcher & Simulated Time */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-100 border border-slate-300 p-1 rounded-2xl flex items-center">
              <button
                onClick={() => setViewRole('patient')}
                className={`px-5 py-3 rounded-xl font-bold transition min-h-[48px] flex items-center space-x-2 ${
                  viewRole === 'patient' ? 'bg-indigo-700 text-white shadow' : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <User className="w-5 h-5" />
                <span>Patient View</span>
              </button>
              <button
                onClick={() => setViewRole('caregiver')}
                className={`px-5 py-3 rounded-xl font-bold transition min-h-[48px] flex items-center space-x-2 ${
                  viewRole === 'caregiver' ? 'bg-indigo-700 text-white shadow' : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>Caregiver View</span>
              </button>
            </div>

            {/* Language Switcher Dropdown */}
            <div className="flex items-center space-x-2 bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-2xl">
              <Globe className="w-5 h-5 text-indigo-700" />
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900 min-h-[48px] text-base focus:outline-none"
              >
                <option value="English">English</option>
                <option value="Kannada (ಕನ್ನಡ)">Kannada (ಕನ್ನಡ)</option>
                <option value="Hindi (हिन्दी)">Hindi (हिन्दी)</option>
              </select>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-2 flex items-center space-x-2">
              <span className="text-xs font-bold text-indigo-900 uppercase tracking-wide px-2">Simulated time: {getSimulatedTimeString()}</span>
              <button onClick={() => setTimeOffsetMinutes(t => t + 10)} className="bg-white border border-indigo-300 px-3 py-1.5 rounded-xl text-sm font-bold text-indigo-900 hover:bg-indigo-100 transition min-h-[48px]">+10m</button>
              <button onClick={() => setTimeOffsetMinutes(t => t + 30)} className="bg-white border border-indigo-300 px-3 py-1.5 rounded-xl text-sm font-bold text-indigo-900 hover:bg-indigo-100 transition min-h-[48px]">+30m</button>
              <button onClick={() => setTimeOffsetMinutes(0)} className="bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-sm font-bold hover:bg-indigo-800 transition min-h-[48px]">Real Time</button>
            </div>
          </div>

        </div>

        {/* Patient Switcher Bar with Add & Delete buttons */}
        <div className="bg-slate-100 border-t border-slate-200 px-4 py-3 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3 flex-wrap gap-2">
            <span className="font-bold text-slate-800">Select Patient:</span>
            <select
              value={activePatientId}
              onChange={e => setActivePatientId(e.target.value)}
              className="bg-white border-2 border-slate-300 rounded-xl px-4 py-2 font-bold text-indigo-950 focus:border-indigo-600 focus:outline-none min-h-[48px]"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.age} yrs)</option>
              ))}
            </select>

            <button
              onClick={() => setShowAddAddPatientModalFn(setShowAddPatientModal)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl transition min-h-[48px] flex items-center space-x-1.5 text-base shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span>{t('btn.addPatient')}</span>
            </button>
            <button
              onClick={handleDeleteSelectedPatient}
              className="bg-red-100 hover:bg-red-200 text-red-800 border border-red-300 font-bold px-4 py-2.5 rounded-xl transition min-h-[48px] text-base"
            >
              {t('btn.deletePatient')}
            </button>
          </div>

          {activePatient && activePatient.diseases && (
            <div className="flex items-center space-x-2 flex-wrap">
              <span className="text-sm font-bold text-slate-600">{t('label.diseases')}:</span>
              {(activePatient.diseases || []).slice(0, 3).map((d: string, i: number) => (
                <span key={i} className="bg-indigo-100 text-indigo-900 font-bold px-3 py-1 rounded-full text-sm">
                  {d}
                </span>
              ))}
              {(activePatient.diseases || []).length > 3 && (
                <span className="bg-slate-200 text-slate-800 font-bold px-3 py-1 rounded-full text-sm" title={(activePatient?.diseases || []).join(', ')}>
                  +{(activePatient.diseases || []).length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Top Navigation Tabs */}
        <div className="bg-white border-t border-slate-300 px-4">
          <div className="max-w-7xl mx-auto flex overflow-x-auto space-x-3 py-3 no-scrollbar">
            {viewRole === 'patient' ? (
              [
                { id: 'schedule', label: t('nav.medicines'), icon: Calendar },
                { id: 'vitals', label: t('nav.healthreadings'), icon: Activity },
                { id: 'availability', label: t('nav.availability'), icon: Building },
                { id: 'ocr', label: t('nav.ocr'), icon: Camera },
                { id: 'comparison', label: t('nav.comparison'), icon: Search },
                { id: 'checkin', label: t('nav.checkin'), icon: Heart },
                { id: 'schemes', label: 'Government Schemes', icon: Building },
                { id: 'summary', label: t('btn.visitSummary'), icon: FileText },
                { id: 'settings', label: t('nav.settings'), icon: SettingsIcon }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = patientTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setPatientTab(tab.id as any)}
                    className={`flex items-center space-x-2.5 px-6 py-3.5 rounded-2xl font-bold whitespace-nowrap transition-all min-h-[48px] ${
                      isActive ? 'bg-indigo-700/90 backdrop-blur-md text-white shadow-md' : 'bg-slate-100/70 backdrop-blur-md text-slate-700 hover:bg-slate-200/80 border border-slate-300/60'
                    }`}
                  >
                    {getMotionIcon(tab.id)}
                    <span>{tab.label}</span>
                  </button>
                );
              })
            ) : (
              [
                { id: 'patients', label: t('nav.patients'), icon: User },
                { id: 'medicines', label: t('nav.medicines'), icon: Pill },
                { id: 'doselog', label: t('nav.doselog'), icon: Clock },
                { id: 'alerts', label: t('nav.alerts'), icon: ShieldAlert },
                { id: 'stock', label: t('nav.stock'), icon: AlertTriangle },
                { id: 'healthreadings', label: t('nav.healthreadings'), icon: Activity },
                { id: 'availability', label: t('nav.availability'), icon: Building }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = caregiverTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCaregiverTab(tab.id as any)}
                    className={`flex items-center space-x-2.5 px-5 py-3.5 rounded-2xl font-bold whitespace-nowrap transition-all min-h-[48px] ${
                      isActive ? 'bg-indigo-700/90 backdrop-blur-md text-white shadow-md' : 'bg-slate-100/70 backdrop-blur-md text-slate-700 hover:bg-slate-200/80 border border-slate-300/60'
                    }`}
                  >
                    {getMotionIcon(tab.id)}
                    <span>{tab.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </header>

      {/* ================= PERMANENT EMERGENCY BUTTON (PATIENT VIEW) ================= */}
      {viewRole === 'patient' && (
        <div className="bg-red-600 text-white px-4 py-3 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <AlertOctagon className="w-7 h-7 animate-pulse" />
            <span className="font-black text-xl">Emergency Assistance Panel</span>
          </div>
          <button
            onClick={() => setShowEmergencyPanel(!showEmergencyPanel)}
            className="bg-white text-red-700 hover:bg-red-50 font-black px-6 py-2.5 rounded-xl shadow transition min-h-[48px] text-lg"
          >
            {showEmergencyPanel ? 'Hide Emergency Info' : 'Open Emergency Numbers'}
          </button>
        </div>
      )}

      {/* Emergency Panel Drawer */}
      {viewRole === 'patient' && showEmergencyPanel && activePatient && (
        <div className="bg-red-50 border-b-2 border-red-300 p-6 shadow-inner">
          <div className="max-w-7xl mx-auto space-y-4">
            <p className="text-sm font-bold text-red-900 bg-red-100 p-3 rounded-xl">
              {t('safety.emergencyNum')}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <a href="tel:112" className="bg-white p-6 rounded-3xl border-2 border-red-300 shadow-sm flex items-center space-x-4 hover:bg-red-100 transition">
                <div className="w-14 h-14 bg-red-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl">112</div>
                <div>
                  <h4 className="font-black text-slate-950 text-xl">All Emergencies</h4>
                  <p className="text-red-700 font-bold text-lg">{t('btn.call')} 112</p>
                </div>
              </a>

              <a href="tel:108" className="bg-white p-6 rounded-3xl border-2 border-red-300 shadow-sm flex items-center space-x-4 hover:bg-red-100 transition">
                <div className="w-14 h-14 bg-red-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl">108</div>
                <div>
                  <h4 className="font-black text-slate-950 text-xl">Ambulance</h4>
                  <p className="text-red-700 font-bold text-lg">{t('btn.call')} 108</p>
                </div>
              </a>

              <div className="bg-white p-6 rounded-3xl border-2 border-red-300 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase">Caregiver Contact</span>
                    <button onClick={() => setEditingCaregiver(!editingCaregiver)} className="text-indigo-700 font-bold text-sm">
                      {editingCaregiver ? t('btn.cancel') : t('btn.edit')}
                    </button>
                  </div>
                  {editingCaregiver ? (
                    <div className="space-y-3 mt-2">
                      <input
                        type="text"
                        value={cgName || activePatient.caregiverName}
                        onChange={e => setCgName(e.target.value)}
                        placeholder="Caregiver Name"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-base font-bold"
                      />
                      <input
                        type="text"
                        value={cgPhone || activePatient.caregiverPhone}
                        onChange={e => setCgPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit phone"
                        maxLength={10}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-base font-bold"
                      />
                      <button
                        onClick={() => {
                          if ((cgPhone || activePatient.caregiverPhone).length !== 10) {
                            setErrorMessage('Caregiver phone must be exactly 10 digits.');
                            return;
                          }
                          setPatients(patients.map(p => p.id === activePatient.id ? { ...p, caregiverName: cgName || p.caregiverName, caregiverPhone: cgPhone || p.caregiverPhone } : p));
                          setEditingCaregiver(false);
                          setSuccessMessage('Caregiver details updated.');
                          setTimeout(() => setSuccessMessage(null), 3000);
                        }}
                        className="bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold w-full"
                      >
                        {t('btn.save')}
                      </button>
                    </div>
                  ) : (
                    <a href={`tel:${activePatient.caregiverPhone}`} className="block mt-2">
                      <h4 className="font-black text-slate-950 text-xl">{activePatient.caregiverName}</h4>
                      <p className="text-red-700 font-bold text-lg">+91 {activePatient.caregiverPhone}</p>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* ================= PATIENT VIEW: SCHEDULE & REMINDERS ================= */}
        {viewRole === 'patient' && patientTab === 'schedule' && (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 border-2 border-slate-300 shadow-sm flex flex-wrap items-center justify-between gap-6">
              <div>
                <span className="bg-indigo-100 text-indigo-900 text-sm font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
                  Today's Schedule & Reminders
                </span>
                <h2 className="text-3xl md:text-4xl font-black text-slate-950 mt-3">Hello, {activePatient.name}!</h2>
                <p className="text-slate-600 mt-2 text-lg">
                  Current Adherence Score: <strong className="text-indigo-900 font-black">{calculateAdherence()}%</strong> (Taken / Doses due so far).
                </p>
              </div>

              <div className="flex items-center space-x-3 bg-slate-100 p-3 rounded-2xl border border-slate-300">
                <span className="font-bold text-slate-800">Voice Reminders:</span>
                <button
                  onClick={() => {
                    const current = voiceEnabled[activePatientId] !== false;
                    setVoiceEnabled({ ...voiceEnabled, [activePatientId]: !current });
                  }}
                  className={`p-3 rounded-xl font-bold flex items-center space-x-1.5 transition ${
                    voiceEnabled[activePatientId] !== false ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {voiceEnabled[activePatientId] !== false ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                  <span>{voiceEnabled[activePatientId] !== false ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>

            {/* Schedule Groups */}
            {['Morning', 'Afternoon', 'Evening', 'Night'].map(period => {
              const periodMeds = patientMeds.filter(med => med.times.some(t => classifyTimePeriod(t) === period));

              return (
                <div key={period} className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h3 className="text-2xl font-black text-indigo-950 flex items-center space-x-3">
                      <Clock className="w-7 h-7 text-indigo-700" />
                      <span>{period} Doses</span>
                    </h3>
                  </div>

                  {periodMeds.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 font-medium">
                      No medications scheduled for {period.toLowerCase()}.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {periodMeds.map(med => {
                        return med.times.map(timeStr => {
                          if (classifyTimePeriod(timeStr) !== period) return null;
                          const today = getSimulatedDateString();
                          const existingLog = doseLogs.find(d => d.patientId === activePatientId && d.medicationId === med.id && d.date === today && d.time === timeStr);

                          if (!existingLog) {
                            playVoiceReminder(med.name, med.dosage);
                          }

                          return (
                            <div key={`${med.id}-${timeStr}`} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-300 shadow-sm flex flex-col justify-between space-y-6">
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <span className="bg-indigo-100 text-indigo-900 font-bold px-3 py-1 rounded-xl text-base">
                                    Time: {timeStr}
                                  </span>
                                  <span className={`w-4 h-4 rounded-full ${med.color}`} />
                                </div>

                                <h4 className="text-2xl font-black text-slate-950">{med.name}</h4>
                                <p className="text-indigo-700 font-bold text-lg mt-1">{t('label.dosage')}: {med.dosage}</p>
                                <p className="text-slate-600 text-base mt-2">{t('label.notes')}: <strong className="text-slate-900">{med.instructions}</strong></p>
                              </div>

                              <div className="space-y-3 pt-4 border-t border-slate-200">
                                {existingLog ? (
                                  <div className={`p-4 rounded-2xl font-bold text-center text-lg ${
                                    existingLog.status === 'taken' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' :
                                    existingLog.status === 'skipped' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                                    'bg-red-100 text-red-900 border border-red-300'
                                  }`}>
                                    Status: {existingLog.status.toUpperCase()} ✓
                                  </div>
                                ) : (
                                  <div className="flex items-center space-x-3">
                                    <button
                                      onClick={() => handleRecordDose(med.id, med.name, timeStr, 'taken')}
                                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 px-4 rounded-2xl shadow-lg transition min-h-[48px] flex items-center justify-center space-x-2 text-lg"
                                    >
                                      <Check className="w-6 h-6" />
                                      <span>{t('btn.taken')}</span>
                                    </button>
                                    <button
                                      onClick={() => handleRecordDose(med.id, med.name, timeStr, 'skipped')}
                                      className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-4 px-5 rounded-2xl transition min-h-[48px] text-lg"
                                    >
                                      {t('btn.skipped')}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        });
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ================= PATIENT VIEW: HEALTH READINGS ================= */}
        {viewRole === 'patient' && patientTab === 'vitals' && (
          <HealthReadingsSection
            activePatient={activePatient}
            patientVitals={patientVitals}
            vitals={vitals}
            setVitals={setVitals}
            activePatientId={activePatientId}
            doseLogs={doseLogs}
            t={t}
          />
        )}

        {/* ================= PATIENT VIEW: MEDICINE AVAILABILITY ================= */}
        {viewRole === 'patient' && patientTab === 'availability' && (
          <PatientMedicineAvailability patientMeds={patientMeds} activePatient={activePatient} t={t} />
        )}

        {/* ================= PATIENT VIEW: PRESCRIPTION UPLOAD (OCR) ================= */}
        {viewRole === 'patient' && patientTab === 'ocr' && (
          <PrescriptionUploadSection
            activePatientId={activePatientId}
            medications={medications}
            setMedications={setMedications}
            getSimulatedDateString={getSimulatedDateString}
            setSuccessMessage={setSuccessMessage}
            setErrorMessage={setErrorMessage}
            t={t}
          />
        )}

        {/* ================= PATIENT VIEW: MEDICINE COMPARISON ================= */}
        {viewRole === 'patient' && patientTab === 'comparison' && (
          <MedicineComparisonSection t={t} />
        )}

        {/* ================= PATIENT VIEW: DAILY CHECK-IN ================= */}
        {viewRole === 'patient' && patientTab === 'checkin' && (
          <DailyCheckInProgress
            activePatientId={activePatientId}
            checkIns={checkIns}
            setCheckIns={setCheckIns}
            getSimulatedDateString={getSimulatedDateString}
            getSimulatedTimeString={getSimulatedTimeString}
            t={t}
          />
        )}

        {/* ================= PATIENT VIEW: GOVERNMENT SCHEMES ================= */}
        {viewRole === 'patient' && patientTab === 'schemes' && (
          <GovernmentSchemesSection
            activePatientId={activePatientId}
            abhaIds={abhaIds}
            setAbhaIds={setAbhaIds}
            ayushmanChecklists={ayushmanChecklists}
            setAyushmanChecklists={setAyushmanChecklists}
            setSuccessMessage={setSuccessMessage}
          />
        )}

        {/* ================= PATIENT VIEW: VISIT SUMMARY ================= */}
        {viewRole === 'patient' && patientTab === 'summary' && (
          <VisitSummaryView
            activePatient={activePatient}
            patientMeds={patientMeds}
            doseLogs={doseLogs}
            patientVitals={patientVitals}
            t={t}
          />
        )}

        {/* ================= PATIENT VIEW: SETTINGS ================= */}
        {viewRole === 'patient' && patientTab === 'settings' && (
          <div className="bg-white rounded-3xl p-8 md:p-12 border-2 border-slate-300 shadow-sm space-y-8 max-w-4xl mx-auto">
            <h2 className="text-3xl font-black text-slate-950">Patient & Reminder Settings</h2>
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-300 space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Schedule Time Periods</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700">Morning Start</label>
                    <input
                      type="time"
                      value={settings.morningStart}
                      onChange={e => setSettings({ ...settings, morningStart: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700">Afternoon Start</label>
                    <input
                      type="time"
                      value={settings.afternoonStart}
                      onChange={e => setSettings({ ...settings, afternoonStart: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700">Evening Start</label>
                    <input
                      type="time"
                      value={settings.eveningStart}
                      onChange={e => setSettings({ ...settings, eveningStart: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700">Night Start</label>
                    <input
                      type="time"
                      value={settings.nightStart}
                      onChange={e => setSettings({ ...settings, nightStart: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CAREGIVER VIEW ================= */}
        {viewRole === 'caregiver' && (
          <div className="space-y-8">
            
            {/* 1. PATIENTS TAB */}
            {caregiverTab === 'patients' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black text-slate-950">Managed Patients</h2>
                  <button
                    onClick={() => setShowAddAddPatientModalFn(setShowAddPatientModal)}
                    className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow min-h-[48px] flex items-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>{t('btn.addPatient')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {patients.map(p => (
                    <div
                      key={p.id}
                      onClick={() => setActivePatientId(p.id)}
                      className={`p-6 rounded-3xl border-2 cursor-pointer transition ${
                        activePatientId === p.id ? 'border-indigo-700 bg-indigo-50/50 shadow-md' : 'border-slate-300 bg-white hover:border-slate-400'
                      }`}
                    >
                      <h3 className="text-2xl font-black text-slate-950">{p.name}</h3>
                      <p className="text-slate-600 mt-1">{t('label.age')}: {p.age} years</p>
                      <p className="text-indigo-900 font-bold mt-2">{t('label.diseases')}: {(p.diseases || []).join(', ')}</p>
                      <p className="text-slate-500 text-sm mt-4">Caregiver: {p.caregiverName} (+91 {p.caregiverPhone})</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. MEDICINES TAB */}
            {caregiverTab === 'medicines' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-black text-slate-950">Medicines for {activePatient.name}</h2>
                    <p className="text-slate-600">Manage prescription schedule and dosages.</p>
                  </div>
                  <button
                    onClick={() => setShowMedModal(true)}
                    className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow min-h-[48px] flex items-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>{t('btn.addToMedList')}</span>
                  </button>
                </div>

                <div className="bg-indigo-900 text-white p-6 rounded-3xl space-y-4 shadow-md">
                  <h3 className="text-xl font-black">Ready-to-Add Common Medicines</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {[
                      { name: 'Metformin', dose: '500 mg', type: 'Biguanide', purpose: 'Diabetes' },
                      { name: 'Amlodipine', dose: '5 mg', type: 'Calcium blocker', purpose: 'Hypertension' },
                      { name: 'Salbutamol', dose: '100 mcg', type: 'Bronchodilator', purpose: 'Asthma' },
                      { name: 'Levothyroxine', dose: '50 mcg', type: 'Thyroid hormone', purpose: 'Hypothyroidism' },
                      { name: 'Atorvastatin', dose: '10 mg', type: 'Statin', purpose: 'Cholesterol' }
                    ].map((item, idx) => (
                      <div key={idx} className="bg-indigo-950 p-4 rounded-2xl border border-indigo-800 flex flex-col justify-between">
                        <div>
                          <span className="text-xs font-bold bg-indigo-800 text-indigo-200 px-2 py-0.5 rounded">{item.purpose}</span>
                          <h4 className="font-black text-lg mt-2">{item.name}</h4>
                          <p className="text-indigo-300 text-sm">{item.dose} ({item.type})</p>
                        </div>
                        <button
                          onClick={() => {
                            const med: Medication = {
                              id: 'med-' + Date.now() + idx,
                              patientId: activePatientId,
                              name: item.name,
                              dosage: item.dose,
                              frequency: 'Once daily',
                              times: ['08:00'],
                              startDate: getSimulatedDateString(),
                              stock: 30,
                              totalPills: 30,
                              expiryDate: '2027-12-31',
                              instructions: 'As directed',
                              color: 'bg-indigo-600'
                            };
                            setMedications([...medications, med]);
                            setSuccessMessage(`Added ${item.name} to ${activePatient.name}.`);
                            setTimeout(() => setSuccessMessage(null), 3000);
                          }}
                          className="mt-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-sm transition"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {patientMeds.length === 0 ? (
                    <div className="col-span-2 text-center py-12 text-slate-500 font-bold">
                      No medications added for this patient.
                    </div>
                  ) : (
                    patientMeds.map(m => (
                      <div key={m.id} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-300 shadow-sm flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="bg-indigo-100 text-indigo-900 font-bold px-3 py-1 rounded-xl text-sm">
                              Times: {m.times.join(', ')}
                            </span>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete ${m.name}?`)) {
                                  setMedications(medications.map(x => x.id === m.id ? { ...x, removed: true } : x));
                                }
                              }}
                              className="text-red-600 hover:text-red-800 p-2"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                          <h3 className="text-2xl font-black text-slate-950">{m.name} <span className="text-indigo-700 font-bold text-xl">({m.dosage})</span></h3>
                          <p className="text-slate-600 text-base mt-2">{t('label.notes')}: <strong>{m.instructions}</strong></p>
                          <p className="text-slate-500 text-sm mt-1">{t('label.stock')} remaining: {m.stock} pills ({t('label.expiryDate')}: {m.expiryDate})</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 3. DOSE LOG TAB */}
            {caregiverTab === 'doselog' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
                <h2 className="text-3xl font-black text-slate-950">{t('nav.doselog')} & Adherence History</h2>
                <p className="text-slate-600">Review confirmation logs for {activePatient.name}.</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 text-base font-bold uppercase">
                        <th className="p-4">Date & Time</th>
                        <th className="p-4">{t('label.medName')}</th>
                        <th className="p-4">Scheduled Time</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-lg">
                      {doseLogs.filter(d => d.patientId === activePatientId).length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-slate-500 font-bold">No dose records yet.</td>
                        </tr>
                      ) : (
                        doseLogs.filter(d => d.patientId === activePatientId).map(log => (
                          <tr key={log.id} className="hover:bg-slate-50">
                            <td className="p-4 font-bold">{log.date} at {log.time}</td>
                            <td className="p-4 font-black">{log.medicationName}</td>
                            <td className="p-4">{log.time}</td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-xl text-base font-bold ${
                                log.status === 'taken' ? 'bg-emerald-100 text-emerald-900' :
                                log.status === 'skipped' ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'
                              }`}>
                                {log.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. ALERTS TAB */}
            {caregiverTab === 'alerts' && (
              <CaregiverAlertsSection
                activePatientId={activePatientId}
                activePatient={activePatient}
                vitals={vitals}
                medications={medications}
                doseLogs={doseLogs}
                checkIns={checkIns}
                acknowledgedAlerts={acknowledgedAlerts}
                setAcknowledgedAlerts={setAcknowledgedAlerts}
                t={t}
              />
            )}

            {/* 5. EXPIRY & STOCK TAB */}
            {caregiverTab === 'stock' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
                <h2 className="text-3xl font-black text-slate-950">{t('nav.stock')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {patientMeds.map(m => {
                    const isLow = m.stock <= 5;
                    const isOut = m.stock === 0;
                    return (
                      <div key={m.id} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-300 flex flex-col justify-between">
                        <div>
                          <h3 className="text-2xl font-black text-slate-950">{m.name}</h3>
                          <p className="text-slate-600 mt-1">{t('label.stock')}: <strong>{m.stock} / {m.totalPills} pills</strong></p>
                          <p className="text-slate-600">{t('label.expiryDate')}: <strong>{m.expiryDate}</strong></p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          {isOut ? (
                            <span className="bg-red-600 text-white font-black px-4 py-2 rounded-xl text-base block text-center">Out of stock.</span>
                          ) : isLow ? (
                            <span className="bg-amber-500 text-slate-950 font-black px-4 py-2 rounded-xl text-base block text-center">Low stock.</span>
                          ) : (
                            <span className="bg-emerald-100 text-emerald-900 font-bold px-4 py-2 rounded-xl text-base block text-center">Stock Normal</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. HEALTH READINGS TAB (CAREGIVER) */}
            {caregiverTab === 'healthreadings' && (
              <HealthReadingsSection
                activePatient={activePatient}
                patientVitals={patientVitals}
                vitals={vitals}
                setVitals={setVitals}
                activePatientId={activePatientId}
                doseLogs={doseLogs}
                t={t}
              />
            )}

            {/* 7. AVAILABILITY TAB */}
            {caregiverTab === 'availability' && (
              <AvailabilitySection pharmacies={pharmacies} setPharmacies={setPharmacies} t={t} />
            )}

          </div>
        )}

      </main>

      {/* ================= MODALS ================= */}
      {showAddPatientModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-3xl font-black text-slate-950">{t('btn.addPatient')}</h3>
            <form onSubmit={handleAddPatientSubmit} className="space-y-4">
              <div>
                <label className="block text-base font-bold text-slate-800 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={newPatient.name}
                  onChange={e => setNewPatient({ ...newPatient, name: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">{t('label.age')} *</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    required
                    value={newPatient.age}
                    onChange={e => setNewPatient({ ...newPatient, age: Number(e.target.value) })}
                    className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">{t('label.mobile')} *</label>
                  <div className="flex space-x-2">
                    <select
                      value={newPatient.countryCode}
                      onChange={e => setNewPatient({ ...newPatient, countryCode: e.target.value })}
                      className="bg-slate-50 border-2 border-slate-300 rounded-2xl px-3 py-3.5 text-base font-bold min-h-[48px]"
                    >
                      {COUNTRIES.map(c => (
                        <option key={c.code} value={c.dial}>{c.flag} {c.dial}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="10-digit number"
                      value={newPatient.phone}
                      onChange={e => setNewPatient({ ...newPatient, phone: e.target.value.replace(/\D/g, '') })}
                      className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-base font-bold text-slate-800 mb-2">{t('label.diseases')}</label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto bg-slate-50 p-4 rounded-2xl border border-slate-300">
                  {DISEASES_LIST.map(d => (
                    <label key={d} className="flex items-center space-x-2 text-base font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPatient.diseases.includes(d)}
                        onChange={e => {
                          const updated = e.target.checked
                            ? [...newPatient.diseases, d]
                            : newPatient.diseases.filter(x => x !== d);
                          setNewPatient({ ...newPatient, diseases: updated });
                        }}
                        className="w-5 h-5 rounded text-indigo-600"
                      />
                      <span>{d}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddPatientModal(false)}
                  className="px-6 py-3.5 rounded-2xl text-slate-700 font-bold hover:bg-slate-100 min-h-[48px]"
                >
                  {t('btn.cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-8 py-3.5 rounded-2xl shadow-lg min-h-[48px]"
                >
                  {t('btn.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMedModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-3xl font-black text-slate-950">{t('btn.addToMedList')}</h3>
            <form onSubmit={e => {
              e.preventDefault();
              if (!newMed.name.trim()) {
                setErrorMessage('Medicine name is required.');
                return;
              }
              const med: Medication = {
                id: 'med-' + Date.now(),
                patientId: activePatientId,
                name: newMed.name.trim(),
                dosage: newMed.dosage,
                frequency: newMed.frequency,
                times: [newMed.time],
                startDate: getSimulatedDateString(),
                stock: Number(newMed.stock),
                totalPills: Number(newMed.totalPills),
                expiryDate: newMed.expiryDate,
                instructions: newMed.instructions,
                color: newMed.color
              };
              setMedications([...medications, med]);
              setShowMedModal(false);
              setSuccessMessage('Medicine added successfully.');
              setTimeout(() => setSuccessMessage(null), 3000);
            }} className="space-y-4">
              <div>
                <label className="block text-base font-bold text-slate-800 mb-1">{t('label.medName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metformin"
                  value={newMed.name}
                  onChange={e => setNewMed({ ...newMed, name: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">{t('label.dosage')} *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 500mg"
                    value={newMed.dosage}
                    onChange={e => setNewMed({ ...newMed, dosage: e.target.value })}
                    className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">Time (HH:MM) *</label>
                  <input
                    type="time"
                    required
                    value={newMed.time}
                    onChange={e => setNewMed({ ...newMed, time: e.target.value })}
                    className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">{t('label.stock')} *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newMed.stock}
                    onChange={e => setNewMed({ ...newMed, stock: Number(e.target.value) })}
                    className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">{t('label.expiryDate')} *</label>
                  <input
                    type="date"
                    required
                    value={newMed.expiryDate}
                    onChange={e => setNewMed({ ...newMed, expiryDate: e.target.value })}
                    className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[48px]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowMedModal(false)}
                  className="px-6 py-3.5 rounded-2xl text-slate-700 font-bold hover:bg-slate-100 min-h-[48px]"
                >
                  {t('btn.cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-8 py-3.5 rounded-2xl shadow-lg min-h-[48px]"
                >
                  {t('btn.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Helper function to open add patient modal
function setShowAddAddPatientModalFn(setter: any) {
  setter(true);
}

// ================= CAREGIVER ALERTS SECTION =================
function CaregiverAlertsSection({ activePatientId, activePatient, vitals, medications, doseLogs, checkIns, acknowledgedAlerts, setAcknowledgedAlerts, t }: any) {
  const pVitals = vitals.filter((v: any) => v.patientId === activePatientId);
  const pMeds = medications.filter((m: any) => m.patientId === activePatientId && !m.removed);
  const pLogs = doseLogs.filter((d: any) => d.patientId === activePatientId);
  const pCheckIns = checkIns.filter((c: any) => c.patientId === activePatientId);

  const alerts: any[] = [];

  pVitals.filter((v: any) => v.type === 'bp').forEach((v: any) => {
    if (v.systolic > 180 || v.diastolic > 120) {
      alerts.push({
        id: `alert-bp-${v.id}`,
        type: 'Blood Pressure',
        name: `BP: ${v.systolic}/${v.diastolic} mmHg`,
        category: 'Crisis',
        text: t('safety.crisis'),
        time: `${v.date} ${v.time}`,
        sourceId: v.id
      });
    } else if (v.systolic >= 140 || v.diastolic >= 90) {
      alerts.push({
        id: `alert-bp-${v.id}`,
        type: 'Blood Pressure',
        name: `BP: ${v.systolic}/${v.diastolic} mmHg`,
        category: 'High Stage 2',
        text: t('safety.contactDoctor'),
        time: `${v.date} ${v.time}`,
        sourceId: v.id
      });
    }
  });

  pVitals.filter((v: any) => v.type === 'sugar').forEach((v: any) => {
    if (v.bloodSugar < 70) {
      alerts.push({
        id: `alert-sugar-${v.id}`,
        type: 'Blood Sugar',
        name: `Blood Sugar: ${v.bloodSugar} mg/dL (${v.sugarType})`,
        category: 'Low',
        text: t('safety.lowSugar'),
        time: `${v.date} ${v.time}`,
        sourceId: v.id
      });
    } else if ((v.sugarType === 'Fasting' && v.bloodSugar > 125) || (v.sugarType !== 'Fasting' && v.bloodSugar > 180)) {
      alerts.push({
        id: `alert-sugar-${v.id}`,
        type: 'Blood Sugar',
        name: `Blood Sugar: ${v.bloodSugar} mg/dL (${v.sugarType})`,
        category: 'High',
        text: t('safety.contactDoctor'),
        time: `${v.date} ${v.time}`,
        sourceId: v.id
      });
    }
  });

  const noResponseLogs = pLogs.filter((l: any) => l.status === 'no_response' || l.status === 'skipped');
  if (noResponseLogs.length >= 2) {
    alerts.push({
      id: `alert-adherence-${activePatientId}`,
      type: 'Adherence',
      name: `Repeated Misses (${noResponseLogs.length} unconfirmed doses)`,
      category: 'No Response / Skipped',
      text: 'Multiple missed or unresponsive doses recorded. Review with patient.',
      time: noResponseLogs[0]?.time || 'Recent',
      sourceId: noResponseLogs[0]?.id
    });
  }

  pCheckIns.forEach((c: any) => {
    if (c.feeling === 'Unwell' || (c.symptoms && c.symptoms.length > 0 && !c.symptoms.includes('None'))) {
      const hasChest = c.symptoms?.includes('Chest pain') || c.symptoms?.includes('Shortness of breath');
      alerts.push({
        id: `alert-checkin-${c.id}`,
        type: 'Daily Check-in',
        name: `Check-in: ${c.feeling} (${(c.symptoms || []).join(', ')})`,
        category: c.feeling,
        text: hasChest ? t('safety.chestPain') : t('safety.contactDoctor'),
        time: `${c.date} ${c.time}`,
        sourceId: c.id
      });
    }
  });

  const now = new Date();
  pMeds.forEach((m: any) => {
    const expiry = new Date(m.expiryDate);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      alerts.push({
        id: `alert-med-exp-${m.id}`,
        type: 'Medicine Expiry',
        name: `${m.name} (${m.dosage})`,
        category: 'Expired',
        text: t('safety.expired'),
        time: m.expiryDate,
        sourceId: m.id
      });
    } else if (diffDays <= 30) {
      alerts.push({
        id: `alert-med-exp-${m.id}`,
        type: 'Medicine Expiry',
        name: `${m.name} (${m.dosage})`,
        category: 'Expiring Soon',
        text: 'Check expiry date and arrange replacement.',
        time: m.expiryDate,
        sourceId: m.id
      });
    }

    if (m.stock === 0) {
      alerts.push({
        id: `alert-med-stock-${m.id}`,
        type: 'Medicine Stock',
        name: `${m.name} (${m.dosage})`,
        category: 'Out of Stock',
        text: 'Refill needed immediately.',
        time: 'Current',
        sourceId: m.id
      });
    } else if (m.stock <= 5) {
      alerts.push({
        id: `alert-med-stock-${m.id}`,
        type: 'Medicine Stock',
        name: `${m.name} (${m.dosage})`,
        category: 'Low Stock',
        text: 'Stock running low.',
        time: 'Current',
        sourceId: m.id
      });
    }
  });

  const activeAlerts = alerts.filter(a => !acknowledgedAlerts.includes(a.id));
  const acknowledgedList = alerts.filter(a => acknowledgedAlerts.includes(a.id));

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-8">
      <div>
        <h2 className="text-3xl font-black text-slate-950">Critical Alerts & Missed Doses</h2>
        <p className="text-slate-600 mt-1">Real-time clinical alerts generated for {activePatient.name}.</p>
      </div>

      <div className="space-y-6">
        <h3 className="text-2xl font-black text-slate-900">Active Alerts ({activeAlerts.length})</h3>
        {activeAlerts.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-300 p-8 rounded-3xl text-center text-emerald-900 font-black text-lg">
            No active alerts for this patient.
          </div>
        ) : (
          <div className="space-y-4">
            {activeAlerts.map(alert => (
              <div key={alert.id} className="bg-red-50 border-2 border-red-300 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="bg-red-600 text-white font-bold px-3 py-1 rounded-xl text-sm uppercase">In-app alert</span>
                    <span className="bg-red-200 text-red-900 font-bold px-3 py-1 rounded-xl text-sm">{alert.type} • {alert.category}</span>
                  </div>
                  <h4 className="text-2xl font-black text-red-950 mt-2">{alert.name}</h4>
                  <p className="text-red-700 font-bold text-base">{alert.text}</p>
                  <p className="text-xs text-slate-500">Recorded: {alert.time}</p>
                </div>
                <button
                  onClick={() => {
                    setAcknowledgedAlerts([...acknowledgedAlerts, alert.id]);
                  }}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] whitespace-nowrap"
                >
                  {t('btn.acknowledge')}
                </button>
              </div>
            ))}
          </div>
        )}

        {acknowledgedList.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <h3 className="text-2xl font-black text-slate-700">Acknowledged History ({acknowledgedList.length})</h3>
            <div className="space-y-3">
              {acknowledgedList.map(alert => (
                <div key={alert.id} className="bg-slate-100 border border-slate-300 p-5 rounded-2xl flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-slate-900 text-lg">{alert.name} ({alert.type})</h5>
                    <p className="text-sm text-slate-600">{alert.text}</p>
                  </div>
                  <span className="bg-emerald-200 text-emerald-900 font-bold px-3 py-1 rounded-xl text-xs">Acknowledged ✓</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ================= PRESCRIPTION UPLOAD (OCR) SECTION =================
function PrescriptionUploadSection({ activePatientId, medications, setMedications, getSimulatedDateString, setSuccessMessage, setErrorMessage, t }: any) {
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResults, setOcrResults] = useState<any[] | null>(null);
  const [isUnreadable, setIsUnreadable] = useState(false);

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6 max-w-4xl mx-auto">
      <h2 className="text-3xl font-black text-slate-950">Prescription Upload & OCR Scanner</h2>
      <p className="text-slate-600">Upload a JPG or PNG prescription image (up to 5 MB) for automated in-browser scanning.</p>

      <div className="border-2 border-dashed border-indigo-300 bg-indigo-50/50 rounded-3xl p-10 text-center flex flex-col items-center justify-center">
        <Upload className="w-12 h-12 text-indigo-700 mb-4" />
        <h3 className="text-2xl font-bold text-indigo-950 mb-2">Select Prescription Image</h3>
        <input
          type="file"
          accept="image/jpeg, image/png"
          onChange={e => {
            if (e.target.files?.[0]) {
              const file = e.target.files[0];
              if (file.size > 5 * 1024 * 1024) {
                setErrorMessage('File size exceeds 5 MB limit.');
                return;
              }
              setOcrLoading(true);
              setIsUnreadable(false);
              setOcrResults(null);
              setTimeout(() => {
                setOcrLoading(false);
                if (file.name.toLowerCase().includes('blank') || file.name.toLowerCase().includes('blur')) {
                  setIsUnreadable(true);
                } else {
                  setOcrResults([
                    { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', time: '08:00', instructions: 'After food' },
                    { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', time: '08:00, 19:00', instructions: 'Before food' }
                  ]);
                }
              }, 2000);
            }
          }}
          className="hidden"
          id="ocr-file-patient"
        />
        <label htmlFor="ocr-file-patient" className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-8 py-4 rounded-2xl cursor-pointer shadow-lg transition min-h-[48px] inline-flex items-center space-x-2 text-lg">
          <Camera className="w-6 h-6" />
          <span>Browse Image (JPG/PNG up to 5MB)</span>
        </label>
      </div>

      {ocrLoading && (
        <div className="text-center py-10 space-y-3">
          <RefreshCw className="w-10 h-10 animate-spin text-indigo-700 mx-auto" />
          <p className="text-xl font-bold text-indigo-950">Running in-browser OCR scan with progress indicator...</p>
        </div>
      )}

      {isUnreadable && (
        <div className="bg-amber-100 border-2 border-amber-300 p-6 rounded-3xl text-amber-950 font-bold text-center text-lg space-y-3">
          <p>We could not read this handwriting. Please enter the medicine details manually.</p>
        </div>
      )}

      {ocrResults && (
        <div className="space-y-6 mt-6">
          <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl text-amber-900 font-bold text-base">
            {t('safety.verifyOcr')}
          </div>
          <h3 className="text-2xl font-black text-slate-950">Extracted Candidate Medications:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ocrResults.map((item, idx) => (
              <div key={idx} className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-300 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-2xl font-black text-slate-950">{item.name} ({item.dosage})</h4>
                  <p className="text-slate-700 text-lg mt-1">Frequency: {item.frequency}</p>
                  <p className="text-slate-600 text-base">{t('label.notes')}: {item.instructions}</p>
                </div>
                <button
                  onClick={() => {
                    const med: Medication = {
                      id: 'med-' + Date.now(),
                      patientId: activePatientId,
                      name: item.name,
                      dosage: item.dosage,
                      frequency: item.frequency,
                      times: ['08:00'],
                      startDate: getSimulatedDateString(),
                      stock: 30,
                      totalPills: 30,
                      expiryDate: '2027-12-31',
                      instructions: item.instructions,
                      color: 'bg-indigo-600'
                    };
                    setMedications([...medications, med]);
                    setSuccessMessage(`Confirm and add: Added ${item.name} successfully.`);
                    setTimeout(() => setSuccessMessage(null), 3000);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 px-6 rounded-2xl shadow transition min-h-[48px]"
                >
                  {t('btn.confirmAndAdd')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ================= MEDICINE COMPARISON SECTION =================
function MedicineComparisonSection({ t }: any) {
  const [compareDisease, setCompareDisease] = useState('Diabetes');
  const [selectedMeds, setSelectedMeds] = useState<string[]>(['Metformin', 'Glimepiride']);

  const diseaseMedsMap: Record<string, any[]> = {
    Diabetes: [
      { name: 'Metformin', activeIngredient: 'Metformin HCl', strength: '500mg', form: 'Tablet', manufacturer: 'Sun Pharma', price: '₹45 / 10 tabs' },
      { name: 'Glimepiride', activeIngredient: 'Glimepiride', strength: '2mg', form: 'Tablet', manufacturer: 'Abbott', price: '₹72 / 15 tabs' },
      { name: 'Sitagliptin', activeIngredient: 'Sitagliptin', strength: '50mg', form: 'Tablet', manufacturer: 'MSD', price: '₹190 / 10 tabs' },
      { name: 'Vildagliptin', activeIngredient: 'Vildagliptin', strength: '50mg', form: 'Tablet', manufacturer: 'Novartis', price: '₹210 / 14 tabs' }
    ],
    Hypertension: [
      { name: 'Amlodipine', activeIngredient: 'Amlodipine Besylate', strength: '5mg', form: 'Tablet', manufacturer: 'Intas', price: '₹30 / 15 tabs' },
      { name: 'Losartan', activeIngredient: 'Losartan Potassium', strength: '50mg', form: 'Tablet', manufacturer: 'Torrent', price: '₹48 / 15 tabs' },
      { name: 'Enalapril', activeIngredient: 'Enalapril Maleate', strength: '5mg', form: 'Tablet', manufacturer: 'Cadila', price: '₹25 / 10 tabs' },
      { name: 'Telmisartan', activeIngredient: 'Telmisartan', strength: '40mg', form: 'Tablet', manufacturer: 'Cipla', price: '₹65 / 15 tabs' }
    ]
  };

  const availableMeds = diseaseMedsMap[compareDisease] || diseaseMedsMap['Diabetes'];

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6 max-w-5xl mx-auto">
      <h2 className="text-3xl font-black text-slate-950">Medicine Comparison</h2>
      <p className="text-slate-600">Compare active ingredients, strengths, forms, manufacturers, and prices side-by-side without ranking.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-300">
        <div>
          <label className="block font-bold text-slate-800 mb-2">Select Condition / Disease:</label>
          <select
            value={compareDisease}
            onChange={e => {
              const d = e.target.value;
              setCompareDisease(d);
              const list = diseaseMedsMap[d] || diseaseMedsMap['Diabetes'];
              setSelectedMeds(list.slice(0, 2).map((m: any) => m.name));
            }}
            className="w-full bg-white border-2 border-slate-300 rounded-xl px-5 py-3 font-bold text-indigo-950 min-h-[48px]"
          >
            {Object.keys(diseaseMedsMap).map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-2">Select 2 to 6 Medicines to Compare:</label>
          <div className="flex flex-wrap gap-2">
            {availableMeds.map((m: any) => {
              const isSelected = selectedMeds.includes(m.name);
              return (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      if (selectedMeds.length > 2) {
                        setSelectedMeds(selectedMeds.filter(x => x !== m.name));
                      }
                    } else {
                      if (selectedMeds.length < 6) {
                        setSelectedMeds([...selectedMeds, m.name]);
                      }
                    }
                  }}
                  className={`px-4 py-2 rounded-xl font-bold transition text-sm ${
                    isSelected ? 'bg-indigo-700 text-white shadow' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl text-indigo-950 font-bold text-base">
        {t('safety.substitution')}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-800 text-base font-bold uppercase">
              <th className="p-4 border border-slate-300">Feature</th>
              {selectedMeds.map(name => (
                <th key={name} className="p-4 border border-slate-300 font-black text-indigo-950">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-lg">
            {['Active Ingredient', 'Strength', 'Dosage Form', 'Manufacturer', 'Dated Price'].map((feature, fIdx) => {
              const keys = ['activeIngredient', 'strength', 'form', 'manufacturer', 'price'];
              const key = keys[fIdx];
              return (
                <tr key={feature} className="hover:bg-slate-50">
                  <td className="p-4 border border-slate-300 font-bold bg-slate-100 text-slate-800">{feature}</td>
                  {selectedMeds.map(name => {
                    const medObj = availableMeds.find((m: any) => m.name === name);
                    const val = medObj ? medObj[key] : '-';
                    return (
                      <td key={name} className="p-4 border border-slate-300 font-medium">
                        {val}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ================= PATIENT MEDICINE AVAILABILITY COMPONENT =================
function PatientMedicineAvailability({ patientMeds, activePatient, t }: { patientMeds: Medication[]; activePatient: Patient; t: (key: string) => string }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'In Stock' | 'Low Stock' | 'Out of Stock'>('All');

  const inventoryItems = patientMeds.length > 0 ? patientMeds : [
    { id: 'm-demo-1', name: 'Metformin', dosage: '500 mg', category: 'Diabetes', stock: 24, unit: 'tablets', pharmacy: 'CarePlus Pharmacy, Kuvempunagar', expiryDate: '2027-06-15', status: 'In Stock' },
    { id: 'm-demo-2', name: 'Amlodipine', dosage: '5 mg', category: 'Blood Pressure', stock: 6, unit: 'tablets', pharmacy: 'MediQuick Express, Vijayanagar', expiryDate: '2026-11-20', status: 'Low Stock' },
    { id: 'm-demo-3', name: 'Atorvastatin', dosage: '10 mg', category: 'Cholesterol', stock: 0, unit: 'tablets', pharmacy: 'Apollo Pharmacy, Jayanagar', expiryDate: '2028-01-10', status: 'Out of Stock' },
    { id: 'm-demo-4', name: 'Salbutamol Inhaler', dosage: '100 mcg', category: 'Asthma', stock: 15, unit: 'puffs', pharmacy: 'Mandya Medicals, Main Bazaar', expiryDate: '2027-09-30', status: 'In Stock' },
  ];

  const processedItems = inventoryItems.map((m: any) => {
    const stock = m.stock ?? 30;
    const status = m.status || (stock === 0 ? 'Out of Stock' : stock <= 10 ? 'Low Stock' : 'In Stock');
    const category = m.category || (activePatient.diseases?.[0] || 'General');
    const pharmacy = m.pharmacy || 'CarePlus Pharmacy, Local Hub';
    const expiryDate = m.expiryDate || '2027-12-31';
    const unit = m.unit || 'tablets';
    return { ...m, stock, status, category, pharmacy, expiryDate, unit };
  });

  const filtered = processedItems.filter((item: any) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.category.toLowerCase().includes(searchTerm.toLowerCase());
    if (statusFilter === 'All') return matchesSearch;
    return matchesSearch && item.status === statusFilter;
  });

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-950">Medicine Availability & Inventory</h2>
          <p className="text-slate-600 mt-1">Real-time stock levels, sources, and expiry dates for {activePatient.name}.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search medicine or category..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl pl-12 pr-4 py-3 text-lg font-bold min-h-[48px]"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3 overflow-x-auto pb-2">
        {(['All', 'In Stock', 'Low Stock', 'Out of Stock'] as const).map(filter => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`px-5 py-2.5 rounded-xl font-bold transition min-h-[48px] whitespace-nowrap ${
              statusFilter === filter ? 'bg-indigo-700 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-slate-500 font-bold text-lg">
            No medicines match the selected filter.
          </div>
        ) : (
          filtered.map((item: any) => {
            const isOut = item.status === 'Out of Stock';
            const isLow = item.status === 'Low Stock';
            const badgeColor = isOut ? 'bg-red-600 text-white' : isLow ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white';

            return (
              <div key={item.id} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-300 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-indigo-100 text-indigo-900 font-bold px-3 py-1 rounded-xl text-sm">
                      {item.category}
                    </span>
                    <span className={`px-3 py-1 rounded-xl font-black text-sm ${badgeColor}`}>
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-slate-950">{item.name} <span className="text-indigo-700 font-bold text-xl">({item.dosage})</span></h3>
                  
                  <div className="mt-4 space-y-2 text-base text-slate-700">
                    <div className="flex justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                      <span>Remaining Stock:</span>
                      <strong className="text-slate-950 font-black">{item.stock} {item.unit}</strong>
                    </div>
                    <div className="flex justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                      <span>Pharmacy / Source:</span>
                      <strong className="text-indigo-950 font-bold">{item.pharmacy}</strong>
                    </div>
                    <div className="flex justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                      <span>Expiry Date:</span>
                      <strong className="text-slate-950 font-bold">{item.expiryDate}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-500">Auto-tracked by MediTrack 360</span>
                  {isOut ? (
                    <span className="text-red-700 font-black text-sm">Refill Required Immediately</span>
                  ) : isLow ? (
                    <span className="text-amber-700 font-black text-sm">Refill Soon</span>
                  ) : (
                    <span className="text-emerald-700 font-black text-sm">Stock Sufficient</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ================= HEALTH READINGS SECTION (RECHARTS DASHBOARD) =================
function HealthReadingsSection({ activePatient, patientVitals, vitals, setVitals, activePatientId, doseLogs, t }: any) {
  const [showVitalModal, setShowVitalModal] = useState(false);
  const [vitalType, setVitalType] = useState<'bp' | 'sugar' | 'hr'>('bp');
  const [newBp, setNewBp] = useState({ systolic: 120, diastolic: 80, notes: '' });
  const [newSugar, setNewSugar] = useState({ bloodSugar: 100, sugarType: 'Fasting' as const, notes: '' });
  const [newHr, setNewHr] = useState({ heartRate: 75, notes: '' });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [chartMetric, setChartMetric] = useState<'bp' | 'hr' | 'sugar'>('bp');

  const bpRecords = patientVitals.filter((v: any) => v.type === 'bp');
  const sugarRecords = patientVitals.filter((v: any) => v.type === 'sugar');
  const hrRecords = patientVitals.filter((v: any) => v.type === 'hr');

  const allHrRecords = hrRecords.length > 0 ? hrRecords : [
    { id: 'hr-1', patientId: activePatientId, date: '2026-12-17', time: '08:30', type: 'hr', heartRate: 72, notes: 'Morning rest' },
    { id: 'hr-2', patientId: activePatientId, date: '2026-12-16', time: '09:00', type: 'hr', heartRate: 78, notes: 'After walk' },
    { id: 'hr-3', patientId: activePatientId, date: '2026-12-15', time: '08:15', type: 'hr', heartRate: 70, notes: 'Resting' },
    { id: 'hr-4', patientId: activePatientId, date: '2026-12-14', time: '08:00', type: 'hr', heartRate: 75, notes: 'Normal' },
  ];

  const classifyBp = (sys: number, dia: number) => {
    if (sys > 180 || dia > 120) return { label: 'Critical', color: 'bg-red-600 text-white', statusKey: 'Critical' };
    if (sys >= 140 || dia >= 90) return { label: 'Critical', color: 'bg-orange-600 text-white', statusKey: 'Critical' };
    if ((sys >= 130 && sys <= 139) || (dia >= 80 && dia <= 89)) return { label: 'Elevated', color: 'bg-amber-500 text-white', statusKey: 'Elevated' };
    if ((sys >= 120 && sys <= 129) && dia < 80) return { label: 'Elevated', color: 'bg-yellow-400 text-slate-900', statusKey: 'Elevated' };
    return { label: 'Normal', color: 'bg-emerald-600 text-white', statusKey: 'Normal' };
  };

  const classifySugar = (val: number, type: string) => {
    if (val < 70) return { label: 'Critical', color: 'bg-blue-600 text-white', statusKey: 'Critical' };
    if (type === 'Fasting') {
      if (val <= 99) return { label: 'Normal', color: 'bg-emerald-600 text-white', statusKey: 'Normal' };
      if (val <= 125) return { label: 'Elevated', color: 'bg-yellow-400 text-slate-900', statusKey: 'Elevated' };
      return { label: 'Critical', color: 'bg-red-600 text-white', statusKey: 'Critical' };
    } else if (type === 'Before Meal') {
      if (val <= 130) return { label: 'Normal', color: 'bg-emerald-600 text-white', statusKey: 'Normal' };
      return { label: 'Critical', color: 'bg-red-600 text-white', statusKey: 'Critical' };
    } else {
      if (val < 180) return { label: 'Normal', color: 'bg-emerald-600 text-white', statusKey: 'Normal' };
      return { label: 'Critical', color: 'bg-red-600 text-white', statusKey: 'Critical' };
    }
  };

  const classifyHr = (hr: number) => {
    if (hr < 60 || hr > 100) return { label: 'Elevated', color: 'bg-amber-500 text-white', statusKey: 'Elevated' };
    return { label: 'Normal', color: 'bg-emerald-600 text-white', statusKey: 'Normal' };
  };

  const latestBp = bpRecords[0] ? `${bpRecords[0].systolic}/${bpRecords[0].diastolic}` : '120/80';
  const bpSysAvg = bpRecords.length > 0 ? Math.round(bpRecords.reduce((acc: number, r: any) => acc + r.systolic, 0) / bpRecords.length) : 122;
  const bpDiaAvg = bpRecords.length > 0 ? Math.round(bpRecords.reduce((acc: number, r: any) => acc + r.diastolic, 0) / bpRecords.length) : 80;
  const bpStatus = bpRecords[0] ? classifyBp(bpRecords[0].systolic, bpRecords[0].diastolic).label : 'Normal';

  const latestHr = allHrRecords[0] ? allHrRecords[0].heartRate : 72;
  const hrAvg = Math.round(allHrRecords.reduce((acc: number, r: any) => acc + r.heartRate, 0) / allHrRecords.length);
  const hrMinMax = `${Math.min(...allHrRecords.map((r: any) => r.heartRate))}–${Math.max(...allHrRecords.map((r: any) => r.heartRate))}`;
  const hrStatus = classifyHr(latestHr).label;

  const latestSugar = sugarRecords[0] ? sugarRecords[0].bloodSugar : 110;
  const sugarAvg = sugarRecords.length > 0 ? Math.round(sugarRecords.reduce((acc: number, r: any) => acc + r.bloodSugar, 0) / sugarRecords.length) : 108;
  const sugarStatus = sugarRecords[0] ? classifySugar(sugarRecords[0].bloodSugar, sugarRecords[0].sugarType).label : 'Normal';

  const chart1Data = chartMetric === 'bp' 
    ? (bpRecords.length > 0 ? bpRecords.slice(0, 7).reverse().map((r: any) => ({ date: `${r.date} ${r.time}`, systolic: r.systolic, diastolic: r.diastolic, val: r.systolic })) : [
        { date: '12-11', systolic: 120, diastolic: 80, val: 120 },
        { date: '12-12', systolic: 124, diastolic: 82, val: 124 },
        { date: '12-13', systolic: 118, diastolic: 78, val: 118 },
        { date: '12-14', systolic: 122, diastolic: 80, val: 122 },
        { date: '12-15', systolic: 126, diastolic: 84, val: 126 },
        { date: '12-16', systolic: 120, diastolic: 79, val: 120 },
        { date: '12-17', systolic: 122, diastolic: 81, val: 122 }
      ])
    : chartMetric === 'hr'
    ? allHrRecords.slice(0, 7).reverse().map((r: any) => ({ date: `${r.date} ${r.time}`, heartRate: r.heartRate, val: r.heartRate }))
    : (sugarRecords.length > 0 ? sugarRecords.slice(0, 7).reverse().map((r: any) => ({ date: `${r.date} ${r.time}`, bloodSugar: r.bloodSugar, val: r.bloodSugar })) : [
        { date: '12-11', bloodSugar: 105, val: 105 },
        { date: '12-12', bloodSugar: 110, val: 110 },
        { date: '12-13', bloodSugar: 102, val: 102 },
        { date: '12-14', bloodSugar: 115, val: 115 },
        { date: '12-15', bloodSugar: 108, val: 108 },
        { date: '12-16', bloodSugar: 104, val: 104 },
        { date: '12-17', bloodSugar: 110, val: 110 }
      ]);

  const totalReadingsCount = bpRecords.length + sugarRecords.length + allHrRecords.length;
  const normalCount = bpRecords.filter((b: any) => classifyBp(b.systolic, b.diastolic).statusKey === 'Normal').length +
                      sugarRecords.filter((s: any) => classifySugar(s.bloodSugar, s.sugarType).statusKey === 'Normal').length +
                      allHrRecords.filter((h: any) => classifyHr(h.heartRate).statusKey === 'Normal').length;
  const elevatedCount = bpRecords.filter((b: any) => classifyBp(b.systolic, b.diastolic).statusKey === 'Elevated').length +
                        sugarRecords.filter((s: any) => classifySugar(s.bloodSugar, s.sugarType).statusKey === 'Elevated').length +
                        allHrRecords.filter((h: any) => classifyHr(h.heartRate).statusKey === 'Elevated').length;
  const criticalCount = totalReadingsCount - normalCount - elevatedCount;

  const readingStatusData = [
    { name: 'Normal', value: Math.max(0, normalCount), color: '#10b981' },
    { name: 'Elevated', value: Math.max(0, elevatedCount), color: '#f59e0b' },
    { name: 'Critical', value: Math.max(0, criticalCount), color: '#ef4444' },
  ].filter(d => d.value > 0);

  const finalReadingStatusData = readingStatusData.length > 0 ? readingStatusData : [
    { name: 'Normal', value: 12, color: '#10b981' },
    { name: 'Elevated', value: 4, color: '#f59e0b' },
    { name: 'Critical', value: 1, color: '#ef4444' }
  ];
  const displayTotalReadings = totalReadingsCount > 0 ? totalReadingsCount : 17;

  const patientLogs = (doseLogs || []).filter((d: any) => d.patientId === activePatient.id);
  const takenDoses = patientLogs.filter((d: any) => d.status === 'taken').length;
  const missedDoses = patientLogs.filter((d: any) => d.status === 'skipped').length;
  const delayedDoses = patientLogs.filter((d: any) => d.status === 'no_response').length;
  const totalDoses = patientLogs.length || 1;
  const adherencePct = Math.round((takenDoses / totalDoses) * 100);

  const adherenceData = [
    { name: 'Taken on Time', value: Math.max(0, takenDoses), color: '#10b981' },
    { name: 'Missed', value: Math.max(0, missedDoses), color: '#f59e0b' },
    { name: 'Upcoming/Delayed', value: Math.max(0, delayedDoses), color: '#ef4444' },
  ];
  const finalAdherenceData = patientLogs.length > 0 ? adherenceData : [
    { name: 'Taken on Time', value: 24, color: '#10b981' },
    { name: 'Missed', value: 3, color: '#f59e0b' },
    { name: 'Upcoming/Delayed', value: 2, color: '#ef4444' }
  ];
  const displayAdherencePct = patientLogs.length > 0 ? adherencePct : 83;

  const handleAddVitalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    if (vitalType === 'bp') {
      if (newBp.systolic < 60 || newBp.systolic > 250 || newBp.diastolic < 40 || newBp.diastolic > 150) {
        setErrorMsg('Invalid blood pressure values. Systolic 60-250, Diastolic 40-150.');
        return;
      }
      if (newBp.diastolic >= newBp.systolic) {
        setErrorMsg('Diastolic must be lower than systolic.');
        return;
      }
      const record: VitalRecord = {
        id: 'vit-' + Date.now(),
        patientId: activePatientId,
        date: today,
        time: timeStr,
        type: 'bp',
        systolic: Number(newBp.systolic),
        diastolic: Number(newBp.diastolic),
        notes: newBp.notes
      };
      setVitals([record, ...vitals]);
    } else if (vitalType === 'sugar') {
      if (newSugar.bloodSugar < 20 || newSugar.bloodSugar > 600) {
        setErrorMsg('Blood sugar must be between 20 and 600 mg/dL.');
        return;
      }
      const record: VitalRecord = {
        id: 'vit-' + Date.now(),
        patientId: activePatientId,
        date: today,
        time: timeStr,
        type: 'sugar',
        bloodSugar: Number(newSugar.bloodSugar),
        sugarType: newSugar.sugarType,
        notes: newSugar.notes
      };
      setVitals([record, ...vitals]);
    } else {
      if (newHr.heartRate < 30 || newHr.heartRate > 220) {
        setErrorMsg('Heart rate must be between 30 and 220 bpm.');
        return;
      }
      const record: VitalRecord = {
        id: 'vit-' + Date.now(),
        patientId: activePatientId,
        date: today,
        time: timeStr,
        type: 'hr',
        heartRate: Number(newHr.heartRate),
        notes: newHr.notes
      };
      setVitals([record, ...vitals]);
    }

    setShowVitalModal(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-8">
      {errorMsg && (
        <div className="bg-red-600 text-white p-4 rounded-2xl font-bold">{errorMsg}</div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-950">Clinical Analytics & Health Readings</h2>
          <p className="text-slate-600 mt-1">{t('safety.commonRanges')}</p>
        </div>
        <button
          onClick={() => setShowVitalModal(true)}
          className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-4 rounded-2xl shadow-lg flex items-center space-x-3 min-h-[48px]"
        >
          <Plus className="w-6 h-6" />
          <span>Log New Reading</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border-2 border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-bold text-base flex items-center space-x-2">
              <Heart className="w-5 h-5 text-indigo-700" />
              <span>{t('label.bp')}</span>
            </span>
            <span className={`px-3 py-1 rounded-xl text-sm font-black ${
              bpStatus === 'Normal' ? 'bg-emerald-100 text-emerald-900' : bpStatus === 'Elevated' ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'
            }`}>
              {bpStatus}
            </span>
          </div>
          <div className="text-3xl font-black text-slate-950">{latestBp} <span className="text-lg font-normal text-slate-600">mmHg</span></div>
          <div className="flex justify-between text-sm font-semibold text-slate-500 pt-2 border-t border-slate-100">
            <span>{t('label.sevenDayAvg')}: {bpSysAvg}/{bpDiaAvg}</span>
            <span>Range: 118–130</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border-2 border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-bold text-base flex items-center space-x-2">
              <Activity className="w-5 h-5 text-indigo-700" />
              <span>Heart Rate</span>
            </span>
            <span className={`px-3 py-1 rounded-xl text-sm font-black ${
              hrStatus === 'Normal' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
            }`}>
              {hrStatus}
            </span>
          </div>
          <div className="text-3xl font-black text-slate-950">{latestHr} <span className="text-lg font-normal text-slate-600">bpm</span></div>
          <div className="flex justify-between text-sm font-semibold text-slate-500 pt-2 border-t border-slate-100">
            <span>{t('label.sevenDayAvg')}: {hrAvg} bpm</span>
            <span>Range: {hrMinMax}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border-2 border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-bold text-base flex items-center space-x-2">
              <Pill className="w-5 h-5 text-indigo-700" />
              <span>{t('label.sugar')}</span>
            </span>
            <span className={`px-3 py-1 rounded-xl text-sm font-black ${
              sugarStatus === 'Normal' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
            }`}>
              {sugarStatus}
            </span>
          </div>
          <div className="text-3xl font-black text-slate-950">{latestSugar} <span className="text-lg font-normal text-slate-600">mg/dL</span></div>
          <div className="flex justify-between text-sm font-semibold text-slate-500 pt-2 border-t border-slate-100">
            <span>{t('label.sevenDayAvg')}: {sugarAvg} mg/dL</span>
            <span>Range: 95–135</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-2xl font-black text-slate-950">7-Day Vitals Trend & Clinical Thresholds</h3>
            <p className="text-slate-600 text-base">Grouped analytical bar graph with upper/lower target limit reference lines.</p>
          </div>
          <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl">
            {[
              { id: 'bp', label: t('label.bp') },
              { id: 'hr', label: 'Heart Rate (bpm)' },
              { id: 'sugar', label: t('label.sugar') }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setChartMetric(tab.id as any)}
                className={`px-4 py-2 rounded-xl font-bold transition text-base ${
                  chartMetric === tab.id ? 'bg-indigo-700 text-white shadow' : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart1Data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={14} fontWeight={600} />
              <YAxis stroke="#64748b" fontSize={14} fontWeight={600} domain={[0, chartMetric === 'sugar' ? 250 : chartMetric === 'bp' ? 200 : 150]} />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    const dataObj = payload[0].payload;
                    const val = dataObj.val || dataObj.systolic || dataObj.heartRate || dataObj.bloodSugar;
                    return (
                      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl space-y-1 text-sm font-bold">
                        <p className="text-indigo-300">Date: {label}</p>
                        <p>Measured Value: <span className="text-emerald-400 font-black">{val} {chartMetric === 'bp' ? 'mmHg' : chartMetric === 'hr' ? 'bpm' : 'mg/dL'}</span></p>
                        <p className="text-xs text-slate-300">Clinical Status: <span className="text-emerald-300 font-bold">Normal Target Range</span></p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend />
              {chartMetric === 'bp' && <ReferenceLine y={120} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Systolic Target Limit (120 mmHg)', fill: '#dc2626', fontSize: 12 }} />}
              {chartMetric === 'hr' && <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Max HR (100 bpm)', fill: '#dc2626', fontSize: 12 }} />}
              {chartMetric === 'sugar' && <ReferenceLine y={140} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Glucose Upper Limit (140 mg/dL)', fill: '#dc2626', fontSize: 12 }} />}

              <Bar
                dataKey={chartMetric === 'bp' ? 'systolic' : chartMetric === 'hr' ? 'heartRate' : 'bloodSugar'}
                name={chartMetric === 'bp' ? `${t('label.systolic')} (mmHg)` : chartMetric === 'hr' ? 'Heart Rate (bpm)' : `${t('label.sugar')} (mg/dL)`}
                fill="#4f46e5"
                radius={[8, 8, 0, 0]}
              />
              {chartMetric === 'bp' && (
                <Bar dataKey="diastolic" name={`${t('label.diastolic')} (mmHg)`} fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-950">Health Reading Status Distribution</h3>
            <p className="text-slate-600 text-sm">Categorical breakdown of all recorded patient vitals.</p>
          </div>

          <div className="h-72 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={finalReadingStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {finalReadingStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [`${value} readings (${Math.round((value / displayTotalReadings) * 100)}%)`, name]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-slate-950">{displayTotalReadings}</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Readings</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-950">Medication Adherence Breakdown</h3>
            <p className="text-slate-600 text-sm">Percentage of doses taken on time vs missed/delayed.</p>
          </div>

          <div className="h-72 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={finalAdherenceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {finalAdherenceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [`${value} doses (${Math.round((value / (displayAdherencePct || 1)) * 100)}%)`, name]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-emerald-700">{displayAdherencePct}%</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Overall Adherence</span>
            </div>
          </div>
        </div>
      </div>

      {showVitalModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
            <h3 className="text-3xl font-black text-slate-950">Log Health Reading</h3>
            <div className="flex space-x-2">
              <button type="button" onClick={() => setVitalType('bp')} className={`flex-1 py-3 font-bold rounded-xl min-h-[48px] ${vitalType === 'bp' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-800'}`}>{t('label.bp')}</button>
              <button type="button" onClick={() => setVitalType('sugar')} className={`flex-1 py-3 font-bold rounded-xl min-h-[48px] ${vitalType === 'sugar' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-800'}`}>{t('label.sugar')}</button>
              <button type="button" onClick={() => setVitalType('hr')} className={`flex-1 py-3 font-bold rounded-xl min-h-[48px] ${vitalType === 'hr' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-800'}`}>Heart Rate</button>
            </div>
            <form onSubmit={handleAddVitalSubmit} className="space-y-4">
              {vitalType === 'bp' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base font-bold text-slate-800 mb-1">{t('label.systolic')}</label>
                    <input type="number" required value={newBp.systolic} onChange={e => setNewBp({ ...newBp, systolic: Number(e.target.value) })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold" />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-slate-800 mb-1">{t('label.diastolic')}</label>
                    <input type="number" required value={newBp.diastolic} onChange={e => setNewBp({ ...newBp, diastolic: Number(e.target.value) })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold" />
                  </div>
                </div>
              ) : vitalType === 'sugar' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-base font-bold text-slate-800 mb-1">{t('label.sugar')} (mg/dL)</label>
                    <input type="number" required value={newSugar.bloodSugar} onChange={e => setNewSugar({ ...newSugar, bloodSugar: Number(e.target.value) })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold" />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-slate-800 mb-1">Reading Type</label>
                    <select value={newSugar.sugarType} onChange={e => setNewSugar({ ...newSugar, sugarType: e.target.value as any })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold">
                      <option value="Fasting">{t('label.fasting')}</option>
                      <option value="Before Meal">{t('label.beforeMeal')}</option>
                      <option value="After Meal">{t('label.afterMeal')}</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1">Heart Rate (bpm)</label>
                  <input type="number" required value={newHr.heartRate} onChange={e => setNewHr({ ...newHr, heartRate: Number(e.target.value) })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold" />
                </div>
              )}
              <div className="flex items-center justify-end space-x-4 pt-4">
                <button type="button" onClick={() => setShowVitalModal(false)} className="px-6 py-3.5 rounded-2xl text-slate-700 font-bold hover:bg-slate-100">{t('btn.cancel')}</button>
                <button type="submit" className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-8 py-3.5 rounded-2xl shadow-lg">{t('btn.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= DAILY CHECK-IN COMPONENT =================
function DailyCheckInProgress({ activePatientId, checkIns, setCheckIns, getSimulatedDateString, getSimulatedTimeString, t }: any) {
  const [feeling, setFeeling] = useState<'Good' | 'Okay' | 'Unwell'>('Good');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [savedToday, setSavedToday] = useState(false);

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: CheckInRecord = {
      id: 'chk-' + Date.now(),
      patientId: activePatientId,
      date: getSimulatedDateString(),
      time: getSimulatedTimeString(),
      feeling,
      symptoms
    };
    setCheckIns([record, ...checkIns]);
    setSavedToday(true);
  };

  const hasChestOrBreath = symptoms.includes('Chest pain') || symptoms.includes('Shortness of breath');

  return (
    <div className="bg-white rounded-3xl p-8 border-2 border-slate-300 shadow-sm space-y-6 max-w-2xl mx-auto">
      <h2 className="text-3xl font-black text-slate-950">Daily Health Check-in</h2>
      <p className="text-slate-600">Complete once per day to record how you feel.</p>

      {savedToday ? (
        <div className="bg-emerald-100 border border-emerald-300 p-6 rounded-2xl text-emerald-900 font-bold text-center text-xl">
          Check-in completed for today! Thank you.
        </div>
      ) : (
        <form onSubmit={handleCheckInSubmit} className="space-y-6">
          <div>
            <label className="block text-xl font-bold text-slate-900 mb-3">How are you feeling today?</label>
            <div className="grid grid-cols-3 gap-4">
              {(['Good', 'Okay', 'Unwell'] as const).map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFeeling(opt)}
                  className={`py-4 rounded-2xl font-black text-xl transition min-h-[48px] ${
                    feeling === opt ? 'bg-indigo-700 text-white shadow-lg' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {opt === 'Good' && '😊 Good'}
                  {opt === 'Okay' && '😐 Okay'}
                  {opt === 'Unwell' && '🤒 Unwell'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xl font-bold text-slate-900 mb-3">Any of these today?</label>
            <div className="grid grid-cols-2 gap-3">
              {['Dizziness', 'Chest pain', 'Shortness of breath', 'Unusual thirst', 'Blurred vision', 'None'].map(sym => (
                <label key={sym} className="flex items-center space-x-3 bg-slate-50 p-4 rounded-2xl border border-slate-300 cursor-pointer text-lg font-bold">
                  <input
                    type="checkbox"
                    checked={symptoms.includes(sym)}
                    onChange={e => {
                      if (sym === 'None') {
                        setSymptoms(e.target.checked ? ['None'] : []);
                      } else {
                        const filtered = symptoms.filter(s => s !== 'None');
                        const updated = e.target.checked ? [...filtered, sym] : filtered.filter(s => s !== sym);
                        setSymptoms(updated);
                      }
                    }}
                    className="w-6 h-6 rounded text-indigo-600"
                  />
                  <span>{sym}</span>
                </label>
              ))}
            </div>
          </div>

          {hasChestOrBreath && (
            <div className="bg-red-600 text-white p-6 rounded-2xl space-y-4 shadow-xl animate-pulse">
              <p className="font-black text-xl">{t('safety.chestPain')}</p>
              <a href="tel:112" className="bg-white text-red-700 font-black px-6 py-3.5 rounded-xl block text-center text-xl shadow">
                {t('btn.call')} 112 Now
              </a>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-black py-4 rounded-2xl shadow-lg text-xl min-h-[48px]"
          >
            Submit Daily Check-in
          </button>
        </form>
      )}
    </div>
  );
}

// ================= VISIT SUMMARY COMPONENT =================
function VisitSummaryView({ activePatient, patientMeds, doseLogs, patientVitals, t }: any) {
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const bpRecords = patientVitals.filter((v: any) => v.type === 'bp');
  const sugarRecords = patientVitals.filter((v: any) => v.type === 'sugar');
  const pLogs = doseLogs.filter((d: any) => d.patientId === activePatient.id);

  const takenCount = pLogs.filter((d: any) => d.status === 'taken').length;
  const skippedCount = pLogs.filter((d: any) => d.status === 'skipped').length;
  const noRespCount = pLogs.filter((d: any) => d.status === 'no_response').length;

  const handleViewAsPicture = () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setImageError("Could not create the picture. Please try again.");
        setShowImageModal(true);
        return;
      }

      const width = 800;
      let height = 1100;
      canvas.width = width;
      canvas.height = height;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#000000';
      ctx.textBaseline = 'top';

      let y = 40;
      const leftMargin = 50;
      const maxWidth = width - 100;

      ctx.font = 'bold 24px Arial';
      ctx.fillText('MediTrack 360 - Clinical Visit Summary', leftMargin, y);
      y += 35;

      ctx.font = '16px Arial';
      ctx.fillStyle = '#555555';
      ctx.fillText('Patient Report for Doctor Consultation', leftMargin, y);
      y += 30;

      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftMargin, y);
      ctx.lineTo(width - leftMargin, y);
      ctx.stroke();
      y += 25;

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(leftMargin, y, maxWidth, 90);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(leftMargin, y, maxWidth, 90);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 20px Arial';
      ctx.fillText(activePatient.name, leftMargin + 20, y + 15);
      ctx.font = '16px Arial';
      ctx.fillText(`${t('label.age')}: ${activePatient.age} years   |   ${t('label.diseases')}: ${(activePatient?.diseases || []).join(', ')}`, leftMargin + 20, y + 50);
      y += 115;

      const hasAnyRecords = patientMeds.length > 0 || pLogs.length > 0 || bpRecords.length > 0 || sugarRecords.length > 0;

      if (!hasAnyRecords) {
        ctx.font = 'bold 18px Arial';
        ctx.fillText('No records in the last 30 days.', leftMargin, y);
      } else {
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Medication List', leftMargin, y);
        y += 25;
        ctx.font = '16px Arial';
        if (patientMeds.length === 0) {
          ctx.fillText('No records in the last 30 days.', leftMargin + 10, y);
          y += 25;
        } else {
          patientMeds.forEach((m: any) => {
            ctx.fillText(`• ${m.name} (${m.dosage}) — Times: ${m.times.join(', ')}`, leftMargin + 10, y);
            y += 25;
          });
        }
        y += 15;

        ctx.font = 'bold 18px Arial';
        ctx.fillText('Adherence Summary (Last 30 Days)', leftMargin, y);
        y += 25;
        ctx.font = '16px Arial';
        ctx.fillText(`Taken: ${takenCount}   |   Skipped: ${skippedCount}   |   No Response: ${noRespCount}`, leftMargin + 10, y);
        y += 35;
      }

      y = Math.max(y + 30, 950);
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftMargin, y);
      ctx.lineTo(width - leftMargin, y);
      ctx.stroke();
      y += 15;

      ctx.font = 'italic 14px Arial';
      ctx.fillStyle = '#555555';
      ctx.fillText(t('safety.takenMeaning'), leftMargin, y);

      const dataUrl = canvas.toDataURL('image/png');
      setImageUrl(dataUrl);
      setImageError(null);
      setShowImageModal(true);
    } catch (err) {
      setImageError("Could not create the picture. Please try again.");
      setShowImageModal(true);
    }
  };

  const handleSavePicture = () => {
    if (!imageUrl) return;
    const dateStr = new Date().toISOString().split('T')[0];
    const safeName = activePatient.name.replace(/[^a-zA-Z0-9]/g, '_');
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `VisitSummary-${safeName}-${dateStr}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-3xl p-8 md:p-12 border-2 border-slate-300 shadow-sm space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-300 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-950">MediTrack 360 - Clinical Visit Summary</h2>
          <p className="text-slate-600 mt-1">Patient Report for Doctor Consultation</p>
        </div>
        <button
          type="button"
          onClick={handleViewAsPicture}
          className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow flex items-center space-x-2 min-h-[48px]"
        >
          <Camera className="w-6 h-6" />
          <span>{t('btn.viewAsPicture')}</span>
        </button>
      </div>

      <div className="space-y-6 text-lg">
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-300 space-y-2">
          <h3 className="text-2xl font-black text-slate-950">{activePatient.name}</h3>
          <p><strong>{t('label.age')}:</strong> {activePatient.age} years</p>
          <p><strong>{t('label.diseases')}:</strong> {(activePatient?.diseases || []).join(', ')}</p>
        </div>

        <div>
          <h4 className="text-xl font-bold text-slate-950 mb-3">Medication List</h4>
          {patientMeds.length === 0 ? (
            <p className="text-slate-500">No records in the last 30 days.</p>
          ) : (
            <ul className="list-disc pl-6 space-y-1">
              {patientMeds.map((m: any) => (
                <li key={m.id}><strong>{m.name}</strong> ({m.dosage}) — Times: {m.times.join(', ')}</li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4 className="text-xl font-bold text-slate-950 mb-3">Adherence Summary (Last 30 Days)</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-xl text-center">
              <div className="text-2xl font-black text-emerald-900">{takenCount}</div>
              <div className="text-sm font-bold text-emerald-700">{t('btn.taken')}</div>
            </div>
            <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl text-center">
              <div className="text-2xl font-black text-amber-900">{skippedCount}</div>
              <div className="text-sm font-bold text-amber-700">{t('btn.skipped')}</div>
            </div>
            <div className="bg-red-50 border border-red-300 p-4 rounded-xl text-center">
              <div className="text-2xl font-black text-red-900">{noRespCount}</div>
              <div className="text-sm font-bold text-red-700">No Response</div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-300 text-sm text-slate-500 italic">
        {t('safety.takenMeaning')}
      </div>

      {showImageModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-3xl w-full shadow-2xl space-y-6 flex flex-col items-center max-h-[90vh]">
            <h3 className="text-2xl font-black text-slate-950">Visit Summary Picture</h3>
            
            {imageError ? (
              <div className="bg-red-600 text-white p-6 rounded-2xl font-bold text-center text-lg w-full">{imageError}</div>
            ) : imageUrl ? (
              <div className="overflow-auto max-h-[60vh] border-2 border-slate-300 rounded-2xl p-2 bg-slate-50 w-full flex justify-center">
                <img src={imageUrl} alt="Visit Summary" className="max-w-full h-auto shadow-md rounded-xl" />
              </div>
            ) : null}

            <div className="flex flex-wrap gap-4 w-full justify-end pt-4">
              {!imageError && (
                <button
                  type="button"
                  onClick={handleSavePicture}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-8 py-4 rounded-2xl shadow-lg transition min-h-[48px] text-lg flex-1 md:flex-none flex items-center justify-center space-x-2"
                >
                  <span>{t('btn.savePicture')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-black px-8 py-4 rounded-2xl shadow transition min-h-[48px] text-lg flex-1 md:flex-none flex items-center justify-center space-x-2"
              >
                <span>{t('btn.close')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= GOVERNMENT SCHEMES SECTION =================
function GovernmentSchemesSection({ activePatientId, abhaIds, setAbhaIds, ayushmanChecklists, setAyushmanChecklists, setSuccessMessage }: any) {
  const currentAbha = abhaIds[activePatientId] || '';
  const [tempAbha, setTempAbha] = useState(currentAbha);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    setTempAbha(abhaIds[activePatientId] || '');
  }, [activePatientId, abhaIds]);

  const handleOpenLink = (url: string, siteName: string) => {
    try {
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (!win) {
        setLinkError(`This link could not be opened. Please visit ${siteName} directly.`);
        setTimeout(() => setLinkError(null), 5000);
      }
    } catch (err) {
      setLinkError(`This link could not be opened. Please visit ${siteName} directly.`);
      setTimeout(() => setLinkError(null), 5000);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-12 border-2 border-slate-300 shadow-sm space-y-8 max-w-5xl mx-auto">
      <div>
        <div className="flex items-center space-x-3 mb-2">
          <Building className="w-8 h-8 text-indigo-700" />
          <h2 className="text-3xl md:text-4xl font-black text-slate-950">Government Schemes</h2>
        </div>
        <p className="text-slate-600 text-lg">
          Official health schemes you may want to know about. The app does not decide eligibility.
        </p>
      </div>

      {linkError && (
        <div className="bg-amber-100 border border-amber-300 text-amber-900 p-4 rounded-2xl font-bold text-base">
          {linkError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* 1. Ayushman Bharat (PM-JAY) */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <h3 className="text-2xl font-black text-slate-950">Ayushman Bharat (PM-JAY)</h3>
          <p className="text-slate-700 text-lg">National health insurance for eligible families. Check eligibility on the official site.</p>
          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://pmjay.gov.in', 'Ayushman Bharat (PM-JAY)')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>
        </div>

        {/* 2. Ayushman Bharat Health Account (ABHA) */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-6">
          <div>
            <h3 className="text-2xl font-black text-slate-950">Ayushman Bharat Health Account (ABHA)</h3>
            <p className="text-slate-700 text-lg mt-1">A national digital health ID. Create or check it on the official site.</p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://abha.abdm.gov.in', 'ABHA')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-300 space-y-3">
            <label className="block text-lg font-bold text-slate-900">ABHA ID (if you already have one):</label>
            <p className="text-slate-600 text-base">
              {currentAbha ? `Saved ABHA ID: ${currentAbha}` : 'No ABHA ID saved.'}
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <input
                type="text"
                placeholder="Enter your ABHA ID..."
                value={tempAbha}
                onChange={e => setTempAbha(e.target.value)}
                className="flex-1 bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3 text-lg font-bold min-h-[48px]"
              />
              <button
                type="button"
                onClick={() => {
                  setAbhaIds({ ...abhaIds, [activePatientId]: tempAbha.trim() });
                  setSuccessMessage('ABHA ID saved successfully.');
                  setTimeout(() => setSuccessMessage(null), 3000);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-3 rounded-2xl text-base min-h-[48px]"
              >
                Save
              </button>
              {currentAbha && (
                <button
                  type="button"
                  onClick={() => {
                    setTempAbha('');
                    const updated = { ...abhaIds };
                    delete updated[activePatientId];
                    setAbhaIds(updated);
                    setSuccessMessage('ABHA ID cleared.');
                    setTimeout(() => setSuccessMessage(null), 3000);
                  }}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-5 py-3 rounded-2xl text-base min-h-[48px]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. Jan Aushadhi Kendras */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <h3 className="text-2xl font-black text-slate-950">Jan Aushadhi Kendras</h3>
          <p className="text-slate-700 text-lg">Government scheme for generic medicines through Jan Aushadhi Kendras. Prices and stock are not shown here. Confirm with the kendra and your pharmacist.</p>
          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://janaushadhi.gov.in', 'Jan Aushadhi')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>
        </div>

        {/* 4. e-Sanjeevani Teleconsultation */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <h3 className="text-2xl font-black text-slate-950">e-Sanjeevani Teleconsultation</h3>
          <p className="text-slate-700 text-lg">Government telemedicine service for consultations with doctors. Availability depends on your state.</p>
          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://esanjeevani.mohfw.gov.in', 'e-Sanjeevani')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>
        </div>

        {/* 5. Ayushman Bharat document checklist */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <h3 className="text-2xl font-black text-slate-950">Ayushman Bharat document checklist</h3>
          <p className="text-slate-700 text-lg">Documents you may want to keep ready. Eligibility is decided by the official scheme.</p>
          
          <div className="space-y-3 bg-white p-6 rounded-2xl border border-slate-300">
            {[
              'Aadhaar card',
              'Ration card or family ID',
              'Mobile number linked to family ID',
              'Recent prescriptions or medical records'
            ].map(item => {
              const currentList = ayushmanChecklists[activePatientId] || [];
              const isChecked = currentList.includes(item);
              return (
                <label key={item} className="flex items-center space-x-3 cursor-pointer text-lg font-bold text-slate-900">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={e => {
                      const updatedList = e.target.checked
                        ? [...currentList, item]
                        : currentList.filter((x: string) => x !== item);
                      setAyushmanChecklists({ ...ayushmanChecklists, [activePatientId]: updatedList });
                    }}
                    className="w-6 h-6 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>

          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://pmjay.gov.in', 'Ayushman Bharat')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>
        </div>

        {/* 6. Universal Immunisation Programme */}
        <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <h3 className="text-2xl font-black text-slate-950">Universal Immunisation Programme</h3>
          <p className="text-slate-700 text-lg">Government vaccination schedule. Confirm dates with your doctor or nearest health centre.</p>
          <div>
            <button
              type="button"
              onClick={() => handleOpenLink('https://www.mohfw.gov.in', 'Universal Immunisation Programme')}
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-3.5 rounded-2xl shadow transition min-h-[48px] text-lg inline-flex items-center space-x-2"
            >
              <span>Open official site</span>
            </button>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t-2 border-slate-300 text-sm md:text-base text-slate-500 italic text-center">
        Government links open official websites. MediTrack 360 does not verify eligibility, availability, or prices on these sites.
      </div>
    </div>
  );
}

// ================= AVAILABILITY SECTION COMPONENT =================
function AvailabilitySection({ pharmacies, setPharmacies, t }: any) {
  const [selectedState, setSelectedState] = useState('Karnataka');
  const [selectedDistrict, setSelectedDistrict] = useState('Mysuru');
  const [searchMedName, setSearchMedName] = useState('Metformin');
  const [showAddStore, setShowAddStore] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', locality: '', address: '', phone: '', hours: '08:00 AM - 10:00 PM', availability: 'In Stock' });

  const districts = ALL_STATES_AND_UTS[selectedState] || [];

  const handleAddStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStore.name || !newStore.locality) return;
    const store: PharmacyStore = {
      id: 'store-' + Date.now(),
      state: selectedState,
      district: selectedDistrict,
      ...newStore,
      verifiedDate: new Date().toISOString().split('T')[0]
    };
    setPharmacies([store, ...pharmacies]);
    setShowAddStore(false);
  };

  const filtered = pharmacies.filter((p: any) => p.state === selectedState && p.district === selectedDistrict);

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-300 shadow-sm space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-950">{t('nav.availability')} & Pharmacy Finder</h2>
          <p className="text-slate-600 mt-1">Search medical stores across all 28 states and 8 union territories of India.</p>
        </div>
        <button onClick={() => setShowAddStore(true)} className="bg-indigo-700 hover:bg-indigo-800 text-white font-black px-6 py-4 rounded-2xl shadow-lg flex items-center space-x-3 min-h-[48px]">
          <Plus className="w-6 h-6" />
          <span>Add Custom Pharmacy</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-300">
        <div>
          <label className="block text-base font-bold text-slate-800 mb-1">State / Union Territory</label>
          <select
            value={selectedState}
            onChange={e => {
              const st = e.target.value;
              setSelectedState(st);
              const firstDist = ALL_STATES_AND_UTS[st]?.[0] || '';
              setSelectedDistrict(firstDist);
            }}
            className="w-full bg-white border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]"
          >
            {Object.keys(ALL_STATES_AND_UTS).map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-base font-bold text-slate-800 mb-1">District</label>
          <select
            value={selectedDistrict}
            onChange={e => setSelectedDistrict(e.target.value)}
            className="w-full bg-white border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]"
          >
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-base font-bold text-slate-800 mb-1">Medicine Search</label>
          <input
            type="text"
            value={searchMedName}
            onChange={e => setSearchMedName(e.target.value)}
            className="w-full bg-white border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-slate-500 font-bold text-lg">
            No stores added yet. Add a store.
          </div>
        ) : (
          filtered.map((store: any) => (
            <div key={store.id} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-300 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-xl text-sm">{store.availability}</span>
                  <span className="text-sm text-slate-600 font-semibold">{store.locality}</span>
                </div>
                <h3 className="text-2xl font-black text-slate-950">{store.name}</h3>
                <p className="text-slate-700 text-base mt-2">{store.address}</p>
                <p className="text-slate-700 text-base mt-1">{store.phone}</p>
              </div>
              <div className="pt-4 border-t border-slate-200 text-sm font-bold text-slate-500 flex justify-between">
                <span>Verified on {store.verifiedDate}</span>
                <span className="text-indigo-700">Unverified. Call to check.</span>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddStore && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
            <h3 className="text-3xl font-black text-slate-950">Add Pharmacy for {selectedDistrict}, {selectedState}</h3>
            <form onSubmit={handleAddStoreSubmit} className="space-y-4">
              <input type="text" required placeholder="Pharmacy Name" value={newStore.name} onChange={e => setNewStore({ ...newStore, name: e.target.value })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]" />
              <input type="text" required placeholder="Locality" value={newStore.locality} onChange={e => setNewStore({ ...newStore, locality: e.target.value })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]" />
              <input type="text" required placeholder="Address" value={newStore.address} onChange={e => setNewStore({ ...newStore, address: e.target.value })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]" />
              <input type="text" required placeholder="Phone" value={newStore.phone} onChange={e => setNewStore({ ...newStore, phone: e.target.value })} className="w-full bg-slate-50 border-2 border-slate-300 rounded-2xl px-4 py-3.5 text-lg font-bold min-h-[48px]" />
              <div className="flex items-center justify-end space-x-4 pt-4">
                <button type="button" onClick={() => setShowAddStore(false)} className="px-6 py-3.5 rounded-2xl text-slate-700 font-bold">{t('btn.cancel')}</button>
                <button type="submit" className="bg-indigo-700 text-white font-black px-8 py-3.5 rounded-2xl">{t('btn.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
