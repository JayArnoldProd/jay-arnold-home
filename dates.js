"use strict";
// Add announced events only. Use an ISO timestamp with a numeric timezone offset.
// Each entry has the string fields start, title and venue. Never import a private calendar.
const appearances = [];
const upcoming = appearances.filter(item => Date.parse(item.start) > Date.now())
  .sort((a,b) => Date.parse(a.start) - Date.parse(b.start));
const dates = document.getElementById("shows");
const formatDate = new Intl.DateTimeFormat(undefined, {
  month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"
});
if (upcoming.length) dates.replaceChildren();
for (const item of upcoming) {
  const line = document.createElement("p");
  const time = document.createElement("time");
  time.dateTime = item.start;
  time.textContent = formatDate.format(new Date(item.start));
  line.append(time, item.title + " · " + item.venue);
  dates.append(line);
}
