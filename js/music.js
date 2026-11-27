(function () {
  "use strict";
  var audio = document.getElementById("bg-music");
  var btn = document.getElementById("music-toggle");
  if (!audio || !btn) return;

  audio.volume = 0.6;
  var userPaused = false;

  function setState(playing) {
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }

  // Normal play (with sound)
  function play() {
    audio.muted = false;
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { setState(true); }).catch(function () { setState(false); });
    }
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    userPaused = !audio.paused && !audio.muted;
    if (audio.paused || audio.muted) { play(); } else { audio.pause(); setState(false); }
  });

  // Browsers (Safari especially) block autoplay with sound until the guest
  // touches the page. The first real gesture (tap/click/key) turns sound on.
  var events = ["pointerup", "click", "touchend", "keydown"];
  function firstInteraction(e) {
    if (e && e.target && btn.contains(e.target)) return;
    events.forEach(function (ev) {
      window.removeEventListener(ev, firstInteraction, true);
    });
    if (userPaused) return;
    if (audio.paused || audio.muted) play();
  }
  events.forEach(function (ev) {
    window.addEventListener(ev, firstInteraction, true);
  });

  // 1) Try autoplay with sound (works on Chrome when allowed).
  // 2) If blocked (Safari), start it muted so it is already "playing",
  //    then unmute on the guest's first tap.
  function start() {
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { setState(true); }).catch(function () {
        audio.muted = true;
        var q = audio.play();
        if (q && q.catch) q.catch(function () { setState(false); });
      });
    }
  }

  if (audio.readyState >= 2) { start(); }
  else { audio.addEventListener("canplay", function once() { audio.removeEventListener("canplay", once); start(); }); }
  start();
})();