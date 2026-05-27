const User = require('../models/User');

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password are required' });

    const user = await User.findOne({ username });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    req.session.userId = user._id;
    req.session.username = user.username;

    res.json({ success: true, data: { _id: user._id, username: user.username } });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out' });
  });
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId).select('-password -resetCode');
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.register = async (req, res, next) => {
  try {
    const { username, password, resetCode } = req.body;
    const user = await User.create({ username, password, resetCode });
    res.status(201).json({ success: true, data: { _id: user._id, username: user.username } });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { username, resetCode, newPassword } = req.body;
    const user = await User.findOne({ username });
    if (!user || user.resetCode !== resetCode)
      return res.status(401).json({ success: false, message: 'Invalid reset code' });

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
};