
import { fmtRange } from "../lib/time.js";

function getSlotClass(slot) {
    if (slot.state === "booked") {
        if (slot.mine) return "mine";
        return "booked";
    }

    return slot.state;
}

export default function SlotGrid({
    slots,
    onSlotClick,
    selectedStart,
    selectedEnd
}) {
    const startIndex = selectedStart
        ? slots.findIndex(slot => slot.start === selectedStart.start)
        : -1;

    const endIndex = selectedEnd
        ? slots.findIndex(slot => slot.start === selectedEnd.start)
        : -1;

    return (
        <>
            <div className="slot-grid">
                {slots.map((slot, index) => {
                    const slotClass = getSlotClass(slot);
                    const timeLabel = fmtRange(slot.start, slot.end);

                    const disabled =
                        slot.state === "booked" ||
                        slot.state === "past";

                    const isSelected =
                        startIndex !== -1 &&
                        endIndex !== -1 &&
                        index >= startIndex &&
                        index <= endIndex;

                    return (
                        <button
                            key={slot.start}
                            type="button"
                            className={`slot-button ${slotClass} ${
                                isSelected ? "selected" : ""
                            }`}
                            disabled={disabled}
                            onClick={() => onSlotClick(slot)}
                            aria-label={`${timeLabel}, ${
                                isSelected ? "selected" : slotClass
                            }`}
                            aria-pressed={isSelected}
                        >
                            {timeLabel}
                        </button>
                    );
                })}
            </div>

            <div
                className="slot-legend"
                aria-label="Slot availability legend"
            >
                <span className="free">Available</span>
                <span className="mine">Your booking</span>
                <span className="booked">Booked</span>
                <span className="past">Past</span>
            </div>
        </>
    );
}
