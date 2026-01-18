let allArticles = [];
let filteredArticles = [];
let articlesShown = 12;
let currentCategory = 'all';
let searchQuery = '';

async function fetchNews() {
    const newsContainer = document.getElementById('news-container');
    const loadMoreContainer = document.getElementById('load-more-container');

    // Categorized Source List
    const sources = [
        // GENERAL NEWS
        { name: 'r/netsec', url: 'https://www.reddit.com/r/netsec/.rss', type: 'News' },
        { name: 'r/cybersecurity', url: 'https://www.reddit.com/r/cybersecurity/.rss', type: 'News' },
        { name: 'Hacker News', url: 'https://news.ycombinator.com/rss', type: 'News' },
        { name: 'The Hacker News', url: 'https://thehackernews.com/feeds/posts/default?alt=rss', type: 'News' },
        { name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/', type: 'News' },
        { name: 'Threatpost', url: 'https://threatpost.com/feed/', type: 'News' },
        { name: 'CyberScoop', url: 'https://www.cyberscoop.com/feed/', type: 'News' },
        { name: 'Dark Reading', url: 'https://www.darkreading.com/rss.xml', type: 'News' },

        // CVE & ADVISORIES
        { name: 'CISA Advisories', url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml', type: 'CVE' },
        { name: 'CVE.ICU', url: 'https://cve.icu/rss', type: 'CVE' },
        { name: 'NIST NVD', url: 'https://nvd.nist.gov/feeds/xml/cve/misc/nvd-rss.xml', type: 'CVE' },
        { name: 'ZDI Advisories', url: 'https://www.zerodayinitiative.com/rss/advisories/', type: 'CVE' },

        // EXPLOITS
        { name: 'Vulmon Exploits', url: 'https://vulmon.com/rssfeed?q=ranking:exploited', type: 'Exploit' },
        { name: 'Packet Storm', url: 'https://rss.packetstormsecurity.com/files/', type: 'Exploit' },
        { name: 'Sploitus', url: 'https://sploitus.com/rss', type: 'Exploit' }
    ];

    try {
        allArticles = [];
        newsContainer.innerHTML = '<div class="loader"></div>';

        const fetchPromises = sources.map(async (source) => {
            try {
                const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}&count=20`);
                const data = await response.json();

                if (data.status === 'ok') {
                    return data.items.map(item => ({
                        title: item.title,
                        link: item.link,
                        description: (item.description || item.content || "").replace(/<[^>]*>?/gm, '').substring(0, 200).trim() + '...',
                        pubDate: new Date(item.pubDate),
                        source: source.name,
                        type: source.type // News, CVE, or Exploit
                    }));
                }
            } catch (err) {
                console.warn(`Failed to fetch ${source.name}:`, err);
            }
            return [];
        });

        const results = await Promise.all(fetchPromises);
        allArticles = results.flat();

        // Sort by date (newest first)
        allArticles.sort((a, b) => b.pubDate - a.pubDate);

        // De-duplicate by title
        const seen = new Set();
        allArticles = allArticles.filter(article => {
            if (!article.title) return false;
            const duplicate = seen.has(article.title.toLowerCase());
            seen.add(article.title.toLowerCase());
            return !duplicate;
        });

        applyFilters();

    } catch (error) {
        console.error('Error fetching news:', error);
        newsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 5rem 0;">
                <p style="font-size: 2rem; color: var(--accent-color); margin-bottom: 2rem;">Security Feeds currently unavailable.</p>
                <button onclick="location.reload()" class="btn">Retry Intel Fetch</button>
            </div>
        `;
    }
}

function applyFilters() {
    searchQuery = document.getElementById('news-search').value.toLowerCase().trim();

    filteredArticles = allArticles.filter(article => {
        const matchesCategory = currentCategory === 'all' || article.type === currentCategory;
        const matchesSearch = article.title.toLowerCase().includes(searchQuery) ||
            article.description.toLowerCase().includes(searchQuery) ||
            article.source.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    articlesShown = 12;
    renderNews();
}

function renderNews() {
    const newsContainer = document.getElementById('news-container');
    const loadMoreContainer = document.getElementById('load-more-container');

    newsContainer.innerHTML = '';
    const toShow = filteredArticles.slice(0, articlesShown);

    if (toShow.length === 0) {
        newsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; font-size: 1.8rem; padding: 5rem 0; opacity: 0.7;">No intel found matching your criteria.</p>';
        loadMoreContainer.style.display = 'none';
        return;
    }

    toShow.forEach(article => {
        const card = document.createElement('div');
        card.className = 'news-card';

        // Dynamic border and icon based on type
        let borderCol = 'var(--accent-color)';
        let typeIcon = 'fa-newspaper';
        if (article.type === 'CVE') {
            borderCol = '#e74c3c'; // Red for CVE
            typeIcon = 'fa-shield-virus';
        } else if (article.type === 'Exploit') {
            borderCol = '#f1c40f'; // Yellow/Gold for Exploits
            typeIcon = 'fa-biohazard';
        }

        card.style.borderLeft = `0.4rem solid ${borderCol}`;

        card.innerHTML = `
            <div class="content">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                    <span class="source-tag" style="background: ${borderCol}; color: #000; padding: 0.2rem 0.8rem; border-radius: 0.5rem; font-size: 1rem; font-weight: 800; text-transform: uppercase;">
                        <i class="fas ${typeIcon}"></i> ${article.type}
                    </span>
                    <span style="font-size: 1.1rem; opacity:0.6;">${article.source}</span>
                </div>
                <h3>${article.title}</h3>
                <p>${article.description}</p>
            </div>
            <div class="footer">
                <span class="source"><i class="fas fa-external-link-alt"></i> View Intel</span>
                <span class="date">${isNaN(article.pubDate) ? 'Recently' : article.pubDate.toLocaleDateString()}</span>
            </div>
        `;
        card.addEventListener('click', () => window.open(article.link, '_blank'));
        newsContainer.appendChild(card);
    });

    loadMoreContainer.style.display = articlesShown < filteredArticles.length ? 'block' : 'none';

    if (window.sr) {
        sr.reveal('.news-card', { interval: 50, origin: 'bottom', distance: '15px', opacity: 0, scale: 0.98, duration: 500, reset: false });
    }
}

function setupEvents() {
    const searchInput = document.getElementById('news-search');
    const filterBtns = document.querySelectorAll('#news-filter-btns .filter-btn');
    const loadMoreBtn = document.getElementById('load-more-btn');

    searchInput.addEventListener('input', () => {
        // Simple debounce could be added but instantaneous feel is often better for small datasets
        applyFilters();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            applyFilters();
        });
    });

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            articlesShown += 12;
            renderNews();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchNews();
    setupEvents();
});
