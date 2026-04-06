import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatQuantity(unit: string | undefined, quantity: number): string {
  const baseUnit = unit?.trim() || 'unit';
  
  // Parse the numeric part and string part (e.g. "50 g", "1 bunch", "dozen", "kg")
  const match = baseUnit.match(/^([\d.]+)?\s*([a-zA-Z].*)$/i);
  
  if (match) {
    const amountVal = match[1] ? parseFloat(match[1]) : 1;
    let unitText = match[2].trim();
    
    const totalAmount = amountVal * quantity;
    
    // Convert 1000g to 1kg if applicable
    if (totalAmount >= 1000 && (unitText.toLowerCase() === 'g' || unitText.toLowerCase() === 'gm')) {
      return `${totalAmount / 1000} kg`;
    }
    
    // Pluralization logic for certain non-metric units
    const needsPlural = totalAmount > 1 || (quantity > 1);
    const metricUnits = ['g', 'gm', 'kg', 'ml', 'l', 'oz', 'lb', 'dozen'];
    
    if (needsPlural && !metricUnits.includes(unitText.toLowerCase())) {
       if (unitText.toLowerCase() === 'bunch') unitText = 'bunches';
       else if (!unitText.endsWith('s')) unitText += 's';
    }
    
    return `${totalAmount} ${unitText}`;
  }
  
  // Fallback if parsing fails
  return `${quantity} ${baseUnit}`;
}
