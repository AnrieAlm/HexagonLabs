// ============================================
// HexagonLabs AI - Frontend Logic
// Professional Chatbot Interface
// ============================================

const API_BASE = 'http://127.0.0.1:8888';
let currentAudioUrl = null;

// DOM Elements
const chatMessages = document.getElementById('chat-messages');
const questionInput = document.getElementById('question-input');
const sendBtn = document.getElementById('send-btn');
const loading = document.getElementById('loading');
const fileInput = document.getElementById('file-input');
const uploadStatus = document.getElementById('upload-status');
const audioPlayer = document.getElementById('audio-player');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Enable send button when input has text
    questionInput.addEventListener('input', () => {
        sendBtn.disabled = !questionInput.value.trim();
    });

    // Send on Enter key
    questionInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !sendBtn.disabled) {
            askQuestion();
        }
    });

    // Send button click
    sendBtn.addEventListener('click', askQuestion);

    // File upload
    fileInput.addEventListener('change', handleFileUpload);

    // Focus input on load
    questionInput.focus();

    // Check API health
    checkApiHealth();
});

// Check if backend is running
async function checkApiHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        if (response.ok) {
            console.log('✅ Backend connected');
        }
    } catch (error) {
        addSystemMessage('⚠️ Could not connect to backend. Make sure the server is running on port 8888.');
    }
}

// Add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${isUser ? '👤' : '🤖'}</div>
        <div class="message-content">
            <p>${content}</p>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return messageDiv;
}

// Add system message (for errors, status)
function addSystemMessage(content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    messageDiv.innerHTML = `
        <div class="message-avatar">⚙️</div>
        <div class="message-content">
            <p style="color: var(--text-secondary); font-size: 0.9rem;">${content}</p>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show/hide loading
function setLoading(show) {
    loading.classList.toggle('hidden', !show);
    questionInput.disabled = show;
    sendBtn.disabled = show;
    
    if (show) {
        questionInput.blur();
    } else {
        questionInput.focus();
    }
}

// Ask question to backend
async function askQuestion() {
    const question = questionInput.value.trim();
    if (!question) return;

    // Add user message
    addMessage(question, true);
    questionInput.value = '';
    sendBtn.disabled = true;
    
    // Show loading
    setLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.detail || `HTTP ${response.status}`);
        }

        const data = await response.json();
        
        // Add bot response
        const botMessage = addMessage(data.answer);
        
        // Add audio play button if available
        if (data.audio_url) {
            const audioBtn = document.createElement('button');
            audioBtn.className = 'audio-btn';
            audioBtn.innerHTML = `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                <span>Play Answer</span>
            `;
            
            audioBtn.addEventListener('click', () => {
                playAudio(`${API_BASE}${data.audio_url}`, audioBtn);
            });
            
            botMessage.querySelector('.message-content').appendChild(audioBtn);
        }
        
        // Add context toggle if retrieved chunks exist
        if (data.retrieved_chunks?.length > 0) {
            const contextToggle = document.createElement('button');
            contextToggle.className = 'audio-btn';
            contextToggle.style.background = 'rgba(160, 160, 176, 0.15)';
            contextToggle.style.borderColor = 'var(--text-secondary)';
            contextToggle.style.color = 'var(--text-secondary)';
            contextToggle.innerHTML = `📄 Show Sources (${data.retrieved_chunks.length})`;
            
            contextToggle.addEventListener('click', () => {
                toggleContext(data.retrieved_chunks, contextToggle);
            });
            
            botMessage.querySelector('.message-content').appendChild(contextToggle);
        }
        
    } catch (error) {
        console.error('Error:', error);
        addSystemMessage(`❌ Error: ${error.message}`);
    } finally {
        setLoading(false);
    }
}

// Play audio with visual feedback
function playAudio(url, button) {
    if (currentAudioUrl === url && !audioPlayer.paused) {
        audioPlayer.pause();
        button.classList.remove('playing');
        button.querySelector('span').textContent = 'Play Answer';
        return;
    }
    
    // Stop any playing audio
    audioPlayer.pause();
    document.querySelectorAll('.audio-btn.playing').forEach(btn => {
        btn.classList.remove('playing');
        btn.querySelector('span').textContent = 'Play Answer';
    });
    
    // Play new audio
    audioPlayer.src = url;
    audioPlayer.play().then(() => {
        currentAudioUrl = url;
        button.classList.add('playing');
        button.querySelector('span').textContent = 'Pause';
    }).catch(err => {
        console.error('Audio play error:', err);
        addSystemMessage('⚠️ Could not play audio. Your browser may block autoplay.');
    });
}

// Toggle context display
function toggleContext(chunks, button) {
    const existing = button.nextElementSibling;
    if (existing?.classList.contains('context-list')) {
        existing.remove();
        button.innerHTML = `📄 Show Sources (${chunks.length})`;
        return;
    }
    
    const contextDiv = document.createElement('div');
    contextDiv.className = 'context-list';
    contextDiv.style.cssText = `
        margin-top: 12px;
        padding: 12px;
        background: rgba(0, 0, 0, 0.2);
        border-radius: 8px;
        font-size: 0.85rem;
        max-height: 200px;
        overflow-y: auto;
    `;
    
    chunks.forEach((chunk, i) => {
        const chunkEl = document.createElement('p');
        chunkEl.style.cssText = 'margin: 8px 0; padding: 8px; background: rgba(255,255,255,0.05); border-radius: 4px;';
        chunkEl.textContent = `Source ${i + 1}: ${chunk.substring(0, 150)}${chunk.length > 150 ? '...' : ''}`;
        contextDiv.appendChild(chunkEl);
    });
    
    button.parentNode.insertBefore(contextDiv, button.nextSibling);
    button.innerHTML = `📄 Hide Sources`;
}

// Handle file upload
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['text/plain', 'text/markdown', 'application/json'];
    const allowedExts = ['.txt', '.md', '.json'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(file.type) && !allowedExts.includes(fileExt)) {
        showUploadStatus('❌ Only .txt, .md, and .json files are allowed', 'error');
        fileInput.value = '';
        return;
    }

    // Show uploading status
    showUploadStatus(`📤 Uploading ${file.name}...`, '');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`${API_BASE}/upload-document`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.detail || `HTTP ${response.status}`);
        }

        const data = await response.json();
        showUploadStatus(`✅ ${data.message}`, 'success');
        
        // Add system message about new document
        addSystemMessage(`📚 New document indexed: ${data.filename}`);
        
    } catch (error) {
        console.error('Upload error:', error);
        showUploadStatus(`❌ Upload failed: ${error.message}`, 'error');
    } finally {
        fileInput.value = '';
    }
}

// Show upload status message
function showUploadStatus(message, type) {
    uploadStatus.textContent = message;
    uploadStatus.className = `upload-status ${type} ${message ? '' : 'hidden'}`;
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            uploadStatus.classList.add('hidden');
        }, 5000);
    }
}

// Handle audio playback ended
audioPlayer.addEventListener('ended', () => {
    document.querySelectorAll('.audio-btn.playing').forEach(btn => {
        btn.classList.remove('playing');
        btn.querySelector('span').textContent = 'Play Answer';
    });
});