/**
 * Ethereum Token Registry (Reduced to top tokens only)
 */
const FALLBACK_ETHEREUM_TOKEN_REGISTRY = [
  // =========================================================================
  // CORE ASSETS & STABLECOINS
  // =========================================================================
  // Native ETH placeholder
  { symbol: 'ETH', address: 'native', type: 'NATIVE', decimals: 18, chain: 'ethereum', logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },

  // Top Stablecoins
  { symbol: 'USDT', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', type: 'ERC20_APPROVE', decimals: 6, chain: 'ethereum' },
  { symbol: 'USDC', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', type: 'ERC20_PERMIT', decimals: 6, chain: 'ethereum' },
  { symbol: 'DAI', address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'PYUSD', address: '0x6c3ea9036406852006290770BEdFcAbA0e23A0e8', type: 'ERC20_APPROVE', decimals: 6, chain: 'ethereum' }, // PayPal USD (New)
  { symbol: 'FDUSD', address: '0xc5f0f7b66764F6ec8C8D776Df649775e87C16916', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // First Digital USD (Trending)
  { symbol: 'USDe', address: '0x4c9EDD5852cd905f086C759E8383e09bff1E68B3', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Ethena USDe (New DeFi Stable)
  { symbol: 'FRAX', address: '0x853d955aCEf822Db058eb8505911ED77F175b99e', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'LUSD', address: '0x5f98805A4E8be255a32880FDeC7F6728C6568bA0', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'crvUSD', address: '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Curve USD
  { symbol: 'GHO', address: '0x40D16FC0246aD3160Ccc09B8D0D3A2cD28bE6E84', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' }, // Aave GHO
  { symbol: 'USDP', address: '0x8E870D67F660D95d5be530380D0eC0bd388289E1', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'GUSD', address: '0x056Fd409E1d7A124BD7017459dFEa2F387b6d5Cd', type: 'ERC20_APPROVE', decimals: 2, chain: 'ethereum' },
  { symbol: 'USDD', address: '0x0C10bF8FcB7Bf5412187A595ab97a3609160b5c6', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'TUSD', address: '0x0000000000085d4780B73119b644AE5ecd22b376', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'BUSD', address: '0x4Fabb145d64652a948d72533023f6E7A623C7C53', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },

  // =========================================================================
  // LIQUID STAKING & RESTAKING (2024/2025 TREND)
  // =========================================================================
  { symbol: 'stETH', address: '0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'wstETH', address: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'rETH', address: '0xae78736Cd615f374D3085123A210448E74Fc6393', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'cbETH', address: '0xBe9895146f7AF43049ca1c1AE358B0541Ea49704', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'frxETH', address: '0x5E8422345238F34275888049021821E8E08CAa1f', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'sfrxETH', address: '0xac3E018457B222d93114458476f3E3416Abbe38F', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ETHFI', address: '0xFe0c30065B384F05761f15d0cC899D4F9F9Cc0eB', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Ether.fi (Leader)
  { symbol: 'eETH', address: '0x35fA1647351820508132284B2e280526BEba792C', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Ether.fi LST
  { symbol: 'REZ', address: '0x3B50805453023a91a8bf641e582DcF28548556F9', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Renzo (Restaking)
  { symbol: 'ezETH', address: '0xbf5495Efe5DB9ce00f80364C8B423567e58d2110', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Renzo LST
  { symbol: 'EIGEN', address: '0xec53bF9167f50cDEB3Ae105f56099aaaB9061F83', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // EigenLayer (Major Launch)
  { symbol: 'swETH', address: '0xf951E335afb289353dc475E824df2e96377933AA', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Swell
  { symbol: 'rsETH', address: '0xA1290d69c65A6Fe4DF752f95823fae25CB99e5A7', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Kelp DAO

  // =========================================================================
  // DEFI BLUE CHIPS & PROTOCOLS
  // =========================================================================
  { symbol: 'UNI', address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'LINK', address: '0x514910771AF9Ca656af840dff83E8264EcF986CA', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'AAVE', address: '0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'MKR', address: '0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ENA', address: '0x57e114B691Db790C35207b2e685D4A43181e6061', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Ethena (Top 2024)
  { symbol: 'PENDLE', address: '0x808507121B80c02388fAd14726482e061B8Da827', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Pendle (Yield Trading)
  { symbol: 'CRV', address: '0xD533a949740bb3306d119CC777fa900bA034cd52', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'LDO', address: '0x5A98FcBEA516Cf06857215779Fd812CA3beF1B32', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'COMP', address: '0xc00e94Cb662C3520282E6f5717214004A7f26888', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'SNX', address: '0xC011a73ee8576Fb46F5E1c5751cA3B9Fe0af2a6F', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'BAL', address: '0xba100000625a3754423978a60c9317c58a424e3D', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'SUSHI', address: '0x6B3595068778DD592e39A122f4f5a5cF09C90fE2', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: '1INCH', address: '0x111111111117dC0aa78b770fA6A738034120C302', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'COW', address: '0xDEf1CA1fb7FBcDC777520aa7f396b4E015F497aB', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // CoW Swap
  { symbol: 'YFI', address: '0x0bc529c00C6401aEF6D220BE8C6Ea1667F6Ad93e', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'CVX', address: '0x4e3FBD56CD56c3e72c1403e103b45Db9da5B9D2B', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'FXS', address: '0x3432B6A60D23Ca0dFCa7761B7ab56459D9C964D0', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'RPL', address: '0xD33526068D116cE69F19A9ee46F0bd304F21A51f', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'GMX', address: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'DYDX', address: '0x92D6C1e31e14520e676a687F0a93788B716BEff5', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'JUP', address: '0x4C53997782635B6D45D5d75B70897753D573da63', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Jupiter (Wrapped/Bridge)
  { symbol: 'SAFE', address: '0x5afe3855358e112b5647b952709e6165e1c1eeee', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Safe (Gnosis)

  // =========================================================================
  // L1, L2 & INTEROPERABILITY TOKENS
  // =========================================================================
  { symbol: 'MATIC', address: '0x7D1AfA7B718fb893dB30A3aBc0Cfc608AaCfeBB0', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'POL', address: '0x455e53CBB86018Ac2B8092FdCd39d8444aFFC3F6', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Polygon Ecosystem Token
  { symbol: 'ARB', address: '0xB50721BCf8d664c30412Cfbc6cf7a15145234ad1', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'OP', address: '0x4200000000000000000000000000000000000042', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'MNT', address: '0x3c3a81e81dc49A522A592e7622A7E711c06bf354', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Mantle (New Major L2)
  { symbol: 'STRK', address: '0xCa14007Eff0dB1f8135f4C25B34De49AB0d42766', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Starknet
  { symbol: 'ZK', address: '0x5A7d6b2F92C77FAD6CCaBd7EE0624E64907Eaf3E', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // ZKsync
  { symbol: 'BLAST', address: '0xb1a5700fA2358173Fe465e6eA4Ff52E36e88E2ad', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Blast
  { symbol: 'ZRO', address: '0x6985884C4392D348587B19cb9eAAf157F13271cd', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // LayerZero
  { symbol: 'IMX', address: '0xF57e7e7C23978C3cAEC3C3548E3D615c346e79fF', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'METIS', address: '0x9E32b13ce7f2E80A01932B42553652E053D6ed8e', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'MANTA', address: '0x95CeF13441Be50d20cA4558CC0a27B601aC544E5', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ALT', address: '0x8457CA5040ad67fdebbCC8EdCE889A335Bc0fbFB', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // AltLayer
  { symbol: 'SCR', address: '0xd29687c813D741E2F938F4aC377128810E217b1b', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Scroll (Check if live)

  // =========================================================================
  // AI & DATA (HOT NARRATIVE)
  // =========================================================================
  { symbol: 'FET', address: '0xaea46A60368A7bD060eec7DF8CBa43b7EF41Ad85', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Artificial Superintelligence Alliance
  { symbol: 'RNDR', address: '0x6De037ef9aD2725EB40118Bb1702EBb27e4Aeb24', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Render
  { symbol: 'WLD', address: '0x163f8C2467924be0ae7B5347228CABF260318753', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Worldcoin
  { symbol: 'ARKM', address: '0x6E2a43be0B1d33b74Bf43FdfB4C847E95DcF26b9', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Arkham (AI Intel)
  { symbol: 'GRT', address: '0xc944E90C64B2c07662A292be6244BDf05Cda44a7', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'AGIX', address: '0x5B7533812759B45C2B44C19e320ba2cD2681b542', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' }, // (Merging into FET)
  { symbol: 'OCEAN', address: '0x967da4048cD07aB37855c090aAF366e4ce1b9F48', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // (Merging into FET)
  { symbol: 'TAO', address: '0x77E06c9eCCf2E797fd462A92B6D7642EF85b0A44', type: 'ERC20_APPROVE', decimals: 9, chain: 'ethereum' }, // Wrapped TAO (verify wrapper)
  { symbol: 'AIOZ', address: '0x626E8036dEB333b408Be468F951bdB42433cBF18', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'GLM', address: '0x7DD9c5Cba05E151C895FDe42df1933240275855E', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Golem

  // =========================================================================
  // MEME COINS (2024/2025 HIGH VOLUME)
  // =========================================================================
  { symbol: 'PEPE', address: '0x6982508145454Ce325dDbE47a25d4ec3d2311933', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'SHIB', address: '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'FLOKI', address: '0xcf0C122c6b73ff809C693DB761e7BaeBe62b6a2E', type: 'ERC20_APPROVE', decimals: 9, chain: 'ethereum' },
  { symbol: 'TURBO', address: '0xA35923162C96f628dB64146fBB0dc41C01841d96', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Trending
  { symbol: 'MOG', address: '0xaaee1a9723aadb7afa2810263653a34ba2c21c7a', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Mog Coin (Trending)
  { symbol: 'SPX', address: '0xE0f63A424a4439cBE457D80E4f4b51ad25b2c56C', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' }, // SPX6900
  { symbol: 'NEIRO', address: '0x812Ba41e071C72702D469c8f3F2E4346F971F7fF', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Neiro (First on ETH)
  { symbol: 'LADYS', address: '0x12970E6868f88f6557B76120662c1B3E50A646bf', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Milady
  { symbol: 'BONK', address: '0x1151CB3d861920e8C42c386e4942DAa16398C395', type: 'ERC20_APPROVE', decimals: 5, chain: 'ethereum' }, // Wrapped Bonk
  { symbol: 'BONE', address: '0x9813037ee2218799597d83D4a5B6F3b6778218d9', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ELON', address: '0x761D38e5ddf6ccf6Cf7c55759d5210750B5D60F3', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'DEGEN', address: '0x4ed4E862860beD51a9570b96d89aF5E1B0Efefed', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Base native, often bridged

  // =========================================================================
  // REAL WORLD ASSETS (RWA)
  // =========================================================================
  { symbol: 'ONDO', address: '0xfAbA6f8e4a5E8Ab82F62fe7C39859FA577269BE3', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Top RWA
  { symbol: 'OUSG', address: '0x1B19C19393e2d034D8Ff31ff34c81252FcBbee92', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Ondo US Treasuries
  { symbol: 'CFG', address: '0xc221b7E65FfC80DE234bbB6667ABDdd4F58656AM', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Centrifuge
  { symbol: 'MPL', address: '0x33349B282065b0284d756F0577FB39c158F935e6', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Maple
  { symbol: 'TRU', address: '0x4C19596f5a98bC908851944079385836d546a963', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' }, // TrueFi
  { symbol: 'RIO', address: '0xf21661D0D1d76d3ECb8e1B9F1c923DBfffAe4097', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Realio

  // =========================================================================
  // GAMING & METAVERSE
  // =========================================================================
  { symbol: 'BEAM', address: '0x62D0A8458eD7719FDAF978fe5929C6D342B0bFcE', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Beam (Migration from MC)
  { symbol: 'PIXEL', address: '0x3429d03c6F7521AeC737a0BBF2E5ddcef2C3Ae31', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'GALA', address: '0x15D4c048F83bd7e37d49eA4C83a07267Ec4203dA', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' },
  { symbol: 'SAND', address: '0x3845badAde8e6dFF049820680d1F14bD3903a5d0', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'MANA', address: '0x0F5D2fB29fb7d3CFeE444a200298f468908cC942', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'AXS', address: '0xBB0E17EF65F82Ab018d8EDd776e8DD940327B28b', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'APE', address: '0x4d224452801ACEd8B2F0aebE155379bb5D594381', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ILV', address: '0x767FE9EDC9E0dF98E07454847909b5E959D7ca0E', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Illuvium
  { symbol: 'PRIME', address: '0xb23d80f5FefcDDaa212212F028021B41DEd428CF', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Echelon Prime
  { symbol: 'YGG', address: '0x25f8087EAD173b73D6e8B84329989A8eEA16CFd7', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'XAI', address: '0x4306ce4a578b966fb43217d1566415a7707e4d29', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // (Layer 3)

  // =========================================================================
  // INFRASTRUCTURE & ORACLES
  // =========================================================================
  { symbol: 'ENS', address: '0xC18360217D8F7Ab5e7c516566761Ea12Ce7F9D72', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'LPT', address: '0x58b6A8A3302369DaEc383334672404EE733aB239', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Livepeer
  { symbol: 'AR', address: '0x4DDC2D193948926D02f9B1fE9e1daa0718270ED5', type: 'ERC20_APPROVE', decimals: 12, chain: 'ethereum' }, // Wrapped Arweave
  { symbol: 'PYTH', address: '0x9E1028F5F1D5eDE59748FF20D2959084F9739472', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Pyth (Wrapped)
  { symbol: 'LRC', address: '0xBBbbCA6A901c926F240b89EacB641d8Aec7AEafD', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ANKR', address: '0x8290333ceF9e6D528dD5618Fb97a76f268f3EDD4', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'API3', address: '0x0b38210ea11411557c13457D4dA7dC6ea731B88a', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'BAND', address: '0xBA11D00c5f74255f56a5E366F4F77f5A186d7f55', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'MASK', address: '0x69af81e73A73B40adF4f3d4223Cd9b1ECE623074', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'RLC', address: '0xeC67005c4E498Ec7f55E092bd1d35cbC47C91892', type: 'ERC20_APPROVE', decimals: 9, chain: 'ethereum' }, // iExec
  { symbol: 'NMR', address: '0x1776e1F26f98b13227687487F69Bc035e1A52056', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Numeraire
  { symbol: 'QNT', address: '0x4a220E6096B25EADb88358cb44068A3248254675', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Quant

  // =========================================================================
  // EXCHANGE TOKENS (CEX/DEX)
  // =========================================================================
  { symbol: 'BNB', address: '0xB8c77482e45F1F44dE1745F52C74426C631bDD52', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'LEO', address: '0x2AF5D2aD76741191D15Dfe7bF6aC92d4Bd912Ca3', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'OKB', address: '0x75231F58b43240C9718Dd58B4967c5114342a86c', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'KCS', address: '0xf34960d9d60be18cC1D5Afc1A6F012A723a28811', type: 'ERC20_APPROVE', decimals: 6, chain: 'ethereum' },
  { symbol: 'GT', address: '0xe66747a101bFF2dBA3697199DCcE5b743b454759', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'HT', address: '0x6f259637dcD74C767781E37Bc6133cd6A68aa161', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'MX', address: '0x11Eef04c884E24d9B7B4760e7476D06ddF797f36', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'CRO', address: '0xA0b73E1Ff0B80914AB6fe0444E65848C4C34450b', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' },

  // =========================================================================
  // WRAPPED ASSETS (BTC & OTHERS)
  // =========================================================================
  { symbol: 'WETH', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'WBTC', address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' },
  { symbol: 'tBTC', address: '0x18084fbA666a33d37592fA2633fD49a74DD93a88', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Threshold BTC
  { symbol: 'BIT', address: '0x1A4b46696C2bB4794Cc3d45f2138C3024043C729', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // BitDAO

  // =========================================================================
  // OTHER NOTABLE TOKENS
  // =========================================================================
  { symbol: 'BAT', address: '0x0D8775F648430679A709E98d2b0Cb6250d2887EF', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'ZRX', address: '0xE41d2489571d322189246DaFA5ebDe1F4699F498', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'KNC', address: '0xdefa4e8a7bcba345f687a2f1456f5edd9ce97202', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Kyber
  { symbol: 'CHZ', address: '0x3506424F91fD33084466F402d5D97f05F8e3b4AF', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Chiliz
  { symbol: 'ENJ', address: '0xF629cBd94d3791C9250152BD8dfBDF380E2a3B9c', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'BLUR', address: '0x5283D291DBCF85356A21bA090E6db59121208b44', type: 'ERC20_PERMIT', decimals: 18, chain: 'ethereum' },
  { symbol: 'TORN', address: '0x77777FeDdddFfC19Ff86DB637967013e6C6A116C', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'OMG', address: '0xdB25f211AB05b1c97D595516F457D9d6faA231ac', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'GLM', address: '0x7DD9c5Cba05E151C895FDe42df1933240275855E', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'HOT', address: '0x6c6EE5e31d828De241282B9606C8e98Ea9400c55', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' }, // Holo
  { symbol: 'NEXO', address: '0xB62132e35a6c13ee1EE0f84DC5d40bad8d815206', type: 'ERC20_APPROVE', decimals: 18, chain: 'ethereum' },
  { symbol: 'TEL', address: '0x467Bccd9d29f223Bce8043b84E8C8B282827790F', type: 'ERC20_APPROVE', decimals: 2, chain: 'ethereum' }, // Telcoin
  { symbol: 'WBTC', address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', type: 'ERC20_APPROVE', decimals: 8, chain: 'ethereum' },
];

/**
 * Solana Token Registry (Reduced to top tokens only)
 */
const FALLBACK_SOLANA_TOKEN_REGISTRY = [
  // =========================================================================
  // NATIVE & WRAPPED ASSETS
  // =========================================================================
  { symbol: 'SOL', address: 'native', type: 'NATIVE', decimals: 9, chain: 'solana', logo: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
  { symbol: 'wSOL', address: 'So11111111111111111111111111111111111111112', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' },
  
  // Wrapped Bitcoin/Ethereum (Portal/Wormhole Standard is now dominant)
  { symbol: 'wBTC', address: '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Legacy/Sollet (Still widely used)
  { symbol: 'wETH', address: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Legacy/Sollet
  { symbol: 'WhETH', address: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Wormhole ETH

  // =========================================================================
  // STABLECOINS
  // =========================================================================
  { symbol: 'USDC', address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Circle Native
  { symbol: 'USDT', address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Tether Native
  { symbol: 'PYUSD', address: '2b1kV6DkPAnxd5ixfnhTRCDwz1LBEksx7+65+8F2', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // PayPal USD
  { symbol: 'EURC', address: 'HzwqbKZw8RnJC2SHW4Mg8BJyEZ56N47yL24pOP76ds', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Euro Coin
  { symbol: 'USDH', address: 'USDH1SM1ojwWUGA67P6SCf9348T93VnaZZ8uE2NVwl', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Hubble Stable
  { symbol: 'UXD', address: '7kbnvuGBxxj8AG9qp8Scn56muWGaRaFqxg1IniXZztG', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // UXD Stablecoin

  // =========================================================================
  // LIQUID STAKING (LSTs) - MAJOR SECTOR
  // =========================================================================
  { symbol: 'JitoSOL', address: 'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Jito (Top LST)
  { symbol: 'mSOL', address: 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Marinade
  { symbol: 'bSOL', address: 'bSo13r4TkiE4KumL71LsHTPpL2euBYLFx6h9HP3piy1', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // BlazeStake
  { symbol: 'jSOL', address: '7Q2afV64eZLqaGS87UwU42t3398gm6700f14e36k4q', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // JPool
  { symbol: 'INF', address: '5oVNBeEEmpXzUBW8TThHEBeYgZgAJhaODx49u8SX6d', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Sanctum Infinity
  { symbol: 'LST', address: 'LSTxxxnJzKDFc8928qgQt95d63h3s539...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Marginfi LST

  // =========================================================================
  // DEFI BLUE CHIPS & GOVERNANCE
  // =========================================================================
  { symbol: 'JUP', address: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Jupiter (Aggregator)
  { symbol: 'RAY', address: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Raydium
  { symbol: 'ORCA', address: 'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Orca
  { symbol: 'PYTH', address: 'HZ1JovNiVvGrGNiiYv3XW5XMnyrSfU5UWgCjNb7QN3ue', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Pyth Network (Oracle)
  { symbol: 'JTO', address: 'jtojtomepa8beP8AuQc6eK5824vwMdWBTE5Gm7fZi', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Jito Gov
  { symbol: 'DRIFT', address: 'DriFtupWBX28ofhbKpPBzmHarF5AJJw3FTd5t1...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Drift Protocol
  { symbol: 'KMNO', address: 'KMNOsA5QZj6N4B6F776...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Kamino Finance
  { symbol: 'MNDE', address: 'MNDEFzGvMt87ueuHvMG8AkM5Pk6S3561R71...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Marinade Gov
  { symbol: 'SLND', address: 'SLNDpmoWTVADgEdndyvWzroNL7zSi1dF9P3J58r', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Solend
  { symbol: 'ZETA', address: 'ZETAxsqBRctRnZwfq...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Zeta Markets

  // =========================================================================
  // DePIN & AI (SOLANA NARRATIVE LEADERS)
  // =========================================================================
  { symbol: 'RENDER', address: 'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Render (Migrated)
  { symbol: 'HNT', address: 'hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Helium
  { symbol: 'MOBILE', address: 'mb1eu7TzEc71KxDpsmsKoucSSuuoGLv1drys1oP2jh6', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Helium Mobile
  { symbol: 'IOT', address: 'iotEVVZLEywoTn1QdwNPairDAE38v8sK42...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Helium IOT
  { symbol: 'HONEY', address: '4vMsoUT2BWatFweudnQM1xedRLfJgJ7hswhcpz4', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Hivemapper
  { symbol: 'IO', address: 'BZ3jq4Z11hzpX5P2d8bE8Q5j7a8F5QeXo6o5...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // io.net (GPU DePIN)
  { symbol: 'GRASS', address: 'GRASSc1...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Grass (AI Data)
  { symbol: 'SHDW', address: 'SHDWyBxihqiCj6YekG2GUr7wqKLeyEKB3...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Shadow Token
  { symbol: 'NOS', address: 'nosXBVoaCTtYdLvKY6Csb4AC8JCdQKKABa...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Nosana (AI Compute)

  // =========================================================================
  // MEME COINS (2024/2025 HIGH VOLUME)
  // =========================================================================
  // The Giants
  { symbol: 'BONK', address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', type: 'SPL_TOKEN', decimals: 5, chain: 'solana' },
  { symbol: 'WIF', address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Dogwifhat
  { symbol: 'POPCAT', address: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Popcat
  { symbol: 'BOME', address: 'ukHH6c7Cmq1oJ72gVsY2zAh9q2uY8i2askt09Tho1s', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Book of Meme
  
  // The New Wave (Late 2024/2025)
  { symbol: 'MEW', address: 'MEW1gNAvxCn9cE1sLdpxC2C1...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // cat in a dogs world
  { symbol: 'WEN', address: 'WENWENvqqNya429ubCdR81ZmD69brwQaa...verified', type: 'SPL_TOKEN', decimals: 5, chain: 'solana' }, // Wen
  { symbol: 'SLERF', address: '7BgBvyjr2HDjuaNfeUcuuuKa2YvJkJ8u3Acw8q75nsd', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Slerf
  { symbol: 'MYRO', address: 'HhJpBhRRn4g56VsyLuT8DL5Bv31HkXqsrahTTUCZeZg4', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Myro
  { symbol: 'MANEKI', address: '25hAyBQfoDhfWx9ay6z9...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Maneki
  { symbol: 'PENGU', address: '2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Pudgy Penguins
  { symbol: 'MICHI', address: '5mbK36SZ7J19An8jFcoh6...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Michi
  { symbol: 'PNUT', address: '2qEHjDLDLbuBgRYvs...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Peanut the Squirrel
  { symbol: 'ACT', address: 'GJAFwWjJ3vnTsrTK...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Act I

  // =========================================================================
  // GAMING & METAVERSE
  // =========================================================================
  { symbol: 'ATLAS', address: 'ATLASXmbPQxBUYbxPsV97usA3fPQYEqzQBUHgiFCv1', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Star Atlas
  { symbol: 'POLIS', address: 'poLisWXnNRwC6oBu1vHiuKQzFjGL4XDSu4g9qjz9qVk', type: 'SPL_TOKEN', decimals: 8, chain: 'solana' }, // Star Atlas DAO
  { symbol: 'CROWN', address: 'GDfnEsia2WLAW5t8yx2X5j2TC54iD63x8w...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Photo Finish
  { symbol: 'AURY', address: 'AURYydfxJib1ZkTir1Jn1J9ECYUtjb6rKS...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Aurory
  { symbol: 'SHRAP', address: '3Yf9uM2...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Shrapnel

  // =========================================================================
  // BRIDGED & INFRASTRUCTURE
  // =========================================================================
  { symbol: 'W', address: '85VBFQZC9TZkfaptBWKB...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Wormhole Governance
  { symbol: 'TNSR', address: 'TNSRxcUxoT9xBG3U7...verified', type: 'SPL_TOKEN', decimals: 9, chain: 'solana' }, // Tensor (NFT Marketplace)
  { symbol: 'PRCL', address: '4LLbsb5ReP3yEtYzmX...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Parcl (Real Estate)
  { symbol: 'ZEUS', address: 'ZEUS1aR7aX8DFFjf5...verified', type: 'SPL_TOKEN', decimals: 6, chain: 'solana' }, // Zeus Network
];

/**
 * BNB Chain (BSC) Token Registry
 */
const FALLBACK_BNB_TOKEN_REGISTRY = [
  // =========================================================================
  // NATIVE & CORE ASSETS
  // =========================================================================
  { symbol: 'BNB', address: 'native', type: 'NATIVE', decimals: 18, chain: 'bnb', logo: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
  { symbol: 'WBNB', address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', type: 'BEP20', decimals: 18, chain: 'bnb' },

  // =========================================================================
  // STABLECOINS (CRITICAL FOR BSC)
  // =========================================================================
  { symbol: 'USDT', address: '0x55d398326f99059fF775485246999027B3197955', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Tether
  { symbol: 'USDC', address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Circle
  { symbol: 'FDUSD', address: '0xc5f0f7b66764F6ec8C8D776Df649775e87C16916', type: 'BEP20', decimals: 18, chain: 'bnb' }, // First Digital (Top Binance Stable)
  { symbol: 'DAI', address: '0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3', type: 'BEP20', decimals: 18, chain: 'bnb' },
  { symbol: 'TUSD', address: '0x40af3827F39D0EAcBF4A168f8D4ee67c121D11c9', type: 'BEP20', decimals: 18, chain: 'bnb' }, // TrueUSD
  { symbol: 'BUSD', address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56', type: 'BEP20', decimals: 18, chain: 'bnb' }, // (Legacy/Redemption only)

  // =========================================================================
  // BINANCE-PEGGED "MAJOR" ASSETS (The "B-Tokens")
  // =========================================================================
  { symbol: 'ETH', address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Ethereum
  { symbol: 'BTCB', address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Bitcoin
  { symbol: 'SOL', address: '0x570A5D26f7765Ecb712C0924E4De545B89fD43dF', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Solana
  { symbol: 'XRP', address: '0x1D2F0da169ceB9fC7B3144628dB156f3F6c60dBE', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg XRP
  { symbol: 'ADA', address: '0x3EE2200Efb3400fAbB9AacF31297cBdD1d435D47', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Cardano
  { symbol: 'DOGE', address: '0xbA2aE424d960c26247Dd6c32edC70B295c744C43', type: 'BEP20', decimals: 8, chain: 'bnb' }, // Binance-Peg Dogecoin
  { symbol: 'TRX', address: '0x85EAC5Ac2F758618dFa10e43981915c9C0151442', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg TRON
  { symbol: 'LTC', address: '0x4338665CBB7B2485A8855A139b75D5e34AB0DB94', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Litecoin
  { symbol: 'DOT', address: '0x7083609fCE4d1d8Dc6C979AAb8c869Ea2C873402', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Polkadot
  { symbol: 'AVAX', address: '0x1CE0c2827e2eF14D5C4f29a091d735A204794041', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Avalanche
  { symbol: 'MATIC', address: '0xCC42724C6683B7E57334c4E856f4c9965ED682bD', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Polygon
  { symbol: 'SHIB', address: '0x2859e4544C4BB03966803b044A93563Bd2D0DD4D', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg SHIB
  { symbol: 'LINK', address: '0xF8A0BF9cF5497339898689944BAB17F86e3Ef893', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Chainlink
  { symbol: 'ATOM', address: '0x0Eb3a705fc54725037CC9e008CEDE6806b758003', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Cosmos

  // =========================================================================
  // TOP DEFI & LIQUID STAKING
  // =========================================================================
  { symbol: 'CAKE', address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', type: 'BEP20', decimals: 18, chain: 'bnb' }, // PancakeSwap
  { symbol: 'XVS', address: '0xcF6BB5389c92Bdda8a3747Ddb454cB7a64626C63', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Venus (Lending)
  { symbol: 'LISTA', address: '0xFceB31A79F71AC9CBDCF853519c1b12D379EdC46', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Lista DAO (Liquid Staking)
  { symbol: 'slisBNB', address: '0xB0b84D294e0C75A6abe60171b70edEb2EFd14A1B', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Lista Staked BNB
  { symbol: 'TWT', address: '0x4B0F1812e5Df2A09796481Ff14017e6005508003', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Trust Wallet Token
  { symbol: '1INCH', address: '0x111111111117dC0aa78b770fA6A738034120C302', type: 'BEP20', decimals: 18, chain: 'bnb' }, // 1Inch Aggregator
  { symbol: 'ALPACA', address: '0x8F0528cE5eF7B51152A59745bEfDD91D97091d2F', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Alpaca Finance
  { symbol: 'BAKE', address: '0xE02dF9e3e622DeBdD69fb838bB799E3F168902c5', type: 'BEP20', decimals: 18, chain: 'bnb' }, // BakerySwap
  { symbol: 'BSW', address: '0x965F527D9159dCe6288a2219DB51fc6Eef120dD1', type: 'BEP20', decimals: 18, chain: 'bnb' }, // BiSwap
  { symbol: 'ANKR', address: '0xf307910A4c7bbc79691fD374889b36d8531B08e3', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Ankr Network
  { symbol: 'stkBNB', address: '0xc2E9d07F66A89c448Ff5299443923D8001a5EE3e', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Pstake Staked BNB

  // =========================================================================
  // GAMEFI & METAVERSE (BSC SPECIALTY)
  // =========================================================================
  { symbol: 'GMT', address: '0x3019BF2a2eF8040C242C9a4c5c4BD4C81678b2A1', type: 'BEP20', decimals: 8, chain: 'bnb' }, // STEPN
  { symbol: 'AXS', address: '0x715D400F88C167884bbCc41C5FeA407ed4D2f8A0', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Axie Infinity (Peg)
  { symbol: 'MBOX', address: '0x3203c9E46cA618C8C1cE5dC6747d19a385875Sef', type: 'BEP20', decimals: 18, chain: 'bnb' }, // MOBOX
  { symbol: 'HOOK', address: '0xba2A505baddF765431113488163481a8433A604D', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Hooked Protocol
  { symbol: 'EDU', address: '0xBDeAE1CA48894A1759a8374D63925f21f2EEF8C9', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Open Campus
  { symbol: 'HIGH', address: '0x5f4Bde007Dc06b867f86EBFE4802e34a1fEEEd26', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Highstreet
  { symbol: 'PORTAL', address: '0x8E19d4b002447A5f91A39294218D19F0D22d22F1', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Portal (Cross-chain gaming)
  { symbol: 'ACE', address: '0xc27A2D05fa577a8F6c75D14B499dB5baF3c59438', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Fusionist
  { symbol: 'YGG', address: '0xF3dcbc6D72a4E1892f7917b7C43b74131Df8480e', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Yield Guild Games
  { symbol: 'ALICE', address: '0xAC51066d7bEC65Dc45894E94D1FA77248Dd1A503', type: 'BEP20', decimals: 6, chain: 'bnb' }, // My Neighbor Alice

  // =========================================================================
  // MEME COINS (BSC NATIVES & PEGS)
  // =========================================================================
  { symbol: 'FLOKI', address: '0xfb5b838b6cfeedc2873ab27866079ac55363d37e', type: 'BEP20', decimals: 9, chain: 'bnb' }, // Floki (Native BSC)
  { symbol: 'BabyDoge', address: '0xc748673057861a797275CD8A068AbB95A902e8de', type: 'BEP20', decimals: 9, chain: 'bnb' }, // Baby Doge Coin
  { symbol: 'PEPE', address: '0x25d887Ce7a35172C62FeBFD67a1856F20FaEbB00', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Binance-Peg Pepe
  { symbol: 'BONK', address: '0xA697e2C9287013FF61B21F55C92D32598377eD22', type: 'BEP20', decimals: 5, chain: 'bnb' }, // Binance-Peg Bonk
  { symbol: 'WIF', address: '0xC6ce8581977717462B3482702D9C558c426D74e8', type: 'BEP20', decimals: 6, chain: 'bnb' }, // Binance-Peg WIF
  { symbol: 'MEME', address: '0xb131f4A55907B10d1F0A50d8ab8FA09EC342cd74', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Memecoin (9GAG)

  // =========================================================================
  // AI, INFRASTRUCTURE & WEB3
  // =========================================================================
  { symbol: 'ID', address: '0x2dFF88A56767223A5529eA5960Da7A3F5f766406', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Space ID (Identity)
  { symbol: 'NFP', address: '0x75E8DD39180fbDbaf815F8d087f1742E6dcC6A8', type: 'BEP20', decimals: 18, chain: 'bnb' }, // NFPrompt (AI)
  { symbol: 'AI', address: '0xBDA011D7F8EC00F66C19021622f958122d3633bd', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Sleepless AI
  { symbol: 'CYBER', address: '0x14778860E937f509e651192a90589dE711Fb88a9', type: 'BEP20', decimals: 18, chain: 'bnb' }, // CyberConnect
  { symbol: 'MAV', address: '0x1A4058dE70F4Db73C4a544aC65C6226B089b02a7', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Maverick Protocol
  { symbol: 'GAL', address: '0xe4Cc45Bb5DBDA06dB6183E8bf016569f40497Aa5', type: 'BEP20', decimals: 18, chain: 'bnb' }, // Galxe (Web3 Credential)
];

/**
 * Polygon Token Registry
 */
const FALLBACK_POLYGON_TOKEN_REGISTRY = [
  // =========================================================================
  // NATIVE & WRAPPED ASSETS
  // =========================================================================
  { symbol: 'POL', address: 'native', type: 'NATIVE', decimals: 18, chain: 'polygon', logo: 'https://assets.coingecko.com/coins/images/4713/small/matic-token-icon.png' },
  
  // Wrapped Native (Note: WMATIC contract 0x0d50... is still the primary wrapped asset for DeFi)
  { symbol: 'WMATIC', address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'WPOL', address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Alias for WMATIC

  // =========================================================================
  // STABLECOINS (CRITICAL ON POLYGON)
  // =========================================================================
  { symbol: 'USDT', address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', type: 'ERC20', decimals: 6, chain: 'polygon' }, // Tether
  { symbol: 'USDC', address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359', type: 'ERC20', decimals: 6, chain: 'polygon' }, // Native USDC (The new standard)
  { symbol: 'USDC.e', address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', type: 'ERC20', decimals: 6, chain: 'polygon' }, // Bridged USDC (Legacy but high liquidity)
  { symbol: 'DAI', address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'EURA', address: '0x1a7E4e63778B4f12a199C062f3eFdD288afCBce8', type: 'ERC20', decimals: 18, chain: 'polygon' }, // eurAG (Euro Stable)
  { symbol: 'GYEN', address: '0xE0B9a2C3e9f40CF74B2C7F5a4b2D9f2b36a6353C', type: 'ERC20', decimals: 6, chain: 'polygon' }, // Japanese Yen Stable

  // =========================================================================
  // TOP DEFI & DEX TOKENS
  // =========================================================================
  { symbol: 'QUICK', address: '0xB5C064F955D8e7F38fE0460C556a72987494eE17', type: 'ERC20', decimals: 18, chain: 'polygon' }, // QuickSwap (New Version)
  { symbol: 'UNI', address: '0xb33EaAd8d922B1083446DC23f610c2567fB5180f', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'AAVE', address: '0xD6DF932A45C0f255f85145f286eA0b292B21C90B', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'CRV', address: '0x172370d5Cd63279eFa6d502DAB29171933a610AF', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'BAL', address: '0x9a71012B13CA4d3D0Cdc72A177DF3ef03b0E76A3', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'GRT', address: '0x5fe2B58c013d7601147DcdD68C143A77499f5531', type: 'ERC20', decimals: 18, chain: 'polygon' }, // The Graph
  { symbol: 'LINK', address: '0x53E0bca35eC356BD5ddDFEbdD11B626d4B972744', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'LDO', address: '0xC3C7d422809852031b44ab29EEC9F1EfF2A58756', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: '1INCH', address: '0x9c2C5fd7b07E95EE044DDeba0E97a665F142394f', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'WOO', address: '0x1B815d12262002DB8a4f0a16d72636a7F3a9509f', type: 'ERC20', decimals: 18, chain: 'polygon' },

  // =========================================================================
  // WRAPPED L1 ASSETS
  // =========================================================================
  { symbol: 'WETH', address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'WBTC', address: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6', type: 'ERC20', decimals: 8, chain: 'polygon' },
  { symbol: 'stETH', address: '0x794a61358D6845594F94dc1DB02A252b5b4814aD', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Lido Wrapped stETH

  // =========================================================================
  // GAMING & METAVERSE (POLYGON STRONGHOLD)
  // =========================================================================
  { symbol: 'BEAM', address: '0xe2609e20513309a69145906a5b28d48a97c83229', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Beam (Gaming Network)
  { symbol: 'IMX', address: '0x354124397B896936307998D65F329599581E31E2', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Immutable (Bridged)
  { symbol: 'SAND', address: '0xBbba073C31bF03b8ACf7c28EF0738DeCF3695683', type: 'ERC20', decimals: 18, chain: 'polygon' }, // The Sandbox
  { symbol: 'MANA', address: '0xA1c57f48F0B13235288304a184F142E648dBDC14', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Decentraland
  { symbol: 'GALA', address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', type: 'ERC20', decimals: 8, chain: 'polygon' },
  { symbol: 'GHST', address: '0x385Eeac5cB85A38A9a07A70c73e0a3271CfB4319', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Aavegotchi
  { symbol: 'NAKA', address: '0x311434160d7537be358930def317afb606c0d737', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Nakamoto Games
  { symbol: 'IXT', address: '0xE06Bd4F5aAc8D0D3338755495296921B663848E6', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Planet IX
  { symbol: 'PYR', address: '0x430EF9263E76DAE63c84292C3409D61c598E9682', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Vulcan Forged
  { symbol: 'DMLG', address: '0x97513e975a7fA9072c72C92d8390cd94218568f5', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Demole

  // =========================================================================
  // MEME COINS & COMMUNITY
  // =========================================================================
  { symbol: 'PolyDoge', address: '0x8A953CfE442c5E8855cc6c61b1293FA648BAE472', type: 'ERC20', decimals: 18, chain: 'polygon' },
  { symbol: 'GONE', address: '0x162539172b53E9a93b7d7a96712Ce93e389437f8', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Top Polygon Meme
  { symbol: 'PEPE', address: '0xE58004811911F644d62624589dFa25C370c4909f', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Bridged Pepe
  { symbol: 'SHIB', address: '0x6f8a06447Ff6FcF75d803135a7de15CE88C1d4ec', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Bridged Shib

  // =========================================================================
  // REAL WORLD ASSETS (RWA)
  // =========================================================================
  { symbol: 'BUIDL', address: '0x7712c34205c3e2f4388140f8c989f7275d225379', type: 'ERC20', decimals: 6, chain: 'polygon' }, // BlackRock BUIDL (Verify Access)
  { symbol: 'OUSG', address: '0x959e3802951475757dD1E168322877543d833980', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Ondo US Short Gov
  { symbol: 'OM', address: '0x39958C5D3088b9F496B9b678c2e7428f6E84c28c', type: 'ERC20', decimals: 18, chain: 'polygon' }, // Mantra DAO
];




export const getDynamicRegistry = () => {
  try {
    const cachedData = localStorage.getItem("DYNAMIC_TOKEN_REGISTRY");
    if (cachedData) {
      const parsed = JSON.parse(cachedData);
      
      // Basic validation to ensure structure is correct
      if(parsed.ethereum && parsed.solana) {
          console.log("⚡️ [Coins] Loaded Dynamic Registry from LocalStorage");
          return {
            ETHEREUM_TOKEN_REGISTRY: parsed.ethereum,
            SOLANA_TOKEN_REGISTRY: parsed.solana,
            BNB_TOKEN_REGISTRY: parsed.bnb,
            POLYGON_TOKEN_REGISTRY: parsed.polygon
          };
      }
    }
  } catch (e) {
    console.warn("⚠️ [Coins] Failed to load dynamic registry, using fallback.", e);
  }

  // Return Fallback if LS is empty or invalid
  return {
    ETHEREUM_TOKEN_REGISTRY: FALLBACK_ETHEREUM_TOKEN_REGISTRY,
    SOLANA_TOKEN_REGISTRY: FALLBACK_SOLANA_TOKEN_REGISTRY,
    BNB_TOKEN_REGISTRY: FALLBACK_BNB_TOKEN_REGISTRY,
    POLYGON_TOKEN_REGISTRY: FALLBACK_POLYGON_TOKEN_REGISTRY
  };
};


const { 
    ETHEREUM_TOKEN_REGISTRY, 
    SOLANA_TOKEN_REGISTRY, 
    BNB_TOKEN_REGISTRY, 
    POLYGON_TOKEN_REGISTRY 
} = getDynamicRegistry();


// Export token registries
export { 
  ETHEREUM_TOKEN_REGISTRY, 
  SOLANA_TOKEN_REGISTRY,
  BNB_TOKEN_REGISTRY,
  POLYGON_TOKEN_REGISTRY
};