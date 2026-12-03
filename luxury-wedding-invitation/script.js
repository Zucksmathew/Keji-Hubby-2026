(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const envelope = $("#envelope");
  const openButton = $("#openInvitation");
  const audio = $("#backgroundAudio");
  const audioPicker = $("#audioPicker");
  const trackName = $("#trackName");
  const playPause = $("#playPause");
  const muteBtn = $("#muteBtn");
  let selectedTracks = [];
  let currentTrack = 0;
  let objectUrls = [];
  let opened = false;

  // Update this ISO date and the visible invitation copy when customizing the event.
  const weddingDate = new Date("2026-10-12T12:00:00+01:00");

  function showToast(message) {
    $("#toastMessage").textContent = message;
    if (window.bootstrap) bootstrap.Toast.getOrCreateInstance($("#siteToast"), { delay: 2800 }).show();
  }

  function updateCountdown() {
    const diff = weddingDate.getTime() - Date.now();
    const safe = Math.max(0, diff);
    const values = {
      days: Math.floor(safe / 86400000),
      hours: Math.floor((safe % 86400000) / 3600000),
      minutes: Math.floor((safe % 3600000) / 60000),
      seconds: Math.floor((safe % 60000) / 1000)
    };
    Object.entries(values).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = String(value).padStart(2, "0");
    });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  async function playSelectedTrack() {
    if (!audio.src) {
      showToast("Choose a song from your device to add background music.");
      return;
    }
    try {
      await audio.play();
      playPause.textContent = "Ⅱ";
      playPause.setAttribute("aria-label", "Pause music");
    } catch (error) {
      // Autoplay may be blocked until the next direct user gesture.
      playPause.textContent = "♫";
      showToast("Tap the music button to start playback.");
    }
  }

  function pauseAudio() {
    audio.pause();
    playPause.textContent = "♫";
    playPause.setAttribute("aria-label", "Play music");
  }

  function openInvitation() {
    if (opened) return;
    opened = true;
    envelope.classList.add("opening");
    document.body.classList.remove("locked");
    if (audio.src) playSelectedTrack();
    window.setTimeout(() => envelope.classList.add("opened"), 1150);
  }
  openButton.addEventListener("click", openInvitation);
  envelope.addEventListener("click", openInvitation);

  playPause.addEventListener("click", () => {
    if (audio.paused) playSelectedTrack();
    else pauseAudio();
  });
  muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? "×" : "◖";
    muteBtn.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
  });
  $("#chooseMusic").addEventListener("click", () => audioPicker.click());

  audioPicker.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []).filter(file => file.type.startsWith("audio/"));
    if (!files.length) return;
    // Release old temporary URLs before replacing the local playlist.
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls = files.map(file => URL.createObjectURL(file));
    selectedTracks = files;
    currentTrack = 0;
    loadTrack(currentTrack);
    if (opened) playSelectedTrack();
    else showToast("Music selected. It will begin when the invitation opens.");
    event.target.value = "";
  });

  function loadTrack(index) {
    if (!selectedTracks.length) return;
    currentTrack = (index + selectedTracks.length) % selectedTracks.length;
    audio.src = objectUrls[currentTrack];
    trackName.textContent = selectedTracks[currentTrack].name;
    audio.load();
  }

  // Double-click the track label to move to the next selected local track.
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
  window.addEventListener("beforeunload", () => objectUrls.forEach(url => URL.revokeObjectURL(url)));

  // Scroll reveal engine.
  const revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealNodes.forEach(node => observer.observe(node));
  } else {
    revealNodes.forEach(node => node.classList.add("visible"));
  }

  function updateScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    $("#scrollProgress").style.width = `${Math.min(100, percent)}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Dress-code swatch interaction.
  document.querySelectorAll(".swatch-item").forEach(button => {
    button.addEventListener("click", () => {
      $("#swatchNote").textContent = button.dataset.note || "";
      document.querySelectorAll(".swatch-item").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    });
  });

  // Create a standards-friendly local .ics file for the guest's calendar.
  $("#calendarBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Adejoke and Nonso//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:adejoke-nonso-wedding-20261012@example.invalid",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
      "DTSTART:20261012T110000Z", "DTEND:20261012T150000Z",
      "SUMMARY:Adejoke & Nonso — Traditional Marriage",
      "LOCATION:Balmoral Convention Centre, Federal Palace Hotel, Victoria Island, Lagos",
      "DESCRIPTION:Traditional Marriage & Wine Carrying. Please confirm details with the hosts.",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "adejoke-and-nonso-wedding.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invitation downloaded.");
  });

  // Frontend-only RSVP guestbook demo. Use a backend for real guest collection.
  $("#rsvpForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#guestName").value.trim();
    const attendance = $("#attendance").value;
    const count = $("#guestCount").value;
    const wish = $("#guestWish").value.trim();
    if (!name) return;
    const card = document.createElement("article");
    card.className = "wish-item";
    const heading = document.createElement("strong");
    heading.textContent = `${name} · ${attendance}${attendance === "Attending" ? ` · ${count} guest${count === "1" ? "" : "s"}` : ""}`;
    card.appendChild(heading);
    if (wish) {
      const message = document.createElement("p");
      message.textContent = wish;
      card.appendChild(message);
    }
    const list = $("#wishesList");
    const empty = list.querySelector(".wish-empty");
    if (empty) empty.remove();
    list.prepend(card);
    $("#rsvpForm").reset();
    bootstrap.Modal.getOrCreateInstance($("#rsvpModal")).hide();
    showToast("Thank you. Your response has been added on this device.");
  });
})();
