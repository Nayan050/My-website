let allKnowledge = [];
let filteredKnowledge = [];
let searchQuery = '';

async function fetchKnowledge() {
    const grid = document.getElementById('knowledge-grid');
    try {
        const response = await fetch('../assets/data/knowledge.json');
        allKnowledge = await response.json();
        filteredKnowledge = [...allKnowledge];
        renderKnowledge();
        setupSearch();
    } catch (error) {
        console.error('Error fetching knowledge:', error);
        grid.innerHTML = '<p class="error" style="text-align:center; font-size:2rem; grid-column:1/-1;">Failed to load knowledge library.</p>';
    }
}

function renderKnowledge() {
    const grid = document.getElementById('knowledge-grid');
    grid.innerHTML = '';

    if (filteredKnowledge.length === 0) {
        grid.innerHTML = '<p style="text-align:center; font-size:1.8rem; grid-column:1/-1; padding: 5rem 0; opacity: 0.7;">No matching topics found.</p>';
        return;
    }

    filteredKnowledge.forEach(topic => {
        const card = document.createElement('div');
        card.className = 'knowledge-card';
        card.innerHTML = `
            <div class="icon-head">
                <i class="${topic.icon}"></i>
                <h3>${topic.category}</h3>
            </div>
            <p>${topic.description}</p>
            <div class="link-list">
                ${topic.resources.map(res => `<a href="${res.link}" target="_blank"><i class="fas fa-external-link-alt"></i> ${res.name}</a>`).join('')}
            </div>
        `;
        grid.appendChild(card);
    });

    if (window.sr) {
        sr.reveal('.knowledge-card', { interval: 100, origin: 'bottom', distance: '20px', opacity: 0, scale: 0.95, duration: 600, reset: false });
    }
}

function setupSearch() {
    const searchInput = document.getElementById('knowledge-search');
    const askBtn = document.getElementById('ask-btn');
    const closeBtn = document.querySelector('.close-answer');

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        filteredKnowledge = allKnowledge.filter(topic =>
            topic.category.toLowerCase().includes(searchQuery) ||
            topic.description.toLowerCase().includes(searchQuery) ||
            topic.resources.some(res => res.name.toLowerCase().includes(searchQuery))
        );
        renderKnowledge();
    });

    askBtn.addEventListener('click', () => performAsk());
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performAsk();
    });

    closeBtn.addEventListener('click', () => {
        document.getElementById('ai-answer-container').style.display = 'none';
    });
}

async function performAsk() {
    const input = document.getElementById('knowledge-search');
    const query = input.value.trim();
    if (!query) return;

    const answerContainer = document.getElementById('ai-answer-container');
    const answerText = document.getElementById('ai-answer-text');

    answerContainer.style.display = 'block';
    answerText.innerHTML = `
        <div style="display:flex; align-items:center; gap:1.5rem;">
            <div class="loader" style="margin: 0; width:2rem; height:2rem;"></div>
            <p style="font-size:1.4rem; opacity:0.8;">Consulting the Security AI Hivemind...</p>
        </div>
    `;

    try {
        // We use the modern Pollinations Unified API which returns clean JSON
        // This avoids the legacy deprecation notices injected into raw text
        const response = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [
                    { role: 'system', content: 'You are a professional Cybersecurity Expert for Nayan Acharya. Answer technical questions concisely, clearly, and without any meta-talk or service notices. Maximum 120 words.' },
                    { role: 'user', content: query }
                ],
                model: 'openai', // Using a high-quality model
                seed: Math.floor(Math.random() * 1000)
            })
        });

        if (!response.ok) throw new Error("AI Service Unavailable");

        const finalAnswer = await response.text();

        // Final sanity check to ensure no notice leaked in (Post requests are usually clean)
        if (finalAnswer.includes("IMPORTANT NOTICE")) {
            throw new Error("Legacy notice detected");
        }

        answerText.innerHTML = `<p>${finalAnswer.replace(/\n/g, '<br>')}</p>`;

    } catch (error) {
        console.error('AI Error:', error);
        answerText.innerHTML = '<p style="color:var(--accent-color);">Primary AI engine is refreshing. Accessing secondary research database...</p>';

        try {
            // High reliability fallback
            const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query.replace(/ /g, '_'))}`;
            const wikiResponse = await fetch(wikiUrl);
            const data = await wikiResponse.json();

            if (data && data.extract) {
                answerText.innerHTML = `
                    <p><strong>${data.title}</strong>: ${data.extract}</p>
                    <a href="${data.content_urls.desktop.page}" target="_blank" style="color: var(--accent-color); font-size: 1.4rem; margin-top: 1rem; display: block;">Continue reading full documentation <i class="fas fa-arrow-right"></i></a>
                `;
            } else {
                // Try a clean GET-based AI fallback if POST fails
                const fallbackUrl = `https://text.pollinations.ai/${encodeURIComponent(query)}?model=p1&system=Professional%20Assistant`;
                const fallbackResponse = await fetch(fallbackUrl);
                const text = await fallbackResponse.text();
                answerText.innerHTML = `<p>${text.split('IMPORTANT NOTICE')[0].trim().replace(/\n/g, '<br>')}</p>`;
            }
        } catch (fallbackError) {
            answerText.innerHTML = '<p>The knowledge base is currently under maintenance. Please try a different query soon.</p>';
        }
    }
}

document.addEventListener('DOMContentLoaded', fetchKnowledge);
