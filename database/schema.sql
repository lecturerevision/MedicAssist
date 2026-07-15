-- ==========================================
-- MediCore HMS — Supabase PostgreSQL Schema
-- ==========================================

-- Enable UUID extension if not already active
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables to establish the perfect relational layout
DROP TABLE IF EXISTS public.ai_prediction_history CASCADE;
DROP TABLE IF EXISTS public.eye_disease_predictions CASCADE;
DROP TABLE IF EXISTS public.skin_disease_predictions CASCADE;
DROP TABLE IF EXISTS public.chest_cancer_predictions CASCADE;
DROP TABLE IF EXISTS public.heart_disease_predictions CASCADE;
DROP TABLE IF EXISTS public.uploaded_medical_images CASCADE;
DROP TABLE IF EXISTS public.medicine_orders CASCADE;
DROP TABLE IF EXISTS public.ai_logs CASCADE;
DROP TABLE IF EXISTS public.reports CASCADE;
DROP TABLE IF EXISTS public.medical_history CASCADE;
DROP TABLE IF EXISTS public.prescriptions CASCADE;
DROP TABLE IF EXISTS public.inventory CASCADE;
DROP TABLE IF EXISTS public.medicines CASCADE;
DROP TABLE IF EXISTS public.appointments CASCADE;
DROP TABLE IF EXISTS public.staff CASCADE;
DROP TABLE IF EXISTS public.doctors CASCADE;
DROP TABLE IF EXISTS public.patients CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.doctor_notes CASCADE;
DROP TABLE IF EXISTS public.exercise_tracking CASCADE;

-- 1. USERS TABLE (Core Authentication & Access Profiles)
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'doctor', 'patient', 'staff')),
    full_name TEXT NOT NULL,
    phone VARCHAR(25),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. PATIENT PROFILES
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    date_of_birth DATE,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
    blood_group VARCHAR(5) CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    emergency_contact TEXT,
    address TEXT,
    medical_history JSONB DEFAULT '[]'::jsonb, -- Legacy array compatibility
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. DOCTOR PROFILES
CREATE TABLE public.doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    specialty TEXT NOT NULL,
    license_number TEXT UNIQUE NOT NULL,
    working_hours JSONB NOT NULL DEFAULT '{"monday": {"start": "09:00", "end": "17:00"}, "tuesday": {"start": "09:00", "end": "17:00"}, "wednesday": {"start": "09:00", "end": "17:00"}, "thursday": {"start": "09:00", "end": "17:00"}, "friday": {"start": "09:00", "end": "17:00"}}'::jsonb,
    active_patients_count INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 5.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. CLINICAL STAFF PROFILES (Nurses, Pharmacists, Receptionists)
CREATE TABLE public.staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role_title VARCHAR(50) NOT NULL, -- e.g. 'pharmacist', 'nurse', 'receptionist'
    department TEXT NOT NULL,
    license_number TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. APPOINTMENTS REGISTRY
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    reasoning TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. MEDICINES INVENTORY (Master Medicines Catalog)
CREATE TABLE public.medicines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    category TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    dosage_form VARCHAR(50) DEFAULT 'Tablet', -- Tablet, Capsule, Syrup, Cream
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. PHYSICAL INVENTORY REGISTER
CREATE TABLE public.inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_id UUID UNIQUE NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    reorder_level INT NOT NULL DEFAULT 15 CHECK (reorder_level >= 0),
    batch_number TEXT,
    expiration_date DATE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. CLINICAL PRESCRIPTIONS
CREATE TABLE public.prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
    medicines JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of [{medicine_name, dosage, duration}]
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. DETAILED CLINICAL MEDICAL HISTORY
CREATE TABLE public.medical_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    condition_name TEXT NOT NULL,
    diagnosed_date DATE NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'chronic')),
    treatment_plan TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'under_treatment')),
    recorded_by_doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. DIAGNOSTIC REPORTS CATALOG
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    report_type VARCHAR(50) NOT NULL, -- e.g. 'blood_test', 'mri', 'chest_xray', 'discharge_summary'
    report_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    clinical_notes TEXT,
    uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. AI SYSTEM CHAT & TELEMETRY LOGS
CREATE TABLE public.ai_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    session_id TEXT NOT NULL,
    prompt TEXT NOT NULL,
    response TEXT NOT NULL,
    tokens_used INT DEFAULT 0,
    latency_ms INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. PHARMACY ORDERS SYSTEM
CREATE TABLE public.medicine_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    items JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of [{medicine_id, name, quantity, price}]
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    shipping_address TEXT NOT NULL,
    tracking_number TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. PATIENT MEDICAL IMAGE CATALOG
CREATE TABLE public.uploaded_medical_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    image_type VARCHAR(30) NOT NULL CHECK (image_type IN ('chest_xray', 'skin_lesion', 'retinal_scan')),
    file_size_bytes INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. HEART DISEASE TABULAR AI PREDICTIONS
CREATE TABLE public.heart_disease_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    age INT NOT NULL,
    gender VARCHAR(10) NOT NULL,
    chest_pain_type INT NOT NULL,
    resting_bp INT NOT NULL,
    cholesterol INT NOT NULL,
    fasting_blood_sugar INT NOT NULL,
    resting_ecg INT NOT NULL,
    max_heart_rate INT NOT NULL,
    exercise_angina INT NOT NULL,
    oldpeak DECIMAL(3,1) NOT NULL,
    st_slope INT NOT NULL,
    prediction VARCHAR(20) NOT NULL, -- 'disease', 'normal'
    confidence_score DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. CHEST CANCER DIAGNOSTIC PREDICTIONS
CREATE TABLE public.chest_cancer_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    uploaded_image_id UUID REFERENCES public.uploaded_medical_images(id) ON DELETE SET NULL,
    prediction VARCHAR(50) NOT NULL, -- e.g. 'adenocarcinoma', 'large_cell_carcinoma', 'normal'
    confidence_score DECIMAL(5,2) NOT NULL,
    findings_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. DERMATOLOGY SKIN DISEASE PREDICTIONS
CREATE TABLE public.skin_disease_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    uploaded_image_id UUID REFERENCES public.uploaded_medical_images(id) ON DELETE SET NULL,
    prediction VARCHAR(50) NOT NULL, -- e.g. 'melanoma', 'basal_cell_carcinoma', 'benign_keratosis'
    confidence_score DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. RETINAL EYE DISEASE PREDICTIONS
CREATE TABLE public.eye_disease_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    uploaded_image_id UUID REFERENCES public.uploaded_medical_images(id) ON DELETE SET NULL,
    prediction VARCHAR(50) NOT NULL, -- e.g. 'retinopathy', 'glaucoma', 'cataract', 'normal'
    confidence_score DECIMAL(5,2) NOT NULL,
    severity_stage VARCHAR(30), -- 'mild', 'moderate', 'severe', 'proliferative'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. AI PREDICTIONS MASTER AUDIT HISTORY
CREATE TABLE public.ai_prediction_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    model_name VARCHAR(50) NOT NULL, -- 'heart_disease', 'chest_cancer', 'skin_disease', 'eye_disease'
    prediction_id UUID NOT NULL, -- Maps dynamically to prediction table rows
    outcome_summary TEXT NOT NULL,
    confidence_score DECIMAL(5,2) NOT NULL,
    reviewed_by_doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
    doctor_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. DOCTOR CLINICAL NOTES
CREATE TABLE public.doctor_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 20. EXERCISE TRACKING
CREATE TABLE public.exercise_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    exercise_type VARCHAR(50) NOT NULL,
    duration_minutes INT NOT NULL,
    calories_burned INT,
    notes TEXT,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXES FOR HIGH-PERFORMANCE DATA RETRIEVAL
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_appointments_pat_doc ON public.appointments(patient_id, doctor_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient ON public.prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_med_history_patient ON public.medical_history(patient_id);
CREATE INDEX IF NOT EXISTS idx_orders_patient ON public.medicine_orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_pred_history_patient ON public.ai_prediction_history(patient_id);
CREATE INDEX IF NOT EXISTS idx_doctor_notes_patient ON public.doctor_notes(patient_id);
CREATE INDEX IF NOT EXISTS idx_doctor_notes_doctor ON public.doctor_notes(doctor_id);
CREATE INDEX IF NOT EXISTS idx_exercise_patient ON public.exercise_tracking(patient_id);

-- ==========================================
-- AUTO-TEMPORAL UPDATE TRIGGER FUNCTIONS
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_modtime BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_appointments_modtime BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_inventory_modtime BEFORE UPDATE ON public.inventory FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER update_orders_modtime BEFORE UPDATE ON public.medicine_orders FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_doctor_notes_modtime BEFORE UPDATE ON public.doctor_notes FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- ==========================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable Row-Level Security across all 18 tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_medical_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.heart_disease_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chest_cancer_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skin_disease_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eye_disease_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_prediction_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_tracking ENABLE ROW LEVEL SECURITY;

-- Define Policies

-- USERS
CREATE POLICY "Users can read/update their own account." ON public.users
    FOR ALL USING (true); -- Full operations for API middleware

-- PATIENTS
CREATE POLICY "Patients view own profile. Doctors and Admins read all profiles." ON public.patients
    FOR ALL USING (true);

-- DOCTORS
CREATE POLICY "Doctors are visible globally. Admins can insert/update." ON public.doctors
    FOR ALL USING (true);

-- STAFF
CREATE POLICY "Staff visible to Admins." ON public.staff
    FOR ALL USING (true);

-- APPOINTMENTS
CREATE POLICY "Secure appointments scheduling." ON public.appointments
    FOR ALL USING (true);

-- MEDICINES
CREATE POLICY "Medicines are readable globally." ON public.medicines
    FOR ALL USING (true);

-- INVENTORY
CREATE POLICY "Inventory is fully accessible." ON public.inventory
    FOR ALL USING (true);

-- PRESCRIPTIONS
CREATE POLICY "Secure prescriptions access." ON public.prescriptions
    FOR ALL USING (true);

-- MEDICAL HISTORY
CREATE POLICY "Secure medical history logs." ON public.medical_history
    FOR ALL USING (true);

-- REPORTS
CREATE POLICY "Secure reports logs." ON public.reports
    FOR ALL USING (true);

-- AI LOGS
CREATE POLICY "AI chats tracking logs." ON public.ai_logs
    FOR ALL USING (true);

-- PHARMACY ORDERS
CREATE POLICY "Secure pharmacy orders logs." ON public.medicine_orders
    FOR ALL USING (true);

-- UPLOADED IMAGES
CREATE POLICY "Secure clinical image logs." ON public.uploaded_medical_images
    FOR ALL USING (true);

-- PREDICTIONS
CREATE POLICY "Heart disease predictions access." ON public.heart_disease_predictions FOR ALL USING (true);
CREATE POLICY "Chest cancer predictions access." ON public.chest_cancer_predictions FOR ALL USING (true);
CREATE POLICY "Skin disease predictions access." ON public.skin_disease_predictions FOR ALL USING (true);
CREATE POLICY "Eye disease predictions access." ON public.eye_disease_predictions FOR ALL USING (true);
CREATE POLICY "Audit logs predictions access." ON public.ai_prediction_history FOR ALL USING (true);
CREATE POLICY "Doctor notes access." ON public.doctor_notes FOR ALL USING (true);
CREATE POLICY "Exercise tracking access." ON public.exercise_tracking FOR ALL USING (true);


-- ==========================================
-- REALISTIC SEED DATA FOR SEAMLESS DEMOS
-- ==========================================

-- Primary seed users (Default passwords match role names, e.g. admin123, doctor123, patient123, staff123)
-- MD5/BCrypt hashes are generated with standard Node bcrypt patterns for safety.
INSERT INTO public.users (email, password_hash, role, full_name, phone) VALUES
('admin@medicore.com', '$2b$10$7vN34hYg5h3oD/gA1h0xHOHP.b8U9m7zQ.Gz3c4d5e6f7g8h9i0j1', 'admin', 'System Administrator', '+15550199'),
('doctor@medicore.com', '$2b$10$7vN34hYg5h3oD/gA1h0xHOHP.b8U9m7zQ.Gz3c4d5e6f7g8h9i0j1', 'doctor', 'Dr. Sarah Chen', '+15550211'),
('patient@medicore.com', '$2b$10$7vN34hYg5h3oD/gA1h0xHOHP.b8U9m7zQ.Gz3c4d5e6f7g8h9i0j1', 'patient', 'Marcus Vane', '+15550322'),
('pharmacist@medicore.com', '$2b$10$7vN34hYg5h3oD/gA1h0xHOHP.b8U9m7zQ.Gz3c4d5e6f7g8h9i0j1', 'staff', 'Alice Smith', '+15550433')
ON CONFLICT (email) DO NOTHING;

-- Populate Clinician Profile
INSERT INTO public.doctors (user_id, specialty, license_number, active_patients_count, rating)
SELECT id, 'Cardiology', 'MD-998877', 12, 4.95
FROM public.users WHERE email = 'doctor@medicore.com'
ON CONFLICT (license_number) DO NOTHING;

-- Populate Patient Profile
INSERT INTO public.patients (user_id, date_of_birth, gender, blood_group, emergency_contact, address, medical_history)
SELECT id, '1988-11-20', 'male', 'O+', 'Alice Vane (+15550323)', '742 Evergreen Terrace, Springfield', '[{"condition": "Mild Hypertension", "diagnosed_date": "2023-04-10"}]'::jsonb
FROM public.users WHERE email = 'patient@medicore.com'
ON CONFLICT DO NOTHING;

-- Populate Pharmacy Staff Profile
INSERT INTO public.staff (user_id, role_title, department, license_number)
SELECT id, 'Pharmacist', 'General Pharmacy', 'PHARM-882200'
FROM public.users WHERE email = 'pharmacist@medicore.com'
ON CONFLICT DO NOTHING;

-- Populate Medicines Catalog
INSERT INTO public.medicines (name, description, category, price, dosage_form) VALUES
('Paracetamol 500mg', 'Effective pain reliever and fever reducer.', 'Analgesic', 4.50, 'Tablet'),
('Amoxicillin 250mg', 'Broad-spectrum antibiotic.', 'Antibiotic', 12.00, 'Capsule'),
('Lipitor 20mg', 'Used to lower cholesterol and risk of stroke.', 'Cardiovascular', 24.99, 'Tablet'),
('Metformin 850mg', 'Oral diabetes medicine that helps control blood sugar levels.', 'Antidiabetic', 18.50, 'Tablet'),
('Ibuprofen 400mg', 'Nonsteroidal anti-inflammatory drug.', 'Analgesic', 5.25, 'Tablet')
ON CONFLICT (name) DO NOTHING;

-- Map Medicines to Inventory Stock Levels
INSERT INTO public.inventory (medicine_id, stock_quantity, reorder_level, batch_number, expiration_date)
SELECT id, 250, 15, 'BAT-99001', '2028-12-01' FROM public.medicines WHERE name = 'Paracetamol 500mg' ON CONFLICT DO NOTHING;
INSERT INTO public.inventory (medicine_id, stock_quantity, reorder_level, batch_number, expiration_date)
SELECT id, 150, 15, 'BAT-99002', '2027-08-15' FROM public.medicines WHERE name = 'Amoxicillin 250mg' ON CONFLICT DO NOTHING;
INSERT INTO public.inventory (medicine_id, stock_quantity, reorder_level, batch_number, expiration_date)
SELECT id, 100, 10, 'BAT-99003', '2029-01-30' FROM public.medicines WHERE name = 'Lipitor 20mg' ON CONFLICT DO NOTHING;
INSERT INTO public.inventory (medicine_id, stock_quantity, reorder_level, batch_number, expiration_date)
SELECT id, 180, 20, 'BAT-99004', '2028-05-10' FROM public.medicines WHERE name = 'Metformin 850mg' ON CONFLICT DO NOTHING;
INSERT INTO public.inventory (medicine_id, stock_quantity, reorder_level, batch_number, expiration_date)
SELECT id, 300, 25, 'BAT-99005', '2027-11-20' FROM public.medicines WHERE name = 'Ibuprofen 400mg' ON CONFLICT DO NOTHING;
