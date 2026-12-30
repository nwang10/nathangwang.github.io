interface ChatOrbProps {
  onClick: () => void;
  isOpen: boolean;
}

export const ChatOrb: React.FC<ChatOrbProps> = ({ onClick, isOpen }) =>
  isOpen ? null : (
    <button type="button" className="button chat-orb" onClick={onClick}>
      Ask<span className="wide-only">&nbsp;about Nathan</span>
    </button>
  );
