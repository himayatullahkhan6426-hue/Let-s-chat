
function Avatar({ src, name = 'User', size = 44, online = false }) {
  const initials = name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className="avatar-wrapper"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={name} className="avatar-image" />
      ) : (
        <div className="avatar-placeholder">{initials}</div>
      )}

      {online && <span className="avatar-online" />}
    </div>
  )
}

export default Avatar
