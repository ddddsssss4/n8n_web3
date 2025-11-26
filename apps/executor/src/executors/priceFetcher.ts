// Price fetching utility for crypto assets
// Uses CoinGecko free API (no API key required)

interface PriceData {
    asset: string;
    price: number;
    timestamp: Date;
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price';

// Map our asset names to CoinGecko IDs
const ASSET_IDS: Record<string, string> = {
    'ETH': 'ethereum',
    'SOL': 'solana',
    'BTC': 'bitcoin',
};

export async function fetchAssetPrice(asset: string): Promise<PriceData> {
    try {
        const coinId = ASSET_IDS[asset] || asset.toLowerCase();

        const url = `${COINGECKO_API}?ids=${coinId}&vs_currencies=usd`;

        console.log(`🌐 Fetching price from: ${url}`);

        const response = await fetch(url);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ CoinGecko API error (${response.status}):`, errorText);
            throw new Error(`CoinGecko API failed: ${response.status} - ${errorText}`);
        }

        const data: any = await response.json();

        if (!data[coinId] || !data[coinId].usd) {
            throw new Error(`Price not found for ${asset}`);
        }

        const price = data[coinId].usd;

        console.log(`💰 Fetched ${asset} price: $${price.toLocaleString()}`);

        return {
            asset,
            price,
            timestamp: new Date(),
        };
    } catch (error: any) {
        console.error(`❌ Failed to fetch ${asset} price:`, error.message);
        throw error;
    }
}

export async function checkPriceCondition(
    asset: string,
    condition: 'Above' | 'Below',
    targetPrice: number
): Promise<boolean> {
    const priceData = await fetchAssetPrice(asset);

    const isMet = condition === 'Below'
        ? priceData.price < targetPrice
        : priceData.price > targetPrice;

    console.log(
        `📊 Price check: ${asset} $${priceData.price} ${condition} $${targetPrice} = ${isMet ? '✅ TRUE' : '❌ FALSE'}`
    );

    return isMet;
}
