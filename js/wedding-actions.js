(function () {
  "use strict";

  /**
   * =====================================================================
   * WEDDING CONFIGURATION
   * To attach your RSVP Google Form later, paste your Google Form link
   * inside rsvpFormUrl below (e.g. "https://forms.gle/yourLinkHere").
   * =====================================================================
   */
  window.WEDDING_CONFIG = {
    rsvpFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc5h6ZBUV30Zk9EsGVs34-z8l2KEXjGqnAELKMQGdFCLsEBXg/viewform",
    eventTitle: "Nikah Ceremony: Raziq & Amirah",
    startISO: "2026-12-26T08:30:00+08:00",
    endISO: "2026-12-26T12:00:00+08:00",
    timezone: "Asia/Kuala_Lumpur",
    location:
      "Masjid Ar-Raudhah, Persiaran Pulau Angsa, Seksyen U10, 40170 Shah Alam, Malaysia",
    description:
      "We joyfully invite you to witness the Nikah Ceremony of Raziq & Amirah at Masjid Ar-Raudhah, Seksyen U10, Shah Alam on Saturday, 26 December 2026 at 8:30 AM."
  };

  function toUtcCompact(isoString) {
    var d = new Date(isoString);
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function buildGoogleCalendarUrl(cfg) {
    var dates = toUtcCompact(cfg.startISO) + "/" + toUtcCompact(cfg.endISO);
    var params = new URLSearchParams({
      action: "TEMPLATE",
      text: cfg.eventTitle,
      dates: dates,
      details: cfg.description,
      location: cfg.location,
      ctz: cfg.timezone
    });
    return "https://calendar.google.com/calendar/render?" + params.toString();
  }

  function escapeIcsText(text) {
    return String(text)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function downloadIcsFile(cfg) {
    var dtStamp = toUtcCompact(new Date().toISOString());
    var dtStart = toUtcCompact(cfg.startISO);
    var dtEnd = toUtcCompact(cfg.endISO);

    var icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Raziq and Amirah//Nikah Ceremony//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:raziq-amirah-nikah-20261226@nikah.invitation",
      "DTSTAMP:" + dtStamp,
      "DTSTART:" + dtStart,
      "DTEND:" + dtEnd,
      "SUMMARY:" + escapeIcsText(cfg.eventTitle),
      "LOCATION:" + escapeIcsText(cfg.location),
      "DESCRIPTION:" + escapeIcsText(cfg.description),
      "STATUS:CONFIRMED",
      // Reminders: 2 days before and 1 day before
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Nikah Ceremony in 2 days",
      "TRIGGER:-P2D",
      "END:VALARM",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Nikah Ceremony tomorrow",
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    var blob = new Blob([icsLines.join("\r\n")], {
      type: "text/calendar;charset=utf-8"
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "Raziq-Amirah-Nikah.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function showToast(message) {
    var toast = document.getElementById("nikah-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3400);
  }

  function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function closeOffcanvasIfOpen() {
    if (document.body.classList.contains("offcanvas")) {
      document.body.classList.remove("overflow", "offcanvas");
      var toggle = document.querySelector(".js-fh5co-nav-toggle");
      if (toggle) toggle.classList.remove("active");
    }
  }

  function revealVisibleSectionsFallback() {
    var boxes = document.querySelectorAll(".animate-box");
    boxes.forEach(function (el) {
      el.classList.add("is-revealed");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var cfg = window.WEDDING_CONFIG;

    // 1. Wire Google Calendar link
    var gcalLink = document.getElementById("gcal-link");
    if (gcalLink) {
      gcalLink.setAttribute("href", buildGoogleCalendarUrl(cfg));
    }

    // 2. Wire Apple / iOS Calendar (.ics) button
    var icsBtn = document.getElementById("ics-download-btn");
    if (icsBtn) {
      icsBtn.addEventListener("click", function () {
        downloadIcsFile(cfg);
        closeModal("calendar-modal");
        showToast("Calendar file downloaded — open it to save to Apple Calendar.");
      });
    }

    // 3. Wire Save Our Date triggers
    var saveTriggers = document.querySelectorAll(".js-open-save-date");
    saveTriggers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        closeOffcanvasIfOpen();
        var ua = navigator.userAgent || "";
        var isIOS =
          /iPhone|iPad|iPod/i.test(ua) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        var isAndroid = /Android/i.test(ua);
        if (isIOS) {
          // Opens the native "Add to Calendar" sheet directly
          window.location.href = "Raziq-Amirah-Nikah.ics";
        } else if (isAndroid) {
          // Opens Google Calendar with the event pre-filled
          window.location.href = buildGoogleCalendarUrl(cfg);
        } else {
          openModal("calendar-modal");
        }
      });
    });

    // 4. Wire Jump to Venue from inside Calendar modal
    var jumpVenueBtn = document.getElementById("modal-jump-venue");
    if (jumpVenueBtn) {
      jumpVenueBtn.addEventListener("click", function () {
        closeModal("calendar-modal");
        var eventSection = document.getElementById("fh5co-event");
        if (eventSection) {
          eventSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    // 5. Wire RSVP Buttons (Venue card + Sticky mobile bottom bar + Navbar)
    var rsvpButtons = document.querySelectorAll(".js-rsvp-link");
    var hasCustomRsvpUrl =
      typeof cfg.rsvpFormUrl === "string" &&
      /^https?:\/\//i.test(cfg.rsvpFormUrl.trim());

    rsvpButtons.forEach(function (btn) {
      if (hasCustomRsvpUrl) {
        btn.setAttribute("href", cfg.rsvpFormUrl.trim());
        btn.setAttribute("target", "_blank");
        btn.setAttribute("rel", "noopener noreferrer");
      } else {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          closeOffcanvasIfOpen();
          openModal("rsvp-pending-modal");
        });
      }
    });

    // 6. Modal close handlers (close button, backdrop click, Escape key)
    document.querySelectorAll(".js-close-modal").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-modal");
        closeModal(targetId);
      });
    });

    document.querySelectorAll(".nikah-modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeModal("calendar-modal");
        closeModal("rsvp-pending-modal");
      }
    });

    // 7. Close mobile offcanvas drawer when any nav anchor is tapped
    document.addEventListener("click", function (e) {
      var offcanvasLink = e.target.closest("#fh5co-offcanvas a");
      if (offcanvasLink) {
        closeOffcanvasIfOpen();
      }
    });

    // 8. Ensure hero & event elements stay visible on mobile viewports
    setTimeout(revealVisibleSectionsFallback, 450);
  });
})();