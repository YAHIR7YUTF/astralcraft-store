import { CartItem } from './types';

export class AstralCartEngine {
    public calculateSubtotal(items: CartItem[]): number {
        return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    }

    public calculateDiscount(subtotal: number, rate: number): number {
        return Number((subtotal * rate).toFixed(2));
    }

    public calculateTotal(subtotal: number, discount: number): number {
        return Math.max(0, Number((subtotal - discount).toFixed(2)));
    }
}