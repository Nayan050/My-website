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
      document.querySelector('#news-cta').classList.add('collapsed');
      document.querySelector('#tools-cta').classList.add('collapsed');
      document.querySelector('#knowledge-cta').classList.add('collapsed');
    } else {
      document.querySelector('#scroll-top').classList.remove('active');
      document.querySelector('#news-cta').classList.remove('collapsed');
      document.querySelector('#tools-cta').classList.remove('collapsed');
      document.querySelector('#knowledge-cta').classList.remove('collapsed');
    }

    // Navbar pumping animation on scroll
    const navLinks = document.querySelectorAll('.navbar ul li a');
    navLinks.forEach(link => {
      link.classList.remove('nav-pump');
      void link.offsetWidth; // Trigger reflow
      link.classList.add('nav-pump');
    });

    clearTimeout(window.scrollTimer);
    window.scrollTimer = setTimeout(() => {
      navLinks.forEach(link => link.classList.remove('nav-pump'));
    }, 500);

    // scroll spy
    $('section').each(function () {
      let height = $(this).height();
      let offset = $(this).offset().top - 200;
      let top = $(window).scrollTop();
      let id = $(this).attr('id');

      if (top > offset && top < offset + height) {
        $('.navbar ul li a').removeClass('active');
        $('.navbar').find(`[href="#${id}"]`).addClass('active');
      }
    });
  });

  // smooth scrolling
  $('a[href*="#"]').on('click', function (e) {
    e.preventDefault();
    $('html, body').animate({
      scrollTop: $($(this).attr('href')).offset().top,
    }, 500, 'linear')
  });

});

document.addEventListener('visibilitychange',
  function () {
    if (document.visibilityState === "visible") {
      document.title = "Nayan Acharya";
      $("#favicon").attr("href", "assets/images/favicon.ico");
    }
    else {
      document.title = "Hey, Come Back Here!";
      $("#favicon").attr("href", "assets/images/favicon.ico");
    }
  });


// <!-- typed js effect starts -->
var typed = new Typed(".typing-text", {
  strings: ["information security", "penetration testing", "ISO 27001:2022 Auditing", "web development", " web designing"],
  loop: true,
  typeSpeed: 50,
  backSpeed: 25,
  backDelay: 500,
});
// <!-- typed js effect ends -->

async function fetchData(type = "skills") {
  let response
  type === "skills" ?
    response = await fetch("skills.json")
    :
    response = await fetch("./projects/projects.json")
  const data = await response.json();
  return data;
}

function showSkills(skills) {
  let skillsContainer = document.getElementById("skillsContainer");
  let skillHTML = "";
  skills.forEach(skill => {
    skillHTML += `
        <div class="bar">
              <div class="info">
                <img src=${skill.icon} alt="skill" />
                <span>${skill.name}</span>
              </div>
            </div>`
  });
  skillsContainer.innerHTML = skillHTML;
}

function showProjects(projects) {
  let projectsContainer = document.querySelector("#work .box-container");
  let projectHTML = "";
  let selectedProjects = [];
  let categories = new Set();

  // Peer Review: Pick one project from each category first to ensure diversity "1 of all"
  projects.forEach(project => {
    if (!categories.has(project.category)) {
      selectedProjects.push(project);
      categories.add(project.category);
    }
  });

  // Fill the rest up to 6 projects with the remaining ones (top priority first)
  for (let i = 0; i < projects.length; i++) {
    if (selectedProjects.length >= 6) break;
    // Check if project is already selected by comparing name (or object reference, but name is safer if clones exist)
    if (!selectedProjects.some(p => p.name === projects[i].name)) {
      selectedProjects.push(projects[i]);
    }
  }

  selectedProjects.forEach(project => {
    projectHTML += `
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
    </div>`
  });
  projectsContainer.innerHTML = projectHTML;

  // <!-- tilt js effect starts -->
  VanillaTilt.init(document.querySelectorAll(".tilt"), {
    max: 15,
  });
  // <!-- tilt js effect ends -->

  /* ===== SCROLL REVEAL ANIMATION ===== */
  const srtop = ScrollReveal({
    origin: 'top',
    distance: '80px',
    duration: 1000,
    reset: true
  });

  /* SCROLL PROJECTS */
  srtop.reveal('.work .box', { interval: 200 });

}

fetchData().then(data => {
  showSkills(data);
});

fetchData("projects").then(data => {
  showProjects(data);
});

// <!-- tilt js effect starts -->
VanillaTilt.init(document.querySelectorAll(".tilt"), {
  max: 15,
});
// <!-- tilt js effect ends -->

// // disable developer mode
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

/* SCROLL HOME */
srtop.reveal('.home .content h2', { origin: 'left', distance: '100px' });
srtop.reveal('.home .content p', { origin: 'left', distance: '120px', delay: 400 });
srtop.reveal('.home .content .btn', { origin: 'bottom', distance: '50px', delay: 600 });
srtop.reveal('.home .image', { origin: 'right', distance: '100px', delay: 400 });
srtop.reveal('.home .linkedin', { interval: 200, origin: 'bottom', rotate: { x: 0, y: 90, z: 0 }, scale: 0.5 });
srtop.reveal('.home .github', { interval: 200, origin: 'bottom', delay: 200, rotate: { x: 0, y: 90, z: 0 }, scale: 0.5 });
srtop.reveal('.home .telegram', { interval: 200, origin: 'bottom', delay: 400, rotate: { x: 0, y: 90, z: 0 }, scale: 0.5 });
srtop.reveal('.hero-stats', { origin: 'bottom', distance: '30px', delay: 800 });
srtop.reveal('.tech-icon', { interval: 150, scale: 0.1, duration: 1200 });
// srtop.reveal('.home .instagram', { interval: 600 });
// srtop.reveal('.home .whatsapp', { interval: 600 });


// counter animation
const stats = document.querySelectorAll('.stat-num');
stats.forEach(stat => {
  const target = +stat.getAttribute('data-val');
  const duration = 2000;
  const increment = target / (duration / 16);

  let current = 0;
  const updateCount = () => {
    current += increment;
    if (current < target) {
      stat.innerText = Math.ceil(current) + "+";
      setTimeout(updateCount, 16);
    } else {
      stat.innerText = target + "+";
    }
  };
  updateCount();
});

/* SCROLL ABOUT */
srtop.reveal('.about .content h3', { origin: 'top' });
srtop.reveal('.about .content .tag', { origin: 'right', delay: 400 });
srtop.reveal('.about .content p', { origin: 'left', delay: 600 });
srtop.reveal('.about .content .box-container', { origin: 'bottom', delay: 800 });
srtop.reveal('.about .content .resumebtn', { origin: 'bottom', delay: 1000 });
srtop.reveal('.about .image', { origin: 'left', scale: 0.8, duration: 1500 });


/* SCROLL SKILLS */
srtop.reveal('.skills .category-title', { origin: 'left', distance: '50px', interval: 100 });
srtop.reveal('.skills .container', { interval: 100, scale: 0.9 });
srtop.reveal('.skills .container .bar', { interval: 50, origin: 'bottom', distance: '20px' });

/* SCROLL EDUCATION */
srtop.reveal('.education .box', { interval: 200, scale: 0.8, origin: 'bottom' });

/* SCROLL PROJECTS */
srtop.reveal('.work .box', { interval: 150, scale: 0.85, origin: 'bottom' });

/* SCROLL RESEARCH */
srtop.reveal('.research .research-box', { origin: 'bottom', distance: '50px', delay: 200 });


/* SCROLL EXPERIENCE */
srtop.reveal('.experience .timeline', { delay: 400 });
srtop.reveal('.experience .timeline .container', { interval: 400 });

/* SCROLL CONTACT */
srtop.reveal('.contact .container', { delay: 200 });
srtop.reveal('.contact .container input', { interval: 150, origin: 'left', distance: '30px' });
srtop.reveal('.contact .container textarea', { delay: 600, origin: 'bottom', distance: '30px' });
srtop.reveal('.contact .container .button-area', { delay: 800, scale: 0.5 });

/* SCROLL FOOTER */
srtop.reveal('.footer .box', { interval: 200, origin: 'bottom' });
srtop.reveal('.footer .credit', { delay: 800, origin: 'bottom', distance: '20px' });

/* SCROLL SECTION DIVIDERS */
srtop.reveal('.section-divider', {
  delay: 200,
  duration: 1000,
  distance: '0px',
  scale: 0.1,
  opacity: 0,
  beforeReveal: (el) => {
    el.style.width = '0%';
    el.style.transition = 'width 1s ease-in-out';
  },
  afterReveal: (el) => {
    el.style.width = '50%';
  }
});

/* Contact form */
function submitContactForm() {
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // Prevent default form submission

    const name = form.elements.name.value;
    const email = form.elements.email.value;
    const phone = form.elements.phone.value;
    const message = form.elements.message.value;

    const formData = new FormData();
    formData.append('access_key', '7bf0c72c-3145-40e4-9ba7-700eb52a2518');
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('message', message);

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData
    })
      .then(response => response.json())
      .then(data => {
        // Handle successful response
        console.log('Success:', data);
        const form = document.getElementById('contact-form');
        form.reset(); // Clear all form elements
        const alertBox = document.createElement('div');
        alertBox.classList.add('custom-alert');
        alertBox.textContent = 'Your message has been submitted successfully!';
        document.body.appendChild(alertBox);

        // Optionally, add a timeout to remove the alert after a while
        setTimeout(() => {
          alertBox.remove();
        }, 2000); // Remove after 3 seconds (adjust as needed)
      })
      .catch(error => {
        // Handle errors
        console.error('Error:', error);
        alert('There was an error submitting your message. Please try again later.');
      });
  });
}

submitContactForm(); // Call the function to attach the event listener

/* Contact form end */

// Skill Section 
// Skills data organized by category
const skillsData = {
  programming: [
    { name: "C", icon: "assets/images/skills/c.png" },
    { name: "JAVA", icon: "assets/images/skills/java.png" },
    { name: "Python", icon: "assets/images/skills/python.png" },
    { name: "Vibe Coding", icon: "assets/images/skills/vc.png" },
    { name: "Bash", icon: "assets/images/skills/bash.png" },
    { name: "PowerShell", icon: "assets/images/skills/ps.png" }
  ],
  os: [
    { name: "Windows", icon: "assets/images/skills/win.png" },
    { name: "Mac OS", icon: "assets/images/skills/mac.png" },
    { name: "Linux", icon: "assets/images/skills/linux.png" }
  ],
  cyberSkills: [
    { name: "Vulnerability Assessment", icon: "assets/images/skills/va.png" },
    { name: "Penetration Testing", icon: "assets/images/skills/pt.png" },
    { name: "Security Information and Event Management", icon: "assets/images/skills/siem.png" },
    { name: "ISO 27001:2022 Aduit", icon: "assets/images/skills/iso.png" },
    { name: "Network Security", icon: "assets/images/skills/ns.png" },
    { name: "Cryptography and Encryption", icon: "assets/images/skills/ce.png" },
    { name: "Social Engineering Techniques", icon: "assets/images/skills/se.png" },
    { name: "Kali Linux", icon: "assets/images/skills/kali.png" }
  ],
  // cyberTools: [
  //   { name: "Metasploit", icon: "https://img.icons8.com/?size=100&id=PW0ChfedZvTh&format=png&color=000000" },
  //   { name: "Wireshark", icon: "https://img.icons8.com/?size=100&id=rOHcpTUtCTjr&format=png&color=000000" },
  //   { name: "Nmap", icon: "https://img.icons8.com/?size=100&id=9b5wowKIlo9d&format=png&color=000000" },
  //   { name: "Burp Suite", icon: "https://img.icons8.com/?size=100&id=41078&format=png&color=000000" },
  //   { name: "Nessus", icon: "https://img.icons8.com/color/48/000000/google-cloud.png" },
  //   { name: "Owasp Zap", icon: "https://img.icons8.com/color/48/000000/google-cloud.png" },
  //   { name: "SET", icon: "https://img.icons8.com/color/48/000000/toolbox.png" },
  //   { name: "John the Ripper", icon: "https://img.icons8.com/color/48/000000/password1.png" },
  //   { name: "Aircrack-ng", icon: "https://img.icons8.com/color/48/000000/wifi-lock.png" },
  //   { name: "Hydra", icon: "https://img.icons8.com/color/48/000000/water.png" },
  //   { name: "OpenVAS", icon: "https://img.icons8.com/color/48/000000/virus-free.png" },
  //   { name: "Splunk", icon: "https://img.icons8.com/color/48/000000/graph.png" },
  //   { name: "Kali Linux", icon: "https://img.icons8.com/color/48/000000/linux.png" }
  // ],
  webDev: [
    { name: "HTML", icon: "assets/images/skills/html.png" },
    { name: "CSS", icon: "assets/images/skills/css.png" },
    { name: "JavaScript", icon: "assets/images/skills/js.png" },
    { name: "Bootstrap 5", icon: "assets/images/skills/bs.png" },
    { name: "React", icon: "assets/images/skills/react.png" }
  ],
  database: [
    { name: "SQL", icon: "assets/images/skills/sql.png" }
  ],
  softSkills: [
    { name: "Analytical Thinking", icon: "assets/images/skills/at.png" },
    { name: "Team Collaboration", icon: "assets/images/skills/tc.png" },
    { name: "Attention to Detail", icon: "assets/images/skills/atd.png" },
    { name: "Time Management", icon: "assets/images/skills/tm.png" },
    { name: "Communication", icon: "assets/images/skills/cm.png" },
    { name: "Adaptability", icon: "assets/images/skills/ay.png" },
    { name: "Critical Thinking", icon: "assets/images/skills/ct.png" },
    { name: "Problem-Solving", icon: "assets/images/skills/pbs.png" },
    { name: "Ethical Decision-Making", icon: "assets/images/skills/edm.png" }
  ]
};

// Function to create skill element
function createSkillElement(skill) {
  return `
    <div class="bar">
      <div class="info">
        <img src="${skill.icon}" alt="${skill.name}" style="width: 40px; height: 40px; object-fit: contain;">
        <span>${skill.name}</span>
      </div>
    </div>
  `;
}

// Populate all skill categories when DOM loads
document.addEventListener('DOMContentLoaded', function () {
  for (const category in skillsData) {
    const container = document.getElementById(category);
    if (container) {
      container.innerHTML = skillsData[category].map(createSkillElement).join('');
    }
  }
});

// Skill Section End 