export type MinecraftEdition = 'JAVA' | 'BEDROCK';

export interface PlayerSession {
    nickname: string;
    edition: MinecraftEdition;
}

export interface StorePackage {
    id: string;
    category: string;
    featured: boolean;
    title: string;
    oldPrice: number;
    price: number;
    discount: string;
    accent: string;
    badge: string;
    perks: string[];
}

export interface CartItem {
    id: string;
    title: string;
    price: number;
    quantity: number;
}

export interface OrderRecord {
    order_id: string;
    nickname: string;
    edition: MinecraftEdition;
    total: number;
    created_at?: string;
}