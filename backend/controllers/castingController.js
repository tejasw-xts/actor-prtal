const CastingCall  = require('../models/CastingCall');
const Notification = require('../models/Notification');

const getAll = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const filter = { isOpen: true };
    if (type) filter.projectType = type;
    const total = await CastingCall.countDocuments(filter);
    const calls = await CastingCall.find(filter)
      .populate('postedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    res.json({ calls, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const create = async (req, res) => {
  try {
    const call = await CastingCall.create({ ...req.body, postedBy: req.user._id });
    await call.populate('postedBy', 'name role');
    res.status(201).json(call);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const apply = async (req, res) => {
  try {
    const call = await CastingCall.findById(req.params.id);
    if (!call) return res.status(404).json({ message: 'Not found' });
    if (call.applicants.includes(req.user._id))
      return res.status(400).json({ message: 'Already applied' });
    call.applicants.push(req.user._id);
    await call.save();

    await Notification.create({
      user:    call.postedBy,
      type:    'casting',
      message: `${req.user.name} applied to your casting call: ${call.title}`,
      link:    '/casting'
    });
    res.json({ applied: true, count: call.applicants.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const remove = async (req, res) => {
  try {
    const call = await CastingCall.findOne({ _id: req.params.id, postedBy: req.user._id });
    if (!call) return res.status(404).json({ message: 'Not found or not authorized' });
    await call.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAll, create, apply, remove };
