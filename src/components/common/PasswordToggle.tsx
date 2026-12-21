import { FiEye, FiEyeOff } from 'react-icons/fi';

const PasswordToggle = ({ visible, onToggle }: { visible: boolean; onToggle: () => void }) => (
  <button
    type="button"
    onClick={onToggle}
    className="text-gray-400 hover:text-gray-700"
    aria-label={visible ? 'Hide password' : 'Show password'}
  >
    {visible ? <FiEyeOff size={16} /> : <FiEye size={16} />}
  </button>
);

export default PasswordToggle;
