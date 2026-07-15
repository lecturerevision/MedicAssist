# MediCore HMS (MedicAssist) — Comprehensive Project Technical Report

This document contains complete, highly accurate, and comprehensive project documentation for the **MedicAssist (MediCore HMS)** application. It is designed to serve as a single-source reference for the project's background, architecture, hardware/software requirements, frontend and backend technology stacks, AI services, database schema, user roles, security models, and end-to-end data flows.

---

## 1. Project Background and Introduction

### 1.1. Introduction
**MediCore HMS (MedicAssist)** is a state-of-the-art Hospital Management System (HMS) integrated with advanced Clinical AI microservices. Built to address modern clinical workflow bottlenecks, it merges traditional medical records administration (scheduling, prescription generation, inventory logistics) with deep-learning-based diagnosis models. 

### 1.2. Background & Challenges
Traditional healthcare platforms operate in data silos, separating administrative tools from radiological and diagnostic services. Clinicians are forced to use multiple disconnected software suites to review diagnostic scans, track patient metrics, and document prescriptions. MediCore HMS solves these challenges by combining:
1. **Decoupled AI Engine**: Decoupling resource-heavy AI and NLP processing from the primary relational database to ensure high performance.
2. **Unified Data Layer**: Storing administrative, pharmacy, and diagnostic imaging data in a centralized schema with secure row-level access controls.
3. **Actionable Patient Diagnostics**: Giving patients direct tools to monitor their cardiovascular metrics, upload clinical images (chest, skin, eye scans) for immediate AI screening, and order prescribed medications from the hospital catalog.

---

## 2. Software Architecture Model

MediCore HMS is built upon a **Three-Tier Architecture** integrated with a **Decoupled AI Microservices Architecture** and follows an **Agile Scrum Methodology** for development.

```mermaid
graph TD
    %% Frontend Layer
    subgraph Client_Tier [Client Tier - Frontend]
        FE[Vite / React 19 Client SPA]
        TW[Tailwind CSS v4 & Lucide UI]
    end

    %% Application Tier
    subgraph Application_Tier [Application Tier - Backend Gateway]
        BE[Node.js / Express.js Server]
        JWT[JWT & Bcrypt Auth Middleware]
        MDB[Local In-Memory Fallback DB]
    end

    %% Database Tier
    subgraph Database_Tier [Data Tier - Persistence]
        DB[(Supabase PostgreSQL Database)]
        RLS[Row-Level Security Policies]
        TRG[Auto-Temporal Database Triggers]
    end

    %% AI Microservices Tier
    subgraph AI_Tier [AI Microservices Tier - Python Engine]
        FastAPI[FastAPI / Uvicorn Server]
        Groq[Groq API: Llama-3.3-70b-versatile]
        Gemini[Gemini API: gemini-3.1-flash-lite]
    end

    %% Core Data Flows
    FE <-->|HTTPS API requests with JWT headers| BE
    FE <-->|Direct multi-modal uploads| FastAPI
    BE <-->|Supabase Client PostgreSQL queries| DB
    FastAPI -->|Save prediction records POST| BE
    DB <-->|Enforces tables security| RLS
    FastAPI <-->|Groq SDK JSON schemas| Groq
    FastAPI <-->|Google GenAI multi-modal parts| Gemini
```

### 2.1. Architectural Tiers
1. **Client Tier (Frontend)**: A single-page application (SPA) built on **React 19** and compiled via **Vite**. Styling is defined with **Tailwind CSS v4** utilizing HSL-tailored colors, gradients, and micro-animations to offer a modern, glassmorphic layout.
2. **Application Tier (Backend)**: An **Express.js (Node.js)** server. It acts as the API Gateway, validating schemas, handling system authorization, processing transactions, managing inventory levels, and offering an in-memory transactional database fallback if cloud services are offline.
3. **AI Microservices Tier (AI Engine)**: A **FastAPI (Python)** server that isolates AI workload. By separating model execution from Express, the application avoids CPU starvation during image analysis or LLM completions.
4. **Data Tier (Database)**: A hosted **Supabase PostgreSQL** database. The database uses Row-Level Security (RLS), custom trigger functions for real-time temporal updates, and primary/foreign key indexing.

### 2.2. Software Development Process Model
The project uses the **Agile Development Model**. This iterative framework allows development in Sprints, prioritizing continuous deployment, rapid integration of multi-modal AI models, and feedback loop optimizations between patient, doctor, and administrator workspaces.

---

## 3. Technology Stacks

### 3.1. Frontend Stack
*   **Core Library**: React 19.2.6 (supporting React Server Component hooks, optimized DOM rendering).
*   **Build Utility**: Vite 8.0.12 (HMR - Hot Module Replacement, Rollup packaging).
*   **Routing**: React Router DOM 7.15.1 (supporting path protections, route guards).
*   **Styling**: Tailwind CSS v4.3.0 & Autoprefixer (pure custom utility class tokens).
*   **Icons**: Lucide React 1.16.0 (SVG vector graphic dashboard icons).
*   **Session Management**: Client state combined with `localStorage` persistence.

### 3.2. Backend Stack
*   **Runtime Environment**: Node.js v18+ / v20+
*   **Framework**: Express.js 4.18.3
*   **Database Client**: Supabase JS SDK (`@supabase/supabase-js` 2.39.8)
*   **Security & Hashing**: Bcryptjs 2.4.3 (salted cryptographic hashing for passwords).
*   **Access Token Management**: Jsonwebtoken (JWT) 9.0.2 (signed authorization payloads).
*   **Cross-Origin Configuration**: CORS 2.8.5 (configured for client cross-origins).
*   **Environment Configurer**: Dotenv 16.4.5 (loads configuration files).

### 3.3. AI Services Python Stack
*   **API Framework**: FastAPI 0.110.0
*   **ASGI Server**: Uvicorn 0.28.0 (fast ASGI server).
*   **Data Validation**: Pydantic (strict runtime data parsing and schemas checking).
*   **SDK Libraries**:
    *   `google-genai` (Official Google GenAI client for Gemini models integration).
    *   `groq` (Official Groq client for Llama-3.3 LLM processing).
*   **Network Client**: Requests 2.31.0 (synchronous callback logging to Express.js).
*   **Multi-Part Parser**: `python-multipart` 0.0.9 (handles binary image file uploads).
*   **State configuration**: `python-dotenv` (loads environment properties).

### 3.4. Database Stack
*   **Engine**: Supabase PostgreSQL 15+ (relational database engine).
*   **Extensions**: `uuid-ossp` (generates automated UUID values).
*   **Security Policies**: PostgreSQL Row-Level Security (RLS) policies.
*   **Functions & Triggers**: PL/pgSQL database triggers updating `updated_at` timestamps on row modifications.

---

## 4. Complete Database Schema

The system utilizes 20 relational tables to model clinical operations, inventory logs, diagnostic scans, and predictive AI audits.

```
                  +----------------------------------+
                  |              users               |
                  +----------------------------------+
                  | PK  id: UUID                     |
                  |     email: TEXT (Unique)         |
                  |     password_hash: TEXT          |
                  |     role: VARCHAR(20)            |
                  |     full_name: TEXT              |
                  |     phone: VARCHAR(25)           |
                  +----------------------------------+
                                   |
       +---------------------------+---------------------------+
       |                           |                           |
       v                           v                           v
+-------------------+       +-------------------+       +-------------------+
|     patients      |       |      doctors      |       |       staff       |
+-------------------+       +-------------------+       +-------------------+
| PK  id: UUID      |       | PK  id: UUID      |       | PK  id: UUID      |
| FK  user_id: UUID |       | FK  user_id: UUID |       | FK  user_id: UUID |
|     dob: DATE     |       |     specialty: TXT|       |     title: VARCHAR|
|     gender: VARCHAR|      |     license: TEXT |       |     dept: TEXT    |
|     blood: VARCHAR|       |     hours: JSONB  |       |     license: TEXT |
|     emergency: TXT|       |     patients: INT |       +-------------------+
|     address: TEXT |       |     rating: DEC   |
|     hx: JSONB     |       +-------------------+
+-------------------+                 |
   |           |                      |
   |           +----------+-----------+
   |                      |
   |                      v
   |            +-------------------+
   |            |   appointments    |
   |            +-------------------+
   |            | PK  id: UUID      |
   |            | FK  patient_id    |
   |            | FK  doctor_id     |
   |            |     date: TIMESTMP|
   |            |     status: VARCHR|
   |            |     reasoning: TXT|
   |            |     notes: TEXT   |
   |            +-------------------+
   |                      |
   |                      v
   |            +-------------------+
   |            |   prescriptions   |
   |            +-------------------+
   |            | PK  id: UUID      |
   |            | FK  patient_id    |
   |            | FK  doctor_id     |
   |            | FK  appointment_id|
   |            |     medicines:JONB|
   |            |     notes: TEXT   |
   |            +-------------------+
   |
   v
(Clinical & AI Records Tables)
 - medical_history (diagnoses tracker)
 - reports (clinical laboratory PDFs/files)
 - uploaded_medical_images (X-ray, skin, retina scans catalog)
 - heart_disease_predictions (tabular cardio predictions)
 - chest_cancer_predictions (X-ray chest scan predictions)
 - skin_disease_predictions (dermal lesion scan predictions)
 - eye_disease_predictions (retinal opacity predictions)
 - ai_prediction_history (master clinical diagnostics audit log)
 - doctor_notes (documented clinical consultation records)
 - exercise_tracking (physical wellness log)
 - medicine_orders (patient checkout logs)
```

### 4.1. Core Authentication & Profiles
1.  **`public.users`**: Stores user credentials and role classification.
    *   `id`: UUID (Primary Key, Default: `uuid_generate_v4()`)
    *   `email`: TEXT (Unique, Not Null)
    *   `password_hash`: TEXT (Not Null)
    *   `role`: VARCHAR(20) (Not Null, Constraints: `'admin'`, `'doctor'`, `'patient'`, `'staff'`)
    *   `full_name`: TEXT (Not Null)
    *   `phone`: VARCHAR(25)
    *   `created_at`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)
    *   `updated_at`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)

2.  **`public.patients`**: Stores medical demographics and history logs for patients.
    *   `id`: UUID (Primary Key, Default: `uuid_generate_v4()`)
    *   `user_id`: UUID (Unique, References `users.id` ON DELETE CASCADE)
    *   `date_of_birth`: DATE
    *   `gender`: VARCHAR(20) (Constraints: `'male'`, `'female'`, `'other'`)
    *   `blood_group`: VARCHAR(5) (Constraints: `'A+'`, `'A-'`, `'B+'`, `'B-'`, `'AB+'`, `'AB-'`, `'O+'`, `'O-'`)
    *   `emergency_contact`: TEXT
    *   `address`: TEXT
    *   `medical_history`: JSONB (Default: `'[]'::jsonb`)
    *   `created_at`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)

3.  **`public.doctors`**: Stores details of licensed healthcare providers.
    *   `id`: UUID (Primary Key, Default: `uuid_generate_v4()`)
    *   `user_id`: UUID (Unique, References `users.id` ON DELETE CASCADE)
    *   `specialty`: TEXT (Not Null)
    *   `license_number`: TEXT (Unique, Not Null)
    *   `working_hours`: JSONB (Default: Monday-Friday 09:00-17:00 schedules)
    *   `active_patients_count`: INT (Default: `0`)
    *   `rating`: DECIMAL(3,2) (Default: `5.00`)
    *   `created_at`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)

4.  **`public.staff`**: Stores details of general medical staff (nurses, pharmacists, receptionists).
    *   `id`: UUID (Primary Key, Default: `uuid_generate_v4()`)
    *   `user_id`: UUID (Unique, References `users.id` ON DELETE CASCADE)
    *   `role_title`: VARCHAR(50) (Not Null, e.g. `'Pharmacist'`)
    *   `department`: TEXT (Not Null, e.g. `'General Pharmacy'`)
    *   `license_number`: TEXT
    *   `created_at`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)

### 4.2. Clinical Operations Registry
5.  **`public.appointments`**: Records clinical appointments schedules.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `doctor_id`: UUID (References `doctors.id` ON DELETE CASCADE)
    *   `appointment_date`: TIMESTAMP WITH TIME ZONE (Not Null)
    *   `status`: VARCHAR(20) (Default: `'scheduled'`, Constraints: `'scheduled'`, `'completed'`, `'cancelled'`)
    *   `reasoning`: TEXT (Patient's symptom explanation)
    *   `notes`: TEXT (Clinician summary notes)
    *   `created_at` / `updated_at`: TIMESTAMPS

6.  **`public.prescriptions`**: Stores formal prescriptions documented by clinicians.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `doctor_id`: UUID (References `doctors.id` ON DELETE CASCADE)
    *   `appointment_id`: UUID (References `appointments.id` ON DELETE SET NULL)
    *   `medicines`: JSONB (Default: `'[]'`, structured as `[{medicine_name, dosage, duration}]`)
    *   `notes`: TEXT
    *   `created_at`: TIMESTAMP WITH TIME ZONE

7.  **`public.medical_history`**: Granular tracking table mapping chronic and acute medical statuses.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `condition_name`: TEXT (Not Null)
    *   `diagnosed_date`: DATE (Not Null)
    *   `severity`: VARCHAR(20) (Not Null, Constraints: `'mild'`, `'moderate'`, `'severe'`, `'chronic'`)
    *   `treatment_plan`: TEXT
    *   `status`: VARCHAR(20) (Default: `'active'`, Constraints: `'active'`, `'resolved'`, `'under_treatment'`)
    *   `recorded_by_doctor_id`: UUID (References `doctors.id` ON DELETE SET NULL)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

8.  **`public.reports`**: Catalog listing uploaded physical laboratory diagnostic reports.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `report_type`: VARCHAR(50) (e.g. `'blood_test'`, `'mri'`)
    *   `report_name`: TEXT
    *   `file_url`: TEXT (Stored reference URL)
    *   `clinical_notes`: TEXT
    *   `uploaded_by`: UUID (References `users.id` ON DELETE SET NULL)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

9.  **`public.doctor_notes`**: Private, internal consultations logs created by doctors.
    *   `id`: UUID (Primary key)
    *   `doctor_id`: UUID (References `doctors.id` ON DELETE CASCADE)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `title`: TEXT (Not Null)
    *   `content`: TEXT (Not Null)
    *   `created_at` / `updated_at`: TIMESTAMPS

### 4.3. Pharmacy Catalog & Logistics
10. **`public.medicines`**: Catalog mapping catalog medications.
    *   `id`: UUID (Primary Key)
    *   `name`: TEXT (Unique, Not Null)
    *   `description`: TEXT
    *   `category`: TEXT (e.g. `'Analgesic'`, `'Antibiotic'`)
    *   `price`: DECIMAL(10,2) (Not Null, Constraint: `>= 0`)
    *   `dosage_form`: VARCHAR(50) (Default: `'Tablet'`)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

11. **`public.inventory`**: Tracks actual physical stock counts in pharmacy shelves.
    *   `id`: UUID (Primary Key)
    *   `medicine_id`: UUID (Unique, References `medicines.id` ON DELETE CASCADE)
    *   `stock_quantity`: INT (Not Null, Default: `0`, Constraint: `>= 0`)
    *   `reorder_level`: INT (Not Null, Default: `15`, Constraint: `>= 0`)
    *   `batch_number`: TEXT
    *   `expiration_date`: DATE
    *   `updated_at`: TIMESTAMP WITH TIME ZONE

12. **`public.medicine_orders`**: Checkout records mapping pharmacy medicine purchases.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `items`: JSONB (Default: `'[]'`, structured as `[{medicine_id, name, quantity, price}]`)
    *   `total_price`: DECIMAL(10,2) (Not Null, Constraint: `>= 0`)
    *   `status`: VARCHAR(20) (Default: `'pending'`, Constraints: `'pending'`, `'processing'`, `'shipped'`, `'delivered'`, `'cancelled'`)
    *   `shipping_address`: TEXT (Not Null)
    *   `tracking_number`: TEXT
    *   `created_at` / `updated_at`: TIMESTAMPS

### 4.4. Patient Diagnostics & Telemetry
13. **`public.uploaded_medical_images`**: Catalog storing patient-uploaded files for AI processing.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `image_url`: TEXT (Not Null)
    *   `image_type`: VARCHAR(30) (Not Null, Constraints: `'chest_xray'`, `'skin_lesion'`, `'retinal_scan'`)
    *   `file_size_bytes`: INT
    *   `created_at`: TIMESTAMP WITH TIME ZONE

14. **`public.exercise_tracking`**: Patient-logged fitness metrics.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `exercise_type`: VARCHAR(50) (Not Null, e.g. `'Cardio Running'`)
    *   `duration_minutes`: INT (Not Null)
    *   `calories_burned`: INT
    *   `notes`: TEXT
    *   `date`: TIMESTAMP WITH TIME ZONE (Default: `CURRENT_TIMESTAMP`)

### 4.5. AI Predictions & Diagnostics
15. **`public.heart_disease_predictions`**: Numeric attributes logged during heart disease neural scans.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `age`: INT (Not Null)
    *   `gender`: VARCHAR(10) (Not Null)
    *   `chest_pain_type`: INT (Not Null)
    *   `resting_bp`: INT (Not Null)
    *   `cholesterol`: INT (Not Null)
    *   `fasting_blood_sugar`: INT (Not Null)
    *   `resting_ecg`: INT (Not Null)
    *   `max_heart_rate`: INT (Not Null)
    *   `exercise_angina`: INT (Not Null)
    *   `oldpeak`: DECIMAL(3,1) (Not Null)
    *   `st_slope`: INT (Not Null)
    *   `prediction`: VARCHAR(20) (Not Null, e.g. `'disease'`, `'normal'`)
    *   `confidence_score`: DECIMAL(5,2) (Not Null)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

16. **`public.chest_cancer_predictions`**: Chest X-ray radiology scan outcomes.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `uploaded_image_id`: UUID (References `uploaded_medical_images.id` ON DELETE SET NULL)
    *   `prediction`: VARCHAR(50) (Not Null, e.g. `'Pneumonia'`)
    *   `confidence_score`: DECIMAL(5,2) (Not Null)
    *   `findings_summary`: TEXT (ABCDE diagnosis breakdown)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

17. **`public.skin_disease_predictions`**: Dermatology scans outcomes.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `uploaded_image_id`: UUID (References `uploaded_medical_images.id` ON DELETE SET NULL)
    *   `prediction`: VARCHAR(50) (Not Null, e.g. `'Melanoma'`)
    *   `confidence_score`: DECIMAL(5,2) (Not Null)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

18. **`public.eye_disease_predictions`**: Retinal fundus scans outcomes.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `uploaded_image_id`: UUID (References `uploaded_medical_images.id` ON DELETE SET NULL)
    *   `prediction`: VARCHAR(50) (Not Null, e.g. `'Diabetic Retinopathy'`)
    *   `confidence_score`: DECIMAL(5,2) (Not Null)
    *   `severity_stage`: VARCHAR(30) (e.g. `'Moderate Risk'`)
    *   `created_at`: TIMESTAMP WITH TIME ZONE

19. **`public.ai_prediction_history`**: Unified audit register summarizing all diagnosis runs.
    *   `id`: UUID (Primary Key)
    *   `patient_id`: UUID (References `patients.id` ON DELETE CASCADE)
    *   `model_name`: VARCHAR(50) (Not Null, e.g. `'chest_cancer'`)
    *   `prediction_id`: UUID (Not Null, maps dynamically to specific prediction rows)
    *   `outcome_summary`: TEXT (Not Null)
    *   `confidence_score`: DECIMAL(5,2) (Not Null)
    *   `reviewed_by_doctor_id`: UUID (References `doctors.id` ON DELETE SET NULL)
    *   `doctor_feedback`: TEXT
    *   `created_at`: TIMESTAMP WITH TIME ZONE

20. **`public.ai_logs`**: Technical API latency and token monitoring telemetry.
    *   `id`: UUID (Primary Key)
    *   `user_id`: UUID (References `users.id` ON DELETE SET NULL)
    *   `session_id`: TEXT (Not Null)
    *   `prompt`: TEXT (Not Null)
    *   `response`: TEXT (Not Null)
    *   `tokens_used`: INT (Default: `0`)
    *   `latency_ms`: INT
    *   `created_at`: TIMESTAMP WITH TIME ZONE

---

## 5. User Roles and Data Management

The system enforces strict RBAC (Role-Based Access Control) using Supabase PostgreSQL policies and Express.js middleware.

| Role | Responsibility | UI Page Workspace | Database Profile Link | Table Access |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | System configuration, inventory supply management, clinical analytics audit. | `/admin` (AdminDashboard) | Direct User ID record | Full access to `users`, `doctors`, `patients`, `staff`, `inventory`, `medicines`, `ai_prediction_history`. |
| **Doctor** | Manage appointment outcomes, evaluate patient telemetry, write prescriptions, document notes. | `/doctor` (DoctorDashboard) | Reference row in `public.doctors` | Write access to `prescriptions`, `doctor_notes`, `appointments` (status/notes). Read access to patient profiles. |
| **Patient** | Register details, request appointments, log exercise, order pharmacy goods, upload images. | `/patient` (PatientDashboard, AICenter) | Reference row in `public.patients` | Write access to `appointments`, `exercise_tracking`, `medicine_orders`, `uploaded_medical_images`, and predictions. |
| **Staff** | Pharmacy dispatch operations, roster adjustments, logistics logs tracking. | Custom actions (via client and API boundaries) | Reference row in `public.staff` | Write access to `inventory` and `medicines`. Update access to `medicine_orders` status. |

### 5.1. System Seed Accounts
The system contains preconfigured demo accounts (passwords matched to default role name patterns):
*   **Administrator**: `admin@medicore.com` (Bcrypt Password: `medicore123` or `admin123`)
*   **Clinician**: `doctor@medicore.com` (Bcrypt Password: `doctor123`)
*   **Patient**: `patient@medicore.com` (Bcrypt Password: `patient123`)
*   **Pharmacy/Staff**: `pharmacist@medicore.com` (Bcrypt Password: `staff123`)

---

## 6. End-to-End Information Data Flow

### 6.1. Flow 1: Authentication & Secure Sessions (Register/Login)

This sequence describes how user details are requested, stored, and verified across tiers.

```
+---------------+              +-----------------+             +------------------+             +------------------+
| React Browser |              | Express Backend |             | Supabase Client  |             | PostgreSQL DB    |
+---------------+              +-----------------+             +------------------+             +------------------+
        |                               |                               |                                |
        |---- 1. Submit Credentials --->|                               |                                |
        |     (email, password)         |                               |                                |
        |                               |---- 2. Query matching user -->|                                |
        |                               |                               |---- 3. SELECT * FROM users --->|
        |                               |                               |<--- 4. Return user row --------|
        |                               |<--- 5. Return user record ----|                                |
        |                               |                                                                |
        |                               |-- 6. Salt Hashing Comparison --+                               |
        |                               |      (bcrypt.compareSync)      |                               |
        |                               |<-------------------------------+                               |
        |                               |                                                                |
        |                               |---- 7. Query Role Profile ---->|                               |
        |                               |                               |---- 8. SELECT doctor_id ------>|
        |                               |<--- 9. Return profile id -----|                                |
        |                               |                                                                |
        |                               |-- 10. Generate Signed JWT -----+                               |
        |                               |       (id, email, role)        |                               |
        |                               |<-------------------------------+                               |
        |                               |                                                                |
        |<- 11. Return JWT & User JSON -|                                                                |
        |                               |                                                                |
  12. Set localStorage:                 |                                                                |
      - token: JWT                      |                                                                |
      - user: profile details           |                                                                |
```

### 6.2. Flow 2: Multi-Modal AI Image Diagnostic Pipeline

This sequence details how a patient's medical image is processed by the AI microservice and logged to the main database.

```
+---------------+              +-----------------+             +------------------+             +------------------+
| React Browser |              | FastAPI (Port 8000)             | Gemini API       |             | Express Backend  |
+---------------+              +-----------------+             +------------------+             +------------------+
        |                               |                               |                                |
        |--- 1. POST Image Upload ----->|                               |                                |
        |    (Multipart Binary)         |                               |                                |
        |                               |---- 2. Assemble Parts ------->|                                |
        |                               |     (Image bytes + prompt)    |                                |
        |                               |                               |---- 3. Execute Analysis ------>|
        |                               |<--- 4. Return structured JSON |                                |
        |                               |        (ABCDE Diagnosis Result)                                |
        |                               |                                                                |
        |                               |------ 5. POST Save Record callback (Authorization Token) ----->|
        |                               |          (Forwarded JWT used for PostgreSQL RLS mapping)        |
        |                               |                                                                |
        |                               |                               |-- 6. Validate Token -----------+
        |                               |                               |      (authenticateToken)       |
        |                               |                               |<-------------------------------+
        |                               |                                                                |
        |                               |                               |-- 7. Write to Supabase --------+
        |                               |                               |      (insert scan predictions) |
        |                               |                               |<-------------------------------+
        |                               |<----- 8. Response 201 Created ---------------------------------|
        |<-- 9. Return Diagnosis JSON --|                                                                |
```

---

## 7. System Features Catalog

### 7.1. Interactive AI Diagnostic Center
*   **Cardiovascular Risk Neural Estimator**: Emulates multi-layer neural network parameters. Predicts cardiac anomalies based on standard tabular datasets (chest pain type, resting BP, ST-depression slope, cholesterol, fasting glucose, and exercise angina).
*   **Chest X-Ray radiology parser**: Utilizes the multi-modal **Gemini-3.1-flash-lite** API engine to process lung scans. Runs structured ABCDE evaluations (Airways, Bones, Cardiac, Diaphragm, Effusions) to detect lung cancer, tuberculosis, and pneumonia.
*   **Dermatological Dermal Scanner**: Identifies skin lesions, modeling diagnoses for eczema, melanoma, and benign nevi.
*   **Ophthalmology Retinal Analyzer**: Analyzes fundus images for retinopathy, cataract, and glaucoma anomalies.
*   **Clinical Symptom Predictor**: Interprets plain-text, multi-symptom descriptions using **Llama-3.3** via Groq API. Output predictions are categorized by probability rankings.
*   **Lab Report Parsing Engine**: Uploads documents and extracts abnormal parameters, reference ranges, and care advice.
*   **Virtual Medical Assistant**: Conversational clinical AI bot providing diagnostic explanations with medical disclaimers.

### 7.2. Clinician Workspace (Doctor Dashboard)
*   **Appointment Log Controls**: Provides scheduling options to complete, cancel, or modify medical consult times.
*   **Dynamic Prescription Editor**: Supports writing and updating patient prescriptions, specifying medications, dosage configurations, and therapy durations.
*   **Consultation Documentation**: Saves clinical consultation summaries in `doctor_notes`.
*   **Unified Patient Profiler**: Views patient profile details (medical history, fitness tracking logs, past scans, and image prediction logs) in a unified interface.

### 7.3. Administrator Terminal (Admin Dashboard)
*   **Aggregate Analytics Dashboard**: Tracks total active users, registered clinicians, booked appointments, and pharmacy sales.
*   **Smart Pharmacy Supply Manager**: Adds, updates, or deletes catalog medicines. Displays real-time stock levels and low-stock indicators.
*   **AI Prediction Audit Ledger**: Tracks diagnostic models run by the system, logging model name, confidence ratings, outcome summaries, and doctor review status.

---

## 8. Hardware and Software Requirements

### 8.1. Software Requirements
1.  **Operating Systems**: Windows 10/11, macOS (Ventura or newer), or Linux (Ubuntu 20.04 LTS or newer).
2.  **Runtime Engines**:
    *   Node.js (v18.x or v20.x LTS versions recommended).
    *   Python (version 3.10.x or 3.11.x).
3.  **Database Services**: Supabase PostgreSQL Cloud instance (or local PostgreSQL server).
4.  **External AI Services**:
    *   Google AI Studio Account (for `GEMINI_API_KEY` access).
    *   Groq Cloud Account (for `GROQ_API_KEY` access).
5.  **Browsers**: Google Chrome (v110+), Mozilla Firefox (v108+), Microsoft Edge (v110+), or Apple Safari (v16+).

### 8.2. Hardware Requirements
*   **Development / Host Machine**:
    *   **CPU**: Dual-Core Intel Core i5 / AMD Ryzen 5 or higher (Quad-Core recommended).
    *   **RAM**: 8 GB physical RAM minimum (16 GB recommended to run frontend, Express gateway, and FastAPI server simultaneously).
    *   **Storage**: 5 GB of free Solid-State Drive (SSD) space for package caches, virtual environments, and node modules.
    *   **Network**: Active broadband connection for third-party API communication.
*   **Client Device**:
    *   Any computer, tablet, or mobile phone with internet access and a modern web browser.

---

## 9. Setup and Deployment Instructions

### 9.1. Environment Variables Configuration
Configure these files in the respective directories before launching the application:

*   **Backend (`backend/.env`)**:
    ```ini
    PORT=5000
    SUPABASE_URL=your_supabase_url
    SUPABASE_KEY=your_supabase_secret_key
    JWT_SECRET=your_jwt_secret_token_key_here
    AI_SERVICE_URL=http://localhost:8000
    ```

*   **AI Service (`ai-service/.env`)**:
    ```ini
    GROQ_API_KEY=your_groq_api_key_here
    GEMINI_API_KEY=your_gemini_api_key_here
    ```

*   **Frontend (`frontend/.env`)**:
    ```ini
    VITE_API_URL=http://localhost:5000
    VITE_AI_URL=http://localhost:8000
    ```

### 9.2. Startup Commands
Run these processes in separate terminal instances:

#### 1. Setup & Launch Backend
```bash
cd backend
npm install
npm start
```
*App is active on `http://localhost:5000`.*

#### 2. Setup & Launch AI Microservice
```bash
cd ai-service
# Activate virtual environment (Windows syntax)
..\.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
*App is active on `http://localhost:8000`.*

#### 3. Setup & Launch Frontend Client
```bash
cd frontend
npm install
npm run dev
```
*App is active on `http://localhost:5173`.*
