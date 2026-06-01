const express = require('express');
const router = express.Router();

// Simple in-memory cache to resolve data.gov.in flaky connection timeouts
const cache = new Map();
const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour

router.get('/', async (req, res) => {
    try {
        const apiKey = process.env.DATA_GOV_IN_API_KEY || '579b464db66ec23bdd000001d5230000d743444255c133f8abd568a7';
        // Base API URL for AGMARKNET Mandi Prices
        let url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json`;

        const cacheKey = req.query.state || 'ALL';
        const now = Date.now();
        let apiData = null;

        // Check if cached data exists and is still valid
        if (cache.has(cacheKey)) {
            const cachedItem = cache.get(cacheKey);
            if (now - cachedItem.timestamp < CACHE_DURATION_MS) {
                apiData = cachedItem.data;
            }
        }

        if (!apiData) {
            // Add Limit
            const limit = req.query.limit || 8000;
            url += `&limit=${limit}`;

            // Support filtering by state if provided
            if (req.query.state) {
                url += `&filters[state]=${encodeURIComponent(req.query.state)}`;
            }

            // Retry logic for flaky API connections
            let response;
            let retries = 2;
            let lastError;

            while (retries > 0 && !response) {
                try {
                    response = await fetch(url, { signal: AbortSignal.timeout(30000) });
                    if (!response.ok) {
                        throw new Error(`API responded with status ${response.status}`);
                    }
                } catch (err) {
                    lastError = err;
                    retries--;
                    if (retries > 0) {
                        await new Promise(res => setTimeout(res, 1000)); // wait 1s before retry
                    }
                }
            }

            if (!response) {
                throw new Error(`data.gov.in API connection failed after retries: ${lastError.message}`);
            }

            apiData = await response.json();

            // Save to cache
            cache.set(cacheKey, { timestamp: now, data: apiData });
        }

        // Filter records locally for case-insensitive partial matching
        let records = apiData.records || [];
        if (req.query.commodity) {
            const searchCrop = req.query.commodity.toLowerCase();
            records = records.filter(item =>
                (item.commodity && item.commodity.toLowerCase().includes(searchCrop)) ||
                (item.variety && item.variety.toLowerCase().includes(searchCrop))
            );
        }

        if (req.query.district) {
            const searchDist = req.query.district.toLowerCase();
            records = records.filter(item =>
                item.district && item.district.toLowerCase().includes(searchDist)
            );
        }

        res.json({
            success: true,
            records: records,
            total: apiData.total || 0,
            count: records.length,
        });
    } catch (error) {
        console.error('Error fetching daily prices:', error);
        res.status(500).json({ success: false, message: 'Server error: the government API is temporarily unavailable.', error: error.message });
    }
});

module.exports = router;
