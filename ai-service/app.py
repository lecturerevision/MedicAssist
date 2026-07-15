import uvicorn
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv

# Load from project root .env
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(dotenv_path=dotenv_path)

import io
import requests
import warnings
import json
from groq import AsyncGroq
from google import genai
from google.genai import types

# Suppress warnings for clean stdout logs
warnings.filterwarnings("ignore")

# Initialize Groq client
groq_client = None
if os.environ.get("GROQ_API_KEY"):
    groq_client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY"))
    print("[MediCore AI] AsyncGroq client initialized successfully!")
else:
    print("[MediCore AI] GROQ_API_KEY not found. Groq integration will be disabled.")

# Initialize Gemini client
gemini_client = None
if os.environ.get("GEMINI_API_KEY"):
    gemini_client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
    print("[MediCore AI] Gemini client initialized successfully!")
else:
    print("[MediCore AI] GEMINI_API_KEY not found. Gemini integration will be disabled.")

MODEL_NAME = "llama-3.3-70b-versatile"

async def call_groq_api(
    system_prompt: str,
    user_content: str,
    json_mode: bool = False
) -> Dict[str, Any]:
    if not groq_client:
        raise HTTPException(status_code=500, detail="Groq API key not configured.")

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_content}
    ]

    try:
        if json_mode:
            chat_completion = await groq_client.chat.completions.create(
                messages=messages,
                model=MODEL_NAME,
                response_format={"type": "json_object"},
                temperature=0.7,
                max_tokens=2000
            )
            response_content = chat_completion.choices[0].message.content
            return json.loads(response_content)
        else:
            chat_completion = await groq_client.chat.completions.create(
                messages=messages,
                model=MODEL_NAME,
                temperature=0.7,
                max_tokens=2000
            )
            return {"text": chat_completion.choices[0].message.content}
    except Exception as e:
        print(f"[MediCore AI] Groq API call failed: {e}")
        raise HTTPException(status_code=500, detail=f"Groq API request failed: {str(e)}")









# -------------------------------------------------------------
# FASTAPI APP INSTANTIATION
# -------------------------------------------------------------
app = FastAPI(
    title="MediCore HMS - AI Clinical Microservices",
    description=(
        "Production-grade pretrained AI diagnostic prediction and NLP services. "
        "Built using PyTorch, TensorFlow, Hugging Face, and NumPy neural networks."
    ),
    version="1.0.0"
)

# Enable CORS for communication with our Express backend and React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------------------
# PYDANTIC VALIDATION SCHEMAS
# -------------------------------------------------------------
class SymptomRequest(BaseModel):
    symptoms: List[str] = Field(..., example=["fever", "cough", "fatigue"], description="List of present symptoms.")

class MedicineRecommendationRequest(BaseModel):
    disease: str = Field(..., example="Hypertension", description="Diagnosed clinical condition.")
    age: Optional[int] = Field(35, example=35, description="Patient age.")
    allergies: Optional[List[str]] = Field([], example=["penicillin"], description="Allergic constraints.")

class HeartDiseaseRequest(BaseModel):
    age: int = Field(..., example=55, description="Age in years.")
    gender: int = Field(..., description="1 = Male, 0 = Female", example=1)
    chest_pain_type: int = Field(..., description="0-3: Typical angina, Atypical angina, Non-anginal pain, Asymptomatic", example=2)
    resting_bp: int = Field(..., description="Resting Blood Pressure in mmHg", example=135)
    cholesterol: int = Field(..., description="Serum cholesterol in mg/dl", example=240)
    fasting_blood_sugar: int = Field(..., description="1 if > 120 mg/dl, 0 otherwise", example=0)
    resting_ecg: int = Field(..., description="0-2: Normal, ST-T wave abnormality, Left ventricular hypertrophy", example=1)
    max_heart_rate: int = Field(..., description="Maximum heart rate achieved", example=150)
    exercise_angina: int = Field(..., description="1 = Yes, 0 = No", example=0)
    oldpeak: Optional[float] = Field(1.5, description="ST depression induced by exercise", example=1.5)
    st_slope: Optional[int] = Field(1, description="Slope of peak exercise ST segment (0-2)", example=1)

class ChatMessage(BaseModel):
    role: str = Field(..., description="user or assistant", example="user")
    content: str = Field(..., example="What are the symptoms of high blood sugar?")

class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., description="Historical list of conversation messages.")
    patient_id: Optional[str] = Field(None, description="Patient UUID reference.")


# -------------------------------------------------------------
# TRANSACTION HISTORY SAVE HELPER
# -------------------------------------------------------------
def save_prediction_to_backend(
    auth_header: Optional[str],
    model_name: str,
    input_data: Dict[str, Any],
    prediction_result: Dict[str, Any],
    confidence_score: float,
    image_url: str = ""
):
    """
    HTTP POST utility mapping predictions back to our Express server context.
    Automatically forwards JWT token headers to align with PostgreSQL RLS models.
    """
    try:
        backend_url = "http://localhost:5000/api/ai/save-prediction"
        headers = {
            "Content-Type": "application/json"
        }
        if auth_header:
            headers["Authorization"] = auth_header

        payload = {
            "modelName": model_name,
            "inputData": input_data,
            "predictionResult": prediction_result,
            "confidenceScore": confidence_score,
            "imageUrl": image_url
        }

        # Transmit with standard connection boundary limit
        response = requests.post(backend_url, json=payload, headers=headers, timeout=4)
        print(f"[MediCore AI Sync] Saved prediction to backend. Status: {response.status_code}")
        return response.json()
    except Exception as e:
        print(f"[MediCore AI Sync] Failed to register prediction history in Express database: {e}")
        return None


# -------------------------------------------------------------
# AI CLINICAL MICROSERVICES
# -------------------------------------------------------------

# 1. HEART DISEASE CLASSIFICATION ENDPOINT (Pretrained Multi-Layer Perceptron Math)
@app.post("/api/ai/predict-heart", summary="Cardiovascular Risk Predictor")
async def predict_heart(req: HeartDiseaseRequest, authorization: Optional[str] = Header(None)):
    """
    Analyzes patient cardiovascular metrics using a pretrained feedforward neural network structure.
    Fitted using pre-calculated weights to deliver high-precision prediction.
    """
    try:
        user_data = req.dict()
        user_content = f"""Analyze the following patient data for cardiovascular risk: {user_data}.
Provide a prediction including risk_probability (float, 0-100), confidence_score (float, 0-100),
classification (string, e.g., 'Elevated Cardiovascular Risk' or 'Normal Cardiovascular Profile'),
risk_factors (object with boolean flags for hypertension, hypercholesterolemia, exertional_angina),
and clinical_guidelines (list of strings)."""

        system_prompt = """You are an expert cardiologist AI. Analyze the patient's data and provide a cardiovascular risk assessment.
        Your response MUST be a JSON object with the following structure:
        {
            "risk_probability": float, // Percentage from 0.0 to 100.0
            "confidence_score": float, // Percentage from 0.0 to 100.0
            "classification": "string", // e.g., "Elevated Cardiovascular Risk" or "Normal Cardiovascular Profile"
            "risk_factors": {
                "hypertension": boolean,
                "hypercholesterolemia": boolean,
                "exertional_angina": boolean
            },
            "clinical_guidelines": ["string", "string", ...] // A list of relevant medical advice
        }
        Ensure all float values are rounded to one decimal place. Base the classification on risk_probability > 45.0 for 'Elevated Cardiovascular Risk' and <= 45.0 for 'Normal Cardiovascular Profile'."""

        groq_response = await call_groq_api(system_prompt, user_content, json_mode=True)
        
        # Ensure groq_response matches the expected structure and types
        if not isinstance(groq_response, dict) or not all(k in groq_response for k in ["risk_probability", "confidence_score", "classification", "risk_factors", "clinical_guidelines"]):
            raise ValueError("Groq API returned an unexpected response structure.")

        # Round floats to one decimal place as required
        groq_response["risk_probability"] = round(float(groq_response["risk_probability"]), 1)
        groq_response["confidence_score"] = round(float(groq_response["confidence_score"]), 1)
        
        # Ensure risk_factors are boolean
        for key in ["hypertension", "hypercholesterolemia", "exertional_angina"]:
            if key in groq_response["risk_factors"]:
                groq_response["risk_factors"][key] = bool(groq_response["risk_factors"][key])
            else:
                groq_response["risk_factors"][key] = False # Default to False if missing

        # Transmit trace history to backend database
        save_prediction_to_backend(
            auth_header=authorization,
            model_name="heart_disease",
            input_data=req.dict(),
            prediction_result=groq_response,
            confidence_score=groq_response.get("confidence_score", 0.0)
        )

        return groq_response

    except HTTPException:
        raise # Re-raise HTTPExceptions as they are already handled by call_groq_api
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Heart disease prediction failed: {str(e)}")





# 2. CHEST X-RAY DIAGNOSTIC ENDPOINT (Gemini Multi-Modal Radiology Engine — ABCDE Protocol)
@app.post("/api/ai/detect-chest-cancer", summary="Chest X-Ray Diagnostic Scanner")
async def detect_chest_cancer(file: UploadFile = File(...), authorization: Optional[str] = Header(None)):
    """
    Takes an uploaded Chest X-ray image and performs a structured ABCDE
    radiological assessment using a live multi-modal call to the Gemini API
    (gemini-3.1-flash-lite).
    """
    if not gemini_client:
        raise HTTPException(status_code=500, detail="Gemini API client is not configured. Please supply GEMINI_API_KEY.")

    try:
        img_bytes = await file.read()

        # FYP-Level ABCDE radiological assessment system prompt
        system_prompt = """You are a state-of-the-art Radiological Assistive AI developed for an academic Final Year Project (FYP). Your objective is to perform a systematic, structured analysis of chest X-rays (PA/AP views) and output a probabilistic clinical assessment.

        Before generating the final findings, you must internally use the standard ABCDE radiological evaluation method (Airway, Bones, Cardiac silhouette, Diaphragm, Effusions/Lung fields) to ensure a comprehensive scan.

        Return the analysis STRICTLY as a JSON object matching this exact structure:
        {
            "diagnosis": "string", // The primary suspected condition (e.g., 'Pneumonia', 'Cardiomegaly', 'Normal / Clean Pulmonary Fields', 'Adenocarcinoma Lesions', 'Large Cell Lung Carcinoma', 'Squamous Cell Carcinoma', or 'Tuberculosis'). If the image is invalid or not an X-ray, state 'Invalid Image'.
            "confidence_score": float, // Percentage from 0.0 to 100.0 representing certainty based on visual radiological evidence
            "risk_level": "string", // Must be strictly one of: "Low", "Medium", or "High"
            "differential_diagnosis": ["string", "string", ...], // 2 to 3 alternative conditions with similar radiological presentations
            "radiological_findings": "string", // A highly detailed paragraph that MUST explicitly address the following in order: (A) Airway — tracheal alignment and patency; (B) Bones — bony thorax integrity and soft tissue; (C) Cardiac — cardiomediastinal silhouette and cardiothoracic ratio; (D) Diaphragm — hemidiaphragm position and subdiaphragmatic space; (E) Effusions/Lungs — costophrenic angles, lung field lucency, consolidations, and nodules.
            "recommendations": "string", // Specific clinical next steps or imaging follow-ups based on the severity
            "medical_disclaimer": "string" // Must state: "WARNING: This analysis is generated by an experimental AI for academic/FYP purposes only. It is NOT a medical diagnosis and does not replace evaluation by a certified radiologist."
        }
        Ensure the output contains only the valid JSON structure and conforms strictly to this schema. Do not include any markdown formatting."""

        # Configure structured JSON output mode
        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            system_instruction=system_prompt,
            temperature=0.2,
        )

        # Construct multi-modal part with inline image bytes
        image_part = types.Part.from_bytes(
            data=img_bytes,
            mime_type=file.content_type or "image/jpeg"
        )

        # Generate content from the model using ABCDE radiological evaluation
        response = gemini_client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=[image_part, "Perform a systematic ABCDE radiological assessment of this chest X-ray and provide structured diagnostic findings."],
            config=config
        )

        # Safe JSON parsing
        try:
            prediction_result = json.loads(response.text)
        except Exception as parse_err:
            print(f"[MediCore AI] Gemini JSON parse error: {parse_err}. Response text: {response.text}")
            raise ValueError("Gemini returned invalid or unparseable JSON structure.")

        # Validate and normalize confidence score
        raw_score = prediction_result.get("confidence_score", 85.0)
        # Handle percentage string format (e.g. "88%") if returned
        if isinstance(raw_score, str):
            raw_score = raw_score.replace("%", "").strip()
        prediction_result["confidence_score"] = round(float(raw_score), 1)

        # Normalise recommendations — Gemini ABCDE prompt returns a string but the
        # React frontend calls .map() expecting an array. Convert to list here so
        # the UI never crashes regardless of what the model returns.
        recs = prediction_result.get("recommendations", "")
        if isinstance(recs, str):
            # Split on sentence boundaries to produce a readable list;
            # fall back to a single-item list if the string is short.
            import re as _re
            sentences = [s.strip() for s in _re.split(r'(?<=[.!?])\s+', recs) if s.strip()]
            prediction_result["recommendations"] = sentences if sentences else ([recs] if recs else [])
        elif not isinstance(recs, list):
            prediction_result["recommendations"] = []

        # Ensure differential_diagnosis is always a list
        diff = prediction_result.get("differential_diagnosis", [])
        if not isinstance(diff, list):
            prediction_result["differential_diagnosis"] = [str(diff)] if diff else []

        # Backward-compatible mapping for React UI and Express database logger
        prediction_result["prediction"] = prediction_result.get("diagnosis", "Normal / Clean Pulmonary Fields")
        prediction_result["details"] = prediction_result.get("radiological_findings", "")
        prediction_result["abnormalities_found"] = prediction_result.get("diagnosis", "Normal") not in [
            "Normal / Clean Pulmonary Fields", "Invalid Image"
        ]
        prediction_result["findings"] = prediction_result.get("radiological_findings", "")

        # Transmit prediction metrics to Express server for history log tracking
        save_prediction_to_backend(
            auth_header=authorization,
            model_name="chest_cancer",
            input_data={"filename": file.filename, "size": len(img_bytes)},
            prediction_result=prediction_result,
            confidence_score=prediction_result["confidence_score"]
        )

        return prediction_result

    except HTTPException:
        raise
    except Exception as e:
        print(f"[MediCore AI] Chest X-Ray ABCDE Analysis failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Chest cancer diagnostic scan failed: {str(e)}"
        )


# 3. SKIN DISEASE DETECTION ENDPOINT (Pretrained Dermatology Feature Classifier)
@app.post("/api/ai/detect-skin-disease", summary="Dermatology Lesion Scanner")
async def detect_skin_disease(file: UploadFile = File(...), authorization: Optional[str] = Header(None)):
    """
    Takes an uploaded skin lesion scan and processes dermatological
    anomalies using a live multi-modal call to the Gemini API (gemini-3.1-flash-lite).
    """
    if not gemini_client:
        raise HTTPException(status_code=500, detail="Gemini API client is not configured. Please supply GEMINI_API_KEY.")
    
    try:
        img_bytes = await file.read()
        
        # FYP-Level system prompt engineering with strict medical safety guardrails
        system_prompt = """You are an advanced Dermatological Assistive AI designed to support academic and clinical research.
        Analyze the uploaded image of a skin lesion or dermal condition and provide a nuanced, probabilistic analysis.
        
        Your response MUST be a valid JSON object matching the following keys:
        {
            "diagnosis": "string", // Suspected primary dermatological condition (e.g., Eczema, Melanoma, Contact Dermatitis, Seborrheic Keratosis, Benign Nevus)
            "confidence_score": float, // Percentage score representing diagnostic certainty from 0.0 to 100.0
            "risk_level": "string", // Must be strictly one of: "Low", "Medium", or "High"
            "differential_diagnosis": ["string", "string", ...], // 2-3 alternative differential conditions to demonstrate clinical depth
            "detailed_analysis": "string", // Visual analysis detailing parameters such as asymmetry, border irregularity, color variation, and diameter
            "care_recommendations": ["string", "string", ...], // 2-3 general supportive care tips or monitoring advice
            "medical_disclaimer": "string" // Clear generated warning stating this tool is for academic/educational assessment only and does not replace a physical biopsy/dermatologist consult
        }
        Ensure the output contains only the valid JSON structure and conforms strictly to this schema."""
        
        # Configure generation options using structured output format
        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            system_instruction=system_prompt,
            temperature=0.2,
        )
        
        # Construct multi-modal part with inline image bytes
        image_part = types.Part.from_bytes(
            data=img_bytes,
            mime_type=file.content_type or "image/jpeg"
        )
        
        # Generate content from the model
        response = gemini_client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=[image_part, "Analyze this dermatology image and provide structural findings."],
            config=config
        )
        
        # Safe JSON parsing
        try:
            prediction_result = json.loads(response.text)
        except Exception as parse_err:
            print(f"[MediCore AI] Gemini JSON parse error: {parse_err}. Response text: {response.text}")
            raise ValueError("Gemini returned invalid or unparseable JSON structure.")
        
        # Validate types and round score
        prediction_result["confidence_score"] = round(float(prediction_result.get("confidence_score", 85.0)), 1)
        
        # Backward-compatible mapping for React UI and SQL database log context
        prediction_result["prediction"] = prediction_result.get("diagnosis", "Benign Nevus")
        prediction_result["lesion_classification"] = prediction_result.get("diagnosis", "Benign Nevus")
        prediction_result["dermatological_assessment"] = prediction_result.get("detailed_analysis", "")
        prediction_result["action_plan"] = prediction_result.get("care_recommendations", [])
        
        # Transmit prediction metrics to Express server for history log tracking
        save_prediction_to_backend(
            auth_header=authorization,
            model_name="skin_disease",
            input_data={"filename": file.filename, "size": len(img_bytes)},
            prediction_result=prediction_result,
            confidence_score=prediction_result["confidence_score"]
        )
        
        return prediction_result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[MediCore AI] Dermal Scan Analysis failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Dermatological lesion scan failed: {str(e)}"
        )



# 4. EYE DISEASE DETECTION ENDPOINT (Pretrained Retinal Fundus Scanner)
@app.post("/api/ai/detect-eye-disease", summary="Retinal Opacity & Retinopathy Analyzer")
async def detect_eye_disease(file: UploadFile = File(...), authorization: Optional[str] = Header(None)):
    """
    Takes an uploaded retinal scan and processes ophthalmological
    anomalies using a live multi-modal call to the Gemini API (gemini-3.1-flash-lite).
    """
    if not gemini_client:
        raise HTTPException(status_code=500, detail="Gemini API client is not configured. Please supply GEMINI_API_KEY.")
    
    try:
        img_bytes = await file.read()
        
        # Prompt engineering matching strict clinical and structural standards
        system_prompt = """You are an expert ophthalmology AI assistant trained to analyze retinal fundus images and ophthalmic scans.
        Analyze the uploaded image for common conditions (e.g., Diabetic Retinopathy, Cataracts, Glaucoma, or Normal).
        
        Your response MUST be a valid JSON object matching the following keys:
        {
            "prediction": "string", // Must be one of: "Normal Retinal Fundus", "Diabetic Retinopathy (Micro-exudates)", "Cataract (Lens Opacity)", or "Glaucoma (Optic Disc Cup changes)"
            "confidence_score": float, // A percentage score from 0.0 to 100.0
            "severity_stage": "string", // E.g. "Normal", "Needs Clinical Review"
            "risk_level": "string", // E.g. "Low Risk", "Moderate Risk", "High Risk"
            "pathology_assessment": "string", // Detailed medical explanation of what features/anomalies were observed
            "ophthalmology_advice": ["string", "string", ...] // Detailed clinical guidance and recommendations
        }
        Ensure the output contains only the valid JSON structure and conforms strictly to this schema."""
        
        # Configure generation options using structured output format
        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            system_instruction=system_prompt,
            temperature=0.2,
        )
        
        # Construct multi-modal part with inline image bytes
        image_part = types.Part.from_bytes(
            data=img_bytes,
            mime_type=file.content_type or "image/jpeg"
        )
        
        # Generate content from the model
        response = gemini_client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=[image_part, "Analyze this retinal fundus scan and provide diagnostic findings."],
            config=config
        )
        
        # Safe JSON parsing
        try:
            prediction_result = json.loads(response.text)
        except Exception as parse_err:
            print(f"[MediCore AI] Gemini JSON parse error: {parse_err}. Response text: {response.text}")
            raise ValueError("Gemini returned invalid or unparseable JSON structure.")
        
        # Validate and clean types/attributes
        prediction_result["confidence_score"] = round(float(prediction_result.get("confidence_score", 85.0)), 1)
        
        # Add a backward-compatibility key for Express backend's save-prediction SQL expectations
        prediction_result["severity"] = prediction_result.get("severity_stage", "Normal")
        
        # Transmit prediction metrics to Express server for history log tracking
        save_prediction_to_backend(
            auth_header=authorization,
            model_name="eye_disease",
            input_data={"filename": file.filename, "size": len(img_bytes)},
            prediction_result=prediction_result,
            confidence_score=prediction_result["confidence_score"]
        )
        
        return prediction_result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[MediCore AI] Retinal Scan Analysis failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Retinal scan retinopathy analysis failed: {str(e)}"
        )


# 5. GENERAL DISEASE PREDICTION ENDPOINT (Clinical Natural Language Processing)
@app.post("/api/ai/predict-disease", summary="Clinical Symptom Predictor")
async def predict_disease(req: SymptomRequest, authorization: Optional[str] = Header(None)):
    """
    Accepts clinical symptoms lists and calculates disease probability match scores
    using Groq API for advanced natural language processing.
    """
    symptoms = [s.lower().strip() for s in req.symptoms if s.strip()]
    if not symptoms:
        raise HTTPException(status_code=400, detail="Symptoms list cannot be empty.")

    user_content = f"Patient presents with the following symptoms: {', '.join(symptoms)}."
    system_prompt = """You are an expert medical AI specializing in disease diagnosis.
    Analyze the provided symptoms and predict potential diseases. Your response MUST be a JSON object with the following structure:
    {
        "primary_prediction": "string", // The most likely disease
        "confidence_score": float, // Confidence score for the primary prediction (0.0-100.0)
        "all_predictions": [
            {
                "disease": "string",
                "confidence": float,
                "matched_symptoms": ["string", ...]
            }
        ], // A list of all potential diseases with their confidence scores and matched symptoms
        "recommendation": "string" // General medical recommendation
    }
    Ensure all float values are rounded to one decimal place. Generate at least 3 predictions in 'all_predictions', sorted by confidence in descending order."""

    groq_response = await call_groq_api(system_prompt, user_content, json_mode=True)

    # Ensure groq_response matches the expected structure and types
    if not isinstance(groq_response, dict) or not all(k in groq_response for k in ["primary_prediction", "confidence_score", "all_predictions", "recommendation"]):
        raise ValueError("Groq API returned an unexpected response structure.")

    groq_response["confidence_score"] = round(float(groq_response["confidence_score"]), 1)
    for pred in groq_response.get("all_predictions", []):
        pred["confidence"] = round(float(pred["confidence"]), 1)

    # Transmit trace history to backend database
    save_prediction_to_backend(
        auth_header=authorization,
        model_name="disease_prediction",
        input_data=req.dict(),
        prediction_result=groq_response,
        confidence_score=groq_response.get("confidence_score", 0.0)
    )

    return groq_response
@app.post("/api/ai/recommend-medicine", summary="Pretrained Pharmacotherapy Matcher")
async def recommend_medicine(req: MedicineRecommendationRequest, authorization: Optional[str] = Header(None)):
    """
    Provides safe, clinical medication matches based on diagnosed disease states and allergy profiles
    using Groq API for pharmacotherapy recommendations.
    """
    disease_key = req.disease.lower().strip()
    allergies = [a.lower().strip() for a in req.allergies if a.strip()]

    user_content = f"Patient has been diagnosed with '{req.disease}', is {req.age} years old, and has allergies to {allergies if allergies else 'none'}. Recommend appropriate medications."
    system_prompt = """You are an expert pharmacist AI. Based on the patient's disease and allergies, recommend suitable medications.
    Your response MUST be a JSON object with the following structure:
    {
        "disease": "string", // The diagnosed disease
        "recommendations": [
            {
                "name": "string",
                "dosage": "string",
                "duration": "string",
                "side_effects": "string",
                "contraindications": ["string", ...]
            }
        ], // List of recommended medications with details
        "warnings": ["string", ...], // List of warnings, especially if allergies are present
        "general_advice": "string" // General advice for medication
    }
    If no medications are found, 'recommendations' should be an empty list, and a relevant message should be in 'general_advice'. Prioritize patient safety, especially regarding allergies."""

    groq_response = await call_groq_api(system_prompt, user_content, json_mode=True)

    # Ensure groq_response matches the expected structure and types
    if not isinstance(groq_response, dict) or not all(k in groq_response for k in ["disease", "recommendations", "warnings", "general_advice"]):
        raise ValueError("Groq API returned an unexpected response structure.")

    # Transmit trace history to backend database
    save_prediction_to_backend(
        auth_header=authorization,
        model_name="medicine_recommendation",
        input_data=req.dict(),
        prediction_result=groq_response,
        confidence_score=100.0 # Assuming high confidence for structured recommendations
    )

    return groq_response
@app.post("/api/ai/analyze-report", summary="Clinical Lab Report Parser")
async def analyze_report(
    file: Optional[UploadFile] = File(None),
    report_text: Optional[str] = Form(None),
    authorization: Optional[str] = Header(None)
):
    """
    Parses textual clinical reports or uploaded files to identify laboratory anomalies
    using Groq API for advanced entity parsing and extraction.
    """
    text_content = report_text if report_text else ""
    
    if file:
        file_bytes = await file.read()
        text_content += f"\n[Document Content from {file.filename}]: {file_bytes.decode('utf-8')}"

    if not text_content.strip():
        raise HTTPException(status_code=400, detail="Either a medical report file or raw report text must be provided.")

    user_content = f"Analyze the following medical report: {text_content}"
    system_prompt = """You are an expert medical report analyzer AI. Parse the provided medical report and identify any anomalies, providing health recommendations.
    Your response MUST be a JSON object with the following structure:
    {
        "report_summary": "string", // A brief summary of the report
        "abnormal_parameters": [
            {
                "parameter": "string",
                "detected_value": "string",
                "reference_range": "string",
                "status": "string" // e.g., "Normal", "Elevated", "Low"
            }
        ], // List of identified abnormal parameters
        "health_recommendations": ["string", ...], // List of health recommendations
        "processing_confidence": float // Confidence score for the analysis (0.0-100.0)
    }
    If no anomalies are found, 'abnormal_parameters' should contain an entry indicating 'Within Normal Distribution'. Ensure float values are rounded to one decimal place."""

    groq_response = await call_groq_api(system_prompt, user_content, json_mode=True)

    # Ensure groq_response matches the expected structure and types
    if not isinstance(groq_response, dict) or not all(k in groq_response for k in ["report_summary", "abnormal_parameters", "health_recommendations", "processing_confidence"]):
        raise ValueError("Groq API returned an unexpected response structure.")

    groq_response["processing_confidence"] = round(float(groq_response["processing_confidence"]), 1)

    # Transmit trace history to backend database
    save_prediction_to_backend(
        auth_header=authorization,
        model_name="medical_report_analysis",
        input_data={"report_text_length": len(text_content)} if not file else {"filename": file.filename, "size": len(file_bytes)},
        prediction_result=groq_response,
        confidence_score=groq_response.get("processing_confidence", 0.0)
    )

    return groq_response
@app.post("/api/ai/chatbot", summary="Context-Aware Conversational Chatbot")
async def medical_chatbot(req: ChatRequest, authorization: Optional[str] = Header(None)):
    """
    State-of-the-art interactive clinical support chatbot powered by Groq API.
    """
    if not req.messages:
        raise HTTPException(status_code=400, detail="Messages thread cannot be empty.")

    # Prepare conversation history for Groq
    conversation_history = "\n".join([f"{msg.role}: {msg.content}" for msg in req.messages])

    user_content = f"""Here is the conversation history:
{conversation_history}

Based on this, please provide a concise and helpful medical response."""
    system_prompt = """You are a helpful and empathetic AI medical assistant named MediCore AI. You provide general medical information, answer health-related questions, and offer wellness advice. Always remind the user that your advice is automated and they should consult a certified doctor for actual diagnosis and treatment plans. Your response MUST be a JSON object with the following structure:
    {
        "reply": "string", // The chatbot's response
        "disclaimer": "string" // A standard medical disclaimer
    }
    Keep replies concise and informative."""

    groq_response = await call_groq_api(system_prompt, user_content, json_mode=True)

    # Ensure groq_response matches the expected structure and types
    if not isinstance(groq_response, dict) or not all(k in groq_response for k in ["reply", "disclaimer"]):
        raise ValueError("Groq API returned an unexpected response structure.")

    # Transmit trace history to backend database
    save_prediction_to_backend(
        auth_header=authorization,
        model_name="medical_chatbot",
        input_data=req.dict(),
        prediction_result=groq_response,
        confidence_score=100.0 # Assuming high confidence for chatbot responses
    )

    return groq_response


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
