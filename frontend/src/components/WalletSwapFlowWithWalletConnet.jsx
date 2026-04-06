import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom"; 
import { ethers } from 'ethers'; // Re-import ethers for wagmi compatibility

// Import wagmi dependencies
import { WagmiConfig, createConfig, http } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors';
import { useAccount, useConnect, useDisconnect, usePublicClient, useWalletClient } from 'wagmi';


import {
  Settings,
  ChevronDown,
  Copy,
  ArrowRight,
  Info,
  Briefcase,
  BookOpen,
  Github,
  Globe,
  HelpCircle,
  MessageSquare,
  Moon,
  Sun,
  Twitter as TwitterLucideIcon,
  Users,
  Youtube,
  TrendingUp,
  Gift,
  DollarSign,
  Zap,
  Layers,
  BarChart2,
  ShieldCheck,
  FileText,
  LifeBuoy,
  ExternalLink,
  Menu,
  X as IconX,
  ImageIcon,
  CheckCircle,
  AlertTriangle,
  Search,
  Repeat,
  PlusCircle,
  Loader2
} from "lucide-react";


// --- SVG Icons for Coins ---
const SvgWrapper = ({ width = 24, height = 24, children, viewBox = "0 0 24 24", ...props }) => (
  <svg width={width} height={height} viewBox={viewBox} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    {children}
  </svg>
);

const FanTokenSwapIcon = ({ width = 32, height = 32 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="60" fill="#7645D9"/>
    <path d="M80.36,29.32a15.23,15.23,0,0,0-21.42,0L50.29,38A15.23,15.23,0,0,0,50.29,59.4L59,68.07a15.24,15.24,0,0,0,21.42-21.36Z" fill="#FFF"/>
    <path d="M68.07,50.29,59.4,59a15.23,15.23,0,0,0,0,21.42l8.64,8.64a15.23,15.23,0,0,0,21.42,0l8.64-8.64a15.23,15.23,0,0,0,0-21.42Z" fill="#F0B90B"/>
    <path d="M38,50.29,29.32,59a15.23,15.23,0,0,0,0,21.42l8.64,8.64a15.23,15.23,0,0,0,21.42,0L68.07,80.36a15.23,15.23,0,0,0,0-21.42Z" fill="#F0B90B" opacity="0.5"/>
  </SvgWrapper>
);

const BnbIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height}>
    <path d="M16.624 13.92L12 18.544L7.376 13.92L12 9.296L16.624 13.92ZM12 22.624L3.376 14L12 5.376L20.624 14L12 22.624Z" fill="#F0B90B"/>
    <path d="M12 15.84L9.152 13L12 10.152L14.848 13L12 15.84Z" fill="#F0B90B"/>
    <path d="M13.9211 12L12.0001 10.08L10.0801 12L12.0001 13.92L13.9211 12Z" fill="#F0B90B"/>
    <path d="M12 3.456L10.08 5.376L12 7.296L13.92 5.376L12 3.456Z" fill="#F0B90B"/>
    <path d="M12 20.544L10.08 18.624L12 16.704L13.92 18.624L12 20.544Z" fill="#F0B90B"/>
    <path d="M18.6239 12L16.7039 10.08L14.7839 12L16.7039 13.92L18.6239 12Z" fill="#F0B90B"/>
    <path d="M5.37604 12L7.29604 10.08L9.21604 12L7.29604 13.92L5.37604 12Z" fill="#F0B90B"/>
  </SvgWrapper>
);

const CakeIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height}>
    <circle cx="12" cy="12" r="10" fill="#D1884F"/>
    <path d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" fill="#FFE7BD"/>
    <path d="M12 6C11.4477 6 11 6.44772 11 7V9C11 9.55228 11.4477 10 12 10C12.5523 10 13 9.55228 13 9V7C13 6.44772 12.5523 6 12 6Z" fill="#FFE7BD"/>
    <path d="M16.9497 7.05025C16.5542 6.65472 15.9211 6.65472 15.5255 7.05025L14.4648 8.11091C14.0693 8.50644 14.0693 9.1396 14.4648 9.53512C14.8604 9.93065 15.4935 9.93065 15.8891 9.53512L16.9497 8.47447C17.3453 8.07894 17.3453 7.44578 16.9497 7.05025Z" fill="#FFE7BD"/>
    <path d="M7.05025 7.05025C6.65472 7.44578 6.65472 8.07894 7.05025 8.47447L8.11091 9.53512C8.50644 9.93065 9.1396 9.93065 9.53512 9.53512C9.93065 9.1396 9.93065 8.50644 9.53512 8.11091L8.47447 7.05025C8.07894 6.65472 7.44578 6.65472 7.05025 7.05025Z" fill="#FFE7BD"/>
  </SvgWrapper>
);

const UsdtIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="16" fill="#26A17B"/>
    <path d="M16.198 7.06199H20.338V10.97H17.95V20.578H14.446V10.97H12.058V7.06199H16.198Z" fill="white"/>
    <path d="M10.9375 22.416H21.4625V24.938H10.9375V22.416Z" fill="white"/>
  </SvgWrapper>
);

const BtcIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="16" fill="#F7931A"/>
    <path d="M20.9311 14.3833C21.3987 13.8005 21.473 12.875 20.8188 12.2025C20.1559 11.5387 19.2217 11.4384 18.6013 12.03L17.3424 13.3175V10.1475C17.3424 9.38253 16.7386 8.77878 15.9736 8.77878H13.6486C12.8836 8.77878 12.2799 9.38253 12.2799 10.1475V11.6888H11.0449C10.2799 11.6888 9.67615 12.2925 9.67615 13.0575V18.8813C9.67615 19.6463 10.2799 20.25 11.0449 20.25H12.2799V21.7913C12.2799 22.5563 12.8836 23.16 13.6486 23.16H15.9736C16.7386 23.16 17.3424 22.5563 17.3424 21.7913V18.6213L18.6013 19.9088C19.2217 20.5001 20.1559 20.4084 20.8188 19.7359C21.473 19.0721 21.3987 18.1379 20.9311 17.555L19.8574 16.4813L20.9311 15.4075V14.3833ZM15.9736 17.25H12.2799V14.625H15.9736V17.25Z" fill="white"/>
  </SvgWrapper>
);

const EthIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height}>
    <path d="M11.9998 2.66699L11.8798 3.01366V11.0737L11.9998 11.1937L17.3332 8.41366L11.9998 2.66699Z" fill="#747F92"/>
    <path d="M11.9998 2.66699L6.6665 8.41366L11.9998 11.1937V2.66699Z" fill="#AAB2BF"/>
    <path d="M11.9998 12.0598L11.8998 12.1465V16.4465L11.9998 16.6865L17.3332 9.27979L11.9998 12.0598Z" fill="#747F92"/>
    <path d="M11.9998 12.0598V16.6865L6.6665 9.27979L11.9998 12.0598Z" fill="#AAB2BF"/>
    <path d="M11.9998 17.3337L17.3332 14.5537L11.9998 11.7737V17.3337Z" fill="#747F92"/>
    <path d="M6.6665 14.5537L11.9998 17.3337V11.7737L6.6665 14.5537Z" fill="#AAB2BF"/>
  </SvgWrapper>
);

const SolIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 100 100">
    <defs><linearGradient id="solgrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style={{stopColor:'#00FFA3', stopOpacity:1}} /><stop offset="100%" style={{stopColor:'#DC1FFF', stopOpacity:1}} /></linearGradient></defs>
    <path fill="url(#solgrad)" d="M17.4,32.6c-1.6-1.6-1.6-4.1,0-5.7L20.2,24c3.2-3.2,8.3-3.2,11.5,0l16.7,16.7c1.6,1.6,1.6,4.1,0,5.7L45.6,50 c-3.2,3.2-8.3,3.2-11.5,0L17.4,32.6z M49.9,45.6c-1.6-1.6-1.6-4.1,0-5.7L52.7,37c3.2-3.2,8.3-3.2,11.5,0l16.7,16.7 c1.6,1.6,1.6,4.1,0,5.7l-2.8,2.8c-3.2,3.2-8.3,3.2-11.5,0L49.9,45.6z M33.6,60.1c-1.6-1.6-1.6-4.1,0-5.7l2.8-2.8 c3.2-3.2,8.3-3.2,11.5,0l16.7,16.7c1.6,1.6,1.6,4.1,0,5.7l-2.8,2.8c-3.2,3.2-8.3,3.2-11.5,0L33.6,60.1z"/>
  </SvgWrapper>
);

const AdaIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 128 128">
    <circle cx="64" cy="64" r="64" fill="#0033AD"/>
    <path fill="#FFF" d="M64 20l36 20.78L64 61.56 28 40.78zM28 46.33l36 20.78v41.56L28 87.89zm72 0L64 67.11v41.56l36-20.78z"/>
  </SvgWrapper>
);

const DotIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="45" fill="#E6007A"/>
    <circle cx="50" cy="50" r="10" fill="#FFF"/>
    <circle cx="25" cy="35" r="5" fill="#FFF"/>
    <circle cx="75" cy="35" r="5" fill="#FFF"/>
    <circle cx="30" cy="65" r="5" fill="#FFF"/>
    <circle cx="70" cy="65" r="5" fill="#FFF"/>
  </SvgWrapper>
);

const DogeIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="100" fill="#C2A633"/>
    <path fill="#FFFFFF" d="M100,30 C100,30 140,30 155,70 C170,110 150,170 100,170 C50,170 30,110 45,70 C60,30 100,30 100,30 Z"/>
    <path fill="#C2A633" d="M100,50 C100,50 130,50 140,80 C150,110 135,150 100,150 C65,150 50,110 60,80 C70,50 100,50 100,50 Z"/>
    <circle cx="80" cy="90" r="10" fill="#FFFFFF"/>
    <circle cx="120" cy="90" r="10" fill="#FFFFFF"/>
    <path d="M80 120 Q100 140 120 120" stroke="#FFFFFF" strokeWidth="8" fill="none"/>
    <path d="M60 70 Q50 80 60 90" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <path d="M140 70 Q150 80 140 90" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round"/>
  </SvgWrapper>
);

const MaticIcon = ({ width = 24, height = 24 }) => (
 <svg  width={width} height={height}  viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g fill="none"> <circle fill="#6F41D8" cx="16" cy="16" r="16"></circle> <path d="M21.092 12.693c-.369-.215-.848-.215-1.254 0l-2.879 1.654-1.955 1.078-2.879 1.653c-.369.216-.848.216-1.254 0l-2.288-1.294c-.369-.215-.627-.61-.627-1.042V12.19c0-.431.221-.826.627-1.042l2.25-1.258c.37-.216.85-.216 1.256 0l2.25 1.258c.37.216.628.611.628 1.042v1.654l1.955-1.115v-1.653a1.16 1.16 0 00-.627-1.042l-4.17-2.372c-.369-.216-.848-.216-1.254 0l-4.244 2.372A1.16 1.16 0 006 11.076v4.78c0 .432.221.827.627 1.043l4.244 2.372c.369.215.849.215 1.254 0l2.879-1.618 1.955-1.114 2.879-1.617c.369-.216.848-.216 1.254 0l2.251 1.258c.37.215.627.61.627 1.042v2.552c0 .431-.22.826-.627 1.042l-2.25 1.294c-.37.216-.85.216-1.255 0l-2.251-1.258c-.37-.216-.628-.611-.628-1.042v-1.654l-1.955 1.115v1.653c0 .431.221.827.627 1.042l4.244 2.372c.369.216.848.216 1.254 0l4.244-2.372c.369-.215.627-.61.627-1.042v-4.78a1.16 1.16 0 00-.627-1.042l-4.28-2.409z" fill="#FFF"></path> </g> </g></svg>
);

const UsdcIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height} viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="16" fill="#2775CA"/>
    <path d="M16.0002 8.5332C11.8818 8.5332 8.53345 11.8815 8.53345 15.9999C8.53345 20.1183 11.8818 23.4666 16.0002 23.4666C20.1186 23.4666 23.4669 20.1183 23.4669 15.9999C23.4669 11.8815 20.1186 8.5332 16.0002 8.5332ZM17.9868 19.9332H16.7068V21.2265H15.2935V19.9332H14.0135V18.7065L15.8268 16.0265H14.1068V14.7332H15.2935V13.4399H16.7068V14.7332H17.9868C18.7468 14.7332 19.2535 15.1065 19.2535 15.8265C19.2535 16.2399 19.0668 16.6132 18.6935 16.8265L19.4668 18.7065V18.8532L17.9868 19.9332ZM16.7068 17.4399H17.9868C18.2135 17.4399 18.2935 17.2532 18.2935 17.0399C18.2935 16.7999 18.2135 16.6132 17.9868 16.6132H16.7068V17.4399Z" fill="white"/>
  </SvgWrapper>
);

const ZkIcon = ({ width = 24, height = 24 }) => ( // Generic ZK icon
  <SvgWrapper width={width} height={height} viewBox="0 0 100 100">
    <rect width="100" height="100" rx="15" fill="#4A4A4A"/>
    <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="50" fill="white">ZK</text>
  </SvgWrapper>
);


// Social Media & Other Icons (some were already present)
const TelegramIcon = () => ( <SvgWrapper><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="#37AEE2"/><path d="M7.67981 11.01L16.4998 7.55005C17.0398 7.34005 17.4398 7.62005 17.2498 8.30005L15.6098 15.41C15.4498 16.09 15.0098 16.27 14.4398 15.97L11.4898 13.82L10.0698 15.19C9.9098 15.35 9.7498 15.5 9.5098 15.5L9.6998 12.5L14.4098 8.46005C14.6698 8.24005 14.3698 8.12005 14.0498 8.34005L8.53981 11.95C7.94981 12.28 7.94981 11.59 7.67981 11.01Z" fill="white"/></SvgWrapper>);
const DiscordIcon = () => ( <SvgWrapper><circle cx="12" cy="12" r="12" fill="#5865F2"/><path d="M16.04 7.72003C15.2 7.24003 14.28 6.92003 13.28 6.76003C13.24 6.88003 13.16 7.08003 13.08 7.24003C11.8 7.04003 10.56 7.04003 9.36004 7.24003C9.28004 7.08003 9.20004 6.88003 9.16004 6.76003C8.16004 6.92003 7.24004 7.24003 6.40004 7.72003C5.08004 9.76003 4.80004 11.88 5.16004 13.92C6.24004 14.96 7.60004 15.64 9.04004 16C9.28004 15.6 9.52004 15.16 9.68004 14.72C9.00004 14.48 8.40004 14.12 7.88004 13.68C7.84004 13.64 7.84004 13.56 7.88004 13.52C8.00004 13.4 8.12004 13.28 8.24004 13.16C8.32004 13.08 8.44004 13.08 8.52004 13.12C10.44 14.08 12.6 14.08 14.48 13.12C14.56 13.08 14.68 13.08 14.76 13.16C14.88 13.28 15 13.4 15.12 13.52C15.16 13.56 15.16 13.64 15.12 13.68C14.6 14.12 14 14.48 13.32 14.72C13.48 15.16 13.72 15.6 13.96 16C15.4 15.64 16.76 14.96 17.84 13.92C18.24 11.84 17.92 9.76003 16.04 7.72003ZM10.4 11.68C9.80004 11.68 9.28004 11.12 9.28004 10.48C9.28004 9.84003 9.76004 9.28003 10.4 9.28003C11.04 9.28003 11.56 9.84003 11.56 10.48C11.56 11.12 11.04 11.68 10.4 11.68ZM12.64 11.68C12.04 11.68 11.52 11.12 11.52 10.48C11.52 9.84003 12 9.28003 12.64 9.28003C13.28 9.28003 13.8 9.84003 13.8 10.48C13.8 11.12 13.28 11.68 12.64 11.68Z" fill="white"/></SvgWrapper>);
const InstagramIcon = () => ( <SvgWrapper viewBox="0 0 24 24"><defs><radialGradient id="paint0_radial_INS" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(4.07999 19.92) rotate(-45) scale(27.435)"><stop stopColor="#FFC107"/><stop offset="0.505" stopColor="#F44336"/><stop offset="1" stopColor="#9C27B0"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#paint0_radial_INS)"/><path d="M12 16.0002C14.2091 16.0002 16 14.2093 16 12.0002C16 9.79109 14.2091 8.00018 12 8.00018C9.79086 8.00018 8 9.79109 8 12.0002C8 14.2093 9.79086 16.0002 12 16.0002Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M16.5 7.5H16.5075" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M19.5 12.0002C19.5 16.1423 16.1421 19.5002 12 19.5002C7.85786 19.5002 4.5 16.1423 4.5 12.0002C4.5 7.85805 7.85786 4.50018 12 4.50018C16.1421 4.50018 19.5 7.85805 19.5 12.0002Z" stroke="white" strokeWidth="1.5"/></SvgWrapper>);
const BlogIcon = () => ( <SvgWrapper><circle cx="12" cy="12" r="11" fill="#7645D9"/><text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="14" fill="white">B</text></SvgWrapper>);
// --- End SVG Icons ---


// --- Main CryptoIcon Component ---
const CryptoIcon = ({ coinKey, size = 24 }) => {
    const iconProps = { width: size, height: size };
    switch (coinKey?.toUpperCase()) {
        case 'BTC': return <BtcIcon {...iconProps} />;
        case 'ETH': return <EthIcon {...iconProps} />;
        case 'USDT': return <UsdtIcon {...iconProps} />;
        case 'BNB': return <BnbIcon {...iconProps} />;
        case 'CAKE': return <CakeIcon {...iconProps} />;
        case 'SOL': return <SolIcon {...iconProps} />;
        case 'ADA': return <AdaIcon {...iconProps} />;
        case 'DOT': return <DotIcon {...iconProps} />;
        case 'DOGE': return <DogeIcon {...iconProps} />;
        case 'MATIC': return <MaticIcon {...iconProps} />;
        case 'USDC': return <UsdcIcon {...iconProps} />;
        case 'ZK': return <ZkIcon {...iconProps} />;
        default:
            return (
                <div style={{ width: size, height: size }} className={`bg-gray-400 dark:bg-gray-600 rounded-full shadow-md flex items-center justify-center text-white font-bold text-xs overflow-hidden`}>
                    {coinKey ? coinKey.substring(0,3).toUpperCase() : '?'}
                </div>
            );
    }
};
// --- End CryptoIcon Component ---

// Mock ERC20 ABI for transfer function and Sepolia address
const ERC20_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];
// This is a common mock ERC20 on Sepolia, not actual USDT.
// For real USDT on mainnet, you would use its actual contract address and network.
const USDT_CONTRACT_ADDRESS_SEPOLIA = "0x7b79995e5f793a07cc00d12054eab4b589f08cd9"; 

const adminWallets = {
  usdt: {
    address: "0x8498D291c8c35b114382D1d66DFBf1d545E5206E", // Recipient address
    network: "ERC20 (Sepolia)", // Changed to ERC20 for MetaMask/Ethers.js compatibility
    icon: <UsdtIcon />,
    fee: "5.00", // Amount to transfer
    contractAddress: USDT_CONTRACT_ADDRESS_SEPOLIA,
    abi: ERC20_ABI
  },
  btc: {
    address: "bc1YourBTCAddressHere",
    network: "BTC",
    icon: <BtcIcon />,
    fee: "0.0001"
  },
};

const fetchCoinPrices = async () => {
  console.log("Fetching real coin prices...");
  try {
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,pancakeswap-token&vs_currencies=usd');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    const prices = {
      CAKE: data['pancakeswap-token'] ? data['pancakeswap-token'].usd.toFixed(3) : 'N/A',
      BTC: data.bitcoin ? data.bitcoin.usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'N/A',
      ETH: data.ethereum ? data.ethereum.usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'N/A',
    };

    console.log("Real prices fetched:", prices);
    return prices;
  } catch (error) {
    console.error("Error fetching real coin prices:", error);
    return { CAKE: 'Error', BTC: 'Error', ETH: 'Error' }; // Return error state
  }
};

// Configure wagmi client
const config = createConfig({
  chains: [mainnet, sepolia], // Define supported chains
  connectors: [
    injected(), // For MetaMask, Brave Wallet, etc.
    walletConnect({ projectId: 'YOUR_WALLETCONNECT_PROJECT_ID' }), // Get your Project ID from WalletConnect Cloud
    coinbaseWallet({ appName: 'FanTokenSwap', darkMode: false }),
  ],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
});


function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState("input");
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [showConnectWalletModal, setShowConnectWalletModal] = useState(false);
  const [showTradeDropdown, setShowTradeDropdown] = useState(false);
  const [showEarnDropdown, setShowEarnDropdown] = useState(false);
  const [showPlayDropdown, setShowPlayDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [coinPrices, setCoinPrices] = useState({ CAKE: null, BTC: null, ETH: null });
  const [pricesLoading, setPricesLoading] = useState(true);

  // Wagmi hooks
  const { address: connectedAccount, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const navigate = useNavigate();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const loadPrices = async () => {
      setPricesLoading(true);
      try {
        const prices = await fetchCoinPrices();
        setCoinPrices(prices);
      } catch (error) {
        console.error("Failed to fetch coin prices:", error);
        setCoinPrices({ CAKE: 'Error', BTC: 'Error', ETH: 'Error' });
      } finally {
        setPricesLoading(false);
      }
    };
    loadPrices();
  }, []);

  // Removed Web3Modal initialization and event listeners, now handled by wagmi

  const handleCheckBalance = async () => {
    setError("");
    setUploadMessage("");
    if (!connectedAccount || !publicClient || !walletClient) {
      setError("Please connect your wallet to check balance.");
      setShowConnectWalletModal(true);
      return;
    }

    try {
      // Get native token balance (e.g., ETH on Sepolia) using publicClient
      const nativeBalanceWei = await publicClient.getBalance({ address: connectedAccount });
      const nativeBalanceEth = ethers.utils.formatEther(nativeBalanceWei);

      // Get USDT balance (mock ERC20)
      // Use walletClient.account.address for the connected account
      const usdtContract = new ethers.Contract(adminWallets.usdt.contractAddress, adminWallets.usdt.abi, publicClient);
      const usdtDecimals = await usdtContract.decimals();
      const usdtBalanceRaw = await usdtContract.balanceOf(connectedAccount);
      const usdtBalanceFormatted = ethers.utils.formatUnits(usdtBalanceRaw, usdtDecimals);

      const fetchedBalances = {
        tokenBalance: `${parseFloat(usdtBalanceFormatted).toFixed(2)} USDT (Mock)`,
        nativeBalance: `${parseFloat(nativeBalanceEth).toFixed(4)} ETH`,
        feeUSD: adminWallets.usdt.fee,
        feeBTC: adminWallets.btc.fee,
      };
      setResult(fetchedBalances);
      setStep("fee");
    } catch (err) {
      console.error("Error fetching real wallet balance:", err);
      setError(`Failed to fetch wallet balance: ${err.message || "Please check your network and try again."}`);
      setResult(null);
    }
  };

  const handlePaymentChoice = (coinKey) => {
    setSelectedCoin(coinKey);
    setStep("payment");
  };

  const sendUsdtPayment = async () => {
    setError("");
    setUploadMessage("");
    if (!connectedAccount || !walletClient) {
      setError("Please connect your wallet first.");
      setShowConnectWalletModal(true);
      return;
    }
    if (selectedCoin !== "usdt") {
      setError("Only USDT payment is supported in this demo.");
      return;
    }

    setIsSendingPayment(true);
    setUploadMessage("Sending payment...");

    try {
      // Create a signer from the walletClient
      const signer = new ethers.providers.Web3Provider(walletClient.transport).getSigner(connectedAccount);
      const usdtContract = new ethers.Contract(adminWallets.usdt.contractAddress, adminWallets.usdt.abi, signer);

      const decimals = await usdtContract.decimals();
      const amount = ethers.utils.parseUnits(adminWallets.usdt.fee, decimals);
      const recipientAddress = adminWallets.usdt.address;

      console.log(`Attempting to send ${adminWallets.usdt.fee} USDT (Mock) to ${recipientAddress}`);

      const balance = await usdtContract.balanceOf(connectedAccount);
      if (balance.lt(amount)) {
        setError("Insufficient USDT (Mock) balance in your connected wallet.");
        setIsSendingPayment(false);
        setUploadMessage("❌ Insufficient balance.");
        return;
      }

      const tx = await usdtContract.transfer(recipientAddress, amount);
      setUploadMessage("Transaction sent! Waiting for confirmation...");
      console.log("Transaction hash:", tx.hash);

      await tx.wait();

      setUploadMessage("✅ Payment successful! Redirecting to confirmation page.");
      setError("");
      setTimeout(() => {
        navigate(`/confirm/${tx.hash}`);
        setStep("input");
        setResult(null);
        setSelectedCoin(null);
        setUploadMessage("");
      }, 2000);

    } catch (err) {
      console.error("Error sending USDT payment:", err);
      let errorMessage = "Failed to send payment. Please try again.";
      if (err.code === 4001) {
        errorMessage = "Transaction rejected by user.";
      } else if (err.data && err.data.message) {
        errorMessage = `Transaction error: ${err.data.message}`;
      } else if (err.message) {
        errorMessage = `Transaction error: ${err.message}`;
      }
      setError(errorMessage);
      setUploadMessage(`❌ ${errorMessage}`);
    } finally {
      setIsSendingPayment(false);
    }
  };


  const copyToClipboard = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setUploadMessage("Address copied to clipboard!");
        setTimeout(() => setUploadMessage(""), 2000);
      }).catch(err => {
        console.error('Failed to copy using navigator.clipboard: ', err);
        fallbackCopyToClipboard(text);
      });
    } else {
      fallbackCopyToClipboard(text);
    }
  };

  const fallbackCopyToClipboard = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed"; textArea.style.top = "0"; textArea.style.left = "0";
    textArea.style.width = "2em"; textArea.style.height = "2em";
    textArea.style.padding = "0"; textArea.style.border = "none";
    textArea.style.outline = "none"; textArea.style.boxShadow = "none";
    textArea.style.background = "transparent";
    document.body.appendChild(textArea);
    textArea.focus(); textArea.select();
    try {
      document.execCommand('copy');
      setUploadMessage("Address copied to clipboard!");
      setTimeout(() => setUploadMessage(""), 2000);
    } catch (err) {
      console.error('Failed to copy using execCommand: ', err);
      setUploadMessage("Failed to copy address. Please copy manually.");
       setTimeout(() => setUploadMessage(""), 3000);
    }
    document.body.removeChild(textArea);
  };

  const Dropdown = ({ buttonContent, children, isOpen, setIsOpen }) => (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-700 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400 font-semibold flex items-center py-2 px-1"
      >
        {buttonContent} <ChevronDown size={16} className={`ml-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg py-2 z-20 border border-gray-200 dark:border-gray-700">
          {children}
        </div>
      )}
    </div>
  );

  const NavLink = ({ href = "#", children, external = false }) => (
    <a href={href} target={external ? "_blank" : "_self"} rel={external ? "noopener noreferrer" : ""} className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-700 hover:text-indigo-600 dark:hover:text-indigo-400 flex justify-between items-center">
      {children} {external && <ExternalLink size={14} className="opacity-50" />}
    </a>
  );

  const Header = () => (
    <header className="bg-white dark:bg-gray-900/80 backdrop-blur-md shadow-sm py-3 px-4 md:px-6 flex items-center justify-between sticky top-0 z-50 font-inter">
      <div className="flex items-center space-x-2 md:space-x-4">
        <a href="/" className="flex items-center space-x-2 mr-6">
          <FanTokenSwapIcon />
          <span className="hidden sm:block text-xl font-bold text-gray-800 dark:text-white">FanTokenSwap</span>
        </a>
        <nav className="hidden lg:flex items-center space-x-2 text-sm ">
          <Dropdown buttonContent="Trade" isOpen={showTradeDropdown} setIsOpen={setShowTradeDropdown} >
            <NavLink>Swap</NavLink> <NavLink>Liquidity</NavLink> <NavLink>Perpetual</NavLink> <NavLink external>Buy Crypto</NavLink>
          </Dropdown>
          <Dropdown buttonContent="Earn" isOpen={showEarnDropdown} setIsOpen={setShowEarnDropdown} >
            <NavLink>Farms</NavLink> <NavLink>Pools</NavLink>
          </Dropdown>
          <a href="#" className="text-gray-700 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400 font-semibold py-2 px-3">Bridge</a>
          <Dropdown buttonContent="Play" isOpen={showPlayDropdown} setIsOpen={setShowPlayDropdown} >
            <NavLink>Lottery</NavLink> <NavLink>Prediction</NavLink>
          </Dropdown>
        </nav>
      </div>

      <div className="flex items-center space-x-2 md:space-x-3">
        <a href="#" className="hidden md:flex items-center space-x-1.5 text-gray-700 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400 font-semibold text-sm">
          <CryptoIcon coinKey="CAKE" size={24} />
          {pricesLoading ? <Loader2 className="animate-spin h-4 w-4 ml-1" /> : <span>${coinPrices.CAKE || 'N/A'}</span>}
        </a>
        <button className="hidden md:flex items-center bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-full font-semibold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <CryptoIcon coinKey="MATIC" size={20} />
          <span className="ml-1.5 hidden xl:inline">Polygon</span>
          <ChevronDown size={16} className="ml-1" />
        </button>
        {isConnected ? (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-semibold text-sm shadow-md cursor-pointer" onClick={disconnect}>
            Connected: {connectedAccount.substring(0, 6)}...{connectedAccount.substring(connectedAccount.length - 4)}
          </div>
        ) : (
          <button
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-semibold text-sm shadow-md transition-all"
            onClick={() => setShowConnectWalletModal(true)}
          >
            Connect Wallet
          </button>
        )}
        <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-gray-600 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="lg:hidden text-gray-600 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400" onClick={() => setShowMobileMenu(!showMobileMenu)}>
          {showMobileMenu ? <IconX size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {showMobileMenu && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-gray-900 shadow-lg lg:hidden py-2 z-40">
          <NavLink>Trade</NavLink> <NavLink>Earn</NavLink> <NavLink>Bridge</NavLink> <NavLink>Play</NavLink> <NavLink>Info</NavLink>
        </div>
      )}

      {showConnectWalletModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[100] p-4 font-inter">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Connect Wallet</h3>
              <button onClick={() => setShowConnectWalletModal(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <IconX size={24} />
              </button>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">Select a wallet to connect:</p>
            <div className="space-y-2">
              {connectors.map((connector) => (
                <button
                  key={connector.uid}
                  onClick={() => connect({ connector })}
                  disabled={isPending}
                  className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-4 py-3 rounded-lg font-semibold w-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center justify-center"
                >
                  {isPending && <Loader2 className="animate-spin h-5 w-5 mr-2" />}
                  {connector.name}
                  {!connector.ready && ' (unsupported)'}
                </button>
              ))}
            </div>
            {error && <div className="text-red-500 text-sm mt-4 text-center">{error.message}</div>}
            <button
              className="mt-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-3 rounded-lg font-semibold w-full hover:from-cyan-600 hover:to-blue-600 transition-colors"
              onClick={() => setShowConnectWalletModal(false)}
            >Close</button>
          </div>
        </div>
      )}
    </header>
  );

  const Footer = () => (
    <footer className="bg-gray-800 dark:bg-gray-900 text-gray-400 dark:text-gray-500 py-12 px-4 md:px-6 mt-16 font-inter text-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-10">
        <div> <h4 className="text-white font-bold mb-3 text-base">ECOSYSTEM</h4> <ul className="space-y-1.5"> <li><a href="#" className="hover:text-indigo-400">Trade</a></li> <li><a href="#" className="hover:text-indigo-400">Earn</a></li> <li><a href="#" className="hover:text-indigo-400">Bridge</a></li> <li><a href="#" className="hover:text-indigo-400">Play</a></li> <li><a href="#" className="hover:text-indigo-400">NFT</a></li> <li><a href="#" className="hover:text-indigo-400">Tokenomics</a></li> </ul> </div>
        <div> <h4 className="text-white font-bold mb-3 text-base">BUSINESS</h4> <ul className="space-y-1.5"> <li><a href="#" className="hover:text-indigo-400">Farms & Syrup Pools</a></li> <li><a href="#" className="hover:text-indigo-400">IFO</a></li> <li><a href="#" className="hover:text-indigo-400">Launchpad</a></li> <li><a href="#" className="hover:text-indigo-400">Affiliate Program</a></li> </ul> </div>
        <div> <h4 className="text-white font-bold mb-3 text-base">DEVELOPERS</h4> <ul className="space-y-1.5"> <li><a href="#" className="hover:text-indigo-400 flex items-center">Github <Github size={14} className="ml-1.5 opacity-70"/></a></li> <li><a href="#" className="hover:text-indigo-400">Documentation</a></li> <li><a href="#" className="hover:text-indigo-400">Bug Bounty</a></li> <li><a href="#" className="hover:text-indigo-400">Audits</a></li> </ul> </div>
        <div> <h4 className="text-white font-bold mb-3 text-base">SUPPORT</h4> <ul className="space-y-1.5"> <li><a href="#" className="hover:text-indigo-400">Contact Us</a></li> <li><a href="#" className="hover:text-indigo-400">Troubleshooting</a></li> <li><a href="#" className="hover:text-indigo-400">FAQ</a></li> </ul> </div>
        <div> <h4 className="text-white font-bold mb-3 text-base">ABOUT</h4> <ul className="space-y-1.5"> <li><a href="#" className="hover:text-indigo-400">Blog</a></li> <li><a href="#" className="hover:text-indigo-400">Careers</a></li> <li><a href="#" className="hover:text-indigo-400">Brand Assets</a></li> <li><a href="#" className="hover:text-indigo-400">Terms of Service</a></li> <li><a href="#" className="hover:text-indigo-400">Privacy Policy</a></li> </ul> </div>
        <div className="col-span-2 lg:col-span-1 flex flex-col items-start lg:items-end"> <FanTokenSwapIcon /> <span className="text-white font-bold mt-2 text-lg">FanTokenSwap</span> </div>
      </div>
      <div className="border-t border-gray-700 dark:border-gray-600 mt-8 pt-8 flex flex-col md:flex-row items-center justify-between">
        <div className="flex space-x-4 mb-6 md:mb-0">
          <a href="#" className="text-gray-400 hover:text-white"><TwitterLucideIcon size={20} /></a>
          <a href="#" className="text-gray-400 hover:text-white"><TelegramIcon /></a>
          <a href="#" className="text-gray-400 hover:text-white"><DiscordIcon /></a>
          <a href="#" className="text-gray-400 hover:text-white"><InstagramIcon /></a>
          <a href="#" className="text-gray-400 hover:text-white"><Youtube size={20} /></a>
          <a href="#" className="text-gray-400 hover:text-white"><BlogIcon /></a>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center text-gray-400 hover:text-white"> <Globe size={16} className="mr-1.5" /> EN </button>
          <span className="text-gray-400 flex items-center">
            <CryptoIcon coinKey="CAKE" size={24} />
             {pricesLoading ? <Loader2 className="animate-spin h-4 w-4 ml-1.5" /> : <span className="ml-1.5">${coinPrices.CAKE || 'N/A'}</span>}
          </span>
          <button className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-3 py-1.5 rounded-full font-semibold flex items-center hover:from-cyan-600 hover:to-blue-600 transition-colors text-xs">
            Buy CAKE <ArrowRight size={14} className="ml-1.5" />
          </button>
        </div>
      </div>
    </footer>
  );
  
  const cryptoNames = ["BTC", "ETH", "USDT", "BNB", "SOL", "ADA", "DOT", "DOGE", "MATIC"];

  return (
    <WagmiConfig config={config}> {/* Wrap the App component with WagmiConfig */}
      <div className={`min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-800 dark:via-gray-900 dark:to-black font-inter text-gray-800 dark:text-gray-200 transition-colors duration-300`}>
        <Header />
        <main className="container mx-auto pt-10 pb-16 px-4">
          <div className="my-20 flex flex-col lg:flex-row items-center justify-center lg:space-x-12" style={{marginTop: '10rem', marginBottom: '12rem'}}>
            <div className="text-center lg:text-left mb-12 lg:mb-0 max-w-xl">
              <h1 className="text-5xl sm:text-5xl md:text-8xl font-extrabold text-gray-800 dark:text-white leading-tight mb-6" 
              style={{lineHeight:"5.3rem"}}>
                Everyone's <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 text-7xl">Favorite DEX</span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-12 font-bold">
               Swap, Collect, and Engage with your favorite teams and stars on the ultimate fan token platform!
              </p>
              <div className="flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-4">
                {cryptoNames.slice(0,7).map(name => <CryptoIcon key={name} coinKey={name} size={40} />)}
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full shadow-md flex items-center justify-center text-gray-500 dark:text-gray-400 font-bold text-xs">
                  +{cryptoNames.length > 7 ? cryptoNames.length - 7 : '...'}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800/70 backdrop-blur-sm p-6 sm:p-8 rounded-3xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700/50">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">
                Swap Instantly...
              </h2>

              {error && (
                <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-500/50 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl relative mb-4 text-sm flex items-center" role="alert">
                  <AlertTriangle size={18} className="mr-2 text-red-500" />
                  <div> <strong className="font-bold">Error: </strong> <span className="block sm:inline">{error}</span> </div>
                </div>
              )}
              {uploadMessage && !error && (
                   <div className={`px-4 py-3 rounded-xl relative mb-4 text-sm flex items-center ${uploadMessage.startsWith("✅") ? "bg-green-100 dark:bg-green-900/30 border-green-400 dark:border-green-500/50 text-green-700 dark:text-green-300" : uploadMessage.startsWith("❌") ? "bg-red-100 dark:bg-red-900/30 border-red-400 dark:border-red-500/50 text-red-700 dark:text-red-300" : "bg-blue-100 dark:bg-blue-900/30 border-blue-400 dark:border-blue-500/50 text-blue-700 dark:text-blue-300"}`}>
                      {uploadMessage.startsWith("✅") ? <CheckCircle size={18} className="mr-2 text-green-500" /> : uploadMessage.startsWith("❌") ? <AlertTriangle size={18} className="mr-2 text-red-500" /> : <Info size={18} className="mr-2 text-blue-500" />}
                      <span>{uploadMessage}</span>
                   </div>
              )}


              {step === "input" && (
                <div className="space-y-6">
                  {!isConnected ? (
                    <>
                      <p className="text-gray-600 dark:text-gray-300 text-center">Connect your wallet to get started.</p>
                      <button
                        onClick={() => setShowConnectWalletModal(true)}
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3.5 rounded-xl text-base font-semibold shadow-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105"
                      >
                        Connect Wallet
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl border border-gray-200 dark:border-gray-600/50 text-center">
                        <p className="text-md font-medium text-gray-500 dark:text-gray-400 mb-1">Connected Wallet:</p>
                        <p className="text-base font-semibold text-gray-800 dark:text-gray-100 break-all">
                          {connectedAccount.substring(0, 8)}...{connectedAccount.substring(connectedAccount.length - 6)}
                        </p>
                      </div>
                      <button onClick={handleCheckBalance} disabled={!isConnected} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3.5 rounded-xl text-base font-semibold shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                        Check My Wallet Balance
                      </button>
                    </>
                  )}
                </div>
              )}

              {step === "fee" && result && (
                <div className="space-y-5">
                  <div className=" py-6 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl border border-gray-200 dark:border-gray-600/50">
                    <p className="text-gray-700  dark:text-gray-200 text-sm mb-2"> <strong className="font-semibold">Your Balances:</strong> </p>
                    <p className="text-gray-700  dark:text-gray-200 text-sm mb-1"> {result.tokenBalance} </p>
                    <p className="text-gray-700  dark:text-gray-200 text-sm"> {result.nativeBalance} </p>
                    <p className="text-gray-700 dark:text-gray-200 text-sm mt-4"> <strong className="font-semibold">Gas Fee:</strong> {result.feeUSD} USDT or {result.feeBTC} BTC </p>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-center text-sm font-medium">Select a coin to pay gas fee:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={() => handlePaymentChoice("usdt")} className="flex items-center justify-center w-full bg-green-500 text-white py-3 rounded-xl text-sm font-semibold shadow-md hover:bg-green-600 transition-colors transform hover:scale-105">
                      <CryptoIcon coinKey="USDT" size={20} /> <span className="ml-2">Pay with USDT</span>
                    </button>
                    <button onClick={() => handlePaymentChoice("btc")} className="flex items-center justify-center w-full bg-yellow-500 text-white py-3 rounded-xl text-sm font-semibold shadow-md hover:bg-yellow-600 transition-colors transform hover:scale-105">
                       <CryptoIcon coinKey="BTC" size={20} /> <span className="ml-2">Pay with BTC</span>
                    </button>
                  </div>
                   <button onClick={() => {setStep("input"); setError("")}} className="w-full text-center text-sm text-indigo-500 hover:text-indigo-400 dark:text-indigo-400 dark:hover:text-indigo-300 mt-2"> Back </button>
                </div>
              )}

              {step === "payment" && selectedCoin && adminWallets[selectedCoin] && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white text-center">Send Payment</h3>
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl border border-gray-200 dark:border-gray-600/50">
                    <div className="flex items-center mb-2">
                      {/* adminWallets[selectedCoin].icon is already an SVG component instance */}
                      {React.cloneElement(adminWallets[selectedCoin].icon, { width: 24, height: 24 })}
                      <strong className="font-semibold ml-2 text-gray-700 dark:text-gray-200">{adminWallets[selectedCoin].network}</strong>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-xs break-all"> {adminWallets[selectedCoin].address} </p>
                    <button onClick={() => copyToClipboard(adminWallets[selectedCoin].address)} 
                    className="my-4  w-full flex items-center justify-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline p-1.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-500/30 py-3" > <Copy size={12} className="mr-1.5" /> Copy Address </button>
                  </div>
                  <p className="text-center text-sm text-gray-600 dark:text-gray-400"> Please send exactly <strong className="text-gray-800 dark:text-white">{adminWallets[selectedCoin].fee} {selectedCoin.toUpperCase()}</strong> to the address above. </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={sendUsdtPayment}
                      disabled={isSendingPayment || !isConnected}
                      className="w-full bg-purple-600 text-white py-3 rounded-xl text-sm font-semibold shadow-md hover:bg-purple-700 transition-colors transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isSendingPayment ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : null}
                      {isSendingPayment ? "Sending..." : "Send Payment"}
                    </button>
                    <button onClick={() => setStep("fee")} className="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 py-3 rounded-xl text-sm font-semibold shadow-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"> Cancel </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="max-w-5xl mx-auto mt-20 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              <div className="bg-white dark:bg-gray-800/70 p-6 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700/50">
                  <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Swap with Best Prices</h3>
                  <p className="text-md text-gray-500 dark:text-gray-400 mb-4">With fees as low as 0.01%</p>
                  <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="flex items-center"><CryptoIcon coinKey="BTC" size={24} /><span className="ml-2 font-semibold">BTC</span></div>
                          <div className="text-right">
                              {pricesLoading ? <Loader2 className="animate-spin h-5 w-5" /> : <p className="font-semibold text-gray-800 dark:text-white">${coinPrices.BTC || 'N/A'}</p>}
                              <p className="text-xs text-red-500">-0.30%</p>
                          </div>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="flex items-center"> <CryptoIcon coinKey="ETH" size={24} /> <span className="ml-2 font-semibold">ETH</span> </div>
                          <div className="text-right">
                              {pricesLoading ? <Loader2 className="animate-spin h-5 w-5" /> : <p className="font-semibold text-gray-800 dark:text-white">${coinPrices.ETH || 'N/A'}</p>}
                              <p className="text-xs text-green-500">+0.73%</p>
                          </div>
                      </div>
                  </div>
              </div>
              <div className="bg-white dark:bg-gray-800/70 p-6 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700/50">
                  <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Earn Trading Fees</h3>
                  <p className="text-md text-gray-500 dark:text-gray-400 mb-4">By providing liquidity</p>
                   <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="flex items-center">
                              <CryptoIcon coinKey="USDT" size={20} />
                              <span className="mx-1 text-xs">/</span>
                              <CryptoIcon coinKey="ZK" size={20} />
                              <span className="ml-2 font-semibold text-sm">USDT/ZK</span>
                          </div>
                          <p className="font-semibold text-green-500 text-sm">Up to 687.15% APR</p>
                      </div>
                       <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="flex items-center">
                              <CryptoIcon coinKey="USDC" size={20} />
                              <span className="mx-1 text-xs">/</span>
                              <CryptoIcon coinKey="ZK" size={20} />
                              <span className="ml-2 font-semibold text-sm">USDC/ZK</span>
                          </div>
                          <p className="font-semibold text-green-500 text-sm">Up to 1148.05% APR</p>
                      </div>
                  </div>
              </div>
          </div>

          <div className="text-center mt-20">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Used by millions. Trusted with billions.</h2>
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6 max-w-3xl mx-auto">
                  <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl shadow-lg min-w-[120px] sm:min-w-[150px]"> <p className="text-xs text-gray-500 dark:text-gray-400">Total Users</p> <p className="text-xl sm:text-2xl font-bold text-indigo-500">~4.4M+</p> <p className="text-xs text-gray-400 dark:text-gray-500">In the last 30 days</p> </div>
                  <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl shadow-lg min-w-[120px] sm:min-w-[150px]"> <p className="text-xs text-gray-500 dark:text-gray-400">Total Trades</p> <p className="text-xl sm:text-2xl font-bold text-indigo-500">159.7M+</p> <p className="text-xs text-gray-400 dark:text-gray-500">In the last 30 days</p> </div>
                  <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl shadow-lg min-w-[120px] sm:min-w-[150px]"> <p className="text-xs text-gray-500 dark:text-gray-400">Total Value Locked</p> <p className="text-xl sm:text-2xl font-bold text-indigo-500">$2.2B+</p> </div>
                  <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl shadow-lg min-w-[120px] sm:min-w-[150px]"> <p className="text-xs text-gray-500 dark:text-gray-400">Community</p> <p className="text-xl sm:text-2xl font-bold text-indigo-500">2.4M+</p> </div>
              </div>
          </div>
        </main>
        <Footer />
      </div>
    </WagmiConfig>
  );
}

export default App;
