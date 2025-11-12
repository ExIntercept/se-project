const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Keys
const RAPIDAPI_KEY = '479afe771bmshd03d53336c9194fp172848jsnee9a817cae26';
const RAPIDAPI_HOST = 'real-time-amazon-data.p.rapidapi.com';

// Route to search products by ASIN
app.post('/api/search', async (req, res) => {
  try {
    const { asin, country = 'US' } = req.body;

    if (!asin) {
      return res.status(400).json({ error: 'ASIN is required' });
    }

    const options = {
      method: 'GET',
      url: 'https://real-time-amazon-data.p.rapidapi.com/product-details',
      params: {
        asin: asin,
        country: country
      },
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching product:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch product data',
      message: error.message 
    });
  }
});

// Route to search products by keyword
app.post('/api/search-by-keyword', async (req, res) => {
  try {
    const { keyword, country = 'US', page = 1, sort_by = 'RELEVANCE' } = req.body;

    if (!keyword) {
      return res.status(400).json({ error: 'Keyword is required' });
    }

    const options = {
      method: 'GET',
      url: 'https://real-time-amazon-data.p.rapidapi.com/search',
      params: {
        query: keyword,
        page: page.toString(),
        country: country,
        sort_by: sort_by,
        product_condition: 'ALL',
        is_prime: false,
        deals_and_discounts: 'NONE'
      },
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST
      }
    };

    const response = await axios.request(options);
    res.json(response.data);
  } catch (error) {
    console.error('Error searching products:', error.message);
    res.status(500).json({ 
      error: 'Failed to search products',
      message: error.message 
    });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
