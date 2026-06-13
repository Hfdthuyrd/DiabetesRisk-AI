// Fake data for development and testing

export const fakeUserData = {
  id: 1,
  name: 'Ahmed Mohamed',
  email: 'ahmed.mohamed@example.com',
  phone: '+20123456789',
  registeredDate: '2024-01-15',
  role: 'user'
};

export const fakeAssessments = [
  {
    id: 1,
    date: '2024-11-10',
    riskScore: 15,
    riskLevel: 'high',
    riskCategory: 'High Risk',
    bmi: 29.5,
    glucose: 135,
    bloodPressure: '140/90'
  },
  {
    id: 2,
    date: '2024-10-05',
    riskScore: 18,
    riskLevel: 'veryHigh',
    riskCategory: 'Very High Risk',
    bmi: 30.2,
    glucose: 145,
    bloodPressure: '145/95'
  },
  {
    id: 3,
    date: '2024-09-01',
    riskScore: 20,
    riskLevel: 'veryHigh',
    riskCategory: 'Very High Risk',
    bmi: 31.0,
    glucose: 150,
    bloodPressure: '150/95'
  }
];

export const fakeProgressData = {
  labels: ['Sep', 'Oct', 'Nov'],
  glucose: [150, 145, 135],
  bmi: [31.0, 30.2, 29.5],
  weight: [95, 92, 89]
};

export const fakeTips = [
  {
    id: 1,
    icon: '🏃',
    title: 'Daily Exercise',
    description: 'Try to walk 10,000 steps daily',
    category: 'physical'
  },
  {
    id: 2,
    icon: '🥗',
    title: 'Healthy Diet',
    description: 'Reduce sugar intake and eat more vegetables',
    category: 'nutrition'
  },
  {
    id: 3,
    icon: '😴',
    title: 'Quality Sleep',
    description: 'Aim for 7-9 hours of sleep per night',
    category: 'lifestyle'
  },
  {
    id: 4,
    icon: '💊',
    title: 'Regular Checkups',
    description: 'Schedule monthly glucose monitoring',
    category: 'medical'
  }
];

export const fakeAdminStats = {
  totalUsers: 1247,
  totalAssessments: 3891,
  highRiskUsers: 342,
  newUsersThisMonth: 89,
  assessmentsThisMonth: 267
};

export const fakePatientsList = [
  {
    id: 1,
    name: 'Ahmed Mohamed',
    age: 45,
    lastAssessment: '2024-11-10',
    riskLevel: 'high',
    status: 'active'
  },
  {
    id: 2,
    name: 'Fatima Ali',
    age: 52,
    lastAssessment: '2024-11-08',
    riskLevel: 'veryHigh',
    status: 'active'
  },
  {
    id: 3,
    name: 'Omar Hassan',
    age: 38,
    lastAssessment: '2024-11-05',
    riskLevel: 'medium',
    status: 'active'
  },
  {
    id: 4,
    name: 'Sara Ibrahim',
    age: 41,
    lastAssessment: '2024-11-03',
    riskLevel: 'low',
    status: 'active'
  }
];

export const fakeChatMessages = [
  {
    id: 1,
    sender: 'bot',
    message: 'Hello! I\'m your health AI assistant. How can I help you today?',
    timestamp: '10:00 AM'
  }
];
