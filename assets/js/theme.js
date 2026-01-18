document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check for saved theme in localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        // app.js loads before theme.js, so initParticles is available
        if (typeof initParticles === 'function') {
            initParticles('#333333');
        }
    }

    // Toggle theme on click
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');

            const isLight = body.classList.contains('light-mode');

            // Save preference to localStorage
            if (isLight) {
                localStorage.setItem('theme', 'light');
                if (typeof initParticles === 'function') initParticles('#333333');
            } else {
                localStorage.setItem('theme', 'dark');
                if (typeof initParticles === 'function') initParticles('#ffffff');
            }
        });
    }
});
