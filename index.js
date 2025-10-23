const express = require('express');
const cors = require('cors');
const { AccessToken, VideoGrant } = require('livekit-server-sdk');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// LiveKit API credentials - replace with your actual credentials
const API_KEY = process.env.LIVEKIT_API_KEY || 'api-key';
const SECRET_KEY = process.env.LIVEKIT_SECRET_KEY || 'secret-key';

// Route to generate access token
app.get('/token', async (req, res) => {
  try {
    const { roomName, participantName } = req.query;

    // Validate required parameters
    if (!roomName || !participantName) {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'Both roomName and participantName are required as query parameters'
      });
    }

    // Create access token
    const at = new AccessToken(API_KEY, SECRET_KEY, {
      identity: participantName,
    });

    // Create video grant
    const videoGrant = {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    };

    at.addGrant(videoGrant);

    // Generate JWT token
    const token = await at.toJwt();

    console.log(`Generated token for ${participantName} in room ${roomName}`);

    // Return the token
    res.json({
      token,
      roomName,
      participantName,
      message: 'Access token generated successfully'
    });

  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to generate access token'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'LiveKit Token API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`LiveKit Token API server running on port ${PORT}`);
  console.log(`Generate tokens at: http://localhost:${PORT}/token?roomName=your-room&participantName=your-name`);
});