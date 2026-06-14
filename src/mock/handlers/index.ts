import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { bookingsHandlers } from './bookings';
import { pricingHandlers } from './pricing';
import { revenueHandlers } from './revenue';
import { systemHandlers } from './system';

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...bookingsHandlers,
  ...pricingHandlers,
  ...revenueHandlers,
  ...systemHandlers,
];
