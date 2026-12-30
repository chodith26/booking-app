export function formatTime(time) {
    const [hourString, minutes] = time.split(":");

    let hour = Number(hourString);
    const period = hour >= 12 ? "pm" : "am";

    if (hour === 0) {
        hour = 12;
    } else if (hour > 12) {
        hour -= 12;
    }

    return `${hour}:${minutes} ${period}`;
}

export function todayIST(now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(now);

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
}

export function addDays(ymd, n) {
    const [y, m, d] = ymd.split("-").map(Number);

    const date = new Date(Date.UTC(y, m - 1, d + n));

    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function toIso(ymd, time) {
    return `${ymd}T${time}:00+05:30`;
}

export function fmtTime(iso) {
    const date = new Date(iso);

    const formatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

    return formatter.format(date);
}

export function fmtDay(iso) {
    const date = new Date(iso);

    const formatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return formatter.format(date);
}

export function fmtRange(startIso, endIso) {
    return `${fmtTime(startIso)} – ${fmtTime(endIso)}`;
}