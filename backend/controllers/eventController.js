const Event = require('../models/Event');

const getAll = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const filter = { date: { $gte: new Date() } };
    if (type) filter.type = type;
    const total  = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .populate('postedBy', 'name role')
      .sort({ date: 1 })
      .skip((page - 1) * limit).limit(Number(limit));
    res.json({ events, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const create = async (req, res) => {
  try {
    const event = await Event.create({ ...req.body, postedBy: req.user._id });
    await event.populate('postedBy', 'name role');
    res.status(201).json(event);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const toggleInterest = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Not found' });
    const idx = event.interested.indexOf(req.user._id);
    if (idx > -1) event.interested.splice(idx, 1);
    else event.interested.push(req.user._id);
    await event.save();
    res.json({ interested: idx === -1, count: event.interested.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const remove = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, postedBy: req.user._id });
    if (!event) return res.status(404).json({ message: 'Not found or not authorized' });
    await event.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAll, create, toggleInterest, remove };
