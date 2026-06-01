// Mock data mirroring the Figma mockups. Swap these out for real API
// responses once the Express backend is wired up (see api/* modules).

export const airports = [
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand' },
  { code: 'CNX', name: 'Chiang Mai International Airport', city: 'Chiang Mai', country: 'Thailand' },
  { code: 'HKT', name: 'Phuket International Airport', city: 'Phuket', country: 'Thailand' },
  { code: 'UTH', name: 'Udon Thani International Airport', city: 'Udon Thani', country: 'Thailand' },
  { code: 'KBV', name: 'Krabi International Airport', city: 'Krabi', country: 'Thailand' },
  { code: 'HDY', name: 'Hat Yai International Airport', city: 'Songkhla', country: 'Thailand' },
  { code: 'NRT', name: 'Narita International Airport', city: 'Tokyo', country: 'Japan' },
  { code: 'KIX', name: 'Kansai International Airport', city: 'Osaka', country: 'Japan' },
  { code: 'ICN', name: 'Incheon International Airport', city: 'Seoul', country: 'South Korea' },
  { code: 'SIN', name: 'Changi Airport', city: 'Singapore', country: 'Singapore' },
  { code: 'HKG', name: 'Hong Kong International Airport', city: 'Hong Kong', country: 'Hong Kong' },
  { code: 'TPE', name: 'Taoyuan International Airport', city: 'Taipei', country: 'Taiwan' },
  { code: 'KUL', name: 'Kuala Lumpur International Airport', city: 'Kuala Lumpur', country: 'Malaysia' },
  { code: 'SGN', name: 'Tan Son Nhat International Airport', city: 'Ho Chi Minh City', country: 'Vietnam' },
  { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'United Kingdom' },
];

export const aircraftTypes = [
  { id: 'AT01', name: 'Airbus A320-200', count: 4 },
  { id: 'AT02', name: 'Airbus A330-300', count: 2 },
  { id: 'AT03', name: 'Airbus A350-900', count: 3 },
  { id: 'AT04', name: 'Boeing 737-800', count: 3 },
  { id: 'AT05', name: 'Boeing 777-300ER', count: 3 },
];

export const aircraftByType = {
  AT01: [
    { no: 'AC001', manufactured: '2018-03-15', status: 'Active' },
    { no: 'AC002', manufactured: '2018-05-20', status: 'Active' },
    { no: 'AC003', manufactured: '2018-11-10', status: 'Active' },
    { no: 'AC004', manufactured: '2023-01-10', status: 'Maintenance' },
  ],
  AT02: [
    { no: 'AC005', manufactured: '2019-06-12', status: 'Active' },
    { no: 'AC006', manufactured: '2020-02-08', status: 'Active' },
  ],
  AT03: [
    { no: 'AC015', manufactured: '2021-09-01', status: 'Active' },
    { no: 'AC016', manufactured: '2022-03-19', status: 'Active' },
    { no: 'AC017', manufactured: '2022-08-30', status: 'Maintenance' },
  ],
  AT04: [
    { no: 'AC009', manufactured: '2017-04-22', status: 'Active' },
    { no: 'AC010', manufactured: '2018-07-14', status: 'Active' },
    { no: 'AC011', manufactured: '2019-12-03', status: 'Active' },
  ],
  AT05: [
    { no: 'AC012', manufactured: '2020-05-17', status: 'Active' },
    { no: 'AC013', manufactured: '2021-01-25', status: 'Active' },
    { no: 'AC014', manufactured: '2021-11-09', status: 'Active' },
  ],
};

export const seatConfigs = [
  { no: 'AC001', model: 'Airbus A320-200', totalSeats: 180, classes: 'B/E' },
  { no: 'AC002', model: 'Airbus A320-200', totalSeats: 180, classes: 'B/E' },
  { no: 'AC003', model: 'Airbus A320-200', totalSeats: 180, classes: 'B/E' },
  { no: 'AC004', model: 'Airbus A330-300', totalSeats: 290, classes: 'B/E' },
  { no: 'AC005', model: 'Airbus A330-300', totalSeats: 290, classes: 'B/E' },
  { no: 'AC006', model: 'Airbus A330-300', totalSeats: 320, classes: 'F/B/E' },
  { no: 'AC009', model: 'Boeing 737-800', totalSeats: 160, classes: 'B/E' },
  { no: 'AC011', model: 'Boeing 777-300ER', totalSeats: 350, classes: 'F/B/E' },
  { no: 'AC015', model: 'Airbus A350-900', totalSeats: 320, classes: 'F/B/E' },
];

export const seatClassBreakdown = {
  AC011: { first: 20, business: 80, economy: 250 },
};

export const passengers = [
  { id: 'P001', name: 'Phureeruch Satithangkul', country: 'Thailand', passport: 'TH000001', dob: '2002-05-10' },
  { id: 'P002', name: 'Ivan Luwongsupakit', country: 'Thailand', passport: 'TH000002', dob: '2003-02-14' },
  { id: 'P003', name: 'Kawinpob Ammuaywittayakul', country: 'Thailand', passport: 'TH000003', dob: '2002-11-20' },
  { id: 'P004', name: 'Panyakorn Lohaviboonsap', country: 'Thailand', passport: 'TH000004', dob: '2002-08-05' },
  { id: 'P005', name: 'Korapin Manoprasertkoon', country: 'Thailand', passport: 'TH000005', dob: '2003-01-30' },
  { id: 'P006', name: 'Pawarut Kamnungwut', country: 'Thailand', passport: 'TH000006', dob: '2002-12-12' },
  { id: 'P007', name: 'Somchai Jaidee', country: 'Thailand', passport: 'TH2000007', dob: '1985-04-15' },
];

export const bookings = [
  { no: 'BK1016', flightNo: 'TG407', passengers: 2, from: 'BKK', to: 'ICN', segments: 1, total: 84000, booked: 'Mar 25', status: 'Confirmed' },
  { no: 'BK1015', flightNo: 'TG207', passengers: 3, from: 'BKK', to: 'CNX', segments: 1, total: 120900, booked: 'Mar 25', status: 'Confirmed' },
  { no: 'BK1014', flightNo: 'TG301', passengers: 1, from: 'BKK', to: 'HKG', segments: 1, total: 45000, booked: 'Mar 25', status: 'Confirmed' },
  { no: 'BK1013', flightNo: 'TG302', passengers: 3, from: 'HKG', to: 'ICN', segments: 1, total: 60000, booked: 'Mar 25', status: 'Cancelled' },
  { no: 'BK1012', flightNo: 'TG801', passengers: 4, from: 'DXB', to: 'BKK', segments: 2, total: 335000, booked: 'Mar 25', status: 'Cancelled' },
  { no: 'BK1011', flightNo: 'TG501', passengers: 3, from: 'ICN', to: 'BKK', segments: 2, total: 98000, booked: 'Mar 25', status: 'Confirmed' },
  { no: 'BK1010', flightNo: 'TG102', passengers: 4, from: 'CNX', to: 'BKK', segments: 1, total: 129000, booked: 'Mar 24', status: 'Confirmed' },
  { no: 'BK1009', flightNo: 'TG103', passengers: 3, from: 'ICN', to: 'HKG', segments: 1, total: 55800, booked: 'Mar 24', status: 'Confirmed' },
  { no: 'BK1008', flightNo: 'TG556', passengers: 7, from: 'DXB', to: 'ICN', segments: 2, total: 8800, booked: 'Mar 24', status: 'Cancelled' },
  { no: 'BK1007', flightNo: 'TG707', passengers: 3, from: 'BKK', to: 'DXB', segments: 1, total: 79500, booked: 'Mar 24', status: 'Confirmed' },
  { no: 'BK1006', flightNo: 'TG302', passengers: 1, from: 'BKK', to: 'HKG', segments: 1, total: 59000, booked: 'Mar 23', status: 'Confirmed' },
  { no: 'BK1005', flightNo: 'TG404', passengers: 1, from: 'CNX', to: 'ICN', segments: 1, total: 9500, booked: 'Mar 23', status: 'Confirmed' },
  { no: 'BK1004', flightNo: 'TG401', passengers: 1, from: 'HKG', to: 'BKK', segments: 2, total: 45400, booked: 'Mar 23', status: 'Confirmed' },
  { no: 'BK1003', flightNo: 'TG105', passengers: 5, from: 'ICN', to: 'DXB', segments: 1, total: 450700, booked: 'Mar 23', status: 'Confirmed' },
  { no: 'BK1002', flightNo: 'TG501', passengers: 2, from: 'BKK', to: 'ICN', segments: 1, total: 25000, booked: 'Mar 23', status: 'Confirmed' },
  { no: 'BK1001', flightNo: 'TG701', passengers: 1, from: 'BKK', to: 'DXB', segments: 1, total: 34000, booked: 'Mar 23', status: 'Cancelled' },
];

export const bookingDetail = {
  no: 'BK1015',
  status: 'Confirmed',
  passengers: [
    { name: 'Korapin Manoprasertkoon', passport: 'TH000005' },
    { name: 'Pawarut Kamnungwut', passport: 'TH000006' },
  ],
  itinerary: [
    { flight: 'TG407', route: 'BKK – ICN', departure: '26 Mar 23:10', arrival: '27 Mar 06:35', passenger: 'Korapin M.', cls: 'Business', price: 42000 },
    { flight: 'TG407', route: 'BKK – ICN', departure: '26 Mar 23:10', arrival: '27 Mar 06:35', passenger: 'Pawarut K.', cls: 'Business', price: 42000 },
  ],
  payment: { ref: 'REF-1001', amount: 84000 },
};

export const flights = [
  { no: 'TG201', from: 'BKK', to: 'HKT', route: 'Bangkok → Phuket', depTime: '09:00', arrTime: '10:25', duration: '1h 25m', status: 'Departed', load: 0.85, bar: 'red' },
  { no: 'TG407', from: 'BKK', to: 'ICN', route: 'Bangkok → South Korea', depTime: '23:10', arrTime: '06:35', duration: '5h 25m', status: 'Scheduled', load: 0.4, bar: 'blue', overnight: true },
  { no: 'TG801', from: 'BKK', to: 'TPE', route: 'Bangkok → Taipei', depTime: '06:45', arrTime: '11:00', duration: '2h 45m', status: 'Scheduled', load: 0.6, bar: 'amber' },
  { no: 'TG707', from: 'BKK', to: 'SYD', route: 'Bangkok → Sydney', depTime: '22:00', arrTime: '10:00', duration: '9h 30m', status: 'Delayed', load: 0.3, bar: 'blue', overnight: true },
];

// Trip-Details search results for the Add Booking wizard
export const flightSearchResults = [
  { no: 'TG401', from: 'BKK', to: 'ICN', route: 'Bangkok → Incheon, Seoul', depTime: '03:20', arrTime: '10:45', duration: '5h 25m' },
  { no: 'TG405', from: 'BKK', to: 'ICN', route: 'Bangkok → Incheon, Seoul', depTime: '12:20', arrTime: '19:40', duration: '5h 25m' },
  { no: 'TG407', from: 'BKK', to: 'ICN', route: 'Bangkok → Incheon, Seoul', depTime: '23:10', arrTime: '06:35', duration: '5h 25m', overnight: true },
];

export const seatClasses = [
  { id: 'F', name: 'First Class', price: 1250000 },
  { id: 'B', name: 'Business Class', price: 400000 },
  { id: 'E', name: 'Economy Class', price: 42000 },
];

export const paymentMethods = ['Bank Transfer', 'Cash', 'Credit Card', 'Cheque'];

export const reports = [
  { key: 'aircraft-types', title: 'Aircraft types list', desc: 'View all registered aircraft models and their IDs.', owner: 'Kawinpob' },
  { key: 'seat-config-per-aircraft', title: 'Seat Config Per Aircraft', desc: 'Breakdown of seat classes and capacities for a specific plane.', owner: 'Kawinpob' },
  { key: 'avg-capacity-per-type', title: 'Avg. Capacity Per Type', desc: 'Compare average seat counts across different aircraft models.', owner: 'Kawinpob' },
  { key: 'price-by-route', title: 'Price List By Route', desc: 'Current base prices for all seat classes by route.', owner: 'Pawarut' },
  { key: 'flights-by-route', title: 'Flights By Routes', desc: 'Directory of scheduled flights between specific airports.', owner: 'Pawarut' },
  { key: 'revenue-per-route', title: 'Revenue Per Route By Date', desc: 'Total revenue generated per route over a selected time.', owner: 'Pawarut' },
  { key: 'bookings-by-date', title: 'Booking List By Date', desc: 'List of all reservations made during a specific time period.', owner: 'Panyakorn' },
  { key: 'booking-detail', title: 'Booking Detail', desc: 'Full passenger and segment detail for a single booking.', owner: 'Panyakorn' },
  { key: 'bookings-per-month', title: 'Total No. Of Bookings Per Month', desc: 'Monthly trend analysis of total passenger reservations.', owner: 'Panyakorn' },
  { key: 'daily-schedule', title: 'Daily Flight Schedule Board', desc: 'Real-time overview of departures and arrivals for a selected day.', owner: 'Ivan' },
  { key: 'schedules-by-date', title: 'Flight Schedule By Date', desc: 'View all planned flight schedules for a specific date.', owner: 'Ivan' },
  { key: 'monthly-frequency-by-route', title: 'Monthly Frequency By Route', desc: 'Analysis of how often specific routes are flown each month.', owner: 'Ivan' },
  { key: 'payments-by-date', title: 'Payments By Date', desc: 'List of all payments received over a selected period.', owner: 'Korapin' },
  { key: 'payment-detail', title: 'Payment Detail Per Booking', desc: 'Payment lines and methods for a specific booking.', owner: 'Korapin' },
  { key: 'monthly-payment-revenue', title: 'Monthly Payment Revenue', desc: 'Total payments received per month.', owner: 'Korapin' },
  { key: 'passenger-manifest', title: 'Passenger Manifest', desc: 'Full passenger list for a specific flight.', owner: 'Phureeruch' },
  { key: 'seat-assignment-list', title: 'Seat Assignment List', desc: 'Assigned seats per passenger for a flight.', owner: 'Phureeruch' },
  { key: 'passenger-count-per-flight', title: 'Passenger Count Per Flight', desc: 'Analysis of passenger counts across flights.', owner: 'Phureeruch' },
];
