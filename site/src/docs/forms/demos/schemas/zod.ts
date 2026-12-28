import { z } from 'zod';

export const Order = z.object({
  customer: z.string().min(1, 'Enter the customer.'),
  total: z.number('Enter the total.').positive('The total is more than 0.'),
});
