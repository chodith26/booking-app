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