
function IconButton({ icon: Icon, onClick, title, active = false }) {
  return (
    <button
      type="button"
      className={`icon-button ${active ? 'active' : ''}`}
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      <Icon size={20} />
    </button>
  )
}

export default IconButton
