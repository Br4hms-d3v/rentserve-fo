export const environment = {
  // production: false, // Not production mode (only for dev environment)
  // apiBaseUrl: 'http://localhost:8080/', // Base URL of the backend API

  production: true, // It's on production mode
  apiUrl: 'https://nom-de-ton-app.onrender.com',
  authEndPoint: 'api/auth/', // Path for authentication routes
  categoryEndPoint: 'api/category/', // Path for category routes
  materialEndPoint: 'api/material/', // Path for material routes
  favorEndPoint: 'api/favor/', // Path for favor routes
  userEndPoint: 'api/user/', // Path for user routes
  userMaterialEndPoint: 'api/user-material/', // Path for user material routes
  userFavorEndPoint: 'api/user-favor/', // Path for user favor routes,
  reviewEndPoint: 'api/review/', // Path for review
  earnEndPoint: 'api/earn/', // Path for earn
  rentalEndPoint: 'api/rental/', // Path for rental
  billEndPoint: 'api/bill/', // Path for bill
  stripEndPoint: 'api/stripe/' // Path for stripe,
};
