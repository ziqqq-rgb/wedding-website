$(document).ready(function() {
  let clock;

  // Nikah Ceremony: 26 December 2026 at 9:00 AM Malaysia Time (UTC+08:00)
  const targetTimestamp = Date.parse("2026-12-26T09:00:00+08:00");
  const nowTimestamp = Date.now();
  const diff = Math.floor((targetTimestamp - nowTimestamp) / 1000);

  if (diff <= 0) {
    clock = $(".clock").FlipClock(0, {
      clockFace: "DailyCounter",
      countdown: true,
      autostart: false
    });
  } else {
    clock = $(".clock").FlipClock(diff, {
      clockFace: "DailyCounter",
      countdown: true,
      callbacks: {
        stop: function() {
          clock.setTime(0);
        }
      }
    });

    function checktime() {
      const remaining = clock.getTime();
      if (remaining <= 0) {
        clock.setTime(0);
        return;
      }
      setTimeout(checktime, 1000);
    }

    setTimeout(checktime, 1000);
  }
});
