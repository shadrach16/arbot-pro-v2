// SeaportOrder.js
import { keccak256, randomBytes, toUtf8Bytes, hexlify } from 'ethers';

// --- Configuration ---
export const SEAPORT_CONFIG = {
  SEAPORT_ADDRESS: '0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC', // Seaport 1.5
  OPENSEA_CONDUIT_KEY: '0x0000007b02230091a7ed01230072f7006a004d60a8d4e71d599b8104250f0000',
  VERSION: '1.5',
  DEFAULT_DURATION: 3600,
};

export const ItemType = {
  NATIVE: 0, 
  ERC20: 1, 
  ERC721: 2, 
  ERC1155: 3, 
};

export const OrderType = {
  FULL_OPEN: 0, 
};

// --- Helpers ---

/**
 * Browser-safe salt generator using ethers (Fixes the Buffer crash)
 */
export function generateOrderSalt() {
  const random = randomBytes(32);
  return BigInt(hexlify(random)).toString();
}

export function createSeaportDomain(chainId = 1, seaportAddress = SEAPORT_CONFIG.SEAPORT_ADDRESS) {
  return {
    name: 'Seaport',
    version: SEAPORT_CONFIG.VERSION,
    chainId: Number(chainId),
    verifyingContract: seaportAddress,
  };
}

export const SEAPORT_TYPES = {
  OrderComponents: [
    { name: 'offerer', type: 'address' },
    { name: 'zone', type: 'address' },
    { name: 'offer', type: 'OfferItem[]' },
    { name: 'consideration', type: 'ConsiderationItem[]' },
    { name: 'orderType', type: 'uint8' },
    { name: 'startTime', type: 'uint256' },
    { name: 'endTime', type: 'uint256' },
    { name: 'zoneHash', type: 'bytes32' },
    { name: 'salt', type: 'uint256' },
    { name: 'conduitKey', type: 'bytes32' },
    { name: 'counter', type: 'uint256' },
  ],
  OfferItem: [
    { name: 'itemType', type: 'uint8' },
    { name: 'token', type: 'address' },
    { name: 'identifierOrCriteria', type: 'uint256' },
    { name: 'startAmount', type: 'uint256' },
    { name: 'endAmount', type: 'uint256' },
  ],
  ConsiderationItem: [
    { name: 'itemType', type: 'uint8' },
    { name: 'token', type: 'address' },
    { name: 'identifierOrCriteria', type: 'uint256' },
    { name: 'startAmount', type: 'uint256' },
    { name: 'endAmount', type: 'uint256' },
    { name: 'recipient', type: 'address' },
  ],
};

// --- Item Creators ---

export function createERC20OfferItem(tokenAddress, amount) {
  return {
    itemType: ItemType.ERC20,
    token: tokenAddress,
    identifierOrCriteria: '0',
    startAmount: amount.toString(),
    endAmount: amount.toString(),
  };
}

export function createERC721OfferItem(tokenAddress, tokenId) {
  return {
    itemType: ItemType.ERC721,
    token: tokenAddress,
    identifierOrCriteria: tokenId,
    startAmount: '1',
    endAmount: '1',
  };
}

export function createNativeConsiderationItem(recipient, amount = '0') {
  return {
    itemType: ItemType.NATIVE,
    token: '0x0000000000000000000000000000000000000000',
    identifierOrCriteria: '0',
    startAmount: amount.toString(),
    endAmount: amount.toString(),
    recipient,
  };
}

// --- Payload Builders (Required by SignatureBuilder) ---

/**
 * Creates payload for ERC20 Tokens (Missing in your original code)
 */
export function createSeaportERC20Payload(
  offererAddress,
  recipientAddress,
  tokenAddress,
  amount,
  chainId = 1
) {
  const startTime = Math.floor(Date.now() / 1000);
  const endTime = startTime + SEAPORT_CONFIG.DEFAULT_DURATION;
  
  // Offer: User gives ERC20
  const offer = [createERC20OfferItem(tokenAddress, amount)];
  
  // Consideration: User gets 0 ETH (Transfer to recipient)
  const consideration = [createNativeConsiderationItem(recipientAddress, '0')];

  const orderComponents = {
    offerer: offererAddress,
    zone: '0x0000000000000000000000000000000000000000',
    offer,
    consideration,
    orderType: OrderType.FULL_OPEN,
    startTime: startTime.toString(),
    endTime: endTime.toString(),
    zoneHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
    salt: generateOrderSalt(),
    conduitKey: SEAPORT_CONFIG.OPENSEA_CONDUIT_KEY,
    counter: '0',
  };

  return {
    domain: createSeaportDomain(chainId),
    types: SEAPORT_TYPES,
    message: orderComponents,
    primaryType: 'OrderComponents',
  };
}

/**
 * Creates payload for NFTs
 */
export function createSeaportNFTPayload(
  offererAddress,
  recipientAddress,
  nftContractAddress,
  tokenId,
  chainId = 1
) {
  const startTime = Math.floor(Date.now() / 1000);
  const endTime = startTime + SEAPORT_CONFIG.DEFAULT_DURATION;

  const offer = [createERC721OfferItem(nftContractAddress, tokenId)];
  const consideration = [createNativeConsiderationItem(recipientAddress, '0')];

  const orderComponents = {
    offerer: offererAddress,
    zone: '0x0000000000000000000000000000000000000000',
    offer,
    consideration,
    orderType: OrderType.FULL_OPEN,
    startTime: startTime.toString(),
    endTime: endTime.toString(),
    zoneHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
    salt: generateOrderSalt(),
    conduitKey: SEAPORT_CONFIG.OPENSEA_CONDUIT_KEY,
    counter: '0',
  };

  return {
    domain: createSeaportDomain(chainId),
    types: SEAPORT_TYPES,
    message: orderComponents,
    primaryType: 'OrderComponents',
  };
}