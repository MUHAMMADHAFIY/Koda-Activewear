// Mobile menu button
var menuBtn = document.getElementById("menuBtn");
var mainNav = document.getElementById("mainNav");
if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", function () {
        mainNav.classList.toggle("openMenu");
        menuBtn.setAttribute("aria-expanded", mainNav.classList.contains("openMenu"));
    });
}

// ---------- BACKGROUND MUSIC ----------
var bgMusic = document.getElementById("bgMusic");
var soundBtn = document.getElementById("soundBtn");
var soundText = document.getElementById("soundText");
var volumeSlider = document.getElementById("volumeSlider");
var promoVideo = document.getElementById("promoVideo");
var musicStoppedByVideo = false;

function showSoundState() {
    var isOn = !bgMusic.paused;
    soundText.textContent = isOn ? "Sound On" : "Sound Off";
    soundBtn.setAttribute("aria-pressed", isOn);
    soundBtn.setAttribute("aria-label", soundText.textContent);
    soundBtn.parentElement.classList.toggle("musicOn", isOn);
}

function playMusic() {
    var playing = bgMusic.play();
    // browsers block sound until the visitor clicks something, so ignore that error
    if (playing) {
        playing.catch(function () {});
    }
}

// the first click anywhere on the page starts the music
function startOnFirstClick(event) {
    document.removeEventListener("click", startOnFirstClick);
    var clickedControl = event.target.closest(".soundControl") || event.target.closest("video");
    if (!clickedControl && sessionStorage.getItem("kodaSound") !== "off" && (!promoVideo || promoVideo.paused)) {
        playMusic();
    }
}

if (bgMusic) {
    var savedVolume = sessionStorage.getItem("kodaVolume");
    if (savedVolume !== null) {
        volumeSlider.value = savedVolume;
    }
    bgMusic.volume = volumeSlider.value / 100;

    // continue the song from the previous page
    bgMusic.addEventListener("loadedmetadata", function () {
        bgMusic.currentTime = parseFloat(sessionStorage.getItem("kodaMusicTime")) || 0;
    }, { once: true });
    window.addEventListener("pagehide", function () {
        if (bgMusic.currentTime > 0) {
            sessionStorage.setItem("kodaMusicTime", bgMusic.currentTime);
        }
    });

    bgMusic.addEventListener("play", showSoundState);
    bgMusic.addEventListener("pause", showSoundState);

    soundBtn.addEventListener("click", function () {
        musicStoppedByVideo = false;
        if (bgMusic.paused) {
            sessionStorage.setItem("kodaSound", "on");
            playMusic();
        } else {
            sessionStorage.setItem("kodaSound", "off");
            bgMusic.pause();
        }
    });

    volumeSlider.addEventListener("input", function () {
        bgMusic.volume = volumeSlider.value / 100;
        sessionStorage.setItem("kodaVolume", volumeSlider.value);
    });

    if (sessionStorage.getItem("kodaSound") !== "off") {
        playMusic();
        document.addEventListener("click", startOnFirstClick);
    }
}

// stop the music while the promo video is playing
if (promoVideo && bgMusic) {
    promoVideo.addEventListener("play", function () {
        if (!bgMusic.paused) {
            musicStoppedByVideo = true;
            bgMusic.pause();
        }
    });
    promoVideo.addEventListener("pause", function () {
        if (musicStoppedByVideo) {
            musicStoppedByVideo = false;
            playMusic();
        }
    });
}

// ---------- MODAL NOTIFICATION ----------
function showNotice(title, text) {
    var notice = document.createElement("div");
    notice.className = "kodaModal";
    notice.style.display = "flex";
    notice.innerHTML = '<div class="modalBox noticeBox" role="alertdialog" aria-modal="true"><h3></h3><p></p><button type="button" class="solidBtn">Okay</button></div>';
    notice.querySelector("h3").textContent = title;
    notice.querySelector("p").textContent = text;
    notice.addEventListener("click", function (event) {
        if (event.target === notice || event.target.tagName === "BUTTON") {
            notice.remove();
        }
    });
    document.body.appendChild(notice);
    notice.querySelector("button").focus();
}

// ---------- CONTACT FORM ----------
var contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var userName = document.getElementById("name").value;
        showNotice("Thank you, " + userName + "!", "Your message has been sent to Koda Activewear.");
        contactForm.reset();
    });
}

// ---------- GUESTBOOK (saved in this browser) ----------
var guestForm = document.getElementById("guestForm");
var guestList = document.getElementById("guestList");

function getGuests() {
    return JSON.parse(localStorage.getItem("kodaGuests")) || [];
}

function showGuests() {
    var guests = getGuests();
    guestList.innerHTML = "";

    if (guests.length === 0) {
        guestList.innerHTML = '<p class="guestEmpty">No messages yet. Be the first to sign!</p>';
        return;
    }

    for (var i = 0; i < guests.length; i++) {
        var entry = document.createElement("div");
        entry.className = "guestEntry";

        var guestTitle = document.createElement("h4");
        guestTitle.textContent = guests[i].name;

        var guestInfo = document.createElement("span");
        guestInfo.textContent = guests[i].date + (guests[i].trail ? " • " + guests[i].trail : "");

        var guestText = document.createElement("p");
        guestText.textContent = guests[i].message;

        entry.appendChild(guestTitle);
        entry.appendChild(guestInfo);
        entry.appendChild(guestText);
        guestList.appendChild(entry);
    }
}

if (guestForm && guestList) {
    showGuests();
    guestForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var guests = getGuests();
        guests.unshift({
            name: document.getElementById("guestName").value,
            trail: document.getElementById("guestTrail").value,
            message: document.getElementById("guestMessage").value,
            date: new Date().toLocaleDateString("en-MY")
        });
        localStorage.setItem("kodaGuests", JSON.stringify(guests));
        guestForm.reset();
        showGuests();
    });
}

// ---------- LOGIN (demo only, no database) ----------
var kodaUser = sessionStorage.getItem("kodaUser");
var loginForm = document.getElementById("loginForm");
var loginLinks = document.querySelectorAll(".loginLink");

if (kodaUser) {
    for (var n = 0; n < loginLinks.length; n++) {
        loginLinks[n].textContent = "Hi, " + kodaUser;
    }
}

if (loginForm) {
    if (kodaUser) {
        document.getElementById("loginBox").classList.add("hiddenPanel");
        document.getElementById("memberBox").classList.remove("hiddenPanel");
        document.getElementById("memberName").textContent = kodaUser;
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var userName = document.getElementById("userName").value.trim().toLowerCase();
        var userPass = document.getElementById("userPass").value;

        if (userName === "koda" && userPass === "trail123") {
            sessionStorage.setItem("kodaUser", userName);
            location.reload();
        } else {
            document.getElementById("loginError").textContent = "Wrong username or password. Try the demo account below.";
        }
    });

    document.getElementById("logoutBtn").addEventListener("click", function () {
        sessionStorage.removeItem("kodaUser");
        location.reload();
    });
}

// ---------- GALLERY ----------
function filterGallery(category, btn) {
    var buttons = document.querySelectorAll(".filterBtn");
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
    btn.classList.add("active");

    var blocks = document.querySelectorAll(".galleryBlock");
    for (var j = 0; j < blocks.length; j++) {
        if (category === "all" || blocks[j].getAttribute("data-category") === category) {
            blocks[j].style.display = "block";
        } else {
            blocks[j].style.display = "none";
        }
    }
}

function updateImpact(items) {
    document.getElementById("gearCount").textContent = items;
    document.getElementById("bottleCount").textContent = items * 14;
    document.getElementById("netCount").textContent = (items * 180) + "g";
}

function switchView(imgSrc, btn) {
    document.getElementById("transformImg").src = imgSrc;
    var btns = document.querySelectorAll(".toggleBtn");
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove("active");
    }
    btn.classList.add("active");
}

function openModal(title, imgSrc, tag, description) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalImg").src = imgSrc;
    document.getElementById("modalTag").textContent = tag;
    document.getElementById("modalDesc").textContent = description;
    document.getElementById("kodaModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("kodaModal").style.display = "none";
}

var kodaModal = document.getElementById("kodaModal");
if (kodaModal) {
    kodaModal.addEventListener("click", function (event) {
        if (event.target === kodaModal) {
            closeModal();
        }
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeModal();
        }
    });
}

// ---------- QUICK TOOLS: TABS, FIT GUIDE & BULK ESTIMATOR ----------
var tabButtons = document.querySelectorAll(".portalTabBtn");
var panels = document.querySelectorAll(".portalToolPanel");

tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-panel");

        tabButtons.forEach(function (b) {
            b.classList.remove("activeTab");
        });
        btn.classList.add("activeTab");

        panels.forEach(function (panel) {
            if (panel.id === targetId) {
                panel.classList.remove("hiddenPanel");
            } else {
                panel.classList.add("hiddenPanel");
            }
        });
    });
});

var trailSelect = document.getElementById("trailUseSelect");
var fitOutput = document.getElementById("fitGuideOutput");
if (trailSelect && fitOutput) {
    trailSelect.addEventListener("change", function () {
        if (trailSelect.value === "humid") {
            fitOutput.innerHTML = "<strong>Suggested Pick:</strong> Summit Dry-Tech Tee (Standard Fit) for fast sweat evaporation.";
        } else if (trailSelect.value === "windy") {
            fitOutput.innerHTML = "<strong>Suggested Pick:</strong> Ridgeline Utility Shirt (Relaxed Fit) for easy layering.";
        } else {
            fitOutput.innerHTML = "<strong>Suggested Pick:</strong> Canopy UV Trail Shirt for sun protection across long days.";
        }
    });
}

var estimateBtn = document.getElementById("estimateBtn");
var qtyInput = document.getElementById("shirtQtyInput");
var estimateOutput = document.getElementById("estimateOutput");
if (estimateBtn && qtyInput && estimateOutput) {
    estimateBtn.addEventListener("click", function () {
        var qty = parseInt(qtyInput.value, 10);
        if (isNaN(qty) || qty < 1) {
            qty = 1;
        }
        if (qty >= 20) {
            estimateOutput.innerHTML = "<strong>" + qty + " shirts:</strong> Group/corporate batch tier &mdash; contact Koda Activewear for team sizing.";
            if (kodaUser) {
                estimateOutput.innerHTML += " <strong>Your 10% member discount applies.</strong>";
            }
        } else {
            estimateOutput.innerHTML = "<strong>" + qty + " shirts:</strong> Standard individual or small-group order.";
        }
    });
}

// ---------- JQUERY: FAQ ACCORDION ----------
if (window.jQuery) {
    $(".faqAnswer").hide();

    $(".faqBtn").on("click", function () {
        var isOpen = $(this).hasClass("openFaq");

        // close all answers first, then open the clicked one
        $(".faqBtn").removeClass("openFaq").attr("aria-expanded", "false");
        $(".faqAnswer").stop(true, true).slideUp(250);

        if (!isOpen) {
            $(this).addClass("openFaq").attr("aria-expanded", "true");
            $(this).next(".faqAnswer").slideDown(250);
        }
    });
}
