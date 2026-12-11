import { MinecraftEdition } from './types';

export function isValidMinecraftNick(nick: string, edition: MinecraftEdition): boolean {
    const trimmed = nick.trim();
    if (trimmed.length < 3 || trimmed.length > 20) return false;
    if (edition === 'BEDROCK') {
        return /^\.?[A-Za-z0-9_ ]{2,19}$/.test(trimmed);
    }
    return /^[A-Za-z0-9_]{3,16}$/.test(trimmed);
}

export function normalizeCoupon(code: string): string {
    return code.trim().toUpperCase();
}