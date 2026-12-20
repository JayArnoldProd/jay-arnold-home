"use strict";
const audio = query("#music");
const toggle = query("#toggle");
const seek = query("#seek");
const wave = query("#wave");
const ctx = wave.getContext("2d");
const titles = ["Blacktop","Cold Storage","Dead Signal"];
const tracks = ["blacktop","cold_storage","dead_signal"];
let current = Math.max(0, tracks.indexOf(preferences.read("track")));
let pendingSeek = 0;

function paint() {
  const progress = Math.max(pendingSeek, audio.currentTime) / Number(seek.max);
  seek.value = progress * Number(seek.max);
  const left = Math.ceil(Number(seek.max) - Number(seek.value));
  query("#time").textContent = "0:" + String(left).padStart(2, "0");
  ctx.clearRect(0,0,wave.width,wave.height);
  levels[current].forEach((height,i) => {
    ctx.fillStyle = i / levels[current].length < progress ? "#ffffff" : "#777";
    ctx.fillRect(i * 10, (84 - height) / 2, 5, height);
  });
}
function playing() {
  const on = !audio.paused && !audio.ended;
  toggle.classList.toggle("playing",on);
  query(".deck").classList.toggle("rolling",on);
  toggle.setAttribute("aria-label", on ? "Pause soundtrack" : "Play soundtrack");
}
function select(index) {
  current = (index + tracks.length) % tracks.length;
  pendingSeek = 0;
  audio.src = tracks[current] + ".mp3";
  query("#title").textContent = titles[current];
  playing();
  paint();
}
async function play() {
  const index = current;
  try {
    await audio.play();
    query("#title").textContent = titles[current];
    preferences.save("track",tracks[current]);
  } catch (error) {
    if (current === index && error.name !== "AbortError") query("#title").textContent = "Retry audio";
  }
}
function step(direction) {
  select(current + direction);
  play();
}
const commands = {
  back: () => step(-1),
  play,
  pause: () => audio.pause(),
  stop: () => { audio.pause(); pendingSeek = 0; audio.currentTime = 0; paint(); },
  next: () => step(1)
};
for (const key of document.querySelectorAll("[data-key]")) key.onclick = commands[key.dataset.key];
toggle.onclick = () => audio.paused ? play() : audio.pause();
query("#next").onclick = commands.next;
audio.onplay = audio.onpause = playing;
audio.ontimeupdate = paint;
audio.onended = commands.stop;
audio.onloadedmetadata = () => {
  if (pendingSeek) audio.currentTime = pendingSeek;
  pendingSeek = 0;
};
seek.oninput = () => {
  if (audio.readyState) audio.currentTime = Number(seek.value);
  else pendingSeek = Number(seek.value);
  paint();
};
document.addEventListener("forget-track", () => select(0));
// RMS envelopes computed from the three released 40-second cues at build time.
const levels = [[66,24,45,49,25,30,46,27,45,57,38,45,63,22,45,49,26,30,52,18,50,56,39,8,32,31,20,40,38,21,52,34,42,58,45,23,66,23,47,49,27,29,47,26,45,57,38,44,65,22,45,49,26,31,52,16,52,56,39,10],[33,37,30,41,34,24,31,34,29,43,44,33,66,53,44,55,47,34,40,42,35,51,38,31,37,8,14,36,36,37,59,55,46,45,47,48,52,51,43,56,46,51,57,56,46,60,53,53,57,52,44,60,44,50,32,10,15,39,27,25],[18,24,8,23,32,21,41,36,24,46,45,35,66,57,60,58,56,60,65,58,59,57,55,60,59,57,60,57,55,64,54,47,41,54,48,45,52,48,45,53,48,52,55,47,41,51,46,50,53,49,47,53,49,52,41,49,22,41,48,32]];
select(current);
