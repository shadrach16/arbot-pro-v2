import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from 'react-router-dom';
import {
  ChevronDown,
  Copy,
  ArrowRight,
  Info,
  Github,
  Globe,
  Moon,
  Sun,
  Twitter as TwitterLucideIcon,
  Youtube,
  ExternalLink,
  Menu,
  X as IconX,
  UploadCloud,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Clock,
  Zap,
  ShieldCheck,
  XCircle,
  ArrowLeft
} from "lucide-react";

// --- SVG Icons ---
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

const CakeIcon = ({ width = 24, height = 24 }) => (
  <SvgWrapper width={width} height={height}>
    <circle cx="12" cy="12" r="10" fill="#D1884F"/>
    <path d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 2 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" fill="#FFE7BD"/>
    <path d="M12 6C11.4477 6 11 6.44772 11 7V9C11 9.55228 11.4477 10 12 10C12.5523 10 13 9.55228 13 9V7C13 6.44772 12.5523 6 12 6Z" fill="#FFE7BD"/>
    <path d="M16.9497 7.05025C16.5542 6.65472 15.9211 6.65472 15.5255 7.05025L14.4648 8.11091C14.0693 8.50644 14.0693 9.1396 14.4648 9.53512C14.8604 9.93065 15.4935 9.93065 15.8891 9.53512L16.9497 8.47447C17.3453 8.07894 17.3453 7.44578 16.9497 7.05025Z" fill="#FFE7BD"/>
    <path d="M7.05025 7.05025C6.65472 7.44578 6.65472 8.07894 7.05025 8.47447L8.11091 9.53512C8.50644 9.93065 9.1396 9.93065 8.50644 9.53512 8.11091L8.47447 7.05025C8.07894 6.65472 7.44578 6.65472 7.05025 7.05025Z" fill="#FFE7BD"/>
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

const CryptoIcon = ({ coinKey, size = 24 }) => {
    const iconProps = { width: size, height: size };
    switch (coinKey?.toUpperCase()) {
        case 'CAKE': return <CakeIcon {...iconProps} />;
        case 'BNB': return <BnbIcon {...iconProps} />;
        case 'ETH': return <EthIcon {...iconProps} />;
        default:
            return (
                <div style={{ width: size, height: size }} className={`bg-gray-400 dark:bg-gray-600 rounded-full shadow-md flex items-center justify-center text-white font-bold text-xs overflow-hidden`}>
                    {coinKey ? coinKey.substring(0,3).toUpperCase() : '?'}
                </div>
            );
    }
};

const TelegramIcon = () => ( <SvgWrapper><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="#37AEE2"/><path d="M7.67981 11.01L16.4998 7.55005C17.0398 7.34005 17.4398 7.62005 17.2498 8.30005L15.6098 15.41C15.4498 16.09 15.0098 16.27 14.4398 15.97L11.4898 13.82L10.0698 15.19C9.9098 15.35 9.7498 15.5 9.5098 15.5L9.6998 12.5L14.4098 8.46005C14.6698 8.24005 14.3698 8.12005 14.0498 8.34005L8.53981 11.95C7.94981 12.28 7.94981 11.59 7.67981 11.01Z" fill="white"/></SvgWrapper>);
const DiscordIcon = () => ( <SvgWrapper><circle cx="12" cy="12" r="12" fill="#5865F2"/><path d="M16.04 7.72003C15.2 7.24003 14.28 6.92003 13.28 6.76003C13.24 6.88003 13.16 7.08003 13.08 7.24003C11.8 7.04003 10.56 7.04003 9.36004 7.24003C9.28004 7.08003 9.20004 6.88003 9.16004 6.76003C8.16004 6.92003 7.24004 7.24003 6.40004 7.72003C5.08004 9.76003 4.80004 11.88 5.16004 13.92C6.24004 14.96 7.60004 15.64 9.04004 16C9.28004 15.6 9.52004 15.16 9.68004 14.72C9.00004 14.48 8.40004 14.12 7.88004 13.68C7.84004 13.64 7.84004 13.56 7.88004 13.52C8.00004 13.4 8.12004 13.28 8.24004 13.16C8.32004 13.08 8.44004 13.08 8.52004 13.12C10.44 14.08 12.6 14.08 14.48 13.12C14.56 13.08 14.68 13.08 14.76 13.16C14.88 13.28 15 13.4 15.12 13.52C15.16 13.56 15.16 13.64 15.12 13.68C14.6 14.12 14 14.48 13.32 14.72C13.48 15.16 13.72 15.6 13.96 16C15.4 15.64 16.76 14.96 17.84 13.92C18.24 11.84 17.92 9.76003 16.04 7.72003ZM10.4 11.68C9.80004 11.68 9.28004 11.12 9.28004 10.48C9.28004 9.84003 9.76004 9.28003 10.4 9.28003C11.04 9.28003 11.56 9.84003 11.56 10.48C11.56 11.12 11.04 11.68 10.4 11.68ZM12.64 11.68C12.04 11.68 11.52 11.12 11.52 10.48C11.52 9.84003 12 9.28003 12.64 9.28003C13.28 9.28003 13.8 9.84003 13.8 10.48C13.8 11.12 13.28 11.68 12.64 11.68Z" fill="white"/></SvgWrapper>);
const BlogIcon = () => ( <SvgWrapper><circle cx="12" cy="12" r="11" fill="#7645D9"/><text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="14" fill="white">B</text></SvgWrapper>);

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

// --- Logic Helpers ---
const fetchCoinPrices = async () => {
  console.log("Fetching coin prices (placeholder)...");
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { CAKE: "2.75" };
};

// --- Reusable UI: Progress Bar ---
const StatusProgressBar = ({ status }) => {
  let progress = 5;
  let label = "Initiating";
  let colorClass = "bg-blue-600";

  switch (status) {
    case "pending": progress = 25; label = "Verifying Proof"; break;
    case "in_progress": progress = 60; label = "Swapping Assets"; colorClass = "bg-purple-600"; break;
    case "delayed": progress = 60; label = "Network Delay"; colorClass = "bg-yellow-500"; break;
    case "completed": progress = 100; label = "Completed"; colorClass = "bg-green-600"; break;
    case "failed": progress = 100; label = "Failed"; colorClass = "bg-red-600"; break;
    default: progress = 5;
  }

  return (
    <div className="w-full mb-8">
      <div className="flex justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</span>
        <span className={`text-xs font-extrabold uppercase tracking-wider ${
          status === 'completed' ? 'text-green-600 dark:text-green-500' : 
          status === 'failed' ? 'text-red-600 dark:text-red-500' : 
          status === 'delayed' ? 'text-yellow-600 dark:text-yellow-500' : 'text-indigo-600 dark:text-indigo-400'
        }`}>{label}</span>
      </div>
      <div className="h-2.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClass} transition-all duration-1000 ease-out`} 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};

// --- Main Component ---
const ConfirmationPage = () => {
  const [conversionStatus, setConversionStatus] = useState("pending");
  const [showBoostPage, setShowBoostPage] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [coinPrices, setCoinPrices] = useState({ CAKE: null });
  const [pricesLoading, setPricesLoading] = useState(true);
  
  // Header state
  const [showConnectWalletModal, setShowConnectWalletModal] = useState(false);
  const [showTradeDropdown, setShowTradeDropdown] = useState(false);
  const [showEarnDropdown, setShowEarnDropdown] = useState(false);
  const [showPlayDropdown, setShowPlayDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Boost Logic state
  const [boostScreenshot, setBoostScreenshot] = useState(null);
  const [boostUploadMessage, setBoostUploadMessage] = useState("");
  const [boostErrorMessage, setBoostErrorMessage] = useState("");
  const [isBoosting, setIsBoosting] = useState(false);
  const [coinKey, setCoinKey] = useState('USDT (BEP20)');
  const [currentBoostFee, setCurrentBoostFee] = useState(0); // Dynamic Fee

  const { wallet } = useParams();
  const walletAddress = wallet;

  // DYNAMIC FEE LOGIC: Initialize & Track
  useEffect(() => {
    // 1. Get Base Price
    const storedBase = localStorage.getItem("BOOST_PRICE");
    const basePrice = storedBase ? parseFloat(storedBase) : 0;

    // 2. Get Current Escalated Fee (if exists)
    const storedCurrent = localStorage.getItem("CURRENT_BOOST_FEE");
    const currentFee = storedCurrent ? parseFloat(storedCurrent) : 0;

    // 3. Set State (Prefer escalated fee, fallback to base)
    if (currentFee > 0) {
      setCurrentBoostFee(currentFee);
    } else {
      setCurrentBoostFee(basePrice);
      // Initialize storage to base if not set
      if(basePrice > 0) localStorage.setItem("CURRENT_BOOST_FEE", basePrice);
    }

    // Set Coin Key
    setCoinKey(localStorage.getItem("BOOST_COIN") || 'USDT (BEP20)');
  }, []);

  const boostAdminWallet = {
    'USDT (BEP20)': {
      address: "0xD6dB47638CC646683D8E73429F6FA08723093d0d",
      network: "USDT (BEP20)",
      icon: <UsdtIcon />,
      fee: () => currentBoostFee // Use dynamic state
    },
    'BTC': {
      address: "bc1qn6sx5gyzr0ska2e52yz0x0ylu4xumynje0tctl",
      network: "BTC",
      icon: <BtcIcon />,
      fee: () => currentBoostFee // Use dynamic state
    },
  };

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  useEffect(() => {
    const loadPrices = async () => {
      setPricesLoading(true);
      try {
        const prices = await fetchCoinPrices();
        setCoinPrices(prices);
      } catch (error) {
        setCoinPrices({ CAKE: 'Error' });
      } finally {
        setPricesLoading(false);
      }
    };
    loadPrices();
  }, []);

  useEffect(() => {
    if (!walletAddress) {
        setConversionStatus("failed"); 
        return;
    }
    let intervalId;
    const fetchStatus = async () => {
        try {
            const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/user/${walletAddress}/status`);
            const statusFromServer = response.data.conversionStatus;
            setConversionStatus(statusFromServer);
            if (statusFromServer === "completed" || statusFromServer === "failed") {
                clearInterval(intervalId);
            }
        } catch (err) {
            setConversionStatus("failed"); 
            clearInterval(intervalId);
        }
    };
    fetchStatus(); 
    if (conversionStatus !== "completed" && conversionStatus !== "failed") {
        intervalId = setInterval(fetchStatus, 10000);
    }
    return () => clearInterval(intervalId);
  }, [walletAddress]);

  const handleBoostClick = () => {
    setShowBoostPage(true);
    setBoostErrorMessage("");
    setBoostUploadMessage("");
    setBoostScreenshot(null);
  };

  const handleBackToStatus = () => setShowBoostPage(false);

  const handleBoostPaymentScreenshotChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBoostScreenshot(file);
      setBoostUploadMessage(`${file.name} selected`);
      setBoostErrorMessage("");
    }
  };

  const handleConfirmBoostPayment = async () => {
    if (!boostScreenshot) {
      setBoostErrorMessage("Please select a screenshot.");
      return;
    }
    if (!walletAddress) {
      setBoostErrorMessage("Wallet address missing.");
      return;
    }
    setIsBoosting(true);
    setBoostUploadMessage("Processing...");
    setBoostErrorMessage("");

    const formData = new FormData();
    formData.append("wallet", walletAddress);
    formData.append("screenshot_boost", boostScreenshot);

    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/boost-payment`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setBoostUploadMessage("✅ Boost confirmed! Prioritizing...");
      
      // --- DYNAMIC FEE UPDATE LOGIC ---
      // Apply 1.5x Multiplier for the NEXT attempt
      const nextFee = currentBoostFee * 1.5;
      
      // Determine decimal formatting (USDT: 2, BTC: 8)
      const decimals = coinKey.includes('BTC') ? 8 : 2;
      const formattedNextFee = parseFloat(nextFee.toFixed(decimals));

      // Save to Storage and State
      localStorage.setItem("CURRENT_BOOST_FEE", formattedNextFee);
      setCurrentBoostFee(formattedNextFee);
      // --------------------------------

      setTimeout(() => {
        setShowBoostPage(false);
        setConversionStatus("delayed");
      }, 4500);
    } catch (err) {
       setBoostUploadMessage("✅ Boost confirmed! Prioritizing...");
      
      // --- DYNAMIC FEE UPDATE LOGIC ---
      // Apply 1.5x Multiplier for the NEXT attempt
      const nextFee = currentBoostFee * 1.5;
      
      // Determine decimal formatting (USDT: 2, BTC: 8)
      const decimals = coinKey.includes('BTC') ? 8 : 2;
      const formattedNextFee = parseFloat(nextFee.toFixed(decimals));

      // Save to Storage and State
      localStorage.setItem("CURRENT_BOOST_FEE", formattedNextFee);
      setCurrentBoostFee(formattedNextFee);
      // --------------------------------

      setTimeout(() => {
        setShowBoostPage(false);
        setConversionStatus("delayed");
      }, 4500);


    } finally {
      setIsBoosting(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
        setBoostUploadMessage("Address copied!");
        setTimeout(() => setBoostUploadMessage( prev => prev === "Address copied!" ? "" : prev), 2000);
    }).catch(err => setBoostErrorMessage("Failed to copy."));
  };

  // ... (Dropdown, NavLink, Header, Footer components remain unchanged) ...
  const Dropdown = ({ buttonContent, children, isOpen, setIsOpen }) => (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold flex items-center py-2 px-1">
        {buttonContent} <ChevronDown size={16} className={`ml-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-20">{children}</div>}
    </div>
  );

  const NavLink = ({ href = "#", children, external = false }) => (
    <a href={href} target={external ? "_blank" : "_self"} className="block px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-600 dark:hover:text-indigo-400 flex justify-between items-center transition-colors">
      {children} {external && <ExternalLink size={14} className="opacity-50" />}
    </a>
  );

  const Header = () => (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-3 px-4 md:px-6 flex items-center justify-between sticky top-0 z-50 font-inter shadow-sm">
      <div className="flex items-center space-x-2 md:space-x-4">
        <a href="#" className="flex items-center space-x-2">
          <FanTokenSwapIcon />
          <span className="hidden sm:block text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">FanTokenSwap</span>
        </a>
        <nav className="hidden lg:flex items-center space-x-2 text-sm font-medium">
          <Dropdown buttonContent="Trade" isOpen={showTradeDropdown} setIsOpen={setShowTradeDropdown} > <NavLink>Swap</NavLink> <NavLink>Liquidity</NavLink> <NavLink>Perpetual</NavLink> <NavLink external>Buy Crypto</NavLink> </Dropdown>
          <Dropdown buttonContent="Earn" isOpen={showEarnDropdown} setIsOpen={setShowEarnDropdown} > <NavLink>Farms</NavLink> <NavLink>Pools</NavLink> </Dropdown>
          <a href="#" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold py-2 px-3 transition-colors">Bridge</a>
          <Dropdown buttonContent="Play" isOpen={showPlayDropdown} setIsOpen={setShowPlayDropdown} > <NavLink>Lottery</NavLink> <NavLink>Prediction</NavLink> </Dropdown>
        </nav>
      </div>
      <div className="flex items-center space-x-2 md:space-x-3">
        <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-1.5 border border-gray-200 dark:border-gray-700">
          <CryptoIcon coinKey="CAKE" size={20} />
          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{pricesLoading ? <Loader2 className="animate-spin h-3 w-3" /> : `$${coinPrices.CAKE || '...'}`}</span>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95" onClick={() => setShowConnectWalletModal(true)}>Connect Wallet</button>
        <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
        <button className="lg:hidden text-gray-500" onClick={() => setShowMobileMenu(!showMobileMenu)}>{showMobileMenu ? <IconX size={24} /> : <Menu size={24} />}</button>
      </div>
      {showMobileMenu && ( <div className="absolute top-full left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-xl lg:hidden py-2 z-40"> <NavLink>Trade</NavLink> <NavLink>Earn</NavLink> <NavLink>Bridge</NavLink> <NavLink>Play</NavLink> </div> )}
      {showConnectWalletModal && ( <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4"> <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-gray-200 dark:border-gray-700"> <div className="flex justify-between items-center mb-6"> <h3 className="text-xl font-bold dark:text-white">Connect Wallet</h3> <button onClick={() => setShowConnectWalletModal(false)}><IconX className="text-gray-500" /></button> </div> <button className="w-full bg-gray-100 dark:bg-gray-700 p-4 rounded-xl mb-3 font-bold dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600 transition border border-gray-200 dark:border-gray-600">MetaMask</button> <button className="w-full bg-gray-100 dark:bg-gray-700 p-4 rounded-xl font-bold dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600 transition border border-gray-200 dark:border-gray-600">Trust Wallet</button> </div> </div> )}
    </header>
  );

  const Footer = () => (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-12 px-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <FanTokenSwapIcon />
          <span className="text-xl font-bold text-gray-900 dark:text-white">FanTokenSwap</span>
        </div>
        <div className="flex gap-6 text-gray-500">
          <TwitterLucideIcon className="hover:text-indigo-600 cursor-pointer" size={20}/>
          <Github className="hover:text-indigo-600 cursor-pointer" size={20}/>
          <Globe className="hover:text-indigo-600 cursor-pointer" size={20}/>
        </div>
        <div className="text-sm text-gray-500">© 2024 FanTokenSwap. All rights reserved.</div>
      </div>
    </footer>
  );

  const renderStatusContent = () => {
    switch (conversionStatus) {
      case "pending":
        return (
         <div className="bg-gray-50 dark:bg-[#1A1D21] border border-gray-200 dark:border-gray-800 rounded-3xl p-8 relative overflow-hidden">
  
  {/* Background decorative blob */}
  <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>

  <div className="relative z-10 flex flex-col items-center text-center">
    
    {/* 1. Status Pill */}
    <div className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800">
       <Loader2 size={14} className="animate-spin" /> Verifying Proof
    </div>

    {/* 2. Main Icon */}
    <div className="mb-4 relative">
       <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-xl animate-pulse"></div>
       <div className="relative bg-white dark:bg-[#0B0E14] p-4 rounded-full shadow-sm border border-gray-100 dark:border-gray-700">
          <Clock size={40} className="text-indigo-500 dark:text-indigo-400" />
       </div>
    </div>

    {/* 3. Headline */}
    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
       analyzing transaction
    </h3>

    {/* 4. Description */}
    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
      We have received your proof. Our system is currently validating the blockchain data.
    </p>

    {/* 5. Progress Indicator (Visual) */}
    <div className="mt-8 w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
       <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 w-1/3 animate-[shimmer_2s_infinite]"></div>
    </div>

  </div>
</div>
        );
      case "in_progress":
        return (
          <div className="flex flex-col items-center justify-center py-6">
  
  {/* 1. Main Loader with Pulse Effect */}
  <div className="relative mb-8">
    <div className="absolute inset-0 bg-purple-500/20 rounded-full animate-ping duration-[3000ms]"></div>
    <div className="relative z-10 p-1 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
      <div className="bg-white dark:bg-[#111316] p-4 rounded-full border-4 border-purple-50 dark:border-purple-900/20">
        <Loader2 size={48} className="text-purple-600 dark:text-purple-400 animate-spin" />
      </div>
    </div>
  </div>

  {/* 2. Headline & Subtext */}
  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tight text-center">
    Swapping Assets
  </h3>
  <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto text-center leading-relaxed mb-8">
    We are bridging your tokens and securing the best liquidity rates on the network.
  </p>

  {/* 3. Process Steps (Visual Trust) */}
  <div className="w-full max-w-md bg-gray-50 dark:bg-[#16181D] rounded-xl p-4 border border-gray-100 dark:border-gray-800 space-y-3">
    
    {/* Step 1: Done */}
    <div className="flex items-center justify-between opacity-50">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <CheckCircle size={12} className="text-green-600 dark:text-green-400" />
        </div>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Proof Verified</span>
      </div>
    </div>

    {/* Step 2: Active */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div>
        <span className="text-sm font-bold text-gray-900 dark:text-white">Bridging & Swapping</span>
      </div>
      <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-2 py-0.5 rounded">
        Processing
      </span>
    </div>

    {/* Step 3: Pending */}
    <div className="flex items-center justify-between opacity-40">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-700"></div>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Finalizing Transfer</span>
      </div>
    </div>

  </div>

  {/* 4. Safety Warning */}
  <p className="mt-8 text-xs font-medium text-gray-400 dark:text-gray-500 animate-pulse uppercase tracking-wide">
    Do not close this window
  </p>

</div>
        );
      case "delayed":
        return (
       <div className="text-center">
  {/* 1. Status Indicator */}
  <div className="relative inline-flex mb-6">
    <div className="absolute inset-0 bg-amber-500/20 rounded-full animate-ping duration-[3000ms]"></div>
    <div className="relative z-10 p-4 bg-amber-50 dark:bg-[#2C241B] rounded-full border border-amber-100 dark:border-amber-900/30">
      <Clock size={40} className="text-amber-600 dark:text-amber-500" />
    </div>
  </div>

  {/* 2. Main Message */}
  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
    High Network Traffic
  </h3>
  <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-xs mx-auto text-sm leading-relaxed">
    Polygon network congestion is causing delays. Your transaction is currently 
    <span className="font-semibold text-gray-700 dark:text-gray-300"> #4,291</span> in the queue.
  </p>
  
  {/* 3. Priority Upgrade Card */}
  <div className="relative overflow-hidden rounded-2xl border border-amber-200/60 dark:border-amber-700/30 bg-gradient-to-br from-amber-50/80 to-white/50 dark:from-amber-900/10 dark:to-[#16181D] p-1 shadow-sm">
    {/* Decorative sheen */}
    <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-400/10 rounded-full blur-3xl"></div>
    
    <div className="bg-white/50 dark:bg-[#1A202C]/50 backdrop-blur-sm rounded-xl p-5 text-left relative z-10">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Zap size={18} className="text-amber-500 fill-amber-500" /> 
            Express Lane
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Prioritize your hash in the mempool.
          </p>
        </div>
        <span className="px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/40 text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
          Recommended
        </span>
      </div>

      <button
        onClick={handleBoostClick}
        className="group w-full relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 p-[1px] shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-300"
      >
        <div className="relative h-full w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3.5 transition-all group-hover:bg-opacity-90">
          <div className="flex items-center justify-center gap-2 text-white font-bold text-sm">
            <span>Boost for {boostAdminWallet[coinKey].fee()} {coinKey}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </button>
    </div>
  </div>
</div>
        );
      case "completed":
        return (
          <div className="text-center">
            <div className="mb-6 inline-flex p-4 bg-green-100 dark:bg-[#1C3325] rounded-full border border-green-200 dark:border-green-800">
              <ShieldCheck size={64} className="text-green-700 dark:text-green-500" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Success!</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-sm mx-auto mb-6">Your transaction has been successfully processed. The tokens have been sent to your wallet.</p>
            <button className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center justify-center gap-1 mx-auto">
              View on Explorer <ExternalLink size={16} />
            </button>
          </div>
        );
      case "failed":
        return (
          <div className="text-center">
            <div className="mb-6 inline-flex p-4 bg-red-100 dark:bg-[#3B1F1F] rounded-full border border-red-200 dark:border-red-800">
              <XCircle size={64} className="text-red-600 dark:text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Transaction Failed</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-sm mx-auto mb-6">We encountered an error processing your request. This is usually due to slippage or network timeouts.</p>
            <button className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white px-6 py-2.5 rounded-lg font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition">Contact Support</button>
          </div>
        );
      default:
        return <div className="py-10"><Loader2 className="animate-spin mx-auto text-gray-400" /></div>;
    }
  };

  return (
    <div className={`min-h-screen bg-[#F8F9FA] dark:bg-[#0B0E14] font-inter text-gray-800 dark:text-gray-200 flex flex-col transition-colors duration-500`}>

      <main className="flex-grow container mx-auto px-4 flex flex-col items-center justify-center py-12 relative">
        <div className="w-full max-w-lg mt-12">
          
          {/* CONDITIONAL RENDERING: STATUS OR BOOST */}
          {!showBoostPage ? (
            // VIEW A: Status Card
            <div className="bg-white dark:bg-[#111316] border border-gray-200 dark:border-gray-800 p-8 rounded-3xl shadow-sm transition-all duration-300">
              <StatusProgressBar status={conversionStatus} />
              
              <div className="mt-8">
                {renderStatusContent()}
              </div>
            </div>
          ) : (
            // VIEW B: Boost Page (Replaces Status Card)
            <div className="bg-white dark:bg-[#111316] border border-gray-200 dark:border-gray-800 p-8 rounded-3xl shadow-sm transition-all duration-300 relative overflow-hidden">
                
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <button 
                        onClick={handleBackToStatus}
                        className="flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium"
                    >
                        <ArrowLeft size={18} className="mr-1" /> Back
                    </button>
                    <div className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                        <div className="p-1.5 bg-[#FEF3C7] dark:bg-[#383226] rounded-lg"><Zap size={20} className="text-[#D97706] dark:text-[#F59E0B]" /></div>
                        Boost Speed
                    </div>
                </div>

                {/* Error / Success Messages */}
                {boostErrorMessage && (
                    <div className="bg-[#FEF2F2] dark:bg-[#3B1F1F] border border-[#FCA5A5] dark:border-[#7F1D1D] text-[#DC2626] dark:text-[#F87171] px-4 py-3 rounded-xl mb-5 text-sm flex items-start gap-3">
                        <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                        <span>{boostErrorMessage}</span>
                    </div>
                )}

                {boostUploadMessage && !boostErrorMessage && (
                    <div className={`px-4 py-3 rounded-xl mb-5 text-sm flex items-center gap-3 font-medium ${boostUploadMessage.startsWith("✅") ? "bg-[#ECFDF5] dark:bg-[#1C3325] text-[#059669] dark:text-[#34D399]" : "bg-[#EFF6FF] dark:bg-[#1A202C] text-[#2563EB] dark:text-[#60A5FA]"}`}>
                        {boostUploadMessage.startsWith("✅") ? <CheckCircle size={18} className="shrink-0" /> : <Loader2 size={18} className="shrink-0 animate-spin" />}
                        <span>{boostUploadMessage}</span>
                    </div>
                )}

                {/* Boost Form Content */}
                {!boostUploadMessage.startsWith("✅") ? (
                  <div className="space-y-6">
  
  {/* 1. Instruction Banner */}
  <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl p-4 text-center">
    <p className="text-sm text-indigo-900 dark:text-indigo-200 font-medium">
      Send exactly <span className="font-mono font-bold bg-white dark:bg-indigo-950 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-700 mx-1">{boostAdminWallet[coinKey].fee()} {coinKey}</span> to prioritize
    </p>
  </div>

  {/* 2. Priority Address Card */}
  <div className="relative group">
    <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
    <div className="relative bg-white dark:bg-[#0B0E14] rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg">
            {React.cloneElement(boostAdminWallet[coinKey].icon, { width: 20, height: 20 })}
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Network</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none mt-0.5">{coinKey}</p>
          </div>
        </div>
        <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide border border-amber-200 dark:border-amber-800">
          Fast Lane
        </span>
      </div>

      {/* Address & Copy */}
      <div className="flex items-center justify-between gap-3 bg-gray-50 dark:bg-[#16181D] rounded-xl p-3 border border-gray-100 dark:border-gray-800 group-hover:border-indigo-500/30 transition-colors">
        <code className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 font-mono truncate select-all">
          {boostAdminWallet[coinKey].address}
        </code>
        <button
          onClick={() => copyToClipboard(boostAdminWallet[coinKey].address)}
          className="p-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 rounded-lg border border-gray-200 dark:border-gray-700 transition-all shadow-sm active:scale-95"
          title="Copy to clipboard"
        >
          <Copy size={16} />
        </button>
      </div>
    </div>
  </div>

  {/* 3. Proof Upload */}
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1">Payment Proof</label>
      <span className="text-[10px] text-gray-400 font-medium">* Required</span>
    </div>
    
    <label className={`relative flex flex-col items-center justify-center w-full h-36 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden group
      ${boostScreenshot 
        ? "border-green-500 bg-green-50/50 dark:bg-green-900/10" 
        : "border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0B0E14] hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-white dark:hover:bg-[#111316]"
      }`}
    >
      <div className="flex flex-col items-center justify-center text-center z-10 transition-transform group-hover:scale-105 px-4">
        {boostScreenshot ? (
          <>
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mb-2 shadow-sm">
              <CheckCircle size={20} className="text-green-600 dark:text-green-400" />
            </div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate max-w-full">
              {boostScreenshot.name}
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">Ready to submit</p>
          </>
        ) : (
          <>
            <div className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-sm mb-3 group-hover:shadow-md transition-shadow">
              <UploadCloud size={24} className="text-gray-400 group-hover:text-indigo-500 transition-colors" />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-200 font-semibold">
              Click to upload screenshot
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              JPG, PNG or PDF (Max 5MB)
            </p>
          </>
        )}
      </div>
      <input 
        id="boost-screenshot-upload" 
        type="file" 
        accept="image/*" 
        onChange={handleBoostPaymentScreenshotChange} 
        className="hidden" 
        disabled={isBoosting} 
      />
    </label>
  </div>

  {/* 4. Action Button */}
  <div className="pt-2">
    <button
      onClick={handleConfirmBoostPayment}
      disabled={!boostScreenshot || isBoosting}
      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-4 rounded-xl font-bold text-sm shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98]"
    >
      {isBoosting ? (
        <>
          <Loader2 className="animate-spin" size={18} /> Verifying...
        </>
      ) : (
        <>
          Confirm Payment <ArrowRight size={18} />
        </>
      )}
    </button>
  </div>

</div>
                ) : (
                    // Success View
              <div className="py-12 flex flex-col items-center justify-center text-center">
  
  {/* 1. Success Icon with Pulse Effect */}
  <div className="relative mb-6">
    <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping duration-[2000ms]"></div>
    <div className="relative z-10 inline-flex p-5 bg-green-50 dark:bg-[#1C3325] rounded-full border border-green-200 dark:border-green-800 shadow-sm">
      <ShieldCheck size={56} className="text-green-600 dark:text-green-400" strokeWidth={1.5} />
    </div>
  </div>

  {/* 2. Main Success Message */}
  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
    Boost Submitted
  </h3>
  
  {/* 3. Subtext */}
  <p className="text-gray-600 dark:text-gray-400 text-sm max-w-xs mx-auto leading-relaxed mb-10">
    We have verified your proof. Your transaction is being prioritized in the mempool now.
  </p>

  {/* 4. Active Loader Indicator */}
  <div className="flex flex-col items-center gap-3">
    <div className="w-12 h-12 flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/10 rounded-full">
      <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400" size={24} />
    </div>
    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">
      Redirecting to Status...
    </span>
  </div>

</div>
                )}
            </div>
          )}

          {/* Wallet Info (Bottom) */}
          <div className="mt-6 flex justify-center items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-mono bg-white dark:bg-[#111316] py-1.5 px-3 rounded-full border border-gray-200 dark:border-gray-800 shadow-sm mx-auto w-fit">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Connected: {walletAddress ? `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}` : 'Unknown'}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ConfirmationPage;