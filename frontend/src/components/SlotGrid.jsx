
import { fmtRange } from "../lib/time.js";

function getSlotClass(slot) {
    if (slot.state === "booked") {
        if (slot.mine) {
            return "mine";
        } else {
            return "booked";
        }
    }

    return slot.state;
}

export default function SlotGrid({ slots }) {
    return (
        <>
            <div className="slot-grid">
                {slots.map((slot, index) => {
                    const slotClass = getSlotClass(slot);
                    const timeLabel = fmtRange(slot.start, slot.end);

                    const disabled =
                        slot.state === "booked" ||
                        slot.state === "past";

                    return (
                        <button
                            key={index}
                            className={`slot-button ${slotClass}`}
                            disabled={disabled}
                            aria-label={`${timeLabel}, ${slotClass}`}
                        >
                            {timeLabel}
                        </button>
                    );
                })}
            </div>

            <div className="slot-legend">
                <span className="free">Available</span>
                <span className="mine">Your booking</span>
                <span className="booked">Booked</span>
                <span className="past">Past</span>
            </div>
        </>
    );
}
