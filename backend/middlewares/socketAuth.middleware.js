const jwt = require('jsonwebtoken');
const { parseCookie } = require('cookie');
const User = require('../models/User');

const authenticateSocket = async (socket, next) => {
  try {
    const cookies = parseCookie(socket.handshake.headers.cookie || '');

    const token = cookies.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    );

    const user = await User.findById(decoded.userId)
      .select('-password');

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = user;
    socket.tokenExpiresAt = decoded.exp * 1000;

    next();

  } catch (error) {
        console.error('Socket authentication error:', error.message);
        return next(new Error('Authentication failed'));
    }
};

module.exports = authenticateSocket;