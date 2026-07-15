/**
 * MediCore HMS - Centralized Clinical API Connection Utility
 * Coordinated handler for Express backend and FastAPI AI microservices.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const AI_BASE_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8000';

/**
 * Helper to fetch with automatic authorization header injection
 */
async function secureRequest(endpoint, options = {}, isAiService = false) {
  const token = localStorage.getItem('token');
  const baseUrl = isAiService ? AI_BASE_URL : API_BASE_URL;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('authChange'));
    }
    throw new Error(errorData.error || `HTTP request failed with status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Authentication & Roster Management
  auth: {
    login: async (email, password) => {
      return secureRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    },
    signup: async (email, password, role, fullName, phone) => {
      return secureRequest('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, role, fullName, phone }),
      });
    },
    me: async () => {
      return secureRequest('/api/auth/me');
    }
  },

  // Appointments Registry
  appointments: {
    list: async () => {
      return secureRequest('/api/appointments');
    },
    book: async (doctorId, appointmentDate, reasoning) => {
      return secureRequest('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({ doctorId, appointmentDate, reasoning }),
      });
    },
    updateStatus: async (appointmentId, status, notes = '') => {
      return secureRequest(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, notes }),
      });
    }
  },

  // Doctors Catalog
  doctors: {
    list: async () => {
      return secureRequest('/api/doctors');
    },
    updateWorkingHours: async (workingHours) => {
      return secureRequest('/api/doctors/working-hours', {
        method: 'PATCH',
        body: JSON.stringify({ workingHours }),
      });
    }
  },

  // Clinical Prescriptions
  prescriptions: {
    list: async () => {
      return secureRequest('/api/prescriptions');
    },
    create: async (patientId, appointmentId, medicines, notes) => {
      return secureRequest('/api/prescriptions', {
        method: 'POST',
        body: JSON.stringify({ patientId, appointmentId, medicines, notes }),
      });
    },
    update: async (id, medicines, notes) => {
      return secureRequest(`/api/prescriptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ medicines, notes }),
      });
    },
    delete: async (id) => {
      return secureRequest(`/api/prescriptions/${id}`, {
        method: 'DELETE',
      });
    }
  },

  // Pharmacy Inventory & Orders
  pharmacy: {
    getMedicines: async () => {
      return secureRequest('/api/pharmacy/medicines');
    },
    addMedicine: async (data) => {
      return secureRequest('/api/pharmacy/medicines', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    updateMedicine: async (id, data) => {
      return secureRequest(`/api/pharmacy/medicines/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    deleteMedicine: async (id) => {
      return secureRequest(`/api/pharmacy/medicines/${id}`, {
        method: 'DELETE',
      });
    },
    placeOrder: async (items, totalPrice, shippingAddress) => {
      return secureRequest('/api/pharmacy/orders', {
        method: 'POST',
        body: JSON.stringify({ items, totalPrice, shippingAddress }),
      });
    },
    getOrders: async () => {
      return secureRequest('/api/pharmacy/orders');
    }
  },

  // FastAPI Symptom and Image Predictions
  ai: {
    predictHeart: async (heartMetrics) => {
      return secureRequest('/api/ai/predict-heart', {
        method: 'POST',
        body: JSON.stringify(heartMetrics),
      }, true);
    },
    predictChest: async (formData) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`${AI_BASE_URL}/api/ai/detect-chest-cancer`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      if (!response.ok) throw new Error('Chest cancer image analysis failed.');
      return response.json();
    },
    predictSkin: async (formData) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`${AI_BASE_URL}/api/ai/detect-skin-disease`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      if (!response.ok) throw new Error('Skin lesion scan analysis failed.');
      return response.json();
    },
    predictEye: async (formData) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`${AI_BASE_URL}/api/ai/detect-eye-disease`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      if (!response.ok) throw new Error('Retinal scan retinopathy analysis failed.');
      return response.json();
    },
    predictDisease: async (symptoms) => {
      return secureRequest('/api/ai/predict-disease', {
        method: 'POST',
        body: JSON.stringify({ symptoms }),
      }, true);
    },
    recommendMedicine: async (disease, age = 35, allergies = []) => {
      return secureRequest('/api/ai/recommend-medicine', {
        method: 'POST',
        body: JSON.stringify({ disease, age, allergies }),
      }, true);
    },
    analyzeReport: async (formData) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`${AI_BASE_URL}/api/ai/analyze-report`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      if (!response.ok) throw new Error('Medical report text/file analysis failed.');
      return response.json();
    },
    chat: async (messages) => {
      return secureRequest('/api/ai/chatbot', {
        method: 'POST',
        body: JSON.stringify({ messages }),
      }, true);
    },
    savePrediction: async (modelName, inputData, predictionResult, confidenceScore, imageUrl = '') => {
      return secureRequest('/api/ai/save-prediction', {
        method: 'POST',
        body: JSON.stringify({ modelName, inputData, predictionResult, confidenceScore, imageUrl }),
      });
    },
    getPredictionHistory: async (patientId = '') => {
      return secureRequest(`/api/ai/predictions${patientId ? `?patientId=${patientId}` : ''}`);
    }
  },

  // Admin-specific APIs
  admin: {
    getStats: async () => {
      return secureRequest('/api/admin/stats');
    }
  },

  // General Dashboard Metrics
  dashboard: {
    getMetrics: async () => {
      return secureRequest('/api/dashboard/metrics');
    }
  },

  // Doctor Clinical Notes
  doctorNotes: {
    list: async (patientId = '') => {
      return secureRequest(`/api/doctor-notes?patientId=${patientId}`);
    },
    create: async (patientId, title, content) => {
      return secureRequest('/api/doctor-notes', {
        method: 'POST',
        body: JSON.stringify({ patientId, title, content }),
      });
    }
  },

  // Exercise Tracking
  exerciseTracking: {
    list: async (page = 1, limit = 10) => {
      return secureRequest(`/api/exercise-tracking?page=${page}&limit=${limit}`);
    },
    create: async (exerciseType, durationMinutes, caloriesBurned = 0, notes = '') => {
      return secureRequest('/api/exercise-tracking', {
        method: 'POST',
        body: JSON.stringify({ exerciseType, durationMinutes, caloriesBurned, notes }),
      });
    }
  },

  // Medical Images
  medicalImages: {
    list: async (patientId = '') => {
      return secureRequest(`/api/medical-images${patientId ? `?patientId=${patientId}` : ''}`);
    },
    upload: async (imageUrl, imageType, fileSizeBytes = 0) => {
      return secureRequest('/api/medical-images', {
        method: 'POST',
        body: JSON.stringify({ imageUrl, imageType, fileSizeBytes }),
      });
    }
  },

  // User Profiles
  profiles: {
    listPatients: async (page = 1, limit = 10, search = '') => {
      return secureRequest(`/api/profiles/patients?page=${page}&limit=${limit}&search=${search}`);
    },
    updatePatient: async (patientId, profileData) => {
      return secureRequest(`/api/profiles/patients/${patientId}`, {
        method: 'PATCH',
        body: JSON.stringify(profileData),
      });
    },
    updateDoctor: async (doctorId, profileData) => {
      return secureRequest(`/api/profiles/doctors/${doctorId}`, {
        method: 'PATCH',
        body: JSON.stringify(profileData),
      });
    }
  }
};
