interface ShowTimeButtonProps {
    time: string;
    price: number;
    onClick: () => void;
}


export default function ShowTimeButton({ time, price, onClick }: ShowTimeButtonProps) {
    return (
        <button className="showtime-button" onClick={onClick}>
            <span>{time}</span>
            <span>₹{price}</span>
        </button>
    );
}
