# Amazon Product Search Web Application

A modern web application for searching Amazon products in real-time using the RapidAPI's Real-Time Amazon Data API.

## Features

- **Search by ASIN**: Look up specific products using their Amazon ASIN code
- **Search by Keyword**: Search for products using keywords
- **Multiple Countries**: Search in 10 different Amazon marketplaces (US, UK, India, Germany, France, Spain, Italy, Canada, Australia, Japan)
- **Rich Product Information**: View prices, ratings, reviews, availability, and more
- **Responsive Design**: Works on desktop and mobile devices
- **Fast & Efficient**: Real-time API integration with error handling

## Project Structure

```
.
├── server.js              # Node.js Express backend server
├── package.json           # Project dependencies
├── public/
│   └── index.html        # Frontend HTML/CSS/JavaScript
└── README.md             # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- RapidAPI API key for Real-Time Amazon Data (already configured)

## Installation

1. **Clone or download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:5000`

## Usage

### Search by ASIN
1. Go to the "Search by ASIN" tab
2. Enter an Amazon ASIN code (e.g., B07KMBNGWV)
3. Select your country
4. Click "Search"

### Search by Keyword
1. Go to the "Search by Keyword" tab
2. Enter a product keyword (e.g., "Nike backpack")
3. Select your country
4. Set the maximum number of results (1-50)
5. Click "Search"

## API Endpoints

### POST `/api/search`
Search for a product by ASIN
```json
{
  "asin": "B07KMBNGWV",
  "country": "US"
}
```

### POST `/api/search-by-keyword`
Search for products by keyword
```json
{
  "keyword": "Nike backpack",
  "country": "US",
  "max_results": 10
}
```

### GET `/api/health`
Check server health status

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **API**: RapidAPI Real-Time Amazon Data
- **Libraries**: 
  - `axios` - HTTP client
  - `cors` - Cross-origin requests
  - `dotenv` - Environment variables

## API Limitations

The basic plan includes:
- Limited requests per month
- Search functionality
- Product details retrieval

## Troubleshooting

### "Server is not running" error
Make sure you've run `npm start` and the server is listening on port 5000.

### API rate limit exceeded
Wait for the rate limit to reset or upgrade your RapidAPI plan.

### No results found
- Check the ASIN or keyword spelling
- Ensure the product is available in the selected country

## Future Enhancements

- Add price tracking history
- Compare multiple products
- Save favorite products
- Advanced filtering options
- Product recommendations

## License

ISC

## Notes

- The API key is configured in `server.js`
- CORS is enabled for local development
- The application serves static files from the `public` directory
