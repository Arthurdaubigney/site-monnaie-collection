export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg className="brand-logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
<defs><linearGradient id="lg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fbe9b4"/><stop offset=".5" stopColor="#e6c27a"/><stop offset="1" stopColor="#b8862b"/></linearGradient></defs>
<circle cx="32" cy="32" r="30" fill="#0e1424"/>
<circle cx="32" cy="32" r="29" fill="none" stroke="url(#lg)" strokeWidth="2.4"/>
<circle cx="32" cy="32" r="24.5" fill="none" stroke="url(#lg)" strokeWidth="1" strokeDasharray="1.2 2.6" strokeLinecap="round"/>
<g fill="url(#lg)"><ellipse cx="26.6" cy="53.3" rx="1.6" ry="3.9" transform="rotate(130 26.6 53.3)"/><ellipse cx="20.9" cy="50.8" rx="1.6" ry="3.9" transform="rotate(147 20.9 50.8)"/><ellipse cx="16.2" cy="46.8" rx="1.6" ry="3.9" transform="rotate(164 16.2 46.8)"/><ellipse cx="12.8" cy="41.5" rx="1.6" ry="3.9" transform="rotate(181 12.8 41.5)"/><ellipse cx="11.2" cy="35.6" rx="1.6" ry="3.9" transform="rotate(198 11.2 35.6)"/><ellipse cx="11.3" cy="29.4" rx="1.6" ry="3.9" transform="rotate(215 11.3 29.4)"/><ellipse cx="37.4" cy="53.3" rx="1.6" ry="3.9" transform="rotate(50 37.4 53.3)"/><ellipse cx="43.1" cy="50.8" rx="1.6" ry="3.9" transform="rotate(33 43.1 50.8)"/><ellipse cx="47.8" cy="46.8" rx="1.6" ry="3.9" transform="rotate(16 47.8 46.8)"/><ellipse cx="51.2" cy="41.5" rx="1.6" ry="3.9" transform="rotate(-1 51.2 41.5)"/><ellipse cx="52.8" cy="35.6" rx="1.6" ry="3.9" transform="rotate(-18 52.8 35.6)"/><ellipse cx="52.7" cy="29.4" rx="1.6" ry="3.9" transform="rotate(-35 52.7 29.4)"/></g>
<path d="M32 15 21 47h5.2l2.2-6.6h7.2l2.2 6.6H43L32 15zm-2.1 21.4L32 29.6l2.1 6.8h-4.2z" fill="url(#lg)" fillRule="evenodd"/>

    </svg>
  );
}
