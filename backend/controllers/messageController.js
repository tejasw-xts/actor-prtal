const Message      = require('../models/Message');
const Notification = require('../models/Notification');
const User         = require('../models/User');

// GET /api/messages/conversations
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const msgs = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ createdAt: -1 }).populate('sender receiver', 'name role');

    // build unique conversation list
    const seen = new Set();
    const convos = [];
    for (const m of msgs) {
      const other = m.sender._id.toString() === userId.toString() ? m.receiver : m.sender;
      const key   = other._id.toString();
      if (!seen.has(key)) {
        seen.add(key);
        const unread = await Message.countDocuments({ sender: other._id, receiver: userId, read: false });
        convos.push({ user: other, lastMessage: m.text, lastTime: m.createdAt, unread });
      }
    }
    res.json(convos);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/messages/:userId
const getMessages = async (req, res) => {
  try {
    const me    = req.user._id;
    const other = req.params.userId;
    const msgs  = await Message.find({
      $or: [{ sender: me, receiver: other }, { sender: other, receiver: me }]
    }).sort({ createdAt: 1 }).populate('sender', 'name');

    // mark as read
    await Message.updateMany({ sender: other, receiver: me, read: false }, { read: true });
    res.json(msgs);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/messages/:userId
const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Message cannot be empty' });

    const msg = await Message.create({ sender: req.user._id, receiver: req.params.userId, text });
    await msg.populate('sender', 'name');

    // notification
    await Notification.create({
      user:    req.params.userId,
      type:    'message',
      message: `${req.user.name} sent you a message`,
      link:    `/messages/${req.user._id}`
    });

    // emit via socket if available
    if (req.app.get('io')) {
      req.app.get('io').to(req.params.userId).emit('new_message', msg);
    }

    res.status(201).json(msg);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getConversations, getMessages, sendMessage };
