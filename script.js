
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  // PASTE YOUR GOOGLE APPS SCRIPT URL HERE AFTER SETUP.
  const RSVP_ENDPOINT = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

  const weddingDate = new Date("2026-12-30T10:00:00+01:00");

  const envelope = $("#envelope");
  const openButton = $("#openInvitation");
  const audio = $("#backgroundAudio");
  const audioPicker = $("#audioPicker");
  const playPause = $("#playPause");
  const muteBtn = $("#muteBtn");
  const trackName = $("#trackName");

  let opened = false;
  let selectedTracks = [];
  let currentTrack = 0;
  let objectUrls = [];

  // TOAST MESSAGE
  function showToast(message) {
    $("#toastMessage").textContent = message;

    if (window.bootstrap) {
      bootstrap.Toast.getOrCreateInstance($("#siteToast"), {
        delay: 3000
      }).show();
    }
  }

  // COUNTDOWN
  function updateCountdown() {
    const difference = Math.max(0, weddingDate.getTime() - Date.now());

    const values = {
      days: Math.floor(difference / 86400000),
      hours: Math.floor((difference % 86400000) / 3600000),
      minutes: Math.floor((difference % 3600000) / 60000),
      seconds: Math.floor((difference % 60000) / 1000)
    };

    Object.entries(values).forEach(([id, value]) => {
      const element = document.getElementById(id);

      if (element) {
        element.textContent = String(value).padStart(2, "0");
      }
    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // OPEN INVITATION
  function openInvitation() {
    if (opened) return;

    opened = true;
    envelope.classList.add("opening");
    document.body.classList.remove("locked");

    if (audio.src) {
      playSelectedTrack();
    }

    setTimeout(() => {
      envelope.classList.add("opened");
    }, 1150);
  }

  openButton.addEventListener("click", openInvitation);
  envelope.addEventListener("click", openInvitation);

  // MUSIC PLAYER
  async function playSelectedTrack() {
    if (!audio.src) {
      showToast("Choose a song from your device first.");
      return;
    }

    try {
      await audio.play();
      playPause.textContent = "Ⅱ";
    } catch (error) {
      showToast("Tap the music button again to play.");
    }
  }

  function pauseAudio() {
    audio.pause();
    playPause.textContent = "♫";
  }

  playPause.addEventListener("click", () => {
    if (audio.paused) {
      playSelectedTrack();
    } else {
      pauseAudio();
    }
  });

  muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? "×" : "◖";
  });

  $("#chooseMusic").addEventListener("click", () => {
    audioPicker.click();
  });

  audioPicker.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || [])
      .filter(file => file.type.startsWith("audio/"));

    if (!files.length) return;

    objectUrls.forEach(url => URL.revokeObjectURL(url));

    objectUrls = files.map(file => URL.createObjectURL(file));
    selectedTracks = files;
    currentTrack = 0;

    loadTrack(0);

    if (opened) {
      playSelectedTrack();
    } else {
      showToast("Music selected. It will play when the invitation opens.");
    }

    event.target.value = "";
  });

  function loadTrack(index) {
    if (!selectedTracks.length) return;

    currentTrack = (index + selectedTracks.length) % selectedTracks.length;

    audio.src = objectUrls[currentTrack];
    trackName.textContent = selectedTracks[currentTrack].name;
    audio.load();
  }

  $(".music-meta").addEventListener("dblclick", () => {
    if (selectedTracks.length > 1) {
      loadTrack(currentTrack + 1);
      if (opened) playSelectedTrack();
    }
  });

  audio.addEventListener("ended", () => {
    if (selectedTracks.length > 1) {
      loadTrack(currentTrack + 1);
      playSelectedTrack();
    }
  });

  window.addEventListener("beforeunload", () => {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
  });

  // SCROLL REVEAL ANIMATION
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // SCROLL PROGRESS
  function updateScrollProgress() {
    const totalHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = totalHeight > 0
      ? (window.scrollY / totalHeight) * 100
      : 0;

    $("#scrollProgress").style.width = `${progress}%`;
  }

  window.addEventListener("scroll", updateScrollProgress);
  updateScrollProgress();

  // DRESS COLOUR INTERACTION
  document.querySelectorAll(".swatch-item").forEach(button => {
    button.addEventListener("click", () => {
      $("#swatchNote").textContent = button.dataset.note;

      document.querySelectorAll(".swatch-item").forEach(item => {
        item.setAttribute(
          "aria-pressed",
          String(item === button)
        );
      });
    });
  });

  // ADD TO CALENDAR
  $("#calendarBtn").addEventListener("click", () => {
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Ekeji and Obiorah//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:ekeji-obiorah-wedding-20261230@example.invalid",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
      "DTSTART:20261230T090000Z",
      "SUMMARY:Ekeji and Obiorah - Traditional Wedding",
      "LOCATION:Late Mr. Peter's compound, Ukpabioko, Igalamela/Odolu L.G.A., Kogi State",
      "DESCRIPTION:Introduction (Iku Aka) and Traditional Wedding (Igbankwu). Starts at 10:00 AM Nigeria time.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([calendar], {
      type: "text/calendar;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ekeji-and-obiorah-wedding.ics";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("Calendar invitation downloaded.");
  });

  // RSVP FORM
  $("#rsvpForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = $("#guestName").value.trim();
    const attendance = $("#attendance").value;
    const guestCount = $("#guestCount").value;
    const wish = $("#guestWish").value.trim();

    const submitButton = $("#rsvpSubmit");

    if (!name) {
      showToast("Please enter your name.");
      return;
    }

    if (!RSVP_ENDPOINT.startsWith("https://script.google.com/macros/s/")) {
      showToast("RSVP is not connected yet. Please contact the hosts.");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    const responseData = {
      name: name,
      attendance: attendance,
      guestCount: guestCount,
      wish: wish,
      submittedAt: new Date().toISOString()
    };

    try {
      await fetch(RSVP_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(responseData)
      });

      // Display the guest's wish on this page.
      if (wish) {
        const list = $("#wishesList");
        const empty = list.querySelector(".wish-empty");

        if (empty) empty.remove();

        const card = document.createElement("article");
        card.className = "wish-item";

        const heading = document.createElement("strong");
        heading.textContent = name + " · " + attendance;

        const message = document.createElement("p");
        message.textContent = wish;

        card.append(heading, message);
        list.prepend(card);
      }

      $("#rsvpForm").reset();

      bootstrap.Modal.getOrCreateInstance(
        $("#rsvpModal")
      ).hide();

      showToast("Your RSVP request has been submitted. Thank you!");

    } catch (error) {
      showToast("Could not submit your RSVP. Please try again.");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send RSVP";
    }
  });

  
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const sheet = SpreadsheetApp
      .getActiveSpreadsheet()
      .getSheetByName("RSVPs");

    const targetSheet = sheet ||
      SpreadsheetApp.getActiveSpreadsheet().insertSheet("RSVPs");

    if (targetSheet.getLastRow() === 0) {
      targetSheet.appendRow([
        "Date Submitted",
        "Guest Name",
        "Attendance",
        "Number of Guests",
        "Goodwill Message"
      ]);
    }

    targetSheet.appendRow([
      new Date(),
      data.name || "",
      data.attendance || "",
      data.guestCount || "1",
      data.wish || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: String(error)
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
const RSVP_ENDPOINT = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

})();
