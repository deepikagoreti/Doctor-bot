# Multi-Language Support Implementation Guide

This file explains all the changes required to add multi-language support to the Doctor Bot project. Your friend can use these snippets in their own project.

## 1. Frontend Changes

### `index.html`
Add a language dropdown selector in the header section, next to your existing buttons.

```html
<div class="header-actions">
    <!-- Add this language selector -->
    <select id="language-select" class="language-dropdown">
        <option value="English">English</option>
        <option value="Hindi">Hindi (हिंदी)</option>
        <option value="Telugu">Telugu (తెలుగు)</option>
    </select>
    
    <button id="view-history-btn" class="secondary-btn">View History</button>
</div>
```

### `style.css`
Add styling for the language dropdown to match the UI.

```css
.language-dropdown {
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    font-family: inherit;
    font-size: 0.85rem;
    color: #1e293b;
    background-color: white;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
}

.language-dropdown:focus {
    border-color: #3b82f6;
}
```

### `script.js`
Read the selected language and pass it to the backend when making the `fetch` request.

```javascript
    async function handleSend() {
        const text = symptomInput.value.trim();
        if (!text) return;

        // ... existing UI loading code ...
        
        try {
            // Get the selected language from the dropdown
            const languageSelect = document.getElementById('language-select');
            const language = languageSelect ? languageSelect.value : "English";
            
            // Pass language as a query parameter to the backend
            const response = await fetch('http://127.0.0.1:8000/chat?message=' + encodeURIComponent(text) + '&language=' + encodeURIComponent(language), {
                method: 'POST',
                headers: {
                    'Accept': 'application/json'
                }
            });

            // ... handle response ...
```

## 2. Backend Changes

### `app/routes/chat_routes.py`
Update the FastAPI `/chat` endpoint to accept a `language` string and pass it to the AI service.

```python
from fastapi import APIRouter
from ai.groq_service import ask_ai

router = APIRouter()

# Add `language: str = "English"` as an endpoint parameter
@router.post("/chat")
def chat(message: str, language: str = "English"):
    
    # Pass language to the AI function
    ai_response = ask_ai(message, language)
    
    # ... rest of the JSON parsing and database saving logic ...
```

### `ai/groq_service.py`
Update the AI function to take the `language` argument and modify the system prompt to instruct the LLM to reply in the specified language while keeping the JSON keys in English.

```python
# Add language parameter to the function
def ask_ai(question, language="English"):
    completion = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                # Updated prompt to enforce the language constraint dynamically
                "content": f"You are a medical triage assistant. Analyze the user's symptoms and return a JSON object with exactly three keys: 'severity' (must be Low, Medium, High, or Critical), 'smart_response' (your detailed medical analysis and advice. Must be written in {language}), and 'extracted_conditions' (a comma-separated list of possible conditions or considerations. Must be written in {language}). The JSON keys themselves must remain in English, but the values for 'smart_response' and 'extracted_conditions' MUST be entirely in {language}."
            },
            {
                "role": "user",
                "content": question
            }
        ],
        response_format={"type": "json_object"}
    )

    return completion.choices[0].message.content
```
