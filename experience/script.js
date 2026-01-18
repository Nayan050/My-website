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

/* SCROLL EXPERIENCE */
srtop.reveal('.experience .timeline', { delay: 400 });
srtop.reveal('.experience .timeline .container', { interval: 200, origin: 'bottom', scale: 0.9 });
srtop.reveal('.experience .timeline .content h2', { origin: 'left', delay: 400 });
srtop.reveal('.experience .timeline .content .desc', { origin: 'right', delay: 600 });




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

document.addEventListener('visibilitychange',
    function () {
        if (document.visibilityState === "visible") {
            document.title = "Experience | Nayan Acharya";
            $("#favicon").attr("href", "/assets/images/favicon.ico");
        }
        else {
            document.title = "Hey, Come Back Here!";
            $("#favicon").attr("href", "/assets/images/favicon.ico");
        }
    });