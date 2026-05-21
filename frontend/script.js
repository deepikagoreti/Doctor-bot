document.addEventListener('DOMContentLoaded', () => {

    // --- Chat Logic ---
    const chatBox = document.getElementById('chat-box');
    const symptomInput = document.getElementById('symptom-input');
    const sendBtn = document.getElementById('send-btn');
    const languageSelect = document.getElementById('language-select');

    if (chatBox && symptomInput && sendBtn) {
        function appendMessage(role, content, triageData = null) {
            const msgDiv = document.createElement('div');
            msgDiv.classList.add('message', role === 'user' ? 'user-message' : 'bot-message');

            let avatar = role === 'user' ? '👤' : '🤖';
            
            let innerHTML = `
                <div class="avatar">${avatar}</div>
                <div class="message-content">
                    <p>${content.replace(/\n/g, '<br>')}</p>
            `;

            if (triageData) {
                const severityClass = getSeverityClass(triageData.severity);
                innerHTML += `
                    <div class="triage-card">
                        <span class="severity-badge ${severityClass}">${triageData.severity} Severity</span>
                        <p><strong>Analysis:</strong> ${triageData.smart_response}</p>
                        ${triageData.extracted_conditions && triageData.extracted_conditions !== 'N/A' ? 
                          `<div class="conditions-list" style="margin-top:8px; font-size:0.85rem;"><strong>Considerations:</strong> ${triageData.extracted_conditions}</div>` : ''}
                    </div>
                `;
            }

            innerHTML += `</div>`;
            msgDiv.innerHTML = innerHTML;
            
            if (languageSelect && languageSelect.value !== 'English') {
                translateDOM(msgDiv, languageSelect.value);
            }
            
            chatBox.appendChild(msgDiv);
            scrollToBottom();
        }

        function getSeverityClass(severity) {
            if (!severity) return 'sev-low';
            const s = severity.toLowerCase();
            if (s.includes('low')) return 'sev-low';
            if (s.includes('medium')) return 'sev-medium';
            if (s.includes('high')) return 'sev-high';
            if (s.includes('critical')) return 'sev-critical';
            return 'sev-low';
        }

        function scrollToBottom() {
            chatBox.scrollTop = chatBox.scrollHeight;
        }

        async function handleSend() {
            const text = symptomInput.value.trim();
            if (!text) return;

            // Add user message
            appendMessage('user', text);
            symptomInput.value = '';
            
            // Disable input while loading
            sendBtn.disabled = true;
            symptomInput.disabled = true;

            try {
                const language = languageSelect ? languageSelect.value : 'English';
                const response = await fetch('http://127.0.0.1:8000/chat?message=' + encodeURIComponent(text) + '&language=' + encodeURIComponent(language), {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.detail || 'Failed to process symptoms.');
                }

                const data = await response.json();
                
                appendMessage('bot', "Here is my analysis:", data);

                // Refresh history lists in background if sidebar is present
                loadHistoryForSidebar();

            } catch (error) {
                console.error('Error:', error);
                appendMessage('bot', `I'm sorry, I encountered an error: ${error.message}`);
            } finally {
                sendBtn.disabled = false;
                symptomInput.disabled = false;
                symptomInput.focus();
            }
        }

        sendBtn.addEventListener('click', handleSend);
        symptomInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        });
        
        // New Chat button functionality
        const newChatBtn = document.querySelector('.new-chat-btn');
        if (newChatBtn) {
            newChatBtn.addEventListener('click', () => {
                chatBox.innerHTML = `
                    <div class="message bot-message">
                        <div class="avatar">🤖</div>
                        <div class="message-content">
                            <p>Hello. I am Doctor Bot, an AI symptom checker. How are you feeling today? Please describe your symptoms in detail.</p>
                        </div>
                    </div>
                `;
                if (languageSelect && languageSelect.value !== 'English') {
                    translateDOM(chatBox, languageSelect.value);
                }
            });
        }

    }

    // Multi-language UI update
    const translations = {
        "English": {
            "Dashboard": "Dashboard",
            "Chat": "Chat",
            "Patients": "Patients",
            "Appointments": "Appointments",
            "Reports": "Reports",
            "Knowledge Base": "Knowledge Base",
            "Settings": "Settings",
            "Logout": "Logout",
            "Total Patients": "Total Patients",
            "Consultations": "Consultations",
            "Active Chats": "Active Chats",
            "Recent Conversations": "Recent Conversations",
            "Good morning, Dr. Deepika ✨": "Good morning, Dr. Deepika ✨",
            "Here's what's happening today.": "Here's what's happening today.",
            "Search anything...": "Search anything...",
            "View all": "View all",
            "Search chats...": "Search chats...",
            "All": "All",
            "Unread": "Unread",
            "Archived": "Archived",
            "No unread messages.": "No unread messages.",
            "No archived chats.": "No archived chats.",
            "New Chat": "New Chat",
            "Current Session": "Current Session",
            "Active": "Active",
            "Inactive": "Inactive",
            "Confirmed": "Confirmed",
            "Pending": "Pending",
            "Scheduled": "Scheduled",
            "Under Treatment": "Under Treatment",
            "Type your message...": "Type your message...",
            "Patient Details": "Patient Details",
            "Patient Profile": "Patient Profile",
            "Add Patient": "Add Patient",
            "Patient Name": "Patient Name",
            "Patient": "Patient",
            "Age/Gender": "Age/Gender",
            "Phone": "Phone",
            "Last Visit": "Last Visit",
            "Status": "Status",
            "Action": "Action",
            "View": "View",
            "Edit": "Edit",
            "Diagnosis / Symptoms": "Diagnosis / Symptoms",
            "Next Appt": "Next Appt",
            "Medical History & Conditions": "Medical History & Conditions",
            "Recent Consultations": "Recent Consultations",
            "New Consultation": "New Consultation",
            "Recent Vitals": "Recent Vitals",
            "Personal Information": "Personal Information",
            "Doctor": "Doctor",
            "Duration": "Duration",
            "Type": "Type",
            "Date & Time": "Date & Time",
            "Reports & Analytics": "Reports & Analytics",
            "This Month": "This Month",
            "Total Consultations": "Total Consultations",
            "New Patients": "New Patients",
            "Avg. Response Time": "Avg. Response Time",
            "Consultation Demographics": "Consultation Demographics",
            "Top Symptoms": "Top Symptoms",
            "Fever": "Fever",
            "Cough": "Cough",
            "Headache": "Headache",
            "Fatigue": "Fatigue",
            "+12% this month": "+12% this month",
            "+5% this month": "+5% this month",
            "-0.3s improvement": "-0.3s improvement",
            "No Patients Found": "No Patients Found",
            "You don't have any registered patients yet.": "You don't have any registered patients yet.",
            "New Appointment": "New Appointment",
            "No Appointments": "No Appointments",
            "You don't have any upcoming appointments scheduled.": "You don't have any upcoming appointments scheduled.",
            "Hello. I am Doctor Bot, an AI symptom checker. How are you feeling today? Please describe your symptoms in detail.": "Hello. I am Doctor Bot, an AI symptom checker. How are you feeling today? Please describe your symptoms in detail.",
            "AI Symptom Checker & Triage": "AI Symptom Checker & Triage",
            "Intelligent medical symptom analysis and triage system. Describe your symptoms to receive an immediate severity assessment and recommendations.": "Intelligent medical symptom analysis and triage system. Describe your symptoms to receive an immediate severity assessment and recommendations.",
            "Go to Dashboard": "Go to Dashboard",
            "Start Triage Chat": "Start Triage Chat",
            "Smart Analysis": "Smart Analysis",
            "Instant Triage": "Instant Triage",
            "Actionable Advice": "Actionable Advice",
            "Analysis:": "Analysis:",
            "Considerations:": "Considerations:",
            "Here is my analysis:": "Here is my analysis:",
            "Low Severity": "Low Severity",
            "Medium Severity": "Medium Severity",
            "High Severity": "High Severity",
            "Critical Severity": "Critical Severity"
        },
        "Hindi": {
            "Dashboard": "डैशबोर्ड",
            "Chat": "चैट",
            "Patients": "मरीज़",
            "Appointments": "नियुक्तियां",
            "Reports": "रिपोर्ट्स",
            "Knowledge Base": "ज्ञान का आधार",
            "Settings": "सेटिंग्स",
            "Logout": "लॉग आउट",
            "Total Patients": "कुल मरीज़",
            "Consultations": "परामर्श",
            "Active Chats": "सक्रिय चैट",
            "Recent Conversations": "हाल की बातचीत",
            "Good morning, Dr. Deepika ✨": "सुप्रभात, डॉ. दीपिका ✨",
            "Here's what's happening today.": "यहाँ आज क्या हो रहा है।",
            "Search anything...": "कुछ भी खोजें...",
            "View all": "सभी देखें",
            "Search chats...": "चैट खोजें...",
            "All": "सभी",
            "Unread": "अपठित",
            "Archived": "संग्रहीत",
            "No unread messages.": "कोई अपठित संदेश नहीं।",
            "No archived chats.": "कोई संग्रहीत चैट नहीं।",
            "New Chat": "नई चैट",
            "Current Session": "वर्तमान सत्र",
            "Active": "सक्रिय",
            "Inactive": "निष्क्रिय",
            "Confirmed": "पुष्टि की",
            "Pending": "लंबित",
            "Scheduled": "निर्धारित",
            "Under Treatment": "इलाज चल रहा है",
            "Type your message...": "अपना संदेश टाइप करें...",
            "Patient Details": "मरीज़ का विवरण",
            "Patient Profile": "मरीज़ की प्रोफ़ाइल",
            "Add Patient": "मरीज़ जोड़ें",
            "Patient Name": "मरीज़ का नाम",
            "Patient": "मरीज़",
            "Age/Gender": "उम्र/लिंग",
            "Phone": "फ़ोन",
            "Last Visit": "पिछली विज़िट",
            "Status": "स्थिति",
            "Action": "कार्रवाई",
            "View": "देखें",
            "Edit": "संपादित करें",
            "Diagnosis / Symptoms": "निदान / लक्षण",
            "Next Appt": "अगली नियुक्ति",
            "Medical History & Conditions": "चिकित्सा इतिहास और स्थितियां",
            "Recent Consultations": "हालिया परामर्श",
            "New Consultation": "नया परामर्श",
            "Recent Vitals": "हाल के वाइटल्स",
            "Personal Information": "व्यक्तिगत जानकारी",
            "Doctor": "डॉक्टर",
            "Duration": "अवधि",
            "Type": "प्रकार",
            "Date & Time": "दिनांक और समय",
            "Reports & Analytics": "रिपोर्ट्स और एनालिटिक्स",
            "This Month": "इस महीने",
            "Total Consultations": "कुल परामर्श",
            "New Patients": "नए मरीज़",
            "Avg. Response Time": "औसत प्रतिक्रिया समय",
            "Consultation Demographics": "परामर्श जनसांख्यिकी",
            "Top Symptoms": "शीर्ष लक्षण",
            "Fever": "बुखार",
            "Cough": "खांसी",
            "Headache": "सिरदर्द",
            "Fatigue": "थकान",
            "+12% this month": "+12% इस महीने",
            "+5% this month": "+5% इस महीने",
            "-0.3s improvement": "-0.3s सुधार",
            "No Patients Found": "कोई मरीज़ नहीं मिला",
            "You don't have any registered patients yet.": "आपके पास अभी तक कोई पंजीकृत मरीज़ नहीं है।",
            "New Appointment": "नई नियुक्ति",
            "No Appointments": "कोई नियुक्ति नहीं",
            "You don't have any upcoming appointments scheduled.": "आपकी कोई आगामी नियुक्ति निर्धारित नहीं है।",
            "Hello. I am Doctor Bot, an AI symptom checker. How are you feeling today? Please describe your symptoms in detail.": "नमस्ते। मैं डॉक्टर बॉट हूं, एक एआई लक्षण चेकर। आज आप कैसा महसूस कर रहे हैं? कृपया अपने लक्षणों का विस्तार से वर्णन करें।",
            "AI Symptom Checker & Triage": "एआई लक्षण चेकर और ट्राइएज",
            "Intelligent medical symptom analysis and triage system. Describe your symptoms to receive an immediate severity assessment and recommendations.": "बुद्धिमान चिकित्सा लक्षण विश्लेषण और ट्राइएज प्रणाली। तत्काल गंभीरता का आकलन और सिफारिशें प्राप्त करने के लिए अपने लक्षणों का वर्णन करें।",
            "Go to Dashboard": "डैशबोर्ड पर जाएं",
            "Start Triage Chat": "ट्राइएज चैट शुरू करें",
            "Smart Analysis": "स्मार्ट विश्लेषण",
            "Instant Triage": "त्वरित ट्राइएज",
            "Actionable Advice": "कार्रवाई योग्य सलाह",
            "Analysis:": "विश्लेषण:",
            "Considerations:": "विचार:",
            "Here is my analysis:": "यहाँ मेरा विश्लेषण है:",
            "Low Severity": "कम गंभीरता",
            "Medium Severity": "मध्यम गंभीरता",
            "High Severity": "उच्च गंभीरता",
            "Critical Severity": "गंभीर"
        },
        "Telugu": {
            "Dashboard": "డాష్‌బోర్డ్",
            "Chat": "చాట్",
            "Patients": "రోగులు",
            "Appointments": "అపాయింట్‌మెంట్‌లు",
            "Reports": "నివేదికలు",
            "Knowledge Base": "జ్ఞాన నిధి",
            "Settings": "సెట్టింగులు",
            "Logout": "లాగ్ అవుట్",
            "Total Patients": "మొత్తం రోగులు",
            "Consultations": "సంప్రదింపులు",
            "Active Chats": "యాక్టివ్ చాట్స్",
            "Recent Conversations": "ఇటీవలి సంభాషణలు",
            "Good morning, Dr. Deepika ✨": "శుభోదయం, డాక్టర్ దీపిక ✨",
            "Here's what's happening today.": "ఈ రోజు ఏమి జరుగుతుందో ఇక్కడ ఉంది.",
            "Search anything...": "దేనినైనా వెతకండి...",
            "View all": "అన్నీ చూడండి",
            "Search chats...": "చాట్‌లను వెతకండి...",
            "All": "అన్నీ",
            "Unread": "చదవనివి",
            "Archived": "ఆర్కైవ్ చేయబడినవి",
            "No unread messages.": "చదవని సందేశాలు లేవు.",
            "No archived chats.": "ఆర్కైవ్ చేసిన చాట్‌లు లేవు.",
            "New Chat": "కొత్త చాట్",
            "Current Session": "ప్రస్తుత సెషన్",
            "Active": "యాక్టివ్",
            "Inactive": "నిష్క్రియ",
            "Confirmed": "నిర్ధారించబడింది",
            "Pending": "పెండింగ్",
            "Scheduled": "షెడ్యూల్ చేయబడింది",
            "Under Treatment": "చికిత్సలో ఉంది",
            "Type your message...": "మీ సందేశాన్ని టైప్ చేయండి...",
            "Patient Details": "రోగి వివరాలు",
            "Patient Profile": "రోగి ప్రొఫైల్",
            "Add Patient": "రోగిని జోడించండి",
            "Patient Name": "రోగి పేరు",
            "Patient": "రోగి",
            "Age/Gender": "వయస్సు/లింగం",
            "Phone": "ఫోన్",
            "Last Visit": "చివరి సందర్శన",
            "Status": "స్థితి",
            "Action": "చర్య",
            "View": "చూడండి",
            "Edit": "సవరించండి",
            "Diagnosis / Symptoms": "రోగ నిర్ధారణ / లక్షణాలు",
            "Next Appt": "తదుపరి అపాయింట్‌మెంట్",
            "Medical History & Conditions": "వైద్య చరిత్ర & పరిస్థితులు",
            "Recent Consultations": "ఇటీవలి సంప్రదింపులు",
            "New Consultation": "కొత్త సంప్రదింపులు",
            "Recent Vitals": "ఇటీవలి ప్రాణాధారాలు",
            "Personal Information": "వ్యక్తిగత సమాచారం",
            "Doctor": "డాక్టర్",
            "Duration": "వ్యవధి",
            "Type": "రకం",
            "Date & Time": "తేదీ & సమయం",
            "Reports & Analytics": "నివేదికలు & విశ్లేషణలు",
            "This Month": "ఈ నెల",
            "Total Consultations": "మొత్తం సంప్రదింపులు",
            "New Patients": "కొత్త రోగులు",
            "Avg. Response Time": "సగటు ప్రతిస్పందన సమయం",
            "Consultation Demographics": "సంప్రదింపుల జనాభా",
            "Top Symptoms": "అగ్ర లక్షణాలు",
            "Fever": "జ్వరం",
            "Cough": "దగ్గు",
            "Headache": "తలనొప్పి",
            "Fatigue": "అలసట",
            "+12% this month": "+12% ఈ నెల",
            "+5% this month": "+5% ఈ నెల",
            "-0.3s improvement": "-0.3s మెరుగుదల",
            "No Patients Found": "రోగులు కనుగొనబడలేదు",
            "You don't have any registered patients yet.": "మీకు ఇంకా నమోదిత రోగులు ఎవరూ లేరు.",
            "New Appointment": "కొత్త అపాయింట్‌మెంట్",
            "No Appointments": "అపాయింట్‌మెంట్‌లు లేవు",
            "You don't have any upcoming appointments scheduled.": "మీకు రాబోయే అపాయింట్‌మెంట్‌లు ఏవీ షెడ్యూల్ చేయబడలేదు.",
            "Hello. I am Doctor Bot, an AI symptom checker. How are you feeling today? Please describe your symptoms in detail.": "నమస్కారం. నేను డాక్టర్ బాట్, AI సింప్టమ్ చెకర్. ఈరోజు మీకు ఎలా అనిపిస్తోంది? దయచేసి మీ లక్షణాలను వివరంగా చెప్పండి.",
            "AI Symptom Checker & Triage": "AI సింప్టమ్ చెకర్ & ట్రయాజ్",
            "Intelligent medical symptom analysis and triage system. Describe your symptoms to receive an immediate severity assessment and recommendations.": "తెలివైన వైద్య లక్షణ విశ్లేషణ మరియు ట్రయాజ్ సిస్టమ్. తక్షణ తీవ్రత అంచనా మరియు సిఫార్సులను స్వీకరించడానికి మీ లక్షణాలను వివరించండి.",
            "Go to Dashboard": "డాష్‌బోర్డ్‌కు వెళ్లండి",
            "Start Triage Chat": "ట్రయాజ్ చాట్ ప్రారంభించండి",
            "Smart Analysis": "స్మార్ట్ విశ్లేషణ",
            "Instant Triage": "తక్షణ ట్రయాజ్",
            "Actionable Advice": "చర్య తీసుకోదగిన సలహా",
            "Analysis:": "విశ్లేషణ:",
            "Considerations:": "పరిగణనలు:",
            "Here is my analysis:": "నా విశ్లేషణ ఇక్కడ ఉంది:",
            "Low Severity": "తక్కువ తీవ్రత",
            "Medium Severity": "మధ్యస్థ తీవ్రత",
            "High Severity": "అధిక తీవ్రత",
            "Critical Severity": "క్లిష్టమైన తీవ్రత"
        }
    };

    function translateDOM(node, targetLang) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue.trim();
            if (text) {
                let englishKey = null;
                for (let l in translations) {
                    for (let k in translations[l]) {
                        if (translations[l][k] === text) {
                            englishKey = k;
                            break;
                        }
                    }
                    if (englishKey) break;
                }
                if (englishKey && translations[targetLang][englishKey]) {
                    node.nodeValue = node.nodeValue.replace(text, translations[targetLang][englishKey]);
                }
            }
        } else {
            if (node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE') {
                if (node.placeholder) {
                    const text = node.placeholder.trim();
                    let englishKey = null;
                    for (let l in translations) {
                        for (let k in translations[l]) {
                            if (translations[l][k] === text) {
                                englishKey = k;
                                break;
                            }
                        }
                        if (englishKey) break;
                    }
                    if (englishKey && translations[targetLang][englishKey]) {
                        node.placeholder = translations[targetLang][englishKey];
                    }
                }
                for (let i = 0; i < node.childNodes.length; i++) {
                    translateDOM(node.childNodes[i], targetLang);
                }
            }
        }
    }

    if (languageSelect) {
        // Load saved language
        const savedLanguage = localStorage.getItem('doctorBotLanguage') || 'English';
        languageSelect.value = savedLanguage;

        languageSelect.addEventListener('change', (e) => {
            const lang = e.target.value;
            localStorage.setItem('doctorBotLanguage', lang);
            translateDOM(document.body, lang);
        });

        // Trigger translation on load
        if (savedLanguage !== 'English') {
            translateDOM(document.body, savedLanguage);
        }
    }

    // --- History Loading Logic ---
    async function fetchHistoryData() {
        try {
            const res = await fetch('http://127.0.0.1:8000/history');
            if (!res.ok) throw new Error("Failed to fetch history");
            return await res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    }

    async function loadHistoryForDashboard() {
        const dashboardList = document.getElementById('dashboard-history-list');
        if (!dashboardList) return;
        
        dashboardList.innerHTML = '<div class="loading-state" style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">Loading history...</div>';
        const history = await fetchHistoryData();
        dashboardList.innerHTML = '';

        if (history.length === 0) {
            dashboardList.innerHTML = '<p class="text-muted">No recent conversations.</p>';
            return;
        }

        // Show top 4 for dashboard
        history.slice(0, 4).forEach(record => {
            const date = new Date(record.created_at);
            let pName = record.patient_name || "Unknown Patient";
            let initial = pName.charAt(0).toUpperCase();

            const html = `
                <div class="conv-item">
                    <div class="avatar-sm" style="display:flex; align-items:center; justify-content:center; background:var(--primary); color:white; font-weight:bold;">${initial}</div>
                    <div class="conv-info">
                        <h4>${pName}</h4>
                        <p>${record.user_message}</p>
                    </div>
                    <div class="conv-time">${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                </div>
            `;
            dashboardList.innerHTML += html;
        });
    }

    async function loadDashboardStats() {
        try {
            const res = await fetch('http://127.0.0.1:8000/dashboard-stats');
            if (!res.ok) return;
            const data = await res.json();
            
            const pStat = document.getElementById('stat-patients');
            const cStat = document.getElementById('stat-consultations');
            const aStat = document.getElementById('stat-appointments');
            const chStat = document.getElementById('stat-chats');
            
            if (pStat) pStat.textContent = data.total_patients;
            if (cStat) cStat.textContent = data.total_consultations;
            if (aStat) aStat.textContent = data.active_appointments;
            if (chStat) chStat.textContent = data.active_chats;
        } catch (e) {
            console.error('Failed to load dashboard stats:', e);
        }
    }

    async function loadHistoryForSidebar() {
        const sidebarList = document.getElementById('sidebar-history-list');
        if (!sidebarList) return;

        const history = await fetchHistoryData();
        sidebarList.innerHTML = '';

        if (history.length === 0) {
            sidebarList.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No history found.</div>';
            return;
        }

        history.forEach((record, index) => {
            const date = new Date(record.created_at).toLocaleDateString();
            
            // Short snippet of user message
            let snippet = record.user_message.substring(0, 30);
            if (record.user_message.length > 30) snippet += '...';

            let pName = record.patient_name || "Unknown Patient";
            let initial = pName.charAt(0).toUpperCase();

            const item = document.createElement('div');
            item.className = 'chat-history-item';
            if (index === 0) item.classList.add('active'); // mock active
            
            item.innerHTML = `
                <div class="avatar-sm" style="width:36px; height:36px; border-radius:50%; background:var(--primary); color:white; display:flex; align-items:center; justify-content:center; font-weight:bold; flex-shrink:0;">${initial}</div>
                <div style="flex:1; overflow:hidden;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                        <span style="font-weight:600; font-size:0.9rem;">${pName}</span>
                        <span style="font-size:0.7rem; color:var(--text-muted);">${date}</span>
                    </div>
                    <div style="font-size:0.8rem; color:var(--text-muted); white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">
                        ${snippet}
                    </div>
                </div>
            `;
            sidebarList.appendChild(item);
        });
    }

    // Initial Load based on which page we're on
    if (document.getElementById('dashboard-history-list')) {
        loadHistoryForDashboard();
        loadDashboardStats();
    }
    if (document.getElementById('sidebar-history-list')) {
        loadHistoryForSidebar();
    }
});
