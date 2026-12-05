
(() => {
  "use strict";

  // ==========================================
  // 1. GENERAL SETTINGS
  // ==========================================

  // Helper function for selecting HTML elements.
  const $ = (selector) => document.querySelector(selector);

  // Paste your Google Apps Script Web App URL here
  // after deploying the separate Google Apps Script.
  const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbxBnbgRtEqQhsGmSN_ayAsSmDmTBrbEG-z8usS7KUk0JU9_eFKyJLMbV7nEcIrf4inE/exec";

  // Wedding date and time (Nigeria time).
  const weddingDate = new Date("2026-12-30T10:00:00+01:00");


  // ==========================================
  // 2. SELECT HTML ELEMENTS
  // ==========================================

  const envelope = $("#envelope");
  const openButton = $("#openInvitation");

  const audio = $("#backgroundAudio");
  const audioPicker = $("#audioPicker");
  const playPause = $("#playPause");
  const muteBtn = $("#muteBtn");
  const trackName = $("#trackName");

  // Keep track of invitation and music states.
  let opened = false;
  let selectedTracks = [];
  let currentTrack = 0;
  let objectUrls = [];


  // ==========================================
  // 3. TOAST NOTIFICATIONS
  // ==========================================

  function showToast(message) {
    const toastMessage = $("#toastMessage");
    const siteToast = $("#siteToast");

    if (!toastMessage || !siteToast) return;

    toastMessage.textContent = message;

    if (window.bootstrap) {
      bootstrap.Toast.getOrCreateInstance(siteToast, {
        delay: 3000
      }).show();
    } else {
      alert(message);
    }
  }


  // ==========================================
  // 4. WEDDING COUNTDOWN
  // ==========================================

  function updateCountdown() {
    const difference = Math.max(
      0,
      weddingDate.getTime() - Date.now()
    );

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

  // Start the countdown immediately and update every second.
  updateCountdown();
  setInterval(updateCountdown, 1000);


  // ==========================================
  // 5. OPEN THE WEDDING INVITATION
  // ==========================================

  function openInvitation() {
    // Prevent the opening animation from running repeatedly.
    if (opened || !envelope) return;

    opened = true;

    // Trigger the envelope opening animation.
    envelope.classList.add("opening");

    // Allow the main website to scroll.
    document.body.classList.remove("locked");

    // Play selected music if available.
    if (audio && audio.src) {
      playSelectedTrack();
    }

    // Complete the opening animation.
    setTimeout(() => {
      envelope.classList.add("opened");
    }, 1150);
  }

  // Both the envelope and its button can open the invitation.
  if (openButton) {
    openButton.addEventListener("click", openInvitation);
  }

  if (envelope) {
    envelope.addEventListener("click", openInvitation);
  }


  // ==========================================
  // 6. BACKGROUND MUSIC PLAYER
  // ==========================================

  async function playSelectedTrack() {
    if (!audio || !audio.src) {
      showToast("Choose a song from your device first.");
      return;
    }

    try {
      await audio.play();

      if (playPause) {
        playPause.textContent = "Ⅱ";
      }
    } catch (error) {
      showToast("Tap the music button again to play.");
    }
  }

  function pauseAudio() {
    if (!audio) return;

    audio.pause();

    if (playPause) {
      playPause.textContent = "♫";
    }
  }

  // Play or pause music.
  if (playPause) {
    playPause.addEventListener("click", () => {
      if (audio.paused) {
        playSelectedTrack();
      } else {
        pauseAudio();
      }
    });
  }

  // Mute or unmute music.
  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      audio.muted = !audio.muted;

      muteBtn.textContent = audio.muted ? "×" : "◖";
    });
  }

  // Open the device's audio file picker.
  const chooseMusic = $("#chooseMusic");

  if (chooseMusic && audioPicker) {
    chooseMusic.addEventListener("click", () => {
      audioPicker.click();
    });
  }

  // Load music selected by the visitor.
  if (audioPicker) {
    audioPicker.addEventListener("change", (event) => {
      const files = Array.from(event.target.files || [])
        .filter(file => file.type.startsWith("audio/"));

      if (!files.length) return;

      // Release previously created temporary audio URLs.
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

      // Allow the visitor to select the same file again later.
      event.target.value = "";
    });
  }

  // Load a selected song into the audio player.
  function loadTrack(index) {
    if (!selectedTracks.length) return;

    currentTrack = (index + selectedTracks.length) % selectedTracks.length;

    audio.src = objectUrls[currentTrack];

    if (trackName) {
      trackName.textContent = selectedTracks[currentTrack].name;
    }

    audio.load();
  }

  // Double-click the music information to move to the next song.
  const musicMeta = $(".music-meta");

  if (musicMeta) {
    musicMeta.addEventListener("dblclick", () => {
      if (selectedTracks.length > 1) {
        loadTrack(currentTrack + 1);

        if (opened) playSelectedTrack();
      }
    });
  }

  // Automatically play the next song when the current one ends.
  if (audio) {
    audio.addEventListener("ended", () => {
      if (selectedTracks.length > 1) {
        loadTrack(currentTrack + 1);
        playSelectedTrack();
      }
    });
  }

  // Clean up temporary audio URLs when leaving the page.
  window.addEventListener("beforeunload", () => {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
  });


  // ==========================================
  // 7. SCROLL REVEAL ANIMATIONS
  // ==========================================

  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    revealItems.forEach(item => observer.observe(item));
  } else {
    // Fallback for browsers without IntersectionObserver.
    revealItems.forEach(item => item.classList.add("visible"));
  }


  // ==========================================
  // 8. SCROLL PROGRESS INDICATOR
  // ==========================================

  function updateScrollProgress() {
    const progressBar = $("#scrollProgress");

    if (!progressBar) return;

    const totalHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = totalHeight > 0
      ? (window.scrollY / totalHeight) * 100
      : 0;

    progressBar.style.width = `${progress}%`;
  }

  window.addEventListener("scroll", updateScrollProgress);
  updateScrollProgress();


  // ==========================================
  // 9. DRESS COLOUR INTERACTION
  // ==========================================

  document.querySelectorAll(".swatch-item").forEach(button => {
    button.addEventListener("click", () => {
      const swatchNote = $("#swatchNote");

      if (swatchNote) {
        swatchNote.textContent = button.dataset.note || "";
      }

      document.querySelectorAll(".swatch-item").forEach(item => {
        item.setAttribute(
          "aria-pressed",
          String(item === button)
        );
      });
    });
  });


  // ==========================================
  // 10. ADD WEDDING TO CALENDAR
  // ==========================================

  const calendarBtn = $("#calendarBtn");

  if (calendarBtn) {
    calendarBtn.addEventListener("click", () => {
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
  }


  // ==========================================
  // 11. RSVP FORM AND GOOGLE SHEETS
  // ==========================================

  const rsvpForm = $("#rsvpForm");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (event) => {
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

      // Do not submit until the Google Apps Script URL is configured.
      if (!RSVP_ENDPOINT.startsWith("https://script.google.com/macros/s/")) {
        showToast("RSVP is not connected yet. Please contact the hosts.");
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      const responseData = {
        name,
        attendance,
        guestCount,
        wish,
        submittedAt: new Date().toISOString()
      };

      try {
        // Send the guest's RSVP to Google Apps Script.
        await fetch(RSVP_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(responseData)
        });

        // Display the guest's goodwill message on this page.
        if (wish) {
          const list = $("#wishesList");

          if (list) {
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
        }

        rsvpForm.reset();

        // Close the RSVP modal after submission.
        if (window.bootstrap && $("#rsvpModal")) {
          bootstrap.Modal.getOrCreateInstance(
            $("#rsvpModal")
          ).hide();
        }

        showToast("Your RSVP request has been submitted. Thank you!");

      } catch (error) {
        showToast("Could not submit your RSVP. Please try again.");
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send RSVP";
      }
    });
  }


  // ==========================================
  // 12. END OF WEBSITE SCRIPT
  // ==========================================

  // IMPORTANT:
  // Google Apps Script's doPost(e) function must NOT be
  // placed in this file. It belongs in Google Apps Script.
  //
  // This file handles the website in the visitor's browser.
  // Google Apps Script separately receives and stores RSVPs.

})();
