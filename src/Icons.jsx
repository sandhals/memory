import React from 'react';

export const DeleteIcon = ({ size = 16, color = "#aaa", onClick, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    onClick={onClick}
    style={{ cursor: 'pointer', ...style }}
  >
    <path d="M10 12V17" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 12V17" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M4 7H20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const EditIcon = ({ size = 16, color = "#aaa", onClick, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    onClick={onClick}
    style={{ cursor: 'pointer', ...style }}
  >
    <g id="Edit / Edit_Pencil_Line_01">
      <path
        id="Vector"
        d="M4 20.0001H20M4 20.0001V16.0001L12 8.00012M4 20.0001L8 20.0001L16 12.0001M12 8.00012L14.8686 5.13146L14.8704 5.12976C15.2652 4.73488 15.463 4.53709 15.691 4.46301C15.8919 4.39775 16.1082 4.39775 16.3091 4.46301C16.5369 4.53704 16.7345 4.7346 17.1288 5.12892L18.8686 6.86872C19.2646 7.26474 19.4627 7.46284 19.5369 7.69117C19.6022 7.89201 19.6021 8.10835 19.5369 8.3092C19.4628 8.53736 19.265 8.73516 18.8695 9.13061L18.8686 9.13146L16 12.0001M12 8.00012L16 12.0001"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const MoonIcon = ({ size = 20, color = "#333" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M21.0672 11.8568L20.4253 11.469L21.0672 11.8568ZM12.1432 2.93276L11.7553 2.29085V2.29085L12.1432 2.93276ZM21.25 12C21.25 17.1086 17.1086 21.25 12 21.25V22.75C17.9371 22.75 22.75 17.9371 22.75 12H21.25ZM12 21.25C6.89137 21.25 2.75 17.1086 2.75 12H1.25C1.25 17.9371 6.06294 22.75 12 22.75V21.25ZM2.75 12C2.75 6.89137 6.89137 2.75 12 2.75V1.25C6.06294 1.25 1.25 6.06294 1.25 12H2.75ZM15.5 14.25C12.3244 14.25 9.75 11.6756 9.75 8.5H8.25C8.25 12.5041 11.4959 15.75 15.5 15.75V14.25ZM20.4253 11.469C19.4172 13.1373 17.5882 14.25 15.5 14.25V15.75C18.1349 15.75 20.4407 14.3439 21.7092 12.2447L20.4253 11.469ZM9.75 8.5C9.75 6.41182 10.8627 4.5828 12.531 3.57467L11.7553 2.29085C9.65609 3.5593 8.25 5.86509 8.25 8.5H9.75ZM12 2.75C11.9115 2.75 11.8077 2.71008 11.7324 2.63168C11.6686 2.56527 11.6538 2.50244 11.6503 2.47703C11.6461 2.44587 11.6482 2.35557 11.7553 2.29085L12.531 3.57467C13.0342 3.27065 13.196 2.71398 13.1368 2.27627C13.0754 1.82126 12.7166 1.25 12 1.25V2.75ZM21.7092 12.2447C21.6444 12.3518 21.5541 12.3539 21.523 12.3497C21.4976 12.3462 21.4347 12.3314 21.3683 12.2676C21.2899 12.1923 21.25 12.0885 21.25 12H22.75C22.75 11.2834 22.1787 10.9246 21.7237 10.8632C21.286 10.804 20.7293 10.9658 20.4253 11.469L21.7092 12.2447Z"
      fill={color}
    />
  </svg>
);

export const SunIcon = ({ size = 20, color = "#ffd700" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="5" stroke={color} strokeWidth="2" />
    <path d="M12 2V4" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M12 20V22" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M4 12H2" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M22 12H20" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M19.0708 4.92896L17.6566 6.34317" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M6.34375 17.6562L4.92954 19.0704" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M19.0708 19.0703L17.6566 17.6561" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M6.34375 6.34302L4.92954 4.92881" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const HomeIcon = ({ size = 20, color = "#333", onClick, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
  >
    <path
      d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 22V12H15V22"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloudIcon = ({ size = 16, color = "#aaa", onClick, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
  >
    <path
      d="M6.5 19C4.567 19 3 17.433 3 15.5C3 13.567 4.567 12 6.5 12C6.862 9.035 9.388 6.75 12.5 6.75C15.395 6.75 17.788 8.867 18.31 11.661C20.348 11.827 22 13.576 22 15.7C22 17.965 20.209 19.8 18 19.8H6.5V19Z"
      fill={color}
      opacity="0.3"
    />
    <path
      d="M6.5 19C4.567 19 3 17.433 3 15.5C3 13.567 4.567 12 6.5 12C6.862 9.035 9.388 6.75 12.5 6.75C15.395 6.75 17.788 8.867 18.31 11.661C20.348 11.827 22 13.576 22 15.7C22 17.965 20.209 19.8 18 19.8H6.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SunBehindCloudIcon = ({ size = 16, color = "#aaa", onClick, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
  >
    {/* Sun behind - much larger and more visible */}
    <circle cx="16" cy="7" r="4.5" fill="#ffa500" opacity="1" />
    {/* Vertical rays */}
    <line x1="16" y1="0.5" x2="16" y2="2.5" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    <line x1="16" y1="11.5" x2="16" y2="13.5" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    {/* Horizontal rays */}
    <line x1="22" y1="7" x2="20.5" y2="7" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    <line x1="11.5" y1="7" x2="10" y2="7" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    {/* Diagonal rays */}
    <line x1="20.5" y1="2.5" x2="19" y2="4" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    <line x1="20.5" y1="11.5" x2="19" y2="10" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    <line x1="13" y1="2.5" x2="11.5" y2="4" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    <line x1="13" y1="11.5" x2="11.5" y2="10" stroke="#ffa500" strokeWidth="2" strokeLinecap="round" opacity="1" />
    {/* Cloud in front - slightly smaller to show more sun */}
    <path
      d="M5.5 19C3.567 19 2 17.433 2 15.5C2 13.567 3.567 12 5.5 12C5.862 9.535 8.188 7.75 11 7.75C13.595 7.75 15.788 9.567 16.31 12.161C18.148 12.327 19.6 13.876 19.6 15.7C19.6 17.665 18.009 19.3 16 19.3H5.5V19Z"
      fill={color}
      opacity="0.3"
    />
    <path
      d="M5.5 19C3.567 19 2 17.433 2 15.5C2 13.567 3.567 12 5.5 12C5.862 9.535 8.188 7.75 11 7.75C13.595 7.75 15.788 9.567 16.31 12.161C18.148 12.327 19.6 13.876 19.6 15.7C19.6 17.665 18.009 19.3 16 19.3H5.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SpringIcon = ({ size = 14, color = "#ff69b4" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 2C12 2 9.5 5 9.5 8.5C9.5 10.985 11.015 13 13 13C14.985 13 16.5 10.985 16.5 8.5C16.5 5 14 2 12 2Z"
      fill={color}
      opacity="0.6"
    />
    <circle cx="7" cy="9" r="2.5" fill={color} opacity="0.8" />
    <circle cx="17" cy="9" r="2.5" fill={color} opacity="0.8" />
    <circle cx="5" cy="14" r="2" fill={color} opacity="0.7" />
    <circle cx="19" cy="14" r="2" fill={color} opacity="0.7" />
    <line x1="12" y1="13" x2="12" y2="22" stroke={color} strokeWidth="1.5" />
  </svg>
);

export const SummerIcon = ({ size = 14, color = "#ffa500" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="4" fill={color} opacity="0.7" />
    <line x1="12" y1="2" x2="12" y2="5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12" y1="19" x2="12" y2="22" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="5" y1="5" x2="7" y2="7" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="17" y1="17" x2="19" y2="19" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="2" y1="12" x2="5" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="19" y1="12" x2="22" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="5" y1="19" x2="7" y2="17" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="17" y1="7" x2="19" y2="5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const AutumnIcon = ({ size = 14, color = "#d2691e" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 3C12 3 10 6 10 9C10 10.657 11.343 12 13 12C14.657 12 16 10.657 16 9C16 6 14 3 12 3Z"
      fill={color}
      opacity="0.7"
    />
    <path
      d="M13 12C13 12 15 13 17 13C18.657 13 20 11.657 20 10C20 8.343 18.657 7 17 7C15 7 13 8 13 8"
      fill={color}
      opacity="0.6"
    />
    <path
      d="M13 12C13 12 15 15 15 18C15 19.657 13.657 21 12 21C10.343 21 9 19.657 9 18C9 15 11 12 11 12"
      fill={color}
      opacity="0.8"
    />
    <path
      d="M11 12C11 12 9 13 7 13C5.343 13 4 11.657 4 10C4 8.343 5.343 7 7 7C9 7 11 8 11 8"
      fill={color}
      opacity="0.6"
    />
    <line x1="12" y1="3" x2="12" y2="12" stroke={color} strokeWidth="1.2" />
  </svg>
);

export const WinterIcon = ({ size = 14, color = "#87ceeb" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <line x1="12" y1="2" x2="12" y2="22" stroke={color} strokeWidth="1.5" />
    <line x1="2" y1="12" x2="22" y2="12" stroke={color} strokeWidth="1.5" />
    <line x1="5.5" y1="5.5" x2="18.5" y2="18.5" stroke={color} strokeWidth="1.5" />
    <line x1="18.5" y1="5.5" x2="5.5" y2="18.5" stroke={color} strokeWidth="1.5" />
    <circle cx="12" cy="6" r="1.5" fill={color} />
    <circle cx="12" cy="18" r="1.5" fill={color} />
    <circle cx="6" cy="12" r="1.5" fill={color} />
    <circle cx="18" cy="12" r="1.5" fill={color} />
    <circle cx="8" cy="8" r="1.5" fill={color} />
    <circle cx="16" cy="16" r="1.5" fill={color} />
    <circle cx="16" cy="8" r="1.5" fill={color} />
    <circle cx="8" cy="16" r="1.5" fill={color} />
  </svg>
);
