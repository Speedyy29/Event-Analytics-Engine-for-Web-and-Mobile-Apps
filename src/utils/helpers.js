// Utility functions for the analytics API

// Validate API key format
const isValidApiKey = (apiKey) => {
  // Simple validation - check if it's a non-empty string
  return typeof apiKey === 'string' && apiKey.length > 0;
};

// Parse user agent to extract device info
const parseUserAgent = (userAgent) => {
  if (!userAgent) return { device_type: 'unknown' };
  
  const lowerUA = userAgent.toLowerCase();
  
  // Simple device detection
  if (lowerUA.includes('mobile') || lowerUA.includes('android') || lowerUA.includes('iphone')) {
    return { device_type: 'mobile' };
  } else if (lowerUA.includes('tablet') || lowerUA.includes('ipad')) {
    return { device_type: 'tablet' };
  } else {
    return { device_type: 'desktop' };
  }
};

// Extract IP address from request
const extractIpAddress = (req) => {
  return req.headers['x-forwarded-for'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
};

// Format analytics response
const formatEventSummaryResponse = async (eventSummary, deviceDataPromise) => {
  const deviceData = await deviceDataPromise;
  
  // Convert device data array to object
  const deviceDataObj = {};
  if (deviceData && Array.isArray(deviceData)) {
    deviceData.forEach(item => {
      deviceDataObj[item.device_type] = parseInt(item.count);
    });
  }
  
  return {
    event: eventSummary?.event_type || '',
    count: parseInt(eventSummary?.count || 0),
    uniqueUsers: 0, // This would require more complex querying
    deviceData: deviceDataObj
  };
};

module.exports = {
  isValidApiKey,
  parseUserAgent,
  extractIpAddress,
  formatEventSummaryResponse
};