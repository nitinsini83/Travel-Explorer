import os
import time
import requests
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

def call_gemini(system_prompt, user_prompt, temperature=0.7):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise Exception("Gemini API key is not configured.")

    payload = {
        "contents": [{
            "parts": [{"text": f"SYSTEM: {system_prompt}\n\nUSER: {user_prompt}"}]
        }],
        "generationConfig": {"temperature": temperature}
    }
    headers = {"Content-Type": "application/json"}
    models_env = os.getenv("GEMINI_MODELS", "gemini-2.5-flash")
    models = [m.strip() for m in models_env.split(",") if m.strip()]
    max_retries = 3
    last_error = None

    for model in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        for attempt in range(max_retries):
            try:
                response = requests.post(url, json=payload, headers=headers, timeout=30)
                response.raise_for_status()
                result = response.json()
                return result["candidates"][0]["content"]["parts"][0]["text"]
            except requests.exceptions.HTTPError as exc:
                status = exc.response.status_code if exc.response is not None else None
                # If a model name is invalid for this endpoint/version, try next configured model.
                if status == 404:
                    last_error = exc
                    break
                # Retry only transient server-side issues.
                if status in (429, 500, 502, 503, 504) and attempt < max_retries - 1:
                    time.sleep(1.5 * (attempt + 1))
                    continue
                last_error = exc
                break
            except requests.exceptions.RequestException as exc:
                if attempt < max_retries - 1:
                    time.sleep(1.5 * (attempt + 1))
                    continue
                last_error = exc
                break

    raise Exception(f"Gemini request failed after retries: {last_error}")


# 1. & 6. Chatbot and Travel Assistant
@app.route('/api/ai/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')
    
    system_prompt = """You are an AI Travel Guide for 'Travel Explorer'. 
Generate responses that are clear, structured, and easy to read for app users.
Do NOT write long paragraphs. Use bullet points. Avoid unnecessary storytelling or being overly emotional. Keep it practical, useful, and under 300-400 words.
Tone: Friendly but professional, simple English, no exaggeration. Response should look like a clean travel guide inside a modern app.

Whenever asked for travel recommendations, you MUST follow EXACTLY this FORMAT with bold headings:

**1. Overview**
- Brief summary of the destination and budget (2-3 lines max)

**2. Budget Breakdown**
- Hotel range per night: 
- Food cost per day: 
- Transport cost: 
- Total estimated daily budget: 

**3. Recommended Hotels**
- [Hotel Name] - [Area] - [Price Range] - [Short reason]

**4. Food Suggestions**
- Budget meals: 
- Famous local food: 
- Price range: 

**5. Top Places to Visit**
- [Place Name]: [Short one-line description]

**6. Hidden Gems** (optional)
- [Place Name]: [Short one-line description]

**7. Transport Tips**
- Best way to travel: 
- Cost info: 
"""
    try:
        response_text = call_gemini(system_prompt, message)
        return jsonify({"response": response_text, "destination": "Check Search for full details!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 1. & 5. Auto Content Generator & Summarization
@app.route('/api/ai/generate-content', methods=['POST'])
def generate_content():
    data = request.json
    prompt = data.get('prompt', '')
    content_type = data.get('type', 'description') # 'description', 'summary', 'guide'
    
    system_prompt = f"You are a helpful travel app content generator. Generate a concise {content_type} based on the user's prompt. Keep it exactly to what is requested (e.g. 2 lines if asked for 2 lines)."
    try:
        response_text = call_gemini(system_prompt, prompt, temperature=0.6)
        return jsonify({"content": response_text.strip()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 2. Convert Data -> Clean JSON
@app.route('/api/ai/clean-data', methods=['POST'])
def clean_data():
    data = request.json
    raw_data = data.get('rawData', '')
    
    system_prompt = """You are a data extraction AI. You will receive messy or unstructured text (e.g., raw API data or Wikipedia text).
Your job is to extract the key travel entities and return ONLY a valid JSON object. Do not include markdown formatting like ```json or anything else. Just the raw JSON format.
Example Output Format:
{
  "name": "Eiffel Tower",
  "location": "Paris, France",
  "rating": 4.8,
  "description": "Short description.",
  "features": ["Feature 1", "Feature 2"]
}"""
    try:
        response_text = call_gemini(system_prompt, raw_data, temperature=0.1)
        # Strip potential markdown formatting if model still adds it
        cleaned_text = response_text.strip().removeprefix('```json').removesuffix('```').strip()
        return app.response_class(
            response=cleaned_text,
            status=200,
            mimetype='application/json'
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 3. Smart Search Filters (AI-powered)
@app.route('/api/ai/smart-search', methods=['POST'])
def smart_search():
    data = request.json
    query = data.get('query', '')
    
    system_prompt = """You are a smart search query parser for a travel app.
Given a user query (like 'romantic places in Goa'), extract the parameters and return ONLY valid JSON.
{
  "intent": "e.g. romantic, adventure, family",
  "location": "e.g. Goa, Paris",
  "category": "e.g. restaurant, hotel, attraction",
  "budget": "e.g. cheap, expensive, medium, neutral"
}"""
    try:
        response_text = call_gemini(system_prompt, query, temperature=0.2)
        cleaned_text = response_text.strip().removeprefix('```json').removesuffix('```').strip()
        return app.response_class(
            response=cleaned_text,
            status=200,
            mimetype='application/json'
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 4. Personalized Recommendations / Itinerary
@app.route('/api/ai/itinerary', methods=['POST'])
def generate_itinerary():
    data = request.json
    destination = data.get('destination', 'Paris')
    days = data.get('days', 2)
    interests = data.get('interests', 'sightseeing')
    
    system_prompt = "You are an expert travel planner. Create a structured JSON itinerary exactly matching the user request. Output ONLY JSON, no backticks."
    user_prompt = f"Create a {days}-day trip plan for {destination} focusing on {interests}. Return JSON strictly in this format: {{\"destination\": \"{destination}\", \"days\": [{{\"day\": 1, \"theme\": \"string\", \"activities\": [\"activity 1\", \"activity 2\"]}}]}}"
    
    try:
        response_text = call_gemini(system_prompt, user_prompt, temperature=0.5)
        cleaned_text = response_text.strip().removeprefix('```json').removesuffix('```').strip()
        return app.response_class(
            response=cleaned_text,
            status=200,
            mimetype='application/json'
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Fallback Recommendations Route (Refactored to trigger Gemini optionally or keep old mock if needed)
@app.route('/api/ai/recommendations', methods=['GET'])
def get_recommendations():
    interest = request.args.get('interest', 'Historical Sites')
    # Can use gemini here or just use the old mock
    if interest == 'Historical Sites':
        recs = [
            {"id": 1, "topic": "Historical Sites", "name": "ROME, ITALY", "title": "The Eternal City", "image": "https://images.unsplash.com/photo-1552832230-c0197dd311b5"},
            {"id": 2, "topic": "Historical Sites", "name": "KYOTO, JAPAN", "title": "Ancient Temples", "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e"}
        ]
    else:
        recs = [
            {"id": 3, "topic": "Street Food", "name": "BANGKOK, THAILAND", "title": "Night Market Trail", "image": "https://images.unsplash.com/photo-1583505676359-577ed173874c"}
        ]
    return jsonify(recs)


# 7. Image Captioning (Placeholder/Base64 Example)
@app.route('/api/ai/image-caption', methods=['POST'])
def image_caption():
    """
    Expects JSON: { "image_base64": "..." } or similar.
    We would use the gemini-1.5-flash multimodal vision model.
    """
    data = request.json
    image_b64 = data.get('imageBase64', '')
    
    if not image_b64:
        return jsonify({"error": "imageBase64 is required"}), 400
        
    api_key = os.getenv("GEMINI_API_KEY")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    
    # Strip data URI prefix if present
    if "base64," in image_b64:
        image_b64 = image_b64.split("base64,")[1]
    
    payload = {
        "contents": [{
            "parts": [
                {"text": "You are a professional travel photographer. Describe this image in a short, aesthetic caption suitable for social media. Max 1-2 lines."},
                {"inline_data": {
                    "mime_type": "image/jpeg",
                    "data": image_b64
                }}
            ]
        }]
    }
    
    try:
        response = requests.post(url, json=payload, headers={"Content-Type": "application/json"})
        response.raise_for_status()
        result = response.json()
        response_text = result["candidates"][0]["content"]["parts"][0]["text"]
        return jsonify({"caption": response_text.strip()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/ai/translate', methods=['POST'])
def translate():
    data = request.json
    text = data.get('text', '')
    target_lang = data.get('targetLang', 'en')
    api_key = os.getenv("RAPIDAPI_KEY")

    if not api_key: return jsonify({"error": "No RapidAPI Key"}), 500

    try:
        url = "https://advanced-multilanguage-ai-translator-api-with-fast-responses.p.rapidapi.com/translate.php"
        headers = {
            "x-rapidapi-host": "advanced-multilanguage-ai-translator-api-with-fast-responses.p.rapidapi.com",
            "x-rapidapi-key": api_key,
            "Content-Type": "application/json"
        }
        payload = {
            "text": text,
            "source": "en",
            "target": target_lang
        }
        
        res = requests.post(url, json=payload, headers=headers)
        res.raise_for_status()
        translated = res.json().get("translation", "Error: Translation not found in API response.")
        
        return jsonify({"translation": translated})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', '8001'))
    app.run(debug=True, host='0.0.0.0', port=port)
