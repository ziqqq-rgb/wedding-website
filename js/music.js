(function () {
  "use strict";
  var audio = document.getElementById("bg-music");
  var btn = document.getElementById("music-toggle");
  if (!audio || !btn) return;

  audio.volume = 0.6;

  function setState(playing) {
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }

  function play() {
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { setState(true); }).catch(function () { setState(false); });
    }
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    userPaused = !audio.paused;
    if (audio.paused) { play(); } else { audio.pause(); setState(false); }
  });

  // Browsers block autoplay: start on the guest's first tap/scroll instead.
  var userPaused = false;
  function firstInteraction(e) {
    if (e && e.target && btn.contains(e.target)) return;
    ["click", "touchend", "keydown", "scroll"].forEach(function (ev) {
      window.removeEventListener(ev, firstInteraction, true);
    });
    if (!userPaused && audio.paused) play();
  }
  ["click", "touchend", "keydown", "scroll"].forEach(function (ev) {
    window.addEventListener(ev, firstInteraction, true);
  });

  // Try autoplay anyway (works on some browsers)
  play();
})();