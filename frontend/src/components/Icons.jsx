import React from "react";

export const FantokenLogo = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" className="mr-2">
    <defs>
      <linearGradient id="coinBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1fc7d4" />
        <stop offset="100%" stopColor="#0e99a3" />
      </linearGradient>
      <linearGradient id="symbolGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#e6e6e6" />
      </linearGradient>
      <filter id="fShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="1" stdDeviation="0.5" floodColor="#065057" floodOpacity="0.5" />
      </filter>
    </defs>
    <circle cx="16" cy="16" r="16" fill="url(#coinBody)" />
    <path d="M30.5 16 A 14.5 14.5 0 0 0 16 1.5 A 14.5 14.5 0 0 0 1.5 16" fill="none" stroke="white" strokeWidth="1.5" strokeOpacity="0.25" strokeLinecap="round" />
    <path d="M1.5 16 A 14.5 14.5 0 0 0 16 30.5 A 14.5 14.5 0 0 0 30.5 16" fill="none" stroke="#0b636b" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />
    <g filter="url(#fShadow)">
      <path d="M10 8h12c1.1 0 2 .9 2 2v2c0 1.1-.9 2-2 2h-2v4h2c1.1 0 2 .9 2 2v2c0 1.1-.9 2-2 2h-2v6h-4v-6h-2v-4h2v-4h-4v-6z" fill="url(#symbolGrad)" />
    </g>
  </svg>
);

// Network Icons
export const NetIcon = ({ name }) => {
  const size = 20;
  switch (name) {
    case "Ethereum": return <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g fill="none" fill-rule="evenodd"> <circle cx="16" cy="16" r="16" fill="#627EEA"></circle> <g fill="#FFF" fill-rule="nonzero"> <path fill-opacity=".602" d="M16.498 4v8.87l7.497 3.35z"></path> <path d="M16.498 4L9 16.22l7.498-3.35z"></path> <path fill-opacity=".602" d="M16.498 21.968v6.027L24 17.616z"></path> <path d="M16.498 27.995v-6.028L9 17.616z"></path> <path fill-opacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z"></path> <path fill-opacity=".602" d="M9 16.22l7.498 4.353v-7.701z"></path> </g> </g> </g></svg>;
    case "BNB Chain": return <svg viewBox="0 0 32 32" width={size} height={size}  xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g fill="none"> <circle cx="16" cy="16" r="16" fill="#F3BA2F"></circle> <path fill="#FFF" d="M12.116 14.404L16 10.52l3.886 3.886 2.26-2.26L16 6l-6.144 6.144 2.26 2.26zM6 16l2.26-2.26L10.52 16l-2.26 2.26L6 16zm6.116 1.596L16 21.48l3.886-3.886 2.26 2.259L16 26l-6.144-6.144-.003-.003 2.263-2.257zM21.48 16l2.26-2.26L26 16l-2.26 2.26L21.48 16zm-3.188-.002h.002V16L16 18.294l-2.291-2.29-.004-.004.004-.003.401-.402.195-.195L16 13.706l2.293 2.293z"></path> </g> </g></svg>;
    case "Base": return <svg viewBox="0 0 128 128" width={size} height={size}><rect width="128" height="128" rx="64" fill="#2151F5"></rect><path d="M63.918 110.385C89.582 110.385 110.385 89.62 110.385 64C110.385 38.38 89.582 17.615 63.918 17.615C39.572 17.615 19.6 36.31 17.615 60.1H79.033V67.9H17.615C19.6 91.69 39.572 110.385 63.918 110.385Z" fill="white"></path></svg>;
    case "Arbitrum": return <svg viewBox="0 0 128 128" width={size} height={size}><rect width="128" height="128" rx="64" fill="#2D374B"></rect><path d="M64.618 77.484 77.12 97.106l11.55-6.693-16.42-25.88-7.632 12.95ZM99.189 82.541l-.009-5.36L81.24 49.235l-6.66 11.293 17.32 28.011 6.265-3.629a2.777 2.777 0 0 0 1.025-2.02v-.35Z" fill="#28A0F0"></path><path d="m24.003 87.599 8.844 5.096L62.275 45.5l-4.994-.129c-4.255-.06-8.84 1.046-10.943 4.48L29.626 75.755l-5.62 8.638v3.21l-.003-.003ZM79.26 45.5l-13.163.047-29.781 49.145 10.41 5.994 2.83-4.802L79.26 45.5Z" fill="#fff"></path></svg>;
    case "Polygon": return <img width={size} height={size} src={"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB/klEQVR4Ae3XA4wlQRSF4bVthGsjWtu2bdu2bdu24my4tm1z/HTnH1dqVI/RVPI99u1z293JPDWSxrFd/9OjBFpiBGZgOgahFnJ4IzQFCmMkruAzLBCNP65jEDJ7KrwwFuA17BADFuxCbneCM2EQnsIBcZIDG5DWlfBiOIwQiBv80MLZ8Pq4B/GQY0hruqN1wSfjVQyD3z6grEl4H/yEGHiOoZiLvxB8wnhMxFdIpGB0TayB7vgFMTQ8si41DkCwQJnfcohiekLhTfAZYigETZT6BRD0VX4botWsjC+8HB5DnDQxsj4dTkKw6tguv+RIwecNiTbAjzlwHuKCj5iDTQiA4BeWYjl+QxQztXA65RwOO8TLLOijL301fIX4wC9UV8Mz4iTER+4in9pAGwRCfGTr0V3/k0eFZ8B5iI+EoJ269LXxD+Ijt5AnmX6G8hEHxqnhuXEd4iM3UEA/9H45uQSuTvMf7fVjvw8sEAM2PE5k+iDchX4ys2AOUukNTIUYuooFiayFfRgEq3YHtAAZ4zr3z4AYeIsq6BlPAw6cRkHkwkZcx1G0RJr4rnz9DDbBR7RS7gufQBQ/sQx5lPmmQhakTuymozReQeJxH420msrYgCOYj8pI5eptdnIMxDdtZ3uH1Sii1yhXzhSeeshIiYoYgJFojyJImczLI2mEAieg2vNWalxNAAAAAElFTkSuQmCC"} />;
    case "Monad": return <svg viewBox="0 0 128 128" width={size} height={size}><path d="M62.982 0C44.793 0 0 45.398 0 63.833s44.794 63.833 62.982 63.833 62.982-45.4 62.982-63.833C125.964 45.398 81.17 0 62.982 0" fill="#6e54ff"></path></svg>;
    case "Tron": return <svg viewBox="0 0 96 96" width={size} height={size}><rect width="96" height="96" rx="48" fill="#ff060a"></rect><path fill="white" d="M81.55 39.28c-3-2.77-7.15-7-10.53-10l-.2-.14a3.82 3.82 0 0 0-1.11-.62l0,0C61.56 27 23.63 19.91 22.89 20a1.4 1.4 0 0 0-.58.22L22.12 20.37a2.23 2.23 0 0 0-.52.84l-.05.13v.71l0,.11C25.82 34.05 42.68 73 46 82.14c.2.62.58,1.8,1.29,1.86h.16c.38,0 2-2.14,2-2.14S78.41 46.74 81.34 43a9.46 9.46 0 0 0 1-1.48A2.41,2.41,0,0,0 81.55 39.28Z" transform="translate(5,5)"></path></svg>;
    default: return <div className="w-5 h-5 rounded-full bg-gray-500"></div>;
  }
};

// Social Icons extracted from HTML
export const SocialIcon = ({ name }) => {
  const c = "text-[#b8add2] hover:text-white transition-colors cursor-pointer";
  const s = 24;
  switch(name) {
    case "X": return <svg viewBox="0 0 20 20" width={s} height={s} className={c}><g><path fillRule="evenodd" clipRule="evenodd" d="M8.28064 10.6416L2.20837 2.9165H7.01804L10.7664 7.69116L14.7709 2.938H17.4198L12.0472 9.3226L18.4177 17.4373H13.6224L9.56365 12.2738L5.23057 17.423H2.5673L8.28064 10.6416ZM14.3213 16.006L5.1575 4.34783H6.31855L15.4708 16.006H14.3213Z" fill="currentColor"></path></g></svg>;
    case "Telegram": return <svg viewBox="0 0 20 20" width={s} height={s} className={c}><path d="M10 0C4.478 0 0 4.478 0 9.99 0 15.511 4.478 20 10 20s10-4.488 10-10.01C20 4.477 15.522 0 10 0zm4.925 6.28c-.064.927-1.78 7.856-1.78 7.856s-.107.406-.48.416a.644.644 0 01-.49-.192c-.395-.33-1.29-.97-2.132-1.556a.953.953 0 01-.107.096c-.192.17-.48.416-.789.714a10.7 10.7 0 00-.373.352l-.01.01a2.214 2.214 0 01-.193.171c-.415.341-.458.053-.458-.096l.224-2.441v-.021l.01-.022c.011-.032.033-.043.033-.043s4.36-3.88 4.477-4.296c.01-.021-.021-.042-.074-.021-.288.096-5.31 3.273-5.864 3.625-.032.02-.128.01-.128.01l-2.441-.8s-.288-.117-.192-.383c.021-.053.053-.107.17-.181.544-.384 10-3.785 10-3.785s.267-.085.427-.032c.074.032.117.064.16.17.01.043.021.128.021.224 0 .054-.01.118-.01.224z" fill="currentColor"></path></svg>;
    case "Discord": return <svg viewBox="0 0 20 16" width={s} height={s} className={c}><path d="M16.93 1.644A16.491 16.491 0 0012.86.38a.062.062 0 00-.066.031c-.175.313-.37.72-.506 1.041a15.226 15.226 0 00-4.573 0A10.54 10.54 0 007.2.412a.064.064 0 00-.065-.031 16.447 16.447 0 00-4.07 1.263.058.058 0 00-.028.023C.444 5.54-.266 9.319.083 13.05a.069.069 0 00.026.047 16.584 16.584 0 004.994 2.525.064.064 0 00.07-.023c.385-.526.728-1.08 1.022-1.662a.063.063 0 00-.035-.088 10.917 10.917 0 01-1.56-.744.064.064 0 01-.007-.106c.105-.079.21-.16.31-.243a.062.062 0 01.065-.009c3.273 1.495 6.817 1.495 10.051 0a.062.062 0 01.066.008c.1.083.204.165.31.244a.064.064 0 01-.005.106c-.499.291-1.017.537-1.561.743a.064.064 0 00-.034.089c.3.582.643 1.135 1.02 1.66a.063.063 0 00.07.025 16.53 16.53 0 005.003-2.525.064.064 0 00.026-.046c.417-4.314-.699-8.061-2.957-11.384a.05.05 0 00-.026-.023zM6.684 10.778c-.985 0-1.797-.905-1.797-2.016 0-1.11.796-2.015 1.797-2.015 1.01 0 1.814.912 1.798 2.015 0 1.111-.796 2.016-1.798 2.016zm6.646 0c-.986 0-1.797-.905-1.797-2.016 0-1.11.796-2.015 1.797-2.015 1.009 0 1.813.912 1.797 2.015 0 1.111-.788 2.016-1.797 2.016z" fill="currentColor"></path></svg>;
    case "Instagram": return <svg viewBox="0 0 18 18" width={s} height={s} className={c}><path d="M9 1.625c2.407 0 2.685.01 3.641.052.874.04 1.358.185 1.666.308.422.165.72.36 1.04.669.318.319.514.617.668 1.039.123.318.267.792.308 1.666.042.946.052 1.234.052 3.641s-.01 2.685-.052 3.641c-.04.874-.185 1.358-.308 1.666-.165.422-.36.72-.669 1.04a2.66 2.66 0 01-1.039.668c-.318.123-.792.267-1.666.308-.946.042-1.234.052-3.641.052s-2.685-.01-3.641-.052c-.874-.04-1.358-.185-1.666-.308a2.911 2.911 0 01-1.04-.669 2.659 2.659 0 01-.668-1.039c-.123-.318-.267-.792-.308-1.666-.042-.946-.052-1.234-.052-3.641s.01-2.685.052-3.641c.04-.874.185-1.358.308-1.666.165-.422.36-.72.669-1.04a2.658 2.658 0 011.039-.668c.318-.123.792-.267 1.666-.308.956-.042 1.234-.052 3.641-.052zM9 0C6.552 0 6.254.01 5.287.051c-.957.052-1.615.196-2.18.422a4.311 4.311 0 00-1.595 1.039A4.311 4.311 0 00.473 3.106c-.226.566-.37 1.224-.422 2.18C.011 6.255 0 6.553 0 9s.01 2.746.051 3.713c.042.957.196 1.615.422 2.18.226.597.535 1.091 1.039 1.595.504.504.998.813 1.594 1.039.576.226 1.224.37 2.18.422.957.04 1.266.051 3.714.051s2.746-.01 3.713-.051c.957-.042 1.615-.196 2.18-.422a4.312 4.312 0 00-1.039-1.595A4.311 4.311 0 0014.894.473c-.576-.226-1.224-.37-2.18-.422C11.745.011 11.447 0 9 0z" fill="currentColor"></path><path d="M9 4.382a4.618 4.618 0 100 9.236 4.618 4.618 0 000-9.236zm0 7.621A3.007 3.007 0 015.997 9 3.007 3.007 0 019 5.997 3.007 3.007 0 0112.003 9 3.007 3.007 0 019 12.003zM13.803 5.277a1.08 1.08 0 100-2.16 1.08 1.08 0 000 2.16z" fill="currentColor"></path></svg>;
    case "Youtube": return <svg viewBox="0 0 30 30" width={s} height={s} className={c}><path d="M 15 4 C 10.814 4 5.3808594 5.0488281 5.3808594 5.0488281 L 5.3671875 5.0644531 C 3.4606632 5.3693645 2 7.0076245 2 9 L 2 15 L 2 15.001953 L 2 21 L 2 21.001953 A 4 4 0 0 0 5.3769531 24.945312 L 5.3808594 24.951172 C 5.3808594 24.951172 10.814 26.001953 15 26.001953 C 19.186 26.001953 24.619141 24.951172 24.619141 24.951172 L 24.621094 24.949219 A 4 4 0 0 0 28 21.001953 L 28 21 L 28 15.001953 L 28 15 L 28 9 A 4 4 0 0 0 24.623047 5.0546875 L 24.619141 5.0488281 C 24.619141 5.0488281 19.186 4 15 4 z M 12 10.398438 L 20 15 L 12 19.601562 L 12 10.398438 z" fill="currentColor"></path></svg>;
    default: return <div className="w-5 h-5 rounded-full bg-gray-500"></div>;
  }
}

// Crypto Logos
export const CryptoIcon = ({ symbol }) => {
  const size = 32;
  switch (symbol) {
    case "BTC": return <img src="https://assets.coingecko.com/coins/images/14108/thumb/Binance-bitcoin.png?1696513829" width={size} height={size} alt="BTC" className="rounded-full" />;
    case "ETH": return <img src="https://assets.coingecko.com/coins/images/39580/thumb/weth.png?1723006716" width={size} height={size} alt="ETH" className="rounded-full" />;
    case "BNB": return <svg viewBox="0 0 24 24" width={size} height={size}><path d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24Z" fill="#F0B90B"/><path d="M9.9 11.25L12 13.35L14.1 11.25C14.31 11.04 14.65 11.04 14.86 11.25C15.07 11.46 15.07 11.8 14.86 12.01L12.38 14.49C12.17 14.7 11.83 14.7 11.62 14.49L9.14 12.01C8.93 11.8 8.93 11.46 9.14 11.25C9.35 11.04 9.69 11.04 9.9 11.25Z" fill="white"/></svg>;
    default: return <div className="w-8 h-8 rounded-full bg-gray-600"></div>;
  }
}




export const PancakeLogo = () => (
  <svg viewBox="0 0 198 199" width="32" className="mr-2">
    <path fillRule="evenodd" clipRule="evenodd" d="M98.552 198.607c-29.49-.022-53.246-7.027-69.844-19.609C11.91 166.265 3 148.195 3 127.748c0-19.701 8.891-33.907 18.952-43.51 7.884-7.525 16.584-12.344 22.642-15.117-1.37-4.162-3.079-9.61-4.608-15.238-2.046-7.53-4.053-16.366-4.053-22.84 0-7.663 1.687-15.36 6.238-21.34C46.98 3.385 54.218 0 62.926 0c6.806 0 12.584 2.499 17.108 6.81 4.324 4.12 7.202 9.593 9.189 15.298 3.491 10.024 4.85 22.618 5.232 35.187h8.341c.382-12.569 1.741-25.163 5.233-35.187 1.987-5.705 4.865-11.177 9.189-15.298C121.741 2.5 127.519 0 134.325 0c8.708 0 15.947 3.385 20.755 9.703 4.551 5.98 6.239 13.677 6.239 21.34 0 6.474-2.007 15.31-4.054 22.84-1.529 5.628-3.238 11.076-4.608 15.238 6.058 2.773 14.759 7.592 22.643 15.118 10.06 9.602 18.952 23.808 18.952 43.509 0 20.447-8.911 38.517-25.708 51.25-16.598 12.582-40.354 19.587-69.844 19.609h-.148z" fill="#633001"></path>
    <path d="M62.926 7.288c-12.754 0-18.626 9.516-18.626 22.675 0 10.46 6.822 31.408 9.621 39.563.63 1.835-.36 3.844-2.164 4.555-10.222 4.031-40.39 18.789-40.39 52.588 0 35.603 30.658 62.448 87.191 62.49h.135c56.534-.042 87.19-26.887 87.19-62.49 0-33.799-30.167-48.557-40.389-52.588-1.804-.71-2.794-2.72-2.164-4.555 2.799-8.154 9.621-29.103 9.621-39.563 0-13.16-5.871-22.675-18.626-22.675-18.36 0-22.936 26.007-23.263 53.92-.022 1.863-1.528 3.375-3.392 3.375H89.58c-1.863 0-3.37-1.512-3.391-3.375-.326-27.913-4.903-53.92-23.263-53.92z" fill="#D1884F"></path>
    <path d="M98.693 177.755c-41.538 0-87.253-22.235-87.325-51.018v.134c0 35.632 30.705 62.491 87.325 62.491 56.62 0 87.325-26.859 87.325-62.491v-.134c-.072 28.783-45.787 51.018-87.325 51.018z" fill="#FEDC90"></path>
    <path className="eye" d="M75.614 117.896c0 9.718-4.593 14.779-10.258 14.779-5.665 0-10.258-5.061-10.258-14.779s4.593-14.779 10.258-14.779c5.665 0 10.258 5.061 10.258 14.779zM142.288 117.896c0 9.718-4.592 14.779-10.257 14.779-5.666 0-10.258-5.061-10.258-14.779s4.592-14.779 10.258-14.779c5.665 0 10.257 5.061 10.257 14.779z" fill="#633001"></path>
  </svg>
);

export const BnbIcon = () => (
  <svg viewBox="0 0 32 32" width="24" height="24" className="mr-2">
    <circle cx="16" cy="16" r="16" fill="#F0B90B"/>
    <path d="M16 22L11 17L16 12L21 17L16 22ZM16 10L19 13L16 16L13 13L16 10Z" fill="white"/>
  </svg>
);

export const CakeIcon = () => (
  <svg viewBox="0 0 32 32" width="24" height="24" className="mr-2">
    <circle cx="16" cy="16" r="16" fill="#D1884F"/>
    <circle cx="16" cy="16" r="11" fill="#7645D9"/>
    <path d="M16 8L20 12L16 16L12 12L16 8Z" fill="white"/>
  </svg>
);

 