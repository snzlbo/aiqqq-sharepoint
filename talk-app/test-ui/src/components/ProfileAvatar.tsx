import React, { useState } from 'react'

function ProfileAvatar({
  width = '128px',
  height = '128px',
  imgSrc = undefined as string | undefined,
  hasAction = false,
  clearable = false,
  onClick = () => {},
  onClear = () => {},
}) {
  const [hovering, setHovering] = useState(false)

  const isNotEmptyString = (str: string | undefined) =>
    str && str.trim().length > 0

  return (
    <div
      style={{
        position: 'relative',
        width: width,
        alignSelf: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderRadius: '50%',
          border: '1px solid #ccc',
          width: width,
          height: height,
          cursor: hasAction ? 'pointer' : 'default',
          backgroundColor: hovering && hasAction ? '#f1f1f1' : 'transparent',
        }}
        onClick={() => {
          if (hasAction) {
            onClick()
          }
        }}
        onMouseEnter={() => {
          if (hasAction) {
            setHovering(true)
          }
        }}
        onMouseLeave={() => setHovering(false)}
      >
        {isNotEmptyString(imgSrc) ? (
          <img
            src={imgSrc}
            style={{
              borderRadius: '50%',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            alt="avatar"
          />
        ) : (
          <>➕</>
        )}
        {hovering && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              color: 'white',
            }}
          >
            Update Profile
          </div>
        )}
      </div>
      {clearable && imgSrc && (
        <button
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
          }}
          onClick={() => onClear()}
        >
          ❌
        </button>
      )}
    </div>
  )
}

export default ProfileAvatar
