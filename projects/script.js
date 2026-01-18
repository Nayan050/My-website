$(document).ready(function () {

    $('#menu').click(function () {
        $(this).toggleClass('fa-times');
        $('.navbar').toggleClass('nav-toggle');
    });

    $(window).on('scroll load', function () {
        $('#menu').removeClass('fa-times');
        $('.navbar').removeClass('nav-toggle');

        if (window.scrollY > 60) {
            document.querySelector('#scroll-top').classList.add('active');
        } else {
            document.querySelector('#scroll-top').classList.remove('active');
        }

        const navLinks = document.querySelectorAll('.navbar ul li a');
        navLinks.forEach(link => {
            link.classList.remove('nav-pump');
            void link.offsetWidth;
            link.classList.add('nav-pump');
        });

        clearTimeout(window.scrollTimer);
        window.scrollTimer = setTimeout(() => {
            navLinks.forEach(link => link.classList.remove('nav-pump'));
        }, 500);
    });
});

/* ===== SCROLL REVEAL ANIMATION ===== */
const srtop = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 1000,
    delay: 200,
    reset: true,
    easing: 'cubic-bezier(0.5, 0, 0, 1)'
});

/* SCROLL NAVBAR REMOVED FOR INSTANT VISIBILITY */

/* SCROLL PROJECTS */
srtop.reveal('.work .grid-item', { interval: 150, scale: 0.85, origin: 'bottom' });
srtop.reveal('.work .heading', { delay: 100, origin: 'top' });
srtop.reveal('.button-group', { delay: 300, origin: 'top', distance: '30px' });

document.addEventListener('visibilitychange',
    function () {
        if (document.visibilityState === "visible") {
            document.title = "Projects | Nayan Acharya";
            $("#favicon").attr("href", "/assets/images/favicon.ico");
        }
        else {
            document.title = "Hey, Come Back Here!";
            $("#favicon").attr("href", "/assets/images/favicon.ico");
        }
    });


// fetch projects start
function getProjects() {
    return fetch("projects.json")
        .then(response => response.json())
        .then(data => {
            return data
        });
}


function showProjects(projects) {
    let projectsContainer = document.querySelector(".work .box-container");
    let projectsHTML = "";

    // Group projects by category
    const categories = {
        'cybersecurity': 'Cybersecurity Projects',
        'iot': 'IOT Projects',
        'webdev': 'Web Development',
        'webdes': 'Web Designing',
        'py': 'Python Projects'
    };

    Object.keys(categories).forEach(catKey => {
        const filteredProjects = projects.filter(p => p.category === catKey);

        if (filteredProjects.length > 0) {
            projectsHTML += `
            <div class="category-section" id="${catKey}">
                <h3 class="category-title">${categories[catKey]}</h3>
                <div class="category-grid">`;

            filteredProjects.forEach(project => {
                projectsHTML += `
                <div class="grid-item">
                    <div class="box tilt">
                        <img draggable="false" src="/assets/images/projects/${project.image}.jpg" alt="project" />
                        <div class="content">
                            <div class="tag">
                                <h3>${project.name}</h3>
                            </div>
                            <div class="desc">
                                <p>${project.desc}</p>
                                <div class="btns">
                                    ${project.links.view !== '#' ? `<a href="${project.links.view}" class="btn" target="_blank"><i class="fas fa-eye"></i> View</a>` : ''}
                                    ${project.links.code !== '#' ? `<a href="${project.links.code}" class="btn" target="_blank">Code <i class="fas fa-code"></i></a>` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            });

            projectsHTML += `
                </div>
            </div>`;
        }
    });

    projectsContainer.innerHTML = projectsHTML;

    // After rendering, update ScrollReveal
    srtop.reveal('.category-title', { origin: 'left', distance: '50px', delay: 200 });
    srtop.reveal('.grid-item', { interval: 150, scale: 0.85, origin: 'bottom' });
}

getProjects().then(data => {
    showProjects(data);
})
// fetch projects end

// disable developer mode
document.onkeydown = function (e) {
    if (e.keyCode == 123) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) {
        return false;
    }
}