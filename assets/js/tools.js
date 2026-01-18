let staticTools = [];
let liveTools = []; // Now used for GitHub Hot Tools
let allTools = [];
let filteredTools = [];
let currentCategory = 'all';
let searchQuery = '';
let toolsShown = 9;

// GitHub Search Configuration
const GITHUB_SEARCH_URL = 'https://api.github.com/search/repositories';

async function fetchInitialTools() {
    const toolsContainer = document.getElementById('tools-library');

    try {
        // 1. Fetch static curated tools
        const response = await fetch('../assets/data/tools.json');
        staticTools = await response.json();

        // 2. Fetch "Hot Tools" from GitHub (Top starred security tools)
        const hotResponse = await fetch(`${GITHUB_SEARCH_URL}?q=topic:security+topic:hacking+stars:>5000&sort=stars&order=desc&per_page=15`);
        const hotData = await hotResponse.json();

        if (hotData.items) {
            liveTools = hotData.items.map(item => ({
                name: item.name,
                category: "Hot Tools",
                description: (item.description || "Top rated cybersecurity tool.").substring(0, 150) + "...",
                link: item.html_url,
                icon: "fas fa-fire",
                stars: item.stargazers_count,
                isLive: true
            }));
        }

        combineAndRender();
        setupSearchAndFilters();

    } catch (error) {
        console.error('Error fetching initial tools:', error);
        allTools = staticTools;
        combineAndRender();
        setupSearchAndFilters();
    }
}

async function searchGitHub(query) {
    try {
        // Try direct search first (best for specific tool names)
        const response = await fetch(`${GITHUB_SEARCH_URL}?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=12`);
        const data = await response.json();

        let results = [];
        if (data.items && data.items.length > 0) {
            results = data.items.map(item => ({
                name: item.name,
                category: "GitHub Live",
                description: item.description || "No description available.",
                link: item.html_url,
                icon: "fab fa-github",
                stars: item.stargazers_count,
                isLive: true
            }));
        }

        // If very few results, try adding 'security' keywords
        if (results.length < 3) {
            const secQuery = `${query} security tool`;
            const secResponse = await fetch(`${GITHUB_SEARCH_URL}?q=${encodeURIComponent(secQuery)}&sort=stars&order=desc&per_page=5`);
            const secData = await secResponse.json();
            if (secData.items) {
                const secResults = secData.items.map(item => ({
                    name: item.name,
                    category: "GitHub Live",
                    description: item.description || "No description available.",
                    link: item.html_url,
                    icon: "fab fa-github",
                    stars: item.stargazers_count,
                    isLive: true
                }));
                // Combine and de-duplicate
                const existingNames = new Set(results.map(r => r.name.toLowerCase()));
                secResults.forEach(r => {
                    if (!existingNames.has(r.name.toLowerCase())) results.push(r);
                });
            }
        }

        return results;
    } catch (err) {
        console.error('GitHub Search Error:', err);
        return [];
    }
}

function combineAndRender() {
    const combined = [...liveTools, ...staticTools];
    const unique = [];
    const seen = new Set();

    combined.forEach(tool => {
        const id = tool.name.toLowerCase();
        if (!seen.has(id)) {
            unique.push(tool);
            seen.add(id);
        }
    });

    allTools = unique;
    applyFilters();
}

function renderTools() {
    const toolsContainer = document.getElementById('tools-library');
    const loadMoreContainer = document.getElementById('load-more-container');

    toolsContainer.innerHTML = '';

    if (filteredTools.length === 0) {
        toolsContainer.innerHTML = `
            <div style="text-align:center; font-size:1.8rem; grid-column:1/-1; padding: 5rem 0;">
                <p style="opacity: 0.7; margin-bottom: 2rem;">No tools found matching your search.</p>
                <div style="background: var(--secondary-bg); padding: 2.5rem; border-radius: 1.5rem; border: 0.1rem solid var(--border-color); max-width: 500px; margin: 0 auto;">
                    <h4 style="margin-bottom: 1.5rem; color: var(--accent-color);">Suggested for You</h4>
                    <p style="font-size: 1.4rem; opacity: 0.8; margin-bottom: 2rem;">Try exploring our "Hot Tools" or popular categories:</p>
                    <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem;">
                        <button onclick="document.querySelector('[data-category=\\'Hot Tools\\']').click()" class="btn" style="padding: 0.5rem 1.5rem; font-size: 1.2rem;">Hot Tools</button>
                        <button onclick="document.querySelector('[data-category=\\'Network Mapping\\']').click()" class="btn" style="padding: 0.5rem 1.5rem; font-size: 1.2rem;">Network</button>
                        <button onclick="document.querySelector('[data-category=\\'Web Security\\']').click()" class="btn" style="padding: 0.5rem 1.5rem; font-size: 1.2rem;">Web Security</button>
                    </div>
                </div>
            </div>
        `;
        loadMoreContainer.style.display = 'none';
        return;
    }

    const toShow = filteredTools.slice(0, toolsShown);

    toShow.forEach(tool => {
        const card = document.createElement('div');
        card.className = 'news-card';
        if (tool.category === "Hot Tools") card.style.borderLeft = '0.4rem solid #e67e22';
        else if (tool.isLive) card.style.borderLeft = '0.4rem solid #3498db';

        card.innerHTML = `
            <div class="content">
                <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 1.5rem;">
                    <div style="width: 4.5rem; height: 4.5rem; background: var(--secondary-bg); border-radius: 1rem; display: flex; align-items: center; justify-content: center; font-size: 2rem; border: 0.1rem solid var(--border-color); position: relative;">
                        <i class="${tool.icon || 'fas fa-tools'}"></i>
                        ${tool.category === "Hot Tools" ? '<span style="position:absolute; top:-0.5rem; right:-0.5rem; width:1.2rem; height:1.2rem; background:#e67e22; border-radius:50%; border:0.2rem solid var(--card-bg); animation: pulse 2s infinite;"></span>' : ''}
                    </div>
                    <div>
                        <h3 style="margin: 0; font-size: 1.7rem;">${tool.name}</h3>
                        ${tool.stars ? `<span style="font-size: 1rem; color: var(--secondary-text);"><i class="fas fa-star" style="color:#f1c40f;"></i> ${tool.stars.toLocaleString()}</span>` : ''}
                    </div>
                </div>
                <p style="margin-bottom: 2rem; line-height: 1.6;">${tool.description}</p>
            </div>
            <div class="footer">
                <span class="source" style="background: var(--secondary-bg); padding: 0.5rem 1rem; border-radius: 0.5rem; font-size: 1rem; color: var(--secondary-text);">
                    <i class="fas fa-tag"></i> ${tool.category}
                </span>
                <span class="btn" style="padding: 0.6rem 1.5rem; font-size: 1.2rem; margin-top: 0;">
                    Get Tool <i class="fas fa-external-link-alt" style="font-size: 1rem; margin-left: 0.5rem;"></i>
                </span>
            </div>
        `;
        card.addEventListener('click', () => window.open(tool.link, '_blank'));
        toolsContainer.appendChild(card);
    });

    loadMoreContainer.style.display = toolsShown < filteredTools.length ? 'block' : 'none';

    if (!document.getElementById('live-indicator-style')) {
        const style = document.createElement('style');
        style.id = 'live-indicator-style';
        style.textContent = `
            @keyframes pulse {
                0% { transform: scale(0.95); opacity: 0.7; }
                70% { transform: scale(1.1); opacity: 0.3; }
                100% { transform: scale(0.95); opacity: 0.7; }
            }
        `;
        document.head.appendChild(style);
    }

    if (window.sr) {
        sr.reveal('.news-card', { interval: 50, origin: 'bottom', distance: '20px', opacity: 0, scale: 0.95, duration: 600, reset: false });
    }
}

let searchTimeout;
function setupSearchAndFilters() {
    const searchInput = document.getElementById('tool-search');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const loadMoreBtn = document.getElementById('load-more-btn');

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        toolsShown = 9;

        clearTimeout(searchTimeout);
        if (searchQuery.length > 2) {
            // Show a small loader hint if needed
            searchTimeout = setTimeout(async () => {
                const liveResults = await searchGitHub(searchQuery);
                const currentSearchIds = new Set(allTools.map(t => t.name.toLowerCase()));
                const newLive = liveResults.filter(t => !currentSearchIds.has(t.name.toLowerCase()));
                applyFilters(newLive);
            }, 600);
        } else {
            applyFilters();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            toolsShown = 9;
            applyFilters();
        });
    });

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            toolsShown += 9;
            renderTools();
        });
    }
}

function applyFilters(additionalResults = []) {
    const allForSearch = [...allTools, ...additionalResults];
    const searchTerms = searchQuery.split(' ').filter(term => term.length > 0);

    // Weighted search results
    const scoredResults = allForSearch.map(tool => {
        let score = 0;
        const name = tool.name.toLowerCase();
        const desc = tool.description.toLowerCase();
        const cat = tool.category.toLowerCase();

        // If searching, ignore category constraint to allow "recommendations" from other categories
        // UNLESS the name/desc/cat matches well.
        const matchesCategory = currentCategory === 'all' || tool.category === currentCategory;

        if (searchQuery) {
            // High priority: Global matching
            searchTerms.forEach(term => {
                if (name === term) score += 100; // Exact word match
                else if (name.includes(term)) score += 50; // Partial name match

                if (desc.includes(term)) score += 20; // Description match
                if (cat.includes(term)) score += 10; // Category match
            });

            // If it doesn't match the current category, penalize slightly but don't hide
            if (!matchesCategory) score -= 5;
        } else {
            // No search? Strictly follow category
            if (!matchesCategory) score = -1;
            else score = 1;
        }

        return { ...tool, searchScore: score };
    });

    // Filter tools with positive scores
    filteredTools = scoredResults
        .filter(item => item.searchScore >= 0)
        .sort((a, b) => b.searchScore - a.searchScore);

    // If search is active and we have very low results, boost some relevant category results as "recommendations"
    if (searchQuery && filteredTools.length < 3) {
        const recommendations = allForSearch
            .filter(tool => !filteredTools.some(f => f.name === tool.name))
            .filter(tool => {
                // Find tools in similar categories as the top result if available
                const topResult = filteredTools[0];
                if (topResult) return tool.category === topResult.category;
                return tool.category === "Hot Tools"; // Fallback to hot tools
            })
            .slice(0, 3);

        filteredTools = [...filteredTools, ...recommendations];
    }

    renderTools();
}

document.addEventListener('DOMContentLoaded', fetchInitialTools);
