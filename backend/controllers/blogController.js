const Blog = require('../models/Blog');

const getAll = async (req, res) => {
  try {
    const { category, page = 1, limit = 9 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter)
      .populate('postedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    res.json({ blogs, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getOne = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('postedBy', 'name role');
    if (!blog) return res.status(404).json({ message: 'Not found' });
    res.json(blog);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const create = async (req, res) => {
  try {
    const blog = await Blog.create({ ...req.body, postedBy: req.user._id });
    await blog.populate('postedBy', 'name role');
    res.status(201).json(blog);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const toggleLike = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Not found' });
    const idx = blog.likes.indexOf(req.user._id);
    if (idx > -1) blog.likes.splice(idx, 1);
    else blog.likes.push(req.user._id);
    await blog.save();
    res.json({ liked: idx === -1, count: blog.likes.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const remove = async (req, res) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, postedBy: req.user._id });
    if (!blog) return res.status(404).json({ message: 'Not found or not authorized' });
    await blog.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAll, getOne, create, toggleLike, remove };
