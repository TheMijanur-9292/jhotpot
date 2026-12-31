/** A banana leaf laid with rice, dal, fish, luchi and sweets. */
export function Leaf({ label }: { label: string }) {
  const ribs = Array.from({ length: 19 }, (_, i) => { const x = i * 36 - 20; return <path key={i} d={`M${x} 156q34-60 70-140M${x} 156q34 60 70 140`} stroke="#a5da6c" strokeWidth="2" opacity=".5" fill="none" /> })
  const grains = [[205, 150], [225, 130], [240, 165], [262, 140], [285, 170], [200, 178], [300, 150], [250, 188]].map(([x, y]) => <path key={x} d={`M${x} ${y}l9-4`} stroke="#cfc9ac" strokeWidth="3" strokeLinecap="round" />)
  return (
    <svg className="leaf" viewBox="0 0 640 300" role="img" aria-label={label}>
      <defs><clipPath id="leaf-shape"><path d="M12 158C60 60 190 26 340 30c130 3 236 44 290 122-60 84-170 122-300 124C190 278 66 250 12 158z" /></clipPath>
        <linearGradient id="leaf-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc04a" /><stop offset="1" stopColor="#4f9a35" /></linearGradient></defs>
      <path d="M20 172C70 78 196 44 344 46c130 3 236 44 288 120-60 84-170 122-300 124C190 292 74 264 20 172z" fill="#07301f" />
      <g clipPath="url(#leaf-shape)"><path fill="url(#leaf-light)" d="M0 0h640v300H0z" /><path d="M0 156h640v150H0z" fill="#2f7a2b" opacity=".28" />{ribs}<path d="M0 152h640v9H0z" fill="#d6ee9c" /></g>
      <g><ellipse cx="250" cy="196" rx="98" ry="34" fill="#1f5c22" opacity=".5" /><path d="M160 186c6-52 48-84 92-84s84 34 90 84c-40 26-140 26-182 0z" fill="#fffdf3" /><path d="M252 102c44 0 84 34 90 84-20 13-54 19-90 20 46-26 46-74 0-104z" fill="#e6e2cc" />{grains}</g>
      <g><ellipse cx="432" cy="118" rx="62" ry="20" fill="#1f5c22" opacity=".5" /><path d="M374 84h112c0 34-22 54-56 54s-56-20-56-54z" fill="#b5522d" /><path d="M430 138c34 0 56-20 56-54h-34c0 26-8 44-22 54z" fill="#8a3a1e" /><ellipse cx="430" cy="84" rx="56" ry="17" fill="#cf6b3f" /><ellipse cx="430" cy="85" rx="47" ry="12" fill="#ffc933" /><path d="M412 84l12-4M438 88l14-5" stroke="#c2102d" strokeWidth="4" strokeLinecap="round" /></g>
      <g><ellipse cx="452" cy="218" rx="86" ry="22" fill="#1f5c22" opacity=".5" /><path d="M368 208c26-38 88-44 124-8l36-22c-6 20-6 36 2 54l-38-18c-36 34-98 30-124-6z" fill="#e08a1e" /><path d="M368 208c26 36 88 40 124 6l38 18c-4-9-6-17-6-26-50-2-100 18-156 2z" fill="#b4610f" /><circle cx="394" cy="202" r="5" fill="#2a1505" /><path d="M426 188q10 16 0 34M446 184q10 18 0 40M466 188q8 14 0 32" stroke="#8f4a08" strokeWidth="3" fill="none" /></g>
      <g><ellipse cx="108" cy="196" rx="54" ry="14" fill="#1f5c22" opacity=".5" /><circle cx="92" cy="166" r="37" fill="#d99a2b" /><circle cx="118" cy="174" r="37" fill="#f1bd55" /><path d="M118 211a37 37 0 0037-37c-10 18-30 26-52 22 4 9 9 15 15 15z" fill="#cf8f24" /><path d="M98 158q12-12 28-6" stroke="#ffe3a0" strokeWidth="5" strokeLinecap="round" fill="none" /></g>
      <g><circle cx="560" cy="142" r="23" fill="#fff" /><path d="M560 165a23 23 0 0023-23c-8 12-22 16-36 14 3 6 8 9 13 9z" fill="#d8d6cc" /><circle cx="532" cy="160" r="23" fill="#fffef8" /><path d="M532 183a23 23 0 0023-23c-8 12-22 16-36 14 3 6 8 9 13 9z" fill="#d8d6cc" /></g>
      <g><path d="M196 84a28 28 0 0156-6z" fill="#e8e34b" /><path d="M202 82a21 21 0 0144-5z" fill="#f8f6a4" /><path d="M224 80l-2-19M224 80l14-12M224 80l-16-9" stroke="#e8e34b" strokeWidth="2.500" /></g>
    </svg>
  )
}
