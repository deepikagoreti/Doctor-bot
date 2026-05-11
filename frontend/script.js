document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const symptomInput = document.getElementById('symptom-input');
    const sendBtn = document.getElementById('send-btn');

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
                      `<div class="conditions-list"><strong>Possible considerations:</strong> ${triageData.extracted_conditions}</div>` : ''}
                </div>
            `;
        }

        innerHTML += `</div>`;
        msgDiv.innerHTML = innerHTML;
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
        
        // Show loading state
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<span>Analyzing...</span>';

        try {
            const response = await fetch('/api/triage', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ symptoms: text })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Failed to process symptoms.');
            }

            const data = await response.json();
            
            appendMessage('bot', "Here is my analysis of your symptoms:", data);

        } catch (error) {
            console.error('Error:', error);
            appendMessage('bot', `I'm sorry, I encountered an error: ${error.message}`);
        } finally {
            sendBtn.disabled = false;
            sendBtn.innerHTML = `
                <span>Analyze</span>
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            `;
        }
    }

    sendBtn.addEventListener('click', handleSend);
    symptomInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });
});
